// 入口：读数据 → 校验 → 建世界。任何一步失败都停在错误页（约束层：不带病运行）。
// window.__boot 给自动测试读：{ ok, error?, stage, stats }。
import { loadAll, loadBook, BootError } from './core/config.js';
import { startBook, BOOK_KINDS } from './core/book.js';
import { Layout } from './core/layout.js';
import { createModes } from './core/modes.js';

const boot = (window.__boot = { ok: false, stage: 'load' });

function fail(e) {
  boot.ok = false; boot.error = String(e && e.message || e);
  const el = document.getElementById('boot-error');
  document.getElementById('book')?.remove();             // 开场书盖着的话先撤掉，错误页要露出来
  el.style.display = 'grid';
  el.textContent = (e instanceof BootError ? '启动检查未通过：\n' : '启动出错：\n') + boot.error;
  console.error(e);
}

try {
  const Q0 = new URLSearchParams(location.search);
  // 4f：湖景从起点出发时先翻开立体书（加载过程就是开书）。带 at=（从半路开始，测试 / 取证）或 nobook 不开；book 强制开
  let book = null;
  const HOME = document.documentElement.dataset.scene || 'smoke';   // 没带 scene= 时开哪个场景：发布页（tools/build_site.py）写的是 lake
  if ((Q0.get('scene') || HOME) === 'lake' && ((!Q0.has('at') && !Q0.has('nobook')) || Q0.has('book'))) {
    const B = await loadBook();
    const bad = [...B.BK.popups, ...B.BK.colophonPopups].map((q) => q.kind).filter((k) => !BOOK_KINDS.includes(k));
    if (bad.length) throw new BootError(`book.json 纸件 kind 不认识：${bad.join('、')}（可用：${BOOK_KINDS.join('、')}）`);
    book = startBook(B); window.__book = { get curl() { return book.curl; }, audit: () => book.audit(), phase: () => book.phase, night: () => book.night, printTone: (k) => book.printTone(k), litRect: (k) => book.litRect(k), folded: () => book.folded(), moonUp: () => book.moonUp(), get leaf() { return book.leaf; }, get zoomK() { return book.zoomK; }, G: book.G };   /* 测试用：版面检查（字不出框）、阶段、件印色（E082）、扉页角度（E081） */
    boot.bookMs = await book.painted;   // 性能预算（12-19 第 ⑦ 项）：导航开始 → 书动起来（第一帧画出书）。先等这两帧（约 33 ms）：书的 CSS 动画交给合成线程以后，读大表、编模块、建世界都不会让它停
  }
  boot.stage = 'data';
  const data = await loadAll();
  boot.stage = 'layout';
  const layout = new Layout(data.L);
  const modes = createModes(data.C, layout);
  boot.stage = 'scene';
  const Q = new URLSearchParams(location.search);
  const sceneName = Q.get('scene') || document.documentElement.dataset.scene || 'smoke';          // 关卡 0 只有冒烟测试场景；关卡 1 起加 testcard 等
  const mod = await import(`./scenes/${sceneName}.js`);
  if (book) await book.painted;                          // 书的 CSS 动画要先交给合成线程，再开始几秒的同步建世界（否则书停在第一帧）
  const stats = await mod.build({ ...data, layout, modes, book: Q.has('bookhold') ? null : book });   // bookhold：书一直停在加载循环（取证）
  boot.stats = { routeLength: Math.round(layout.length), scene: sceneName, ...stats };
  boot.readyMs = Math.round(performance.now());          // 性能预算：导航开始 → 场景可用（quality.json perf.loadToReadyMsMax）
  boot.stage = 'running'; boot.ok = true;
} catch (e) { fail(e); }
