// mapcore.js - Throwaway test for D5: the map "core". It only holds data and rules, it never draws.
// The same file runs in the browser (drawn by Phaser) and in Node (timings, automatic checks).
//
// Idea: the person draws CAUSES (height, water, soil, woods, stone); the rules compute the EFFECTS
// (rivers that follow the relief, moisture, fertility, food). Hand edits are kept apart from the
// generated base, so they survive when the rules or the settings change.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.MapCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const SOIL = { FERTILE: 0, PLAIN: 1, SAND: 2, ROCK: 3, NONE: 255 };
    const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
    const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

    // ---- Seeded random and simplex noise -------------------------------------------------------
    function rng(seed) {
        let a = seed >>> 0;
        return function () {
            a = (a + 0x6D2B79F5) >>> 0;
            let t = a;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }
    function makeNoise(seed) {
        const r = rng(seed), p = new Uint8Array(512), perm = [];
        for (let i = 0; i < 256; i++) perm.push(i);
        for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
        for (let i = 0; i < 512; i++) p[i] = perm[i & 255];
        const gx = [1, -1, 1, -1, 1, -1, 0, 0, 0.7, -0.7, 0.7, -0.7], gy = [1, 1, -1, -1, 0, 0, 1, -1, 0.7, 0.7, -0.7, -0.7];
        const F2 = 0.5 * (Math.sqrt(3) - 1), G2 = (3 - Math.sqrt(3)) / 6;
        return function (x, y) {
            const s = (x + y) * F2, i = Math.floor(x + s), j = Math.floor(y + s), t = (i + j) * G2;
            const x0 = x - (i - t), y0 = y - (j - t), i1 = x0 > y0 ? 1 : 0, j1 = 1 - i1;
            const x1 = x0 - i1 + G2, y1 = y0 - j1 + G2, x2 = x0 - 1 + 2 * G2, y2 = y0 - 1 + 2 * G2;
            const ii = i & 255, jj = j & 255;
            let n = 0, q = 0.5 - x0 * x0 - y0 * y0, g;
            if (q > 0) { g = p[ii + p[jj]] % 12; q *= q; n += q * q * (gx[g] * x0 + gy[g] * y0); }
            q = 0.5 - x1 * x1 - y1 * y1;
            if (q > 0) { g = p[ii + i1 + p[jj + j1]] % 12; q *= q; n += q * q * (gx[g] * x1 + gy[g] * y1); }
            q = 0.5 - x2 * x2 - y2 * y2;
            if (q > 0) { g = p[ii + 1 + p[jj + 1]] % 12; q *= q; n += q * q * (gx[g] * x2 + gy[g] * y2); }
            return 70 * n;   // about -1..1
        };
    }
    function fbm(noise, x, y, oct) {
        let a = 0.5, f = 1, s = 0, n = 0;
        for (let o = 0; o < oct; o++) { s += a * noise(x * f, y * f); n += a; a *= 0.5; f *= 2.03; }
        return s / n;
    }

    // ---- World ----------------------------------------------------------------------------------
    // settings: { seed, relief, rivers, rain, woods } with the last four in 0..1
    function World(widthKm, heightKm, cellKm, settings) {
        this.wKm = widthKm; this.hKm = heightKm; this.cell = cellKm;
        this.W = Math.round(widthKm / cellKm); this.H = Math.round(heightKm / cellKm);
        const n = this.n = this.W * this.H;
        this.settings = Object.assign({ seed: 7, relief: 0.5, rivers: 0.5, rain: 0.5, woods: 0.5 }, settings);
        // generated base (from seed and settings)
        this.base = new Float32Array(n); this.wet = new Float32Array(n);
        // hand edits, kept apart from the base
        this.dElev = new Float32Array(n);                    // height added or removed
        this.soilSet = new Uint8Array(n).fill(SOIL.NONE);
        this.woodSet = new Float32Array(n).fill(-1);
        this.stoneSet = new Float32Array(n).fill(-1);
        this.drawnWater = [];                                // [{ pts:[[x,y],...], r, lake }] in km
        // computed layers
        this.elev = new Float32Array(n); this.fill = new Float32Array(n); this.acc = new Float32Array(n);
        this.down = new Int32Array(n); this.order = new Int32Array(n);
        this.water = new Uint8Array(n);                      // 0 land, 1 river, 2 lake
        this.dist = new Float32Array(n); this.distBig = new Float32Array(n);
        this.moist = new Float32Array(n); this.soil = new Uint8Array(n); this.slope = new Float32Array(n);
        this.fert = new Float32Array(n); this.wood = new Float32Array(n); this.stone = new Float32Array(n);
        this.sand = new Float32Array(n); this.rock = new Float32Array(n);
        this.food = new Float32Array(n);
        this.lines = [];                                     // all the water as lines: generated + drawn
        this.fixedLines = null;                              // rivers given from outside (grid comparison)
        this.time = {};
        this.generateBase();
        this.recompute();
    }

    World.prototype.idx = function (xKm, yKm) {
        const x = clamp(Math.floor(xKm / this.cell), 0, this.W - 1), y = clamp(Math.floor(yKm / this.cell), 0, this.H - 1);
        return y * this.W + x;
    };

    // Relief and dryness from the seed. The mountains are shaped by the water that runs down them
    // (each point is higher than the one it drains into, and less so where a lot of water passes):
    // so valleys, ridges and rivers match, and there are no random puddles.
    World.prototype.generateBase = function () {
        const { seed, relief, rain } = this.settings, W = this.W, H = this.H, c = this.cell, n = this.n;
        const nA = makeNoise(seed * 31 + 1), nB = makeNoise(seed * 31 + 2), nC = makeNoise(seed * 31 + 3), nW = makeNoise(seed * 31 + 4);
        const r = rng(seed * 97 + 5);
        // where the high side and the dry area are, different for every seed
        const ang = r() * Math.PI * 2, ux = Math.cos(ang), uy = Math.sin(ang);
        const dryA = ang + Math.PI * (0.70 + 0.6 * r());
        const dx0 = this.wKm * (0.5 + 0.34 * Math.cos(dryA)), dy0 = this.hKm * (0.5 + 0.31 * Math.sin(dryA));
        const half = Math.hypot(this.wKm, this.hKm) / 2;
        const lift = new Float32Array(n), h = this.base;
        for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
            const x = (i + 0.5) * c, y = (j + 0.5) * c, k = j * W + i;
            const wx = x + 3.0 * fbm(nW, x / 14, y / 14, 3), wy = y + 3.0 * fbm(nW, x / 14 + 40, y / 14 - 17, 3);
            const tilt = ((x - this.wKm / 2) * ux + (y - this.hKm / 2) * uy) / half;                 // -1..1
            const mount = smooth(0.06, 0.52, 0.60 * tilt + 0.66 * fbm(nA, wx / 19, wy / 19, 3) + 0.08);
            const hill = smooth(-0.10, 0.55, fbm(nC, wx / 9.5, wy / 9.5, 3) + 0.25 * tilt);
            lift[k] = 0.012 + (0.05 + 0.22 * relief) * hill * hill + (0.34 + 0.72 * relief) * mount * (0.65 + 0.35 * hill);
            h[k] = 0.10 + 0.16 * tilt + 0.25 * mount + 0.05 * fbm(nB, x / 6, y / 6, 5);
            const d = Math.hypot((wx - dx0) / (this.wKm * 0.27), (wy - dy0) / (this.hKm * 0.36)) + 0.62 * fbm(nA, x / 13 + 80, y / 13, 4);
            const dry = 1 - smooth(0.55, 1.05, d);
            this.wet[k] = clamp(0.30 + 0.62 * rain + 0.17 * fbm(nW, x / 15 - 30, y / 15 + 12, 2) + 0.10 * mount - 0.80 * dry * (1.15 - 0.55 * rain), 0.03, 1);
        }
        const area = new Float32Array(n);
        for (let it = 0; it < 6; it++) {
            this.flow(h, 1);
            area.fill(c * c);
            for (let i = n - 1; i >= 0; i--) { const k = this.order[i]; if (this.down[k] >= 0) area[this.down[k]] += area[k]; }
            for (let i = 0; i < n; i++) {
                const k = this.order[i], q = this.down[k];
                if (q < 0) { const x = k % W, y = (k - x) / W; h[k] = 0.045 + 0.55 * Math.max(0, lift[k] - 0.10) + 0.012 * nB(x * c / 5, y * c / 5); continue; }
                const L = ((k - q) % W === 0 || Math.abs(k - q) === 1) ? c : c * 1.414;
                h[k] = h[q] + Math.min(0.24 * L, lift[k] * 0.34 * L / Math.pow(area[k] + 0.25, 0.44));
            }
        }
        for (let it = 0; it < Math.round(0.5 / c); it++) this.soften(h);
        for (let k = 0; k < n; k++) { const x = (k % W + 0.5) * c, y = (Math.floor(k / W) + 0.5) * c; h[k] = clamp(h[k] + 0.006 * nB(x / 1.7, y / 1.7), 0.01, 0.98); }
    };
    World.prototype.soften = function (a) {
        const W = this.W, H = this.H, o = this._tmp || (this._tmp = new Float32Array(this.n)); o.set(a);
        for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x; a[k] = o[k] * 0.4 + (o[k - 1] + o[k + 1] + o[k - W] + o[k + W]) * 0.11 + (o[k - W - 1] + o[k - W + 1] + o[k + W - 1] + o[k + W + 1]) * 0.04; }
    };

    // Everything that follows from causes: heights -> rivers -> moisture -> soil -> fertility, woods, food
    World.prototype.recompute = function (onlyRules) {
        const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
        const t0 = now();
        if (!onlyRules) { this.applyHeights(); this.traceRivers(); }
        const t1 = now();
        this.rasterizeWater();
        this.applyRules();
        const t2 = now();
        this.time = { relief: t1 - t0, rules: t2 - t1, total: t2 - t0 };
        return this.time;
    };

    World.prototype.applyHeights = function () {
        const n = this.n, e = this.elev;
        const g = this.ground || (this.ground = new Float32Array(n));      // the land before the drawn rivers dig into it
        for (let k = 0; k < n; k++) e[k] = g[k] = clamp(this.base[k] + this.dElev[k], 0.01, 1);
        // The person's drawing wins: under a drawn river the land adapts and becomes a valley
        const W = this.W, H = this.H, c = this.cell, R = 1.3;
        for (const line of this.drawnWater) {
            let level = 1;
            for (const p of line.pts) {
                level = Math.min(level, e[this.idx(p[0], p[1])]);
                const x0 = Math.max(0, Math.floor((p[0] - R) / c)), x1 = Math.min(W - 1, Math.floor((p[0] + R) / c));
                const y0 = Math.max(0, Math.floor((p[1] - R) / c)), y1 = Math.min(H - 1, Math.floor((p[1] + R) / c));
                for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
                    const d = Math.max(0, Math.hypot((i + 0.5) * c - p[0], (j + 0.5) * c - p[1]) - line.r) / R;
                    if (d < 1) { const k = j * W + i, m = level - 0.006 + 0.16 * d * d; if (e[k] > m) e[k] = m; }
                }
            }
        }
    };

    // Where each cell drains: fill the hollows starting from the edges, then follow the steepest way down
    World.prototype.flow = function (e, eps) {
        const W = this.W, H = this.H, n = this.n, fill = this.fill, down = this.down, order = this.order;
        const heap = this._heap || (this._heap = new Int32Array(n + 1)), closed = this._closed || (this._closed = new Uint8Array(n)); closed.fill(0); let hn = 0;
        const push = k => { let i = ++hn; const v = fill[k]; while (i > 1) { const p = i >> 1; if (fill[heap[p]] <= v) break; heap[i] = heap[p]; i = p; } heap[i] = k; };
        const pop = () => {
            const top = heap[1], last = heap[hn--]; if (hn === 0) return top; const v = fill[last]; let i = 1;
            for (;;) { let c = i << 1; if (c > hn) break; if (c < hn && fill[heap[c + 1]] < fill[heap[c]]) c++; if (fill[heap[c]] >= v) break; heap[i] = heap[c]; i = c; }
            heap[i] = last; return top;
        };
        const DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1], DL = [1, 1, 1, 1, 1.414, 1.414, 1.414, 1.414];
        for (let k = 0; k < n; k++) down[k] = -1;
        for (let i = 0; i < W; i++) for (const j of [0, H - 1]) { const k = j * W + i; if (!closed[k]) { closed[k] = 1; fill[k] = e[k]; push(k); } }
        for (let j = 0; j < H; j++) for (const i of [0, W - 1]) { const k = j * W + i; if (!closed[k]) { closed[k] = 1; fill[k] = e[k]; push(k); } }
        let on = 0;
        while (hn > 0) {
            const k = pop(), x = k % W, y = (k - x) / W; order[on++] = k; closed[k] = 2;
            const edge = x === 0 || y === 0 || x === W - 1 || y === H - 1;
            let best = 0, bd = down[k];
            for (let d = 0; d < 8; d++) {
                const nx = x + DX[d], ny = y + DY[d]; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
                const q = ny * W + nx;
                if (!closed[q]) { closed[q] = 1; down[q] = k; fill[q] = Math.max(e[q], fill[k] + 1e-5 * (1 + ((q * 2654435761) >>> 24) / 255)); push(q); }
                else if (closed[q] === 2) { const s = (fill[k] - fill[q]) / DL[d]; if (s > best) { best = s; bd = q; } }
            }
            if (best > 0 && !edge) down[k] = bd; else if (edge) down[k] = -1;
        }
    };

    // Rivers follow the relief: add up the water that comes down and trace the lines where there is enough
    World.prototype.traceRivers = function () {
        const W = this.W, H = this.H, n = this.n, e = this.elev, fill = this.fill, down = this.down, order = this.order, acc = this.acc;
        this.flow(e);
        const area = this.cell * this.cell;
        for (let k = 0; k < n; k++) acc[k] = area * (0.15 + 1.25 * this.wet[k] * this.wet[k]);
        for (let i = n - 1; i >= 0; i--) { const k = order[i]; if (down[k] >= 0) acc[down[k]] += acc[k]; }

        if (this.fixedLines) { this.genLines = this.fixedLines; return; }
        // lines, from the springs down to a bigger river or to the edge
        const min = 95 * Math.pow(0.055, this.settings.rivers), lines = [], seen = new Uint8Array(n), hasUp = new Uint8Array(n);
        for (let k = 0; k < n; k++) if (acc[k] >= min && down[k] >= 0) hasUp[down[k]] = 1;
        const starts = []; for (let k = 0; k < n; k++) if (acc[k] >= min && !hasUp[k]) starts.push(k);
        starts.sort((a, b) => fill[b] - fill[a]);
        const c = this.cell, step = Math.max(1, Math.round(0.6 / c));
        for (const s of starts) {
            const cells = []; let k = s;
            while (k >= 0) { cells.push(k); if (seen[k]) break; seen[k] = 1; k = down[k]; }
            if (cells.length * c < 2.4) continue;
            let pts = [];
            for (let i = 0; i < cells.length; i += step) { const q = cells[i]; pts.push([(q % W + 0.5) * c, (Math.floor(q / W) + 0.5) * c, acc[q]]); }
            const q = cells[cells.length - 1]; pts.push([(q % W + 0.5) * c, (Math.floor(q / W) + 0.5) * c, acc[q]]);
            for (let it = 0; it < 3; it++) {   // round the corners
                const o = [pts[0]]; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25, a[2] * .75 + b[2] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75, a[2] * .25 + b[2] * .75]); }
                o.push(pts[pts.length - 1]); pts = o;
            }
            lines.push({ pts: pts.map(p => [p[0], p[1], clamp(0.030 + 0.0088 * Math.sqrt(p[2]), 0.04, 0.24)]) });
        }
        // one or two lakes along the rivers of the plain, plus the hollows a person digs by hand
        const rl = rng(this.settings.seed * 53 + 11), want = this.settings.rivers < 0.12 ? 0 : this.settings.rivers > 0.72 ? 2 : 1, spots = [];
        for (const l of lines) for (let i = 8; i < l.pts.length - 8; i += 4) {
            const p = l.pts[i], k = this.idx(p[0], p[1]);
            if (acc[k] > 60 && acc[k] < 520 && e[k] < 0.30 && this.wet[k] > 0.42 && p[0] > 7 && p[1] > 6 && p[0] < this.wKm - 7 && p[1] < this.hKm - 6) spots.push([p, l.pts[i + 6]]);
        }
        for (let m = 0, used = []; m < want && spots.length; m++) {
            const [p, q] = spots[Math.floor(rl() * spots.length)]; if (used.some(u => Math.hypot(u[0] - p[0], u[1] - p[1]) < 12)) continue; used.push(p);
            const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ax = (q[0] - p[0]) / L, ay = (q[1] - p[1]) / L, pts = [];
            for (let t = -1; t <= 1.001; t += 0.25) { const side = (rl() - 0.5) * 0.9; pts.push([p[0] + ax * t * 1.9 - ay * side, p[1] + ay * t * 1.9 + ax * side, 1.05 * Math.sqrt(1 - 0.72 * t * t) * (0.75 + 0.5 * rl())]); }
            lines.push({ lake: true, pts });
        }
        const lake = new Uint8Array(n), stack = [], g = this.ground;   // measured on the land before digging: a drawn river stays a river
        for (let k0 = 0; k0 < n; k0++) {
            if (lake[k0] || fill[k0] - g[k0] < 0.016) continue;
            const comp = []; stack.push(k0); lake[k0] = 1;
            while (stack.length) { const k = stack.pop(); comp.push(k); const x = k % W; for (const d of [1, -1, W, -W]) { const q = k + d; if (q < 0 || q >= n || (d === 1 && x === W - 1) || (d === -1 && x === 0)) continue; if (!lake[q] && fill[q] - g[q] >= 0.004) { lake[q] = 1; stack.push(q); } } }
            if (comp.length * area >= 1.2) lines.push({ lake: true, cells: comp, pts: [] });
        }
        this.genLines = lines;
    };

    // Water lines -> cells
    World.prototype.rasterizeWater = function () {
        const W = this.W, H = this.H, c = this.cell, w = this.water; w.fill(0);
        const big = this._big || (this._big = new Uint8Array(this.n)); big.fill(0);
        this.lines = this.genLines.concat(this.drawnWater.map(l => ({ lake: l.lake, drawn: true, pts: l.pts.map(p => [p[0], p[1], l.r]) })));
        for (const line of this.lines) if (line.cells) for (const k of line.cells) { w[k] = 2; big[k] = 1; }
        for (const line of this.lines) for (let i = 0; i < line.pts.length; i++) {
            const a = line.pts[i], b = line.pts[Math.min(i + 1, line.pts.length - 1)];
            const L = Math.hypot(b[0] - a[0], b[1] - a[1]), steps = Math.max(1, Math.ceil(L / (c * 0.5)));
            for (let s = 0; s <= steps; s++) {
                const t = s / steps, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, r = a[2] + (b[2] - a[2]) * t;
                const x0 = Math.max(0, Math.floor((x - r) / c)), x1 = Math.min(W - 1, Math.floor((x + r) / c)), y0 = Math.max(0, Math.floor((y - r) / c)), y1 = Math.min(H - 1, Math.floor((y + r) / c));
                for (let j = y0; j <= y1; j++) for (let k = x0; k <= x1; k++) {
                    const q = j * W + k, near = Math.hypot((k + 0.5) * c - x, (j + 0.5) * c - y);
                    if (near <= Math.max(r, c * 0.55)) { if (line.lake) w[q] = 2; else if (!w[q]) w[q] = 1; if (line.lake || r > 0.10) big[q] = 1; }
                }
            }
        }
        this.distance(k => w[k] > 0, this.dist);
        this.distance(k => big[k] > 0, this.distBig);
    };

    // Exact distance (km) from the nearest cell of a set, in two passes
    World.prototype.distance = function (isSource, out) {
        const W = this.W, H = this.H, INF = 1e12, m = Math.max(W, H), f = new Float64Array(m), v = new Int32Array(m), z = new Float64Array(m + 1);
        const pass = (len, get, set) => {
            for (let q = 0; q < len; q++) f[q] = get(q);
            let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
            for (let q = 1; q < len; q++) {
                let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
                while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
                k++; v[k] = q; z[k] = s; z[k + 1] = INF;
            }
            k = 0; for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; const d = q - v[k]; set(q, d * d + f[v[k]]); }
        };
        for (let k = 0; k < this.n; k++) out[k] = isSource(k) ? 0 : 1e9;
        for (let x = 0; x < W; x++) pass(H, y => out[y * W + x], (y, val) => { out[y * W + x] = val; });
        for (let y = 0; y < H; y++) { const o = y * W; pass(W, x => out[o + x], (x, val) => { out[o + x] = val; }); }
        for (let k = 0; k < this.n; k++) out[k] = Math.min(99, Math.sqrt(out[k]) * this.cell);
    };

    // The rules: change them here and every map, drawn or generated, follows
    World.prototype.applyRules = function () {
        const W = this.W, H = this.H, c = this.cell, e = this.elev, woods = this.settings.woods;
        if (!this._nd || this._ndSeed !== this.settings.seed) {   // small variety, fixed for the seed
            const a = makeNoise(this.settings.seed * 31 + 9), b = makeNoise(this.settings.seed * 31 + 10);
            this._nd = new Float32Array(this.n); this._ns = new Float32Array(this.n); this._ndSeed = this.settings.seed;
            for (let k = 0; k < this.n; k++) { const x = (k % W + 0.5) * c, y = (Math.floor(k / W) + 0.5) * c; this._nd[k] = fbm(a, x / 4.2, y / 4.2, 3); this._ns[k] = b(x / 2.6, y / 2.6); }
        }
        for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
            const k = j * W + i;
            const l = e[i > 0 ? k - 1 : k], r = e[i < W - 1 ? k + 1 : k], u = e[j > 0 ? k - W : k], d = e[j < H - 1 ? k + W : k];
            const slope = Math.hypot(r - l, d - u) / (2 * c); this.slope[k] = slope;                      // height per km
            const h = e[k], wet = this.wet[k], near = Math.exp(-Math.pow(this.dist[k] / 0.85, 1.35)), nearBig = Math.exp(-Math.pow(this.distBig[k] / 1.9, 1.5));
            const moist = clamp(0.62 * wet + 0.80 * Math.max(near * 0.85, nearBig), 0, 1); this.moist[k] = moist;
            const nd = this._nd[k];
            let rock = clamp(smooth(0.46, 0.66, h + 0.06 * nd) + smooth(0.16, 0.34, slope) * 0.8, 0, 1);
            let sand = clamp(1 - smooth(0.20, 0.36, wet + 0.05 * nd), 0, 1) * (1 - rock);
            let soil = rock > 0.55 ? SOIL.ROCK : sand > 0.5 ? SOIL.SAND : (this.dist[k] < 1.1 && slope < 0.05 && h < 0.34) ? SOIL.FERTILE : SOIL.PLAIN;
            const set = this.soilSet[k];
            if (set !== SOIL.NONE) { soil = set; sand = set === SOIL.SAND ? 1 : 0; rock = set === SOIL.ROCK ? 1 : 0; }
            this.soil[k] = soil; this.rock[k] = rock; this.sand[k] = sand;
            const soilK = soil === SOIL.FERTILE ? 1 : soil === SOIL.PLAIN ? 0.84 : soil === SOIL.SAND ? 0.66 : 0.22;
            const dryHand = set === SOIL.SAND ? 0.45 : 1;                                                 // sand drawn by hand keeps less water
            const m = Math.max(moist * dryHand, 0.80 * Math.max(near * 0.85, nearBig));
            const fert = this.water[k] ? 0 : clamp(soilK * smooth(0.10, 0.85, m) * (1 - 0.75 * smooth(0.08, 0.30, slope)) * (1 - 0.7 * smooth(0.35, 0.75, h)), 0, 1);
            this.fert[k] = fert;
            let wood = smooth(0.32, 0.55, moist) * (0.42 + 0.58 * smooth(0.12, 0.26, h)) * (1 - smooth(0.60, 0.74, h)) * smooth(0.40 - 0.62 * woods, 0.62 - 0.62 * woods, nd * 0.62 + 0.10 + 0.26 * smooth(0.12, 0.34, h));
            wood *= (1 - sand) * (1 - 0.6 * rock);
            if (this.woodSet[k] >= 0) wood = this.woodSet[k];
            this.wood[k] = this.water[k] ? 0 : wood;
            let stone = smooth(0.35, 0.7, rock) * smooth(0.35, 0.75, this._ns[k] * 0.5 + 0.5 + 0.12);
            if (this.stoneSet[k] >= 0) stone = this.stoneSet[k];
            this.stone[k] = this.water[k] ? 0 : stone;
            this.food[k] = clamp(0.8 * fert + 0.25 * this.wood[k] * smooth(0.2, 0.6, moist), 0, 1);
        }
    };

    // ---- Hand edits -----------------------------------------------------------------------------
    World.prototype.brush = function (xKm, yKm, radiusKm, fn) {
        const W = this.W, H = this.H, c = this.cell;
        const x0 = Math.max(0, Math.floor((xKm - radiusKm) / c)), x1 = Math.min(W - 1, Math.floor((xKm + radiusKm) / c));
        const y0 = Math.max(0, Math.floor((yKm - radiusKm) / c)), y1 = Math.min(H - 1, Math.floor((yKm + radiusKm) / c));
        for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
            const d = Math.hypot((i + 0.5) * c - xKm, (j + 0.5) * c - yKm) / radiusKm;   // circular test, never a square
            if (d < 1) fn(j * W + i, d);
        }
    };
    World.prototype.saveEdits = function () {
        return { settings: Object.assign({}, this.settings), dElev: this.dElev.slice(), soilSet: this.soilSet.slice(), woodSet: this.woodSet.slice(), stoneSet: this.stoneSet.slice(), drawnWater: this.drawnWater.map(l => ({ r: l.r, lake: l.lake, pts: l.pts.map(p => p.slice()) })) };
    };
    World.prototype.loadEdits = function (s) {
        const regen = JSON.stringify(s.settings) !== JSON.stringify(this.settings);
        this.settings = Object.assign({}, s.settings); this.dElev.set(s.dElev); this.soilSet.set(s.soilSet); this.woodSet.set(s.woodSet); this.stoneSet.set(s.stoneSet);
        this.drawnWater = s.drawnWater.map(l => ({ r: l.r, lake: l.lake, pts: l.pts.map(p => p.slice()) }));
        if (regen) this.generateBase();
        this.recompute();
    };
    World.prototype.clearEdits = function () { this.dElev.fill(0); this.soilSet.fill(SOIL.NONE); this.woodSet.fill(-1); this.stoneSet.fill(-1); this.drawnWater = []; };

    return { World, SOIL, clamp, smooth, rng };
});
