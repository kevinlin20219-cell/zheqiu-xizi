// A 版通用件：按 papertrails 标杆的"大块印花"画法程序生成（不用图片）。
// 画法要点（对照 reference/papertrails 图集）：轮廓圆润饱满；印花是 3–4 块大色面 + 一层醒目的装饰纹样
// （树冠里粗壮的深色枝杈、杏仁形叶片、灌木里的叶枝和小花）；每张卡沿切口一圈等宽奶油色切边（withRim）。
// 轮廓单位 = 世界单位，底边 y = 0（与 autumn.js 相同）。
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { trace, NOOP_CANVAS } from './traceCache.js';

const { shade, mix, rgba, fillLimb, draw2: D } = P2;

/** 切边高光：沿卡片轮廓内侧描一道细浅色带，只在朝光（左上）一侧，往背光侧渐隐（look.md 第 5 条：
 *  不要一圈等宽的贴纸白边）；printCard 再在最外缘印深色切口线。width = 世界单位（≈ 屏幕 2 px）。
 *  holes 的孔边不描高光（孔里是阴影）。 */
/*  own > 0（出口第 34 轮，E269）：不盖米白，按本件颜色提亮这么多（screen），给花草树用；锯齿叶一多，米白线会连成一圈像贴纸 */
export function withRim(paint, color, { width = 0.06, light = [-0.75, 0.65], own = 0 } = {}) {
  return (P) => {
    paint(P);
    const { g, pts, box } = P;
    /* 出口第 13 轮（两位评审：蕨、芦苇的浅边绕满一圈像贴纸）：原来按在卡上的位置渐隐，锯齿叶的每一面都有浅边 → 按每一小段边朝不朝光算，背光的边不印 */
    let area = 0; for (let i = 0; i < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length]; area += x0 * y1 - x1 * y0; }
    const sg = area >= 0 ? 1 : -1, ll = Math.hypot(...light), B = 5, bins = Array.from({ length: B }, () => new Path2D()), floor = box.y0 + box.h * 0.01;
    for (let i = 0; i < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length], l = Math.hypot(x1 - x0, y1 - y0); if (l < 1e-9 || (y0 < floor && y1 < floor)) continue;
      const f = (sg * ((y1 - y0) * light[0] - (x1 - x0) * light[1])) / l / ll; if (f <= 0.12) continue; const q = bins[Math.min(B - 1, Math.floor(f * B))]; q.moveTo(x0, y0); q.lineTo(x1, y1); }
    P.clip(); g.lineWidth = width * 2; g.lineJoin = g.lineCap = 'round';
    g.save(); if (own > 0) g.globalCompositeOperation = 'screen';
    bins.forEach((q, k) => { g.strokeStyle = rgba(color, (own > 0 ? own : 0.95) * ((k + 0.6) / B) ** 0.8); g.stroke(q); });
    g.restore();
    P.unclip();
  };
}

/** 杏仁形叶片（叶基在 (x, y)，沿角度 a 伸出长 L）。 */
function almond(g, x, y, L, a, wf = 0.46) { P2.fillLeaf(g, x, y, L, a, wf); }

/** 云朵状冠：n 个圆团围成的饱满圆冠（中心 cx, cy，半径 rx, ry）。 */
function cloudCrown(g, cx, cy, rx, ry, n, r, k = 0.36) {
  D.ell(g, cx, cy, rx * 0.82, ry * 0.82);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.3, j = 0.9 + r() * 0.15;
    D.ell(g, cx + Math.cos(a) * rx * (1 - k) * j, cy + Math.sin(a) * ry * (1 - k) * j, rx * k * 1.15, ry * k * 1.15);
  }
}

/** 垂柳（第 12 版，柳定稿复评 + 盲认后；用户定"整张纸片"）：一整张卡 = 宽圆冠（宽高比 ≥ 1.3、顶边 4 个浅波）
 *  + 冠下两排交错的宽柳舌（根宽 = 冠宽 1/9，末端 ≥ 根宽 75%、圆头，近乎竖直垂到离地 0.1–0.25 h；后排暗 12%、长 10–15%）。
 *  柳丝细节全部印刷（每条舌两道细丝 + 细长叶 + 金黄梢）。绝对坐标，轮廓与印花共用。 */
export function willowGeom(r, h = 8.6) {   // 第 15 版（柳 14 复评 6 分 + 盲认"拖把/手套"）：冠压扁到总高 ≤ 30%；9–11 条细舌，根宽 = 冠宽 7%、梢收到 38%、尖圆头；
  // 可见舌长 ≈ 冠高 1.8–2.2 倍；长短交替（相邻差 ≥ 15%，短的在后、暗一档）；外侧舌向外张 5–10°；梢最低离地 ≈ 0.2 h
  const lean = -h * (0.01 + r() * 0.07), crownW = h * (0.54 + r() * 0.12), crownH = h * (0.3 + r() * 0.03);
  const C = [lean * 1.2, h - crownH / 2 - h * 0.03], n = 10 + Math.floor(r() * 2), spread = crownW * 0.42, rw = crownW * 0.075, top0 = C[1];
  const tongues = [];
  for (let i = 0; i < n; i++) { const t = (i - (n - 1) / 2) / ((n - 1) / 2), back = i % 2 === 1;
    const L = crownH * (2.0 - 0.5 * t * t) * (back ? 0.76 : 1) * (1 + (r() - 0.5) * 0.12), x = C[0] + t * spread, top = top0 - crownH * 0.1 * t * t, yEnd = Math.max(h * 0.12, top - L);
    const splay = (5 + r() * 5) * Math.PI / 180 * Math.sign(t) * Math.min(1, Math.abs(t) * 1.6);
    tongues.push({ x, top, yEnd, dx: (top - yEnd) * Math.tan(splay), w: rw * (1 + (r() - 0.5) * 0.1), back }); }
  return { h, lean, crownW, crownH, C, tongues, tw: rw, arc: [C[0], C[1] + crownH * 0.18, crownW * 0.38, crownH * 0.56] };
}
function tonguePath(g, tg, k = 1, off = 0) {   // 舌（第 15b 版）：根宽 w、梢宽 0.55 w、尖圆头，两侧剪出朝下斜的柳叶锯齿（叶长 0.85 w，露出 ≈ 0.3 w）——轮廓读成"一串叶"，不是拖把条/冰柱
  const w0 = tg.w * k / 2, w1 = tg.w * 0.8 * k / 2, ox = off * tg.w, xb = tg.x + tg.dx + ox, yb = tg.yEnd + w1 * 1.4, xm = tg.x + ox + tg.dx * 0.35, ym = (tg.top + yb) / 2;
  g.beginPath(); g.moveTo(tg.x + ox - w0, tg.top); g.quadraticCurveTo(xm - (w0 + w1) / 2, ym, xb - w1, yb); g.quadraticCurveTo(xb, tg.yEnd - w1 * 0.9, xb + w1, yb);
  g.quadraticCurveTo(xm + (w0 + w1) / 2, ym, tg.x + ox + w0, tg.top); g.closePath(); g.fill();
  const len = tg.top - tg.yEnd, m = Math.max(3, Math.round(len / (tg.w * 0.9)));
  for (let j = 1; j < m; j++) { const s = j / m; if (s < 0.42 || s > 0.56) continue;   // 梢头不剪叶（读成钥匙齿 / 叉头）
 const hw = (w0 + (w1 - w0) * s) * 0.75, x = tg.x + ox + tg.dx * s, y = tg.top - len * s, side = j % 2 ? 1 : -1;
    P2.fillLeaf(g, x + side * hw, y + tg.w * 0.15, tg.w * 0.85 * k, -Math.PI / 2 + side * 0.55, 0.36); }
}
function willowCrown(g, geom, k = 1) {
  const [cx, cy] = geom.C, [ax, ay, arx, ary] = geom.arc; D.ell(g, cx, cy, geom.crownW / 2 * k, geom.crownH / 2 * k); D.ell(g, ax, ay, arx * k, ary * k);   // 冠 + 顶上一段圆弧
}
function willowTrunk(g, geom, k = 1) {
  const h = geom.h, T = geom.crownW * 0.085 * k; fillLimb(g, 0, 0, geom.lean * 0.4, h * 0.35, geom.C[0], geom.C[1], T * 1.2, T * 0.8);   // 树干粗 ≈ 冠宽 7%
}
/** 芦苇茎：[角度, 长 / h, 有无穗]。 */
/** 莲蓬侧影（湖面 22b 回来清单第 2 条）：倒锥形，顶宽 ≈ 高 1.3 倍，低头约 20°，底接茎顶 (0.22h, 0.86h)。返回 [底左, 底右, 顶右, 顶左]。 */
export function lotusGeom(h, y0 = 0) {   // 第 27 轮：莲蓬 3/4 侧（倒锥 + 朝镜头的椭圆顶面，顶面高宽比 0.6），茎上端 S 弯；残叶一半下折、带缺口
  const P = (x, y) => [x * h, y0 + y * h], a = 0.44, ax = Math.sin(a), ay = Math.cos(a), px = ay, py = -ax;
  const B = P(0.2, 0.66), T = [B[0] + ax * 0.15 * h, B[1] + ay * 0.15 * h], tw = 0.34 * h, bw = 0.06 * h;
  const cone = [[B[0] - px * bw / 2, B[1] - py * bw / 2], [B[0] + px * bw / 2, B[1] + py * bw / 2], [T[0] + px * tw * 0.47, T[1] + py * tw * 0.47], [T[0] - px * tw * 0.47, T[1] - py * tw * 0.47]];
  return { B, T, rot: -a, rx: tw / 2, ry: tw * 0.3, cone,
    stemL: [P(0, 0), P(-0.05, 0.42), P(-0.2, 0.58)], stemP: [P(0.005, 0), P(0.16, 0.43), P(0.12, 0.6)], stemP2: [P(0.12, 0.6), P(0.13, 0.65), B],
    leaf: { c: P(-0.3, 0.64), rx: 0.24 * h, ry: 0.1 * h, rot: -0.42 },
    flap: [P(-0.3, 0.63), P(-0.12, 0.56), P(-0.1, 0.44), P(-0.14, 0.47), P(-0.18, 0.37), P(-0.22, 0.42), P(-0.28, 0.4), P(-0.32, 0.52)],
    notches: [[P(-0.53, 0.78), P(-0.47, 0.71), P(-0.53, 0.68)], [P(-0.42, 0.8), P(-0.38, 0.73), P(-0.35, 0.79)]] };
}
function poly(g, pts) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); }
const REED_STEMS = [[Math.PI / 2 + 0.42, 0.62, 1], [Math.PI / 2 + 0.24, 0.78, 1], [Math.PI / 2 + 0.08, 0.84, 0], [Math.PI / 2 - 0.06, 0.88, 1], [Math.PI / 2 - 0.2, 0.72, 0], [Math.PI / 2 - 0.34, 0.8, 1], [Math.PI / 2 - 0.5, 0.58, 1]];
/** 小叶形：maple（五裂掌状）、ginkgo（扇形带缺口）、almond（杏仁）。叶基在 (x, y)，朝角度 a，长 L。 */
function leafShape(g, kind, x, y, L, a) {
  if (kind === 'almond') return almond(g, x, y, L, a);
  g.save(); g.translate(x, y); g.rotate(a - Math.PI / 2);
  if (kind === 'maple') {                                                     // 五裂掌状 + 叶柄（第 4 轮：不要五角星）
    g.fillRect(-L * 0.035, 0, L * 0.07, L * 0.3);
    for (const [t, k] of [[0, 1], [0.85, 0.82], [-0.85, 0.82], [1.7, 0.55], [-1.7, 0.55]]) almond(g, 0, L * 0.28, L * 0.72 * k, Math.PI / 2 - t, 0.46);
    D.ell(g, 0, L * 0.36, L * 0.16, L * 0.14);
  } else {                                                                    // 银杏：宽扇 + 中缺口 + 叶柄（第 4 轮：不要火苗）
    g.fillRect(-L * 0.03, 0, L * 0.06, L * 0.32); const half = 0.8, R = L * 0.8, oy = L * 0.26;   // 第 8 轮：120° 扇 + 深缺口读成海鸥 / 领结 → 92° 扇、浅缺口
    g.beginPath(); g.moveTo(0, oy);
    for (let i = 0; i <= 10; i++) { const t = Math.PI / 2 + half - (2 * half * i) / 10, n = i === 5 ? 0.9 : 1 - 0.04 * Math.abs(Math.sin(i * 1.3)); g.lineTo(Math.cos(t) * R * n, oy + Math.sin(t) * R * n); }
    g.closePath(); g.fill();
  }
  g.restore();
}
export function drawn(draw, { w: w0, h: h0, name }) {
  const w = w0 * 1.3, h = h0 * 1.15;                                // 画布四周留余量（形状本身大小不变）
  const { pts, cached } = trace(draw, { w, h, name });   // 轮廓缓存（traceCache.js）
  const top = Math.max(...pts.map((p) => p[1])), side = Math.max(...pts.map((p) => Math.abs(p[0])));
  if (top > h * 0.99 || side > (w / 2) * 0.99) throw new Error(`轮廓 ${name} 碰到画布边（top ${top.toFixed(2)}/${h.toFixed(2)}，side ${side.toFixed(2)}/${(w / 2).toFixed(2)}）：形状被裁平，放大画布或缩小形状`);
  if (!cached && typeof document !== 'undefined') {   // E032：外轮廓只描最大的连通块，没连上的分支（细茎差 0.01h 没碰到）会整块丢掉。按像素面积核对（命中缓存的轮廓烘焙时已核对过，跳过）
    const S = 40, cv = document.createElement('canvas'); cv.width = Math.ceil(w * S); cv.height = Math.ceil(h * S);
    const g = cv.getContext('2d', { willReadFrequently: true }); g.translate(cv.width / 2, cv.height); g.scale(S, -S); g.fillStyle = '#000'; draw(g);
    const a = g.getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 3; i < a.length; i += 4) if (a[i] > 128) n++;
    let pa = 0; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) pa += (pts[j][0] - pts[i][0]) * (pts[j][1] + pts[i][1]);
    const px = n / (S * S), poly = Math.abs(pa) / 2;
    if (px > 0 && poly < px * 0.85) throw new Error(`轮廓 ${name} 只描到 ${Math.round(poly / px * 100)}% 的画出面积：有分支没和主体连上，被丢掉了（E032）`);
  } else if (typeof document !== 'undefined') draw(NOOP_CANVAS);   // 命中缓存：照旧再跑一遍 draw 抽掉随机数（有的 draw 边画边抽），后面的件才和改动前一样
  return pts;
}

export const cutOutline = {
  /** 圆冠秋树：粗短树干 + 云朵圆冠（冠宽 ≈ 0.9 × 高）。 */
  roundTree(r, { w = 6.2, h = 7.4, crownY = 0.62, crownH = 0.37 } = {}) {
    return drawn((g) => {
      const t0 = w * 0.13, t1 = w * 0.085;                         // 树干约冠宽 1/6（评审：不要细木棍）
      g.beginPath(); g.moveTo(-t0, 0); g.lineTo(t0, 0); g.lineTo(t1, h * 0.4); g.lineTo(-t1, h * 0.4); g.closePath(); g.fill();
      cloudCrown(g, 0, h * crownY, w * 0.5, h * crownH, 9, r);
    }, { w: w * 1.05, h, name: 'roundTree' });
  },
  /** 灌木丘：3–5 个半圆团连成的矮丘，底边平直。 */
  mound(r, { w = 5.0, h = 2.2, n = 4 } = {}) {
    return drawn((g) => {
      g.fillRect(-w / 2, 0, w, h * 0.3);
      for (let i = 0; i < n; i++) { const t = n === 1 ? 0.5 : i / (n - 1), x = (t - 0.5) * w * 0.74, hh = h * (0.62 + 0.38 * Math.sin(t * Math.PI)) * (0.92 + r() * 0.12);
        D.ell(g, x, 0, w / n * 0.78, hh); }
    }, { w, h: h * 1.05, name: 'mound' });
  },
  /** 圆石：左高右低、底平。 */
  boulder(r, { w = 3.0, h = 1.7 } = {}) {
    const pts = [[-0.5, 0], [0.5, 0], [0.47, 0.3], [0.36, 0.62], [0.12, 0.92], [-0.12, 1.0], [-0.34, 0.86], [-0.47, 0.52]];
    return pts.map(([u, v], i) => [u * w + (i > 1 ? (r() - 0.5) * w * 0.04 : 0), v * h]);
  },
  /** 蕨丛：从根部放射的 7 片羽叶。 */
  fern(r, { w = 2.6, h = 2.4 } = {}) {
    return drawn((g) => { for (let i = 0; i < 7; i++) { const a = Math.PI / 2 + (i - 3) * 0.32; almond(g, 0, 0, h * (0.95 - Math.abs(i - 3) * 0.1), a, 0.34); } D.ell(g, 0, 0.12, w * 0.18, 0.18); },
      { w, h, name: 'fern' });
  },
  /** 鸭（侧面，水面上）：圆身 + 头颈 + 扁嘴。 */
  duck(r, { w = 1.9, h = 1.5 } = {}) {
    return drawn((g) => {
      D.ell(g, 0, h * 0.3, w * 0.42, h * 0.3);
      g.beginPath(); g.moveTo(-w * 0.45, h * 0.35); g.lineTo(-w * 0.58, h * 0.55); g.lineTo(-w * 0.3, h * 0.45); g.fill();   // 尾
      D.ell(g, w * 0.26, h * 0.78, w * 0.17, h * 0.2);
      g.fillRect(w * 0.16, h * 0.42, w * 0.16, h * 0.36);
      D.ell(g, w * 0.46, h * 0.74, w * 0.12, h * 0.06);
    }, { w: w * 1.25, h, name: 'duck' });
  },
  /** 垂柳（第 2 版，评审：不要伞盖 + 流苏）：冠顶几团不规则凸瓣，往下 4 层叶团，每层更宽、叶团更长，
   *  一层压一层地从主干两侧垂下；最下一层中间留口露出树干。整体读作一团往下泻的柳。 */
  willow(r, { w = 7.0, h = 8.6, geom = willowGeom(r, h) } = {}) {
    return drawn((g) => {
      willowTrunk(g, geom);
      for (const tg of geom.tongues) tonguePath(g, tg);
      willowCrown(g, geom);
    }, { w: w * 1.3, h, name: 'willow12' });
  },
  /** 芦苇丛（第 2 版，评审：扇形、5–9 根粗茎、赭石穗头）：7 根茎从根部扇形散开，5 根顶着香蒲穗，两片宽剑叶。 */
  reeds(r, { w = 3.0, h = 3.8, stems = REED_STEMS } = {}) {
    return drawn((g) => {
      stems.forEach(([a, len, head]) => { const ex = Math.cos(a) * len * h, ey = Math.sin(a) * len * h;
        fillLimb(g, 0, 0, ex * 0.4, ey * 0.55, ex, ey, w * 0.075, w * 0.045); if (head) almond(g, ex, ey - h * 0.02, h * 0.34, a - 0.35, 0.22); });   // 米色披针形穗，往一侧弯（第 4 轮）
      almond(g, -w * 0.05, 0, h * 0.6, Math.PI / 2 + 0.55, 0.3); almond(g, w * 0.05, 0, h * 0.55, Math.PI / 2 - 0.5, 0.3);
    }, { w: w * 1.5, h: h * 1.1, name: 'reeds3-' + stems.length });
  },
  /** 残荷 + 莲蓬（秋荷立件）：一片卷边撕缺的残叶挂在弯茎上，一支弯折的莲蓬。 */
  lotusPod(r, { h = 3.4 } = {}) {
    return drawn((g) => {
      const G = lotusGeom(h), lim = ([a, b, c], w0, w1) => fillLimb(g, a[0], a[1], b[0], b[1], c[0], c[1], w0, w1);
      lim(G.stemL, h * 0.03, h * 0.022); lim(G.stemP, h * 0.034, h * 0.028); lim(G.stemP2, h * 0.028, h * 0.026);
      g.beginPath(); g.ellipse(G.leaf.c[0], G.leaf.c[1], G.leaf.rx, G.leaf.ry, G.leaf.rot, 0, Math.PI * 2); g.fill(); poly(g, G.flap); g.fill();
      poly(g, G.cone); g.fill(); g.beginPath(); g.ellipse(G.T[0], G.T[1], G.rx, G.ry, G.rot, 0, Math.PI * 2); g.fill();
      g.save(); g.globalCompositeOperation = 'destination-out'; G.notches.forEach((n) => { poly(g, n); g.fill(); }); g.restore();
    }, { w: h * 0.9, h: h * 1.0, name: 'lotusPod3' });
  },
  /** 石灯笼（西湖园林）：基座、短柱、带窗的灯室、起翘的盖、宝顶。 */
  lantern(r, { h = 3.0 } = {}) {   // 江南石灯：三级须弥座 + 八角柱 + 灯室 + 攒尖顶 + 宝顶（第 4 轮：不要日式宝珠顶）
    const k = h / 3;
    return drawn((g) => {
      g.fillRect(-0.62 * k, 0, 1.24 * k, 0.16 * k); g.fillRect(-0.48 * k, 0.16 * k, 0.96 * k, 0.14 * k); g.fillRect(-0.56 * k, 0.3 * k, 1.12 * k, 0.12 * k);
      g.fillRect(-0.2 * k, 0.42 * k, 0.4 * k, 0.8 * k); g.fillRect(-0.46 * k, 1.2 * k, 0.92 * k, 0.14 * k); g.fillRect(-0.36 * k, 1.34 * k, 0.72 * k, 0.72 * k);
      g.beginPath(); g.moveTo(-0.78 * k, 2.02 * k); g.quadraticCurveTo(-0.6 * k, 2.08 * k, -0.52 * k, 2.12 * k); g.lineTo(0, 2.7 * k); g.lineTo(0.52 * k, 2.12 * k); g.quadraticCurveTo(0.6 * k, 2.08 * k, 0.78 * k, 2.02 * k); g.lineTo(0.7 * k, 1.98 * k); g.lineTo(-0.7 * k, 1.98 * k); g.closePath(); g.fill();
      g.fillRect(-0.05 * k, 2.6 * k, 0.1 * k, 0.18 * k); D.ell(g, 0, 2.8 * k, 0.09 * k, 0.09 * k);
    }, { w: 1.8 * k, h: 2.95 * k, name: 'lantern2' });
  },
  lanternPost(r, { h = 3.0 } = {}) {   // 第 14 轮：中式红灯笼挂在木灯杆上（评审：石灯读成日式）。杆 + 横臂 + 椭圆灯笼 + 上下金盖 + 穗
    const k = h / 3;
    return drawn((g) => {
      g.fillRect(-0.22 * k, 0, 0.44 * k, 0.16 * k); g.fillRect(-0.1 * k, 0, 0.2 * k, 2.72 * k);
      g.fillRect(-0.1 * k, 2.54 * k, 0.84 * k, 0.16 * k); g.fillRect(-0.12 * k, 2.68 * k, 0.24 * k, 0.1 * k);
      g.fillRect(0.51 * k, 2.3 * k, 0.1 * k, 0.3 * k);
      g.fillRect(0.38 * k, 2.2 * k, 0.36 * k, 0.12 * k); D.ell(g, 0.56 * k, 1.84 * k, 0.36 * k, 0.4 * k); g.fillRect(0.38 * k, 1.38 * k, 0.36 * k, 0.12 * k);
      g.fillRect(0.5 * k, 1.0 * k, 0.12 * k, 0.4 * k);
    }, { w: 2.0 * k, h: 2.85 * k, name: 'lanternPost' });
  },
  /** 小蘑菇：一高一矮两朵。 */
  mushrooms(r, { w = 1.6, h = 1.3 } = {}) {
    return drawn((g) => {
      g.fillRect(-0.32 * w, 0, 0.12 * w, h * 0.6); D.ell(g, -0.26 * w, h * 0.66, w * 0.3, h * 0.3);
      g.fillRect(0.14 * w, 0, 0.1 * w, h * 0.36); D.ell(g, 0.19 * w, h * 0.42, w * 0.22, h * 0.2);
      g.fillRect(-w * 0.5, 0, w, h * 0.06);
    }, { w, h, name: 'mushrooms' });
  },
};

/** 圆冠秋树的印花：冠底色 + 暗部色块 + 亮部色块 + 粗壮深色枝杈（一层切纸）+ 16 片双色杏仁叶 + 叶脉。 */
export function paintRoundTree(PAL, { base = PAL.persimmon, leafA = PAL.lacquer, leafB = PAL.marigold, leaf = 'almond', crownY = 0.62, crownH = 0.36, n = 16 } = {}) {
  const bark = shade(PAL.ochre, -0.42);
  return (P) => {
    const { box, r } = P, cx = (box.x0 + box.x1) / 2, h = box.h, cy = box.y0 + h * crownY, rx = box.w * 0.47, ry = h * crownH;
    P.gradient(shade(base, 0.1), shade(base, -0.12), 0.5); P.felt(0.25);   // 第 3 轮：纤维降低（读成毛毡）
    P.layer((g) => D.ell(g, cx + rx * 0.2, cy - ry * 0.35, rx * 0.62, ry * 0.5), shade(base, -0.13), { lip: 0.3, rim: 0.3 });
    P.layer((g) => D.ell(g, cx - rx * 0.3, cy + ry * 0.38, rx * 0.46, ry * 0.36), shade(base, 0.12), { lip: 0.5, rim: 0.4 });
    const T = box.w * 0.16, split = box.y0 + h * 0.42, tips = [];
    P.layer((g) => {
      fillLimb(g, cx, box.y0 - 1, cx, split * 0.6 + box.y0 * 0.4, cx, split, T, T * 0.7);
      for (const [a, len, w0] of [[-0.95, 0.9, 0.5], [0.85, 0.95, 0.5], [-0.3, 1.0, 0.42], [0.28, 0.82, 0.38], [-1.4, 0.6, 0.3], [1.35, 0.62, 0.3]]) {
        const ex = cx + Math.sin(a) * rx * len * 0.85, ey = split + Math.cos(a) * (cy + ry * 0.75 - split) * len;
        fillLimb(g, cx, split, cx + (ex - cx) * 0.35, split + (ey - split) * 0.65, ex, ey, T * w0, T * 0.1);
        tips.push([ex, ey, Math.atan2(ey - split, ex - cx)]);
      }
    }, bark, { lip: 0.7 });
    const L = box.w / 6.2, pts = [];
    for (let i = 0, tries = 0; pts.length < n && tries < 400; tries++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()), x = cx + Math.cos(a) * rx * 0.86 * d, y = cy + Math.sin(a) * ry * 0.82 * d;
      if (Math.abs(x - cx) < T * 0.5 && y < split + ry * 0.3) continue;
      if (pts.some(([px, py]) => Math.hypot(px - x, py - y) < L * 0.85)) continue;
      pts.push([x, y, (i++ % 3 === 2)]);
    }
    P.layer((g) => pts.forEach(([x, y, b]) => { g.fillStyle = b ? leafB : leafA; leafShape(g, leaf, x, y - L * 0.4, L * (leaf === 'almond' ? 1 : 1.05), Math.PI / 2 + (r() - 0.5) * (leaf === 'almond' ? 1.6 : 0.8)); }), leafA, { lip: 0.7, depth: 0.9 });
    if (leaf === 'almond') P.draw((g) => { g.strokeStyle = rgba(shade(leafA, -0.45), 0.5); g.lineWidth = L * 0.05; g.lineCap = 'round';
      pts.forEach(([x, y]) => { g.beginPath(); g.moveTo(x, y - L * 0.35); g.lineTo(x, y + L * 0.3); g.stroke(); }); });
    P.innerShade(shade(base, -0.6), { alpha: 0.22, blurPx: 9 });
  };
}

/** 灌木丘印花：后层深色丘 + 前层对比色小丘 + 一种醒目纹样（style：0 叶枝配小花，1 扇贝鳞排，2 大花排）。 */
export function paintMound(PAL, { back = PAL.jade, front = PAL.persimmon, motif = null, flower = PAL.cream, style = 0 } = {}) {
  return (P) => {
    const { box, r } = P, cx = (box.x0 + box.x1) / 2, w = box.w, h = box.h;
    P.gradient(shade(back, 0.08), shade(back, -0.12), 0.4); P.felt(0.25);
    const sprig = (g, x, y, s, a) => { fillLimb(g, x, y, x + Math.cos(a) * s * 0.5, y + Math.sin(a) * s * 0.5, x + Math.cos(a) * s, y + Math.sin(a) * s, s * 0.06, s * 0.03);
      for (let k = 1; k <= 3; k++) { const t = k / 3.6, bx = x + Math.cos(a) * s * t, by = y + Math.sin(a) * s * t; almond(g, bx, by, s * 0.32, a + 0.7, 0.42); almond(g, bx, by, s * 0.32, a - 0.7, 0.42); } };
    if (style === 1) {                                                        // 扇贝鳞排：三排半圆，一排比一排亮
      for (let row = 0; row < 3; row++) P.layer((g) => { const n = 5 - row, rw = w * 0.92 / n; for (let i = 0; i < n; i++) D.ell(g, box.x0 + w * 0.04 + rw * (i + 0.5) + (row % 2) * rw * 0.15, box.y0 + h * (0.1 + row * 0.22), rw * 0.5, h * 0.26); },
        row === 1 ? front : shade(back, 0.1 + row * 0.12), { lip: 0.7, depth: 0.8 });
      P.draw((g) => { g.strokeStyle = rgba(shade(back, -0.5), 0.45); g.lineWidth = h * 0.02; for (let i = 0; i < 7; i++) { const x = box.x0 + w * (0.1 + i * 0.13); g.beginPath(); g.arc(x, box.y0 + h * 0.3, h * 0.12, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } });
    } else if (style === 2) {                                                 // 大花排：一排大五瓣花 + 花心，花下叶片
      P.layer((g) => { for (let i = 0; i < 6; i++) { const x = box.x0 + w * (0.08 + i * 0.17); almond(g, x, box.y0, h * 0.5, Math.PI / 2 + 0.6, 0.4); almond(g, x, box.y0, h * 0.5, Math.PI / 2 - 0.6, 0.4); } }, shade(back, 0.22), { lip: 0.5 });
      const fl = []; for (let i = 0; i < 4; i++) fl.push([box.x0 + w * (0.16 + i * 0.23) + (r() - 0.5) * w * 0.04, box.y0 + h * (0.52 + r() * 0.16), h * (0.15 + r() * 0.03)]);
      P.layer((g) => fl.forEach(([x, y, s]) => { for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 + 0.3; D.ell(g, x + Math.cos(a) * s * 0.9, y + Math.sin(a) * s * 0.9, s * 0.62, s * 0.62); } }), front, { lip: 0.8, depth: 0.9 });
      P.layer((g) => fl.forEach(([x, y, s]) => D.ell(g, x, y, s * 0.36, s * 0.36)), flower, { lip: 0.5 });
    } else {
      P.layer((g) => { for (let i = 0; i < 3; i++) D.ell(g, cx + (i - 1) * w * 0.26, box.y0, w * 0.2, h * (0.55 + (i === 1 ? 0.15 : 0))); }, front, { lip: 0.7, rim: 0.5 });
      P.layer((g) => { for (let i = 0; i < 5; i++) { const x = box.x0 + w * (0.12 + i * 0.19), y = box.y0 + h * 0.12; sprig(g, x, y, h * (0.42 + r() * 0.15), Math.PI / 2 + (r() - 0.5) * 0.5); } },
        motif || shade(back, 0.28), { lip: 0.4, depth: 0.6 });
      P.layer((g) => { for (let i = 0; i < 4; i++) { const x = box.x0 + w * (0.15 + i * 0.22 + (r() - 0.5) * 0.06), y = box.y0 + h * (0.35 + r() * 0.3), s = h * 0.1;
        for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; D.ell(g, x + Math.cos(a) * s, y + Math.sin(a) * s, s * 0.75, s * 0.75); } } }, flower, { lip: 0.6, depth: 0.7 });
    }
    P.innerShade(shade(back, -0.6), { alpha: 0.24, blurPx: 9 });
  };
}

/** 圆石印花（画廊画法）：暖灰褐底，迎光的左上大切面明显亮、背光的右侧切面明显暗，顶上一片苔。 */
export function paintBoulder(PAL) {
  const s = mix(PAL.stone, PAL.ochre, 0.4);
  return (P) => {
    const { box, r } = P, cx = (box.x0 + box.x1) / 2;
    P.fill(s); P.felt(0.25);
    P.layer((g) => { g.beginPath(); g.moveTo(box.x0 - 1, box.y0 + box.h * 0.45); g.lineTo(cx - box.w * 0.12, box.y1 + 1); g.lineTo(cx + box.w * 0.14, box.y1 + 1); g.lineTo(cx + box.w * 0.04, box.y0 + box.h * 0.5); g.lineTo(box.x0 + box.w * 0.15, box.y0 + box.h * 0.3); g.closePath(); g.fill(); },
      shade(s, 0.22), { lip: 0.7 });
    P.layer((g) => { g.beginPath(); g.moveTo(cx + box.w * 0.04, box.y0 + box.h * 0.5); g.lineTo(cx + box.w * 0.14, box.y1 + 1); g.lineTo(box.x1 + 1, box.y1 + 1); g.lineTo(box.x1 + 1, box.y0 - 1); g.lineTo(cx - box.w * 0.05, box.y0 - 1); g.closePath(); g.fill(); },
      shade(s, -0.26), { lip: 0.3 });
    P.layer((g) => { D.ell(g, cx - box.w * 0.12, box.y0 + box.h * 0.9, box.w * 0.22, box.h * 0.12); D.ell(g, cx + box.w * 0.08, box.y0 + box.h * 0.95, box.w * 0.14, box.h * 0.08); }, PAL.moss, { lip: 0.6 });
    P.draw((g) => { g.strokeStyle = rgba(shade(s, -0.5), 0.5); g.lineWidth = box.h * 0.025; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const x = box.x0 + box.w * (0.2 + i * 0.1); g.beginPath(); g.moveTo(x, box.y0 + box.h * (0.5 - i * 0.06)); g.lineTo(x + box.w * 0.08, box.y0 + box.h * (0.4 - i * 0.06)); g.stroke(); } });
    P.innerShade(shade(s, -0.6), { alpha: 0.2 });
  };
}

/** 蕨丛印花：两种绿的羽叶 + 中脉 + 羽片缺刻。 */
export function paintFern(PAL) {
  return (P) => {
    const { box } = P, h = box.h;
    P.fill(shade(PAL.moss, -0.12)); P.felt(0.25);
    P.layer((g) => { for (let i = 0; i < 7; i += 2) almond(g, 0, box.y0, h * (0.92 - Math.abs(i - 3) * 0.1), Math.PI / 2 + (i - 3) * 0.32, 0.26); }, shade(PAL.moss, 0.15), { lip: 0.6 });
    P.draw((g) => { g.strokeStyle = rgba(shade(PAL.moss, -0.55), 0.7); g.lineWidth = h * 0.02; for (let i = 0; i < 7; i++) { const a = Math.PI / 2 + (i - 3) * 0.32, L = h * (0.9 - Math.abs(i - 3) * 0.1);
      g.beginPath(); g.moveTo(0, box.y0); g.lineTo(Math.cos(a) * L * 0.9, box.y0 + Math.sin(a) * L * 0.9); g.stroke();
      for (let k = 1; k < 6; k++) { const t = k / 6.5, x = Math.cos(a) * L * t, y = box.y0 + Math.sin(a) * L * t; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a + s * 1.0) * L * 0.08, y + Math.sin(a + s * 1.0) * L * 0.08); g.stroke(); } } } });
  };
}

/** 鸭印花：奶油身 + 苔绿翅 + 墨绿头 + 漆红胸 + 黄嘴 + 眼点。 */
export function paintDuck(PAL) {
  return (P) => {
    const { box } = P, w = box.w / 1.25, h = box.h;
    P.fill(PAL.cream); P.felt(0.25);
    P.layer((g) => D.ell(g, -w * 0.06, h * 0.36, w * 0.24, h * 0.14), PAL.moss, { lip: 0.6 });
    P.layer((g) => { D.ell(g, w * 0.26, h * 0.78, w * 0.17, h * 0.2); g.fillRect(w * 0.16, h * 0.55, w * 0.16, h * 0.25); }, shade(PAL.jade, -0.25), { lip: 0.6 });
    P.layer((g) => D.ell(g, w * 0.3, h * 0.38, w * 0.1, h * 0.14), PAL.lacquer, { lip: 0.5 });
    P.layer((g) => D.ell(g, w * 0.46, h * 0.74, w * 0.12, h * 0.06), PAL.marigold, { lip: 0.5 });
    P.draw((g) => { g.fillStyle = PAL.ink; D.ell(g, w * 0.3, h * 0.82, w * 0.03, w * 0.03); });
  };
}

/** 垂柳印花（第 5 版）：穹顶凸瓣 + 三档黄绿叶团（暗 #6f6d3a 在后、中 #9c9a58、亮 #c4b86a 在前），每条叶团里柳枝纹和两列小柳叶，
 *  藤黄秋叶团点缀（第 3 轮：加一档秋色）。geom 与轮廓同一份。 */
export function paintWillow3(PAL, geom) {   // 第 15c 版（柳 15 复评 7 分：去冠下暗带、前后明度拉到 ±30%、去梢头叉、金叶不上冠；'喷泉'轮廓试过 3 版读成蜈蚣/念珠/章鱼，存 rejected/）。原第 15 版：冠下沿一档暗带；每舌一道暗中线；叶长 = 冠宽 1/8.5、3.5:1、叶尖朝下斜 15–30°、每舌 4–6 片；
  // 叶两档：亮 +20%、暗 −22%；不再印小圆点，秋意 = 4 片完整金叶（色相 ≈ 45°、亮 25%）+ 舌梢 25% 金黄
  const MAIN = '#a09c50', BACK = shade(MAIN, -0.2), LITE = '#cdbf74',   // 15c 复评：底色压暗一档、略提饱和（全景里原来是全画面最浅、反差最低的物体）
    DARK = '#767a3e', GOLD = '#d0a640', GOLDL = '#dcb64a', bark = '#5a3a20';
  return (P) => {
    const { r } = P, { crownW: cw, crownH: ch, C: [cx, cy], tongues } = geom, leafL = cw / 9.5;
    const arch = (tg) => { const t = (tg.x - cx) / (cw / 2), x0 = cx + t * cw * 0.08, y0 = cy + ch * 0.42; return [x0, y0, tg.x + (tg.x - cx) * 0.15, cy + ch * 0.32, tg.x, tg.top - ch * 0.05]; };   // 15d：冠上拱枝（顶 → 各舌根，外弯），盲认认柳靠"拱枝 + 垂丝"
    P.fill(MAIN); P.felt(0.2);
    P.layer((g) => willowTrunk(g, geom, 0.92), shade(bark, 0.15), { lip: 0.7 });
    P.layer((g) => { for (const tg of tongues) if (tg.back) tonguePath(g, tg, 0.96); }, BACK, { lip: 0.4 });
    P.layer((g) => { for (const tg of tongues) if (!tg.back) tonguePath(g, tg, 0.96); }, MAIN, { lip: 0.45, depth: 0.7 });
    P.layer((g) => { for (const tg of tongues) { const y0 = tg.yEnd + (tg.top - tg.yEnd) * 0.34;   // 舌梢 25% 金黄
      g.save(); g.beginPath(); g.rect(tg.x - tg.w * 3 + Math.min(0, tg.dx), tg.yEnd - tg.w, tg.w * 6 + Math.abs(tg.dx), y0 - tg.yEnd + tg.w); g.clip(); tonguePath(g, tg, 0.96); g.restore(); } }, GOLD, { lip: 0.4, shadow: 0.2 });
    P.layer((g) => D.ell(g, cx + cw * 0.12, cy - ch * 0.12, cw * 0.4, ch * 0.36), shade(MAIN, -0.12), { lip: 0.3 });   // 冠背光半边压暗一档（不再是一顶平光帽）
    P.draw((g) => { g.lineCap = 'round'; g.lineWidth = cw * 0.011; g.strokeStyle = '#5a5f34';
      for (const tg of tongues) { const [x0, y0, qx, qy, x1, y1] = arch(tg); g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(qx, qy, x1, y1); g.quadraticCurveTo(tg.x + tg.dx * 0.3, (cy + tg.yEnd) / 2, tg.x + tg.dx, tg.yEnd + tg.w * 0.4); g.stroke(); } });   // 每舌一道暗中线
    const leaves = [];   // [x, y, 角度, 色]
    for (const tg of tongues) { const [x0, y0, qx, qy, x1, y1] = arch(tg); for (let j = 0; j < 3; j++) { const u = 0.3 + j * 0.27, m = 1 - u, x = m * m * x0 + 2 * m * u * qx + u * u * x1, y = m * m * y0 + 2 * m * u * qy + u * u * y1;
      leaves.push([x, y, -Math.PI / 2 + (j % 2 ? 1 : -1) * 0.55 + (tg.x > cx ? 0.25 : -0.25), (j + (tg.back ? 1 : 0)) % 2 ? DARK : LITE]); } }
    for (const tg of tongues) { const m = 4 + Math.floor(r() * 3);
      for (let j = 0; j < m; j++) { const s = 0.18 + 0.62 * (j + r() * 0.5) / m, side = j % 2 ? 1 : -1, tilt = (0.26 + r() * 0.26) * (1 - s * 0.5);
        leaves.push([tg.x + tg.dx * s, tg.top - (tg.top - tg.yEnd) * s, -Math.PI / 2 + side * tilt, (j + (tg.back ? 1 : 0)) % 2 ? DARK : LITE]); } }
    const golds = new Set([16, 27, 38, 49].filter((k) => k < leaves.length));   // 金叶只在舌上（冠上的读成黄圆斑，柳 15 复评）
    for (const col of [DARK, LITE]) P.layer((g) => leaves.forEach(([x, y, a, c], k) => { if (c === col && !golds.has(k)) almond(g, x, y + leafL * 0.3, leafL, a, 0.28); }), col, { lip: 0.6 });
    P.layer((g) => leaves.forEach(([x, y, a], k) => { if (golds.has(k)) almond(g, x, y + leafL * 0.3, leafL * 1.1, a, 0.3); }), GOLDL, { lip: 0.6 });
    P.innerShade(shade(DARK, -0.3), { alpha: 0.08, blurPx: 9 });
  };
}

/** 芦苇印花：枯黄 / 赭石两档茎、苔绿宽叶、米色肥穗（穗下半一道赭色）。 */
export const REED_VARIANTS = [   // 湖面 22b 回来清单第 1 条：芦苇 4 个变体（叶 7 / 5 / 6 / 9，高 1 / 1.2 / 1 / 0.75），枯苇一种带 2 根芦花
  { stems: REED_STEMS },
  { stems: [[Math.PI / 2 + 0.3, 0.75, 1], [Math.PI / 2 + 0.12, 0.84, 0], [Math.PI / 2 - 0.04, 0.88, 1], [Math.PI / 2 - 0.2, 0.78, 0], [Math.PI / 2 - 0.36, 0.68, 1]], hk: 1.2, wk: 0.85 },
  { stems: [[Math.PI / 2 + 0.35, 0.7, 0], [Math.PI / 2 + 0.15, 0.85, 1], [Math.PI / 2, 0.9, 0], [Math.PI / 2 - 0.15, 0.8, 1], [Math.PI / 2 - 0.3, 0.7, 0], [Math.PI / 2 - 0.48, 0.6, 0]], withered: true },
  { stems: Array.from({ length: 9 }, (_, i) => [Math.PI / 2 + 0.75 - i * 0.1875, 0.5 + 0.12 * Math.sin(i * 1.3), i % 2]), hk: 0.75, wk: 1.3 },
];
export function paintReeds(PAL, { stems = REED_STEMS, withered = false, wk = 1, hk = 1 } = {}) {
  const base = withered ? '#8a6a3a' : mix(PAL.marigold, PAL.ochre, 0.55), stem = withered ? '#6e5230' : shade(PAL.ochre, -0.15), leaf = withered ? '#a5803a' : PAL.moss, head = withered ? '#e6d6b0' : mix(PAL.cream, PAL.marigold, 0.15);
  return (P) => {
    const { box } = P, w = 3.0 * wk, h = 3.8 * hk;   // E033：box 是轮廓外框，不能反推画布尺寸；用件的真实 w / h（与 cutOutline.reeds 默认值一致）
    P.fill(base); P.felt(0.25);
    P.layer((g) => stems.forEach(([a, len], i) => { if (i % 2) { const ex = Math.cos(a) * len * h, ey = box.y0 + Math.sin(a) * len * h; fillLimb(g, 0, box.y0, ex * 0.4, box.y0 + (ey - box.y0) * 0.55, ex, ey, w * 0.06, w * 0.035); } }), stem, { lip: 0.5 });
    P.layer((g) => { almond(g, -w * 0.05, box.y0, h * 0.6, Math.PI / 2 + 0.55, 0.24); almond(g, w * 0.05, box.y0, h * 0.55, Math.PI / 2 - 0.5, 0.24); }, leaf, { lip: 0.6 });
    P.layer((g) => stems.forEach(([a, len, hd]) => { if (hd) almond(g, Math.cos(a) * len * h, box.y0 + Math.sin(a) * len * h - h * 0.02, h * 0.34, a - 0.35, 0.2); }), head, { lip: 0.7 });
    P.draw((g) => { g.strokeStyle = rgba(PAL.ochre, 0.7); g.lineWidth = w * 0.02; stems.forEach(([a, len, head]) => { if (!head) return; const x0 = Math.cos(a) * len * h, y0 = box.y0 + Math.sin(a) * len * h - h * 0.02, t = a - 0.35;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + Math.cos(t) * h * 0.28, y0 + Math.sin(t) * h * 0.28); g.stroke(); }); });
  };
}

/** 石灯笼印花：青石底、迎光面亮、灯窗暖黄（傍晚亮着），盖和宝顶深一档。 */
export function paintLantern(PAL) {
  const s = mix(PAL.stone, PAL.ochre, 0.2);
  return (P) => {
    const { box } = P, k = box.h / 2.95;
    P.fill(s); P.felt(0.25);
    P.layer((g) => { g.fillRect(box.x0 - 1, box.y0 - 1, box.w * 0.45, box.h + 2); }, shade(s, 0.14), { lip: 0.5 });
    P.layer((g) => { g.beginPath(); g.moveTo(-0.8 * k, 1.98 * k); g.lineTo(0, 2.72 * k); g.lineTo(0.8 * k, 1.98 * k); g.closePath(); g.fill(); D.ell(g, 0, 2.8 * k, 0.09 * k, 0.09 * k); g.fillRect(-0.6 * k, 0, 1.2 * k, 0.16 * k); }, shade(s, -0.28), { lip: 0.6 });
    P.layer((g) => { g.fillRect(-0.22 * k, 1.46 * k, 0.44 * k, 0.48 * k); }, PAL.marigold, { lip: 0.4, shadow: 0.5 });
    P.draw((g) => { g.fillStyle = shade(s, -0.45); g.fillRect(-0.02 * k, 1.46 * k, 0.04 * k, 0.48 * k); g.fillRect(-0.22 * k, 1.68 * k, 0.44 * k, 0.03 * k); });
    P.innerShade(shade(s, -0.6), { alpha: 0.2 });
  };
}

export function paintLanternPost() {   // 第 14 轮：木杆 #7a5232，灯笼朱红 #c2412d + 深红骨线 + 金盖 / 穗 #d8a84a，灯笼中间提亮一档
  return (P) => {
    const { box } = P, k = box.h / 2.85;
    P.fill('#7a5232'); P.felt(0.2);
    P.layer((g) => { g.fillRect(-0.1 * k, 0.16 * k, 0.09 * k, 2.5 * k); }, '#a07448', { lip: 0.4 });
    P.layer((g) => { D.ell(g, 0.56 * k, 1.84 * k, 0.37 * k, 0.41 * k); }, '#c2412d', { lip: 0.6, shadow: 0.5 });
    P.layer((g) => { D.ell(g, 0.5 * k, 1.9 * k, 0.16 * k, 0.28 * k); }, '#e0643a', { lip: 0, shadow: 0 });
    P.draw((g) => { g.fillStyle = '#7e2418'; for (const dx of [-0.24, -0.1, 0.06, 0.2]) { const xx = 0.56 * k + dx * k, hh = 0.4 * k * Math.sqrt(Math.max(0, 1 - (dx / 0.37) ** 2)); g.fillRect(xx - 0.012 * k, 1.84 * k - hh, 0.024 * k, hh * 2); } });
    P.layer((g) => { g.fillRect(0.38 * k, 2.2 * k, 0.36 * k, 0.12 * k); g.fillRect(0.38 * k, 1.38 * k, 0.36 * k, 0.12 * k); g.fillRect(0.5 * k, 1.0 * k, 0.12 * k, 0.4 * k); }, '#d8a84a', { lip: 0.5 });
    P.innerShade('#3a2418', { alpha: 0.12 });
  };
}

/** 残荷印花：赭褐卷叶 + 焦墨放射叶脉，莲蓬褐色带浅色莲子点。 */
export function paintLotusPod(PAL, H0 = 3.4) {   // 第 27 轮：锥侧 #7a6a3c（近茎处加深）、顶面 #c2b276 + 墨边 + 6 个 #3a2c1c 孔；残叶 #8a6a3a、下折面露背面 #5e4626
  return (P) => {
    const h = H0, G = lotusGeom(h, 0);   // 用件的真实高度：box 是轮廓外框，不是画布，box.h / 1.15 会把各层缩到约 0.8 倍、错位
    P.fill('#7a6234'); P.felt(0.2);
    P.layer((g) => { g.beginPath(); g.ellipse(G.leaf.c[0], G.leaf.c[1], G.leaf.rx, G.leaf.ry, G.leaf.rot, 0, Math.PI * 2); g.fill(); }, '#8a6a3a', { lip: 0.6 });
    P.draw((g) => { g.strokeStyle = '#5e4626'; g.lineWidth = h * 0.012; for (let k = 0; k < 5; k++) { const a = Math.PI + 0.3 + k * 0.55; g.beginPath(); g.moveTo(G.leaf.c[0], G.leaf.c[1]); g.lineTo(G.leaf.c[0] + Math.cos(a) * G.leaf.rx * 0.9, G.leaf.c[1] + Math.sin(a) * G.leaf.ry * 0.9 + G.leaf.ry * 0.9); g.stroke(); } });
    P.layer((g) => { poly(g, G.flap); g.fill(); }, '#5e4626', { lip: 0.3, shadow: 0.5 });
    P.layer((g) => { poly(g, G.cone); g.fill(); }, '#7a6a3c', { lip: 0.5 });
    P.layer((g) => { const [a, b, c, d] = G.cone; poly(g, [a, b, [b[0] + (c[0] - b[0]) * 0.5, b[1] + (c[1] - b[1]) * 0.5], [a[0] + (d[0] - a[0]) * 0.5, a[1] + (d[1] - a[1]) * 0.5]]); g.fill(); }, '#5e5030', { lip: 0, shadow: 0 });
    P.layer((g) => { g.beginPath(); g.ellipse(G.T[0], G.T[1], G.rx, G.ry, G.rot, 0, Math.PI * 2); g.fill(); }, '#cbbb82', { lip: 0.5, shadow: 0.4 });
    P.draw((g) => { g.strokeStyle = PAL.ink; g.lineWidth = h * 0.009; g.beginPath(); g.ellipse(G.T[0], G.T[1], G.rx * 0.97, G.ry * 0.95, G.rot, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#3a2c1c'; const c = Math.cos(G.rot), sn = Math.sin(G.rot); for (let k = 0; k < 7; k++) { const t = k * Math.PI / 3, rr = k === 6 ? 0 : 0.6, x = Math.cos(t) * rr * G.rx, y = Math.sin(t) * rr * G.ry; D.ell(g, G.T[0] + x * c - y * sn, G.T[1] + x * sn + y * c, G.rx * 0.115, G.ry * 0.115); } });
  };
}

/** 垂柳第 16 版（review/柳树最终方案.md，用户思路"整片大纸冠 + 印刷柳条"，评审对齐后定）：
 *  吊钟形整冠（冠顶 1/4 处宽 0.62 W、75% 处最宽 1.0 W、再往下微张），整体朝水（−x）偏、树干斜 6–12°；
 *  下沿只开浅 U 形缝：前片 5 缝 6 瓣、后片（宽 0.72）4 缝 5 瓣；瓣头圆（半径 ≥ 0.07 W）、中间瓣最长、两侧依次抬高。
 *  y 朝上、树根在 (0, 0)；返回绝对坐标，轮廓与印花共用。 */
export function willowBellGeom(r, h = 8.6, { lobes = 6, wk = 1, lean = true } = {}) {
  const C = h * 0.78, W = (C / 1.15) * wk, top = h, yb = h - C, jit = () => (r() - 0.5) * 2;
  const tilt = lean ? 0.06 + r() * 0.05 : 0;   // 冠底 / 冠顶相对树根的偏移（× W）
  const cx = (y) => lean ? -W * (tilt + 0.06 * (y - yb) / C) : 0;   // 越往上越朝水
  const hw = (s) => s < 0.3 ? 0.47 * W * Math.max(0, 1 - (1 - s / 0.3) ** 2) ** 0.5 : W * (0.47 + 0.06 * (s - 0.3) / 0.7);   // 16b：宽圆顶 + 近竖直两侧（16 版上尖下宽的吊钟盲认 3/3 读成松柏 / 钟 / 斗篷）
  const sw = 0.05 * W, rs = sw / 2, half = 0.535 * W, xb = cx(yb), lw = (2 * half - (lobes - 1) * sw) / lobes, a = lw / 2, mid = (lobes - 1) / 2;
  const step = C * (0.05 + r() * 0.03), L = [];
  for (let i = 0; i < lobes; i++) { const d = Math.max(0, Math.round(Math.abs(i - mid) - (lobes % 2 ? 0 : 0.5)));
    L.push({ xc: xb - half + a + i * (lw + sw) + jit() * 0.004 * W, tip: yb + d * step + jit() * 0.008 * C, a: a * (1 + jit() * 0.06) }); }
  const slits = [];
  for (let i = 0; i < lobes - 1; i++) { const t = Math.abs(i + 0.5 - mid) / Math.max(0.5, mid - 0.5 + 0.5), depth = C * (0.24 - 0.08 * Math.min(1, t));   // 16b：缝加深（方案原定 0.16 C）
    slits.push({ x: (L[i].xc + L[i].a + L[i + 1].xc - L[i + 1].a) / 2, top: Math.min(yb + 0.3 * C, Math.max(L[i].tip, L[i + 1].tip) + depth) }); }
  const pts = [], N = 22, sAt = (y) => (top - y) / C;
  const R = L[lobes - 1], Lf = L[0], yR = R.tip + R.a * 1.3, yL = Lf.tip + Lf.a * 1.3;
  for (let k = 0; k <= N; k++) { const y = top - (top - yR) * (k / N), s = sAt(y); pts.push([cx(y) + hw(s) * (1 + jit() * 0.008), y]); }   // 右侧轮廓（冠顶 → 最右瓣）
  for (let i = lobes - 1; i >= 0; i--) { const l = L[i], yc = l.tip + l.a;
    if (i === lobes - 1) pts.push([l.xc + l.a, yc]);
    for (let k = 0; k <= 8; k++) { const th = -Math.PI * k / 8; pts.push([l.xc + l.a * Math.cos(th), yc + l.a * Math.sin(th)]); }   // 圆瓣头
    if (i > 0) { const sl = slits[i - 1], yc2 = sl.top - rs;
      pts.push([sl.x + rs, yc2]);
      for (let k = 0; k <= 5; k++) { const th = Math.PI * k / 5; pts.push([sl.x + rs * Math.cos(th), yc2 + rs * Math.sin(th)]); }   // U 形缝底（圆角）
      pts.push([sl.x - rs, L[i - 1].tip + L[i - 1].a]); }
  }
  for (let k = 0; k <= N; k++) { const y = yL + (top - yL) * (k / N), s = sAt(y); pts.push([cx(y) - hw(s) * (1 + jit() * 0.008), y]); }   // 左侧轮廓（最左瓣 → 冠顶）
  return { h, C, W, top, yb, cx, hw, lobes: L, slits, crown: pts, lean, trunkW: 0.09 * W / wk };
}
function willowBellTrunk(g, geom, k = 1) {
  const { yb, C, cx, trunkW: T } = geom; fillLimb(g, 0, 0, cx(yb) * 0.35, yb * 0.55, cx(yb + 0.2 * C), yb + 0.2 * C, T * 1.15 * k, T * 0.8 * k);
}
function polyFill(g, pts) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); }
export function willowBellOutline(geom, name = 'willow16') {
  return drawn((g) => { willowBellTrunk(g, geom); polyFill(g, geom.crown); }, { w: geom.W * 1.25, h: geom.h * 1.02, name });
}
/** 柳枝骨架：从冠顶下 0.1 C 出发，上 1/3 外弯、下 2/3 近竖直，落进各瓣中线。返回 [p0, c1, c2, p1]。 */
function willowBellBranches(geom) {
  const { top, C, cx, lobes } = geom, y0 = top - 0.1 * C, x0 = cx(y0);
  return lobes.map((l, i) => { const t = (i - (lobes.length - 1) / 2) / ((lobes.length - 1) / 2), sx = x0 + t * geom.W * 0.24, sy = y0 - C * (0.02 + 0.1 * t * t + (i % 2) * 0.05), ex = l.xc, ey = l.tip + l.a * 0.9;   // 起点左右拉开、高低错开（同一点放射读成伞骨）
    return [[sx, sy], [sx + (ex - sx) * 1.1, sy - C * 0.15], [ex, sy - C * 0.4], [ex, ey]]; });
}
const bez = ([p0, p1, p2, p3], t) => { const m = 1 - t, f = (k) => m * m * m * p0[k] + 3 * m * m * t * p1[k] + 3 * m * t * t * p2[k] + t * t * t * p3[k];
  const d = (k) => 3 * m * m * (p1[k] - p0[k]) + 6 * m * t * (p2[k] - p1[k]) + 3 * t * t * (p3[k] - p2[k]); return [f(0), f(1), Math.atan2(d(1), d(0))]; };
function bluntLeaf(g, x, y, L, a, wf = 0.33) {   // 钝头叶：叶基在 (x, y)，朝角度 a
  g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(L / 2, 0, L / 2, (L * wf) / 2, 0, 0, Math.PI * 2); g.fill(); g.restore();
}
/** 第 16 版印刷：底 #8c9452 → 背光暗层（垂坠圆齿边，约 35%）→ 柳枝骨架 → 20–24 片钝头柳叶（亮 45% / 深 30% / 秋黄 25%，带唇边和短投影）
 *  → 2 个瓣头秋黄叶簇 → 冠肩迎光暖唇光 #e6dcae → 树干 #5a3e2a + 结疤。外轮廓切边由卡片本身印，缝内不加线。 */
export function paintWillow16(geom) {
  const BASE = '#8c9452', DARK = '#646e3c', BR = '#5a5f34', LITE = '#b8b46a', DEEP = '#6f7a40', GOLD = '#c8a848', LIP = '#e6dcae', BARK = '#5a3e2a';
  return (P) => {
    const { r } = P, { W, C, top, yb, cx, hw, lobes } = geom, Lf = W / 6;
    P.fill(BASE); P.felt(0.18);
    P.layer((g) => willowBellTrunk(g, geom, 0.94), BARK, { lip: 0.6 });
    P.draw((g) => { g.fillStyle = shade(BARK, -0.3); const y = yb * 0.45, x = cx(yb) * 0.3; D.ell(g, x + geom.trunkW * 0.1, y, geom.trunkW * 0.16, geom.trunkW * 0.24); D.ell(g, x * 1.4 - geom.trunkW * 0.12, y + yb * 0.3, geom.trunkW * 0.12, geom.trunkW * 0.18); });   // 结疤
    P.layer((g) => {   // 背光暗层：右侧（背光）几条垂坠宽带，下端圆齿、高低错落，不做水平分界
      const n = 4; for (let i = 0; i < n; i++) { const s0 = 0.06 + i * 0.05, y0 = top - s0 * C, x = cx(y0) + W * (0.14 + i * 0.1), wB = W * (0.16 + r() * 0.05), yE = yb + C * (0.1 + ((i * 7) % 4) * 0.07 + r() * 0.05);
        g.fillRect(x, yE, W * 0.8, y0 - yE); D.ell(g, x + wB / 2, yE, wB / 2, wB * 0.6); }
      const l = lobes[lobes.length - 1]; D.ell(g, l.xc, l.tip + l.a, l.a, l.a); g.fillRect(l.xc - l.a, l.tip + l.a, l.a * 2, C * 0.25);
    }, DARK, { lip: 0.3, shadow: 0.25 });
    const strands = [];   // 16b：每瓣两条长垂丝，从冠肩垂到瓣尖（散叶印刷盲认看不出"垂"）
    lobes.forEach((l, li) => { for (const f of [-0.45, 0.45]) { const x = l.xc + f * l.a, s0 = 0.06 + 0.5 * ((x - cx(top)) / (W * 0.5)) ** 2 * 0.3; strands.push({ x, y0: top - Math.min(0.28, s0) * C, y1: l.tip + l.a * 0.7, li }); } });
    P.layer((g) => { for (let k = 0; k + 1 < strands.length; k++) { const a = strands[k], b = strands[k + 1], x = (a.x + b.x) / 2, y0 = Math.max(a.y0, b.y0) - C * 0.12;   // 丝间暗缝
      g.fillRect(x - W * 0.016, a.li === b.li ? Math.max(a.y1, b.y1) : yb, W * 0.032, y0 - yb); } }, DARK, { lip: 0, shadow: 0.2 });
    P.draw((g) => { g.strokeStyle = BR; g.lineWidth = W * 0.022; g.lineCap = 'round'; for (const st of strands) { g.beginPath(); g.moveTo(st.x, st.y0); g.lineTo(st.x, st.y1); g.stroke(); } });
    const leaves = [], Ls = W / 9;
    strands.forEach((st, k) => { const n = Math.max(4, Math.floor((st.y0 - st.y1) / (Ls * 0.9))); for (let j = 0; j < n; j++) { const y = st.y0 - (j + 0.5) * (st.y0 - st.y1) / n, side = (j + k) % 2 ? 1 : -1;
      leaves.push([st.x, y, -Math.PI / 2 + side * (0.5 - 0.3 * j / n), j >= n - 2 && k % 3 === 1 ? GOLD : k % 2 ? DEEP : LITE]); } });
    for (const col of [DEEP, LITE, GOLD]) P.layer((g) => leaves.forEach(([x, y, a, c]) => { if (c === col) bluntLeaf(g, x, y, Ls, a, 0.3); }), col, { lip: 0.6, shadow: 0.35 });
    const gi = [1, lobes.length - 2].map((i) => lobes[Math.min(lobes.length - 1, i)]);   // 秋意：两个瓣头印秋黄叶簇
    P.layer((g) => gi.forEach((l) => { for (let k = 0; k < 3; k++) bluntLeaf(g, l.xc + (k - 1) * l.a * 0.45, l.tip + l.a * 1.5, Lf * 0.8, -Math.PI / 2 + (k - 1) * 0.35); }), GOLD, { lip: 0.6, shadow: 0.35 });
    P.draw((g) => { g.strokeStyle = LIP; g.lineWidth = W * 0.024; g.lineCap = 'round'; g.beginPath();   // 冠肩迎光（左上）暖唇光，切边内侧
      for (let k = 0; k <= 12; k++) { const s = 0.03 + 0.42 * k / 12, y = top - s * C, x = cx(y) - hw(s); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); });
    P.innerShade(shade(DARK, -0.35), { alpha: 0.12, blurPx: 9 });
  };
}

/** 背光侧压暗切边（3c-1 评审 C9）：图集精灵自带一圈奶油色贴纸描边，背光的下沿、右沿也亮，像贴纸白边。
 *  逐段按边的朝向判断（第 3 轮：整卡一条对角渐变时，偏在卡片一侧的柱子右沿落进"受光半区"没压到）：
 *  外轮廓的外法线背着光 → 压暗；镂空孔的边，卡片一侧的法线朝光（孔的上沿、左沿）→ 压暗。先压暗、再套 withRim。 */
export function shadeRim(paint, { width = 0.05, color = '#3e2414', alpha = 0.7, light = [-0.75, 0.65], holes = null, ring = null } = {}) {   // holes：镂空的内边
  return (P) => {
    paint(P);
    const { g, pts } = P;
    const ll = Math.hypot(light[0], light[1]) || 1;
    const lx = light[0] / ll;
    const ly = light[1] / ll;
    const strokeShaded = (poly, side) => {   // side 1：外轮廓（外法线背光才压）；-1：孔（卡片侧法线朝光才压）
      let area = 0;
      for (let i = 0; i < poly.length; i++) {
        const [x0, y0] = poly[i];
        const [x1, y1] = poly[(i + 1) % poly.length];
        area += x0 * y1 - x1 * y0;
      }
      const sgn = area >= 0 ? 1 : -1;
      for (let i = 0; i < poly.length; i++) {
        const [x0, y0] = poly[i];
        const [x1, y1] = poly[(i + 1) % poly.length];
        const len = Math.hypot(x1 - x0, y1 - y0);
        if (len < 1e-9) continue;
        const nx = (sgn * (y1 - y0)) / len;   // 多边形外法线
        const ny = (sgn * -(x1 - x0)) / len;
        const k = side > 0 ? -(nx * lx + ny * ly) : nx * lx + ny * ly;
        if (k <= 0.1) continue;
        g.globalAlpha = alpha * Math.min(1, k * 1.4);
        g.beginPath();
        g.moveTo(x0, y0);
        g.lineTo(x1, y1);
        g.stroke();
      }
    };
    P.clip();
    g.save();
    g.strokeStyle = color;
    g.lineWidth = width * 2;
    g.lineCap = 'round';
    if (ring) { g.save(); g.globalCompositeOperation = 'multiply'; g.strokeStyle = ring; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.stroke(); g.restore(); }   /* 出口第 40 轮（甲：近处花丛一圈偏宽的浅边）：图集自带的奶油描边整圈先压成纸色，受光那侧再由切边提亮 */
    strokeShaded(pts, 1);
    for (const hole of holes || []) strokeShaded(hole, -1);
    g.restore();
    P.unclip();
  };
}
