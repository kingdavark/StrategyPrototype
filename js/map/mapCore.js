// mapCore.js - The map: data and rules only. It never draws and knows nothing about Phaser or the page.
// The same file runs in the browser and in Node: const MapCore = require('./js/map/mapCore.js').
//
// Idea: the person draws CAUSES (altitude, water, soil, forests, stone); the rules compute the EFFECTS
// (rivers that follow the relief, moisture, fertility, food). Hand edits are kept apart from the
// generated base, so they survive when the rules or the settings change.
// Units: km for distances, metres for altitudes, metres per km for slopes, 0..1 for everything else.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./mapConfig.js'));
    else root.MapCore = factory(root.MapConfig);
})(typeof self !== 'undefined' ? self : this, function (Config) {
    'use strict';

    const SOIL = { FERTILE: 0, PLAIN: 1, SAND: 2, ROCK: 3, NONE: 255 };
    const WATER = { LAND: 0, RIVER: 1, LAKE: 2 };
    const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
    const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    const ramp = (range, v) => smooth(range[0], range[1], v);
    const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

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
        const dirX = [1, -1, 1, -1, 1, -1, 0, 0, 0.7, -0.7, 0.7, -0.7], dirY = [1, 1, -1, -1, 0, 0, 1, -1, 0.7, 0.7, -0.7, -0.7];
        const gx = new Float64Array(512), gy = new Float64Array(512);   // direction of each table entry, ready to use
        for (let i = 0; i < 512; i++) { gx[i] = dirX[p[i] % 12]; gy[i] = dirY[p[i] % 12]; }
        const F2 = 0.5 * (Math.sqrt(3) - 1), G2 = (3 - Math.sqrt(3)) / 6;
        return function (x, y) {
            const s = (x + y) * F2, i = Math.floor(x + s), j = Math.floor(y + s), t = (i + j) * G2;
            const x0 = x - (i - t), y0 = y - (j - t), i1 = x0 > y0 ? 1 : 0, j1 = 1 - i1;
            const x1 = x0 - i1 + G2, y1 = y0 - j1 + G2, x2 = x0 - 1 + 2 * G2, y2 = y0 - 1 + 2 * G2;
            const ii = i & 255, jj = j & 255;
            let n = 0, q = 0.5 - x0 * x0 - y0 * y0, g;
            if (q > 0) { g = ii + p[jj]; q *= q; n += q * q * (gx[g] * x0 + gy[g] * y0); }
            q = 0.5 - x1 * x1 - y1 * y1;
            if (q > 0) { g = ii + i1 + p[jj + j1]; q *= q; n += q * q * (gx[g] * x1 + gy[g] * y1); }
            q = 0.5 - x2 * x2 - y2 * y2;
            if (q > 0) { g = ii + 1 + p[jj + 1]; q *= q; n += q * q * (gx[g] * x2 + gy[g] * y2); }
            return 70 * n;   // about -1..1
        };
    }
    function fbm(noise, x, y, oct) {
        let a = 0.5, f = 1, s = 0, n = 0;
        for (let o = 0; o < oct; o++) { s += a * noise(x * f, y * f); n += a; a *= 0.5; f *= 2.03; }
        return s / n;
    }

    // ---- World ----------------------------------------------------------------------------------
    // options (all optional): { settings, rules, map }. What is missing comes from MapConfig.
    function World(options) {
        const o = options || {}, map = Object.assign({}, Config.map, o.map);
        this.wKm = map.widthKm; this.hKm = map.heightKm; this.cell = map.cellKm;
        this.W = Math.round(this.wKm / this.cell); this.H = Math.round(this.hKm / this.cell);
        const n = this.n = this.W * this.H;
        this.settings = Object.assign({}, Config.settings, o.settings);
        this.rules = Object.assign({}, Config.rules, o.rules);
        // generated base (from the seed and the settings)
        this.base = new Float32Array(n);                     // altitude (m)
        this.rain = new Float32Array(n);
        this.bornLakes = [];                                 // lakes chosen when the map is born: edits never move them
        // hand edits, kept apart from the base
        this.dElev = new Float32Array(n);                    // altitude added or removed (m)
        this.soilSet = new Uint8Array(n).fill(SOIL.NONE);
        this.woodSet = new Float32Array(n).fill(-1);
        this.stoneSet = new Float32Array(n).fill(-1);
        this.drawnWater = [];                                // [{ pts:[[x,y],...], r, lake }] in km
        // computed layers
        this.ground = new Float32Array(n);                   // altitude before the drawn rivers dig into it (m)
        this.elev = new Float32Array(n);                     // final altitude (m)
        this.fill = new Float32Array(n); this.acc = new Float32Array(n);
        this.down = new Int32Array(n); this.order = new Int32Array(n);
        this.water = new Uint8Array(n);                      // see WATER
        this.dist = new Float32Array(n); this.distBig = new Float32Array(n);
        this.moist = new Float32Array(n); this.slope = new Float32Array(n);
        this.soil = new Uint8Array(n); this.sand = new Float32Array(n); this.rock = new Float32Array(n);
        this.fert = new Float32Array(n); this.wood = new Float32Array(n); this.stone = new Float32Array(n);
        this.food = new Float32Array(n);
        this.genLines = [];                                  // generated rivers and all the lakes that are not drawn
        this.lines = [];                                     // all the water: generated + drawn
        this.time = {};
        // working memory
        this._heap = new Int32Array(n + 1); this._key = new Float32Array(n + 1); this._closed = new Uint8Array(n);
        this._big = new Uint8Array(n); this._tmp = new Float32Array(n);
        this.generateBase();
        this.recompute();
    }

    World.prototype.idx = function (xKm, yKm) {
        const x = clamp(Math.floor(xKm / this.cell), 0, this.W - 1), y = clamp(Math.floor(yKm / this.cell), 0, this.H - 1);
        return y * this.W + x;
    };
    World.prototype.inside = function (xKm, yKm) { return xKm >= 0 && yKm >= 0 && xKm < this.wKm && yKm < this.hKm; };
    World.prototype.soilQuality = function (k) {
        const q = Config.soil.quality, s = this.soil[k];
        return s === SOIL.FERTILE ? q.fertile : s === SOIL.PLAIN ? q.plain : s === SOIL.SAND ? q.sand : q.rock;
    };

    // ---- Generated base ---------------------------------------------------------------------------
    // Everything that depends on the seed alone, kept so that moving a setting stays quick
    World.prototype.seedFields = function () {
        const seed = this.settings.seed;
        if (this._fields && this._fields.seed === seed) return this._fields;
        const G = Config.generator, W = this.W, H = this.H, c = this.cell, n = this.n;
        const nA = makeNoise(seed * 31 + 1), nB = makeNoise(seed * 31 + 2), nC = makeNoise(seed * 31 + 3), nW = makeNoise(seed * 31 + 4);
        const r = rng(seed * 97 + 5);
        // where the high side and the dry area are, different for every seed
        const ang = r() * Math.PI * 2, ux = Math.cos(ang), uy = Math.sin(ang);
        const dryA = ang + Math.PI * (G.dry.angle[0] + G.dry.angle[1] * r());
        const dx0 = this.wKm * (0.5 + G.dry.offset[0] * Math.cos(dryA)), dy0 = this.hKm * (0.5 + G.dry.offset[1] * Math.sin(dryA));
        const half = Math.hypot(this.wKm, this.hKm) / 2, M = G.mountain, I = G.hill, S = G.start;
        const f = this._fields = { seed, mount: new Float64Array(n), hill: new Float64Array(n), start: new Float64Array(n), dry: new Float64Array(n), rainNoise: new Float64Array(n), edge: new Float64Array(n), detail: new Float64Array(n) };
        for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
            const x = (i + 0.5) * c, y = (j + 0.5) * c, k = j * W + i;
            const wx = x + G.warpKm * fbm(nW, x / G.warpSizeKm, y / G.warpSizeKm, 3), wy = y + G.warpKm * fbm(nW, x / G.warpSizeKm + 40, y / G.warpSizeKm - 17, 3);
            const tilt = ((x - this.wKm / 2) * ux + (y - this.hKm / 2) * uy) / half;                 // -1..1
            const mount = ramp(M.range, M.tilt * tilt + M.noise * fbm(nA, wx / M.sizeKm, wy / M.sizeKm, 3) + M.base);
            f.mount[k] = mount;
            f.hill[k] = ramp(I.range, fbm(nC, wx / I.sizeKm, wy / I.sizeKm, 3) + I.tilt * tilt);
            f.start[k] = S.base + S.tilt * tilt + S.mountain * mount + S.noise * fbm(nB, x / S.sizeKm, y / S.sizeKm, 5);
            const d = Math.hypot((wx - dx0) / (this.wKm * G.dry.size[0]), (wy - dy0) / (this.hKm * G.dry.size[1])) + G.dry.noise * fbm(nA, x / G.dry.sizeKm + 80, y / G.dry.sizeKm, 4);
            f.dry[k] = 1 - ramp(G.dry.range, d);
            f.rainNoise[k] = fbm(nW, x / G.rain.sizeKm - 30, y / G.rain.sizeKm + 12, 2);
            f.edge[k] = nB(i * c / G.erosion.edgeSizeKm, j * c / G.erosion.edgeSizeKm);
            f.detail[k] = nB(x / G.detailSizeKm, y / G.detailSizeKm);
        }
        return f;
    };

    // Relief and rain. The mountains are shaped by the water that runs down them (each point is higher
    // than the one it drains into, and less so where a lot of water passes): so valleys, ridges and
    // rivers match, and there are no random puddles.
    World.prototype.generateBase = function () {
        const f = this.seedFields(), s = this.settings, n = this.n;
        this.maxAltitudeM = s.highestPeakM;                  // also the limit for the edits
        const relief = [s.seed, s.mountains, s.highestPeakM].join('/');
        if (this._reliefKey !== relief) { this.generateRelief(f); this._reliefKey = relief; }
        const R = Config.generator.rain;
        for (let k = 0; k < n; k++) this.rain[k] = clamp(R.base + R.perSetting * s.rain + R.noise * f.rainNoise[k] + R.mountain * f.mount[k] - R.dry * f.dry[k] * (R.dryBase - R.dryPerSetting * s.rain), R.limits[0], R.limits[1]);
        this.chooseLakes();
    };
    World.prototype.generateRelief = function (f) {
        const G = Config.generator, E = G.erosion, U = G.lift, W = this.W, c = this.cell, n = this.n, h = this.base, mountains = this.settings.mountains;
        const lift = this._lift || (this._lift = new Float32Array(n)), area = this._area || (this._area = new Float32Array(n));
        const down = this.down, order = this.order;
        for (let k = 0; k < n; k++) {
            lift[k] = U.base + (U.hill + U.hillPerSetting * mountains) * f.hill[k] * f.hill[k] + (U.mountain + U.mountainPerSetting * mountains) * f.mount[k] * (U.mountainFlat + (1 - U.mountainFlat) * f.hill[k]);
            h[k] = f.start[k];
        }
        for (let it = 0; it < E.passes; it++) {
            this.flow(h, 1e-5);
            area.fill(c * c);
            for (let i = n - 1; i >= 0; i--) { const k = order[i]; if (down[k] >= 0) area[down[k]] += area[k]; }
            for (let i = 0; i < n; i++) {
                const k = order[i], q = down[k];
                if (q < 0) { h[k] = E.edgeBase + E.edgeLift * Math.max(0, lift[k] - E.edgeFrom) + E.edgeNoise * f.edge[k]; continue; }
                const L = ((k - q) % W === 0 || Math.abs(k - q) === 1) ? c : c * 1.414;
                h[k] = h[q] + Math.min(E.maxStep * L, lift[k] * E.lift * L / Math.pow(area[k] + E.area, E.areaPower));
            }
        }
        for (let it = 0; it < Math.round(G.smoothingKm / c); it++) this.soften(h);
        for (let k = 0; k < n; k++) h[k] = clamp(h[k] + G.detail * f.detail[k], G.limits[0], G.limits[1]) * G.reliefScaleM;   // from here on: metres
        const stretch = (this.settings.highestPeakM - G.reliefScaleM) / (G.reliefScaleM - G.lowlandM);   // 0 at the starting value
        if (stretch) for (let k = 0; k < n; k++) if (h[k] > G.lowlandM) h[k] += (h[k] - G.lowlandM) * stretch;
    };
    World.prototype.soften = function (a) {
        const W = this.W, H = this.H, o = this._tmp; o.set(a);
        for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x; a[k] = o[k] * 0.4 + (o[k - 1] + o[k + 1] + o[k - W] + o[k + W]) * 0.11 + (o[k - W - 1] + o[k - W + 1] + o[k + W - 1] + o[k + W + 1]) * 0.04; }
    };

    // The lakes are chosen on the untouched land, from the seed and the settings only (not from the rules)
    World.prototype.chooseLakes = function () {
        const L = Config.lakes, s = this.settings, base = this.base;
        this.gatherWater(base); this._flowOnBase = true;
        const rivers = this.riverLines(Config.rules.minRiverLengthKm, 0), lakes = [], spots = [];
        const r = rng(s.seed * 53 + 11), want = s.rivers < L.noLakeBelow ? 0 : s.rivers > L.twoLakesAbove ? 2 : 1;
        for (const l of rivers) for (let i = 8; i < l.pts.length - 8; i += 4) {
            const p = l.pts[i], k = this.idx(p[0], p[1]);
            if (this.acc[k] > L.riverWater[0] && this.acc[k] < L.riverWater[1] && base[k] < L.maxAltitudeM && this.rain[k] > L.minRain && p[0] > L.borderKm[0] && p[1] > L.borderKm[1] && p[0] < this.wKm - L.borderKm[0] && p[1] < this.hKm - L.borderKm[1]) spots.push([p, l.pts[i + 6]]);
        }
        for (let m = 0, used = []; m < want && spots.length; m++) {
            const [p, q] = spots[Math.floor(r() * spots.length)]; if (used.some(u => Math.hypot(u[0] - p[0], u[1] - p[1]) < L.spacingKm)) continue; used.push(p);
            const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ax = (q[0] - p[0]) / len, ay = (q[1] - p[1]) / len, pts = [];
            for (let t = -1; t <= 1.001; t += 0.25) { const side = (r() - 0.5) * L.wobbleKm; pts.push([p[0] + ax * t * L.halfLengthKm - ay * side, p[1] + ay * t * L.halfLengthKm + ax * side, L.halfWidthKm * Math.sqrt(1 - 0.72 * t * t) * (0.75 + 0.5 * r())]); }
            lakes.push({ lake: true, pts });
        }
        for (const cells of this.hollows(base)) lakes.push({ lake: true, cells, pts: [] });
        this.bornLakes = lakes;
        const born = this._born || (this._born = new Uint8Array(this.n)); born.fill(0);
        for (const l of lakes) if (l.cells) for (const k of l.cells) born[k] = 1;
    };

    // ---- From causes to effects ---------------------------------------------------------------------
    // what: 'all' (default); 'water' = water lines and rules; 'altitude' = altitudes and rules, the
    // rivers stay where they are; 'rules' = only what grows. The last three are for a stroke in progress.
    World.prototype.recompute = function (what) {
        const mode = what || 'all', t0 = now();
        if (mode === 'all' || mode === 'altitude') this.applyAltitudes();
        if (mode === 'all') this.traceRivers();
        const t1 = now();
        if (mode === 'all' || mode === 'water') this.rasterizeWater();
        this.applyRules();
        const t2 = now();
        this.time = { relief: t1 - t0, rules: t2 - t1, total: t2 - t0 };
        return this.time;
    };

    World.prototype.applyAltitudes = function () {
        const n = this.n, e = this.elev, g = this.ground, V = Config.water;
        for (let k = 0; k < n; k++) e[k] = g[k] = clamp(this.base[k] + this.dElev[k], 0, this.maxAltitudeM);
        // The person's drawing wins: under a drawn river the land adapts and becomes a valley
        const W = this.W, H = this.H, c = this.cell, R = V.valleyRadiusKm;
        for (const line of this.drawnWater) {
            // water runs down: a river drawn uphill is followed from its high end, or it would flatten the mountain
            const first = line.pts[0], end = line.pts[line.pts.length - 1];
            const uphill = !line.lake && g[this.idx(end[0], end[1])] > g[this.idx(first[0], first[1])];
            let level = Infinity;
            for (const p of uphill ? line.pts.slice().reverse() : line.pts) {
                level = Math.min(level, e[this.idx(p[0], p[1])]);
                const x0 = Math.max(0, Math.floor((p[0] - R) / c)), x1 = Math.min(W - 1, Math.floor((p[0] + R) / c));
                const y0 = Math.max(0, Math.floor((p[1] - R) / c)), y1 = Math.min(H - 1, Math.floor((p[1] + R) / c));
                for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
                    const d = Math.max(0, Math.hypot((i + 0.5) * c - p[0], (j + 0.5) * c - p[1]) - line.r) / R;
                    if (d < 1) { const k = j * W + i, m = Math.max(0, level - V.valleyDepthM + V.valleyRiseM * d * d); if (e[k] > m) e[k] = m; }
                }
            }
        }
    };

    // Where each cell drains: fill the hollows starting from the edges, then follow the steepest way down.
    // eps: tiny slope given to flat water, in the unit of e
    World.prototype.flow = function (e, eps) {
        const W = this.W, H = this.H, n = this.n, fill = this.fill, down = this.down, order = this.order, heap = this._heap, key = this._key, closed = this._closed;
        closed.fill(0); down.fill(-1); let hn = 0;
        const push = k => { let i = ++hn; const v = fill[k]; while (i > 1) { const p = i >> 1; if (key[p] <= v) break; heap[i] = heap[p]; key[i] = key[p]; i = p; } heap[i] = k; key[i] = v; };
        const pop = () => {
            const top = heap[1], last = heap[hn], v = key[hn]; hn--; if (hn === 0) return top; let i = 1;
            for (;;) { let c = i << 1; if (c > hn) break; if (c < hn && key[c + 1] < key[c]) c++; if (key[c] >= v) break; heap[i] = heap[c]; key[i] = key[c]; i = c; }
            heap[i] = last; key[i] = v; return top;
        };
        const DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1], DL = [1, 1, 1, 1, 1.414, 1.414, 1.414, 1.414];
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
                if (!closed[q]) { closed[q] = 1; down[q] = k; fill[q] = Math.max(e[q], fill[k] + eps * (1 + ((q * 2654435761) >>> 24) / 255)); push(q); }
                else if (closed[q] === 2) { const s = (fill[k] - fill[q]) / DL[d]; if (s > best) { best = s; bd = q; } }
            }
            if (best > 0 && !edge) down[k] = bd; else if (edge) down[k] = -1;
        }
    };

    // Add up the rain that comes down: this.acc says how much water passes through each cell
    World.prototype.gatherWater = function (e) {
        const n = this.n, acc = this.acc, down = this.down, order = this.order, area = this.cell * this.cell, V = Config.water;
        this.flow(e, 0.016);
        for (let k = 0; k < n; k++) acc[k] = area * (V.runoffDry + V.runoffRain * this.rain[k] * this.rain[k]);
        for (let i = n - 1; i >= 0; i--) { const k = order[i]; if (down[k] >= 0) acc[down[k]] += acc[k]; }
    };

    // River lines, from the springs down to a bigger river or to the edge. In the mountains a spring needs
    // less water; springDrop 0 leaves those springs out
    World.prototype.riverLines = function (minLengthKm, springDrop) {
        const W = this.W, n = this.n, fill = this.fill, down = this.down, acc = this.acc, c = this.cell, V = Config.water;
        const min = V.riverThresholdMax * Math.pow(V.riverThresholdDrop, this.settings.rivers), lines = [], seen = new Uint8Array(n), hasUp = new Uint8Array(n);
        const river = k => acc[k] >= min || (springDrop > 0 && acc[k] >= min * (1 - springDrop * ramp(V.springAltitudeM, fill[k])));
        for (let k = 0; k < n; k++) if (down[k] >= 0 && river(k)) hasUp[down[k]] = 1;
        const starts = []; for (let k = 0; k < n; k++) if (!hasUp[k] && river(k)) starts.push(k);
        starts.sort((a, b) => fill[b] - fill[a]);
        const step = Math.max(1, Math.round(V.pointStepKm / c));
        for (const s of starts) {
            const cells = []; let k = s;
            while (k >= 0) { cells.push(k); if (seen[k]) break; seen[k] = 1; k = down[k]; }
            if (cells.length * c < minLengthKm) continue;
            let pts = [];
            for (let i = 0; i < cells.length; i += step) { const q = cells[i]; pts.push([(q % W + 0.5) * c, (Math.floor(q / W) + 0.5) * c, acc[q]]); }
            const q = cells[cells.length - 1]; pts.push([(q % W + 0.5) * c, (Math.floor(q / W) + 0.5) * c, acc[q]]);
            for (let it = 0; it < 3; it++) {   // round the corners
                const o = [pts[0]]; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25, a[2] * .75 + b[2] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75, a[2] * .25 + b[2] * .75]); }
                o.push(pts[pts.length - 1]); pts = o;
            }
            lines.push({ pts: pts.map(p => [p[0], p[1], clamp(V.halfWidthBaseKm + V.halfWidthGrowthKm * Math.sqrt(p[2]), V.halfWidthKm[0], V.halfWidthKm[1])]) });
        }
        return lines;
    };

    // Closed hollows deep and wide enough to hold a lake, as lists of cells (needs flow() on the same land)
    World.prototype.hollows = function (g) {
        const W = this.W, n = this.n, fill = this.fill, L = Config.lakes, area = this.cell * this.cell, lake = new Uint8Array(n), stack = [], out = [];
        for (let k0 = 0; k0 < n; k0++) {
            if (lake[k0] || fill[k0] - g[k0] < L.hollowDepthM) continue;
            const cells = []; stack.push(k0); lake[k0] = 1;
            while (stack.length) {
                const k = stack.pop(); cells.push(k); const x = k % W;
                for (const d of [1, -1, W, -W]) {
                    const q = k + d; if (q < 0 || q >= n || (d === 1 && x === W - 1) || (d === -1 && x === 0)) continue;
                    if (!lake[q] && fill[q] - g[q] >= L.hollowShoreM) { lake[q] = 1; stack.push(q); }
                }
            }
            if (cells.length * area >= L.hollowMinKm2) out.push(cells);
        }
        return out;
    };

    // Rivers follow the relief. The lakes the map was born with stay; new hollows fill up.
    World.prototype.traceRivers = function () {
        const untouched = this.elev.every((v, k) => v === this.base[k]);
        if (!(untouched && this._flowOnBase)) this.gatherWater(this.elev);      // chooseLakes has just done it for the untouched land
        this._flowOnBase = untouched;
        const lines = this.riverLines(this.rules.minRiverLengthKm, Config.water.springMountainDrop).concat(this.bornLakes);
        // measured on the land before digging: a drawn river stays a river
        for (const cells of this.hollows(this.ground)) if (cells.some(k => !this._born[k])) lines.push({ lake: true, cells, pts: [] });
        this.genLines = lines;
    };

    // Water lines -> cells
    World.prototype.rasterizeWater = function () {
        const W = this.W, H = this.H, c = this.cell, w = this.water, big = this._big; w.fill(0); big.fill(0);
        this.lines = this.genLines.concat(this.drawnWater.map(l => ({ lake: l.lake, drawn: true, pts: l.pts.map(p => [p[0], p[1], l.r]) })));
        for (const line of this.lines) if (line.cells) for (const k of line.cells) { w[k] = WATER.LAKE; big[k] = 1; }
        for (const line of this.lines) for (let i = 0; i < line.pts.length; i++) {
            const a = line.pts[i], b = line.pts[Math.min(i + 1, line.pts.length - 1)];
            const L = Math.hypot(b[0] - a[0], b[1] - a[1]), steps = Math.max(1, Math.ceil(L / (c * 0.5)));
            for (let s = 0; s <= steps; s++) {
                const t = s / steps, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, r = a[2] + (b[2] - a[2]) * t, reach = Math.max(r, c * 0.55);
                const x0 = Math.max(0, Math.floor((x - r) / c)), x1 = Math.min(W - 1, Math.floor((x + r) / c)), y0 = Math.max(0, Math.floor((y - r) / c)), y1 = Math.min(H - 1, Math.floor((y + r) / c));
                for (let j = y0; j <= y1; j++) for (let k = x0; k <= x1; k++) {
                    const q = j * W + k, near = Math.hypot((k + 0.5) * c - x, (j + 0.5) * c - y);
                    if (near <= reach) { if (line.lake) w[q] = WATER.LAKE; else if (!w[q]) w[q] = WATER.RIVER; if (line.lake || r > Config.water.bigRiverHalfWidthKm) big[q] = 1; }
                }
            }
        }
        this.distance(w, this.dist);
        this.distance(big, this.distBig);
    };

    // Exact distance (km) from the nearest marked cell, in two passes
    World.prototype.distance = function (marks, out) {
        const W = this.W, H = this.H, INF = 1e12, m = Math.max(W, H), f = new Float64Array(m), v = new Int32Array(m), z = new Float64Array(m + 1);
        const pass = (len, start, stride) => {
            for (let q = 0; q < len; q++) f[q] = out[start + q * stride];
            let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
            for (let q = 1; q < len; q++) {
                let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
                while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
                k++; v[k] = q; z[k] = s; z[k + 1] = INF;
            }
            k = 0; for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; const d = q - v[k]; out[start + q * stride] = d * d + f[v[k]]; }
        };
        for (let k = 0; k < this.n; k++) out[k] = marks[k] ? 0 : 1e9;
        for (let x = 0; x < W; x++) pass(H, x, W);
        for (let y = 0; y < H; y++) pass(W, y * W, 1);
        for (let k = 0; k < this.n; k++) out[k] = Math.min(99, Math.sqrt(out[k]) * this.cell);
    };

    // The rules: every map, drawn or generated, follows them
    World.prototype.applyRules = function () {
        const W = this.W, H = this.H, c = this.cell, n = this.n, e = this.elev, R = this.rules, V = Config.water, S = Config.soil, F = Config.fertility, T = Config.forest, P = Config.stone, D = Config.food;
        const seed = this.settings.seed;
        if (this._noiseSeed !== seed) {   // small variety, fixed for the seed
            const a = makeNoise(seed * 31 + 9), b = makeNoise(seed * 31 + 10), N = Config.ruleNoise;
            this._nd = this._nd || new Float32Array(n); this._ns = this._ns || new Float32Array(n); this._noiseSeed = seed;
            for (let k = 0; k < n; k++) { const x = (k % W + 0.5) * c, y = (Math.floor(k / W) + 0.5) * c; this._nd[k] = fbm(a, x / N.rockSandForestKm, y / N.rockSandForestKm, 3); this._ns[k] = b(x / N.stoneKm, y / N.stoneKm); }
        }
        const coverLow = T.coverPerSetting * this.settings.forests, coverRange = [T.coverStart[0] - coverLow, T.coverStart[1] - coverLow], qual = S.quality;
        for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
            const k = j * W + i, h = e[k], rain = this.rain[k], nd = this._nd[k], set = this.soilSet[k], underWater = this.water[k] > 0;
            const slope = Math.hypot(e[i < W - 1 ? k + 1 : k] - e[i > 0 ? k - 1 : k], e[j < H - 1 ? k + W : k] - e[j > 0 ? k - W : k]) / (2 * c);
            this.slope[k] = slope;
            // soil
            let rock = clamp(ramp(S.rockAltitudeM, h + S.rockAltitudeNoiseM * nd) + ramp(S.rockSlope, slope) * S.rockSlopeWeight, 0, 1);
            let sand = clamp(1 - ramp(S.sandRain, rain + S.sandRainNoise * nd), 0, 1) * (1 - rock);
            let soil = rock > S.rockFrom ? SOIL.ROCK : sand > S.sandFrom ? SOIL.SAND : (this.dist[k] < S.fertileWaterKm && slope < S.fertileMaxSlope && h < S.fertileMaxAltitudeM) ? SOIL.FERTILE : SOIL.PLAIN;
            if (set !== SOIL.NONE) { soil = set; sand = set === SOIL.SAND ? 1 : 0; rock = set === SOIL.ROCK ? 1 : 0; }
            this.soil[k] = soil; this.rock[k] = rock; this.sand[k] = sand;
            // moisture: rain plus nearby water. The same value is shown, drawn and used for fertility
            const near = Math.exp(-Math.pow(this.dist[k] / R.smallRiverReachKm, V.smallRiverFalloff)) * V.smallRiverWeight, nearBig = Math.exp(-Math.pow(this.distBig[k] / R.bigWaterReachKm, V.bigWaterFalloff));
            const fromWater = R.waterMoistureMax * Math.max(near, nearBig);
            let moist = clamp(R.rainMoistureMax * rain + fromWater, 0, 1);
            if (set === SOIL.SAND) moist = Math.max(moist * S.paintedSandKeeps, fromWater);
            this.moist[k] = moist;
            // fertility
            const quality = soil === SOIL.FERTILE ? qual.fertile : soil === SOIL.PLAIN ? qual.plain : soil === SOIL.SAND ? qual.sand : qual.rock;
            const fert = underWater ? 0 : clamp(quality * ramp(F.moisture, moist) * (1 - R.slopeFertilityLossMax * ramp(F.slope, slope)) * (1 - R.altitudeFertilityLossMax * ramp(F.altitudeM, h)), 0, 1);
            this.fert[k] = fert;
            // forest
            let wood = ramp(T.moisture, moist) * (T.lowlandShare + (1 - T.lowlandShare) * ramp(T.lowlandM, h)) * (1 - ramp(T.treeLineM, h)) * ramp(coverRange, nd * T.coverNoise + T.coverBase + T.coverHills * ramp(T.coverHillsM, h));
            wood *= (1 - sand) * (1 - T.rockPenalty * rock);
            if (this.woodSet[k] >= 0) wood = this.woodSet[k];
            this.wood[k] = underWater ? 0 : wood;
            // stone
            let stone = ramp(P.rock, rock) * ramp(P.patch, this._ns[k] * 0.5 + P.patchBase);
            if (this.stoneSet[k] >= 0) stone = this.stoneSet[k];
            this.stone[k] = underWater ? 0 : stone;
            // food
            this.food[k] = clamp(D.fromFertility * fert + D.fromForest * this.wood[k] * ramp(D.forestMoisture, moist), 0, 1);
        }
    };

    // ---- Settings and rules -----------------------------------------------------------------------
    // Values out of range go to the nearest limit; anything that is not a number is refused (returns false)
    World.prototype.setSetting = function (name, value) { return this.setNumber(this.settings, Config.settingLimits, name, value, name === 'seed' || name === 'highestPeakM'); };
    World.prototype.setRule = function (name, value) { return this.setNumber(this.rules, Config.ruleLimits, name, value, false); };
    World.prototype.setNumber = function (target, limits, name, value, whole) {
        if (value === '' || value === null || !Number.isFinite(+value) || !limits[name]) return false;
        const v = clamp(whole ? Math.round(+value) : +value, limits[name][0], limits[name][1]);
        if (target[name] === v) return false;
        target[name] = v;
        if (target === this.settings && name !== 'forests') this.generateBase();
        this.recompute();
        return true;
    };
    World.prototype.resetRules = function () { Object.assign(this.rules, Config.rules); this.recompute(); };
    World.prototype.newMap = function (seed) { this.clearEdits(); this.settings.seed = seed; this.generateBase(); this.recompute(); };

    // ---- Hand edits -----------------------------------------------------------------------------
    // These only change the edits: call recompute() afterwards.
    World.prototype.brush = function (xKm, yKm, radiusKm, fn) {
        const W = this.W, H = this.H, c = this.cell;
        const x0 = Math.max(0, Math.floor((xKm - radiusKm) / c)), x1 = Math.min(W - 1, Math.floor((xKm + radiusKm) / c));
        const y0 = Math.max(0, Math.floor((yKm - radiusKm) / c)), y1 = Math.min(H - 1, Math.floor((yKm + radiusKm) / c));
        for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
            const d = Math.hypot((i + 0.5) * c - xKm, (j + 0.5) * c - yKm) / radiusKm;   // circular test, never a square
            if (d < 1) fn(j * W + i, d);
        }
    };
    // Marks spread evenly along a segment: fn(x, y, number of marks)
    World.prototype.along = function (a, b, radiusKm, fn) {
        const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (radiusKm * Config.brushes.stampStep)));
        for (let s = 0; s < n; s++) { const t = (s + 0.5) / n; fn(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, n); }
    };
    // Raise (metres > 0) or lower (< 0): the metres of the elapsed time are shared out along the path
    World.prototype.paintAltitude = function (a, b, radiusKm, metres) {
        this.along(a, b, radiusKm, (x, y, n) => this.brush(x, y, radiusKm, (k, d) => {
            const soft = (1 - d * d) * (1 - d * d);
            this.dElev[k] = clamp(this.base[k] + this.dElev[k] + metres / n * soft, 0, this.maxAltitudeM) - this.base[k];
        }));
    };
    World.prototype.paintSoil = function (a, b, radiusKm, soil) {
        this.along(a, b, radiusKm, (x, y) => this.brush(x, y, radiusKm, k => { this.soilSet[k] = soil; }));
        this.brush(b[0], b[1], radiusKm, k => { this.soilSet[k] = soil; });
    };
    // Forest and stone move towards the chosen amount, up or down, and fade at the edge. What counts is
    // where the brush passed, not for how long: each stroke remembers its starting values.
    World.prototype.beginAmount = function (layer) {   // layer: 'wood' or 'stone'
        const set = layer === 'wood' ? this.woodSet : this.stoneSet, from = new Float32Array(this.n);
        for (let k = 0; k < this.n; k++) from[k] = set[k] >= 0 ? set[k] : this[layer][k];
        return { set, from, weight: new Float32Array(this.n) };
    };
    World.prototype.paintAmount = function (stroke, a, b, radiusKm, amount) {
        const core = Config.brushes.solidCore, mark = (k, d) => {
            const w = 1 - smooth(core, 1, d);
            if (w > stroke.weight[k]) { stroke.weight[k] = w; stroke.set[k] = stroke.from[k] + (amount - stroke.from[k]) * w; }
        };
        this.along(a, b, radiusKm, (x, y) => this.brush(x, y, radiusKm, mark));
        this.brush(b[0], b[1], radiusKm, mark);
    };
    World.prototype.clearForest = function (a, b, radiusKm) {
        this.along(a, b, radiusKm, (x, y) => this.brush(x, y, radiusKm, k => { this.woodSet[k] = 0; }));
        this.brush(b[0], b[1], radiusKm, k => { this.woodSet[k] = 0; });
    };
    World.prototype.erase = function (a, b, radiusKm) {
        const wipe = (x, y) => {
            this.brush(x, y, radiusKm, k => { this.dElev[k] = 0; this.soilSet[k] = SOIL.NONE; this.woodSet[k] = -1; this.stoneSet[k] = -1; });
            this.drawnWater = this.drawnWater.filter(l => !l.pts.some(p => Math.hypot(p[0] - x, p[1] - y) < radiusKm + l.r));
        };
        this.along(a, b, radiusKm, wipe); wipe(b[0], b[1]);
    };
    // Rivers and lakes are lines with a width. Returns the new line; extend it with extendWater.
    World.prototype.beginWater = function (x, y, lake, halfWidthKm) {
        const line = { lake: !!lake, r: halfWidthKm, pts: [[x, y]] }; this.drawnWater.push(line); return line;
    };
    World.prototype.extendWater = function (line, x, y, last) {
        const B = Config.brushes, q = line.pts[line.pts.length - 1], d = Math.hypot(x - q[0], y - q[1]);
        if (d < (last ? 0.01 : B.pointStepKm)) return null;
        const f = last ? 1 : B.follow, p = [q[0] + (x - q[0]) * f, q[1] + (y - q[1]) * f]; line.pts.push(p);
        return [q, p];
    };
    World.prototype.clearEdits = function () { this.dElev.fill(0); this.soilSet.fill(SOIL.NONE); this.woodSet.fill(-1); this.stoneSet.fill(-1); this.drawnWater = []; };

    // ---- Saving -------------------------------------------------------------------------------------
    const copyWater = list => list.map(l => ({ r: l.r, lake: !!l.lake, pts: l.pts.map(p => p.slice()) }));
    const LAYERS = [['dElev', 0], ['soilSet', SOIL.NONE], ['woodSet', -1], ['stoneSet', -1]];
    // Quick copy for Undo
    World.prototype.saveState = function () {
        const s = { settings: Object.assign({}, this.settings), rules: Object.assign({}, this.rules), drawnWater: copyWater(this.drawnWater) };
        for (const [name] of LAYERS) s[name] = this[name].slice();
        return s;
    };
    World.prototype.loadState = function (s) {
        const regen = Object.keys(this.settings).some(k => this.settings[k] !== s.settings[k]);
        this.settings = Object.assign({}, s.settings); this.rules = Object.assign({}, s.rules); this.drawnWater = copyWater(s.drawnWater);
        for (const [name] of LAYERS) this[name].set(s[name]);
        if (regen) this.generateBase();
        this.recompute();
    };
    World.prototype.sameState = function (s) {
        for (const [name] of LAYERS) { const a = this[name], b = s[name]; for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) return false; }
        return JSON.stringify([this.settings, this.rules, this.drawnWater]) === JSON.stringify([s.settings, s.rules, s.drawnWater]);
    };
    // Plain object for storage: only the edited cells, with the exact values (9 digits are enough for a Float32)
    World.prototype.pack = function () {
        const o = { version: 1, settings: this.settings, rules: this.rules, water: this.drawnWater };
        for (const [name, none] of LAYERS) { const a = this[name], r = []; for (let k = 0; k < a.length; k++) if (a[k] !== none) r.push(k, +a[k].toPrecision(9)); o[name] = r; }
        return o;
    };
    World.prototype.unpack = function (o) {
        if (!o || o.version !== 1) return false;
        this.clearEdits();
        const read = (target, from, limits) => { for (const k of Object.keys(target)) if (from && Number.isFinite(from[k])) target[k] = clamp(from[k], limits[k][0], limits[k][1]); };
        read(this.settings, o.settings, Config.settingLimits); read(this.rules, o.rules, Config.ruleLimits);
        for (const [name] of LAYERS) for (let i = 0; i < o[name].length; i += 2) this[name][o[name][i]] = o[name][i + 1];
        this.drawnWater = copyWater(o.water);
        this.generateBase(); this.recompute();
        return true;
    };

    return { World, SOIL, WATER, clamp, smooth, rng };
});
