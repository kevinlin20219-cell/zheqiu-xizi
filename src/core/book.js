import { makeCurl } from './book-curl.js';
import { SHAPES } from './leaf-shapes.js';
// 4f 开场与结尾（需求 4.7-4）：立体书翻开、西湖立起（兼作加载过程）；回到起点时的收尾时刻。参数全在 src/config/book.json。
// 加载阶段：DOM + CSS 3D。动画只动 transform / opacity，走合成线程——主线程忙着建世界（几秒的同步工作）也照样在动。
//   浅暖卡纸上一本线装书（竖开本，右订）：封面绕书脊翻到右边（洒金书名页），左页印着从 layout.json 生成的小西湖（tools/build_book_lake.py 写 lakeMap），
//   纸件挂在真实地标位置上，由湖心往外依次立起一次（不折回），站着时柳、枫轻摆，船漂。
//   纸件用世界同一套印法：分层剪纸、三档明暗、纹饰、纤维、受光侧亮边、深褐切边线、厚度边、琥珀色投影 + 接地暗线。
// 加载完（attach）：改由模拟时钟逐帧驱动（测试用 step() 推进时一样可复现）：
//   纸件折平 → 扉页翻开、书放平到 tiltTurn → 左页（第三页）中间的图版每帧印着此刻的世界（WebGL 画面画进图版）→ 推近到图版和画面逐像素重合 → 撤掉书；
//   扉页翻到 revealAt 时回调 onReveal（场景从小人身边一圈圈立起纸件）。
// 收尾（close）：倒放——画面缩回图版、书斜回桌上、整本书入夜（正片叠底 + 月亮辉光），扉页翻回盖住；盖住时回调 onCovered（场景放平世界、小人回到起点、光回到午后），
//   尾页（竖排）站至少 hold 秒、等玩家翻页（wait：最多 waitMax 秒），再翻开、推近，回到画面。
// 图版宽高比 = 屏幕宽高比：推近到 scale = 屏宽 / 图版宽、倾角 0 时，图版正好盖满画面且和底下的真实画面逐像素对齐（换手没有跳变）。

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const easeIO = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; };
const rngOf = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const hex = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const rgba = (c, a) => { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; };
const mixc = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const shade = (c, k) => (k >= 0 ? mixc(c, '#ffffff', k) : mixc(c, '#000000', -k));

export const BOOK_KINDS = ['hills', 'pagodaSlim', 'pagoda', 'pavilion', 'maple', 'bridge', 'willow', 'santan', 'boat', 'moon', 'willow2', 'ginkgo', 'boat2', 'hall', 'house', 'tearoom', 'maple2', 'ginkgo2', 'camphor', 'tallow', 'bamboo', 'chrys', 'chrys2'];

// 中文数字（尾页竖排用，F-17）：0–9999 的整数（十几读"十X"），一位小数读"点X"
const ZH = '零一二三四五六七八九';   // 数量写「零」不写「〇」（N-13：〇点一公里应为零点一公里）
export function zhNum(n) {
  n = Math.max(0, Math.round(n)); if (n < 10) return ZH[n];
  const u = ['', '十', '百', '千'], d = String(n).split('').map(Number), L = d.length; let s = '', zero = false;
  d.forEach((v, i) => { const p = L - 1 - i; if (v === 0) { zero = true; return; } if (zero && s) s += '零'; zero = false; s += (v === 1 && p === 1 && i === 0 ? '' : ZH[v]) + u[p]; });
  return s;
}
export const zhDec = (x) => { const [a, b] = Math.max(0, x).toFixed(1).split('.'); return b === '0' ? zhQ(+a) : zhNum(+a) + '点' + ZH[+b]; };
// 量词前的 2 读「两」（两秒、两小时、两公里；N-13）；十二、二十二等不变
export const zhQ = (n) => (Math.round(n) === 2 ? '两' : zhNum(n));

export function startBook({ BK, PAL, FONT, PS = null }) {   // PS：真纸件渲染成的拼图（config.loadBook 读，tools/bake_book.py 生成）；没有就退回这里的矢量画法
  const col = (k) => (k && k[0] === '#' ? k : PAL[k] || k), C = Object.fromEntries(Object.entries(BK.colors).map(([k, v]) => [k, col(v)]));
  const DPR = Math.min(2, devicePixelRatio || 1), T0 = performance.now(), P = BK.page;
  const G = { vw: innerWidth, vh: innerHeight }; G.pw = G.vw * P.w; G.ph = G.pw * P.aspect;
  G.bw = G.pw * (1 - 2 * P.plateMargin); G.bh = G.bw * G.vh / G.vw; G.bx = (G.pw - G.bw) / 2; G.by = (G.ph - G.bh) / 2;   // 图版：屏幕比例，页中居中
  const el = (tag, css = '', parent = null) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (parent) parent.appendChild(e); return e; };
  const PCOL = Object.fromEntries(['evergreen', 'ochre', 'qingshi', 'cinnabar', 'tile', 'gamboge', 'whiteWall', 'persimmon', 'willow', 'cream', 'lampLight', 'stone'].map((k) => [k, PAL[k]]));

  // ---- 纸：纤维层（技能 paper-ui 第 3 节的纤维 + 斑点；不加大斑块——小平铺里斑块成了一片片灰云）
  const PP = BK.paper, fibreTile = (() => { const n = PP.tile, cv = el('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d'), r = rngOf(PP.seed + 7), u = n / 100;
    for (let i = 0; i < PP.fibres; i++) { const x = r() * n, y = r() * n, l = (0.5 + r() * 1.7) * u, a = r() * 6.28, b = (r() - 0.5) * 0.6, light = r() < 0.55;
      g.strokeStyle = light ? `rgba(253,249,240,${0.2 + r() * 0.3})` : `rgba(176,146,100,${0.1 + r() * 0.16})`; g.lineWidth = (0.05 + r() * 0.09) * u * 2;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + b) * l / 2, y + Math.sin(a + b) * l / 2, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    for (let i = 0; i < PP.fibres / 3; i++) { g.fillStyle = `rgba(120,88,56,${0.05 + r() * 0.12})`; g.fillRect(r() * n, r() * n, 0.2 * u, 0.2 * u); }
    return cv; })(), fibreURL = fibreTile.toDataURL(), nightFibreURL = (() => { const c = el('canvas'), n = fibreTile.width; c.width = c.height = n; const g = c.getContext('2d'); g.globalAlpha = BK.ending.fibreA; g.drawImage(fibreTile, 0, 0); g.globalAlpha *= 0.6; g.translate(n / 2, n / 2); g.rotate(Math.PI / 2); g.scale(-1, 1); g.drawImage(fibreTile, -n / 2, -n / 2); return c.toDataURL(); })();   /* E404（乙：夜里满页等长的浅色短划，像划痕）：夜里纤维压淡，两层不同方向叠着，不再一律等长 */
  const paperBG = (c) => `background:url(${fibreURL}) 0 0/${PP.tile / 2}px, ${c};`;

  // ---- 剪纸印法（设备像素里画，线宽不随件的宽高比拉伸）：一层 = 平涂 + 上亮下暗 + 纹饰 + 纤维 + 受光侧（左上）亮边 + 深褐切边线
  const RIM = P.rim * DPR, CUTW = 1.0 * DPR;   // 受光亮唇宽（book.json page.rim；F-01 第 2 轮：1.1 在书里这么小的件上看不出）
  function cut(g, W, H, up, base, pat = null, o = {}) {
    const p = new Path2D(); p.addPath(up, new DOMMatrix([W, 0, 0, H, 0, 0]));
    const LS = P.layerShadow; if (LS.alpha > 0) { g.save(); g.globalCompositeOperation = 'source-atop'; g.shadowColor = rgba(C.keyShadow, LS.alpha); g.shadowBlur = LS.blur * DPR; g.shadowOffsetX = LS.dx * DPR; g.shadowOffsetY = LS.dy * DPR; g.fillStyle = base; g.fill(p); g.restore(); }   /* 出口第 6 轮（两位评审三轮都说书里立件像矢量贴纸）：每层纸往下面一层投一道软影（只落在已经画了的层上，不出件的轮廓），切边墨线压淡——层次靠影子读，不靠描边 */
    g.save(); g.clip(p);
    g.fillStyle = base; g.fillRect(0, 0, W, H);
    const gr = g.createLinearGradient(0, (o.y0 ?? 0) * H, 0, (o.y1 ?? 1) * H);
    gr.addColorStop(0, 'rgba(255,247,228,0.2)'); gr.addColorStop(0.42, 'rgba(255,247,228,0)'); gr.addColorStop(1, 'rgba(46,24,10,0.24)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (pat) pat(g, W, H);
    const fp = g.createPattern(fibreTile, 'repeat'); fp.setTransform(new DOMMatrix().scale(P.fibreScale * DPR)); g.globalAlpha = 1; g.fillStyle = fp; g.fillRect(0, 0, W, H); g.fillRect(0, 0, W, H);
    g.translate(RIM / 2, RIM / 2); g.strokeStyle = 'rgba(255,246,226,0.88)'; g.lineWidth = RIM; g.stroke(p);   /* 轮廓往右下挪半个亮唇宽再描：只在左上边留在形状里 = 受光侧亮边，宽 = RIM（原来挪 RIM、描 2×RIM，实宽是配置的两倍，小件被吃白：三潭白罐子、柳成白梳子，E082） */
    g.restore();
    g.strokeStyle = rgba(C.cut, P.cutAlpha); g.lineWidth = CUTW; g.stroke(p);
  }
  const poly = (pts, close = true) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); if (close) p.closePath(); return p; };
  const oval = (p, cx, cy, rx, ry) => { p.moveTo(cx + rx, cy); p.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); return p; };
  const dabs = (g, W, H, n, seed, cols, sz, box = [0, 0, 1, 1]) => { const r = rngOf(seed); for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; const x = (box[0] + r() * (box[2] - box[0])) * W, y = (box[1] + r() * (box[3] - box[1])) * H, s = sz * (0.6 + r() * 0.8) * Math.min(W, H);
    g.beginPath(); g.ellipse(x, y, s, s * 0.7, r() * 3, 0, 6.3); g.fill(); } };
  const hlines = (g, W, H, ys, c, w, x0 = 0, x1 = 1) => { g.strokeStyle = c; g.lineWidth = w * DPR; for (const y of ys) { g.beginPath(); g.moveTo(x0 * W, y * H); g.lineTo(x1 * W, y * H); g.stroke(); } };

  // 纸件：单位方形里描轮廓（底边 y = 1 是铰链），cut() 按件的像素尺寸印
  const DRAW = {
    hills(g, W, H, c) {   // 宝石山一线：由远到近三层圆顶山（两头收低贴页），远的掺纸色多（空气透视）；近两层秋树点（常绿 + 几点柿橙）
      const layer = (pk, base, pat) => { const p = new Path2D(); p.moveTo(0, 1); p.lineTo(0, 0.92); let px = 0, py = 0.92;
        for (const [x, y] of [...pk, [1, 0.92]]) { p.bezierCurveTo(px + (x - px) * 0.45, py, x - (x - px) * 0.45, y, x, y); px = x; py = y; } p.lineTo(1, 1); p.closePath(); cut(g, W, H, p, base, pat); };
      layer([[0.1, 0.55], [0.22, 0.22], [0.34, 0.42], [0.5, 0.05], [0.64, 0.34], [0.78, 0.14], [0.9, 0.5]], mixc(c.evergreen, C.page, 0.62));
      layer([[0.07, 0.62], [0.2, 0.4], [0.35, 0.56], [0.47, 0.34], [0.6, 0.56], [0.72, 0.38], [0.87, 0.62]], mixc(mixc(c.evergreen, c.ochre, 0.3), C.page, 0.35), (g2) => dabs(g2, W, H, 50, 3, [rgba(shade(c.evergreen, -0.2), 0.4), rgba(c.persimmon, 0.35)], 0.04, [0, 0.35, 1, 1]));
      layer([[0.12, 0.76], [0.27, 0.6], [0.43, 0.72], [0.58, 0.58], [0.74, 0.74], [0.88, 0.66]], mixc(c.evergreen, c.ochre, 0.35), (g2) => dabs(g2, W, H, 80, 5, [rgba(shade(c.evergreen, -0.3), 0.5), rgba(shade(c.evergreen, 0.15), 0.45), rgba(c.persimmon, 0.55)], 0.05, [0, 0.58, 1, 1]));
      const bank = new Path2D(); bank.moveTo(0, 1); for (let k = 0; k <= 24; k++) { const x = k / 24; bank.lineTo(x, 0.9 - 0.035 * Math.sin(x * 17.3) - 0.025 * Math.sin(x * 41 + 1.3)); } bank.lineTo(1, 1); bank.closePath();
      cut(g, W, H, bank, mixc(mixc(c.evergreen, c.ochre, 0.5), C.page, 0.15), (g2) => dabs(g2, W, H, 60, 23, [rgba(shade(c.evergreen, -0.35), 0.55), rgba(c.persimmon, 0.5), rgba(shade(c.ochre, 0.2), 0.5)], 0.03, [0, 0.84, 1, 1]), { y0: 0.82, y1: 1 });   /* 北岸前景岸卡：顶边起伏，压住三层山的直底边（N-14） */
    },
    pagodaSlim(g, W, H, c) {   // 保俶塔：细高实心砖塔，七级小檐，塔刹
      const hw = (y) => 0.11 - (0.92 - y) * 0.07, pts = [[0.3, 1], [0.3, 0.92], [0.5 - hw(0.92), 0.92]];
      for (let k = 0; k < 7; k++) { const yt = 0.92 - (k + 1) * 0.1, x = 0.5 - hw(yt); pts.push([x, yt + 0.018], [x - 0.03, yt + 0.022], [x - 0.036, yt + 0.002], [x, yt - 0.004]); }
      pts.push([0.47, 0.2], [0.48, 0.1], [0.5, 0.04]);   /* 塔刹缩短加粗（N-06：原来 3 px 细线、戳出页顶） */ const p = poly([...pts, ...pts.slice(0, -1).map(([x, y]) => [1 - x, y]).reverse()]);
      cut(g, W, H, p, shade(c.qingshi, 0.18), (g2) => { hlines(g2, W, H, Array.from({ length: 7 }, (_, k) => 0.92 - (k + 1) * 0.1 + 0.012), rgba(shade(c.qingshi, -0.5), 0.6), 1.1, 0.25, 0.75); g2.fillStyle = rgba(c.gamboge, 0.9); g2.fillRect(0.475 * W, 0.06 * H, 0.05 * W, 0.14 * H); });
    },
    pagoda(g, W, H, c) {   // 雷峰塔：石台基 + 五级赭红塔身（拱门）+ 五重深瓦檐（翘角、瓦楞）+ 攒尖顶 + 金刹
      const body = mixc(c.cinnabar, c.ochre, 0.45), roof = c.tile;
      cut(g, W, H, poly([[0.12, 1], [0.12, 0.93], [0.88, 0.93], [0.88, 1]]), shade(c.qingshi, 0.2), (g2) => hlines(g2, W, H, [0.965], rgba(shade(c.qingshi, -0.4), 0.5), 1));
      for (let i = 0; i < 5; i++) { const y1 = 0.93 - i * 0.165, bw = 0.5 - i * 0.055, h = 0.1, x0 = 0.5 - bw / 2, ey = y1 - h;
        cut(g, W, H, poly([[x0, y1], [x0, ey], [x0 + bw, ey], [x0 + bw, y1]]), body, (g2) => { g2.fillStyle = rgba(C.cut, 0.75); for (const fx of [0.3, 0.7]) { const x = (x0 + bw * fx) * W, yy = (y1 - 0.015) * H, w = bw * 0.12 * W, hh = h * 0.62 * H; g2.beginPath(); g2.moveTo(x - w / 2, yy); g2.lineTo(x - w / 2, yy - hh * 0.6); g2.quadraticCurveTo(x, yy - hh * 1.05, x + w / 2, yy - hh * 0.6); g2.lineTo(x + w / 2, yy); g2.fill(); } });
        const ew = bw + 0.3 - i * 0.03, xl = 0.5 - ew / 2, xr = 0.5 + ew / 2, e = new Path2D();
        e.moveTo(xl, ey - 0.035); e.quadraticCurveTo(0.5 - ew * 0.38, ey - 0.012, 0.5 - bw * 0.45, ey - 0.07); e.lineTo(0.5 + bw * 0.45, ey - 0.07); e.quadraticCurveTo(0.5 + ew * 0.38, ey - 0.012, xr, ey - 0.035);
        e.quadraticCurveTo(0.5 + ew * 0.4, ey + 0.012, 0.5 + bw / 2, ey + 0.012); e.lineTo(0.5 - bw / 2, ey + 0.012); e.quadraticCurveTo(0.5 - ew * 0.4, ey + 0.012, xl, ey - 0.035); e.closePath();
        cut(g, W, H, e, roof, (g2) => { g2.strokeStyle = rgba(shade(roof, 0.35), 0.55); g2.lineWidth = 0.8 * DPR; for (let k = -7; k <= 7; k++) { const x = (0.5 + k * ew / 15) * W; g2.beginPath(); g2.moveTo(x, (ey - 0.07) * H); g2.lineTo(x + k * 0.5 * DPR, (ey + 0.012) * H); g2.stroke(); } }); }
      cut(g, W, H, poly([[0.37, 0.105], [0.5, 0.05], [0.63, 0.105]]), roof);
      const f = new Path2D(); f.addPath(poly([[0.488, 0.08], [0.488, 0.0], [0.512, 0.0], [0.512, 0.08]])); oval(f, 0.5, 0.035, 0.022, 0.014); cut(g, W, H, f, c.gamboge);
    },
    pavilion(g, W, H, c, o) {   // 平湖秋月 / 湖心亭：石台（砖缝）+ 朱柱 + 栏杆 + 歇山深瓦顶（翘角、瓦楞）+ 宝顶；lit：柱间亮窗（夜里）
      if (o.lit) { g.fillStyle = rgba(c.lampLight, 0.95); g.fillRect(0.2 * W, 0.5 * H, 0.6 * W, 0.34 * H); }
      cut(g, W, H, poly([[0.08, 1], [0.08, 0.86], [0.92, 0.86], [0.92, 1]]), shade(c.qingshi, 0.25), (g2) => hlines(g2, W, H, [0.93], rgba(shade(c.qingshi, -0.4), 0.5), 0.8));
      const cols = new Path2D(); for (const x of [0.18, 0.38, 0.62, 0.82]) cols.addPath(poly([[x - 0.03, 0.86], [x - 0.03, 0.45], [x + 0.03, 0.45], [x + 0.03, 0.86]]));
      cols.addPath(poly([[0.15, 0.78], [0.85, 0.78], [0.85, 0.8], [0.15, 0.8]])); cut(g, W, H, cols, c.cinnabar);
      const r = new Path2D(); r.moveTo(-0.02, 0.4); r.quadraticCurveTo(0.12, 0.44, 0.22, 0.27); r.lineTo(0.32, 0.12); r.lineTo(0.68, 0.12); r.lineTo(0.78, 0.27); r.quadraticCurveTo(0.88, 0.44, 1.02, 0.4); r.lineTo(0.86, 0.48); r.lineTo(0.14, 0.48); r.closePath();
      cut(g, W, H, r, c.tile, (g2) => { g2.strokeStyle = rgba(shade(c.tile, 0.35), 0.5); g2.lineWidth = 0.8 * DPR; for (let k = 0; k < 13; k++) { const x = (0.16 + k * 0.056) * W; g2.beginPath(); g2.moveTo(x, 0.16 * H); g2.lineTo(x + (k - 6) * 0.6 * DPR, 0.47 * H); g2.stroke(); } hlines(g2, W, H, [0.14], rgba(shade(c.tile, -0.3), 0.8), 2, 0.3, 0.7); });
      cut(g, W, H, oval(new Path2D(), 0.5, 0.08, 0.035, 0.05), c.gamboge);
    },
    maple(g, W, H, c) {   // 枫：深褐分叉树干 + 五团三色叶（朱橙、柿橙、藤黄），叶团里点叶纹
      cut(g, W, H, poly([[0.44, 1], [0.47, 0.55], [0.36, 0.42], [0.39, 0.4], [0.49, 0.5], [0.52, 0.36], [0.55, 0.36], [0.54, 0.55], [0.63, 0.44], [0.65, 0.46], [0.56, 0.62], [0.57, 1]]), shade(c.ochre, -0.45));
      const r = rngOf(5), tones = [mixc(c.persimmon, c.cinnabar, 0.35), c.persimmon, mixc(c.persimmon, c.gamboge, 0.45)];
      [[0.5, 0.33, 0.3, 0], [0.26, 0.47, 0.21, 1], [0.74, 0.45, 0.22, 2], [0.42, 0.16, 0.19, 2], [0.63, 0.2, 0.18, 0]].forEach(([x, y, rr, k]) => { const p = new Path2D(); for (let a = 0, i = 0; a < 6.28; a += 0.42, i++) { const q = rr * (0.82 + r() * 0.3), X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q * 0.9; if (!i) p.moveTo(X, Y); else p.lineTo(X, Y); } p.closePath();
        cut(g, W, H, p, tones[k], (g2) => dabs(g2, W, H, 18, 11 + k, [rgba(shade(tones[k], -0.25), 0.5), rgba(shade(tones[k], 0.25), 0.5)], 0.035, [x - rr, y - rr, x + rr, y + rr])); });
    },
    bridge(g, W, H, c) {   // 断桥：石拱桥侧卡，拱洞镂空、两头桥墩、拱券石纹、桥面栏杆
      const p = new Path2D(); p.moveTo(0, 1); p.lineTo(0, 0.62); p.quadraticCurveTo(0.5, 0.02, 1, 0.62); p.lineTo(1, 1); p.lineTo(0.78, 1); p.bezierCurveTo(0.76, 0.52, 0.24, 0.52, 0.22, 1); p.closePath();
      const deck = (x) => 0.62 - (1 - (2 * x - 1) ** 2) * 0.3;
      cut(g, W, H, p, shade(c.qingshi, 0.3), (g2) => { g2.strokeStyle = rgba(shade(c.qingshi, -0.35), 0.6); g2.lineWidth = 0.9 * DPR; for (let k = 0; k <= 8; k++) { const a = Math.PI * (1 - k / 8); g2.beginPath(); g2.moveTo((0.5 + Math.cos(a) * 0.28) * W, (1 - Math.sin(a) * 0.36) * H); g2.lineTo((0.5 + Math.cos(a) * 0.36) * W, (1 - Math.sin(a) * 0.48) * H); g2.stroke(); }
        g2.strokeStyle = rgba(shade(c.qingshi, -0.45), 0.7); g2.lineWidth = 1.2 * DPR; g2.beginPath(); for (let k = 0; k <= 20; k++) { const x = k / 20; if (!k) g2.moveTo(x * W, (deck(x) + 0.07) * H); else g2.lineTo(x * W, (deck(x) + 0.07) * H); } g2.stroke();
        hlines(g2, W, H, [0.8, 0.9], rgba(shade(c.qingshi, -0.3), 0.45), 0.8, 0, 0.2); hlines(g2, W, H, [0.8, 0.9], rgba(shade(c.qingshi, -0.3), 0.45), 0.8, 0.8, 1); });
      const posts = new Path2D(); for (let k = 1; k < 10; k++) { const x = k / 10, y = deck(x); posts.addPath(poly([[x - 0.012, y + 0.02], [x - 0.012, y - 0.1], [x + 0.012, y - 0.1], [x + 0.012, y + 0.02]])); }
      posts.addPath(poly([[0.05, deck(0.05) - 0.07], [0.5, deck(0.5) - 0.085], [0.95, deck(0.95) - 0.07], [0.95, deck(0.95) - 0.05], [0.5, deck(0.5) - 0.065], [0.05, deck(0.05) - 0.05]])); cut(g, W, H, posts, shade(c.qingshi, 0.15));
    },
    willow(g, W, H, c) {   // 垂柳（N-28：伞顶 + 一圈须像水母；细条又被受光亮唇吃白）：斜干，喷泉形整片柳幕（两侧垂得比中间低，中间露干），下沿一绺绺尖梢、绺间深缝；上面再压三绺深色内层
      const WL = BK.willow, r = rngOf(9);
      cut(g, W, H, poly([[0.42, 1], [0.46, 0.72], [0.4, 0.42], [0.33, 0.3], [0.37, 0.28], [0.44, 0.37], [0.5, 0.25], [0.54, 0.27], [0.5, 0.42], [0.55, 0.7], [0.56, 1]]), shade(c.ochre, -0.42));
      const cr = new Path2D(), top = WL.crownTop, tips = WL.tips; cr.moveTo(...top[0]);
      for (let i = 1; i < top.length; i++) { const [x0, y0] = top[i - 1], [x1, y1] = top[i]; cr.quadraticCurveTo(x0 + (x1 - x0) * 0.5 + (y1 - y0) * 0.15, y0 + (y1 - y0) * 0.5 - (x1 - x0) * 0.15, x1, y1); }
      let px = top[top.length - 1][0]; for (const [x, y] of tips) { const nx = (px + x) / 2; cr.quadraticCurveTo(nx + 0.01, WL.notchY + (y - WL.notchY) * 0.3, nx, WL.notchY + r() * 0.05); cr.quadraticCurveTo(x + 0.012, y - 0.15, x, y); px = x; }
      cr.quadraticCurveTo((px + top[0][0]) / 2, WL.notchY, ...top[0]); cr.closePath();
      const strands = (g2, x0, x1, y0, y1, n, sd) => { const rr = rngOf(sd); g2.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = x0 + rr() * (x1 - x0), ya = y0 + rr() * 0.06, yb = y1 - rr() * 0.2; g2.strokeStyle = rgba(i % 3 ? shade(c.willow, -0.38) : mixc(c.willow, c.gamboge, 0.55), 0.55); g2.lineWidth = (0.6 + rr() * 0.5) * DPR;
        g2.beginPath(); g2.moveTo(x * W, ya * H); g2.quadraticCurveTo((x + 0.01) * W, ((ya + yb) / 2) * H, (x + (x - 0.5) * 0.06) * W, yb * H); g2.stroke(); } };
      cut(g, W, H, cr, mixc(c.willow, c.gamboge, 0.12), (g2) => strands(g2, 0.06, 0.95, 0.12, 0.9, 60, 4), { y0: 0.05, y1: 0.9 });
      WL.inner.forEach(([x, t0, len, wd, sk], i) => { const y1 = t0 + len, p = new Path2D(); p.moveTo(x - wd / 2, t0 + 0.04); p.quadraticCurveTo(x, t0 - 0.03, x + wd / 2, t0 + 0.04);
        p.bezierCurveTo(x + wd * 0.5, t0 + len * 0.5, x + wd * 0.15 + sk, y1 - len * 0.15, x + sk, y1); p.bezierCurveTo(x - wd * 0.15 + sk, y1 - len * 0.2, x - wd * 0.5, t0 + len * 0.5, x - wd / 2, t0 + 0.04); p.closePath();
        cut(g, W, H, p, shade(c.willow, -0.18 - 0.05 * i), (g2) => strands(g2, x - wd / 2, x + wd / 2, t0, y1, 10, 20 + i), { y0: t0, y1 }); });
    },
    santan(g, W, H, c, o) {   // 三潭印月：三座小石塔，自下而上 底座 20%、鼓腹 40%、顶盘 10%、葫芦刹 30%；鼓腹正面三个圆孔（N-11）；lit：孔里点灯（夜里）
      for (const cx of [0.17, 0.5, 0.83]) {
        const st = shade(c.stone, BK.santanStone), weather = (g2, x0, y0, x1, y1, sd) => dabs(g2, W, H, 9, sd, [rgba(shade(st, -0.3), 0.35), rgba(mixc(st, c.evergreen, 0.4), 0.3), rgba(shade(st, 0.15), 0.3)], 0.06, [x0, y0, x1, y1]);   /* 世界三潭同色 #b0aa99（N-27） */
        cut(g, W, H, poly([[cx - 0.06, 1], [cx - 0.08, 0.88], [cx - 0.055, 0.8], [cx + 0.055, 0.8], [cx + 0.08, 0.88], [cx + 0.06, 1]]), shade(st, -0.12), (g2) => { hlines(g2, W, H, [0.88], rgba(shade(st, -0.45), 0.55), 0.8, cx - 0.08, cx + 0.08); weather(g2, cx - 0.08, 0.8, cx + 0.08, 1, 3); });
        cut(g, W, H, oval(new Path2D(), cx, 0.6, 0.14, 0.2), st, (g2) => { weather(g2, cx - 0.14, 0.42, cx + 0.14, 0.8, 7 + cx * 10); const R = Math.min(W * 0.026, H * 0.055); for (const a of [-0.75, 0, 0.75]) { g2.fillStyle = o.lit ? rgba(c.lampLight, 1) : rgba(C.cut, 0.82); g2.beginPath(); g2.ellipse((cx + Math.sin(a) * 0.085) * W, 0.6 * H, R * Math.cos(a) * 0.95, R, 0, 0, 6.3); g2.fill(); } }, { y0: 0.4, y1: 0.8 });
        cut(g, W, H, oval(new Path2D(), cx, 0.35, 0.12, 0.05), shade(st, -0.2));
        const f = new Path2D(); f.addPath(poly([[cx - 0.012, 0.31], [cx - 0.012, 0.03], [cx + 0.012, 0.03], [cx + 0.012, 0.31]])); oval(f, cx, 0.22, 0.05, 0.075); oval(f, cx, 0.08, 0.035, 0.055); cut(g, W, H, f, shade(st, -0.06));
      }
    },
    boat(g, W, H, c) {   // 手划船：乌篷（篾条）+ 深木船身（船板线）
      const k = new Path2D(); k.moveTo(0.28, 0.6); k.bezierCurveTo(0.3, 0.08, 0.7, 0.08, 0.72, 0.6); k.closePath();
      cut(g, W, H, k, mixc(c.tile, c.ochre, 0.25), (g2) => { g2.strokeStyle = rgba(shade(c.tile, 0.4), 0.5); g2.lineWidth = 0.8 * DPR; for (let i = 1; i < 7; i++) { const x = (0.3 + i * 0.057) * W; g2.beginPath(); g2.moveTo(x, 0.2 * H); g2.lineTo(x, 0.6 * H); g2.stroke(); } });
      const h = new Path2D(); h.moveTo(0, 0.5); h.quadraticCurveTo(0.5, 1.25, 1, 0.45); h.lineTo(0.92, 0.6); h.lineTo(0.08, 0.6); h.closePath();
      cut(g, W, H, h, shade(c.ochre, -0.25), (g2) => hlines(g2, W, H, [0.7, 0.8], rgba(shade(c.ochre, -0.5), 0.5), 0.8, 0.1, 0.9));
    },
    moon(g, W, H, c) {   // 满月：一张金纸圆片，月海印在上面；下半截的立脚藏在远山卡后面（F-15）
      const R = Math.min(W * 0.48, H * 0.46), MT = R * BK.moonPath.tall, cy = (MT + 2) / H, disc = (k, dx = 0, dy = 0) => oval(new Path2D(), 0.5 + dx * R / W, cy + dy * R / H, R * k / W, MT * k / H);   /* 卡片立着、镜头 44° 往下看，圆会压扁：印的时候竖向拉长 tall 倍，看上去是圆的（出口第 10 轮） */
      cut(g, W, H, poly([[0.485, 1], [0.485, cy], [0.515, cy], [0.515, 1]]), mixc(C.page, c.gamboge, 0.15));
      cut(g, W, H, disc(1), mixc(c.gamboge, c.cream, 0.45), (g2) => { const r = rngOf(41);   /* 出口第 8 轮（两位评审：月亮像铜钱 / 硬币）：原来三张错开的圆片叠出同心圈，改成一张圆纸 + 不规则的月海（一团团软边深色）+ 一侧淡淡的暗面 */
        const sea = shade(c.gamboge, -0.12), spots = [[-0.32, -0.28, 0.3], [-0.05, -0.42, 0.22], [-0.42, 0.08, 0.24], [0.14, -0.12, 0.17], [-0.12, 0.3, 0.2], [0.34, 0.24, 0.13], [0.4, -0.3, 0.1]];
        for (const [x, y, k] of spots) for (let i = 0; i < 5; i++) { g2.fillStyle = rgba(sea, 0.13); g2.beginPath(); g2.ellipse(0.5 * W + (x + (r() - 0.5) * 0.16) * R, cy * H + (y + (r() - 0.5) * 0.16) * R, R * k * (0.7 + r() * 0.5), R * k * (0.55 + r() * 0.4), r() * 3, 0, 6.3); g2.fill(); }
        const gr = g2.createRadialGradient(0.5 * W - R * 0.35, cy * H - R * 0.35, R * 0.5, 0.5 * W, cy * H, R * 1.15); gr.addColorStop(0, rgba(c.cream, 0.18)); gr.addColorStop(1, rgba(shade(c.ochre, -0.1), 0.14)); g2.fillStyle = gr; g2.fillRect(0, 0, W, H); });
    },
  };
  if (BOOK_KINDS.some((k) => !DRAW[k] && !(PS && PS.at[k]))) throw new Error('book.js：BOOK_KINDS 和 DRAW 不一致');
  // 一件纸件的三张画：正面印刷、厚度边（深色剪影，放在正面背后）、投影剪影（琥珀色）
  function pieceArt(kind, wpx, hpx, o = {}) {
    const mk = () => { const cv = el('canvas', 'position:absolute;inset:0;width:100%;height:100%;display:block;'); cv.width = Math.max(4, Math.round(wpx * DPR)); cv.height = Math.max(4, Math.round(hpx * DPR)); return cv; };
    const front = mk(), fg = front.getContext('2d', { willReadFrequently: false }), sp = PS && PS.at[kind];
    if (sp) { const [x, y, w, h] = sp; fg.imageSmoothingQuality = 'high'; fg.filter = o.night ? BK.bake.nightFilter : BK.bake.dayFilter; fg.drawImage(o.night ? PS.night : PS.day, x, y, w, h, 0, 0, front.width, front.height); fg.filter = 'none'; }
    else DRAW[kind](fg, front.width, front.height, PCOL, o);
    if (o.sil && !sp) { fg.globalCompositeOperation = 'source-atop'; fg.fillStyle = rgba(C.nightSil, BK.ending.silAlpha * (o.sil === true ? 1 : o.sil)); fg.fillRect(0, 0, front.width, front.height);   /* 出口第 7 轮：sil 可以写 0–1 的数——柳、远山、桥、船入夜也压暗一档（原来只有两座塔变剪影，柳和远山还是白天的亮色） */ fg.globalCompositeOperation = 'source-over';   /* 夜色剪影（N-05：尾页留雷峰塔、保俶塔）+ 一扇暖窗 */
      if (o.win) { const [x0, y0, x1, y1] = o.win, W = front.width, Hh = front.height; fg.fillStyle = rgba(PCOL.lampLight, 1); fg.beginPath(); fg.moveTo(x0 * W, y1 * Hh); fg.lineTo(x0 * W, (y0 + (y1 - y0) * 0.35) * Hh); fg.quadraticCurveTo((x0 + x1) / 2 * W, y0 * Hh, x1 * W, (y0 + (y1 - y0) * 0.35) * Hh); fg.lineTo(x1 * W, y1 * Hh); fg.fill(); } }
    const sil = (c, a) => { const cv = mk(), q = cv.getContext('2d'); q.drawImage(front, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = rgba(c, a); q.fillRect(0, 0, cv.width, cv.height); return cv; };
    const BKS = BK.rise.back; let shape = front;
    if (BKS.close[kind]) { const n = Math.round(front.width * BKS.close[kind]), wide = mk(), q = wide.getContext('2d'); for (let x = -n; x <= n; x += Math.max(1, Math.round(n / 8))) q.drawImage(front, x, 0); shape = mk(); const q2 = shape.getContext('2d'); q2.drawImage(wide, n, 0); q2.globalCompositeOperation = 'destination-in'; q2.drawImage(wide, -n, 0); q2.globalCompositeOperation = 'source-over'; q2.drawImage(front, 0, 0); /* 出口第 39 轮（E280）：补缝在画布两侧会收窄，正面剪影的深色切边就露成一圈黑锯齿；外形至少和正面一样大 */ }   /* 出口第 15 轮：柳的背面把垂条之间的缝补上，收成整块帘形（原来倒着看像火苗） */
    if (BKS.fill[kind]) { const s = mk(), q = s.getContext('2d'); q.drawImage(shape, 0, 0); q.fillStyle = '#000'; for (const [x0, y0, x1, y1] of BKS.fill[kind]) q.fillRect(x0 * s.width, y0 * s.height, (x1 - x0) * s.width, (y1 - y0) * s.height); shape = s; }   /* 船的篷和船身之间是空的，倒着看只剩两条横杠：背面把舱补成整块 */
    if (BKS.solid > 1) { const s = mk(), q = s.getContext('2d'); for (let i = 0; i < BKS.solid; i++) q.drawImage(shape, 0, 0); shape = s; }   /* E402（第 57 轮两位评审：翻页时柳树透出湖岸线，像淡出）：背面是整张卡纸，叶缝里半透明的像素叠实 */
    const tint = BKS.tintOf[kind] ? PCOL[BKS.tintOf[kind]] : (() => { const t = document.createElement('canvas'); t.width = t.height = 1; const q = t.getContext('2d', { willReadFrequently: true }); q.imageSmoothingQuality = 'high'; const m = document.createElement('canvas'); m.width = m.height = 16; const mq = m.getContext('2d'); mq.imageSmoothingQuality = 'high'; mq.drawImage(front, 0, 0, 16, 16); q.drawImage(m, 0, 0, 1, 1); const [R2, G2, B2, A2] = q.getImageData(0, 0, 1, 1).data; const K3 = hex(C.kraft), lum = (v) => v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11, f = lum(K3) / Math.max(1, lum([R2, G2, B2])); return A2 > 8 ? '#' + [R2, G2, B2].map((v) => Math.min(255, Math.round(v * f)).toString(16).padStart(2, '0')).join('') : C.kraft; })(), kraft = mixc(C.kraft, tint, BKS.tint);   /* 每件用自己颜色的卡纸：背面是牛皮纸掺一点正面的平均色 */
    const silS = (c, a) => { const cv = mk(), q = cv.getContext('2d'); q.drawImage(shape, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = rgba(c, a); q.fillRect(0, 0, cv.width, cv.height); return cv; };
    const back = silS(shade(kraft, -BKS.edgeDark), 1), bq = back.getContext('2d'), inner = mk(), iq = inner.getContext('2d'), d = Math.max(1, BKS.cutPx * DPR);
    { let hv = Math.round(wpx * 7 + hpx * 13); for (const ch of kind) hv = (hv * 31 + ch.charCodeAt(0)) % 9973; iq.fillStyle = shade(kraft, ((hv % 101) / 50 - 1) * BKS.vary); } iq.fillRect(0, 0, inner.width, inner.height);   /* 背面 = 没印过的牛皮纸（出口第 12 轮；原来透出正面印刷，像半透明） */
    (BKS.ridges[kind] || []).forEach(([kw, kh], n) => { const w = inner.width * kw, h = inner.height * kh, x = (inner.width - w) / 2, y = inner.height - h, sh = (c) => { const cv = mk(), q = cv.getContext('2d'); q.drawImage(front, x, y, w, h); q.globalCompositeOperation = 'source-in'; q.fillStyle = c; q.fillRect(0, 0, cv.width, cv.height); return cv; };
      iq.drawImage(sh(shade(C.page, 0.05)), 0, -d); iq.drawImage(sh(shade(mixc(C.kraft, PCOL[BKS.ridgeTone[n]], BKS.ridgeMix), -BKS.ridgeDark * n)), 0, 0); });   /* 出口第 16 轮：每层山用自己的卡纸色，上沿一道浅切边 */
    { const em = mk(), eq = em.getContext('2d'); eq.filter = `grayscale(1) contrast(${BKS.emboss[1]}) brightness(${BKS.emboss[2]})`; eq.drawImage(front, 0, 0); eq.filter = 'none'; iq.globalCompositeOperation = 'soft-light'; iq.globalAlpha = BKS.emboss[0]; iq.drawImage(em, 0, 0); iq.globalAlpha = BKS.embossOf[kind] ?? BKS.emboss[3]; iq.globalCompositeOperation = 'source-over'; iq.drawImage(front, 0, 0); iq.globalAlpha = 1; }   /* 出口第 16 轮（两位：平涂剪影）：正面的叶簇、瓦、窗在背面压出隐约的印子，只留一点颜色 */   /* 远山：一层层矮下去的山形 */
    { const W = inner.width, H2 = inner.height; iq.fillStyle = rgba(C.cut, BKS.tab[1]); iq.fillRect(0, H2 * (1 - BKS.tab[0]), W, H2 * BKS.tab[0]); if (!BKS.ridges[kind] && kind !== 'moon') { iq.fillStyle = rgba(C.cut, BKS.crease); iq.fillRect(W / 2 - d / 2, 0, d, H2); iq.fillStyle = rgba(C.page, BKS.crease); iq.fillRect(W / 2 + d / 2, 0, d, H2); } }   /* 粘贴条 + 中间一道折痕 */
    const bfp = iq.createPattern(fibreTile, 'repeat'); bfp.setTransform(new DOMMatrix().scale(P.fibreScale * DPR)); iq.globalAlpha = BKS.fibre; iq.fillStyle = bfp; iq.fillRect(0, 0, inner.width, inner.height); iq.globalAlpha = 1;
    if (/^willow/.test(kind)) { const W = inner.width, H2 = inner.height; iq.save(); iq.lineCap = 'round'; iq.strokeStyle = shade(kraft, -BKS.bough[0]); for (const [x1, y1, cx, cy, x0, y0, w] of BKS.boughs) { const N = 14, at = (s) => [((1 - s) ** 2 * x0 + 2 * s * (1 - s) * cx + s * s * x1) * W, ((1 - s) ** 2 * y0 + 2 * s * (1 - s) * cy + s * s * y1) * H2]; for (let i = 0; i < N; i++) { iq.lineWidth = w * W * (1 - 0.8 * i / N); iq.beginPath(); iq.moveTo(...at(i / N)); iq.lineTo(...at((i + 1) / N)); iq.stroke(); } } iq.restore(); }   /* E404（甲：柳树背面像羽毛，认不出是柳）：背面印出主干和往两边弯下来的枝 */
    if (BKS.lift) { iq.globalCompositeOperation = 'copy'; iq.filter = `brightness(${1 + BKS.lift})`; iq.drawImage(inner, 0, 0); iq.filter = 'none'; }   /* 第 59 轮乙：平躺的一片褐、发闷 */
    iq.globalCompositeOperation = 'destination-in'; for (const [ox, oy] of [[d, 0], [-d, 0], [0, d], [0, -d]]) iq.drawImage(shape, ox, oy);   /* 向里收 d 像素：外圈留一道深色切边 */
    { const rim = mk(), rq = rim.getContext('2d'); rq.drawImage(silS(shade(C.page, 0.1), 1), 0, 0); rq.globalCompositeOperation = 'destination-in'; for (const [ox, oy] of [[-d, 0], [0, -d]]) rq.drawImage(shape, ox, oy); bq.globalAlpha = BKS.rimLight; bq.drawImage(rim, 0, 0); bq.globalAlpha = 1; }   /* 出口第 15 轮（甲：背面平涂加等宽深描边，像矢量剪影）：受光的左上一圈浅亮边、背光的右下一圈深边，不再等宽一圈黑 */
    bq.drawImage(inner, 0, 0);
    return { front, back, edge: sil(shade(C.cut, 0.1), 1), shadow: o.night ? sil(C.nightShadow, BK.ending.castAlpha) : sil(o.onWater ? shade(C.waterDeep, -0.45) : C.keyShadow, BK.rise.castAlpha) };   /* 夜里投影藏青（十二条第 3 条） */
  }

  // ---- DOM：根（浅暖卡纸底面 + 透视）→ 台（倾斜、平移、缩放）→ 页（第三页 / 扉页 / 封面，绕书脊 x = 0 转）
  //   页的叠放（z，单位 px）：左边（没翻）由下到上 第三页 0、扉页 L、封面 2L；右边（翻过去）由下到上 封面 L、扉页 3L
  const CV = BK.cover, TI = BK.title, CO = BK.colophon, L = P.lift, LM = BK.lakeMap, R = BK.rise;
  const style = el('style', '', document.head);
  const root = el('div', `position:fixed;inset:0;z-index:40;overflow:hidden;perspective:${P.persp}px;perspective-origin:50% 50%;background:url(${fibreURL}) 0 0/${PP.tile / 2}px, radial-gradient(ellipse 75% 70% at 46% 42%, ${C.surface} 55%, ${C.surfaceEdge});`, document.body);
  root.id = 'book';
  const stage = el('div', 'position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d;', root);
  const nightEl = el('div', 'position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;opacity:0;', root); nightEl.id = 'book-night';   // 夜（F-16 / N-25）：容器整层正片叠底，里面两层正常叠
  const deskNight = (m) => `radial-gradient(ellipse 80% 78% at 50% 48%, ${mixc(C.nightDesk, C.nightTint, m)} 45%, ${mixc(C.nightDeskEdge, C.nightEdge, m)} 100%)`, nightOut = el('div', `position:absolute;inset:0;background:${deskNight(1)};`, nightEl), nightInBox = el('div', 'position:absolute;inset:0;', nightEl), nightIn = el('div', 'position:absolute;inset:0;', nightInBox), nightLeaf = el('canvas', 'position:absolute;inset:0;', nightEl), nightMoon = el('div', 'position:absolute;border-radius:50%;', nightEl);   // nightMoon：月亮探出书页的那半也按月光下的纸色压（出口第 9 轮，E145：原来被书外的海军蓝压住，上半截像透底）
  const pageBox = (z) => `position:absolute;left:${-G.pw}px;top:${-G.ph / 2}px;width:${G.pw}px;height:${G.ph}px;transform-style:preserve-3d;transform-origin:100% 50%;transform:translateZ(${z}px);`;
  const face = (css, clip = true) => `position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;${clip ? 'overflow:hidden;' : ''}${css}`;
  const thick = P.thick * G.pw, SH = P.shadow;
  const kShadow = (1 + 2 * SH.spread) / (2 + 2 * SH.spread), shadowZ = -thick - 1;   // 合着时书影只盖左半本（按宽度的比例）
  const shadowBox = el('div', `position:absolute;left:0;top:0;width:0;height:0;transform:translateZ(${shadowZ}px);opacity:${SH.alpha};`, stage);   /* 书影和立起的封面影在同一层里各自画实，整层一个浓度：叠着的地方只暗一次（第 57–59 轮评审：桌面上一块更深的方形） */
  const shadow = el('div', `position:absolute;transform-origin:0 50%;left:${-G.pw * (1 + SH.spread) + SH.dx * G.pw}px;top:${-G.ph * 0.5 - G.pw * SH.spread + SH.dy * G.pw}px;width:${G.pw * (2 + 2 * SH.spread)}px;height:${G.ph + 2 * SH.spread * G.pw}px;transform:scaleX(${kShadow});border-radius:${G.pw * 0.04}px;background:${rgba(C.keyShadow, 1)};filter:blur(${G.pw * 0.035}px);`, shadowBox);
  for (const [kind, x, y, size, rot, hue] of BK.deskLeaves.list) {   /* 桌面上散几片剪纸叶子（第 59 轮乙：开书那一刻两边全空）：躺在桌面上，书推近以后就出画了 */
    const s = size * G.pw, cv = el('canvas', `position:absolute;left:${x * G.pw - s / 2}px;top:${y * G.ph - s / 2}px;width:${s}px;height:${s}px;transform:translateZ(${shadowZ + 0.3}px) rotate(${rot}deg);`, stage), n = Math.max(8, Math.round(s * DPR)), g = cv.getContext('2d'), pts = SHAPES[kind](), DL = BK.deskLeaves, base = col(hue);
    cv.width = cv.height = n; cv.className = 'book-deskleaf'; const k = n * 0.8, at = ([u, v]) => [n / 2 + u * k, n / 2 - v * k], path = (dx = 0, dy = 0) => { g.beginPath(); pts.forEach((p, i) => { const [a, b] = at(p); g[i ? 'lineTo' : 'moveTo'](a + dx, b + dy); }); g.closePath(); }, a0 = rot * Math.PI / 180, e = DL.edge * DPR;
    cv.style.filter = `drop-shadow(${(DL.drop[0] * Math.cos(a0) + DL.drop[1] * Math.sin(a0)).toFixed(1)}px ${(DL.drop[1] * Math.cos(a0) - DL.drop[0] * Math.sin(a0)).toFixed(1)}px ${DL.drop[2]}px ${rgba(C.keyShadow, DL.drop[3])})`;   /* 影子总往右下，叶子怎么转都一样 */
    path(); g.fillStyle = shade(base, -0.42); g.fill(); g.save(); path(); g.clip(); g.translate(-e * Math.cos(a0), e * Math.sin(a0) - e * 0.4); path(); g.fillStyle = shade(base, 0.05); g.fill(); g.clip();
    g.fillStyle = rgba(shade(base, -0.4), DL.fold); g.fillRect(n / 2, 0, n / 2, n); g.strokeStyle = rgba(shade(base, -0.5), 0.7); g.lineWidth = Math.max(1, n * 0.012); const rays = kind === 'ginkgo' ? [-48, -32, -16, 16, 32, 48] : [-62, -32, 32, 62], foot = kind === 'ginkgo' ? at([0, -0.14]) : at([0, -0.02]);
    g.beginPath(); g.moveTo(...at([0, -0.5])); g.lineTo(...at([0, 0.46])); for (const d of rays) { g.moveTo(...foot); g.lineTo(foot[0] + Math.sin(d * Math.PI / 180) * k * 0.44, foot[1] - Math.cos(d * Math.PI / 180) * k * 0.44); } g.stroke();
    const fp = g.createPattern(fibreTile, 'repeat'); fp.setTransform(new DOMMatrix().scale(P.fibreScale * DPR)); g.fillStyle = fp; g.fillRect(-n, -n, 3 * n, 3 * n); g.restore();
  }
  const bedge = el('div', `position:absolute;left:${-G.pw}px;top:${G.ph / 2}px;width:${2 * G.pw}px;height:${thick}px;transform-origin:0 0;transform:rotateX(-90deg) scaleX(0.5);background:repeating-linear-gradient(to bottom, ${shade(C.page, -0.03)} 0 1.5px, ${shade(C.edge, -0.1)} 1.5px 2.5px);`, stage);
  // 翻页时页面的明暗（F-13）：外缘（离书脊远的一边）暗、书脊附近亮，三成处一道高光 = 弯起来的纸，不是一块灰板；颜色取暖褐（纸的阴影），不用黑
  const turnShade = (far) => `position:absolute;inset:0;pointer-events:none;opacity:0;background:linear-gradient(to ${far}, ${rgba(C.page, 0)} 22%, ${rgba('#fff8e8', P.curlHi)} 34%, ${rgba(C.page, 0)} 46%), linear-gradient(to ${far}, ${rgba(C.cut, 0)} 0%, ${rgba(C.cut, P.curlDark * 0.35)} 55%, ${rgba(C.cut, P.curlDark)} 100%);`;
  const gutter = (side) => el('div', `position:absolute;inset:0;pointer-events:none;background:linear-gradient(to ${side}, rgba(40,20,8,0.2), rgba(40,20,8,0) 8%);`);
  const frameK = TI.frame * G.pw;
  const frame = (parent) => { const f = el('div', `position:absolute;inset:${frameK}px;border:${Math.max(1.5, 0.005 * G.pw)}px solid ${rgba(C.ink, 0.55)};pointer-events:none;`, parent); el('div', `position:absolute;inset:${0.012 * G.pw}px;border:1px solid ${rgba(C.ink, 0.38)};`, f); return f; };
  const txt = (parent, s, size, css) => { const e = el('div', `position:absolute;font-family:${FONT};font-size:${size}px;line-height:1;white-space:nowrap;color:${rgba(C.ink, 0.9)};${css}`, parent); e.className = 'bk-t'; e.textContent = s; return e; };
  const vcol = (parent, s, size, right, top, css = '') => txt(parent, s, size * G.ph, `right:${right}px;top:${top * G.ph}px;writing-mode:vertical-rl;letter-spacing:0.14em;${css}`);
  function sealArt(chars, size, seed) {   // 白文印：朱底、颗粒、缺边，字留纸色（F-09）
    const n = Math.round(size * DPR), cv = el('canvas', `position:absolute;width:${size}px;height:${size}px;`); cv.width = cv.height = n; const g = cv.getContext('2d'), r = rngOf(seed);
    g.fillStyle = C.seal; g.beginPath(); g.roundRect(n * 0.03, n * 0.03, n * 0.94, n * 0.94, n * 0.06); g.fill();
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 14; i++) { const e = r() * 4 | 0, t = r(), x = e < 2 ? t * n : (e === 2 ? 0 : n), y = e >= 2 ? t * n : (e === 0 ? 0 : n); g.beginPath(); g.arc(x, y, n * (0.015 + r() * 0.035), 0, 6.3); g.fill(); }
    for (let i = 0; i < 260; i++) { g.globalAlpha = 0.25 + r() * 0.5; g.fillRect(r() * n, r() * n, n * 0.008, n * 0.008); } g.globalAlpha = 1;
    g.font = `700 ${n * 0.4}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const cs = [...chars]; cs.forEach((ch, i) => g.fillText(ch, n / 2, n * (cs.length === 1 ? 0.5 : 0.29 + i * 0.42)));
    cv.className = 'bk-t'; return cv; }
  function flecks(parent, F) {   // 洒金：三种尺寸、成团；碎箔是 5–7 边不规则凸片（长宽比 ≤ F.aspect，没有尖角）；draw(rects)：避开这些字框重洒（F-07 / N-07）
    const cv = el('canvas', 'position:absolute;inset:0;width:100%;height:100%;', parent); cv.width = Math.round(G.pw * DPR); cv.height = Math.round(G.ph * DPR); const g = cv.getContext('2d'), W = cv.width, H = cv.height;
    return (rects = []) => { const r = rngOf(77); g.clearRect(0, 0, W, H);
      const cl = Array.from({ length: F.clusters }, () => [r() * W, r() * H, (0.08 + r() * 0.12) * W]);
      for (let i = 0; i < F.n; i++) { const c = cl[i % cl.length], a = r() * 6.28, d = Math.abs(r() + r() - 1) * c[2], x = c[0] + Math.cos(a) * d, y = c[1] + Math.sin(a) * d;
        const k = r(), sz = (k < 0.7 ? 0.8 + r() * 1.5 : k < 0.95 ? 2.5 + r() * 3 : 6 + r() * 7) * DPR, n = 5 + Math.floor(r() * 3), asp = 1 + r() * (F.aspect - 1), rot = r() * 3.14, col = rgba(shade(C.fleck, (r() - 0.5) * 0.3), 0.35 + r() * 0.5);
        if (rects.some(([x0, y0, x1, y1]) => x + sz > x0 * DPR && x - sz < x1 * DPR && y + sz > y0 * DPR && y - sz < y1 * DPR)) continue;
        g.fillStyle = col; g.beginPath(); for (let j = 0; j < n; j++) { const b = (j + (r() - 0.5) * 0.5) * 6.283 / n, q = sz * (0.85 + r() * 0.3), ex = Math.cos(b) * q * asp / 2, ey = Math.sin(b) * q / 2;
          const px = x + ex * Math.cos(rot) - ey * Math.sin(rot), py = y + ex * Math.sin(rot) + ey * Math.cos(rot); if (j) g.lineTo(px, py); else g.moveTo(px, py); } g.closePath(); g.fill(); } };
  }
  // 一页里字和印的版面盒（相对这页，CSS px；offset* 不受 3D 变换影响），外扩 pad（半个字）
  const textRects = (pg, box = pg) => [...box.querySelectorAll('.bk-t')].filter((e) => e.offsetParent !== null).map((e) => { let x = 0, y = 0, q = e; while (q && q !== pg) { x += q.offsetLeft; y += q.offsetTop; q = q.offsetParent; }
    const pad = (parseFloat(e.style.fontSize) || e.offsetWidth) / 2; return [x - pad, y - pad, x + e.offsetWidth + pad, y + e.offsetHeight + pad]; });

  // 第三页：中间的图版（宽高比 = 屏幕）每帧印着世界；图版双线框，下面一行图题
  // 页脚淡印：三层远山 + 水纹（出口第 31 轮）；垫在字和图版下面
  function pageWash(parent, seed, form = 0) { const Q = BK.wash, ins = frameK + 0.03 * G.pw, w = G.pw - 2 * ins, h = Q.h * G.ph, cv = el('canvas', `position:absolute;left:${ins}px;bottom:${ins}px;width:${w}px;height:${h}px;pointer-events:none;`); cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR); parent.insertBefore(cv, parent.firstChild);
    const g = cv.getContext('2d'), W = cv.width, H = cv.height, r = rngOf(seed);
    /* 出口第 45 轮（两位评审：远山是半透明平涂，像矢量图）：三层不透明的剪纸山，近的深、远的浅，各有浅色断口、一道短软影和纸纹 */
    /* 第 60 轮（两位评审连着两轮：还是喷枪渐变，山脚化进纸里）：每层一个平涂色，不再掺渐变、不再擦山脚；底边是手剪的弧线（不是一条直线，E342），最前面压一道低低的岸，把山脚收住 */
    const wave = (x, p, k) => Math.sin(x / W * 6.283 * k + p) * 0.6 + Math.sin(x / W * 6.283 * k * 2.3 + p * 1.7) * 0.4, sheet = (top, foot, col) => { const n = top.length - 1, shape = new Path2D(); top.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y))); for (let i = foot.length - 1; i >= 0; i--) shape.lineTo(...foot[i]); shape.closePath();
      g.save(); g.shadowColor = rgba(C.ink, Q.shadow); g.shadowBlur = Q.soft[0] * H; g.shadowOffsetX = Q.soft[1] * H; g.shadowOffsetY = Q.soft[2] * H; g.fillStyle = col; g.fill(shape); g.restore();
      g.save(); g.clip(shape); for (let i = 0; i < Q.grain; i++) { const x = W * r(), y = H * r(), l = H * (0.02 + 0.05 * r()), q = r() * 6.28; g.strokeStyle = r() < 0.5 ? rgba(C.page, 0.16) : rgba(C.ink, 0.07); g.lineWidth = Math.max(1, 0.006 * H); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(q) * l, y + Math.sin(q) * l * 0.5); g.stroke(); }
      /* 光从左上来：朝光的坡一道浅断口，背光的坡一道细深边，粗细跟着坡走（E325） */
      g.lineCap = 'round'; for (let i = 1; i <= n; i++) { const p = top[Math.max(0, i - 2)], q = top[Math.min(n, i + 2)], dx = q[0] - p[0], dy = q[1] - p[1], k = clamp(0.35 - 0.9 * dy / (Math.hypot(dx, dy) || 1)), line = (c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...top[i - 1]); g.lineTo(...top[i]); g.stroke(); }; if (k > 0.06) line(mixc(col, mixc(C.page, '#ffffff', 0.45), Math.min(1, k * 1.3)), Q.rim * H * 2 * k); if (k < 0.45) line(mixc(col, C.ink, Q.dark * (1 - k / 0.45)), Q.rim * H * (0.5 + 0.7 * (1 - k))); }
      g.strokeStyle = mixc(col, C.ink, Q.dark * 0.6); g.lineWidth = Q.rim * H * 0.7; g.beginPath(); foot.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.restore(); };
    Q.tone.forEach((a, k) => { const n = form ? 1.1 + k * 1.6 : 2 + k, ph = r() * 6.28 + form * 1.1, wf = form ? 0.42 : 0.6, top = H * (0.02 + 0.2 * k), p0 = r() * 6.28, base = (x) => H * (Q.foot[0] + Q.foot[1] * wave(x, p0, 1.3)), ridge = [], foot = [];
      for (let i = 0; i <= 120; i++) { const t = i / 120, x = (Q.inset + (1 - 2 * Q.inset) * t) * W, b = base(x), y = Math.abs(Math.sin(t * Math.PI * n / 1.6 + ph)) * 0.7 + 0.3 * Math.sin(t * 9 + ph * 2) ** 2; ridge.push([x, b - (b - top) * (form ? 0.62 * y + 0.5 * Math.exp(-(((t - 0.26 - 0.2 * k) / 0.16) ** 2)) : y) * Math.sin(Math.PI * t) ** wf]); foot.push([x, b]); }
      sheet(ridge, foot, mixc(C.page, C[Q.hue[k]], a)); });
    { const S = Q.bank, p0 = r() * 6.28, p1 = r() * 6.28, top = [], foot = []; for (let i = 0; i <= 120; i++) { const t = i / 120, x = (S.x[0] + (S.x[1] - S.x[0]) * t) * W, e = Math.sin(Math.PI * t) ** 0.45, y = H * S.y; top.push([x, y - H * S.h * e * (0.75 + 0.35 * wave(x, p0, 2.1))]); foot.push([x, y + H * S.h * e * (0.3 + 0.18 * wave(x, p1, 1.6))]); } sheet(top, foot, mixc(C.page, C[S.hue], S.tone)); }
    g.strokeStyle = rgba(C.ink, Q.ripple); g.lineCap = 'round'; g.lineWidth = Math.max(1, 0.0016 * W); for (let i = 0; i < 9; i++) { const y = H * (0.9 + 0.09 * r()), x = W * r() * 0.86, l = W * (0.04 + r() * 0.08); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - H * 0.02, x + l, y); g.stroke(); } }
  const p3 = el('div', pageBox(0) + paperBG(C.page) + 'z-index:1;', stage);
  const plate = el('div', `position:absolute;left:${G.bx}px;top:${G.by}px;width:${G.bw}px;height:${G.bh}px;background:${C.water};`, p3); plate.id = 'book-world';
  const p3c = el('canvas', 'position:absolute;inset:0;width:100%;height:100%;display:block', plate);
  { const m = 0.018 * G.pw; el('div', `position:absolute;left:${G.bx - m}px;top:${G.by - m}px;width:${G.bw + 2 * m}px;height:${G.bh + 2 * m}px;box-sizing:border-box;border:1px solid ${rgba(C.ink, 0.45)};outline:${Math.max(1.5, 0.004 * G.pw)}px solid ${rgba(C.ink, 0.5)};outline-offset:${0.008 * G.pw}px;pointer-events:none;`, p3); }
  let whenFn = () => null; const cap = (tpl, at) => tpl.replace('{when}', BK.when.labels[whenFn(at)?.mood] || BK.when.labels._);   /* 出口第 3 轮（乙 L9：收尾图注「月夜」、正文「秋日午后」对不上；选时段后时段不再固定）：图注按当时的时段 */
  { const hs = TI.headFont * G.ph, hy = G.by * TI.headAt, ht = txt(p3, TI.main, hs, `left:0;width:${G.pw}px;text-align:center;top:${hy - hs / 2}px;letter-spacing:${TI.headGap}em;text-indent:${TI.headGap}em;font-weight:600;color:${rgba(C.ink, 0.78)};`); ht.id = 'book-platehead'; for (const x of [0.14, 0.72]) el('div', `position:absolute;left:${x * G.pw}px;top:${hy}px;width:${0.14 * G.pw}px;height:0;border-top:1px solid ${rgba(C.ink, 0.45)};`, p3); }   /* 出口第 33 轮（甲：图版上方四分之一页全空）：题头一行，两侧细线 */
  const caption = txt(p3, cap(TI.plateCaption, 'start'), TI.captionFont * G.ph, `left:0;width:${G.pw}px;text-align:center;top:${G.by + G.bh + 0.06 * G.pw}px;letter-spacing:0.3em;color:${rgba(C.ink, 0.72)};`);
  p3.appendChild(gutter('left')); pageWash(p3, BK.wash.seed[0]);
  // 扉页（正面 = 左页：小西湖 + 纸件；背面 = 翻过去后的右页：三列出发题记）。正面不能 overflow:hidden（会把纸件的 3D 压平）
  const leaf = el('div', pageBox(L) + 'z-index:2;', stage), lf = el('div', face(paperBG(C.page) + 'transform-style:preserve-3d;', false), leaf), lb = el('div', face(paperBG(C.page) + 'transform:rotateY(180deg);'), leaf);
  const lbFrame = frame(lb), lbInk = el('div', 'position:absolute;inset:0;', lb); TI.leafBack.forEach((s, i) => vcol(lbInk, s, TI.leafFont, TI.leafRight * G.pw + i * TI.leafGap * G.ph, TI.leafTop, `color:${rgba(C.ink, 0.82)};`)); lb.appendChild(gutter('right')); pageWash(lb, BK.wash.seed[1], 1);
  const lbShade = el('div', turnShade('right'), lb);
  // 小西湖（从 layout.json 生成：湖岸环、岛、苏堤白堤；F-04 / F-05）：三档水深、奶油色波纹短划、浅色撕边岸、长堤和岛上的小树；夜版：深石青水 + 金色月影
  function lakeCanvas(night) {
    const cv = el('canvas', 'position:absolute;inset:0;width:100%;height:100%;'); lf.insertBefore(cv, lf.firstChild); cv.width = Math.round(G.pw * DPR); cv.height = Math.round(G.ph * DPR);
    const g = cv.getContext('2d'), W = cv.width, H = cv.height, r = rngOf(night ? 52 : 31);
    const path = (rings) => { const p = new Path2D(); for (const ring of rings) { ring.forEach(([u, v], i) => (i ? p.lineTo(u * W, v * H) : p.moveTo(u * W, v * H))); p.closePath(); } return p; };
    const water = path([...LM.rings, ...LM.holes]), w0 = night ? C.nightWater : C.water, w1 = night ? shade(C.nightWater, -0.25) : C.waterDeep;
    const main = LM.rings[0], cu = main.reduce((a, p) => a + p[0], 0) / main.length, cvv = main.reduce((a, p) => a + p[1], 0) / main.length;
    // 陆地：整页印一层草地色（近湖浓、远处淡进纸里）+ 成丛的草笔 + 落叶点（出口第 9 轮：真纸件立上来以后，湖外还是一片白纸）
    if (night) { const N = LM.nightLand, gd = g.createRadialGradient(cu * W, cvv * H, W * N.r[0], cu * W, cvv * H, W * N.r[1]); gd.addColorStop(0, rgba(N.color, N.alpha)); gd.addColorStop(0.7, rgba(N.color, N.alpha * 0.85)); gd.addColorStop(1, rgba(N.color, 0)); g.fillStyle = gd; g.fillRect(0, 0, W, H); }   /* 出口第 10 轮：夜里白纸色的陆地读成雪地 → 印一片蓝灰绿 */
    { const D = LM.landPrint, rl = rngOf(D.seed), dist = (x, y) => Math.min(...main.filter((_, i) => i % 3 === 0).map(([u, v]) => Math.hypot(u * W - x, v * H - y))) / W, land = night ? D.night : D.day;
      for (let i = 0; i < D.washes; i++) { const [u, v] = main[Math.floor(rl() * main.length)], a = rl() * 6.28, d = rl() * D.reach * W, rr = (D.wash[0] + rl() * (D.wash[1] - D.wash[0])) * W, x = u * W + Math.cos(a) * d, y = v * H + Math.sin(a) * d; const gd = g.createRadialGradient(x, y, 0, x, y, rr); gd.addColorStop(0, rgba(land[0], D.washAlpha)); gd.addColorStop(0.6, rgba(land[0], D.washAlpha * 0.6)); gd.addColorStop(1, rgba(land[0], 0)); g.fillStyle = gd; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
      g.lineCap = 'round'; for (let i = 0; i < D.tufts; i++) { const x = rl() * W, y = (D.top + rl() * (1 - D.top)) * H, k = 1 - Math.min(1, dist(x, y) / D.fade); if (rl() > k) continue; const n = 3 + Math.floor(rl() * 4), sz = (D.tuft[0] + rl() * (D.tuft[1] - D.tuft[0])) * W; g.strokeStyle = rgba(land[1 + (i % 2)], 0.55); g.lineWidth = 1.1 * DPR; for (let j = 0; j < n; j++) { const t = (j / (n - 1) - 0.5) * 1.5; g.beginPath(); g.moveTo(x + t * sz * 0.4, y); g.quadraticCurveTo(x + t * sz * 0.5, y - sz * 0.6, x + t * sz * 1.1, y - sz * (1 - Math.abs(t) * 0.35)); g.stroke(); } }
      for (let i = 0; i < D.leaves; i++) { const x = rl() * W, y = (D.top + rl() * (1 - D.top)) * H; if (rl() > 1 - Math.min(1, dist(x, y) / D.fade)) continue; g.fillStyle = rgba(PCOL[['persimmon', 'gamboge', 'cinnabar'][i % 3]], night ? 0.45 : 0.75); g.beginPath(); g.ellipse(x, y, 2.2 * DPR, 1.1 * DPR, rl() * 3, 0, 6.3); g.fill(); } }
    // 岸上：一圈浅土色 + 树点（湖外的陆地不再是空页）
    { const SB = LM.shore, rs = rngOf(77), col = night ? rgba(mixc(LM.nightLand.color, C.land, LM.nightLand.shore), 0.9) : rgba(mixc(C.land, C.page, 0.4), 0.9);   /* 出口第 7 轮（两位评审：湖形外面一圈等宽的浅色光圈）：岸带改成宽窄不一——一道细底带 + 沿岸一个个大小不同的土色斑块，朝湖外偏（山一侧宽、有的地方几乎没有） */
      g.save(); g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = SB.base * W; g.stroke(path(LM.rings)); g.fillStyle = col;
      for (const ring of LM.rings) for (let i = 0; i < ring.length; i += SB.every) { const [u, v] = ring[i], ox = u - cu, oy = v - cvv, l = Math.hypot(ox, oy) || 1, k = rs(); if (k < SB.skip) continue; const rr = (SB.lump[0] + (SB.lump[1] - SB.lump[0]) * rs() ** 1.6) * W; g.beginPath(); g.ellipse((u + ox / l * rr / W * SB.out) * W, (v + oy / l * rr / W * SB.out) * H, rr * (0.8 + rs() * 0.6), rr * (0.55 + rs() * 0.4), rs() * 3, 0, 6.3); g.fill(); }
      g.restore(); }
    for (const ring of LM.rings) ring.forEach(([u, v], i) => { if (i % 2) return; const ox = u - cu, oy = v - cvv, l = Math.hypot(ox, oy) || 1, d = 0.012 + r() * 0.018; g.fillStyle = rgba(shade(C.island, (r() - 0.6) * 0.4), night ? 0.5 : 0.75); g.beginPath(); g.arc((u + ox / l * d) * W, (v + oy / l * d) * H, (1.4 + r() * 1.8) * DPR, 0, 6.3); g.fill(); });
    g.save(); g.clip(water, 'evenodd'); g.fillStyle = w0; g.fillRect(0, 0, W, H);
    for (const [k, c] of [[0.78, mixc(w0, w1, 0.35)], [0.5, mixc(w0, w1, 0.7)]]) { g.fillStyle = c; g.beginPath(); main.forEach(([u, v], i) => { const x = (cu + (u - cu) * k) * W, y = (cvv + (v - cvv) * k) * H; if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); g.filter = `blur(${14 * DPR}px)`; g.fill(); g.filter = 'none'; }
    const fp = g.createPattern(fibreTile, 'repeat'); fp.setTransform(new DOMMatrix().scale(0.5 * DPR)); g.globalAlpha = 0.7; g.fillStyle = fp; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
    g.strokeStyle = night ? 'rgba(160,185,200,0.45)' : 'rgba(246,238,214,0.85)'; g.lineCap = 'round';
    for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * H, l = (0.015 + r() * 0.025) * W; g.lineWidth = (0.8 + r() * 0.6) * DPR; g.beginPath(); g.moveTo(x - l / 2, y); g.quadraticCurveTo(x, y - l * 0.16, x + l / 2, y); g.stroke(); }
    if (night) { const M = BK.moonPath, rm = rngOf(61); for (let i = 0; i < M.dashes; i++) { const k = i / (M.dashes - 1), y = (M.from + (M.to - M.from) * k ** M.spread) * H, l = (M.len[0] + (M.len[1] - M.len[0]) * k) * W * (M.lenVary[0] + rm() * M.lenVary[1]), x = (M.x + (M.xEnd - M.x) * k + (rm() - 0.5) * 2 * M.jitter * (0.35 + k)) * W, bow = M.bow * l * (i % 3 ? 1 : -0.7);   /* 月影：离月亮越远越短、越淡、越稀，横向抖动，两种宽（N-08：等长等距像车道线） */
      g.strokeStyle = rgba(C.moonGlow, 0.95 - k * 0.55); g.lineWidth = M.widths[i % 2] * DPR; g.beginPath(); g.moveTo(x - l / 2, y); g.quadraticCurveTo(x, y - bow, x + l / 2, y + bow * 0.3); g.stroke(); } }
    g.restore();
    for (let i = 0; i < 3; i++) { g.strokeStyle = rgba(shade(C.shore, (i - 1) * 0.05), 0.55 - i * 0.12); g.lineWidth = (3.5 - i) * DPR; g.setLineDash([(4 + r() * 8) * DPR, (1 + r() * 3) * DPR]); g.stroke(water); } g.setLineDash([]);
    for (const h of LM.holes) { const p = path([h]); g.fillStyle = mixc(C.island, night ? '#203040' : C.page, 0.45); g.fill(p); g.save(); g.clip(p); dabs(g, W, H, 14, 17, [rgba(shade(C.island, -0.25), 0.6), rgba(shade(C.island, 0.1), 0.6)], 0.004, [Math.min(...h.map((q) => q[0])), Math.min(...h.map((q) => q[1])), Math.max(...h.map((q) => q[0])), Math.max(...h.map((q) => q[1]))]); g.restore(); }
    for (const s of LM.stripPolys) { const p = path([s.pts]); g.fillStyle = night ? shade(C.strip, -0.35) : C.strip; g.fill(p); g.strokeStyle = rgba(C.cut, 0.35); g.lineWidth = 0.8 * DPR; g.stroke(p);
      for (let i = 0; i < s.pts.length; i++) { const [a, b] = [s.pts[i], s.pts[(i + 1) % s.pts.length]], n = Math.floor(Math.hypot((b[0] - a[0]) * W, (b[1] - a[1]) * H) / (5 * DPR));
        for (let k = 0; k < n; k++) { const t = k / n; g.fillStyle = [rgba(shade(C.island, -0.15), 0.85), rgba(mixc(C.island, PCOL.willow, 0.6), 0.85), rgba(PCOL.persimmon, 0.7)][(i + k) % 3]; g.beginPath(); g.arc((a[0] + (b[0] - a[0]) * t) * W, (a[1] + (b[1] - a[1]) * t) * H, 1.5 * DPR, 0, 6.3); g.fill(); } } }
    g.strokeStyle = rgba(C.cut, 0.5); g.lineWidth = 1 * DPR; g.stroke(water);
    return cv; }
  const lakeDay = lakeCanvas(false); let lakeNight = null;
  // 纸件：挂在地标位置上（lm；三潭取三座的中点），离湖心由近到远排序（立起顺序）
  const LC = [(LM.box[0] + LM.box[2]) / 2, (LM.box[1] + LM.box[3]) / 2];
  const posOf = (q) => { let p = q.at; if (q.lm) { const a = LM.at[q.lm]; if (!a) throw new Error(`book.json：纸件 lm "${q.lm}" 不在 lakeMap.at 里`); p = Array.isArray(a[0]) ? [a.reduce((s, v) => s + v[0], 0) / a.length, a.reduce((s, v) => s + v[1], 0) / a.length] : a; } return [p[0] + (q.dx || 0), p[1] + (q.dy || 0)]; };
  /* 出口第 24 轮（两位评审：湖面上一块块褐影）：影子落在湖里就用湖水的深色 */
  const inRing = (ring, u, v) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [e, f] = ring[j]; if ((b > v) !== (f > v) && u < ((e - a) * (v - b)) / (f - b) + a) c = !c; } return c; };
  const overLake = (u, v) => LM.rings.some((r) => inRing(r, u, v)) && !LM.holes.some((r) => inRing(r, u, v));
  const footW = (k) => R.foot[k.replace(/\d+$/, '')] ?? R.foot._;   // 接地暗线占件宽多少：树只有树干那么宽（出口第 10 轮，两位评审：树下一道比树干宽的灰杠）
  function mkPops(list, parent, night = false) {
    return list.map((q, i) => { const [u, v] = posOf(q), w = q.size[0] * G.pw, h = PS && PS.at[q.kind] ? w * PS.at[q.kind][3] / PS.at[q.kind][2] : q.size[1] * G.ph, x = u * G.pw - w / 2, y = v * G.ph - h, onWater = R.castMid.some((m) => overLake(u + (h * R.castLen * m * Math.tan(R.castSkew * Math.PI / 180)) / G.pw, v - (h * R.castLen * m) / G.ph)), art = pieceArt(q.kind, w, h, { ...q, night, onWater }), tk = q.kind === 'moon' ? R.moonEdge : Math.max(1.2, R.edgeK * h), down = v * G.ph + h * R.downFit <= G.ph ? (R.downOf[q.kind] ?? R.down) : 0;
      const drift = el('div', `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform-style:preserve-3d;`, parent);
      const cast = el('div', `position:absolute;inset:0;transform-origin:50% 100%;transform:translateZ(0.2px) skewX(${-R.castSkew}deg) scaleY(0.001);--cs:${down > 90 ? -1 : 1};filter:blur(${Math.max(0.8, h * R.castBlur)}px);`, drift); if (q.kind !== 'moon') cast.appendChild(art.shadow);   /* 出口第 20 轮（甲：月影是山旁一块孤立的灰椭圆）：月亮不投影 */
      const contact = el('div', `position:absolute;left:${w * (1 - footW(q.kind)) / 2}px;top:${h - R.contactH / 2}px;width:${w * footW(q.kind)}px;height:${R.contactH}px;border-radius:50%;background:${rgba(new RegExp(R.wet).test(q.kind) ? (night ? C.nightWater : C.waterDeep) : C.cut, R.contactAlpha)};filter:blur(1.6px);opacity:0;transform:translateZ(0.3px);`, drift);
      const wrap = el('div', `position:absolute;inset:0;transform-origin:50% 100%;transform-style:preserve-3d;transform:translateZ(0.6px) rotateX(${-down}deg);--dn:${-down}deg;`, drift);
      const sway = el('div', 'position:absolute;inset:0;transform-origin:50% 100%;transform-style:preserve-3d;', wrap);
      { const [dx, dy, bl, al] = R.back.drop; art.back.style.filter = `drop-shadow(${dx}px ${dy}px ${bl}px ${rgba(C.cut, al)})`; }   /* 平躺时贴着页面的影子 */
      art.back.style.transform = `translateZ(${-tk - 0.3}px)`; sway.appendChild(art.back); art.edge.style.transform = `translateZ(${-tk}px)`; art.edge.classList.add('bk-edge'); sway.appendChild(art.edge); art.front.style.backfaceVisibility = 'hidden'; sway.appendChild(art.front);
      if (/^(willow|maple|ginkgo|reed|camphor|tallow|bamboo)/.test(q.kind)) sway.style.animation = `bk-sway ${R.sway * (0.85 + 0.15 * (i % 3))}s ease-in-out ${-i * 0.7}s infinite alternate both`;
      let day = null;
      const flats = [], kraftTop = (cv) => { const c = el('canvas', 'position:absolute;inset:0;width:100%;height:100%;display:block;backface-visibility:hidden;'); c.width = cv.width; c.height = cv.height; const g = c.getContext('2d'), FE = R.flatEdge, e = FE.px * DPR, dk = document.createElement('canvas'); dk.width = c.width; dk.height = c.height; const dg = dk.getContext('2d'); dg.drawImage(cv, 0, 0); dg.globalCompositeOperation = 'source-in'; dg.fillStyle = shade(C.kraft, -FE.dark); dg.fillRect(0, 0, c.width, c.height);
        for (let j = 0; j < 12; j++) g.drawImage(dk, e * Math.cos(j * Math.PI / 6), e * Math.sin(j * Math.PI / 6)); g.filter = FE.filter; g.drawImage(cv, 0, 0); g.filter = 'none'; g.globalCompositeOperation = 'source-atop'; g.fillStyle = shade(C.kraft, -FE.dark); g.fillRect(0, c.height - e * 1.4, c.width, e * 1.4); c.style.opacity = String(R.flatMix); c.style.transform = 'translateZ(0.2px)'; return c; };   /* 出口第 33 轮（E266）：正面朝上平躺的件（远山、月亮）盖一层和别的件背面同一种做法的牛皮纸版（深切边、压印、粘贴条），立起来时退掉 */
      if (night) { if (q.kind === 'moon') day = { moon: true }; else { const da = pieceArt(q.kind, w, h, { ...q, onWater, night: false, sil: false, lit: 0, win: null }); da.front.style.backfaceVisibility = 'hidden'; da.front.style.opacity = '0'; sway.appendChild(da.front); da.shadow.style.opacity = '0'; cast.appendChild(da.shadow); da.back.style.transform = `translateZ(${-tk - 0.5}px)`; da.back.style.opacity = '0'; sway.insertBefore(da.back, art.back.nextSibling);   /* 出口第 17 轮（E200，两位评审：再翻开时山是白天色、桥亭房子背面还是夜里的紫灰）：背面也备一张白天版，跟着天亮叠上来 */
        day = { back: da.back, front: da.front, shadow: da.shadow, nshadow: art.shadow }; if (!down) flats.push(kraftTop(da.back)); } }
      if (!down) flats.unshift(kraftTop(art.back)); for (const f of flats) sway.appendChild(f);
      if (q.drift) drift.style.animation = `bk-drift ${R.drift}s ease-in-out ${-i}s infinite alternate${q.drift < 0 ? ' reverse' : ''}`;
      return { q, flats, wrap, sway, drift, cast, contact, front: art.front, back: art.back, day, down, a: -down, a0: -down, order: q.first ? -1 : Math.hypot(u - LC[0], (v - LC[1]) * 1.4) }; }).sort((a, b) => a.order - b.order);
  }
  const popLayer = el('div', 'position:absolute;inset:0;transform-style:preserve-3d;', lf), pops = mkPops(BK.popups, popLayer); popLayer.id = 'book-pops'; leaf.id = 'book-leaf';
  const cpopLayer = el('div', 'position:absolute;inset:0;transform-style:preserve-3d;display:none;', lf), cpops = mkPops(BK.colophonPopups, cpopLayer, true);
  lf.appendChild(gutter('left')); const lfShade = el('div', turnShade('left'), lf);
  // 封面（正面：靛蓝封皮 + 题签 + 四眼线装；背面 = 打开后的右页：洒金衬纸上的书名页，收尾时换成尾页）
  const cover = el('div', pageBox(2 * L) + 'z-index:3;', stage), cf = el('div', face(paperBG(C.cover)), cover); cf.id = 'book-coverface'; { const tc = P.coverThick * G.pw, lay = (to) => `linear-gradient(to ${to}, ${shade(C.page, 0.02)} 0 22%, ${shade(C.edge, -0.12)} 22% 32%, ${shade(C.page, -0.05)} 32% 54%, ${shade(C.edge, -0.16)} 54% 62%, ${C.cover} 62% 100%)`; cf.style.transform = `translateZ(${tc}px)`; el('div', `position:absolute;left:0;top:0;width:${tc}px;height:100%;transform-origin:0 0;transform:rotateY(-90deg);background:${lay('right')};`, cover).className = 'book-coveredge'; el('div', `position:absolute;left:0;top:100%;width:100%;height:${tc}px;transform-origin:0 0;transform:rotateX(90deg);background:${lay('bottom')};`, cover).className = 'book-coveredge'; }   /* E402（甲：翻起的封面是零厚度的一片，左边书芯却有页叠）：外口和下沿各一条侧边——里衬纸、纸板、外面的靛蓝封皮 */ const cb = el('div', face(paperBG(C.endpaper) + 'transform:rotateY(180deg);'), cover);
  el('div', `position:absolute;top:0;bottom:0;right:0;width:${CV.spineBand * G.pw}px;background:linear-gradient(to right, ${rgba(C.coverDeep, 0.0)}, ${rgba(C.coverDeep, 0.85)});`, cf);
  { const lb2 = CV.label, lab = el('div', `position:absolute;left:${lb2.x * G.pw}px;top:${lb2.y * G.ph}px;width:${lb2.w * G.pw}px;height:${lb2.h * G.ph}px;${paperBG(C.label)}box-shadow:0 1px 2px ${rgba(C.cut, 0.35)};`, cf);
    el('div', `position:absolute;inset:${0.06 * lb2.w * G.pw}px;border:1px solid ${rgba(C.ink, 0.55)};outline:1px solid ${rgba(C.ink, 0.3)};outline-offset:2px;`, lab);
    const t = el('div', `position:absolute;left:0;right:0;top:${0.1 * lb2.h * G.ph}px;display:flex;justify-content:center;`, lab); el('div', `writing-mode:vertical-rl;font-family:${FONT};font-size:${lb2.font * G.pw}px;letter-spacing:0.15em;color:${rgba(C.ink, 0.9)};`, t).textContent = CV.title; }
  { const hx = (1 - CV.holeX) * G.pw, tw = Math.max(1.5, CV.threadW * G.pw); el('div', `position:absolute;left:${hx}px;top:0;bottom:0;width:${tw}px;background:${C.thread};opacity:0.9;`, cf);
    for (const y of CV.holes) { el('div', `position:absolute;left:${hx}px;top:${y * G.ph - tw / 2}px;width:${G.pw - hx}px;height:${tw}px;background:${C.thread};`, cf); el('div', `position:absolute;left:${hx - tw * 0.6}px;top:${y * G.ph - tw * 1.1}px;width:${tw * 2.2}px;height:${tw * 2.2}px;border-radius:50%;background:${C.coverDeep};`, cf); } }
  const R0 = TI.right * G.pw, colW = (f) => f * G.ph * 1.15;
  const sprinkle = flecks(cb, TI.flecks); frame(cb);
  const curlW = BK.open.curl[2] * G.pw, curl = el('div', `position:absolute;right:0;bottom:0;width:${curlW}px;height:${curlW}px;transform-origin:100% 100%;transform:scale(0.001);opacity:0;pointer-events:none;background:linear-gradient(to top left, ${C.surface} 0 50%, ${shade(C.endpaper, -0.16)} 50%, ${shade(C.endpaper, 0.02)} 100%);box-shadow:-2px -2px 4px ${rgba(C.keyShadow, 0.25)};clip-path:polygon(0 100%, 100% 0, 100% 100%, 0 100%);`, cb);
  const titleBox = el('div', 'position:absolute;inset:0;', cb), coloBox = el('div', 'position:absolute;inset:0;display:none;', cb); coloBox.id = 'book-colophon';
  vcol(titleBox, TI.main, TI.mainFont, R0, TI.top, 'font-weight:600;letter-spacing:0.18em;');
  const subR = R0 + colW(TI.mainFont) + TI.gap * G.pw; vcol(titleBox, TI.sub, TI.subFont, subR, TI.subTop, `color:${rgba(C.ink, 0.76)};letter-spacing:0.3em;`);
  { const s = TI.sealSize * G.ph, sl = sealArt(TI.seal, s, 13); sl.style.right = `${subR + TI.subFont * G.ph / 2 - s / 2}px`; sl.style.top = `${(TI.subTop + TI.subFont * [...TI.sub].length * 1.3 + 0.03) * G.ph}px`; sl.style.transform = 'rotate(-1.5deg)'; titleBox.appendChild(sl); }
  sprinkle(textRects(cb, titleBox));
  // 尾页：题名一列，空一列，统计竖排几列（中文数字，同一种楷体），"游毕"印在最后一列脚下（F-17）；页角"翻页续游"（F-18）
  const coloCols = [];
  vcol(coloBox, CO.main, CO.mainFont, R0, TI.top, 'font-weight:600;letter-spacing:0.18em;');
  const coloSeal = sealArt(CO.seal, TI.sealSize * G.ph * 0.85, 29); coloBox.appendChild(coloSeal);
  const contTab = txt(coloBox, CO.cont, CO.contFont * G.ph, `right:${frameK + 0.05 * G.pw}px;bottom:${frameK + 0.04 * G.pw}px;padding:0.35em 0.6em;background:${C.label};border:1px solid ${rgba(C.ink, 0.45)};box-shadow:1px 2px 3px ${rgba(C.keyShadow, 0.4)};letter-spacing:0.2em;opacity:0;`);
  function setColophon(lines) {
    for (const e of coloCols) e.remove(); coloCols.length = 0;
    let right = R0 + colW(CO.mainFont) + CO.statGap * G.ph, last = null, lastR = right;
    for (const s of lines) { last = vcol(coloBox, s, CO.statFont, right, CO.statTop, `color:${rgba(C.ink, 0.84)};letter-spacing:0.12em;`); coloCols.push(last); lastR = right; right += colW(CO.statFont) + CO.statGap * G.ph * 0.35; }
    const s = TI.sealSize * G.ph * 0.85; coloSeal.style.right = `${lastR + CO.statFont * G.ph / 2 - s / 2}px`;
    coloSeal.style.top = `${CO.statTop * G.ph + (last ? last.offsetHeight : 0) + 0.025 * G.ph}px`;
    sprinkle(textRects(cb, coloBox));   // 尾页的字换了：按新字框重洒（N-07：金屑压在「一」上）
  }
  const lines = ({ sec, mode, km, n }) => { const f = (tpl, o) => tpl.replace(/\{(\w+)\}/g, (_, k) => o[k]);
    const dur = sec >= 3600 ? f(CO.dur.h, { h: zhQ(Math.floor(sec / 3600)), m: zhQ(Math.floor(sec / 60) % 60) }) : sec >= 60 ? f(CO.dur.m, { m: zhQ(Math.floor(sec / 60)), s: zhQ(sec % 60) }) : f(CO.dur.s, { s: zhQ(sec) });
    const w = whenFn('now'), passage = w?.fixed ? f(CO.passage.fixed, { when: BK.when.labels[w.mood] || BK.when.labels._ }) : CO.passage.follow;
    return CO.lines.map((l) => f(l, { dur, mode: CO.modes[mode] || '', km: zhDec(km), n: zhNum(n), passage })); };
  cb.appendChild(gutter('right'));
  const cfShade = el('div', turnShade('left'), cf), cbShade = el('div', turnShade('right'), cb), coverDim = el('div', `position:absolute;inset:0;pointer-events:none;background:linear-gradient(to right, ${rgba(C.cut, P.coverDim[0])} 0%, ${rgba(C.cut, P.coverDim[1])} 26%, ${rgba(C.cut, P.coverDim[2])} 100%);`, cb);   /* E404（两位评审：掀起的封面和平放的书页一样亮，像拉斜的平面图）：立着的时候受光少，靠书脊再深一档；落平就没有了 */
  /* 立起的封面投在桌面上的影子（第 57–60 轮，两位评审连着四轮：方块、台阶、右边桌面没影子）：不再拿矩形横向拉伸，按主光真投。封面转到 deg 度时外口在 (−cos, 高 sin)，影子的外口再往右 light[0] × 高、往下 light[1] × 高，正好是一个平行四边形；
     贴书脊的一头和书影同高、同样实，离桌面越高越淡 */
  const CC = P.coverCast, castMat = (deg) => { const a = deg * Math.PI / 180, s = Math.sin(a), x = Math.max(0.001, CC.light[0] * s - Math.cos(a)); return `matrix(${x.toFixed(4)}, ${(CC.light[1] * s).toFixed(4)}, 0, 1, 0, 0)`; };
  const coverCast = el('div', `position:absolute;left:0;top:${-0.5 * G.ph - (SH.spread - SH.dy) * G.pw}px;width:${G.pw}px;height:${G.ph + 2 * SH.spread * G.pw}px;transform-origin:0 0;pointer-events:none;opacity:0;background:linear-gradient(to right, ${CC.fade.map(([u, a]) => `${rgba(C.keyShadow, a)} ${u * 100}%`).join(', ')});filter:blur(${G.pw * CC.blur}px);`, shadowBox); coverCast.id = 'book-covercast';

  // ---- 加载阶段：CSS 动画（合成线程）。纸件立起一次、不折回（F-06 / F-08）；立着时柳、枫轻摆，船漂
  const O = BK.open, T = P.tilt, TT = P.tiltTurn, HALF = G.pw / 2;
  const castAt = (deg) => { const bz = (t, a, b) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3; let lo = 0, hi = 1; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; (bz(m, 0.05, 1) < deg / 180 ? (lo = m) : (hi = m)); } return +(100 * bz(lo, 0.45, 0.25)).toFixed(1); };   /* 封面转到 deg 度时是动画的百分之几 */
  style.textContent = `
@keyframes bk-stage { 0%, ${P.openHold * 100}% { transform: translateY(${P.openDrop * G.ph}px) rotateX(${T}deg) scale3d(${P.openScale}, ${P.openScale}, ${P.openScale}) } 100% { transform: translateY(0px) rotateX(${T}deg) scale3d(1, 1, 1) } }   /* E404：scale() 只缩长宽、不缩高度，立起的封面按没缩小的高度顶出画面上沿 */
@keyframes bk-shift { 0%, ${P.openShift[0] * 100}% { translate: ${HALF * P.openScale}px 0 } ${P.openShift[1] * 100}%, 100% { translate: 0px 0 } }   /* E404（第 58 轮两位评审：开书那一刻书挤在右下、左边三分之一全空）：横移和推近分开走，封面一掀就往左让 */
@keyframes bk-cdim { from { opacity: 1 } to { opacity: 0 } }
@keyframes bk-ccast { 0%, ${castAt(CC.from)}% { transform: ${castMat(CC.from)}; opacity: 0 } ${[60, 75, 90, 105, 120, 135, 150, 165].map((d) => `${castAt(d)}% { transform: ${castMat(d)}; opacity: 1 }`).join(' ')} 100% { transform: ${castMat(180)}; opacity: 1 } }
@keyframes bk-cover { from { transform: translateZ(${2 * L}px) rotateY(0deg) } to { transform: translateZ(${2 * L}px) rotateY(180deg) } }
@keyframes bk-shadow { 0%, ${castAt(CC.join)}% { transform: scaleX(${kShadow}) } 100% { transform: scaleX(1) } }
@keyframes bk-bedge { 0%, ${castAt(CC.join)}% { transform: rotateX(-90deg) scaleX(0.5) } 100% { transform: rotateX(-90deg) scaleX(1) } }
@keyframes bk-curl { from { transform: scale(0.001); opacity: 0 } 30% { opacity: 1 } to { transform: scale(1); opacity: 1 } }
@keyframes bk-vis { from { visibility: hidden } to { visibility: visible } }
.bk-flat .bk-edge { visibility: hidden; }
@keyframes bk-riseF { 0% { transform: translateZ(0.6px) rotateX(0deg) } 78% { transform: translateZ(0.6px) rotateX(${-90 + R.over}deg) } 100% { transform: translateZ(0.6px) rotateX(-90deg) } }
@keyframes bk-rise { 0% { transform: translateZ(0.6px) rotateX(var(--dn)) } 78% { transform: translateZ(0.6px) rotateX(${-90 + R.over}deg) } 100% { transform: translateZ(0.6px) rotateX(-90deg) } }
@keyframes bk-flat { from { opacity: ${R.flatMix} } to { opacity: 0 } }
@keyframes bk-cast { from { opacity: 0; transform: translateZ(0.2px) skewX(0deg) scaleY(var(--cs)) } to { opacity: 1; transform: translateZ(0.2px) skewX(${-R.castSkew}deg) scaleY(${R.castLen}) } }
@keyframes bk-contact { from { opacity: 0 } to { opacity: 1 } }
@keyframes bk-sway { from { transform: rotateZ(${-R.swayDeg}deg) } to { transform: rotateZ(${R.swayDeg}deg) } }
@keyframes bk-drift { from { transform: translateX(${-R.driftPx * G.pw}px) } to { transform: translateX(${R.driftPx * G.pw}px) } }`;
  stage.style.animation = `bk-stage ${O.dur}s cubic-bezier(.4,.1,.4,1) ${O.delay}s both, bk-shift ${O.dur}s cubic-bezier(.4,.1,.4,1) ${O.delay}s both`;
  coverDim.style.animation = `bk-cdim ${O.dur}s cubic-bezier(.45,.05,.25,1) ${O.delay}s both`; coverCast.style.animation = `bk-ccast ${O.dur}s linear ${O.delay}s both`;
  cover.style.animation = `bk-cover ${O.dur}s cubic-bezier(.45,.05,.25,1) ${O.delay}s both`;
  shadow.style.animation = `bk-shadow ${O.dur}s linear ${O.delay}s both`; bedge.style.animation = `bk-bedge ${O.dur}s linear ${O.delay}s both`;
  curl.style.animation = `bk-curl ${O.curl[1]}s ease-in-out ${O.curl[0]}s infinite alternate both`;   // 加载久了（纸件都立好以后）右页页角一起一落：还在载入（N-15）
  const riseAt = O.delay + O.dur * R.after;
  const coverAt = (deg) => { const bz = (t, a, b) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3, want = deg / 180; let lo = 0, hi = 1;   // 封面曲线 cubic-bezier(.45,.05,.25,1)：解出转到 deg 度的时刻（秒）
    for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; (bz(m, 0.05, 1) < want ? (lo = m) : (hi = m)); } return O.delay + O.dur * bz(lo, 0.45, 0.25); };
  const clearAt = coverAt(O.popRiseDeg);   // 封面翻过 popRiseDeg 度以前，靠书脊的件一立起来就会从封面里顶出来（E172）→ 谁都不许更早
  { popLayer.style.animation = `bk-vis 0.001s step-end ${coverAt(O.popShowDeg)}s both`; }   // N-17（E080）：合着的封面下纸件层不画，封面掀开 popShowDeg 度后直接出现（不淡入）
  pops.forEach((p, i) => { const d = Math.max(clearAt, riseAt + i * R.stagger - (p.q.early || 0)), ease = 'cubic-bezier(.2,.7,.3,1)';
    p.wrap.style.animation = `${p.down ? 'bk-rise' : 'bk-riseF'} ${R.rise}s ${ease} ${d}s both`; p.cast.style.animation = `bk-cast ${R.rise}s ${ease} ${d}s both`; p.contact.style.animation = `bk-contact ${R.rise}s ${ease} ${d}s both`; for (const f of p.flats) f.style.animation = `bk-flat ${R.rise}s ${ease} ${d}s both`; });

  // ---- 模拟时钟驱动的部分（attach / close 之后）
  let H = null, live = false, busy = false, phase = 'load', t = 0, cbk = {}, e0 = 0, es0 = 0, sh0 = 0, dc = 0, done = false, flapped = false, revealed = false, input = false, night = 0;
  const zLeaf = (a) => (a < 90 ? L : 3 * L), zCover = (a) => (a < 90 ? 2 * L : L), S1 = G.vw / G.bw;
  function setStage(tilt, s, k, half = 0, drop = 0) { stage.style.transform = `translate3d(${(G.pw * s / 2) * k}px, ${drop}px, 0) rotateX(${tilt}deg) scale3d(${s}, ${s}, ${Math.min(1, s)}) translateX(${half}px)`; }
  let flatNow = false;
  function setFlat(f) { if (f === flatNow) return; flatNow = f; root.style.perspective = f ? 'none' : `${P.persp}px`; stage.style.transformStyle = f ? 'flat' : 'preserve-3d'; }   // 平面合成：只在书已放平、扉页已翻过去时（页按 z-index 叠）
  function setTurn(elm, z, ang, fS, bS, layers = []) { elm.style.transform = `translateZ(${z}px) rotateY(${ang}deg)`; elm.style.zIndex = String(Math.round(z / L) + 1); 
    const sa = Math.abs(Math.sin(ang * Math.PI / 180)).toFixed(3); fS.style.opacity = ang < 90 ? sa : '0'; bS.style.opacity = ang >= 90 ? sa : '0'; for (const l of layers) { l.style.visibility = ang < 90 - O.edgeHideDeg ? 'visible' : 'hidden'; const flat = ang > 90 - O.edgeFlatDeg; l.style.transform = flat ? `scaleZ(${O.edgeFlatK})` : ''; l.classList.toggle('bk-flat', flat); }   /* E256：快侧对时纸件压薄成贴在页上的一层（厚度会挤成锯齿，E222），跟着书页转到看不见才收，不再提前十几度整批消失 */ }
  /* 翻着的扉页在两边页上的影子：和封面影同一个算法（第 60 轮，两位评审：页下一大片粉褐色晕，没有形状）。影子外口 = 页外口往右 light × 高；页还在左边时影子缩在页底下靠书脊的一截，翻过去以后伸到右页 */
  const castEl = (side) => { const d = side === 'right'; return el('div', `position:absolute;pointer-events:none;opacity:0;top:${-G.ph / 2}px;height:${G.ph}px;width:${G.pw}px;left:${d ? 0 : -G.pw}px;transform-origin:${d ? '0' : '100%'} 50%;background:linear-gradient(to ${side}, ${P.cast.fade.map(([u, a]) => `${rgba(C.pageShadow, a)} ${u * 100}%`).join(', ')});`, stage); }, castR = castEl('right'), castL = castEl('left');
  const castLeaf = (a, soft) => { const r = a * Math.PI / 180, s = Math.abs(Math.sin(r)), tip = P.cast.light[0] * s - Math.cos(r); for (const [e, z, w] of [[castR, L, tip], [castL, 0, Math.max(-tip, P.cast.near * s)]]) { const on = !soft && s > 0.01 && w > 0.002;   /* soft：弯页自己投了影子（book-curl.js cast）；这两块只在没有 WebGL2 时用 */ e.style.opacity = String(clamp(s * 2)); e.style.visibility = on ? 'visible' : 'hidden'; e.style.transform = `translateZ(${z + 0.6}px) scaleX(${clamp(w).toFixed(4)})`; } };
  /* 出口第 38 轮（E276）：翻着的页是一张弯着的纸（book-curl.js）。两面各印成一张图：正面 = 湖图 + 折平的纸件 + 书脊暗，背面 = 题记那一页；折平的件跟着纸一起弯，不淡出 */
  const faceCv = () => { const c = el('canvas'); c.width = Math.round(G.pw * DPR); c.height = Math.round(G.ph * DPR); const g = c.getContext('2d'), fp = g.createPattern(fibreTile, 'repeat'); g.fillStyle = C.page; g.fillRect(0, 0, c.width, c.height); fp.setTransform(new DOMMatrix().scale(DPR / 2)); g.fillStyle = fp; g.fillRect(0, 0, c.width, c.height); g.scale(DPR, DPR); return [c, g]; };
  const gutterOn = (g, x0, x1) => { const q = g.createLinearGradient(x0, 0, x0 + (x1 - x0) * 0.08, 0); q.addColorStop(0, 'rgba(40,20,8,0.2)'); q.addColorStop(1, 'rgba(40,20,8,0)'); g.fillStyle = q; g.fillRect(0, 0, G.pw, G.ph); };
  let curlPage = null, frontKey = '';
  function printFront() { const night = cpopLayer.style.display !== 'none', key = night ? `n${Math.round(dawnK * 12)}` : 'd'; if (key === frontKey) return; frontKey = key;
    const [c, g] = faceCv(), op = (e) => (e.style.opacity === '' ? 1 : +e.style.opacity), [dx, dy, bl, al] = R.back.drop; g.drawImage(lakeDay, 0, 0, G.pw, G.ph); if (night && lakeNight) { g.globalAlpha = op(lakeNight); g.drawImage(lakeNight, 0, 0, G.pw, G.ph); g.globalAlpha = 1; }
    for (const p of night ? cpops : pops) { if (p.q.kind === 'moon') continue;   /* 放平的月亮收在远山后面，翻页的弯页上不印（E291） */ const x = p.drift.offsetLeft, y = p.drift.offsetTop, w = p.drift.offsetWidth, h = p.drift.offsetHeight; g.save(); g.translate(x, y + h);
      if (p.down > 90) { g.scale(1, -1); g.shadowColor = rgba(C.cut, al); g.shadowBlur = bl * 2 * DPR; g.shadowOffsetX = dx * DPR; g.shadowOffsetY = -dy * DPR; for (const [e, o] of [[p.back, 1], [p.day?.back, p.day?.back ? op(p.day.back) : 0]]) if (e && o > 0) { g.globalAlpha = o; g.drawImage(e, 0, -h, w, h); } }
      else for (const [e, o] of [[p.front, op(p.front)], [p.day?.front, p.day?.front ? op(p.day.front) : 0], ...p.flats.map((f) => [f, op(f)])]) if (e && o > 0) { g.globalAlpha = o; g.drawImage(e, 0, -h, w, h); }
      g.restore(); }
    gutterOn(g, G.pw, 0); curlPage.setFace(0, c); }
  const printBack = () => { const [c, g] = faceCv(), wash = lb.querySelector('canvas'), x = new XMLSerializer(), im = new Image(); g.drawImage(wash, wash.offsetLeft, wash.offsetTop, wash.offsetWidth, wash.offsetHeight); gutterOn(g, 0, G.pw); curlPage.setFace(1, c);
    im.onload = () => { g.drawImage(im, 0, 0, G.pw, G.ph); try { curlPage.setFace(1, c); } catch (e) { /* 有的浏览器不让读 SVG 里的字：背面只有淡印，不影响翻页 */ } };   /* 字和框线照 DOM 原样印（SVG 里放同一段 HTML），换手时字不跳 */
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${c.width}" height="${c.height}" viewBox="0 0 ${G.pw} ${G.ph}"><foreignObject width="${G.pw}" height="${G.ph}"><div xmlns="http://www.w3.org/1999/xhtml" style="position:relative;width:${G.pw}px;height:${G.ph}px">${x.serializeToString(lbFrame)}${x.serializeToString(lbInk)}</div></foreignObject></svg>`); };
  const drawCurl = (a) => { if (!curlPage) return false; if (a > 0 && a < 180) printFront(); const on = curlPage.draw(a); leaf.style.opacity = on ? '0' : ''; return on; };
  const turnLeaf = (a) => (leafAng = a, setTurn(leaf, zLeaf(a), a, lfShade, lbShade, [popLayer, cpopLayer]), castLeaf(a, drawCurl(a))), turnCover = (a) => { setTurn(cover, zCover(a), a, cfShade, cbShade); coverDim.style.opacity = clamp(1 - a / 180).toFixed(3); const k = clamp((a - 80) / 100); shadow.style.transform = `scaleX(${kShadow + (1 - kShadow) * k})`; bedge.style.transform = `rotateX(-90deg) scaleX(${0.5 + 0.5 * k})`; };
  function view(e, tilt) { viewE = e; setFlat(e >= P.flatAt); setStage(tilt * Math.max(0, 1 - e / P.flatAt), Math.exp(Math.log(S1) * e), e); shadow.style.opacity = String(1 - e); }   // 推近：前 flatAt 段里书放平，之后平面合成，图版逐像素（N-01）
  let moonUp = 0, moonDown = 0;   /* 天亮时月亮自己先落到山后，不等山倒（E421，第 67 轮两位评审：跟着山一起倒，被拉成蛋形还往上走） */
  function popAngles(list, a) { list.forEach((p, i) => { p.a = a(p, i); const k = Math.abs(Math.sin(p.a * Math.PI / 180)); p.wrap.style.transform = `translateZ(0.6px) rotateX(${p.a}deg)`; /* E259：影尖 = 纸尖落在页上的位置（cos）+ 影长 × 纸尖高度（sin）；平躺时影子正好压在件底下。原来只按立起程度算，快平了影子还那么长，山影越出页顶 */ const cy = Math.min(1, Math.cos(p.a * Math.PI / 180) + R.castLen * k), cx = R.castLen * k * Math.tan(R.castSkew * Math.PI / 180); p.cast.style.transform = `matrix3d(1,0,0,0,${(-cx).toFixed(4)},${cy.toFixed(4)},0,0,0,0,1,0,0,0,0.2,1)`; p.cast.style.opacity = Math.min(1, k * 4).toFixed(3); p.contact.style.opacity = k.toFixed(3); if (p.q.kind === 'moon') { const hl = list.find((h) => h.q.kind === R.moonBehind); if (!hl) throw new Error(`book.json：moonBehind "${R.moonBehind}" 不在尾页纸件里`); { const ha = a(hl, list.indexOf(hl)), hk = Math.abs(Math.sin(ha * Math.PI / 180)), up = smooth((hk - R.moonFrom) / (1 - R.moonFrom)) * (1 - moonDown); moonUp = up; p.a = ha; p.drift.style.transform = 'translateZ(-0.3px)';
      p.wrap.style.transform = `translateZ(0.6px) rotateX(${ha}deg) translate3d(${(p.drift.offsetWidth * R.moonSink[0] * (1 - up)).toFixed(1)}px,${(p.drift.offsetHeight * R.moonSink[1] * (1 - up)).toFixed(1)}px,0)`; for (const c of [p.front, p.back, ...p.flats]) c.style.clipPath = up < 0.999 ? `inset(0 0 ${(R.moonClip * (1 - up)).toFixed(1)}% 0)` : ''; } }   /* 月亮和远山同一个角度、立脚线在远山后面，沿自己的卡面往下抽：折到哪一步都在山后（E291，第 40 轮两位评审：升降途中挡在山前、下面带一根杆——原来沿页面往下挪，立脚线跑到了远山前面）；远山立到 moonFrom 以后才往上升 */ p.flats.forEach((f, j) => { f.style.opacity = (R.flatMix * (1 - k) * (j ? dayOn(dawnK) : 1)).toFixed(3); }); }); }
  function stopCss(list) { for (const p of list) { const m = new DOMMatrix(getComputedStyle(p.wrap).transform); let a = Math.atan2(m.m23, m.m22) * 180 / Math.PI; if (a > 1) a -= 360; p.a = clamp(a, -180, 0); p.a0 = p.a; p.flats.forEach((f) => { f.style.animation = 'none'; }); p.wrap.style.animation = p.cast.style.animation = p.contact.style.animation = 'none'; } popAngles(list, (p) => p.a0); }
  // 图版取样（N-01 残留，E081）：书还在透视里（flatAt 以前）时，Chrome 把整个 preserve-3d 上下文按低分辨率合成（实测图版清晰度只有真实画面的 0.3–0.5，
  //   先在 2D 里降采样也没用）。所以透视段图版不在 3D 上下文里画：量出图版四角此刻的屏幕位置，在 3D 上下文外面（plateFix，夜色层下面）放一张屏幕分辨率的画布，
  //   用 matrix3d 单应变换贴到这四个角上（单层直接按投影采样，不经低分辨率合成）；放平后（平面模式）回到图版自己的画布，整幅原分辨率
  const corners = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => el('div', `position:absolute;left:${u * 100}%;top:${v * 100}%;width:0;height:0;`, plate));
  const fixWrap = el('div', 'position:absolute;inset:0;pointer-events:none;', root), fix = el('canvas', 'position:absolute;left:0;top:0;transform-origin:0 0;display:none;outline:1px solid transparent;', fixWrap);
  root.insertBefore(fixWrap, nightEl); fix.id = 'book-platefix';
  curlPage = makeCurl({ root, stage, G, P, before: nightEl, zOf: (a) => L * (1 + 2 * smooth(a / 180)), edge: [1, 0.98, 0.94], rim: hex(mixc(C.pageCore, C.cut, P.curl.rimDark)).map((v) => v / 255), core: hex(C.pageCore).map((v) => v / 255), castCol: C.pageCast, rightZ: L }); if (curlPage) printBack();   /* 在图版画布上面、夜色层下面 */
  const halves = [el('canvas'), el('canvas')];
  function shrinkTo(cv, gl, w, h) {   // 逐级减半再高质量缩到 w × h（2D 画布缩小有多级取样，不成块）
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    let src = gl, sw = gl.width, sh = gl.height, k = 0;
    while (sw / 2 >= w) { const c = halves[k], nw = Math.round(sw / 2), nh = Math.round(sh / 2); if (c.width !== nw || c.height !== nh) { c.width = nw; c.height = nh; }
      const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(src, 0, 0, sw, sh, 0, 0, nw, nh); src = c; sw = nw; sh = nh; k ^= 1; }
    const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, sw, sh, 0, 0, w, h); }
  function homo(q, w, h) {   // 单位方形 → 四边形 q 的单应，换成 w × h 元素的 CSS matrix3d（列主序）
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, den = dx1 * dy2 - dx2 * dy1;
    const gg = den ? (dx3 * dy2 - dx2 * dy3) / den : 0, hh = den ? (dx1 * dy3 - dx3 * dy1) / den : 0;
    const a = x1 - x0 + gg * x1, b = x3 - x0 + hh * x3, d = y1 - y0 + gg * y1, e = y3 - y0 + hh * y3;
    return `matrix3d(${a / w},${d / w},0,${gg / w},${b / h},${e / h},0,${hh / h},0,0,1,0,${x0},${y0},0,1)`; }
  let leafAng = 0;
  /* E402（第 57 轮两位评审：图版像嵌进页里的屏幕）：图版是印在这张纸上的——压一层同一张纸的纤维、墨最深处也带一点纸色、上沿左沿一道压印的浅影；推近到 fade 之前退干净，和真实画面逐像素接上 */
  let viewE = 0;
  function printOn(cv) { const Q = P.platePrint, k = 1 - smooth(clamp(viewE / Q.fade)); if (k <= 0) return; const g = cv.getContext('2d'), W = cv.width, Hh = cv.height, u = W / G.bw; g.save();
    g.globalAlpha = Q.ink * k; g.fillStyle = C.page; g.fillRect(0, 0, W, Hh);
    const fp = g.createPattern(fibreTile, 'repeat'); fp.setTransform(new DOMMatrix().scale(Q.scale * u)); g.globalAlpha = Q.fibre * k; g.fillStyle = fp; g.fillRect(0, 0, W, Hh); g.globalAlpha = k;
    for (const [x0, y0, x1, y1, a] of [[0, 0, 0, Q.pressPx * u, Q.press], [0, 0, Q.pressPx * u, 0, Q.press * 0.8]]) { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, rgba(C.cut, a)); q.addColorStop(1, rgba(C.cut, 0)); g.fillStyle = q; g.fillRect(0, 0, W, Hh); }
    g.restore(); }
  function grab() { const gl = H.renderer.domElement;
    const useFix = !flatNow && leafAng > 92 && root.style.display !== 'none';
    if (!useFix && !flatNow) { fix.style.display = 'none'; const b0 = corners.map((c) => c.getBoundingClientRect()), wp = Math.hypot(b0[1].left - b0[0].left, b0[1].top - b0[0].top), w = Math.max(64, Math.min(gl.width, Math.ceil(wp * DPR / 32) * 32)); shrinkTo(p3c, gl, w, Math.round(w * gl.height / gl.width)); printOn(p3c); return; }   /* 出口第 18 轮（两位评审：再翻开时图版一块块锯齿）：整幅大图直接贴进透视页，浏览器缩小时不做平滑 → 先缩到屏幕上的大小 */
    if (!useFix) { fix.style.display = 'none'; if (p3c.width !== gl.width || p3c.height !== gl.height) { p3c.width = gl.width; p3c.height = gl.height; } p3c.getContext('2d').drawImage(gl, 0, 0); printOn(p3c); return; }
    const rr = root.getBoundingClientRect(), q = corners.map((c) => { const b = c.getBoundingClientRect(); return [b.left - rr.left, b.top - rr.top]; });
    const wq = Math.max(Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), Math.hypot(q[2][0] - q[3][0], q[2][1] - q[3][1])), w = Math.max(16, Math.min(gl.width, Math.ceil(wq * DPR * P.plateRes))), h = Math.max(2, Math.round(w * gl.height / gl.width));
    shrinkTo(fix, gl, w, h); if (night > 0) { const g = fix.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'darken'; g.globalAlpha = clamp(night / Math.max(0.01, BK.ending.night)); g.fillStyle = C.plateCap; g.fillRect(0, 0, w, h); g.restore(); }   /* 第 60 轮（两位评审：图版右上那团灯光像着火）：提亮（plateLift）会把灯和被照亮的树冲成一团橙白，先把每个通道封顶，提亮后正好是灯火色 */ printOn(fix); fix.style.width = `${w / DPR}px`; fix.style.height = `${h / DPR}px`; fix.style.transform = homo(q, w / DPR, h / DPR); fix.style.display = 'block'; }
  function flap(up) { try { H.sound?.flap?.({ size: BK.finale.flap, up }); } catch (e) { /* 声音没解锁：不响 */ } }
  // 夜里的辉光：月亮、亭子亮窗、三潭塔洞灯各一团（叠在正片叠底之上，用 screen 混合，不被夜色压暗；F-16）
  const hillsPop = cpops.find((p) => p.q.kind === 'hills'), moonPop = cpops.find((p) => p.q.kind === 'moon');
  const pin = (parent, u, v) => el('div', `position:absolute;left:${u * 100}%;top:${v * 100}%;width:0;height:0;`, parent);
  const bookPin = [pin(p3, 0, 0), pin(p3, 0, 1), pin(cb, 1, 0), pin(cb, 1, 1)];   /* 封面翻过去 180° 再加背面自己转 180°：cb 的 x = 1 边是书的右外缘 */
  const glows = cpops.filter((p) => p.q.kind === 'moon' || p.q.lit || p.q.glow).map((p) => { const gk = p.q.glow || BK.ending.glow[p.q.kind === 'moon' ? 'moon' : 'lit']; return { p, el: el('div', 'position:absolute;pointer-events:none;mix-blend-mode:screen;opacity:0;border-radius:50%;', root), g: gk, cyK: gk[2] ?? (p.q.kind === 'moon' ? 0.3 : 0.6), c: p.q.kind === 'moon' ? C.moonGlow : PCOL.lampLight }; });
  /* 出口第 36 轮（E274，甲：尾页红枫、竹子伸出书页的部分沿页边突然变黑）：夜色只按书页的形状换成纸的淡紫灰，伸出页外的立件落在桌面的藏青里。给每个伸出页外的件按它自己的外形补一块纸的夜色 */
  const outMask = cpops.filter((p) => p.q.kind !== 'moon').map((p) => ({ p, pins: [pin(p.front.parentNode, 0, 0), pin(p.front.parentNode, 1, 0), pin(p.front.parentNode, 1, 1), pin(p.front.parentNode, 0, 1)], el: null }));
  function nightOver(q, mx, my, far, ML, lit, papC) {
    const inside = (x, y) => { let s = 0; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], c = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]); if (c && s && Math.sign(c) !== s) return false; if (c) s = Math.sign(c); } return true; };
    for (const o of outMask) { const c = o.pins.map((e) => { const b = e.getBoundingClientRect(); return [b.left, b.top]; }), on = Math.abs(Math.sin(o.p.a * Math.PI / 180)) > 0.1 && !c.every(([x, y]) => inside(x, y));
      if (!on) { if (o.el) o.el.style.display = 'none'; continue; }
      const w = o.p.front.offsetWidth, h = o.p.front.offsetHeight;
      if (!o.el) { const m = `url(${o.p.front.toDataURL()})`; o.el = el('div', `position:absolute;left:0;top:0;width:${w}px;height:${h}px;transform-origin:0 0;-webkit-mask:${m} 0 0 / 100% 100% no-repeat;mask:${m} 0 0 / 100% 100% no-repeat;`, nightEl); o.el.className = 'book-nightover'; }
      const d = Math.hypot((c[0][0] + c[2][0]) / 2 - mx, (c[0][1] + c[2][1]) / 2 - my) / far, k1 = clamp((d - ML[0]) / (ML[1] - ML[0])), k2 = clamp((d - ML[1]) / (ML[2] - ML[1]));   /* 和书页上同一圈月光渐变，取件中心那一点 */
      Object.assign(o.el.style, { display: 'block', transform: homo(c, w, h), background: d < ML[1] ? `color-mix(in srgb, ${papC} ${(k1 * 100).toFixed(1)}%, ${lit})` : `color-mix(in srgb, ${C.nightPaperFar} ${(k2 * 100).toFixed(1)}%, ${papC})` }); } }
  function setNight(k) { night = k; const kn = clamp(k / Math.max(0.01, BK.ending.night)); nightEl.style.opacity = kn.toFixed(3); fix.style.filter = kn > 0 ? `brightness(${(1 + BK.ending.plateLift * kn).toFixed(3)}) saturate(${(1 - BK.ending.plateDesat * kn).toFixed(3)}) contrast(${(1 + BK.ending.plateCrisp * kn).toFixed(3)})` : 'none';   // 夜（F-16）：正片叠底一层饱和靛蓝，四角压暗；尾页（右页）落一片月光，字和纸的对比留够
    if (kn <= 0) shadowBox.style.opacity = SH.alpha;
    if (kn > 0) {   // 书的外轮廓（左页外缘两角 + 右页外缘两角，3D 投影后）里是纸：淡紫灰，月亮一侧最亮、往远角渐暗；轮廓外是海军蓝桌面
      const pt = (e) => { const b = e.getBoundingClientRect(); return [b.left, b.top]; }, q = [pt(bookPin[0]), pt(bookPin[2]), pt(bookPin[3]), pt(bookPin[1])];
      const mp = moonPop ? moonPop.drift.getBoundingClientRect() : null, mx = mp ? mp.left + mp.width / 2 : (q[0][0] + q[1][0]) / 2, my = mp ? mp.top : q[0][1];
      const far = Math.max(...q.map(([x, y]) => Math.hypot(x - mx, y - my)));
      { const e = bedge.getBoundingClientRect(); q.splice(3, 0, [q[2][0], Math.max(q[2][1], e.bottom)], [q[3][0], Math.max(q[3][1], e.bottom)]); }   /* 下沿的书口纸边也是纸（出口第 12 轮：原来被书外的藏青压成饱和蓝） */
      const mUp = moonPop ? Math.abs(Math.sin(moonPop.a * Math.PI / 180)) : 1, ML = BK.ending.moonLight.map((v, i) => BK.ending.airLight[i] + (v - BK.ending.airLight[i]) * mUp), litC = mixc(C.nightAir, C.nightLit, mUp), papC = mixc(C.nightCool, C.nightPaper, mUp), farC = mixc(C.nightCoolFar, C.nightPaperFar, mUp);   /* 第 46 轮（甲：合书时像台灯的奶油光）：月亮没立起来时纸面也是冷的，E325 */   /* 出口第 45 轮（两位评审：合书时整页发灰，看不出光从哪边来）：月亮还没立起来也有一片冷白月光从书的上方斜下来，月亮立起来再转暖 */   /* 出口第 39 轮（甲：合书时右页上方一块黄光没有来源）：月亮立起来多少，月光就亮多少 */
      shadowBox.style.opacity = SH.alpha * (1 - BK.ending.dayShadowOut * kn * (1 - mUp));   /* 白天的暖棕书影入夜时退掉，换成夜色层的藏青影；不退的话两层叠成灰棕（第 62 轮两位评审） */
      nightOut.style.background = deskNight(mUp); nightInBox.style.filter = mUp < 0.99 ? `drop-shadow(${BK.ending.nightCast.at[0]}px ${BK.ending.nightCast.at[1]}px ${BK.ending.nightCast.blur}px ${rgba(C.nightCastCol, BK.ending.nightCast.alpha * (1 - mUp))})` : 'none';   /* 第 61 轮（乙：书页还是亮灰紫、桌面已是深夜，像自己发光）：月亮没立起来时桌面淡一档、书页深一档，书的右下留一道影子 */
      nightOver(q, mx, my, far, ML, litC, papC);
      { const cx = q.reduce((s, a) => s + a[0], 0) / q.length, cy = q.reduce((s, a) => s + a[1], 0) / q.length; for (const a of q) { a[0] += Math.sign(a[0] - cx) * BK.ending.nightGrow; a[1] += Math.sign(a[1] - cy) * BK.ending.nightGrow; } }   /* 出口第 36 轮（两位评审：右页上沿一条蓝线）：页边半个像素落在藏青里，外扩一点盖住 */
      nightIn.style.clipPath = `polygon(${q.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
      /* 图版里那盏灯的光不画到纸上：印出来的图照不亮旁边的纸（E418，画过四轮，每轮都像污渍） */
      const moonlit = (cs) => `radial-gradient(circle ${far.toFixed(0)}px at ${mx.toFixed(1)}px ${my.toFixed(1)}px, ${cs.map((c, i) => `${c} ${ML[i] * 100}%`).join(', ')})`;   /* 压纸纤维的那层也走同一圈月光，不然一整块平色把明暗盖掉 */
      nightIn.style.background = `${moonlit([litC, papC, farC].map((c) => rgba(c, BK.ending.fibreVeil * (1 - mUp))))}, url(${nightFibreURL}) 0 0/${PP.tile / 2 * BK.ending.fibreK}px, ${moonlit([litC, papC, farC])}`;
      { const up = leafAng > 1 && leafAng < 179; nightLeaf.style.display = up ? 'block' : 'none'; if (up) { const cv = nightLeaf, src = curlPage?.cv; if (!src || src.style.display === 'none') cv.style.display = 'none'; else { if (cv.width !== src.width || cv.height !== src.height) { cv.width = src.width; cv.height = src.height; } const g = cv.getContext('2d'), k = src.width / G.vw, q2 = g.createRadialGradient(mx * k, my * k, 0, mx * k, my * k, far * k); ML.forEach((m, j) => q2.addColorStop(m, [litC, papC, farC][j])); g.globalCompositeOperation = 'copy'; g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = q2; g.fillRect(0, 0, cv.width, cv.height); } } }   /* 出口第 37 轮（两位评审：合书时翻起的页后面一块亮蓝）：翻着的页超出书页那一角也是纸 */
      if (moonPop) { const r = moonPop.front.getBoundingClientRect(), W = moonPop.q.size[0] * G.pw, Hh = moonPop.q.size[1] * G.ph, R = Math.min(W * 0.48, Hh * 0.46), kx = r.width / W, ky = r.height / Hh, up = Math.abs(Math.sin(moonPop.a * Math.PI / 180)) > 0.3;   /* 圆片在件里的位置同 DRAW.moon */
        Object.assign(nightMoon.style, { display: up ? 'block' : 'none', left: `${r.left + r.width / 2 - R * kx}px`, top: `${r.top + 2 * ky}px`, width: `${2 * R * kx}px`, height: `${2 * R * BK.moonPath.tall * ky}px`, background: C.nightLit }); } }
    for (const o of glows) { const up = Math.abs(Math.sin(o.p.a * Math.PI / 180)); o.el.style.opacity = (up * kn * (o.p.day && !o.p.day.moon ? nightOn(dawnK) : 1)).toFixed(3); if (up <= 0) continue;
      const r = o.p.front.getBoundingClientRect(), rr = Math.max(r.width, r.height) * o.g[0], cx = r.left + r.width / 2, cy = r.top + r.height * o.cyK;
      if (o.p.q.kind === 'moon' && hillsPop) { const hr = hillsPop.front.getBoundingClientRect(), y0 = hr.top + hr.height * 0.18 - (cy - rr), y1 = hr.top + hr.height * 0.42 - (cy - rr), m = `linear-gradient(to bottom, #000 ${y0.toFixed(1)}px, transparent ${y1.toFixed(1)}px)`; o.el.style.maskImage = o.el.style.webkitMaskImage = m; }   /* 月亮在山后：辉光不提亮远山卡（N-09） */
      Object.assign(o.el.style, { left: `${cx - rr}px`, top: `${cy - rr}px`, width: `${2 * rr}px`, height: `${2 * rr}px`, background: `radial-gradient(circle, ${rgba(o.c, o.g[1])}, ${rgba(o.c, o.g[1] * 0.25)} 35%, ${rgba(o.c, 0)} 70%)` }); } }
  const onInput = () => { if (phase === 'hold') input = true; };
  addEventListener('keydown', onInput); addEventListener('pointerdown', onInput);

  function attach(h, callbacks = {}) {   // 世界建好：从 CSS 动画此刻的位置接手（模拟时钟）
    H = h; cbk = callbacks; busy = true; phase = 'finale'; t = 0; live = true; flapped = false; revealed = false;
    const mc = new DOMMatrix(getComputedStyle(cover).transform); let th = Math.atan2(mc.m31, mc.m11) * 180 / Math.PI; if (th < -90) th += 360;   // 翻到 180° 时数值可能是 -180
    e0 = clamp(th / 180); if ((performance.now() - T0) / 1000 >= O.delay + O.dur) e0 = 1;
    es0 = e0 >= 1 ? 1 : clamp((new DOMMatrix(getComputedStyle(stage).transform).m11 - P.openScale) / (1 - P.openScale));   /* 镜头比封面晚动（openHold）：各从此刻的位置接手 */
    dc = (1 - e0) * O.dur * 0.7;
    stopCss(pops); sh0 = parseFloat(getComputedStyle(stage).translate) || 0; stage.style.translate = `${sh0}px 0`; stage.style.animation = cover.style.animation = shadow.style.animation = bedge.style.animation = coverDim.style.animation = coverCast.style.animation = 'none'; coverCast.style.opacity = 0; curl.style.display = 'none';
    popLayer.style.animation = 'none'; popLayer.style.visibility = 'visible';   // E083：加载时的显隐动画（fill both）会一直压住 setTurn 写的 visibility，扉页翻过 90° 后平躺纸件透过背面画出来
    H.renderHooks.push(() => { if (live) grab(); });
    H.onStep((time, dt) => tick(dt));
    tick(0);
  }
  function close(text, callbacks = {}) {   // 收尾：真实画面缩回图版、书斜回桌上入夜，扉页翻回来盖住，右页换成尾页
    if (busy || !H) return false;
    cbk = callbacks; busy = true; phase = 'close'; t = 0; live = true; flapped = false; revealed = false; input = false; grab();
    root.style.display = 'block'; titleBox.style.display = 'none'; coloBox.style.display = 'block'; setColophon(text); contTab.style.opacity = '0'; caption.textContent = cap(CO.plateCaption, 'now');
    if (!lakeNight) { lakeNight = lakeCanvas(true); lf.insertBefore(lakeNight, lakeDay.nextSibling); }   // 夜版叠在日版上面：天亮时淡出
    popLayer.style.display = 'none'; cpopLayer.style.display = 'block'; setDawn(0); lakeNight.style.display = 'block'; lakeNight.style.opacity = '1'; popAngles(cpops, (p) => -p.down);
    turnCover(180); turnLeaf(180); view(1, T); setNight(0);
    return true;
  }
  const DS = BK.ending.dawnSwap, dayOn = (k) => smooth(k / DS[0]), nightOn = (k) => 1 - smooth((k - DS[1]) / (DS[2] - DS[1]));
  let dawnK = 0;
  function setDawn(k) { dawnK = k;   // N-21：天亮 k（0 夜 → 1 白天）：白天版正面叠上来、投影换成琥珀色；月亮淡掉
    for (const p of cpops) { const d = p.day; if (!d) continue; if (d.moon) continue;   /* 月亮和别的纸件一样折下去，不淡出（出口第 10 轮） */
      const kd = dayOn(k), kn = nightOn(k);   /* 白天版先叠上来，夜版（连亮窗）在前段就退掉：白天版亭子柱间透空，挡不住夜版亮窗（出口评审乙 M9 / 甲 14） */
      d.front.style.opacity = kd.toFixed(3); d.back.style.opacity = kd.toFixed(3); p.front.style.opacity = kn.toFixed(3); const ks = clamp(k / BK.ending.dawnLight); d.shadow.style.opacity = ks.toFixed(3); d.nshadow.style.opacity = (1 - ks).toFixed(3); } }   /* 影子和天光同一步换成白天的暖棕：纸件天亮后还站着，影子留着夜里的蓝灰就穿帮（E421） */
  function finish() { moonDown = 0; root.style.display = 'none'; fix.style.display = 'none'; live = false; busy = false; phase = 'idle'; done = true; setNight(0); setFlat(false); caption.textContent = cap(TI.plateCaption, 'start'); if (lakeNight) lakeNight.style.display = 'none'; const f = cbk.onDone; cbk = {}; f?.(); }
  let zoomK = 0; function openLeaf(t0, tilt0) {   // 扉页翻开（书同时放平到 tiltTurn：图版压扁 < 2%，F-10）→ 露出图版（翻到 revealAt 时世界开始一圈圈立起）→ 推近到图版和画面重合
    const F = BK.finale, kt = clamp((t - t0) / F.turn), tilt = tilt0 + (TT - tilt0) * easeIO(kt);
    if (kt > 0 && !flapped) { flapped = true; flap(true); }
    const tz = t0 + F.zoomAt, kz = t >= tz ? clamp((t - tz) / F.zoom) : 0; zoomK = kz;
    view(easeIO(kz), tilt); turnLeaf(180 * easeIO(kt));   /* 先摆镜头再画弯页：弯页按书台此刻的位置投影，反过来会慢一帧，推近时和书错开近 10 像素、书脊处冒出小尖角（E413） */
    if (kt >= F.revealAt && !revealed) { revealed = true; cbk.onReveal?.(); }
    if (kz >= 1) finish();
    return kt;
  }
  function tick(dt) {
    if (!busy) return; t += dt; const F = BK.finale, E = BK.ending;
    if (phase === 'finale') {
      const e = dc > 0 ? e0 + (1 - e0) * smooth(t / dc) : 1, es = dc > 0 ? es0 + (1 - es0) * smooth(t / dc) : 1, t0 = Math.max(F.turnAt, dc, F.fold);
      turnCover(180 * e); popAngles(pops, (p) => p.a0 - (p.down + p.a0) * smooth(t / F.fold));   /* 折回开场那个姿势（往前倒、纸背朝上）：正面朝上平躺从 44° 看和立着一样，评审读成没折平（出口第 10 轮） */
     
      if (t < t0) { setStage(T, P.openScale + (1 - P.openScale) * es, 0, 0, P.openDrop * G.ph * (1 - es)); stage.style.translate = `${sh0 * (es0 < 1 ? (1 - es) / (1 - es0) : 1 - smooth(t / Math.max(0.01, dc)))}px 0`; } else { stage.style.translate = 'none'; openLeaf(t0, T); }
    } else if (phase === 'close') {
      view(1 - easeIO(t / E.out), T);
      const kt = clamp((t - E.turnAt) / E.turn); if (kt > 0 && !flapped) { flapped = true; flap(false); }
      turnLeaf(180 * (1 - easeIO(kt))); setNight(E.night * smooth(t / E.out));   /* 先转页再铺夜色：夜色按页的轮廓剪，反过来会慢一帧、页边露蓝 */
      if (kt >= 1) { live = false; flapped = false; cbk.onCovered?.(); caption.textContent = cap(TI.plateCaption, 'start'); phase = 'hold'; t = 0; }   // 扉页盖住时世界回到起点（午后）：图版下面的图注跟着换（N-02）
    } else if (phase === 'hold') {
      popAngles(cpops, (p, i) => -p.down + (p.down - 90) * smooth((t - i * E.stagger) / E.rise)); setNight(E.night);
      if (t >= E.hold && cbk.wait) contTab.style.opacity = '1';
      if (t >= E.hold && (!cbk.wait || input || t >= E.waitMax)) { phase = 'reopen'; t = 0; live = true; contTab.style.opacity = '0'; for (const p of cpops) p.a0 = p.a; }
    } else if (phase === 'reopen') {
      moonDown = smooth((t - E.moonset[0]) / (E.moonset[1] - E.moonset[0])); popAngles(cpops, (p) => p.a0 - (p.down + p.a0) * smooth((t - E.foldFrom - E.foldWave * clamp((p.drift.offsetTop + p.drift.offsetHeight) / G.ph)) / E.foldEach));   /* 天先亮，纸件还站着；翻页前从后排到前排依次倒下（E421，第 66 轮两位评审：0.45 秒就全压平，翻页前半秒多左页一动不动，像倒贴的贴纸页） */
      const kd = smooth(t / E.dawn); if (lakeNight) lakeNight.style.opacity = (1 - smooth(t / E.dawn / E.dawnLight)).toFixed(3); /* 出口第 39 轮（两位评审：天亮了湖上还留着月光横条）：和夜色同一条进度退 */ setDawn(kd);   // 先天亮：夜色退、小湖页换回日版（N-02：书的光跳回白天，翻着的页还是夜湖）
      openLeaf(Math.max(E.foldFrom + E.foldWave + E.foldEach, E.dawn * E.dawnTurn), T); if (busy) setNight(E.night * (1 - smooth(t / E.dawn / E.dawnLight)));   /* 先提亮，再换色（出口第 31 轮） */
    }
  }
  // 版面检查（F-11：文字不出边框）：每个 .bk-t（字、印）的版面盒（offset*，不受 3D 变换影响）要在它那页的内框里；第三页没有边框，就在页内
  function audit() {
    const out = []; let n = 0;
    for (const [name, pg, fr] of [['书名页 / 尾页', cb, true], ['扉页背面', lb, true], ['第三页', p3, false]]) {
      const inset = fr ? frameK + 1 : 0, boxes = [];
      for (const e of pg.querySelectorAll('.bk-t')) { if (e.offsetParent === null) continue; let x = 0, y = 0, q = e; while (q && q !== pg) { x += q.offsetLeft; y += q.offsetTop; q = q.offsetParent; } n++;
        const w = e.offsetWidth, h = e.offsetHeight; boxes.push([e, x, y, w, h]); if (x < inset - 0.5 || y < inset - 0.5 || x + w > G.pw - inset + 0.5 || y + h > G.ph - inset + 0.5) out.push(`${name}「${(e.textContent || '印').slice(0, 8)}」 ${Math.round(x)},${Math.round(y)} ${Math.round(w)}×${Math.round(h)} 出了${fr ? '内框' : '页'}`); }
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const [a, ax, ay, aw, ah] = boxes[i], [b, bx, by, bw, bh] = boxes[j];   // 同一页上两块字 / 印互相压（"翻页续游"压"游毕"印）
        if (a.contains(b) || b.contains(a)) continue; const ox = Math.min(ax + aw, bx + bw) - Math.max(ax, bx), oy = Math.min(ay + ah, by + bh) - Math.max(ay, by);
        if (ox > 1 && oy > 1) out.push(`${name}「${(a.textContent || '印').slice(0, 6)}」和「${(b.textContent || '印').slice(0, 6)}」互相压 ${Math.round(ox)}×${Math.round(oy)}`); } }
    for (const [name, list] of [['开场纸件', pops], ['收尾纸件', cpops]]) for (const p of list) { n++; const x = p.drift.offsetLeft, y = p.drift.offsetTop, w = p.drift.offsetWidth, h = p.drift.offsetHeight;
      if (x < -0.5 || y < -0.5 || x + w > G.pw + 0.5 || y + h > G.ph + 0.5) out.push(`${name}「${p.q.kind}${p.q.lm ? ' ' + p.q.lm : ''}」折平 ${Math.round(x)},${Math.round(y)} ${Math.round(w)}×${Math.round(h)} 出了页`); }
    return { n, out };
  }
  // 载完成前改窗口大小：整本书按新尺寸重建太麻烦，直接按比例缩放（推近换手只在没改过大小时逐像素对齐，改过就在换手时多一次轻微跳变）
  addEventListener('resize', () => { const k = innerWidth / G.vw; root.style.transform = k !== 1 ? `scale(${k})` : ''; });
  const painted = new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => res(Math.round(performance.now())))));
  const printTone = (kind) => { const p = [...pops, ...cpops].find((q) => q.q.kind === kind && !q.q.sil && !q.q.lit); if (!p) return null; const cv = p.front, d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0, y = 0;   /* 检查用：件正面不透明像素的平均亮度（E082） */
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 250) { n++; y += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; } return n ? y / n : null; };
  const litRect = (kind) => { const p = cpops.find((q) => q.q.kind === kind && q.q.lit); if (!p) return null; const r = p.front.getBoundingClientRect(); return [r.left, r.top, r.width, r.height, Math.abs(p.a) / p.down, +(p.front.style.opacity || 1)]; };   /* 检查用：尾页亮窗件的屏幕框（E084） */
  return { get curl() { return curlPage; }, setWhen: (fn) => { whenFn = fn; caption.textContent = cap(TI.plateCaption, 'start'); }, painted, attach, close, lines, audit, printTone, litRect, moonUp: () => moonUp, folded: () => cpops.filter((p) => p.down > 90).map((p) => Math.abs(p.a) / p.down), root, get leaf() { return leafAng; }, get zoomK() { return zoomK; }, get busy() { return busy; }, get live() { return live; }, get phase() { return phase; }, get done() { return done; }, get night() { return night; }, G };
}
