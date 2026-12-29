// mapFiles.js - The map as a file: Save, Save as, Open, and the copy that Chrome keeps by itself.
// Each map is a .json file in a folder chosen once (Maps, in the project). The copy in Chrome always holds the last state,
// also what is not in the file yet. Rule: nothing is ever lost in silence, and if something fails the map in use stays.
const MapFiles = (function () {
    'use strict';
    const COPY = 'dinastia.map.v3', FIRST_COPY = 'dinastia.map.v2';   // the first one belongs to the batches before files: read, never written or deleted
    const FORMAT = 'dinastia-map', ENDING = '.json', DATABASE = 'dinastia.map', $ = id => document.getElementById(id);

    let world, say = () => {}, loaded = () => {}, settle = () => {};
    // The file the map comes from. name: null if it was never saved. code: the save it started from, a new one at each save.
    // content: what was in that save, as a short code (null: nothing to compare with)
    let file = { name: null, code: null, content: null };
    let folder = null, checked = true, dirty = false, working = false, asking = false;

    // ---- Content ----
    const contentOf = map => MapCore.hash(JSON.stringify(Object.assign({}, map, { nextId: 0 })));
    function measure() { const map = world.pack(); dirty = contentOf(map) !== file.content; return map; }
    const title = () => file.name || 'Untitled map', quoted = name => '“' + name + '”';
    // Text of a file. The first part is enough for the list: it is read without the map
    function textOf(name, map) {
        const body = JSON.stringify(map), code = crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random();
        const head = { format: FORMAT, version: map.version, name, saved: new Date().toISOString(), code, check: MapCore.hash(body) };
        return { code, text: JSON.stringify(head).slice(0, -1) + ',"map":' + body + '}' };
    }
    function headOf(text) { const end = text.indexOf(',"map":'); if (end < 0) return null; try { const h = JSON.parse(text.slice(0, end) + '}'); return h.format === FORMAT && h.code ? h : null; } catch (e) { return null; } }
    // Returns { head, map } or { problem }
    function readText(name, text) {
        const damaged = { problem: quoted(name) + ' is damaged and cannot be opened. The map you were using is still here' };
        const head = headOf(text); if (!head) return damaged;
        if (head.version > MapCore.VERSION) return { problem: quoted(name) + ' was saved by a newer version of this tool. Update the project, then open it again' };
        try { const map = JSON.parse(text).map; return MapCore.hash(JSON.stringify(map)) === head.check ? { head, map } : damaged; } catch (e) { return damaged; }
    }

    // ---- The copy in Chrome ----
    let waiting = 0;
    function keep() {
        clearTimeout(waiting); waiting = 0; const map = measure(); show();
        try { localStorage.setItem(COPY, JSON.stringify({ file, map })); } catch (e) { console.warn('Copy not kept', e); say('Chrome could not keep a copy of the map: press Save'); }
    }
    // Call after every change
    function changed() { dirty = true; show(); clearTimeout(waiting); waiting = setTimeout(keep, 700); }
    addEventListener('pagehide', () => { if (waiting) keep(); });
    // The map as it was when the page was closed. Call before drawing
    function restore(theWorld) {
        world = theWorld;
        const read = key => { const text = localStorage.getItem(key); if (!text) return null; try { return JSON.parse(text); } catch (e) { return {}; } };
        const copy = read(COPY); if (copy && world.unpack(copy.map)) { file = Object.assign(file, copy.file); checked = !file.name; measure(); return; }
        if (copy) { console.warn('The copy in Chrome is not readable'); try { localStorage.setItem(COPY + '.unread', localStorage.getItem(COPY)); } catch (e) { console.warn('It could not be put aside', e); } }
        const first = read(FIRST_COPY); if (first && world.unpack(first)) { dirty = true; return; }
        file.content = contentOf(world.pack());
    }

    // ---- The folder. Chrome remembers it, but may ask for the permission again ----
    function database(mode, act) {
        return new Promise((done, fail) => {
            const open = indexedDB.open(DATABASE, 1); open.onupgradeneeded = () => open.result.createObjectStore('handles'); open.onerror = () => fail(open.error);
            open.onsuccess = () => { const db = open.result, t = db.transaction('handles', mode), r = act(t.objectStore('handles')); t.oncomplete = () => { db.close(); done(r.result); }; t.onerror = t.onabort = () => { db.close(); fail(t.error); }; };
        });
    }
    const remembered = () => database('readonly', s => s.get('folder')).catch(e => { console.warn('Folder not remembered', e); return null; });
    const has = (dir, name) => dir.getFileHandle(name).then(() => true, () => false);
    async function pick() {
        if (!window.showDirectoryPicker) { say('This browser cannot write files: open the page in Chrome. Your map stays in the browser'); return false; }
        let dir; try { dir = await window.showDirectoryPicker({ id: 'dinastia-maps', mode: 'readwrite' }); }
        catch (e) { if (e.name !== 'AbortError') console.warn('Folder not opened', e); say(e.name === 'AbortError' ? 'No folder chosen: nothing was saved or opened' : 'Chrome could not open that folder. Choose another one'); return false; }
        try { if (await has(dir, 'index.html') && await has(dir, 'CLAUDE.md')) dir = await dir.getDirectoryHandle('Maps', { create: true }); }     // the project: its Maps folder
        catch (e) { console.warn('Maps folder not ready', e); say('The Maps folder could not be opened. Choose it directly'); return false; }
        folder = dir; await database('readwrite', s => s.put(dir, 'folder')).catch(e => console.warn('Folder not remembered', e)); return true;
    }
    // Folder ready to be used? Only after a click: it may open Chrome's own questions
    async function ready() {
        if (!folder) folder = await remembered(); if (!folder) return pick();
        const right = { mode: 'readwrite' }; let state = 'denied';
        try { state = await folder.queryPermission(right); if (state !== 'granted') state = await folder.requestPermission(right); } catch (e) { console.warn('Permission not asked', e); }
        if (state === 'granted') return true;
        say('Without the permission for the folder the map cannot be saved or opened. It stays in Chrome: press the button again to retry'); return false;
    }
    const missing = e => e && e.name === 'NotFoundError';
    // null: there is no such file
    async function read(name) { try { return await (await folder.getFileHandle(name + ENDING)).getFile(); } catch (e) { if (missing(e)) return null; throw e; } }
    async function headIn(name) { const f = await read(name); return f && { head: headOf(await f.slice(0, 4096).text()), f }; }
    async function list() {
        const maps = []; for await (const [name, handle] of folder.entries()) if (handle.kind === 'file' && name.toLowerCase().endsWith(ENDING)) maps.push({ name: name.slice(0, -ENDING.length), handle });
        await Promise.all(maps.map(async m => { const f = await m.handle.getFile(); m.head = headOf(await f.slice(0, 4096).text()); m.date = new Date((m.head && m.head.saved) || f.lastModified); }));
        return maps.sort((a, b) => b.date - a.date);
    }
    // Something went wrong with the folder or a file
    function failed(what, e) {
        console.warn(what, e); const gone = missing(e); if (gone) folder = null;                  // moved or deleted: the next time it is chosen again
        if (gone) database('readwrite', s => s.delete('folder')).catch(() => {});
        say(what + (gone ? ': the folder is no longer there. Press the button again and choose it' : e.name === 'NotAllowedError' ? ': Chrome has no permission for the folder. Press the button again and allow it' : ': check that the file is not in use and that the disk has room, then retry'));
    }

    // ---- Questions. They answer with the text of the button, or null if the question is dropped ----
    function ask(text, buttons, body) {
        const box = $('ask'); $('ask-text').textContent = text; $('ask-body').replaceChildren(...(body ? [body] : []));
        return new Promise(done => {
            const close = answer => { if (!asking) return; asking = false; box.oncancel = box.onsubmit = null; box.close(); done(answer); };
            $('ask-buttons').replaceChildren(...buttons.map((b, i) => { const e = document.createElement('button'); e.type = i ? 'button' : 'submit'; e.textContent = b; e.className = 'action' + (i ? ' quiet' : ''); if (i) e.onclick = () => close(b === 'Cancel' ? null : b); return e; }));
            box.oncancel = e => { e.preventDefault(); close(null); }; box.onsubmit = e => { e.preventDefault(); close(buttons[0] === 'Cancel' ? null : buttons[0]); };
            ask.close = close; asking = true; box.showModal(); const first = $('ask-body').querySelector('input') || $('ask-buttons').firstChild; first.focus(); if (first.select) first.select();
        });
    }
    const wrongName = name => (!name ? 'Write a name' : /[\\/:*?"<>|\u0000-\u001f]/.test(name) ? 'A name cannot contain \\ / : * ? " < > |' : /[. ]$|^\./.test(name) ? 'A name cannot start or end with a dot' : /^(con|prn|aux|nul|com\d|lpt\d)$/i.test(name.split('.')[0]) ? 'Windows does not allow this name' : name.length > 80 ? 'This name is too long' : '');
    async function askName() {
        const body = document.createElement('label'), input = document.createElement('input'), hint = document.createElement('small'); body.append('Name', input, hint); input.type = 'text'; input.value = file.name || ''; input.maxLength = 90;
        for (;;) {
            if (await ask('Save the map as', ['Save', 'Cancel'], body) !== 'Save') return null;
            const name = input.value.trim(), wrong = wrongName(name); if (!wrong) return name; hint.textContent = wrong;
        }
    }

    // ---- Save ----
    async function write(name) {
        settle(); const map = world.pack(), { code, text } = textOf(name, map), content = contentOf(map);
        const out = await (await folder.getFileHandle(name + ENDING, { create: true })).createWritable();
        try { await out.write(text); await out.close(); } catch (e) { await out.abort().catch(() => {}); throw e; }   // the old file stays until the new one is complete
        file = { name, code, content }; checked = true; keep(); say('Saved: ' + name); return true;
    }
    async function save() {
        if (!file.name) return saveAs(); if (!await ready()) return false;
        const now = await headIn(file.name);
        if (now && (!now.head || now.head.code !== file.code)) {
            const answer = await ask(quoted(file.name) + ' has changed since you opened it. Replace it with your map?', ['Cancel', 'Replace', 'Load the file']);
            if (answer === 'Load the file') { await load(file.name); return false; } if (answer !== 'Replace') return false;
        }
        return write(file.name);
    }
    async function saveAs() {
        if (!await ready()) return false;
        for (;;) {
            const name = await askName(); if (!name) return false;
            const same = (await list()).find(m => m.name.toLowerCase() === name.toLowerCase()); if (!same) return write(name);
            if (await ask('There is already a map called ' + quoted(same.name) + '. Replace it?', ['Cancel', 'Replace']) === 'Replace') return write(same.name);
        }
    }

    // ---- Open ----
    // May the map in use go away? Asks if it has changes that are not in a file
    async function leave() {
        settle(); measure(); show(); if (!dirty) return true;
        const answer = await ask(quoted(title()) + ' has unsaved changes', ['Save', 'Don’t save', 'Cancel']);
        return answer === 'Save' ? save() : answer === 'Don’t save';
    }
    function take(name, head, map) {
        settle(); if (!world.unpack(map)) { say(quoted(name) + ' is damaged and cannot be opened. The map you were using is still here'); return false; }
        file = { name, code: head.code, content: contentOf(world.pack()) }; checked = true; loaded(); keep(); return true;
    }
    async function load(name) {
        const f = await read(name); if (!f) { say(quoted(name) + ' is no longer in the folder'); return false; }
        const got = readText(name, await f.text()); if (got.problem) { say(got.problem); return false; }
        if (!take(name, got.head, got.map)) return false; say('Opened: ' + name); return true;
    }
    async function open() {
        if (!await ready()) return; const maps = await list();
        if (!maps.length) { say('There are no maps in this folder yet'); return; }
        const body = document.createElement('div'); body.className = 'maps';
        body.append(...maps.map(m => {
            const b = document.createElement('button'), name = document.createElement('b'), date = document.createElement('small'); b.type = 'button'; name.textContent = m.name + (m.name === file.name ? ' (in use)' : '');
            date.textContent = m.head ? m.date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'Cannot be read'; b.append(name, date); b.onclick = () => ask.close(m); return b;
        }));
        const chosen = await ask('Open a map', ['Cancel'], body); if (!chosen) return;
        const f = await read(chosen.name), got = f ? readText(chosen.name, await f.text()) : { problem: quoted(chosen.name) + ' is no longer in the folder' }; if (got.problem) { say(got.problem); return; }
        if (!await leave()) return;
        await load(chosen.name);                                                                   // read again: the question may have saved this same file
    }

    // ---- Is the file still the one the map comes from? ----
    async function check(asked) {
        const name = file.name, now = await headIn(name); if (file.name !== name) return; settle(); measure();
        if (!now) { file = { name, code: null, content: null }; checked = true; keep(); say(quoted(name) + ' is no longer in the folder. Your map is still here: Save writes it again'); return; }
        if (now.head && now.head.code === file.code) { checked = true; show(); if (asked) say('Folder connected: the file has not changed'); return; }
        const got = readText(name, await now.f.text());
        if (got.problem) { file = { name, code: file.code, content: null }; checked = true; keep(); say(got.problem); return; }
        settle(); measure();
        if (dirty && await ask(quoted(name) + ' has changed, and you have changes that are not in the file. Which ones do you want?', ['Keep mine', 'Load the file']) !== 'Load the file') { file = { name, code: got.head.code, content: null }; checked = true; keep(); say('Your map stays. The file changes only when you press Save'); return; }
        if (take(name, got.head, got.map)) say('The file had changed: opened the new version of ' + quoted(name));
    }
    async function reconnect() { if (await ready()) await check(true); }

    // ---- Box ----
    function show() {
        if (!$('file-name')) return; const free = !file.name && !dirty, text = !checked ? 'File not checked' : dirty ? 'Unsaved changes' : free ? 'Not saved yet' : 'Saved';
        $('file-name').textContent = title(); $('file-name').title = title(); $('file-state').textContent = text; $('file-state').className = !checked ? 'unchecked' : dirty ? 'unsaved' : ''; $('file-reconnect').hidden = checked;
        document.title = (dirty ? '• ' : '') + title() + ' - Dinastia';
    }
    // One thing at a time: a second click while the first is working does nothing
    async function run(what, act) { if (working || asking) return; working = true; try { return await act(); } catch (e) { failed(what, e); } finally { working = false; show(); } }
    // hooks: say(text), loaded() after another map has taken the place of this one, settle() ends the gesture in progress
    async function create(hooks) {
        ({ say, loaded, settle } = hooks);
        $('file-save').addEventListener('click', () => run('Not saved', save)); $('file-save-as').addEventListener('click', () => run('Not saved', saveAs));
        $('file-open').addEventListener('click', () => run('Not opened', open)); $('file-reconnect').addEventListener('click', () => run('File not checked', reconnect));
        addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 's') { e.preventDefault(); if (e.repeat) return; if (document.activeElement && !asking) document.activeElement.blur(); if (e.shiftKey) run('Not saved', saveAs); else run('Not saved', save); } });
        show(); if (!file.name) return;
        folder = await remembered(); let state = 'prompt'; try { if (folder) state = await folder.queryPermission({ mode: 'readwrite' }); } catch (e) { console.warn('Permission not known', e); }
        if (state === 'granted') run('File not checked', () => check(false));
    }
    // A map that comes from no file. Returns the file of the one before, for Undo
    function fresh() { const old = file; file = { name: null, code: null, content: contentOf(world.pack()) }; checked = true; keep(); return old; }
    function back(old) { file = old; }

    return { restore, create, changed, fresh, back, leave: () => run('Not saved', leave), readText, textOf, get busy() { return asking || working; }, get file() { return Object.assign({ dirty, checked }, file); }, use(dir) { folder = dir; } };
})();
