// 小贴图拼大图（出口第 9 轮，用户要求解决卡顿）：每张纸卡的印刷原来各占一张贴图（湖景 600 张以上，大半不到 64 像素，正反两面同一张画布还各传一次）。
// 这里把它们画进几张大图：原来的 Texture 对象不换，只换图源（three 按图源共用显卡贴图）和 repeat / offset，几何、材质、画法都不动。
import * as THREE from 'three';

/** 每张图占 CELL 的整数倍，四周 PAD 像素用边缘颜色铺满：缩小到第 4 级（1/16）之前不会混进邻居的颜色。 */
const PAGES = {};   // 参数在 constants.json texPages，场景启动时 setPages 给进来
export const setPages = (p) => Object.assign(PAGES, p);
const done = new WeakSet(), kept = [];   // kept：原画布留着引用——几百张画布一起被回收时浏览器要停几十毫秒（12-12 卡顿根因）
const stats = { packed: 0, pages: 0 };
export const pageStats = () => ({ ...stats });
export const isPaged = (t) => done.has(t);

const wild = new WeakSet();   // 有几何取色超出这张图的（原来靠边缘拉伸）：拼页会取到邻居，不拼
const fits = (t) => { if (wild.has(t)) return false; const c = t && t.image; return c && !done.has(t) && t.isCanvasTexture && t.flipY && !t.rotation && t.center.x === 0 && t.center.y === 0 && t.wrapS === THREE.ClampToEdgeWrapping && t.wrapT === THREE.ClampToEdgeWrapping && typeof c.getContext === 'function' && c.width > 0 && Math.max(c.width, c.height) <= PAGES.maxSide; };

/** 一批贴图拼页（还没传上显卡的）。同一张画布只画一次。 */
export function packTextures(list) {
  const { size, cell, pad, maxSide } = PAGES, groups = new Map(); void maxSide;
  for (const t of new Set(list)) if (fits(t)) { const k = [t.colorSpace, t.anisotropy, t.minFilter, t.magFilter, t.generateMipmaps].join('|'); (groups.get(k) || groups.set(k, []).get(k)).push(t); }
  for (const ts of groups.values()) {
    const by = new Map(); for (const t of ts) (by.get(t.image) || by.set(t.image, []).get(t.image)).push(t);
    if (by.size < 2) continue;
    const up = (v) => Math.ceil((v + pad * 2) / cell) * cell, items = [...by].map(([c, tx]) => ({ c, tx, w: up(c.width), h: up(c.height) })).sort((a, b) => b.h - a.h || b.w - a.w);
    let page = null; const flush = () => { if (page) paint(page); page = null; };
    for (const q of items) {   // 按高度排好后一行一行摆
      if (page && page.x + q.w > size) { page.x = 0; page.y += page.row; page.row = 0; }
      if (page && page.y + q.h > size) flush();
      if (!page) page = { x: 0, y: 0, row: 0, w: 0, list: [] };
      q.x = page.x; q.y = page.y; page.x += q.w; page.row = Math.max(page.row, q.h); page.w = Math.max(page.w, page.x); page.list.push(q);
    }
    flush();
  }
}
const pot = (v) => 2 ** Math.ceil(Math.log2(Math.max(16, v)));
function paint(page) {
  const { pad } = PAGES, W = pot(page.w), Hh = pot(page.y + page.row), cv = document.createElement('canvas'); cv.width = W; cv.height = Hh;
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const src = new THREE.CanvasTexture(cv).source;
  for (const q of page.list) {
    const { c, w, h } = q, cw = c.width, ch = c.height, x = q.x + pad, y = q.y + pad, rx = w - pad - cw, ry = h - pad - ch;   // rx / ry：右边、下边要铺满的宽度
    g.drawImage(c, x, y);
    g.drawImage(c, 0, 0, 1, ch, q.x, y, pad, ch); g.drawImage(c, cw - 1, 0, 1, ch, x + cw, y, rx, ch);
    g.drawImage(c, 0, 0, cw, 1, x, q.y, cw, pad); g.drawImage(c, 0, ch - 1, cw, 1, x, y + ch, cw, ry);
    g.drawImage(c, 0, 0, 1, 1, q.x, q.y, pad, pad); g.drawImage(c, cw - 1, 0, 1, 1, x + cw, q.y, rx, pad);
    g.drawImage(c, 0, ch - 1, 1, 1, q.x, y + ch, pad, ry); g.drawImage(c, cw - 1, ch - 1, 1, 1, x + cw, y + ch, rx, ry);
    for (const t of q.tx) {
      t.source = src; t.repeat.set(t.repeat.x * cw / W, t.repeat.y * ch / Hh); t.offset.set((x + t.offset.x * cw) / W, 1 - (y + ch) / Hh + t.offset.y * ch / Hh);
      t.needsUpdate = true; done.add(t); stats.packed++;
    }
    kept.push(c);
  }
  stats.pages++;
}
/** 这个网格取色有没有超出贴图（留 PAD 的一半）。只看用到这个材质的那几组三角形。 */
const seenUv = new WeakMap();
function reach(o) {
  const uv = o.geometry && o.geometry.attributes.uv; if (!uv) return;
  const ms = [].concat(o.material), grs = Array.isArray(o.material) ? o.geometry.groups : [{ start: 0, count: Infinity, materialIndex: 0 }], ix = o.geometry.index;
  let boxes = seenUv.get(o.geometry); if (!boxes) seenUv.set(o.geometry, boxes = new Map());
  for (const q of grs) { const m = ms[q.materialIndex]; if (!m || !(m.map || m.emissiveMap)) continue;
    const key = q.start + '|' + q.count; let b = boxes.get(key);
    if (!b) { b = [Infinity, -Infinity, Infinity, -Infinity]; const n = Math.min(q.start + q.count, ix ? ix.count : uv.count); for (let i = q.start; i < n; i++) { const j = ix ? ix.getX(i) : i, u = uv.getX(j), v = uv.getY(j); if (u < b[0]) b[0] = u; if (u > b[1]) b[1] = u; if (v < b[2]) b[2] = v; if (v > b[3]) b[3] = v; } boxes.set(key, b); }
    for (const t of [m.map, m.emissiveMap]) if (t && t.image && !done.has(t)) { const over = (a, e, k, off, px) => { const p = a * k + off, r = e * k + off, lim = PAGES.pad / 2 / px; return Math.min(p, r) < -lim || Math.max(p, r) > 1 + lim; };
      if (over(b[0], b[1], t.repeat.x, t.offset.x, t.image.width) || over(b[2], b[3], t.repeat.y, t.offset.y, t.image.height)) { if (!wild.has(t)) stats.wild = (stats.wild || 0) + 1; wild.add(t); } } }
}
/** 一棵子树（或材质 / 材质数组）用到的印刷贴图。 */
export function mapsOf(...roots) {
  const out = new Set(), mat = (m) => { for (const x of [].concat(m || [])) for (const t of [x.map, x.emissiveMap]) if (t) out.add(t); };
  for (const r of roots) if (r) { if (r.isObject3D) r.traverse((o) => { if (o.material) { mat(o.material); reach(o); } }); else mat(r); }
  return out;
}
