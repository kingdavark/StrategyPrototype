// mapEditor.js - Brushes, panels, Undo, label under the mouse and messages.
// It turns gestures into edits of the core, then asks the view to redraw. Rule: every gesture has a
// visible effect at once; if only the data changes, a message says so.
const MapEditor = (function () {
    'use strict';
    const { SOIL, WATER, clamp } = MapCore, B = MapConfig.brushes, V = MapConfig.view, BEND = MapConfig.bend;
    const $ = id => document.getElementById(id);

    let world, onNewMap = () => {}, onTool = () => {};
    const state = { tool: 'move', radius: B.radiusKm.start, intensity: Object.fromEntries(Object.entries(B.intensity).map(([k, v]) => [k, v.start])), details: true };
    let stroke = null;                                      // the gesture in progress
    let mouse = null;                                       // { x, y (km), left, top (screen px) } or null outside the map

    // ---- Undo: one step per gesture ----
    const history = []; let open = null;
    function beginStep() { if (!open) open = world.saveState(); }
    function endStep() {                                    // returns false if nothing has changed
        if (!open) return false; const before = open; open = null;
        if (world.sameState(before)) return false;
        history.push(before); if (history.length > MapConfig.undoSteps) history.shift();
        keep(); return true;
    }
    function undo() {
        if (stroke) endStroke(); flushSettings(); endStep();
        const s = history.pop(); if (!s) { say('Nothing to undo'); return; }
        world.loadState(s); if (s.file) MapFiles.back(s.file); MapView.upload(true); syncPanels(); keep(); refreshLabel(); say('Undone');
    }

    // ---- The map as a file is in mapFiles.js: here it is told what happens ----
    function keep() { MapFiles.changed(); showTime(); }
    function settleGesture() { if (stroke) endStroke(); flushSettings(); endStep(); }
    // Another map has taken the place of this one: Undo starts again from here
    function mapLoaded() { history.length = 0; open = null; marked = undefined; MapView.upload(true); syncPanels(); refreshLabel(); }

    // ---- Messages: one at a time, they go away by themselves ----
    let hiding = 0;
    function say(text) { const m = $('message'); m.textContent = text; m.classList.add('on'); clearTimeout(hiding); hiding = setTimeout(() => m.classList.remove('on'), Math.max(V.messageSeconds, text.length * V.messageSecondsPerLetter) * 1000); }

    // ---- Strokes ----
    const SOILS = { good: SOIL.FERTILE, sand: SOIL.SAND, rock: SOIL.ROCK };
    const isWater = t => t === 'river' || t === 'lake', isAltitude = t => t === 'raise' || t === 'lower';
    const waterHalfWidth = () => state.tool === 'lake' ? state.radius * B.lakePerRadius : clamp(state.radius * B.riverHalfWidthPerRadius, B.riverHalfWidthKm[0], B.riverHalfWidthKm[1]);
    const LAYERS = ['elev', 'water', 'soil', 'moist', 'fert', 'wood', 'stone'];
    const lakesNow = () => new Map(world.lakes.map(l => [l.src, l.cells.length])), springOf = r => (r.line ? r.line.id : (r.grown ? 'g' : 's') + r.cells[0]), detours = () => new Set(world.rivers.filter(r => r.blocked).map(springOf)), newborn = () => new Set(world.rivers.filter(r => r.grown).map(r => r.grown));

    function beginStroke(x, y) {
        if (stroke) endStroke(); flushSettings(); endStep();
        const t = state.tool;
        if (t === 'remove') { removeAt(x, y); return; }
        if (t === 'bend') { const w = world.waterNear(x, y, BEND.grabKm, true); if (!w) { say('No river here'); return; } stroke = { tool: t, from: [x, y], at: [x, y], to: [x, y], river: w.river, s: w.s, plan: [] }; return; }
        beginStep();
        stroke = { tool: t, at: [x, y], to: [x, y], held: 0, touched: new Uint8Array(world.n), before: Object.fromEntries(LAYERS.map(l => [l, world[l].slice()])), lakes: lakesNow(), detours: detours(), newborn: newborn() };
        if (t === 'forest' || t === 'stone') stroke.amount = world.beginAmount(t === 'forest' ? 'wood' : 'stone');
        if (isWater(t)) { const r = waterHalfWidth(); stroke.r = r; stroke.line = world.beginWater(x, y, t === 'lake', r, state.intensity[t]); MapView.addWater([x, y], [x, y], r, t === 'river' ? state.intensity[t] : 0); }
        if (!isAltitude(t)) apply(0);
    }
    function moveStroke(x, y) { if (stroke) stroke.to = [x, y]; }
    // One pass per frame. Raising and lowering go on while the button is down
    function tick(seconds) {
        flushSettings();
        if (!stroke) return;
        const moved = stroke.to[0] !== stroke.at[0] || stroke.to[1] !== stroke.at[1];
        if (isAltitude(stroke.tool)) apply(seconds); else if (moved) apply(0);
    }
    function apply(seconds) {
        const s = stroke, a = s.at, b = s.to, R = state.radius, t = s.tool;
        if (t === 'bend') { s.at = b; s.plan = world.planBend(s.river, s.s, b[0] - s.from[0], b[1] - s.from[1]); MapView.showBend(s.plan); refreshLabel(); return; }
        if (s.line) {
            const added = world.extendWater(s.line, b[0], b[1], s.last); if (added) MapView.addWater(added[0], added[1], s.r, s.line.lake ? 0 : s.line.depth);
            touch(a, b, s.r + (t === 'lake' || s.r > MapConfig.water.bigRiverHalfWidthKm ? world.rules.bigWaterReachKm : world.rules.smallRiverReachKm));
            world.recompute('water'); MapView.upload(false);
        } else {
            touch(a, b, R);
            if (isAltitude(t)) { s.held += seconds; world.paintAltitude(a, b, R, (t === 'raise' ? 1 : -1) * state.intensity[t] * seconds); world.recompute('altitude'); MapView.upload(false); }
            else if (t === 'erase') { const count = () => world.drawnWater.length + world.removed.length + world.lakeStates.length + world.grown.length, n = count(); world.erase(a, b, R); const water = n !== count(); world.recompute(water ? 'all' : 'altitude'); MapView.upload(water); }
            else {
                if (t in SOILS) world.paintSoil(a, b, R, SOILS[t]);
                else if (t === 'clear') world.clearForest(a, b, R);
                else world.paintAmount(s.amount, a, b, R, state.intensity[t] / 100);
                world.recompute('rules'); MapView.upload(false);
            }
        }
        s.at = b; refreshLabel();
    }
    function touch(a, b, radius) { const f = k => { stroke.touched[k] = 1; }; world.along(a, b, radius, (x, y) => world.brush(x, y, radius, f)); world.brush(b[0], b[1], radius, f); }
    function endStroke() {
        const s = stroke; if (!s) return;
        if (s.tool === 'bend') { if (s.to !== s.at) apply(0); stroke = null; MapView.showBend(null); if (s.plan.length) { beginStep(); world.bendRiver(s.plan); world.recompute(); MapView.upload(true); endStep(); say('River moved'); } refreshLabel(); return; }
        if (isAltitude(s.tool)) apply(Math.max(0, B.minPressSeconds - s.held));                 // a short click still counts
        else if (s.line || s.to !== s.at) { s.last = true; apply(0); }
        if (s.line) world.endWater();
        if (isAltitude(s.tool) || s.line || s.tool === 'erase') { world.recompute(); MapView.upload(true); }   // rivers find their new way when the button goes up
        stroke = null; endStep(); refreshLabel(); say(effectOf(s));
    }

    // Esc while a river is being moved: nothing has changed
    function cancel() { if (!stroke || stroke.tool !== 'bend') return; stroke = null; MapView.showBend(null); refreshLabel(); }

    // ---- Removing water: what will go is red before the click ----
    const target = () => (mouse && !stroke && (state.tool === 'remove' || state.tool === 'bend') ? world.waterNear(mouse.x, mouse.y, BEND.grabKm, state.tool === 'bend') : null);
    const tributaries = n => n + (n === 1 ? ' tributary' : ' tributaries');
    let marked = null;
    function pointAtWater(t) {
        const what = t ? t.lake || t.river : null; if (what === marked) return; marked = what;
        if (!t) MapView.markWater([], []);
        else if (state.tool === 'remove') MapView.markWater(t.lake ? [] : world.withTributaries(t.river), t.lake ? [t.lake] : [], [0.84, 0.13, 0.10]);
        else MapView.markWater([t.river], [], [1.0, 0.90, 0.45]);
    }
    function removeAt(x, y) {
        const w = world.waterNear(x, y, BEND.grabKm); if (!w) { say('No water here'); return; }
        beginStep(); const done = world.removeWater(w); MapView.upload(true); endStep(); refreshLabel();
        say(done.lake ? 'Lake removed' : 'River removed' + (done.tributaries ? ', with ' + tributaries(done.tributaries) : ''));
    }

    // What a stroke has done, in a few words
    function effectOf(s) {
        const old = s.before, n = world.n, two = v => v.toFixed(2);
        const news = []; let born = 0, gone = 0, bigger = 0, smaller = 0; const lakes = lakesNow(), mine = s.line && 'd' + s.line.id;
        for (const [src, c] of lakes) { const was = s.lakes.get(src) || 0; if (src === mine) continue; if (c && !was) born++; else if (!c && was) gone++; else if (c > was) bigger++; else if (c < was) smaller++; }
        for (const [src, was] of s.lakes) if (was && !lakes.has(src)) gone++;
        if (born) news.push(s.tool === 'erase' ? 'The lake is back' : s.tool === 'raise' ? 'New lake behind the raised land' : 'New lake: this hollow filled with water');
        if (gone) news.push('The lake is gone'); else if (bigger && !born) news.push('The lake got bigger'); else if (smaller) news.push('The lake got smaller');
        if ([...detours()].some(id => !s.detours.has(id))) news.push('The river found a new way');
        const rivers = newborn(), more = [...rivers].some(g => !s.newborn.has(g)), less = [...s.newborn].some(g => !rivers.has(g));
        if (more) news.push(less ? 'A river changed its course' : 'A new river was born'); else if (less) news.push('A river has dried up');
        if (news.length) return news.join('. ');
        if (s.tool === 'lower' && world.dryHollows.some(c => c.some(k => s.touched[k]))) return 'This hollow stays dry: not enough water reaches it';
        // averages of the touched land, leaving out what is or has become water
        let cells = 0, wet = 0, land = 0, f0 = 0, f1 = 0, w0 = 0, w1 = 0, s0 = 0, s1 = 0, most = 0;
        for (let k = 0; k < n; k++) if (s.touched[k]) {
            cells++; if (old.water[k] === WATER.LAKE && world.water[k] === WATER.LAKE) wet++;
            most = Math.max(most, Math.abs(world.elev[k] - old.elev[k]));
            if (!old.water[k] && !world.water[k]) { land++; f0 += old.fert[k]; f1 += world.fert[k]; w0 += old.wood[k]; w1 += world.wood[k]; s0 += old.stone[k]; s1 += world.stone[k]; }
        }
        if (!cells || !LAYERS.some(l => { const a = old[l], b = world[l]; for (let k = 0; k < n; k++) if (a[k] !== b[k]) return true; return false; })) return wet > cells / 2 && !s.line && !isAltitude(s.tool) ? 'No change here: it is under water' : 'No change here';
        if (isAltitude(s.tool) && wet > cells / 2) return (s.tool === 'raise' ? 'Lake bottom raised' : 'Lake bottom lowered') + ' by up to ' + Math.round(most) + ' m';
        if (land && two(f0 / land) !== two(f1 / land)) return 'Fertility ' + two(f0 / land) + ' → ' + two(f1 / land);
        const pct = v => Math.round(v / (land || 1) * 100) + '%', change = (name, a, b) => name + (pct(a) === pct(b) ? ' still about ' + pct(b) : ' ' + pct(a) + ' → ' + pct(b));
        if (isAltitude(s.tool)) return (s.tool === 'raise' ? 'Raised' : 'Lowered') + ' by up to ' + Math.round(most) + ' m';
        if (s.tool === 'forest' || s.tool === 'clear') return change('Forest', w0, w1);
        if (s.tool === 'stone') return change('Stone', s0, s1);
        if (s.tool === 'erase') return 'Your retouches here are gone';
        if (s.line) return s.line.lake ? 'Lake drawn' : 'River drawn';
        return 'Soil changed, same fertility';
    }

    // ---- Label under the mouse ----
    const word = (v, a) => a[v < .10 ? 0 : v < .30 ? 1 : v < .52 ? 2 : v < .74 ? 3 : 4];
    const SOIL_NAMES = { [SOIL.FERTILE]: 'best soil', [SOIL.PLAIN]: 'normal soil', [SOIL.SAND]: 'sand', [SOIL.ROCK]: 'rock' };
    // The soft shore covers a bit of the cells next to the water: those count as the water beside them
    function waterCell(k) { if (world.water[k]) return k; const W = world.W; for (const q of [k - 1, k + 1, k - W, k + W, k - W - 1, k - W + 1, k + W - 1, k + W + 1]) if (world.water[q]) return q; return k; }
    function placeAt(x, y) {
        const k = world.idx(x, y), h = world.elev[k], P = V.place;
        if (MapView.shoreDistance(x, y) < 0) return world.water[waterCell(k)] === WATER.LAKE ? 'Lake' : 'River';
        if (h > P.highMountainM) return 'High mountain'; if (h > P.mountainM) return 'Mountain'; if (h > P.hillM) return 'Hill';
        if (world.soil[k] === SOIL.ROCK) return 'Rocky ground';
        if (world.wood[k] > P.forest) return 'Forest';
        if (world.soil[k] === SOIL.SAND) return world.moist[k] > P.greenBankMoisture ? 'Green bank in the desert' : 'Desert';
        return 'Plain';
    }
    function describe(x, y) {
        if (!world.inside(x, y)) return '';
        const k = world.idx(x, y), f = v => v.toFixed(2), h = Math.round(world.elev[k]), place = placeAt(x, y);
        const water = place === 'Lake' || place === 'River', wk = water ? waterCell(k) : k, depth = water ? world.waterDepth(wk) : 0;
        let first = (water ? Math.round(world.waterLevel(wk)) : h) + ' m' + (depth ? ', depth ' + Math.max(1, Math.round(depth)) + ' m' : '');
        if (stroke && stroke.before && isAltitude(stroke.tool)) { const d = Math.round(world.elev[k] - stroke.before.elev[k]); first += ' (' + (d < 0 ? '−' : '+') + Math.abs(d) + ')'; }
        let html = '<b>' + place + '</b>, <span class="alt">' + first + '</span>';
        if (!water) html += '<br>Fertility ' + f(world.fert[k]) + ' <i>' + word(world.fert[k], ['almost none', 'low', 'medium', 'good', 'high']) + '</i>';
        const aim = target(); if (aim && state.tool === 'remove') { const n = aim.lake ? 0 : world.withTributaries(aim.river).length - 1; html += '<br><span class="warn">Click removes this ' + (aim.lake ? 'lake' : 'river' + (n ? ' and ' + tributaries(n) : '')) + '</span>'; }
        if (!state.details) return html;
        const rows = [['Rain', f(world.rain[k])]];
        if (!water) rows.push(['Moisture', f(world.moist[k])], ['Soil quality', f(world.soilQuality(k)) + ' <i>' + SOIL_NAMES[world.soil[k]] + '</i>'], ['Slope', Math.round(world.slope[k]) + ' m/km'], ['Forest', f(world.wood[k])], ['Stone', f(world.stone[k])], ['Food', f(world.food[k])]);
        return html + '<dl>' + rows.map(r => '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>').join('') + '</dl>';
    }
    function setMouse(m) { mouse = m; refreshLabel(); }
    function refreshLabel() {
        pointAtWater(target());
        const tip = $('tip'), html = mouse ? describe(mouse.x, mouse.y) : '';
        tip.innerHTML = html; tip.style.display = html ? 'block' : 'none'; if (!html) return;
        const w = tip.offsetWidth, h = tip.offsetHeight;
        tip.style.left = (mouse.left + 18 + w > innerWidth - 8 ? Math.max(8, mouse.left - 18 - w) : mouse.left + 18) + 'px';
        tip.style.top = (mouse.top + 18 + h > innerHeight - 8 ? Math.max(8, mouse.top - 18 - h) : mouse.top + 18) + 'px';
    }

    // ---- Panels ----
    const S = p => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>';
    const TOOLS = [
        ['move', 'Move', 'Move the map (the right button always does it)', S('<path d="M12 3v18M3 12h18M12 3 9.5 5.5M12 3l2.5 2.5M12 21l-2.5-2.5M12 21l2.5-2.5M3 12l2.5-2.5M3 12l2.5 2.5M21 12l-2.5-2.5M21 12l-2.5 2.5"/>')],
        ['raise', 'Raise', 'Raise the land: hold the button down', S('<path d="m3 19 6-11 4 6 2-3 6 8z"/><path d="M18 3v5M15.500 5.500 18 3l2.500 2.500"/>')],
        ['lower', 'Lower', 'Lower the land: hold the button down. A closed hollow fills if enough water reaches it', S('<path d="M3 9c4 0 5 9 9 9s5-9 9-9"/><path d="M12 3v7M9.500 7.500 12 10l2.500-2.500"/>')],
        ['river', 'River', 'Draw a river: the land adapts to it', S('<path d="M7 3c0 5 9 5 9 9s-9 4-9 9"/>')],
        ['lake', 'Lake', 'Draw a lake', S('<ellipse cx="12" cy="13" rx="9" ry="5.500"/><path d="M8 13h5"/>')],
        ['bend', 'Bend river', 'Take a river and drag it. Its spring and its mouth stay where they are. Esc cancels', S('<path d="M4 4c0 5 5 4 5 8s-5 3-5 8"/><path d="M13 12h8M18 9l3 3-3 3"/>')],
        ['remove', 'Remove water', 'Click a river or a lake to remove it. What will go turns red first', S('<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/><path d="M4 4l16 17"/>')],
        ['good', 'Good soil', 'Paint the best soil', S('<path d="M12 21v-9M12 12C7 12 5 9 5 5c5 0 7 3 7 7zM12 14c4 0 6-2 6-6-4 0-6 2-6 6z"/>')],
        ['sand', 'Sand', 'Paint sand', S('<path d="M2 18c4-7 7-9 10-9 2 4 5 7 10 9z"/>')],
        ['rock', 'Rock', 'Paint rock', S('<path d="m4 19 2-9 6-5 6 4 2 10z"/>')],
        ['forest', 'Forest', 'Bring the forest to the chosen amount', S('<path d="M12 21v-5M12 3 6 11h3l-4 5h14l-4-5h3z"/>')],
        ['clear', 'Clear', 'Remove the forest', S('<path d="M7 20h10M9 20v-5h6v5"/><path d="m5 5 14 6M19 5 5 11"/>')],
        ['stone', 'Stone', 'Bring the stone to the chosen amount', S('<path d="m3 19 2-6 4-2 3 8zM11 19l2-10 5 1 3 9z"/>')],
        ['erase', 'Eraser', 'Remove your retouches and go back to the generated map', S('<path d="m4 15 9-10 7 6-8 9H8z"/><path d="M9 9.500 16 16"/>')],
        ['undo', 'Undo', 'Undo the last change (Ctrl+Z)', S('<path d="M8 5 4 9l4 4"/><path d="M4 9h10a5 5 0 0 1 0 10H9"/>')]
    ];
    const VIEWS = ['Map', 'Fertility', 'Materials'];
    const LEGEND = [
        [['#78a957', 'best soil'], ['#cbcb80', 'normal, dry'], ['#96be68', 'normal, moist'], ['#f1d194', 'sand'], ['#c3c768', 'moist sand'], ['#b0aaa3', 'rock'], ['#6f9e5d', 'forest'], ['#66b0d1', 'shallow water'], ['#498eb9', 'deeper water'], ['#2d6799', 'deepest water'], ['#c9a665', 'hill'], ['#9c7a60', 'mountain'], ['#b3aeac', 'high mountain']],
        [['#eadbb4', 'almost none'], ['#d5cf82', 'low'], ['#a7c466', 'medium'], ['#6ba74d', 'good'], ['#377d3a', 'high']],
        [['#c0d19e', 'some forest'], ['#53824a', 'thick forest'], ['#ccb9b0', 'some stone'], ['#a38b82', 'much stone']]
    ];
    const SETTINGS = [['mountains', 'Mountains'], ['rivers', 'Rivers'], ['rain', 'Rain'], ['forests', 'Forests']];
    // name, label, unit, shown value = stored value * scale, step, help
    const RULES = [
        ['rainMoistureMax', 'Max moisture from rain', '%', 100, 1, 'Moisture that rain alone can give where it rains the most.'],
        ['waterMoistureMax', 'Max moisture from nearby water', '%', 100, 1, 'Moisture that a river or a lake alone can give on its bank.'],
        ['smallRiverReachKm', 'Reach of small rivers', 'km', 1, 0.05, 'Distance where the effect of a small river is down to about a third.'],
        ['bigWaterReachKm', 'Reach of big rivers and lakes', 'km', 1, 0.1, 'Distance where the effect of a big river or a lake is down to about a third.'],
        ['slopeFertilityLossMax', 'Max fertility lost to slope', '%', 100, 1, 'Fertility lost on the steepest slopes.'],
        ['altitudeFertilityLossMax', 'Max fertility lost to altitude', '%', 100, 1, 'Fertility lost at the highest altitudes.']
    ];
    const shown = (v, scale) => String(+(v * scale).toFixed(3));

    function setTool(t) {
        if (stroke) endStroke(); state.tool = t; marked = undefined; refreshLabel();
        document.querySelectorAll('#btns button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t));
        const I = B.intensity[t]; $('intensity-row').hidden = !I;
        if (I) { const e = $('intensity'); e.min = I.limits[0]; e.max = I.limits[1]; e.step = I.step; e.value = state.intensity[t]; showIntensity(); }
        onTool(t);
    }
    function showIntensity() { const I = B.intensity[state.tool]; if (I) $('intensity-value').textContent = state.intensity[state.tool] + (I.unit === '%' ? '%' : ' ' + I.unit); }
    function showSize() { $('size-value').textContent = +(state.radius * 2).toFixed(1) + ' km'; }
    function setView(v) {
        MapView.set('view', v); document.querySelectorAll('#views button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === v));
        $('legend').innerHTML = LEGEND[v].map(l => '<span><i style="background:' + l[0] + '"></i>' + l[1] + '</span>').join('');
    }
    function showTime() { $('timing').textContent = 'Last update: ' + Math.max(1, Math.round(world.time.total)) + ' ms'; }
    function syncPanels() {
        $('set-seed').value = world.settings.seed; $('set-highestPeakM').value = world.settings.highestPeakM;
        for (const [n] of SETTINGS) { $('set-' + n).value = world.settings[n]; $('val-' + n).textContent = world.settings[n].toFixed(2); }
        for (const [n, , , scale] of RULES) $('rule-' + n).value = shown(world.rules[n], scale);
        showTime();
    }

    // Settings and rules: applied at most once per frame, and a whole drag is one Undo step
    const waiting = new Map(); let fertilityBefore = null;
    const average = () => { let s = 0, n = 0; for (let k = 0; k < world.n; k++) if (!world.water[k]) { s += world.fert[k]; n++; } return n ? s / n : 0; };
    function startSettings() { if (stroke) endStroke(); if (!open) { beginStep(); fertilityBefore = average(); } }
    function ask(kind, name, value) { startSettings(); waiting.set(kind + name, [kind, name, value]); }
    function flushSettings() {
        if (!waiting.size) return; let changed = false;
        for (const [kind, name, value] of waiting.values()) changed = (kind === 'set' ? world.setSetting(name, value) : world.setRule(name, value)) || changed;
        waiting.clear(); if (changed) { MapView.upload(true); refreshLabel(); showTime(); }
    }
    function finishSettings(text) {
        flushSettings(); const was = fertilityBefore, changed = endStep(); syncPanels(); if (!changed) return;
        const now = average().toFixed(2); say(text || (was.toFixed(2) === now ? 'Map updated, average fertility still ' + now : 'Average fertility ' + was.toFixed(2) + ' → ' + now));
    }
    function numberField(el, kind, name, scale) {
        el.addEventListener('input', () => { if (el.value !== '' && Number.isFinite(+el.value)) ask(kind, name, +el.value / scale); });
        el.addEventListener('change', () => finishSettings());                                  // empty or out of range: the field goes back to the real value
        el.addEventListener('keydown', e => { if (e.key === 'Enter') el.blur(); });
    }

    function buildPanels() {
        $('btns').innerHTML = TOOLS.map(t => '<button data-t="' + t[0] + '" title="' + t[2] + '" aria-pressed="false">' + t[3] + '<span>' + t[1] + '</span></button>').join('');
        $('btns').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.t === 'undo') undo(); else setTool(b.dataset.t); });
        const size = $('size'); size.min = B.radiusKm.limits[0]; size.max = B.radiusKm.limits[1]; size.step = B.radiusKm.step; size.value = state.radius; showSize();
        size.addEventListener('input', () => { state.radius = +size.value; showSize(); });
        $('intensity').addEventListener('input', e => { state.intensity[state.tool] = +e.target.value; showIntensity(); });

        $('views').innerHTML = VIEWS.map((v, i) => '<button data-v="' + i + '" aria-pressed="false">' + v + '</button>').join('');
        $('views').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setView(+b.dataset.v); });
        $('t-contours').addEventListener('change', e => MapView.set('contours', e.target.checked));
        $('t-icons').addEventListener('change', e => MapView.set('resourceIcons', e.target.checked));
        $('t-details').addEventListener('change', e => { state.details = e.target.checked; refreshLabel(); });
        $('t-grid').addEventListener('change', e => MapView.set('grid', e.target.checked));
        $('t-contours').checked = MapView.state.contours; $('t-icons').checked = MapView.state.resourceIcons; $('t-details').checked = state.details; $('t-grid').checked = MapView.state.grid;

        const L = MapConfig.settingLimits;
        $('settings').innerHTML = '<label for="set-seed">Seed<input id="set-seed" type="number" min="' + L.seed[0] + '" max="' + L.seed[1] + '" step="1" title="Another seed is another map. Your retouches stay."></label>' +
            '<label for="set-highestPeakM" title="Altitude of the highest generated mountains. The lowlands do not change, and you can raise the land above it by hand. From ' + L.highestPeakM[0] + ' m up.">Highest peak<input id="set-highestPeakM" type="number" min="' + L.highestPeakM[0] + '" step="100"><output>m</output></label>' +
            SETTINGS.map(([n, l]) => '<label for="set-' + n + '">' + l + '<input id="set-' + n + '" type="range" min="' + L[n][0] + '" max="' + L[n][1] + '" step="0.02"><output id="val-' + n + '"></output></label>').join('');
        numberField($('set-seed'), 'set', 'seed', 1); numberField($('set-highestPeakM'), 'set', 'highestPeakM', 1);
        for (const [n] of SETTINGS) { const el = $('set-' + n); el.addEventListener('input', () => { $('val-' + n).textContent = (+el.value).toFixed(2); ask('set', n, +el.value); }); el.addEventListener('change', () => finishSettings()); }
        const R = MapConfig.ruleLimits;
        $('rules').innerHTML = RULES.map(([n, l, unit, scale, step, help]) => '<label for="rule-' + n + '" title="' + help + ' From ' + shown(R[n][0], scale) + ' to ' + shown(R[n][1], scale) + ' ' + unit + '.">' + l + '<span><input id="rule-' + n + '" type="number" min="' + shown(R[n][0], scale) + '" max="' + shown(R[n][1], scale) + '" step="' + step + '"> ' + unit + '</span></label>').join('');
        for (const [n, , , scale] of RULES) numberField($('rule-' + n), 'rule', n, scale);
        $('reset-rules').addEventListener('click', () => { flushSettings(); startSettings(); world.resetRules(); MapView.upload(true); const same = world.sameState(open); finishSettings('Rules back to their starting values'); if (same) say('No change: the rules are already the starting ones'); refreshLabel(); });
        $('new-map').addEventListener('click', async () => {
            if (MapFiles.busy || !await MapFiles.leave()) return; settleGesture(); beginStep();
            const max = L.seed[1]; let seed; do seed = 1 + Math.floor(Math.random() * max); while (seed === world.settings.seed);
            world.newMap(seed); MapView.upload(true); if (endStep()) history[history.length - 1].file = MapFiles.fresh(); syncPanels(); refreshLabel(); say('New map, seed ' + seed + '. Undo brings the old one back'); onNewMap();
        });
        addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !MapFiles.busy) { e.preventDefault(); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); undo(); } });
    }

    // Call after MapView.create. hooks: { onNewMap, onTool }
    function create(theWorld, hooks) { world = theWorld; onNewMap = hooks.onNewMap; onTool = hooks.onTool; buildPanels(); syncPanels(); setView(0); setTool('move'); MapFiles.create({ say, loaded: mapLoaded, settle: settleGesture }); }
    // Radius (km) of the ring drawn around the mouse
    const ringRadius = () => state.tool === 'river' ? waterHalfWidth() + 0.1 : state.tool === 'lake' ? waterHalfWidth() : state.tool === 'bend' || state.tool === 'remove' ? 0.25 : state.radius;

    return { state, create, beginStroke, moveStroke, endStroke, cancel, tick, undo, setTool, setView, setMouse, describe, ringRadius, say, get busy() { return !!stroke; }, get steps() { return history.length; } };
})();
