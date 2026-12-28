// mapView.js - Draws what the core has computed, with Phaser 4. It reads the world and never changes it.
// The land is a single shader that reads the data from small textures: its cost does not grow with the cells.
const MapView = (function () {
    'use strict';
    const { clamp, SOIL } = MapCore, V = MapConfig.view, PX = V.pxPerKm;

    const FRAG = `
#pragma phaserTemplate(shaderName)
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform sampler2D uA; uniform sampler2D uB; uniform sampler2D uC; uniform sampler2D uS;
uniform vec2 uGrid; uniform float uCell; uniform float uView; uniform float uKmPx; uniform float uShow; uniform float uMaxAlt; uniform float uContour; uniform vec4 uBands;
varying vec2 outTexCoord;

vec2 uvOf(vec2 c){ return vec2(c.x / uGrid.x, 1.0 - c.y / uGrid.y); }
// altitude (m, on two bytes) and best soil of a cell
vec2 cellA(vec2 ij){ ij = clamp(ij, vec2(0.0), uGrid - 1.0); vec4 t = texture2D(uA, uvOf(ij + 0.5)); return vec2((floor(t.r * 255.0 + 0.5) / 255.0 + floor(t.g * 255.0 + 0.5) / 65025.0) * uMaxAlt, t.b); }
// smooth reading (cubic) from four linear readings: the cells disappear
vec4 soft(sampler2D t, vec2 p){
  p -= 0.5; vec2 f = fract(p); p -= f;
  vec2 f2 = f * f, f3 = f2 * f;
  vec2 w0 = (1.0 - 3.0 * f + 3.0 * f2 - f3) / 6.0, w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0, w2 = (1.0 + 3.0 * f + 3.0 * f2 - 3.0 * f3) / 6.0, w3 = f3 / 6.0;
  vec2 g0 = w0 + w1, g1 = w2 + w3, a = p - 0.5 + w1 / g0, b = p + 1.5 + w3 / g1;
  return (texture2D(t, uvOf(vec2(a.x, a.y))) * g0.x + texture2D(t, uvOf(vec2(b.x, a.y))) * g1.x) * g0.y
       + (texture2D(t, uvOf(vec2(a.x, b.y))) * g0.x + texture2D(t, uvOf(vec2(b.x, b.y))) * g1.x) * g1.y;
}
float step1(float v, float t){ float w = max(fwidth(v), 1e-5) * 0.8; return smoothstep(t - w, t + w, v); }

void main(){
  vec2 cell = vec2(outTexCoord.x, 1.0 - outTexCoord.y) * uGrid;
  // altitude (m) with its slope (m per km), from nine cells
  vec2 q = cell - 0.5, c = floor(q + 0.5), f = q - c;
  vec3 wx = vec3(0.5 * (0.5 - f.x) * (0.5 - f.x), 0.75 - f.x * f.x, 0.5 * (0.5 + f.x) * (0.5 + f.x)), dx = vec3(f.x - 0.5, -2.0 * f.x, f.x + 0.5);
  vec3 wy = vec3(0.5 * (0.5 - f.y) * (0.5 - f.y), 0.75 - f.y * f.y, 0.5 * (0.5 + f.y) * (0.5 + f.y)), dy = vec3(f.y - 0.5, -2.0 * f.y, f.y + 0.5);
  vec2 a0 = cellA(c + vec2(-1.0,-1.0)), a1 = cellA(c + vec2(0.0,-1.0)), a2 = cellA(c + vec2(1.0,-1.0));
  vec2 b0 = cellA(c + vec2(-1.0, 0.0)), b1 = cellA(c), b2 = cellA(c + vec2(1.0, 0.0));
  vec2 c0 = cellA(c + vec2(-1.0, 1.0)), c1 = cellA(c + vec2(0.0, 1.0)), c2 = cellA(c + vec2(1.0, 1.0));
  vec3 r0 = vec3(a0.x, a1.x, a2.x), r1 = vec3(b0.x, b1.x, b2.x), r2 = vec3(c0.x, c1.x, c2.x);
  vec3 cx = vec3(dot(wx, r0), dot(wx, r1), dot(wx, r2));
  float m = dot(wy, cx); vec2 g = vec2(dot(wy, vec3(dot(dx, r0), dot(dx, r1), dot(dx, r2))), dot(dy, cx)) / uCell;
  float best = dot(wy, vec3(dot(wx, vec3(a0.y, a1.y, a2.y)), dot(wx, vec3(b0.y, b1.y, b2.y)), dot(wx, vec3(c0.y, c1.y, c2.y))));
  vec4 B = soft(uB, cell), C = soft(uC, cell);
  float lines = m;
  if (uShow > 0.5) { vec2 n = floor(cell); B = texture2D(uB, uvOf(n + 0.5)); C = texture2D(uC, uvOf(n + 0.5)); vec2 t = cellA(n); m = t.x; best = t.y; g = vec2(0.0); }   // the bare cells, as the core sees them
  float moist = C.b, sand = B.r, rock = B.g, wood = B.b, fert = C.r, stone = C.g;
  float s = (texture2D(uS, outTexCoord).r - 0.5);                      // km from the water edge

  // ground: normal soil, greener with moisture
  vec3 col = vec3(0.820, 0.812, 0.520);
  col = mix(col, vec3(0.765, 0.800, 0.490), step1(moist, 0.40));
  col = mix(col, vec3(0.655, 0.765, 0.435), step1(moist, 0.50));
  col = mix(col, vec3(0.545, 0.710, 0.390), step1(moist, 0.66));
  // best soil: a deeper green, dry or moist
  vec3 rich = mix(vec3(0.620, 0.700, 0.350), vec3(0.440, 0.645, 0.315), smoothstep(0.30, 0.66, moist));
  col = mix(col, rich, step1(best, 0.5) * 0.85);
  // sand: tan when dry, its own yellow green when moist
  vec3 dune = vec3(0.945, 0.818, 0.580);
  dune = mix(dune, vec3(0.850, 0.805, 0.455), step1(moist, 0.38));
  dune = mix(dune, vec3(0.735, 0.760, 0.375), step1(moist, 0.56));
  col = mix(col, dune, step1(sand, 0.5));
  float woodland = step1(wood, 0.34) * (1.0 - step1(rock, 0.6));
  col = mix(col, vec3(0.435, 0.620, 0.365), woodland * 0.85);
  col = mix(col, vec3(0.690, 0.665, 0.640), step1(rock, 0.5));
  if (uView > 0.5 && uView < 1.5) {                                    // fertility
    col = vec3(0.918, 0.859, 0.706);
    col = mix(col, vec3(0.835, 0.812, 0.510), step1(fert, 0.10));
    col = mix(col, vec3(0.655, 0.769, 0.400), step1(fert, 0.30));
    col = mix(col, vec3(0.420, 0.655, 0.300), step1(fert, 0.52));
    col = mix(col, vec3(0.216, 0.490, 0.227), step1(fert, 0.74));
  } else if (uView > 1.5) {                                            // forest and stone
    col = vec3(0.918, 0.902, 0.855);
    col = mix(col, vec3(0.753, 0.820, 0.620), step1(wood, 0.18));
    col = mix(col, vec3(0.522, 0.675, 0.420), step1(wood, 0.45));
    col = mix(col, vec3(0.325, 0.510, 0.290), step1(wood, 0.72));
    col = mix(col, vec3(0.800, 0.725, 0.690), step1(stone, 0.20));
    col = mix(col, vec3(0.640, 0.545, 0.510), step1(stone, 0.50));
  }
  // relief: colours that change with the altitude, light from the top left
  float k = uView < 0.5 ? 1.0 : 0.0, soften = uView < 0.5 ? 1.0 : 0.55;
  // four steps, the same altitudes that give a place its name: slopes, hill, mountain, high mountain
  vec4 up = vec4(step1(m, uBands.x), step1(m, uBands.y), step1(m, uBands.z), step1(m, uBands.w));
  vec3 high = mix(vec3(0.800, 0.745, 0.440), vec3(0.785, 0.625, 0.385), up.y);
  high = mix(high, vec3(0.610, 0.470, 0.370), up.z);
  high = mix(high, vec3(0.700, 0.680, 0.675), up.w);
  col = mix(col, high, (up.x * 0.30 + up.y * 0.42 + up.z * 0.18 + up.w * 0.04) * k);
  // each step throws a short shadow on the land below it, longer on the side away from the light
  float steep = max(length(g), 1.0), away = 0.45 + 0.55 * smoothstep(-0.5, 0.8, dot(-g / steep, vec2(0.707)));
  vec4 below = (uBands - m) / steep, shade = step(vec4(0.0), below) * (1.0 - smoothstep(vec4(0.0), vec4(0.22), below));
  col = mix(col, vec3(0.200, 0.160, 0.180), max(max(shade.x * 0.6, shade.y), max(shade.z, shade.w)) * 0.34 * away * k);
  vec3 normal = normalize(vec3(-g * 0.0034375, 1.0)), light = normalize(vec3(-0.62, -0.62, 0.75));
  float lit = dot(normal, light) / light.z - 1.0;
  float snow = smoothstep(1130.0, 1290.0, m + 260.0 * lit);
  col = mix(col, vec3(0.975, 0.980, 0.990), snow * k);
  col = lit < 0.0 ? mix(col, vec3(0.200, 0.180, 0.270), clamp(-lit * 0.62, 0.0, 0.62) * mix(0.40, 1.0, smoothstep(250.0, 700.0, m)) * soften) : mix(col, vec3(1.0, 0.985, 0.92), clamp(lit * 0.55, 0.0, 0.45) * soften);
  if (uContour > 0.0) { float l = lines / uContour, w = max(fwidth(l), 1e-5), d = abs(fract(l + 0.5) - 0.5) / w; col = mix(col, vec3(0.27, 0.21, 0.14), (1.0 - smoothstep(0.4, 1.3, d)) * 0.30 * step(0.5, l)); }
  // water
  float px = uKmPx * 0.8;
  float bank = 1.0 - smoothstep(0.045 - px, 0.045 + px, s); col = mix(col, vec3(0.240, 0.470, 0.590), bank * 0.55);
  float wet = 1.0 - smoothstep(-px, px, s);
  vec3 blue = mix(vec3(0.400, 0.690, 0.820), vec3(0.315, 0.590, 0.745), smoothstep(-0.12, -0.45, s) * step(0.12, -s));
  col = mix(col, blue, wet);
  if (uShow > 0.5) { vec2 e = abs(fract(cell) - 0.5); float w = uKmPx / uCell; float ln = max(smoothstep(0.5 - w, 0.5, e.x), smoothstep(0.5 - w, 0.5, e.y)); col = mix(col, vec3(0.10, 0.16, 0.14), ln * 0.30); }
  gl_FragColor = vec4(col, 1.0);
}`;

    // What to show. 0 = map, 1 = fertility, 2 = materials
    const state = { view: 0, contours: false, resourceIcons: true, grid: false };
    let scene, world, fine, texA, texB, texC, texS, imgA, imgB, imgC, imgS, shore;

    function create(theScene, theWorld) {
        scene = theScene; world = theWorld;
        fine = Math.round(world.cell / 0.0625);             // water texture: one point every 62.5 m, whatever the cell
        makeTextures();
        const w = world.wKm * PX, h = world.hKm * PX;
        scene.add.shader({ name: 'Terrain', fragmentSource: FRAG, initialUniforms: { uA: 0, uB: 1, uC: 2, uS: 3 },
            setupUniforms: set => { set('uGrid', [world.W, world.H]); set('uCell', world.cell); set('uView', state.view); set('uKmPx', 1 / (PX * scene.cameras.main.zoom)); set('uShow', state.grid ? 1 : 0); set('uMaxAlt', world.maxAltitudeM); set('uContour', state.contours ? V.contourStepM : 0); set('uBands', [V.place.slopesM, V.place.hillM, V.place.mountainM, V.place.highMountainM]); } }, w / 2, h / 2, w, h, ['A', 'B', 'C', 'S']);
        makeIcons();
        upload(true);
    }

    // ---- Core data -> textures ----
    function makeTextures() {
        const W = world.W, H = world.H;
        const mk = (key, w, h, near) => { const x = scene.textures.createCanvas(key, w, h); x.setFilter(near ? Phaser.Textures.FilterMode.NEAREST : Phaser.Textures.FilterMode.LINEAR); return x; };
        texA = mk('A', W, H, true); texB = mk('B', W, H); texC = mk('C', W, H); texS = mk('S', W * fine, H * fine);
        imgA = new ImageData(W, H); imgB = new ImageData(W, H); imgC = new ImageData(W, H); imgS = new ImageData(W * fine, H * fine);
        shore = new Float32Array(W * fine * H * fine);
        for (const im of [imgA, imgB, imgC, imgS]) for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255;
    }
    function splat(a, b) {                                  // water edge seen from a stretch of river: points are [x, y, half width]
        const u = world.cell / fine, W = world.W * fine, H = world.H * fine, m = 0.52 + Math.max(a[2], b[2]);
        const ix0 = Math.max(0, Math.floor((Math.min(a[0], b[0]) - m) / u)), ix1 = Math.min(W - 1, Math.ceil((Math.max(a[0], b[0]) + m) / u));
        const iy0 = Math.max(0, Math.floor((Math.min(a[1], b[1]) - m) / u)), iy1 = Math.min(H - 1, Math.ceil((Math.max(a[1], b[1]) + m) / u));
        const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1e-9;
        for (let j = iy0; j <= iy1; j++) { const y = (j + 0.5) * u; for (let i = ix0; i <= ix1; i++) {
            const x = (i + 0.5) * u, t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L, 0, 1);
            const d = Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) - (a[2] + (b[2] - a[2]) * t), k = j * W + i; if (d < shore[k]) shore[k] = d; } }
    }
    function splatCells(cells) {                            // a lake that fills a hollow: from squares to a soft shore
        const W = world.W * fine, m = 3; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
        for (const k of cells) { const x = k % world.W, y = Math.floor(k / world.W); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        x0 = Math.max(0, x0 - m) * fine; y0 = Math.max(0, y0 - m) * fine; x1 = Math.min(world.W, x1 + 1 + m) * fine; y1 = Math.min(world.H, y1 + 1 + m) * fine;
        const w = x1 - x0, h = y1 - y0, a = new Float32Array(w * h), b = new Float32Array(w * h);
        for (const k of cells) { const cx = (k % world.W) * fine - x0, cy = Math.floor(k / world.W) * fine - y0; for (let j = 0; j < fine; j++) for (let i = 0; i < fine; i++) a[(cy + j) * w + cx + i] = 1; }
        const r = 4, box = (s, d, n, len, st, sk) => { for (let q = 0; q < n; q++) { let v = 0; const o = q * sk; for (let i = -r; i <= r; i++) v += s[o + clamp(i, 0, len - 1) * st]; for (let i = 0; i < len; i++) { d[o + i * st] = v / (2 * r + 1); v += s[o + Math.min(len - 1, i + r + 1) * st] - s[o + Math.max(0, i - r) * st]; } } };
        for (let t = 0; t < 2; t++) { box(a, b, h, w, 1, w); box(b, a, w, h, w, 1); }
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (y0 + j) * W + x0 + i, d = (0.42 - a[j * w + i]) * world.cell * 3.2; if (a[j * w + i] > 0.001 && d < shore[k]) shore[k] = d; }
    }
    // Call after every recompute. waterToo: the water lines have changed as well
    function upload(waterToo) {
        const n = world.n, a = imgA.data, b = imgB.data, c = imgC.data;
        for (let k = 0, o = 0; k < n; k++, o += 4) {
            const v = world.elev[k] / world.maxAltitudeM * 255, hi = Math.floor(v); a[o] = hi; a[o + 1] = Math.floor((v - hi) * 255); a[o + 2] = world.soil[k] === SOIL.FERTILE ? 255 : 0;
            b[o] = world.sand[k] * 255; b[o + 1] = world.rock[k] * 255; b[o + 2] = world.wood[k] * 255;
            c[o] = world.fert[k] * 255; c[o + 1] = world.stone[k] * 255; c[o + 2] = world.moist[k] * 255;
        }
        // fertility is zero under water: keep the bank's value there, so the river edge doesn't look barren
        for (let k = 0, o = 0; k < n; k++, o += 4) if (world.water[k]) { let m = 0; for (const q of [k - 1, k + 1, k - world.W, k + world.W]) if (q >= 0 && q < n && !world.water[q]) m = Math.max(m, world.fert[q]); c[o] = m * 255; }
        texA.context.putImageData(imgA, 0, 0); texA.refresh(); texB.context.putImageData(imgB, 0, 0); texB.refresh(); texC.context.putImageData(imgC, 0, 0); texC.refresh();
        if (waterToo) {
            shore.fill(9);
            for (const l of world.lines) { if (l.cells) splatCells(l.cells); for (let i = 0; i < l.pts.length; i++) splat(l.pts[i], l.pts[Math.min(i + 1, l.pts.length - 1)]); }
            paintWater();
        }
        placeLandscape(); placeDeposits();
    }
    function paintWater() { const s = imgS.data; for (let k = 0, o = 0; k < shore.length; k++, o += 4) s[o] = clamp(shore[k] + 0.5, 0, 1) * 255; texS.context.putImageData(imgS, 0, 0); texS.refresh(); }
    // A new stretch of a line in progress, without redoing all the water
    function addWater(a, b, halfWidth) { splat([a[0], a[1], halfWidth], [b[0], b[1], halfWidth]); paintWater(); }
    // Distance from the water edge in km, negative inside the water
    function shoreDistance(x, y) { const u = world.cell / fine; return shore[clamp(Math.floor(y / u), 0, world.H * fine - 1) * world.W * fine + clamp(Math.floor(x / u), 0, world.W * fine - 1)]; }

    // ---- Landscape: trees, flat shapes drawn by code ----
    const ART = 128;                                        // picture pixels per km
    const trees = []; let frames, iconLayer; const icons = [];
    function drawArt() {
        const tex = scene.textures.createCanvas('landscape', 512, 256), g = tex.context, out = {};
        let cx = 4, cy = 4, rowH = 0;
        const put = (name, wKm, hKm, fn) => { const w = Math.ceil(wKm * ART), h = Math.ceil(hKm * ART); if (cx + w + 4 > 512) { cx = 4; cy += rowH + 4; rowH = 0; } g.save(); g.translate(cx, cy); fn(w, h); g.restore(); tex.add(name, 0, cx, cy, w, h); out[name] = { w, h }; cx += w + 4; rowH = Math.max(rowH, h); };
        const poly = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); };
        const tree = (a, b) => (w, h) => { g.fillStyle = '#6b4f35'; g.fillRect(w * .45, h * .6, w * .1, h * .38); g.fillStyle = a; g.beginPath(); g.ellipse(w / 2, h * .4, w * .42, h * .38, 0, 0, 7); g.fill(); g.save(); g.beginPath(); g.rect(w * .54, 0, w, h); g.clip(); g.fillStyle = b; g.beginPath(); g.ellipse(w / 2, h * .4, w * .42, h * .38, 0, 0, 7); g.fill(); g.restore(); };
        put('tree1', .46, .56, tree('#4d8a48', '#3e763c')); put('tree2', .40, .50, tree('#5b9850', '#4a8543'));
        put('fir', .42, .68, (w, h) => { g.fillStyle = '#6b4f35'; g.fillRect(w * .44, h * .8, w * .12, h * .18); for (const [t, bt, s] of [[.02, .46, .30], [.22, .66, .39], [.42, .86, .46]]) { poly([[w / 2, h * t], [w * (.5 - s), h * bt], [w / 2, h * bt]], '#3f7a58'); poly([[w / 2, h * t], [w * (.5 + s), h * bt], [w / 2, h * bt]], '#30644a'); } });
        tex.refresh(); tex.setFilter(Phaser.Textures.FilterMode.LINEAR); return out;
    }
    function drawStoneIcon() {                              // round symbol of a stone deposit
        const S = 96, tex = scene.textures.createCanvas('stoneIcon', S, S), g = tex.context;
        g.fillStyle = '#2b3430'; g.beginPath(); g.arc(S / 2, S / 2, 46, 0, 7); g.fill();
        g.fillStyle = '#f6f1e4'; g.beginPath(); g.arc(S / 2, S / 2, 40, 0, 7); g.fill();
        const poly = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); };
        poly([[20, 66], [24, 46], [38, 38], [48, 66]], '#7d7876'); poly([[36, 66], [44, 34], [58, 25], [72, 40], [77, 66]], '#a19c99'); poly([[58, 25], [72, 40], [77, 66], [60, 66]], '#6d6866');
        tex.refresh(); tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
    }
    function makeIcons() {
        frames = drawArt(); drawStoneIcon(); const rnd = MapCore.rng(4242);
        const high = scene.make.blitter({ key: 'landscape', add: false });
        scene.add.container(0, 0, [high]).setScale(PX / ART);   // a Blitter ignores its own scale, a container's scale counts
        iconLayer = scene.add.container(0, 0);
        const spots = (step, jit) => { const o = []; for (let y = step / 2; y < world.hKm; y += step) for (let x = step / 2; x < world.wKm; x += step) { const px = x + (rnd() - .5) * step * jit, py = y + (rnd() - .5) * step * jit; if (px > .2 && py > .4 && px < world.wKm - .2 && py < world.hKm - .05) o.push([px, py, rnd(), rnd()]); } return o.sort((a, b) => a[1] - b[1]); };
        for (const p of spots(.44, .95)) trees.push({ p, b: high.create(0, 0, 'tree1') });
    }
    const hasStone = k => world.stone[k] >= (world.stoneSet[k] >= 0 ? V.paintedMinStone : V.depositMinStone);
    function put(o, f, alpha) { o.b.visible = !!f; if (f) { o.b.setFrame(f); o.b.x = o.p[0] * ART - frames[f].w / 2; o.b.y = o.p[1] * ART - frames[f].h; o.b.alpha = alpha; } }
    function placeLandscape() {
        const view = state.view, a = view === 0 ? 1 : view === 1 ? .28 : .55;
        for (const o of trees) {
            const [x, y, t, v] = o.p, k = world.idx(x, y), h = world.elev[k];
            const ok = world.wood[k] > .16 + t * .74 && shoreDistance(x, y) > .16 && (h < V.treeTopM || world.woodSet[k] > 0);   // a painted forest is always shown
            put(o, ok ? (h > 544 ? 'fir' : v < .5 ? 'tree1' : 'tree2') : null, a);
        }
    }

    // ---- Resource icons: one per stone deposit, about one every few km in the big ones ----
    function deposits() {                                   // returns the cells where an icon goes
        const W = world.W, n = world.n, seen = new Uint8Array(n), out = [], minCells = V.depositMinKm2 / (world.cell * world.cell), gap = V.depositSpacingKm / world.cell;
        const painted = k => world.stoneSet[k] >= V.paintedMinStone;
        const patch = (k0, mark, inside) => {
            const cells = [], stack = [k0]; mark[k0] = 1;
            while (stack.length) { const k = stack.pop(), x = k % W; cells.push(k); for (const d of [1, -1, W, -W]) { const q = k + d; if (q < 0 || q >= n || (d === 1 && x === W - 1) || (d === -1 && x === 0) || mark[q] || !inside(q)) continue; mark[q] = 1; stack.push(q); } }
            return cells;
        };
        const spread = (cells, here) => {                   // from the middle outwards, never closer than the gap
            let sx = 0, sy = 0; for (const k of cells) { sx += k % W; sy += Math.floor(k / W); } sx /= cells.length; sy /= cells.length;
            const far = k => Math.hypot(k % W - sx, Math.floor(k / W) - sy);
            for (const k of cells.map(k => [far(k), k]).sort((a, b) => a[0] - b[0] || a[1] - b[1])) if (here.every(q => Math.hypot(k[1] % W - q % W, Math.floor(k[1] / W) - Math.floor(q / W)) >= gap)) here.push(k[1]);
        };
        const seenPainted = new Uint8Array(n);
        for (let k0 = 0; k0 < n; k0++) {
            if (seen[k0] || !hasStone(k0)) continue;
            const cells = patch(k0, seen, hasStone), here = [];
            for (const k of cells) if (painted(k) && !seenPainted[k]) { const own = []; spread(patch(k, seenPainted, q => hasStone(q) && painted(q)), own); here.push(...own); }   // every painted area has its own icon
            if (cells.length >= minCells) spread(cells, here);
            out.push(...here);
        }
        return out;
    }
    function placeDeposits() {
        const cells = state.resourceIcons ? deposits() : [], c = world.cell;
        while (icons.length < cells.length) { const i = scene.add.image(0, 0, 'stoneIcon'); iconLayer.add(i); icons.push(i); }
        icons.forEach((i, n) => { i.visible = n < cells.length; if (i.visible) i.setPosition((cells[n] % world.W + .5) * c * PX, (Math.floor(cells[n] / world.W) + .5) * c * PX); });
        update.zoom = 0;
    }
    // Icons keep the same size on screen at every zoom
    function update(dpr) {
        const z = scene.cameras.main.zoom; if (update.zoom === z) return; update.zoom = z;
        for (const i of icons) i.setScale(V.depositIconPx * dpr / 96 / z);
    }

    function set(name, value) { state[name] = value; placeLandscape(); placeDeposits(); }

    return { PX, state, create, upload, addWater, shoreDistance, update, set, deposits };
})();
