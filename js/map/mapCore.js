// mapCore.js - The map: data and rules only. It never draws and knows nothing about Phaser or the page.
// The same file runs in the browser and in Node: const MapCore = require('./js/map/mapCore.js').
//
// Idea: the person draws CAUSES (altitude, water, soil, forests, stone); the rules compute the EFFECTS
// (rivers that follow the relief, moisture, fertility, food). Hand edits are kept apart from the
// generated base, so they survive when the rules or the settings change.
// Water and land settle in this order: land, rivers, lakes, moisture and fertility. The last gesture wins:
// what has not just been touched is what adapts. A river always ends in a river, in a lake or at the edge.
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
        // generated land (from the seed and the settings), never changed once made: Undo and the files keep the same object.
        // { key, relief, reliefKey, fresh, base, rain, baseDepth, lakes, mask, numbers, down, order, fill, acc, rivers, ... }
        this.gen = null;
        // the parts of it that are used the most
        this.base = null;                                    // altitude (m)
        this.rain = null;
        this.baseDepth = null;                               // how deep the natural hollows are (m)
        this.bornLakes = [];                                 // lakes chosen when the map is born
        this._loaded = null;                                 // generated land read from a file: used again if the settings come back to it
        // hand edits, kept apart from the base
        this.dElev = new Float32Array(n);                    // altitude added or removed (m)
        this.soilSet = new Uint8Array(n).fill(SOIL.NONE);
        this.woodSet = new Float32Array(n).fill(-1);
        this.stoneSet = new Float32Array(n).fill(-1);
        // Drawn or moved water, never changed after the gesture: { id, lake, depth (m), pts: [[x, y, half width, dig 0..1, depth (m)]]
        // (km), moved, group, snap: retouches of the land near the line at that moment, z: { relief: water altitude of each point } }
        this.drawnWater = [];
        this.pending = null;                                 // the line being drawn
        this.removed = [];                                   // water taken away: { lake, cells, course, group }
        this.lakeStates = [];                                // lakes changed since they were born: { src, key, level, bed, cells }
        this.grown = [];                                     // rivers born from a retouch, they stay where they were born: { key, cells, pts, snap }
        this.nextId = 1;
        // computed layers
        this.ground = new Float32Array(n);                   // altitude before rivers and lakes dig into it (m)
        this.elev = new Float32Array(n);                     // final altitude, bottom of the lakes and of the drawn rivers included (m)
        this.surf = new Float32Array(n);                     // the same, with the surface of the lakes (m)
        this.topM = 0;                                       // highest point of the map (m)
        this.bowl = new Float32Array(n); this.dig = new Float32Array(n);   // metres taken away by lakes and by drawn rivers
        this.lakeAt = new Int32Array(n);                     // number of the lake in the cell + 1, or 0
        this.level = new Float32Array(n); this.depth = new Float32Array(n);   // lakes: water altitude and depth (m)
        this.riverDepth = new Float32Array(n);               // rivers: depth without the later retouches of the bed (m)
        this.riverWas = new Float32Array(n);                 // and the retouches that were already there when the river was made (m)
        this.fill = new Float32Array(n); this.acc = new Float32Array(n);
        this.spill = new Float32Array(n);                    // altitude the water must reach to leave the cell (m)
        this.wet = new Float32Array(n);                      // like acc, without the water of the removed rivers
        this.down = new Int32Array(n); this.order = new Int32Array(n);
        this.water = new Uint8Array(n);                      // see WATER
        this.dist = new Float32Array(n); this.distBig = new Float32Array(n);
        this.moist = new Float32Array(n); this.slope = new Float32Array(n);
        this.soil = new Uint8Array(n); this.sand = new Float32Array(n); this.rock = new Float32Array(n);
        this.fert = new Float32Array(n); this.wood = new Float32Array(n); this.stone = new Float32Array(n);
        this.food = new Float32Array(n);
        this.rivers = [];                                    // { line (null if not drawn), grown (null if not born from a retouch), pts, cells, into (river or null), blocked }
        this.lakes = [];                                     // { src, line, born, level, bed: cells it has ever covered, cells, untouched }
        this.dryHollows = [];                                // hollows made by hand without enough water: lists of cells
        this.time = {};
        // working memory
        this._heap = new Int32Array(n + 1); this._key = new Float32Array(n + 1); this._closed = new Uint8Array(n);
        this._big = new Uint8Array(n); this._tmp = new Float32Array(n);
        this._land = new Float32Array(n); this._land2 = new Float32Array(n); this._trench = new Float32Array(n);
        this._owner = new Int32Array(n); this._from = new Int32Array(n); this._stamp = new Int32Array(n); this._mark = 0;
        this._noRiver = new Uint8Array(n); this._noLake = new Uint8Array(n); this._shapes = new WeakMap(); this._beds = new WeakMap();
        this._cut = new Uint8Array(n); this._hold = new Int32Array(n); this._new = new Float32Array(n);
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
    // The result is a new object: the old one may still be in use by Undo.
    const WATER_NUMBERS = ['runoffDry', 'runoffRain', 'riverThresholdMax', 'riverThresholdDrop', 'springAltitudeM', 'springMountainDrop', 'halfWidthBaseKm', 'halfWidthGrowthKm', 'halfWidthKm', 'pointStepKm', 'riverDepthM'];
    const genKeys = s => ({ reliefKey: [s.seed, s.mountains, s.highestPeakM].join('/'), key: [s.seed, s.mountains, s.highestPeakM, s.rain, s.rivers].join('/') });
    World.prototype.generateBase = function () {
        const s = this.settings, n = this.n, { reliefKey, key } = genKeys(s), old = this.gen, loaded = this._loaded;
        if (old && old.key === key) return;
        if (loaded && loaded.key === key) { this.useGen(loaded); return; }        // back to the settings of the file: back to its land
        const f = this.seedFields(), gen = { key, reliefKey, relief: reliefKey, fresh: true };
        if (old && old.reliefKey === reliefKey && old.fresh) { gen.base = old.base; gen.relief = old.relief; }
        else {
            this.generateRelief(f, gen.base = new Float32Array(n));
            if (loaded && loaded.reliefKey === reliefKey && loaded.base.every((v, k) => v === gen.base[k])) { gen.base = loaded.base; gen.relief = loaded.relief; }   // the generator has not changed since the file was saved
        }
        gen.numbers = {}; for (const name of WATER_NUMBERS) gen.numbers[name] = Config.water[name];
        const R = Config.generator.rain; gen.rain = new Float32Array(n);
        for (let k = 0; k < n; k++) gen.rain[k] = clamp(R.base + R.perSetting * s.rain + R.noise * f.rainNoise[k] + R.mountain * f.mount[k] - R.dry * f.dry[k] * (R.dryBase - R.dryPerSetting * s.rain), R.limits[0], R.limits[1]);
        this.useGen(gen); this.chooseLakes(gen); this.useGen(gen);
        const all = []; this.traceRivers(gen.numbers.springMountainDrop, this._owner.fill(-1), all);
        gen.rivers = all.map(r => ({ cells: Int32Array.from(r.cells), pts: r.pts, into: all.indexOf(r.into) }));
        this.linkRivers(gen);
    };
    World.prototype.useGen = function (gen) { this.gen = gen; this.base = gen.base; this.rain = gen.rain; this.baseDepth = gen.baseDepth; this.bornLakes = gen.lakes; this._born = gen.mask; };
    // The water on the untouched land: it stays the same, whatever is retouched
    World.prototype.measureGen = function (gen) {
        this._noRiver.fill(0); this.gatherWater(gen.base); this.measureSpill(gen.base);
        gen.baseDepth = new Float32Array(this.n); for (let k = 0; k < this.n; k++) gen.baseDepth[k] = this.spill[k] - gen.base[k];
        for (const name of ['down', 'order', 'fill', 'acc']) gen[name] = this[name].slice();
    };
    // For each cell of a generated river: which river and where along it, the next cell, half width (km) and depth (m)
    World.prototype.linkRivers = function (gen) {
        const n = this.n; gen.riverAt = new Int32Array(n).fill(-1); gen.placeAt = new Int32Array(n); gen.next = new Int32Array(n).fill(-1); gen.widthAt = new Float32Array(n); gen.deepAt = new Float32Array(n);
        gen.rivers.forEach((r, me) => {
            const own = r.cells.length - (r.into >= 0 ? 1 : 0);
            for (let i = 0; i < own; i++) { const k = r.cells[i]; gen.riverAt[k] = me; gen.placeAt[k] = i; gen.next[k] = i + 1 < r.cells.length ? r.cells[i + 1] : -1; gen.widthAt[k] = this.riverHalfWidth(gen.acc[k]); }
            this.underLine(r.pts, (k, w, d) => { if (d > gen.deepAt[k]) gen.deepAt[k] = d; });
        });
        for (let k = 0; k < n; k++) if (gen.riverAt[k] >= 0 && !gen.deepAt[k]) gen.deepAt[k] = this.riverDepthOf(gen.widthAt[k]);   // corners cut by the smooth line
        gen.springs = []; for (let k = 0; k < n; k++) if (gen.riverAt[k] >= 0) gen.springs.push(k);
        gen.springs.sort((a, b) => gen.fill[b] - gen.fill[a]);                                        // cells where a river could start, from the highest
    };
    World.prototype.generateRelief = function (f, h) {
        const G = Config.generator, E = G.erosion, U = G.lift, W = this.W, c = this.cell, n = this.n, mountains = this.settings.mountains;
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
    World.prototype.chooseLakes = function (gen) {
        const L = Config.lakes, s = this.settings, base = this.base, n = this.n;
        this.measureGen(gen);
        const traced = []; this.traceRivers(0, this._owner.fill(-1), traced);
        const all = traced.filter(l => l.cells.length * this.cell >= L.riverMinLengthKm), lakes = [], spots = [];
        const r = rng(s.seed * 53 + 11), want = s.rivers < L.noLakeBelow ? 0 : s.rivers > L.twoLakesAbove ? 2 : 1;
        for (const l of all) for (let i = 8; i < l.pts.length - 8; i += 4) {
            const p = l.pts[i], k = this.idx(p[0], p[1]);
            if (this.acc[k] > L.riverWater[0] && this.acc[k] < L.riverWater[1] && base[k] < L.maxAltitudeM && this.rain[k] > L.minRain && p[0] > L.borderKm[0] && p[1] > L.borderKm[1] && p[0] < this.wKm - L.borderKm[0] && p[1] < this.hKm - L.borderKm[1]) spots.push([p, l.pts[i + 6]]);
        }
        for (let m = 0, used = []; m < want && spots.length; m++) {
            const [p, q] = spots[Math.floor(r() * spots.length)]; if (used.some(u => Math.hypot(u[0] - p[0], u[1] - p[1]) < L.spacingKm)) continue; used.push(p);
            const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ax = (q[0] - p[0]) / len, ay = (q[1] - p[1]) / len, pts = [];
            for (let t = -1; t <= 1.001; t += 0.25) { const side = (r() - 0.5) * L.wobbleKm; pts.push([p[0] + ax * t * L.halfLengthKm - ay * side, p[1] + ay * t * L.halfLengthKm + ax * side, L.halfWidthKm * Math.sqrt(1 - 0.72 * t * t) * (0.75 + 0.5 * r())]); }
            lakes.push({ pts, cells: this.cellsUnder(pts) });
        }
        for (const cells of this.hollows(base)) lakes.push({ pts: [], cells: Int32Array.from(cells).sort() });
        // the water is as high as the lowest point of the shore; the bottom goes down towards the middle
        this.linkLakes(gen, lakes);
        for (const l of lakes) {
            l.level = Infinity;
            this.shore(l.cells, q => { if (!gen.mask[q]) l.level = Math.min(l.level, base[q]); });
            l.bowl = this.bowlOf(l.cells, l.level, L.depthM, base, false);
        }
    };
    World.prototype.linkLakes = function (gen, lakes) {
        gen.lakes = lakes; gen.mask = new Uint8Array(this.n);
        for (const l of lakes) { l.src = 'b' + l.cells[0]; l.own = new Set(l.cells); for (const k of l.cells) gen.mask[k] = 1; }
    };

    // ---- Shapes on the cells ------------------------------------------------------------------------
    // Cells around a list of cells, diagonals included (some may come up more than once). fn(cell), and edge() at the map edge
    World.prototype.shore = function (cells, fn, edge) {
        const W = this.W, H = this.H, st = this._stamp, id = ++this._mark;
        for (const k of cells) st[k] = id;
        for (const k of cells) {
            const x = k % W, y = (k - x) / W;
            for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
                if (!i && !j) continue; const u = x + i, v = y + j;
                if (u < 0 || v < 0 || u >= W || v >= H) { if (edge) edge(); } else if (st[v * W + u] !== id) fn(v * W + u);
            }
        }
    };
    // All the cells connected to the given ones, diagonals included, where test(cell) is true
    World.prototype.spread = function (from, test) {
        const W = this.W, H = this.H, st = this._stamp, id = ++this._mark, out = [];
        for (const k of from) if (st[k] !== id && test(k)) { st[k] = id; out.push(k); }
        for (let n = 0; n < out.length; n++) {
            const k = out[n], x = k % W, y = (k - x) / W;
            for (let j = Math.max(0, y - 1); j <= Math.min(H - 1, y + 1); j++) for (let i = Math.max(0, x - 1); i <= Math.min(W - 1, x + 1); i++) { const q = j * W + i; if (st[q] !== id && test(q)) { st[q] = id; out.push(q); } }
        }
        return Int32Array.from(out).sort();
    };
    // Cells covered by a line with a width: fn(cell, half width, depth)
    World.prototype.underLine = function (pts, fn) {
        const W = this.W, H = this.H, c = this.cell;
        for (let i = 0; i < pts.length; i++) {
            const a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)];
            const L = Math.hypot(b[0] - a[0], b[1] - a[1]), steps = Math.max(1, Math.ceil(L / (c * 0.5)));
            for (let s = 0; s <= steps; s++) {
                const t = s / steps, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, r = a[2] + (b[2] - a[2]) * t, deep = a[4] + (b[4] - a[4]) * t, reach = Math.max(r, c * 0.55);
                const x0 = Math.max(0, Math.floor((x - r) / c)), x1 = Math.min(W - 1, Math.floor((x + r) / c)), y0 = Math.max(0, Math.floor((y - r) / c)), y1 = Math.min(H - 1, Math.floor((y + r) / c));
                for (let j = y0; j <= y1; j++) for (let k = x0; k <= x1; k++) if (Math.hypot((k + 0.5) * c - x, (j + 0.5) * c - y) <= reach) fn(j * W + k, r, deep);
            }
        }
    };
    World.prototype.cellsUnder = function (pts) { const s = new Set(); this.underLine(pts, k => s.add(k)); return Int32Array.from(s).sort(); };
    // Cells crossed by a line, one after the other and never diagonal, so that nothing slips through. at: point of the line before each cell
    World.prototype.trail = function (pts) {
        const W = this.W, H = this.H, c = this.cell, cells = [], at = []; let px = -1, py = -1;
        const add = (x, y, i) => { const k = y * W + x; if (cells[cells.length - 1] !== k) { cells.push(k); at.push(i); } };
        for (let i = 0; i < Math.max(1, pts.length - 1); i++) {
            const a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)], steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (c * 0.25)));
            for (let s = 0; s <= steps; s++) {
                const x = clamp(Math.floor((a[0] + (b[0] - a[0]) * s / steps) / c), 0, W - 1), y = clamp(Math.floor((a[1] + (b[1] - a[1]) * s / steps) / c), 0, H - 1);
                if (px >= 0 && x !== px && y !== py) add(px, y, i);
                add(x, y, i); px = x; py = y;
            }
        }
        return { cells, at };
    };
    // Metres to take away so that a lake has its depth, more towards the middle. banks: high shores come down to the water as well
    World.prototype.bowlOf = function (cells, level, depthM, land, banks) {
        const V = Config.water, mark = this._big, far = this._tmp, out = [], metres = []; let most = 0;
        mark.fill(1); for (const k of cells) mark[k] = 0; this.distance(mark, far);
        for (const k of cells) if (far[k] > most) most = far[k];
        for (const k of cells) { const m = land[k] - Math.max(0, level - depthM * far[k] / most); if (m > 0) { out.push(k); metres.push(m); } }
        if (banks) {
            mark.fill(0); for (const k of cells) mark[k] = 1; this.distance(mark, far);
            for (let k = 0; k < this.n; k++) if (!mark[k] && far[k] < V.valleyRadiusKm) { const d = far[k] / V.valleyRadiusKm, m = land[k] - (level + V.valleyRiseM * d * d); if (m > 0) { out.push(k); metres.push(m); } }
        }
        return { cells: Int32Array.from(out), metres: Float32Array.from(metres) };
    };

    // ---- From causes to effects ---------------------------------------------------------------------
    // what: 'all' (default); 'water' = water lines and rules; 'altitude' = altitudes and rules, the
    // rivers stay where they are; 'rules' = only what grows. The last three are for a stroke in progress.
    World.prototype.recompute = function (what) {
        const mode = what || 'all', t0 = now();
        if (mode === 'all') this.settle();
        if (mode === 'all' || mode === 'altitude') this.applyAltitudes();
        const t1 = now();
        if (mode === 'all' || mode === 'water') this.rasterizeWater();
        this.applyRules();
        const t2 = now();
        this.time = { relief: t1 - t0, rules: t2 - t1, total: t2 - t0 };
        return this.time;
    };

    // Rivers and lakes depend on each other: repeat until nothing changes any more
    World.prototype.settle = function () {
        const n = this.n, land = this._land, land2 = this._land2, noRiver = this._noRiver, noLake = this._noLake;
        noRiver.fill(0); noLake.fill(0);
        for (const r of this.removed) { const m = r.lake ? noLake : noRiver; for (const k of r.cells) m[k] = 1; }
        for (let k = 0; k < n; k++) this.ground[k] = Math.max(0, this.base[k] + this.dElev[k]);
        this.lakeAt.fill(0); this._grownNow = null;
        for (let pass = 0; pass < Config.lakes.maxPasses; pass++) {
            this.listLakes();
            const digs = this.digWater();
            // the land as the water sees it. Lakes nobody has touched count as the land they were born on, so their rivers stay the same
            for (let k = 0; k < n; k++) {
                const l = this.lakeAt[k];
                land[k] = l ? (this.lakes[l - 1].untouched ? this.base[k] : this.level[k]) : Math.max(0, this.ground[k] - Math.max(this.bowl[k], this._trench[k]));
            }
            this.measureSpill(land);
            if (this.measureLines()) { pass--; continue; }          // a new line: its valley is dug now
            this.gatherWater(land); const down = this.down;
            if (digs) {
                this.down = this._down2 || (this._down2 = new Int32Array(n));
                for (let k = 0; k < n; k++) land2[k] = this.lakeAt[k] ? land[k] : Math.max(0, this.ground[k] - Math.max(this.bowl[k], this.dig[k], this._trench[k]));
                this.gatherWater(land2);
            }
            const down2 = this.down; this.buildRivers(down, down2);
            const changed = this.settleLakes();
            if (digs) { this._down2 = down; this.down = down2; }     // keep the way the water really goes
            if (!changed) { this.keepGrown(); return; }
        }
        this.keepGrown(); this.listLakes();                         // too many steps: the lakes keep the last shape
    };
    // The rivers born from a retouch are remembered once the water has settled
    World.prototype.keepGrown = function () {
        const key = this.gen.key, now = this._grownNow || [], old = this.grown.filter(g => g.key === key);
        if (now.length !== old.length || now.some((g, i) => g !== old[i])) this.grown = this.grown.filter(g => g.key !== key).concat(now);
    };

    // The lakes of this moment: born with the map, drawn, or hollows that filled up
    World.prototype.listLakes = function () {
        const relief = this.gen.relief, states = new Map(), out = this.lakes = [], at = this.lakeAt;
        for (const s of this.lakeStates) if (s.key === this.gen.key) states.set(s.src, s);
        const add = (src, line, born, first) => { const s = states.get(src), l = s || first; if (l) out.push({ src, line, born, level: l.level, bed: l.bed || l.cells, cells: l.cells, untouched: !s && !!born }); };
        for (const b of this.bornLakes) if (!b.cells.some(k => this._noLake[k])) add(b.src, null, b, b);
        for (const l of this.drawnWater) if (l.lake && l.z[relief]) { const s = this.shapeOf(l); add('d' + l.id, l, null, { level: l.z[relief][0], cells: s.cells }); }
        for (const s of states.values()) if (s.src[0] === 'h') add(s.src, null, null, s);
        at.fill(0); this.level.fill(0);
        out.forEach((l, i) => { for (const k of l.cells) if (!at[k] || l.level < this.level[k]) { at[k] = i + 1; this.level[k] = l.level; } });
    };

    // What the drawn and moved lines do to the land. _trench: only the part of a blocked river above the block, which holds water,
    // and the passage a river keeps open where its bed was raised less than its depth
    World.prototype.digWater = function () {
        const relief = this.gen.relief, bowl = this.bowl, dig = this.dig, trench = this._trench; let digs = false;
        const open = (k, raised, deep) => { if (raised > trench[k] && raised <= deep + 0.01) trench[k] = raised; };
        const deepen = (to, s) => { for (let i = 0; i < s.cells.length; i++) { const k = s.cells[i]; if (s.metres[i] > to[k]) to[k] = s.metres[i]; } };
        bowl.fill(0); dig.fill(0); trench.fill(0);
        for (const b of this.bornLakes) deepen(bowl, b.bowl);
        for (const k of this.gen.springs) if (!this._noRiver[k]) open(k, this.dElev[k], this.gen.deepAt[k]);
        for (const g of this.grown) if (g.key === this.gen.key) { const b = this.bedOf(g); g.cells.forEach((k, i) => open(k, this.dElev[k] - b.was(k), b.deep[i])); }
        for (const l of this.drawnWater) {
            if (!l.z[relief]) continue;
            const s = this.shapeOf(l); if (l.lake) { deepen(bowl, s.bowl); continue; }
            deepen(dig, s); digs = digs || s.cells.length > 0;
            const stop = this.blockedAt(l, s); if (stop < 0) continue;
            for (let i = 0; i < s.cells.length; i++) if (s.point[i] < stop) { const k = s.cells[i]; if (s.metres[i] > trench[k]) trench[k] = s.metres[i]; }
        }
        return digs;
    };
    // First point of a drawn river where the bed was raised more than its depth, or -1
    World.prototype.blockedAt = function (line, s) {
        for (let i = 0; i < s.pts.length; i++) { const k = s.at[i]; if (this.dElev[k] - s.was[i] > s.pts[i][4] + 0.01 && !this.lakeAt[k]) return i; }
        return -1;
    };
    // Retouches near a line when it was made. was(cell): metres already there
    const snapOf = snap => { const m = new Map(); for (let i = 0; i < snap.cells.length; i++) m.set(snap.cells[i], snap.metres[i]); return k => m.get(k) || 0; };
    World.prototype.snapNear = function (pts, reachKm) {
        const near = new Set(), cells = [], metres = [];
        for (const p of pts) this.brush(p[0], p[1], reachKm + p[2] + this.cell, k => { if (this.dElev[k]) near.add(k); });
        for (const k of near) { cells.push(k); metres.push(this.dElev[k]); }
        return { cells, metres };
    };
    // A river born from a retouch: depth of each of its cells, and the retouches that were already there
    World.prototype.bedOf = function (g) {
        let b = this._beds.get(g); if (b) return b;
        const deep = new Map(); this.underLine(g.pts, (k, w, d) => { if (!(deep.get(k) >= d)) deep.set(k, d); });
        this._beds.set(g, b = { was: snapOf(g.snap), deep: Array.from(g.cells, k => deep.get(k) || g.pts[0][4]) }); return b;
    };
    // Water altitude along the lines that do not have it yet for this relief. Returns true if there were any
    World.prototype.measureLines = function () {
        const relief = this.gen.relief; let some = false;
        for (const l of this.drawnWater) {
            if (l.z[relief]) continue; some = true;
            if (!l.lake) { l.z[relief] = l.pts.map(p => this.spill[this.idx(p[0], p[1])]); continue; }
            let level = Infinity;                                   // the lowest point of the shore; another lake counts with its water
            this.shore(this.cellsUnder(l.pts), q => { level = Math.min(level, this.lakeAt[q] ? this.level[q] : this._land[q]); });
            l.z[relief] = [level];
        }
        return some;
    };
    // Shape a line gives to the land around it: computed once, on the land as it was when the line was drawn
    World.prototype.shapeOf = function (line) {
        const relief = this.gen.relief, old = this._shapes.get(line); if (old && old.relief === relief) return old;
        const V = Config.water, W = this.W, H = this.H, c = this.cell, base = this.base, z = line.z[relief], was = snapOf(line.snap), s = { relief, wasAt: was };
        const land = k => Math.max(0, base[k] + was(k));
        if (line.lake) {
            s.cells = this.cellsUnder(line.pts); const l = new Float32Array(this.n); for (let k = 0; k < this.n; k++) l[k] = land(k);
            s.bowl = this.bowlOf(s.cells, z[0], line.depth, l, true);
        } else {
            // water runs down: a river drawn uphill is followed from its high end, or it would flatten the mountain
            const back = !line.moved && z[z.length - 1] > z[0], pts = s.pts = back ? line.pts.slice().reverse() : line.pts, zs = back ? z.slice().reverse() : z;
            s.at = pts.map(p => this.idx(p[0], p[1])); s.was = s.at.map(was);
            const found = new Map(); let bed = Infinity;
            pts.forEach((p, n) => {
                bed = Math.min(bed, zs[n] - p[4] * p[3]);
                const metres = zs[n] - bed, R = V.valleyRadiusKm * Math.min(1, metres / p[4]); if (metres < 0.5) return;
                const reach = R + p[2], x0 = Math.max(0, Math.floor((p[0] - reach) / c)), x1 = Math.min(W - 1, Math.floor((p[0] + reach) / c)), y0 = Math.max(0, Math.floor((p[1] - reach) / c)), y1 = Math.min(H - 1, Math.floor((p[1] + reach) / c));
                for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
                    const k = j * W + i, d = k === s.at[n] ? 0 : Math.max(0, Math.hypot((i + 0.5) * c - p[0], (j + 0.5) * c - p[1]) - p[2]) / R;
                    if (d < 1) { const m = land(k) - Math.max(0, bed + V.valleyRiseM * d * d), f = found.get(k); if (m > 0 && (!f || m > f[0])) found.set(k, [m, n]); }
                }
            });
            s.cells = Int32Array.from(found.keys()); s.metres = Float32Array.from(found.values(), f => f[0]); s.point = Int32Array.from(found.values(), f => f[1]);
        }
        this._shapes.set(line, s); return s;
    };

    // Altitudes of land, bottoms and water, from the last known shape of the water
    World.prototype.applyAltitudes = function () {
        const n = this.n, T = this._trench; let top = 1;
        for (let k = 0; k < n; k++) {
            const g = this.ground[k] = Math.max(0, this.base[k] + this.dElev[k]), i = this.lakeAt[k];
            if (!i) { this.elev[k] = this.surf[k] = Math.max(0, g - Math.max(this.bowl[k], this.dig[k])); this.depth[k] = 0; }
            else {
                const l = this.lakes[i - 1], bottom = this.elev[k] = Math.max(0, g - Math.max(this.bowl[k], T[k])); this.depth[k] = Math.max(0, l.level - bottom);
                this.surf[k] = l.untouched ? g : l.born ? Math.max(l.level, Math.min(g, this.base[k])) : l.level;   // some lakes are born on a slope: no sudden walls around them
            }
            if (this.surf[k] > top) top = this.surf[k];
        }
        this.topM = top;
    };

    // Where each cell drains: fill the hollows starting from the edges, then follow the steepest way down.
    // eps: tiny slope given to flat water, in the unit of e
    World.prototype.flow = function (e, eps) {
        const W = this.W, H = this.H, fill = this.fill, down = this.down, order = this.order, heap = this._heap, key = this._key, closed = this._closed;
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

    // Exact altitude the water must reach to leave each cell (flow() is not exact: it gives a tiny slope to flat water)
    World.prototype.measureSpill = function (e) {
        const W = this.W, H = this.H, spill = this.spill, heap = this._heap, key = this._key, seen = this._closed, pool = this._from; let hn = 0, pn = 0;
        const push = k => { let i = ++hn; const v = spill[k]; while (i > 1) { const p = i >> 1; if (key[p] <= v) break; heap[i] = heap[p]; key[i] = key[p]; i = p; } heap[i] = k; key[i] = v; };
        const pop = () => { const top = heap[1], last = heap[hn], v = key[hn]; hn--; if (!hn) return top; let i = 1; for (;;) { let c = i << 1; if (c > hn) break; if (c < hn && key[c + 1] < key[c]) c++; if (key[c] >= v) break; heap[i] = heap[c]; key[i] = key[c]; i = c; } heap[i] = last; key[i] = v; return top; };
        seen.fill(0);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x += y === 0 || y === H - 1 ? 1 : W - 1) { const k = y * W + x; seen[k] = 1; spill[k] = e[k]; push(k); }
        while (hn || pn) {
            const k = pn ? pool[--pn] : pop(), x = k % W, y = (k - x) / W, v = spill[k];
            for (let j = y ? y - 1 : 0; j <= y + 1 && j < H; j++) for (let i = x ? x - 1 : 0; i <= x + 1 && i < W; i++) {
                const q = j * W + i; if (seen[q]) continue; seen[q] = 1;
                if (e[q] <= v) { spill[q] = v; pool[pn++] = q; } else { spill[q] = e[q]; push(q); }       // under water: no need to sort it
            }
        }
    };

    // Add up the rain that comes down: this.acc says how much water passes through each cell. this.wet leaves out
    // the water of the removed rivers: it widens the river it reaches, but gives birth to nothing
    World.prototype.gatherWater = function (e) {
        const n = this.n, acc = this.acc, wet = this.wet, no = this._noRiver, own = this.ownWater();
        this.flow(e, 0.016); const down = this.down, order = this.order;
        for (let k = 0; k < n; k++) { acc[k] = own[k]; wet[k] = no[k] ? 0 : own[k]; }
        for (let i = n - 1; i >= 0; i--) { const k = order[i], q = down[k]; if (q >= 0) { acc[q] += acc[k]; wet[q] += wet[k]; } }
    };
    // Rain that falls on each cell and runs off
    World.prototype.ownWater = function () {
        const g = this.gen; if (g.own) return g.own; const V = g.numbers, area = this.cell * this.cell, own = g.own = new Float64Array(this.n);
        for (let k = 0; k < this.n; k++) own[k] = area * (V.runoffDry + V.runoffRain * g.rain[k] * g.rain[k]); return own;
    };
    // Water a spring needs at this altitude (m). In the mountains less is enough; springDrop 0 leaves that out
    World.prototype.springNeed = function (springDrop) {
        const V = this.gen.numbers, min = V.riverThresholdMax * Math.pow(V.riverThresholdDrop, this.settings.rivers);
        return h => (springDrop > 0 ? min * (1 - springDrop * ramp(V.springAltitudeM, h)) : min);
    };
    // Is there enough water here for a river?
    World.prototype.riverTest = function (springDrop, water, fill) {
        const wet = water || this.wet, f = fill || this.fill, no = this._noRiver, min = this.springNeed(0)(), need = this.springNeed(springDrop);
        return k => !no[k] && (wet[k] >= min || (springDrop > 0 && wet[k] >= need(f[k])));
    };
    // The water that reaches a river stays in it: no other river is born where the slope would take it out of its bed. wet: what
    // passes through each cell, or arrives there if the cell is held. hold: river of each cell, or -1. cut: cells no water leaves.
    // Only a river that ends in a lake gives its water back, to what comes out of the lake
    World.prototype.holdWater = function (wet, down, order, hold, rivers, cut) {
        const n = this.n, no = this._noRiver, own = this.ownWater(), held = new Float64Array(rivers.length);
        for (let k = 0; k < n; k++) wet[k] = no[k] ? 0 : own[k];
        for (let i = n - 1; i >= 0; i--) { const k = order[i], q = down[k]; if (hold[k] >= 0) held[hold[k]] += wet[k]; else if (q >= 0 && !(cut && cut[k])) wet[q] += wet[k]; }
        const give = (me, water, steps) => {
            const r = rivers[me]; if (r.into) { if (steps < rivers.length) give(rivers.indexOf(r.into), water, steps + 1); return; }
            const end = r.cells[r.cells.length - 1], lake = this.lakeAt[end]; if (!lake || r.blocked) return;
            for (let k = end, m = 0; k >= 0 && m < n; k = down[k], m++) { if (hold[k] >= 0 && this.lakeAt[k] !== lake) { if (hold[k] !== me && steps < rivers.length) give(hold[k], water, steps + 1); return; } if (hold[k] < 0) wet[k] += water; }
        };
        rivers.forEach((r, me) => { if (held[me]) give(me, held[me], 0); });
    };

    // Rivers from their springs down to another river or to the edge. owner says which river (index in all)
    // is in each cell, -1 if none: the rivers already there are where the new ones end
    World.prototype.traceRivers = function (springDrop, owner, all) {
        const n = this.n, fill = this.fill, down = this.down, acc = this.acc, hasUp = new Uint8Array(n), river = this.riverTest(springDrop);
        for (let k = 0; k < n; k++) if (down[k] >= 0 && river(k)) hasUp[down[k]] = 1;
        const starts = []; for (let k = 0; k < n; k++) if (!hasUp[k] && river(k)) starts.push(k);
        starts.sort((a, b) => fill[b] - fill[a]);
        for (const s of starts) {
            if (owner[s] >= 0) continue;
            const cells = [], me = all.length; let k = s, into = null;
            while (k >= 0) { cells.push(k); if (owner[k] >= 0) { into = all[owner[k]]; break; } owner[k] = me; k = down[k]; }
            all.push({ line: null, cells, into, blocked: false, pts: this.riverPts(cells, q => acc[q]) });
        }
    };
    World.prototype.riverHalfWidth = function (water) { const V = this.gen.numbers; return clamp(V.halfWidthBaseKm + V.halfWidthGrowthKm * Math.sqrt(water), V.halfWidthKm[0], V.halfWidthKm[1]); };
    // The wider, the deeper (m)
    World.prototype.riverDepthOf = function (halfWidthKm) { const V = this.gen.numbers, D = V.riverDepthM, w = V.halfWidthKm; return D[0] + (D[1] - D[0]) * (halfWidthKm - w[0]) / (w[1] - w[0]); };
    World.prototype.riverPts = function (cells, water) { return this.smoothPath(cells, q => [water(q)]).map(p => { const w = this.riverHalfWidth(p[2]); return [p[0], p[1], w, 0, this.riverDepthOf(w)]; }); };
    // Points of a row, taken every few places and rounded. Each one is a list of numbers
    const rounded = (count, step, point) => {
        let pts = []; for (let i = 0; i < count; i += step) pts.push(point(i)); pts.push(point(count - 1));
        for (let it = 0; it < 3; it++) {
            const o = [pts[0]]; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; o.push(a.map((v, m) => v * .75 + b[m] * .25), a.map((v, m) => v * .25 + b[m] * .75)); }
            o.push(pts[pts.length - 1]); pts = o;
        }
        return pts;
    };
    World.prototype.pathStep = function () { return Math.max(1, Math.round(this.gen.numbers.pointStepKm / this.cell)); };
    // From a row of cells to a line without corners. values(cell): list of numbers that follow x and y in each point
    World.prototype.smoothPath = function (cells, values) { return rounded(cells.length, this.pathStep(), i => this.middle(cells[i]).concat(values(cells[i]))); };
    World.prototype.middle = function (k) { return [(k % this.W + 0.5) * this.cell, (Math.floor(k / this.W) + 0.5) * this.cell]; };
    // The points between two cells of a river (places in its row of cells), ends included. The whole river: its own points
    World.prototype.stretch = function (river, from, to) {
        const all = river.cells.length - 1; if (from <= 0 && to >= all) return river.pts;
        let at = river.at; if (!at) { at = rounded(all + 1, this.pathStep(), i => [i]).map(p => p[0]); if (at.length !== river.pts.length) at = river.pts.map((p, i) => all * i / (river.pts.length - 1)); river.at = at; }
        const pts = river.pts.filter((p, i) => at[i] >= from && at[i] <= to), near = i => river.pts[at.reduce((b, v, j) => (Math.abs(v - i) < Math.abs(at[b] - i) ? j : b), 0)];
        if (from > 0) pts.unshift(this.middle(river.cells[from]).concat(near(from).slice(2)));
        if (to < all && to > from) pts.push(this.middle(river.cells[to]).concat(near(to).slice(2)));
        return pts;
    };

    // Does the water of this river end up in that one?
    const drains = (river, into) => { for (let r = river, n = 0; r && n < 9999; r = r.into, n++) if (r === into) return true; return false; };

    // The generated rivers, always along the course they have on the untouched land. They stop where they meet the drawn ones and
    // where they are blocked, that is where the bed was raised more than their depth. Below that point only the rivers that
    // still have enough water go on
    World.prototype.layGenerated = function (owner, all, drawn) {
        const g = this.gen, cut = this._cut, first = all.length, wet = this._new, rows = [];
        const blocked = k => this.dElev[k] > g.deepAt[k] + 0.01 && !this.lakeAt[k];
        let again = drawn.length > 0 || this.removed.some(r => !r.lake) || g.springs.some(blocked); cut.fill(0);
        if (!again) g.rivers.forEach((r, i) => { r.cells.forEach((k, j) => { if (r.into < 0 || j < r.cells.length - 1) owner[k] = first + i; }); rows.push({ cells: Array.from(r.cells), into: r.into < 0 ? -1 : first + r.into, blocked: false, pts: r.pts }); });
        while (again) {                                             // every new block changes the water below it
            for (const r of rows) for (const k of r.cells) if (owner[k] >= first) owner[k] = -1;
            rows.length = 0; again = false;
            this.holdWater(wet, g.down, g.order, owner, drawn, cut);
            const river = this.riverTest(g.numbers.springMountainDrop, wet, g.fill), hasUp = new Uint8Array(this.n), stop = k => { if (!cut[k]) { cut[k] = 1; again = true; } };
            for (const k of g.springs) { const q = g.next[k]; if (q >= 0 && !cut[k] && river(k)) hasUp[q] = 1; }
            for (const s of g.springs) {
                if (hasUp[s] || owner[s] >= 0 || !river(s)) continue;
                const r = { cells: [], into: -1, blocked: false }, me = first + rows.length; let k = s; if (blocked(s)) stop(s);
                while (k >= 0) {
                    r.cells.push(k); if (owner[k] >= 0) { r.into = owner[k]; break; } owner[k] = me;
                    const q = g.next[k]; if (q >= 0 && owner[q] < 0 && blocked(q)) stop(k);
                    if (cut[k]) { r.blocked = true; break; } k = q;
                }
                rows.push(r);
            }
        }
        for (const r of rows) all.push({ line: null, grown: null, cells: r.cells, into: null, blocked: r.blocked, ended: !r.blocked, pts: r.pts || this.coursePts(r.cells) });
        rows.forEach((r, i) => { if (r.into >= 0) all[first + i].into = all[r.into]; });
    };
    // Points of a course made of stretches of generated rivers
    World.prototype.coursePts = function (cells) {
        const g = this.gen; let pts = null;
        for (let i = 0; i < cells.length;) {
            const r = g.rivers[g.riverAt[cells[i]]], from = g.placeAt[cells[i]]; let j = 0; while (i + j < cells.length && r.cells[from + j] === cells[i + j]) j++;
            const some = this.stretch(r, from, from + j - 1); pts = pts ? pts.concat(some) : some; i += j;
        }
        return pts;
    };

    // Cells within the gap from a river belong to it. Returns the river of each cell (or -1) and its place along the river
    World.prototype.riverBanks = function (owner, rivers) {
        const W = this.W, H = this.H, hold = this._hold, place = new Int32Array(this.n), reach = Math.floor(Config.water.newRiverGapKm / this.cell + 1e-6); hold.set(owner);
        const steps = []; for (let j = -reach; j <= reach; j++) for (let i = -reach; i <= reach; i++) { const d = Math.hypot(i, j); if (d && d * this.cell <= Config.water.newRiverGapKm + 1e-6) steps.push([i, j, d]); }
        steps.sort((a, b) => a[2] - b[2]);
        const claim = (r, me) => { for (const [i, j] of steps) r.cells.forEach((k, m) => { const x = k % W + i, y = Math.floor(k / W) + j, q = y * W + x; if (x >= 0 && y >= 0 && x < W && y < H && hold[q] < 0) { hold[q] = me; place[q] = m; } }); };
        rivers.forEach((r, me) => r.cells.forEach((k, m) => { if (hold[k] < 0) hold[k] = me; if (hold[k] === me) place[k] = m; }));
        rivers.forEach(claim); return { hold, place, claim };
    };
    // Rivers born from an earlier retouch: they stay where they are while the water is enough near their spring, and what gave
    // it to them is still there. Returns those that are left
    World.prototype.livingRivers = function (owner, all, real) {
        const key = this.gen.key, list = (this._grownNow || this.grown.filter(g => g.key === key)).filter(g => !this._noRiver[g.cells[0]]); if (!list.length) return list;
        const n = this.n, wet = this._new, order = this.order, touched = new Uint8Array(n), first = all.length, reach = Math.round(Config.water.newRiverSpringKm / this.cell), spring = this.springNeed(this.gen.numbers.springMountainDrop), need = h => spring(h) * Config.water.newRiverKeep, base = this.gen.down;
        const { hold, place } = this.riverBanks(owner, all.concat(list.map(g => ({ cells: g.cells })))); this.holdWater(wet, real, order, hold, all.concat(list.map(g => ({ cells: g.cells, into: null, blocked: true }))));
        // touched: the land was changed here, or the water takes another way because of what was changed elsewhere
        for (let k = 0; k < n; k++) if (this.dElev[k] || this.dig[k] || real[k] !== base[k] || (this.lakeAt[k] && !this.lakes[this.lakeAt[k] - 1].untouched)) touched[k] = 1;
        for (let i = n - 1; i >= 0; i--) { const k = order[i], q = real[k]; if (touched[k] && q >= 0) touched[q] = 1; }
        const water = list.map(() => new Float64Array(reach + 1)), cause = list.map(() => false);
        for (let k = 0; k < n; k++) if (hold[k] >= first && place[k] <= reach) { water[hold[k] - first][place[k]] += wet[k]; if (touched[k]) cause[hold[k] - first] = true; }
        for (let m = list.length - 1; m >= 0; m--) {                // a younger river that ends in an older one brings it its water
            const end = list[m].cells[list[m].cells.length - 1], to = list.findIndex((g, i) => i !== m && g.cells.includes(end)), at = to < 0 ? 0 : list[to].cells.indexOf(end);
            if (to >= 0 && to < m && at <= reach) { water[to][at] += water[m].reduce((a, b) => a + b, 0); if (cause[m]) cause[to] = true; }
        }
        return list.filter((g, m) => { let sum = 0; return cause[m] && water[m].some((w, i) => { sum += w; return i < g.cells.length && sum >= need(this.fill[g.cells[i]]); }); });
    };
    World.prototype.layGrown = function (owner, all, list) {
        for (const g of list) {
            const b = this.bedOf(g), me = all.length, r = { line: null, grown: g, cells: [], into: null, blocked: false, ended: false };
            for (let i = 0; i < g.cells.length; i++) {
                const k = g.cells[i]; if (owner[k] >= 0) { if (!i) break; r.cells.push(k); r.into = all[owner[k]]; r.ended = true; break; }
                if (this.dElev[k] - b.was(k) > b.deep[i] + 0.01 && !this.lakeAt[k]) { r.blocked = true; if (i) break; }
                r.cells.push(k); owner[k] = me; if (r.blocked) break;
            }
            if (!r.cells.length) continue; r.pts = this.stretch(g, 0, r.cells.length - 1); all.push(r);
        }
    };
    // New rivers, where a retouch gathers enough water away from the rivers that are already there
    World.prototype.bornRivers = function (owner, all, real) {
        if (!this.dElev.some(v => v) && !this.drawnWater.length) return [];
        const n = this.n, W = this.W, wet = this._new, { hold, claim } = this.riverBanks(owner, all), out = []; this.holdWater(wet, real, this.order, hold, all);
        const river = this.riverTest(this.gen.numbers.springMountainDrop, wet), hasUp = new Uint8Array(n), starts = [];
        for (let k = 0; k < n; k++) if (hold[k] < 0 && real[k] >= 0 && river(k)) hasUp[real[k]] = 1;
        for (let k = 0; k < n; k++) if (hold[k] < 0 && !hasUp[k] && river(k)) starts.push(k);
        starts.sort((a, b) => this.fill[b] - this.fill[a]);
        for (const s of starts) {
            if (hold[s] >= 0) continue;
            const cells = [], me = all.length; let k = s, into = null;
            while (k >= 0) {
                cells.push(k); if (owner[k] >= 0) { into = all[owner[k]]; break; } owner[k] = me; let q = real[k];
                if (hold[k] >= 0) {                                 // next to another river: straight into it
                    let best = 1e9, to = -1; const x = k % W, y = Math.floor(k / W);
                    for (const o of all[hold[k]].cells) { const d = Math.hypot(o % W - x, Math.floor(o / W) - y); if (d < best && owner[o] === hold[k]) { best = d; to = o; } }
                    if (to >= 0) { q = best < 1.5 ? to : Math.round((y + Math.floor(to / W)) / 2) * W + Math.round((x + to % W) / 2); if (q === k || owner[q] === me) q = to; }
                }
                k = q;
            }
            if (cells.length < 2 || cells.every(q => this.lakeAt[q])) { for (const q of cells) if (owner[q] === me) owner[q] = -1; continue; }   // inside a lake there is nothing to see
            let most = 0; const water = new Map(); for (const q of cells) { if (owner[q] === me) most = Math.max(most, wet[q]); water.set(q, most); }
            const pts = this.riverPts(cells, q => water.get(q)), g = { key: this.gen.key, cells: Int32Array.from(cells), pts, snap: this.snapNear(pts, this.cell) };
            const r = { line: null, grown: g, cells, into, blocked: false, ended: true, pts }; all.push(r); out.push(g); claim(r, me);
        }
        return out;
    };

    // All the rivers. The drawn ones stay where they are, then come the generated ones and those born from a retouch; the ones that
    // end in the middle of the land, or are blocked, find the way down. Last, the new ones.
    // natural and real: where the water goes without and with the valleys of the drawn rivers
    World.prototype.buildRivers = function (natural, real) {
        const V = Config.water, W = this.W, c = this.cell, owner = this._owner.fill(-1), all = [], drawn = [];
        for (let i = this.drawnWater.length - 1; i >= 0; i--) {         // the last one drawn wins: the older ones flow into it
            const line = this.drawnWater[i]; if (line.lake) continue;
            const s = this.shapeOf(line), stop = this.blockedAt(line, s), river = { line, into: null, blocked: stop >= 0, ended: false }, me = all.length;
            let pts = stop >= 0 ? s.pts.slice(0, Math.max(1, stop)) : s.pts; const { cells, at } = this.trail(pts);
            const met = cells.findIndex(k => owner[k] >= 0);
            if (met >= 0) { const k = cells[met]; river.into = all[owner[k]]; river.ended = true; river.blocked = false; cells.length = met + 1; pts = pts.slice(0, at[met] + 1); const p = pts[pts.length - 1]; pts.push(this.middle(k).concat(p.slice(2))); }
            const free = river.ended || river.blocked ? 0 : Math.round(Math.min(V.mouthKm / c, cells.length / 4));   // near the mouth the other river goes on
            for (let j = 0; j < cells.length - free; j++) if (owner[cells[j]] < 0) owner[cells[j]] = me;
            river.pts = pts; river.cells = cells; all.push(river); drawn.push(river);
        }
        this.layGenerated(owner, all, drawn);
        const finish = () => { for (const r of all.slice()) if (!r.ended) { this.finishRiver(r, all, owner, natural, real); r.ended = true; } };
        finish(); const living = this.livingRivers(owner, all, real); this.layGrown(owner, all, living); finish();
        const born = this.bornRivers(owner, all, real);
        this.holdWater(this.wet, real, this.order, owner, all);     // what is left for the hollows
        this._grownNow = living.concat(born);
        this.rivers = all.filter(r => r.line || r.cells.length > 1 || !r.into);
    };
    // A river is never left broken: from its end, or from the point where it is blocked, down to a river, a lake or the edge
    World.prototype.finishRiver = function (r, all, owner, natural, real) {
        const W = this.W, H = this.H, c = this.cell, me = all.indexOf(r), end = r.cells[r.cells.length - 1], last = r.pts[r.pts.length - 1], mine = new Set(r.cells), crossed = new Set();
        for (const k of r.cells) if (this.lakeAt[k]) crossed.add(this.lakeAt[k]);
        const other = k => (owner[k] >= 0 && owner[k] !== me && !drains(all[owner[k]], r) ? all[owner[k]] : null);
        if (!r.blocked) {
            const x = end % W, y = (end - x) / W; let near = -1;
            if (this.lakeAt[end]) return;
            if (Math.min(last[0], last[1], this.wKm - last[0], this.hKm - last[1]) < c * 1.2) return;
            for (let j = Math.max(0, y - 1); j <= Math.min(H - 1, y + 1); j++) for (let i = Math.max(0, x - 1); i <= Math.min(W - 1, x + 1); i++) { const k = j * W + i; if ((near < 0 || k === end) && (other(k) || this.lakeAt[k])) near = k; }
            if (near >= 0) { r.into = other(near); if (near !== end) { r.cells.push(near); r.pts = r.pts.concat([this.middle(near).concat([last[2], 0, last[4]])]); } return; }
        }
        const down = r.blocked ? real : natural, land = down === natural || natural === real ? this._land : this._land2;
        const goal = k => other(k) || (this.lakeAt[k] && !crossed.has(this.lakeAt[k])) || k % W === 0 || k % W === W - 1 || k < W || k >= this.n - W;
        const path = this.wayOut(end, land, down, goal, k => mine.has(k) || (owner[k] >= 0 && !other(k))) || this.wayOut(end, land, down, goal, k => mine.has(k)) || this.wayOut(end, land, down, goal, () => false);
        if (!path) return;
        const stop = path[path.length - 1]; r.into = other(stop) || null;
        for (const k of path) { if (owner[k] < 0) owner[k] = me; if (k !== end) r.cells.push(k); }
        // back in its old bed, a generated river is as wide and deep as it was there
        const g = this.gen, size = q => (!r.line && g.riverAt[q] >= 0 ? [Math.max(last[2], g.widthAt[q]), Math.max(last[4], g.deepAt[q])] : [last[2], last[4]]);
        r.course = r.pts.length;                                    // from here on it follows the land of this moment
        r.pts = r.pts.concat(this.smoothPath(path, size).slice(1).map(p => [p[0], p[1], p[2], 0, p[3]]));
    };
    // The lowest way out from a cell: climb as little as possible, then run down with the rest of the water (down)
    World.prototype.wayOut = function (start, e, down, goal, wall) {
        const W = this.W, H = this.H, heap = this._heap, key = this._key, seen = this._closed, from = this._from, step = Config.water.detourStepM, known = new Int8Array(this.n); let hn = 0;
        const runs = k0 => {                                            // does the water from here arrive without meeting a wall?
            const path = []; let k = k0, good = 0;
            while (!good) { if (k < 0 || k === start || wall(k)) good = -1; else if (known[k]) good = known[k]; else { path.push(k); if (goal(k)) good = 1; else { known[k] = -1; k = down[k]; } } }
            for (const q of path) known[q] = good; return good > 0;
        };
        const push = (k, v) => { let i = ++hn; while (i > 1) { const p = i >> 1; if (key[p] <= v) break; heap[i] = heap[p]; key[i] = key[p]; i = p; } heap[i] = k; key[i] = v; };
        const pop = () => { const top = heap[1], last = heap[hn], v = key[hn]; hn--; if (!hn) return top; let i = 1; for (;;) { let c = i << 1; if (c > hn) break; if (c < hn && key[c + 1] < key[c]) c++; if (key[c] >= v) break; heap[i] = heap[c]; key[i] = key[c]; i = c; } heap[i] = last; key[i] = v; return top; };
        seen.fill(0); seen[start] = 1; from[start] = -1; push(start, e[start]);
        while (hn) {
            const v = key[1], k = pop();
            if (k !== start && runs(k)) { const path = []; for (let q = k; q >= 0; q = from[q]) path.push(q); path.reverse(); for (let q = k; !goal(q);) { q = down[q]; path.push(q); } return path; }
            const x = k % W, y = (k - x) / W;
            for (let j = Math.max(0, y - 1); j <= Math.min(H - 1, y + 1); j++) for (let i = Math.max(0, x - 1); i <= Math.min(W - 1, x + 1); i++) { const q = j * W + i; if (seen[q] || wall(q)) continue; seen[q] = 1; from[q] = k; push(q, Math.max(v, e[q]) + step * (i !== x && j !== y ? 1.414 : 1)); }
        }
        return null;
    };

    // Lakes follow the land. Returns true if any of them has changed. A lake remembers its bed, all the cells it has ever
    // covered: raising the bottom is not raising the shore, and a lake that has gone comes back if its bed is dug again
    World.prototype.settleLakes = function () {
        const L = Config.lakes, n = this.n, at = this.lakeAt, lakes = this.lakes, key = this.gen.key, fed = new Uint8Array(lakes.length + 1), touched = new Uint8Array(n), beds = new Int32Array(n); let changed = false;
        lakes.forEach((l, i) => { for (const k of l.bed) if (!beds[k] || at[k] === i + 1) beds[k] = i + 1; });
        for (const r of this.rivers) for (let i = 0; i < r.cells.length; i++) { const k = r.cells[i], l = beds[k]; touched[k] = 1; if (l && i && beds[r.cells[i - 1]] !== l) fed[l] = 1; }
        const bottom = k => Math.max(0, this.ground[k] - Math.max(this.bowl[k], this._trench[k]));
        // natural hollows too small for a lake stay dry, unless the water rises above them or they are dug
        const floods = (k, level) => { const b = bottom(k); return b < level && (this._born[k] || level > this.base[k] + this.baseDepth[k] + L.levelToleranceM || b < this.base[k] - L.dugM); };
        const put = s => { this.lakeStates = this.lakeStates.filter(o => o.src !== s.src || o.key !== key).concat([s]); changed = true; };
        const equal = (a, b) => a.length === b.length && a.every((k, j) => k === b[j]);
        lakes.forEach((l, i) => {
            const apart = q => l.born && this._born[q] && !l.born.own.has(q);                       // two lakes born side by side stay two
            let low = Infinity, out = Infinity, level = l.level;                                    // lowest point of the shore; altitude where the water can leave
            this.shore(l.bed, q => { if (apart(q)) return; const h = at[q] ? this.level[q] : bottom(q); if (h < low) low = h; if (this.spill[q] < out) out = this.spill[q]; }, () => { low = Math.min(low, level); out = Math.min(out, level); });
            if (out < level - L.levelToleranceM) level = out;                                       // a gap in the shore: the water goes down to it
            else if (fed[i + 1] && low > level + L.levelToleranceM) level = out;                     // a higher shore: only a river can make the water rise
            const cells = this.spread(l.bed, k => floods(k, level) && !apart(k)); if (level === l.level && equal(cells, l.cells)) return;
            put({ src: l.src, key, level, cells, bed: Int32Array.from(new Set([...l.bed, ...cells])).sort() });
        });
        // hollows made by hand fill up if a river passes, or if the rain they gather would be enough for a river
        const seen = new Uint8Array(n), enough = this.riverTest(this.gen.numbers.springMountainDrop); this.dryHollows = [];
        for (let k = 0; k < n; k++) {
            if (seen[k] || beds[k] || this._noLake[k]) continue;
            const d = this.spill[k] - bottom(k); if (d < L.madeHollowDepthM || d - this.baseDepth[k] < L.madeHollowDepthM) continue;
            const level = this.spill[k], cells = this.spread([k], q => floods(q, level)); let water = false, taken = false;
            for (const q of cells) { seen[q] = 1; if (beds[q] || this._noLake[q]) taken = true; if (touched[q] || enough(q)) water = true; }
            if (taken) continue;
            if (water) put({ src: 'h' + cells[0], key, level, cells, bed: cells }); else this.dryHollows.push(cells);
        }
        return changed;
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

    // Water lines -> cells
    World.prototype.rasterizeWater = function () {
        const w = this.water, big = this._big, wide = Config.water.bigRiverHalfWidthKm, deep = this.riverDepth, before = this.riverWas; w.fill(0); big.fill(0); deep.fill(0); before.fill(0);
        for (const l of this.lakes) for (const k of l.cells) { w[k] = WATER.LAKE; big[k] = 1; }
        const river = (pts, was) => this.underLine(pts, (k, r, d) => { if (!w[k]) w[k] = WATER.RIVER; if (w[k] === WATER.RIVER && d > deep[k]) { deep[k] = d; before[k] = was(k); } if (r > wide) big[k] = 1; });
        // a river that looks for a new way takes the land as it is now
        for (const r of this.rivers) { const was = r.line ? this.shapeOf(r.line).wasAt : r.grown ? this.bedOf(r.grown).was : () => 0; if (r.course) { river(r.pts.slice(0, r.course), was); river(r.pts.slice(r.course - 1), k => this.dElev[k]); } else river(r.pts, was); }
        const p = this.pending; if (p) { if (p.lake) this.underLine(p.pts, k => { w[k] = WATER.LAKE; big[k] = 1; }); else river(p.pts, k => this.dElev[k]); }
        this.distance(w, this.dist);
        this.distance(big, this.distBig);
    };
    // Altitude of the water in a cell with water (m)
    // (a generated river does not change elev, which is its bank: the bed is as many metres below as it is deep)
    World.prototype.waterLevel = function (k) { return this.lakeAt[k] ? this.level[k] : this.elev[k] - this.bedRaised(k) + Math.min(this.riverDepth[k], this.dig[k]); };
    World.prototype.waterDepth = function (k) { return this.lakeAt[k] ? this.depth[k] : Math.max(0, this.riverDepth[k] - this.bedRaised(k)); };
    // Metres added to the bed of a river since it is there, up to its depth. If the bed was lowered the water goes down with it
    World.prototype.bedRaised = function (k) { return clamp(this.dElev[k] - this.riverWas[k], 0, this.riverDepth[k]); };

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
        const W = this.W, H = this.H, c = this.cell, n = this.n, e = this.surf, R = this.rules, V = Config.water, S = Config.soil, F = Config.fertility, T = Config.forest, P = Config.stone, D = Config.food;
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
            this.dElev[k] = Math.max(0, this.base[k] + this.dElev[k] + metres / n * soft) - this.base[k];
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
    // Back to the generated map: retouches, drawn water and removed water. A moved river goes back as a whole
    World.prototype.erase = function (a, b, radiusKm) {
        const seen = new Uint8Array(this.n), hit = cells => cells.some(k => seen[k]);
        const wipe = (x, y) => {
            this.brush(x, y, radiusKm, k => { seen[k] = 1; this.dElev[k] = 0; this.soilSet[k] = SOIL.NONE; this.woodSet[k] = -1; this.stoneSet[k] = -1; });
            this.drawnWater = this.drawnWater.filter(l => { const gone = l.pts.some(p => Math.hypot(p[0] - x, p[1] - y) < radiusKm + p[2]); if (gone && l.group) groups.add(l.group); return !gone; });
        }, groups = new Set();
        this.along(a, b, radiusKm, wipe); wipe(b[0], b[1]);
        const born = new Map(this.bornLakes.map(l => [l.src, l.cells]));
        this.removed = this.removed.filter(r => { const gone = hit(r.lake ? r.cells : r.course); if (gone && r.group) groups.add(r.group); return !gone; });
        if (groups.size) { this.removed = this.removed.filter(r => !groups.has(r.group)); this.drawnWater = this.drawnWater.filter(l => !groups.has(l.group)); }
        this.lakeStates = this.lakeStates.filter(s => !(hit(s.bed) || (born.has(s.src) && hit(born.get(s.src)))));
        const grown = this.grown.filter(g => !hit(g.cells)); if (grown.length !== this.grown.length) this.grown = grown;   // if the water is still there, they are born again
        this.dropLakes();
    };
    // Forget the lakes of lines that are no longer there
    World.prototype.dropLakes = function () { const ids = new Set(this.drawnWater.map(l => 'd' + l.id)); this.lakeStates = this.lakeStates.filter(s => s.src[0] !== 'd' || ids.has(s.src)); };

    // Rivers and lakes are lines with a width. beginWater, extendWater while the mouse moves, then endWater.
    World.prototype.beginWater = function (x, y, lake, halfWidthKm, depthM) {
        return this.pending = { id: this.nextId++, lake: !!lake, depth: depthM, moved: false, group: 0, pts: [[x, y, halfWidthKm, 1, depthM]] };
    };
    World.prototype.extendWater = function (line, x, y, last) {
        const B = Config.brushes, q = line.pts[line.pts.length - 1], d = Math.hypot(x - q[0], y - q[1]);
        if (d < (last ? 0.01 : B.pointStepKm)) return null;
        const f = last ? 1 : B.follow, p = [q[0] + (x - q[0]) * f, q[1] + (y - q[1]) * f, q[2], 1, q[4]]; line.pts.push(p);
        return [q, p];
    };
    World.prototype.endWater = function () { const l = this.pending; this.pending = null; if (l) this.addLine(l); return l; };
    World.prototype.addLine = function (line) {
        line.snap = this.snapNear(line.pts, Config.water.valleyRadiusKm); line.z = {}; this.drawnWater = this.drawnWater.concat([line]);
    };

    // ---- Taking water away, moving rivers -------------------------------------------------------------
    // Water under a point: { lake } or { river, s (km from the spring) }, or null
    World.prototype.waterNear = function (xKm, yKm, reachKm, riversOnly) {
        const l = this.inside(xKm, yKm) && this.lakeAt[this.idx(xKm, yKm)]; let best = null, most = reachKm;
        for (const river of this.rivers) {
            let s = 0; const P = river.pts;
            for (let i = 0; i + 1 < P.length; i++) {
                const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy, L = Math.sqrt(L2), t = L2 ? clamp(((xKm - a[0]) * dx + (yKm - a[1]) * dy) / L2, 0, 1) : 0;
                const d = Math.hypot(xKm - a[0] - dx * t, yKm - a[1] - dy * t) - a[2]; if (d < most) { most = d; best = { river, s: s + t * L }; } s += L;
            }
        }
        return l && !riversOnly ? { lake: this.lakes[l - 1] } : best;
    };
    // Everything that goes away with a river: its tributaries too. If the river was drawn by hand on the land, the
    // generated ones that ended in it only go back to their own way
    World.prototype.withTributaries = function (river) {
        const out = [river];
        for (let i = 0; i < out.length; i++) for (const r of this.rivers) if (r.into === out[i] && !out.includes(r) && (r.line || !out[i].line || out[i].line.moved)) out.push(r);
        return out;
    };
    // Cells whose water passes through the marked ones, without crossing the cells to stop at: on the land as it is and, for the
    // generated rivers, on the untouched one, which is where their water comes from
    World.prototype.upstream = function (mark, stop) {
        const first = mark.slice();
        for (const { down, order } of [this, this.gen]) { const m = first.slice(); for (let i = 0; i < this.n; i++) { const k = order[i], q = down[k]; if (!m[k] && q >= 0 && m[q] && !(stop && stop[k])) m[k] = 1; if (m[k]) mark[k] = 1; } }
        const out = []; for (let k = 0; k < this.n; k++) if (mark[k]) out.push(k); return Int32Array.from(out);
    };
    // target: what waterNear gave. Returns { lake: true } or { tributaries }. It recomputes the map by itself
    World.prototype.removeWater = function (target) {
        if (target.lake) {
            const l = target.lake, had = new Set(this.lakes.map(o => o.src)), all = new Set(l.cells); if (l.born) for (const k of l.born.cells) all.add(k);
            this.lakeStates = this.lakeStates.filter(s => s.src !== l.src);
            const dry = cells => { this.removed = this.removed.concat([{ lake: true, cells: Int32Array.from(cells).sort(), course: new Int32Array(0), group: 0 }]); };
            if (l.line) this.drawnWater = this.drawnWater.filter(o => o !== l.line); else dry(all);
            this.recompute();
            for (const o of this.lakes.slice()) if (!had.has(o.src) && o.cells.length && o.cells.some(k => all.has(k))) { this.lakeStates = this.lakeStates.filter(s => s.src !== o.src); dry(o.cells); this.recompute(); }   // the land was a hollow by itself
            return { lake: true };
        }
        const gone = this.withTributaries(target.river), mark = new Uint8Array(this.n), stay = new Uint8Array(this.n), course = new Set(), lines = new Set(), groups = new Set(), springs = new Set(); let any = false;
        for (const r of gone) {
            if (r.line) { lines.add(r.line); if (r.line.group) groups.add(r.line.group); }
            if (r.line && !r.line.moved) continue;
            const own = r.cells.length - (r.into ? 1 : 0); any = true;
            for (let i = 0; i < Math.max(1, own); i++) { course.add(r.cells[i]); mark[r.cells[i]] = 1; }
            if (r.grown) springs.add(r.grown);
        }
        if (springs.size) this.grown = this.grown.filter(g => !springs.has(g));
        for (const r of this.rivers) if (!gone.includes(r)) for (const k of r.cells) stay[k] = 1;             // the other rivers keep their water
        this.drawnWater = this.drawnWater.filter(l => !lines.has(l));
        const left = new Set(this.drawnWater.map(l => l.group)), old = this.removed.filter(r => r.group && groups.has(r.group) && !left.has(r.group));   // the old bed of a moved river
        if (any) {
            const cells = new Set(this.upstream(mark, stay)); for (const r of old) { for (const k of r.cells) cells.add(k); for (const k of r.course) course.add(k); }
            this.removed = this.removed.filter(r => !old.includes(r)).concat([{ lake: false, cells: Int32Array.from(cells).sort(), course: Int32Array.from(course).sort(), group: 0 }]);
        }
        this.recompute();
        return { tributaries: gone.length - 1 };
    };

    // Points of a line at even distances, each with its distance from the start
    function evenly(pts, step) {
        const S = [0]; for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        const total = S[S.length - 1], n = Math.max(1, Math.round(total / step)), out = [];
        for (let j = 0, i = 0; j <= n; j++) {
            const s = total * j / n; while (i < pts.length - 2 && S[i + 1] < s) i++;
            const a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)], t = S[i + 1] > S[i] ? clamp((s - S[i]) / (S[i + 1] - S[i]), 0, 1) : 0;
            out.push({ s, p: a.map((v, m) => v + (b[m] - v) * t) });
        }
        return { total, points: out };
    }
    // Where a line crosses itself, the loop goes away
    function withoutLoops(pts) {
        const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        for (let i = 0; i < pts.length - 3; i++) for (let j = pts.length - 2; j > i + 1; j--) {
            const a = pts[i], b = pts[i + 1], c = pts[j], d = pts[j + 1];
            if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) { pts = pts.slice(0, i + 1).concat(pts.slice(j + 1)); break; }
        }
        return pts;
    }
    // Where a bent stretch comes back next to itself, the river cuts through and the narrow loop goes away; then its sharp
    // corners are rounded. moved(point): was this point moved by the drag? The rest of the river stays as it is
    function withoutSpikes(pts, gap, moved) {
        const D = Config.bend, S = [0], bent = [0];
        for (let i = 1; i < pts.length; i++) { S.push(S[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); bent.push(bent[i - 1] + (moved(pts[i]) ? 1 : 0)); }
        const kept = []; let i = 0;
        while (i < pts.length) {
            const a = pts[i]; kept.push(a); let next = i + 1;
            for (let j = pts.length - 1; j > i + 1 && S[j] - S[i] > D.loopMinKm; j--) if (bent[j] > bent[i] && Math.hypot(pts[j][0] - a[0], pts[j][1] - a[1]) < gap + a[2] + pts[j][2]) { next = j; break; }
            i = next;
        }
        pts = evenly(kept, D.stepKm).points.map(o => o.p);
        const limit = Math.cos(D.cornerDeg * Math.PI / 180);
        for (let pass = 0, some = true; some && pass < D.cornerPasses; pass++) {
            some = false; const o = pts.map(p => [p[0], p[1]]);
            for (let m = 1; m < pts.length - 1; m++) {
                const a = o[m - 1], b = o[m], c = o[m + 1], ux = b[0] - a[0], uy = b[1] - a[1], vx = c[0] - b[0], vy = c[1] - b[1];
                if (!moved(pts[m]) || ux * vx + uy * vy >= limit * Math.hypot(ux, uy) * Math.hypot(vx, vy)) continue;
                some = true; for (const q of [m - 1, m, m + 1]) if (q > 0 && q < pts.length - 1 && moved(pts[q])) for (const x of [0, 1]) pts[q][x] = o[q][x] / 2 + (o[q - 1][x] + o[q + 1][x]) / 4;
            }
        }
        return pts;
    }
    // What happens when the point at s km from the spring of a river is dragged by dx, dy (km). It changes nothing:
    // returns [{ river, pts, moved: old cells left dry }], the dragged river first, then the tributaries that follow it
    World.prototype.planBend = function (river, s0, dx, dy) {
        const D = Config.bend, c = this.cell, owner = new Map(), plan = [], drag = Math.hypot(dx, dy); if (drag < 0.01) return plan;
        for (const r of this.rivers) for (let i = 0; i < r.cells.length - (r.into ? 1 : 0); i++) owner.set(r.cells[i], r);
        const carry = (r, reach, at, vx, vy, main) => {
            const old = evenly(r.pts, D.stepKm), up = Math.min(reach, at), down = Math.min(reach, old.total - at);
            const share = s => { const L = s < at ? up : down, d = L > 1e-6 ? Math.abs(s - at) / L : Math.abs(s - at) < 1e-6 ? 0 : 1; return d < 1 ? (1 - d * d) * (1 - d * d) : 0; };
            const size = Math.hypot(vx, vy), limit = (v, max) => clamp(v, 0.01, max - 0.01);
            let pts = old.points.map(({ s, p }) => { const f = share(s); return f ? [limit(p[0] + vx * f, this.wKm), limit(p[1] + vy * f, this.hKm), p[2], Math.max(p[3], Math.min(1, size * f / c)), p[4], s] : p.concat([s]); });
            pts = withoutSpikes(withoutLoops(pts), c, p => share(p[5]) > 0); let end = old.total;       // sixth number of the points: km from the spring, before the drag
            const { cells, at: point } = this.trail(pts), cutAt = i => { const k = cells[i], keep = pts.slice(0, point[i] + 1), p = keep[keep.length - 1]; pts = keep.concat([this.middle(k).concat(p.slice(2))]); cells.length = i + 1; };
            const kept = new Set(r.cells);
            if (main) {                                              // moved onto another river: it joins it
                const hit = cells.findIndex((k, i) => i && owner.has(k) && owner.get(k) !== r && !kept.has(k) && !drains(owner.get(k), r)); if (hit > 0 && hit < cells.length - 2) { end = pts[point[hit]][5]; cutAt(hit); }
            } else { const hit = cells.findIndex((k, i) => i && plan[0].set.has(k)); if (hit > 0) cutAt(hit); }
            const spots = r.cells.map(k => { const x = (k % this.W + 0.5) * c, y = (Math.floor(k / this.W) + 0.5) * c; let b = 1e9, m = 0; for (const o of old.points) { const d = Math.hypot(o.p[0] - x, o.p[1] - y); if (d < b) { b = d; m = o.s; } } return m; });
            const mine = { river: r, pts: pts.map(p => p.slice(0, 5)), set: new Set(cells), left: r.cells.filter((k, i) => size * share(spots[i]) > c / 2 || spots[i] > end) }; plan.push(mine);
            for (const t of this.rivers) {
                if (t.into !== r || plan.some(o => o.river === t)) continue;
                const e = t.pts[t.pts.length - 1]; let b = 1e9, s = 0; for (const o of old.points) { const d = Math.hypot(o.p[0] - e[0], o.p[1] - e[1]); if (d < b) { b = d; s = o.s; } }
                const f = share(s), move = size * f; if (move < c / 2 || s > end || t.cells.slice(0, -2).some(k => mine.set.has(k))) continue;   // it stays, or the new course already meets it
                let length = 0; for (let i = 1; i < t.pts.length; i++) length += Math.hypot(t.pts[i][0] - t.pts[i - 1][0], t.pts[i][1] - t.pts[i - 1][1]);
                carry(t, Math.max(move * D.perDrag, D.minKm), length, vx * f, vy * f, false);
            }
        };
        carry(river, Math.max(drag * D.perDrag, D.minKm), s0, dx, dy, true);
        return plan;
    };
    // The dragged river and its tributaries become drawn lines; their old beds stay dry. Call recompute() afterwards
    World.prototype.bendRiver = function (plan) {
        if (!plan.length) return;
        const main = plan[0].river, generated = r => !r.line || r.line.moved, group = (main.line && main.line.group) || this.nextId++;
        const mark = new Uint8Array(this.n), stop = new Uint8Array(this.n), course = [], old = new Set(plan.map(o => o.river.line)); let any = false;
        for (const r of this.rivers) for (const k of r.cells) stop[k] = 1;
        for (const o of plan) if (generated(o.river)) for (const k of o.left) if (!plan.some(p => p !== o && p.river.cells.includes(k) && !p.left.includes(k))) { mark[k] = 1; course.push(k); any = true; }
        if (any) this.removed = this.removed.concat([{ lake: false, cells: this.upstream(mark, stop), course: Int32Array.from(new Set(course)).sort(), group }]);
        this.drawnWater = this.drawnWater.filter(l => !old.has(l));
        if (plan.some(o => o.river.grown)) this.grown = this.grown.filter(g => !plan.some(o => o.river.grown === g));
        for (const o of plan.slice(1).concat([plan[0]])) {
            const l = o.river.line, moved = generated(o.river);        // each point keeps its own depth
            this.addLine({ id: this.nextId++, lake: false, depth: l ? l.depth : Math.max(...o.pts.map(p => p[4])), moved, group: moved ? (l && l.group) || group : 0, pts: o.pts.map(p => p.slice()) });
        }
    };
    World.prototype.clearEdits = function () { this.dElev.fill(0); this.soilSet.fill(SOIL.NONE); this.woodSet.fill(-1); this.stoneSet.fill(-1); this.drawnWater = []; this.removed = []; this.lakeStates = []; this.grown = []; this.pending = null; };

    // ---- Saving -------------------------------------------------------------------------------------
    const LAYERS = [['dElev', 0], ['soilSet', SOIL.NONE], ['woodSet', -1], ['stoneSet', -1]], LISTS = ['drawnWater', 'removed', 'lakeStates', 'grown'];
    // Quick copy for Undo
    World.prototype.saveState = function () {
        const s = { gen: this.gen, settings: Object.assign({}, this.settings), rules: Object.assign({}, this.rules) };
        for (const name of LISTS) s[name] = this[name];      // these lists and what they hold are replaced, never changed
        for (const [name] of LAYERS) s[name] = this[name].slice();
        return s;
    };
    World.prototype.loadState = function (s) {
        this.settings = Object.assign({}, s.settings); this.rules = Object.assign({}, s.rules); this.pending = null;
        for (const name of LISTS) this[name] = s[name];
        for (const [name] of LAYERS) this[name].set(s[name]);
        this.useGen(s.gen); this.recompute();
    };
    World.prototype.sameState = function (s) {
        for (const [name] of LAYERS) { const a = this[name], b = s[name]; for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) return false; }
        for (const name of LISTS) if (this[name] !== s[name] && (this[name].length !== s[name].length || this[name].some((v, i) => v !== s[name][i]))) return false;
        return JSON.stringify([this.settings, this.rules]) === JSON.stringify([s.settings, s.rules]);
    };
    // Plain object for storage. Long rows of numbers are written byte by byte (base64), so they come back exactly the same;
    // lists of cells in order are written as [first, how many, ...]
    const VERSION = 3;
    const write = a => { const b = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(s); };
    const read = (Type, text, length) => {
        const s = atob(text), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
        const a = new Type(b.buffer); if ((length !== undefined && a.length !== length) || !a.every(Number.isFinite)) throw new Error('damaged numbers'); return a;
    };
    const writePts = pts => ({ size: pts.length ? pts[0].length : 0, data: write(Float64Array.from([].concat(...pts))) });
    const readPts = o => { const a = read(Float64Array, o.data), pts = []; if (o.size ? a.length % o.size : a.length) throw new Error('damaged line'); for (let i = 0; i < a.length; i += o.size) pts.push(Array.from(a.subarray(i, i + o.size))); return pts; };
    const writeSnap = s => ({ cells: write(Int32Array.from(s.cells)), metres: write(Float32Array.from(s.metres)) });
    const readSnap = s => { const cells = read(Int32Array, s.cells); return { cells, metres: read(Float32Array, s.metres, cells.length) }; };
    const packCells = cells => { const o = []; for (const k of cells) { if (o.length && o[o.length - 2] + o[o.length - 1] === k) o[o.length - 1]++; else o.push(k, 1); } return o; };
    const readCells = o => { const r = []; for (let i = 0; i < o.length; i += 2) for (let j = 0; j < o[i + 1]; j++) r.push(o[i] + j); return Int32Array.from(r); };
    World.prototype.pack = function () {
        const g = this.gen, o = { version: VERSION, size: [this.W, this.H, this.cell], settings: Object.assign({}, this.settings), rules: {}, nextId: this.nextId };
        for (const name of Object.keys(Config.rules)) if (this.rules[name] !== Config.rules[name]) o.rules[name] = this.rules[name];   // only what was changed by hand
        // the generated land: altitude, rain, lakes and courses of the rivers, with the numbers that decided them
        o.land = { numbers: g.numbers, base: write(g.base), rain: write(g.rain) };
        o.land.lakes = g.lakes.map(l => ({ cells: packCells(l.cells), level: l.level, pts: writePts(l.pts), bowl: { cells: write(l.bowl.cells), metres: write(l.bowl.metres) } }));
        o.land.rivers = g.rivers.map(r => ({ into: r.into, cells: write(r.cells), pts: writePts(r.pts) }));
        // the retouches
        for (const [name, none] of LAYERS) o[name] = this[name].some(v => v !== none) ? write(this[name]) : '';
        o.water = this.drawnWater.map(l => ({ id: l.id, lake: l.lake, depth: l.depth, moved: l.moved, group: l.group, pts: writePts(l.pts), snap: writeSnap(l.snap), z: l.z[g.relief] ? write(Float64Array.from(l.z[g.relief])) : '' }));
        o.removed = this.removed.map(r => ({ lake: r.lake, group: r.group, cells: packCells(r.cells), course: packCells(r.course) }));
        o.lakes = this.lakeStates.filter(s => s.key === g.key).map(s => ({ src: s.src, level: s.level, cells: packCells(s.cells), bed: packCells(s.bed) }));
        o.grown = this.grown.filter(s => s.key === g.key).map(s => ({ cells: write(s.cells), pts: writePts(s.pts), snap: writeSnap(s.snap) }));
        return o;
    };
    // Returns false, and changes nothing, if the object cannot be read
    World.prototype.unpack = function (o) {
        if (!o || (o.version !== VERSION && o.version !== 2)) return false;
        const before = this.saveState(), loaded = this._loaded, nextId = this.nextId;
        try {
            this.clearEdits(); this.settings = Object.assign({}, Config.settings); this.rules = Object.assign({}, Config.rules);
            const copy = (target, from, limits) => { for (const k of Object.keys(target)) if (from && Number.isFinite(from[k])) target[k] = clamp(from[k], limits[k][0], limits[k][1]); };
            copy(this.settings, o.settings, Config.settingLimits); copy(this.rules, o.rules, Config.ruleLimits);
            if (o.version === 2) this.unpackOld(o); else this.unpackMap(o);
            if (!Number.isFinite(o.nextId)) throw new Error('damaged list'); this.nextId = o.nextId;
            this.recompute(); return true;
        } catch (e) { console.warn('Map not readable', e); this._loaded = loaded; this.loadState(before); this.nextId = nextId; return false; }
    };
    World.prototype.unpackMap = function (o) {
        const n = this.n, L = o.land, gen = Object.assign(genKeys(this.settings), { fresh: false }); if (o.size[0] !== this.W || o.size[1] !== this.H || o.size[2] !== this.cell) throw new Error('another size');
        const inMap = a => { for (const k of a) if (!(k >= 0 && k < n)) throw new Error('damaged cells'); return a; };
        gen.relief = gen.reliefKey + '/file'; gen.base = read(Float32Array, L.base, n); gen.rain = read(Float32Array, L.rain, n);
        gen.numbers = {}; for (const name of WATER_NUMBERS) gen.numbers[name] = L.numbers[name] === undefined ? Config.water[name] : L.numbers[name];
        this.linkLakes(gen, L.lakes.map(l => ({ cells: inMap(readCells(l.cells)), level: l.level, pts: readPts(l.pts), bowl: { cells: inMap(read(Int32Array, l.bowl.cells)), metres: read(Float32Array, l.bowl.metres) } })));
        gen.rivers = L.rivers.map(r => ({ into: r.into, cells: inMap(read(Int32Array, r.cells)), pts: readPts(r.pts) }));
        this.useGen(gen); this.measureGen(gen); this.useGen(gen); this.linkRivers(gen); this._loaded = gen;
        for (const [name] of LAYERS) if (o[name]) this[name].set(read(this[name].constructor, o[name], n));
        this.drawnWater = o.water.map(l => ({ id: l.id, lake: l.lake, depth: l.depth, moved: l.moved, group: l.group, pts: readPts(l.pts), snap: readSnap(l.snap), z: l.z ? { [gen.relief]: Array.from(read(Float64Array, l.z)) } : {} }));
        this.removed = o.removed.map(r => ({ lake: r.lake, group: r.group, cells: inMap(readCells(r.cells)), course: inMap(readCells(r.course)) }));
        this.lakeStates = o.lakes.map(s => ({ src: s.src, key: gen.key, level: s.level, cells: inMap(readCells(s.cells)), bed: inMap(readCells(s.bed)) }));
        this.grown = o.grown.map(s => ({ key: gen.key, cells: inMap(read(Int32Array, s.cells)), pts: readPts(s.pts), snap: readSnap(s.snap) }));
    };
    // The format of the first two batches: only settings, rules and retouches. The land is generated again
    World.prototype.unpackOld = function (o) {
        this.generateBase(); const { relief, key } = this.gen;
        for (const [name] of LAYERS) for (let i = 0; i < o[name].length; i += 2) this[name][o[name][i]] = o[name][i + 1];
        // drawn and moved rivers keep the depth they had, one for the whole river
        this.drawnWater = o.water.map(l => { const z = Object.values(l.z)[0]; return Object.assign({}, l, { pts: l.pts.map(p => p.slice(0, 4).concat(l.depth)), z: z ? { [relief]: z } : {} }); });
        this.removed = o.removed.map(r => Object.assign({}, r, { cells: readCells(r.cells), course: readCells(r.course) }));
        this.lakeStates = o.lakes.map(s => ({ src: s.src, key, level: s.level, cells: readCells(s.cells), bed: readCells(s.bed) }));
    };
    // Short code of a text: two texts with the same code are the same, for all practical purposes
    function hash(text) {
        let a = 0xdeadbeef, b = 0x41c6ce57;
        for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
        a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
        return (b >>> 0).toString(16).padStart(8, '0') + (a >>> 0).toString(16).padStart(8, '0');
    }

    return { World, SOIL, WATER, VERSION, clamp, smooth, rng, hash };
});
