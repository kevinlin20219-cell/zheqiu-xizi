import { loadAll, loadBook, BootError } from './core/config.js';
import { startBook, BOOK_KINDS } from './core/book.js';
import { Layout } from './core/layout.js';
import { createModes } from './core/modes.js';
const boot = window.__boot = {
    ok: false,
    stage: 'load'
};
function fail(e) {
    boot.ok = false;
    boot.error = String(e && e.message || e);
    const el = document.getElementById('boot-error');
    document.getElementById('book')?.remove();
    el.style.display = 'grid';
    el.textContent = (e instanceof BootError ? '启动检查未通过：\n' : '启动出错：\n') + boot.error;
    console.error(e);
}
try {
    const Q0 = new URLSearchParams(location.search);
    let book = null;
    const HOME = document.documentElement.dataset.scene || 'smoke';
    if ((Q0.get('scene') || HOME) === 'lake' && (!Q0.has('at') && !Q0.has('nobook') || Q0.has('book'))) {
        const B = await loadBook();
        const bad = [
            ...B.BK.popups,
            ...B.BK.colophonPopups
        ].map((q)=>q.kind).filter((k)=>!BOOK_KINDS.includes(k));
        if (bad.length) throw new BootError(`book.json 纸件 kind 不认识：${bad.join('、')}（可用：${BOOK_KINDS.join('、')}）`);
        book = startBook(B);
        window.__book = {
            get curl () {
                return book.curl;
            },
            audit: ()=>book.audit(),
            phase: ()=>book.phase,
            night: ()=>book.night,
            printTone: (k)=>book.printTone(k),
            litRect: (k)=>book.litRect(k),
            folded: ()=>book.folded(),
            moonUp: ()=>book.moonUp(),
            get leaf () {
                return book.leaf;
            },
            get zoomK () {
                return book.zoomK;
            },
            G: book.G
        };
        boot.bookMs = await book.painted;
    }
    boot.stage = 'data';
    const data = await loadAll();
    boot.stage = 'layout';
    const layout = new Layout(data.L);
    const modes = createModes(data.C, layout);
    boot.stage = 'scene';
    const Q = new URLSearchParams(location.search);
    const sceneName = Q.get('scene') || document.documentElement.dataset.scene || 'smoke';
    const mod = await import(`./scenes/${sceneName}.js`);
    if (book) await book.painted;
    const stats = await mod.build({
        ...data,
        layout,
        modes,
        book: Q.has('bookhold') ? null : book
    });
    boot.stats = {
        routeLength: Math.round(layout.length),
        scene: sceneName,
        ...stats
    };
    boot.readyMs = Math.round(performance.now());
    boot.stage = 'running';
    boot.ok = true;
} catch (e) {
    fail(e);
}
