// mapMain.js - Starts Phaser, moves the view and passes the mouse to the editor.
const MapMain = (function () {
    'use strict';
    const { clamp } = MapCore, PX = MapView.PX, V = MapConfig.view, $ = id => document.getElementById(id);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const world = new MapCore.World();
    let scene = null, ring = null, drag = null, pinch = null;

    // ---- View ----
    const narrow = () => innerWidth <= 900;
    const pads = () => (narrow() ? [8, 8] : [180, 292]).map(v => v * dpr);           // room taken by the panels
    const center = cam => [cam.scrollX + cam.width / 2, cam.scrollY + cam.height / 2];
    // The centre of the view never leaves the map
    function lookAt(x, y) { scene.cameras.main.centerOn(clamp(x, 0, world.wKm * PX), clamp(y, 0, world.hKm * PX)); }
    function keepInside() { lookAt(...center(scene.cameras.main)); }
    function fit(slow) {
        const cam = scene.cameras.main, [padL, padR] = pads(), padT = (narrow() ? $('side').offsetHeight + 16 : 12) * dpr, padB = (narrow() ? $('tools').offsetHeight + 16 : 12) * dpr;
        const w = Math.max(120, cam.width - padL - padR), h = Math.max(120, cam.height - padT - padB), z = Math.min(w / (world.wKm * PX), h / (world.hKm * PX));
        const x = world.wKm * PX / 2 - (padL - padR) / 2 / z, y = world.hKm * PX / 2 - (padT - padB) / 2 / z;
        if (slow) { cam.pan(x, y, 350, 'Sine.easeInOut'); cam.zoomTo(z, 350, 'Sine.easeInOut'); } else { cam.setZoom(z); lookAt(x, y); }
    }
    function stopMoving() { const cam = scene.cameras.main; if (cam.panEffect.isRunning) cam.panEffect.reset(); if (cam.zoomEffect.isRunning) cam.zoomEffect.reset(); }
    function zoomAt(px, py, k) {                                                      // the point under the pointer stays where it is
        stopMoving(); const cam = scene.cameras.main, cx = px - cam.width / 2, cy = py - cam.height / 2, [x, y] = center(cam), old = cam.zoom, z = clamp(old * k, V.zoom[0] * dpr, V.zoom[1] * dpr);
        cam.setZoom(z); lookAt(x + cx / old - cx / z, y + cy / old - cy / z);
    }
    function resize() {                                                               // zoom and position stay
        const cam = scene.cameras.main, at = center(cam);
        game.scale.resize(Math.round(innerWidth * dpr), Math.round(innerHeight * dpr)); lookAt(...at);
    }

    // ---- Mouse ----
    const kmAt = p => { const cam = scene.cameras.main, [x, y] = center(cam); return [(x + (p.x - cam.width / 2) / cam.zoom) / PX, (y + (p.y - cam.height / 2) / cam.zoom) / PX]; };
    const cursor = () => { $('game').style.cursor = drag ? 'grabbing' : MapEditor.state.tool === 'move' ? 'grab' : 'crosshair'; };
    function label(p) {
        const e = p.event.changedTouches ? p.event.changedTouches[0] : p.event;
        if (drag || (p.event.target.tagName !== 'CANVAS' && !MapEditor.busy)) { MapEditor.setMouse(null); return; }
        const [x, y] = kmAt(p); MapEditor.setMouse({ x, y, left: e.clientX, top: e.clientY });
    }
    // Real seconds since the last call. Not Phaser's delta, which is smoothed: slow frames would raise the land too little
    let last = performance.now();
    function elapsed() { const now = performance.now(), seconds = (now - last) / 1000; last = now; return seconds; }
    function release() { const was = drag; drag = null; pinch = null; if (was) cursor(); if (MapEditor.busy) { MapEditor.tick(elapsed()); MapEditor.endStroke(); } }
    function listen() {
        const input = scene.input; input.mouse.disableContextMenu(); input.addPointer(1);
        input.on('pointerdown', p => {
            if (p.event.target.tagName !== 'CANVAS') return;
            if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();   // closes a field being edited
            const a = input.pointer1, b = input.pointer2;
            if (a.isDown && b.isDown) { if (MapEditor.busy) { MapEditor.endStroke(); MapEditor.undo(); } drag = null; pinch = Math.hypot(a.x - b.x, a.y - b.y); return; }
            if (MapEditor.busy) return;                                               // another button during a stroke: ignored
            if (MapEditor.state.tool === 'move' || p.rightButtonDown() || p.middleButtonDown()) { stopMoving(); drag = { x: p.x, y: p.y, at: center(scene.cameras.main) }; cursor(); MapEditor.setMouse(null); }
            else { MapEditor.beginStroke(...kmAt(p)); elapsed(); label(p); }      // the time of the stroke starts here
        });
        input.on('pointermove', p => {
            const a = input.pointer1, b = input.pointer2;
            if (pinch && a.isDown && b.isDown) { const d = Math.hypot(a.x - b.x, a.y - b.y); zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, d / pinch); pinch = d; return; }
            if (p.event.type === 'mousemove' && p.event.buttons === 0 && (drag || MapEditor.busy)) release();        // released where we could not hear it
            if (drag) { const z = scene.cameras.main.zoom; lookAt(drag.at[0] - (p.x - drag.x) / z, drag.at[1] - (p.y - drag.y) / z); return; }
            if (MapEditor.busy) MapEditor.moveStroke(...kmAt(p));
            label(p);
        });
        const up = p => {
            if (MapEditor.busy && p.event && p.event.type === 'mouseup' && p.event.button !== 0) return;
            release(); if (p.event && p.event.target && p.event.target.tagName) label(p);
        };
        input.on('pointerup', up); input.on('pointerupoutside', up);
        addEventListener('mouseup', e => { if (e.button === 0 || drag) release(); });    // also outside the window
        addEventListener('blur', release);
        addEventListener('keydown', e => { if (e.key === 'Escape') MapEditor.cancel(); });   // drops the river being moved
        input.on('wheel', (p, over, dx, dy) => { zoomAt(p.x, p.y, Math.pow(1.0014, -dy)); label(p); });
        $('game').addEventListener('mouseleave', () => { if (!MapEditor.busy) MapEditor.setMouse(null); });
        $('zoom-in').addEventListener('click', () => zoomAt(scene.cameras.main.width / 2, scene.cameras.main.height / 2, 1.4));
        $('zoom-out').addEventListener('click', () => zoomAt(scene.cameras.main.width / 2, scene.cameras.main.height / 2, 1 / 1.4));
        $('zoom-all').addEventListener('click', () => fit(true));
        addEventListener('resize', resize);
    }

    // ---- Phaser scene ----
    function create() {
        scene = this;
        if (this.renderer.type !== Phaser.WEBGL) { $('no-webgl').style.display = 'grid'; return; }
        MapEditor.restore(world);
        MapView.create(this, world);
        ring = this.add.graphics();
        MapEditor.create(world, { onNewMap: () => fit(true), onTool: cursor });
        fit(); listen(); $('wait').remove();
    }
    function update() {
        if (!ring) return;
        MapEditor.tick(elapsed());
        const cam = this.cameras.main; MapView.update(dpr);
        // scale bar
        const cssKm = PX * cam.zoom / dpr, nice = [0.5, 1, 2, 5, 10, 20].reduce((a, v) => v <= 120 / cssKm ? v : a, 0.5), wide = nice * cssKm;
        if (update.last !== wide) { update.last = wide; $('scale').querySelector('span').textContent = nice + ' km'; $('scale').querySelector('i').style.width = wide + 'px'; }
        // brush ring
        ring.clear(); const p = this.input.activePointer; if (MapEditor.state.tool === 'move' || drag || !p) return;
        const [x, y] = kmAt(p), r = MapEditor.ringRadius() * PX;
        ring.lineStyle(3 * dpr / cam.zoom, 0x1d2b26, .55); ring.strokeCircle(x * PX, y * PX, r); ring.lineStyle(1.5 * dpr / cam.zoom, 0xffffff, 1); ring.strokeCircle(x * PX, y * PX, r);
    }
    if (!narrow()) { $('box-settings').open = true; $('box-rules').open = innerHeight >= 860; }
    const game = new Phaser.Game({ type: Phaser.AUTO, parent: 'game', backgroundColor: '#24413c', banner: false, audio: { noAudio: true }, scale: { mode: Phaser.Scale.NONE, width: Math.round(innerWidth * dpr), height: Math.round(innerHeight * dpr), zoom: 1 / dpr }, scene: { create, update } });

    return { world, game, fit, zoomAt, kmAt, dpr, get scene() { return scene; } };
})();
