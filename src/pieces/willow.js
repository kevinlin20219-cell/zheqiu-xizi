// 垂柳（12-22 单独重做，湖里垂柳和柳廊共用）。骨架照西湖边的真柳（参考照片 17 白堤 / 北山街）：
//   直立的主干露出下半截 → 在冠下分成几根向上散开的主枝 → 叶帘从枝上拱出来、竖直垂下 → 帘与帘之间透底。
// 一绺帘 = 2–3 条柳条，根部并在一起、梢头长短不齐；一条柳条 = 一串披针叶（窄带打底，叶一左一右顺着往下叠），不是光杆、也不是撒在冠上的碎叶。
// 十字的第二片也从同一根主干（插槽轴线 x = 0）上长出自己的枝和帘，不再是一块悬空的叶板。
// 长度单位 = 树高 h；根在 (0, 0)，y 朝上。几何由轮廓和印刷共用（E033）。每个变体的枝和帘逐根摆好（FORMS），随机量只做小抖动、用自己的随机流（E110）。
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { drawn } from './papercut.js';
import { innerHoles } from './atlas.js';

const { shade, mix, fillLimb, fillLeaf, limbPoint } = P2;
const BACK = 0, MID = 1, FRONT = 2;

/** 四个变体。trunk：{ root 根脚偏离插槽轴线（干的歪斜靠它，分叉点永远在轴线 x = 0 上：第二片的枝才接得上主干）, fork 分叉高, bend 中段偏移, w [根宽, 叉处宽], twin 干上再分出的一叉 [起点高, 控制点, 终点] }；wind：帘梢随风偏；
 *  limbs / limbs2（主片 / 第二片）：每根主枝是一道拱 { up 升起的控制点, over 拱过去的控制点, tip 枝梢, w 枝根宽, from 起点高（第二片从冠顶下分出来，不从干中段）, rag 这一束各条的长短差（不写就用 WILLOW.ragged）, patch 补在缺口上的叶 [x, y, 角, 长],
 *  hang [里侧 x, 外侧 x, 柳条数, 里侧梢高, 外侧梢高] }。一根枝挂一束帘；束与束之间空出 5–8% 冠宽，从下沿一直透到枝下。 */
const FORMS = [
  { // v0 端正的壮年柳：四枝错层，两侧长、中间短，干露出来；最高的一束偏左
    trunk: { root: 0.015, fork: 0.66, bend: -0.02, w: [0.082, 0.036] }, wind: 0.012,
    limbs: [
      { from: 0.4, up: [-0.1, 0.62], over: [-0.26, 0.86], tip: [-0.42, 0.66], w: 0.034, hang: [-0.14, -0.43, 6, 0.34, 0.1] },
      { from: 0.45, up: [0.1, 0.64], over: [0.26, 0.83], tip: [0.42, 0.62], w: 0.034, hang: [0.15, 0.42, 6, 0.34, 0.13] },
      { up: [0.01, 0.92], over: [-0.07, 1.14], tip: [-0.24, 0.9], w: 0.028, hang: [-0.05, -0.24, 5, 0.56, 0.36] },
      { from: 0.58, up: [0.05, 0.8], over: [0.13, 0.99], tip: [0.28, 0.78], w: 0.026, hang: [0.07, 0.28, 5, 0.54, 0.38], patch: [[0.212, 0.875, -1.5, 0.12], [0.243, 0.85, -1.68, 0.12]] }],
    limbs2: [
      { from: 0.66, up: [-0.05, 0.84], over: [-0.2, 0.98], tip: [-0.36, 0.76], w: 0.028, hang: [-0.12, -0.36, 5, 0.42, 0.2] },
      { from: 0.62, up: [0.05, 0.8], over: [0.2, 0.96], tip: [0.36, 0.74], w: 0.028, hang: [0.12, 0.36, 5, 0.44, 0.18] }] },
  { // v1 矮壮老柳：粗干低分叉，三根大枝，最高的在右；左边一帘垂到近地，中间一束垂在干前
    trunk: { root: -0.02, fork: 0.44, bend: 0.04, w: [0.135, 0.075] }, wind: -0.01,
    limbs: [
      { from: 0.29, up: [-0.102, 0.56], over: [-0.251, 0.86], tip: [-0.4, 0.6], w: 0.048, hang: [-0.14, -0.4, 6, 0.28, 0.09], rag: [0.1, 0.0, 0.42, 0.04, 0.36, 0.1] },
      { from: 0.36, up: [0.102, 0.72], over: [0.205, 1.1], tip: [0.391, 0.78], w: 0.048, hang: [0.112, 0.391, 6, 0.4, 0.1] },
      { up: [-0.009, 0.74], over: [-0.074, 0.98], tip: [-0.195, 0.78], w: 0.036, hang: [-0.019, -0.195, 4, 0.42, 0.46] }],
    limbs2: [
      { from: 0.56, up: [-0.047, 0.78], over: [-0.186, 0.94], tip: [-0.335, 0.68], w: 0.034, hang: [-0.112, -0.335, 5, 0.38, 0.14] },
      { from: 0.6, up: [0.047, 0.82], over: [0.186, 1.0], tip: [0.326, 0.76], w: 0.034, hang: [0.112, 0.326, 5, 0.4, 0.2] }] },
  { // v2 高挑柳：细干，冠窄而长；顶上分成两小束，左边一束长帘遮住上半截干
    trunk: { root: -0.025, fork: 0.68, bend: 0.025, w: [0.068, 0.034] }, wind: 0.01,
    limbs: [
      { from: 0.42, up: [-0.08, 0.64], over: [-0.17, 0.86], tip: [-0.3, 0.66], w: 0.028, hang: [-0.1, -0.3, 5, 0.26, 0.12] },
      { from: 0.5, up: [0.07, 0.68], over: [0.16, 0.9], tip: [0.29, 0.7], w: 0.028, hang: [0.13, 0.3, 4, 0.4, 0.17] },
      { up: [0.0, 0.92], over: [-0.05, 1.15], tip: [-0.19, 0.94], w: 0.024, hang: [-0.035, -0.19, 4, 0.6, 0.36] },
      { up: [0.01, 0.9], over: [0.07, 1.06], tip: [0.19, 0.88], w: 0.022, hang: [0.055, 0.19, 3, 0.64, 0.46] }],
    limbs2: [
      { from: 0.72, up: [-0.04, 0.9], over: [-0.15, 1.02], tip: [-0.29, 0.8], w: 0.024, hang: [-0.09, -0.29, 5, 0.48, 0.28] },
      { from: 0.66, up: [0.04, 0.82], over: [0.15, 0.96], tip: [0.29, 0.74], w: 0.024, hang: [0.09, 0.29, 5, 0.42, 0.18] }] },
  { // v3 临水柳：干微微斜（约 8°），帘子一边长一边短、梢头被风带着；迎风的左侧也有一帘
    trunk: { root: -0.07, fork: 0.54, bend: -0.005, w: [0.092, 0.046] }, wind: 0.05,
    limbs: [
      { from: 0.45, up: [-0.08, 0.66], over: [-0.18, 0.88], tip: [-0.33, 0.7], w: 0.034, hang: [-0.12, -0.33, 5, 0.36, 0.22] },
      { from: 0.38, up: [0.12, 0.6], over: [0.3, 0.86], tip: [0.47, 0.62], w: 0.04, hang: [0.17, 0.47, 6, 0.3, 0.12] },
      { up: [0.0, 0.8], over: [-0.04, 1.05], tip: [-0.17, 0.88], w: 0.03, hang: [-0.045, -0.17, 3, 0.58, 0.44] },
      { up: [0.05, 0.82], over: [0.14, 1.08], tip: [0.3, 0.84], w: 0.032, hang: [0.09, 0.29, 4, 0.52, 0.34] }],
    limbs2: [
      { from: 0.66, up: [-0.05, 0.84], over: [-0.17, 0.96], tip: [-0.33, 0.76], w: 0.028, hang: [-0.11, -0.33, 5, 0.44, 0.26] },
      { from: 0.62, up: [0.05, 0.8], over: [0.2, 0.98], tip: [0.38, 0.72], w: 0.03, hang: [0.13, 0.38, 5, 0.42, 0.16] }] },
];

/** 共用参数。hk 高度倍数（按变体）；k2 第二片高（× 主片）；cross 十字摆法 { turn 主片离镜头, angle 两片夹角 }：第二片离镜头 |turn| + angle = 33°，镜头转 ±25° 时投影宽 ≥ 自身的一半，不会侧成一根刀片（原来 56°：左转 25° 正好成侧边，12-22 两位评审都判高级问题）；主片右转 25° 只偏 17°，还吃得到主光，不发褐；
 *  side 叶帘侧边的纸色（深橄榄棕；侧面背光，纸色本身要亮，画面上才落在正面的 0.4–0.55 倍，不成近黑的粗边，W-07）；sideLit 侧边最少吃到主光的几成（只提背光侧，枝顶不发黄）；trunkSide 树干段的侧边 [乘色, 离轴线多远以内（单位）, 每高 1 单位收窄多少, 杈口处的乘色, 从哪个高度起换, 换完的高度]（杈口朝上的一小块侧边正对镜头，用树脚的深褐会在主枝上冒出一个黑点）；dark 每束里侧、枝正下方的叶印深一档的比例（只管颜色，用单独的随机流，不动造型）；rim [亮边宽, 墨线宽]（世界单位，自己描：默认的墨线占到窄柳条宽的三成多）；
 *  strand 柳条打底带宽；leaf [叶长, 半宽比, 沿条间距, 往两侧撇开的角, 离竖直最多偏多少]（冠顶的叶不许横刺，横刺读成棕榈）；ragged 相邻柳条的长短差（占条长）；gapJit 一束里条距的随机起伏；arch 柳条从枝上拱起多高；dim2 第二片印刷压暗；cover 枝的外缘盖叶 [从枝的几成处开始, 间距, 抽掉几成]，每三片有一片压在枝的外侧（只在枝已经往下拱的那段），叶尖略往里收、贴着枝走：往外撇会横翘成小刺；弧顶（flat 1）再往里压，不平搭在树顶上（12-22 用户要求收）（枝整条裸着读成棕榈的叶柄）；hole 冠里透底的缝剪穿的 [最小面积（单位²）, 最小平均宽 / 冠宽, 最小高宽比]（太窄的只剩两道墨线，读成碎黑点；矮胖的带着叶尖缺口，读成撕破的星形洞，r7 两位评审）；trunk2 第二片的树干 [宽 / 主干宽, 根脚偏移 / 主干的偏移]：落到地，树脚看得出两片相插（r7 两位评审）；
 *  thin 薄叶透光：落在柳叶上的影子最多压到主光的这个比例（两片离得近，前片的影子把后片整束压成焦褐，12-22 两位评审）。 */
export const WILLOW = { forms: FORMS, hk: [1, 0.94, 1.12, 1.0], k2: 0.92, cross: { turn: -8, angle: 25 }, side: '#7a7250', sideLit: 0.42, trunkSide: [[0.5, 0.36, 0.34], 1.16, 0.17, [0.86, 0.62, 0.7], 3.4, 4.2], thin: 0.76, rim: [0.01, 0.018], dark: 0.55,
  strand: 0.018, leaf: [0.082, 0.15, 0.034, 0.24, 0.6], ragged: [0.0, 0.22, 0.08, 0.3, 0.04, 0.16, 0.26], gapJit: 0.36, arch: 0.012, dim2: -0.1, cover: [0.36, 0.086, 0.12], trunk2: [0.66, 0.6], hole: [0.05, 0.009, 1.5] };

/** 叶尖一律朝下：离竖直最多偏 m 弧度（冠顶盖叶每片的上限不同：全截在同一个角度就成平行的斜排线，E125）。 */
const droop = (a, m = WILLOW.leaf[4]) => { const d = a + Math.PI / 2; return Math.max(-m, Math.min(m, Math.atan2(Math.sin(d), Math.cos(d)))) - Math.PI / 2; };
const bez = ([a, b, c, d], s) => { const m = 1 - s, k = [m * m * m, 3 * m * m * s, 3 * m * s * s, s * s * s], j = [3 * m * m, 6 * m * s, 3 * s * s];
  return [0, 1].map((i) => a[i] * k[0] + b[i] * k[1] + c[i] * k[2] + d[i] * k[3]).concat([0, 1].map((i) => (b[i] - a[i]) * j[0] + (c[i] - b[i]) * j[1] + (d[i] - c[i]) * j[2])); };

/** 主干中线上高 y 处的点（枝从这里长出来，分叉错开高度）。 */
const trunkAt = (T, y) => { const u = y / T.fork, m = 1 - u; return [m * m * T.root + 2 * m * u * (T.root / 2 + T.bend), y]; };
/** 一片的几何。second：十字的另一片（没有主干，枝从插槽轴线上、冠顶下面长出来）。 */
export function willowGeom(seed, h, v, { second = false } = {}) {
  const F = WILLOW.forms[v], T = F.trunk, r = P2.rng(6400 + seed * 13 + (second ? 7 : 0)), S = (p) => [p[0] * h, p[1] * h], strands = []; let bi = 0;
  const limbs = (second ? F.limbs2 : F.limbs).map((L) => {
    const C = [second ? [0, L.from] : trunkAt(T, L.from ?? T.fork), L.up, L.over, L.tip], [xIn, xOut, n, eIn, eOut] = L.hang, out = Math.sign(xOut - xIn), rot = Math.floor(r() * 7), gold = Math.floor(r() * n), b = bi++;
    const onLimb = (x) => { let best = null; for (let i = 20; i <= 100; i++) { const q = bez(C, i / 100), d = Math.abs(q[0] - x); if (!best || d < best[0]) best = [d, q]; } return best[1]; };   // 枝的拱段上 x 处的点
    for (let j = 0; j < n; j++) {
      const f = Math.max(0, Math.min(1, (j + (j > 0 && j < n - 1 ? (r() - 0.5) * 2 * WILLOW.gapJit : 0)) / (n - 1))), [x0, y0] = onLimb(xIn + (xOut - xIn) * f);
      const e0 = eIn + (eOut - eIn) * f, yE = e0 + (y0 - e0) * (L.rag ? L.rag[j] : WILLOW.ragged[(j + rot) % 7]) * (0.85 + 0.3 * r()), dx = out * 0.012 * (0.4 + f), x3 = x0 + dx + F.wind * (y0 - yE) + (r() - 0.5) * 0.012;
      const p = [[x0, y0], [x0 + dx * 0.6, y0 + WILLOW.arch * (0.5 + f)], [x0 + dx, y0 - (y0 - yE) * 0.4], [x3, yE]].map(S);
      let len = 0; for (let i = 0, q = bez(p, 0); i < 12; i++) { const n1 = bez(p, (i + 1) / 12); len += Math.hypot(n1[0] - q[0], n1[1] - q[1]); q = n1; }
      const nl = Math.max(3, Math.round(len / (h * WILLOW.leaf[2]))), leaves = [], g0 = 0.5 + 0.2 * r(), tipGold = (j + b) % 3 === 0;
      for (let k = 0; k < nl; k++) { const t = (0.88 * (k + 0.35)) / nl, [x, y, tx, ty] = bez(p, t), sd = (k + j) % 2 ? 1 : -1;
        leaves.push({ x, y, a: droop(Math.atan2(ty, tx) + sd * (WILLOW.leaf[3] + (r() - 0.5) * 0.12)), L: h * WILLOW.leaf[0] * (1 - 0.15 * t) * (0.9 + r() * 0.2), k: k + j, gold: (j === gold && Math.abs(t - g0) < 0.09) || (tipGold && t > 0.74) }); }   // 藤黄成小簇：一簇在条的中段，一部分条的梢头也黄
      { const [x, y, tx, ty] = bez(p, 0.9); leaves.push({ x, y, a: Math.atan2(ty, tx), L: h * WILLOW.leaf[0] * 0.9, k: nl + j, gold: tipGold }); }   // 梢头一片顺着往下
      strands.push({ p, layer: j === n - 1 ? FRONT : [MID, FRONT, MID, BACK][(j + b) % 4], leaves, f: j / n, w: h * WILLOW.strand });   // 最暗一档（BACK）每四条至多一条，不连着
    }
    for (let t = 0.36; t < 0.99; t += 0.062 * (0.6 + 0.8 * r())) { r(); r(); r(); }   // 消耗第 7 轮盖叶的抽取次数：后面几束垂条才和用户选定的造型一模一样（E110 的做法）
    const rc = P2.rng(8800 + seed * 13 + b * 31 + (second ? 7 : 0)), cover = [];
    for (let t = WILLOW.cover[0], k = 0; t < 0.99; t += WILLOW.cover[1] * (0.7 + 0.6 * rc()), k++) { const [x, y, tx, ty] = bez(C, t), skip = rc() < WILLOW.cover[2], tl = Math.hypot(tx, ty) || 1, up = k % 3 === 1 && ty < 0.1 * tl, flat = Math.max(0, 1 + (2.5 * ty) / tl), off = up ? L.w * 0.3 * (1 - flat) : 0, nx = (-ty / tl) * out * off, ny = (tx / tl) * out * off, j1 = rc(), j2 = rc(), j3 = rc(); if (skip && !up) continue;   // 枝的外缘盖叶
      cover.push({ x: (x + nx) * h, y: (y + 0.004 + ny) * h, a: up ? Math.atan2(ty, tx) - out * (0.1 + 0.16 * j1 + 0.4 * flat) : droop(Math.atan2(ty, tx) - out * ((k % 2 ? 0.05 : 0.45) + (j1 - 0.5) * 0.7), 0.3 + 0.55 * j3), L: h * WILLOW.leaf[0] * (up ? 0.95 : 1.36) * (0.78 + 0.44 * j2), k: k + b, dark: !up && k % 4 === 2, gold: false }); }
    for (const [x, y, a, l] of L.patch || []) cover.push({ x: x * h, y: y * h, a, L: l * h, k: cover.length, gold: false });
    return { p: C.map(S), w: h * L.w, cover };
  });
  { const r2 = P2.rng(7700 + seed * 13 + (second ? 7 : 0)); for (const st of strands) st.leaves.forEach((l, i) => { const q = r2(); l.dark = i < st.leaves.length * 0.5 && q < WILLOW.dark * (st.f < 0.6 ? 1 : 0.35); }); }
  const k2 = second ? WILLOW.trunk2 : [1, 1], trunk = [T.root * k2[1] * h, 0, (T.root / 2 + T.bend) * k2[1] * h, T.fork * 0.5 * h, 0, T.fork * h, T.w[0] * k2[0] * h, T.w[1] * (second ? 0.8 : 1) * h];
  let half = 0; for (const st of strands) for (const q of st.p) half = Math.max(half, Math.abs(q[0]));
  return { h, v, second, strands, limbs, trunk, stem: second ? [Math.min(...F.limbs2.map((L) => L.from)) * h, Math.max(...F.limbs2.map((L) => L.from)) * h] : null, half };
}

const band = (g, p, w0, taper, s1 = 1) => { const L = [], R = [], N = 18;   // 沿三次曲线的带，梢宽 = 根宽 × taper
  for (let i = 0; i <= N; i++) { const s = (s1 * i) / N, [x, y, tx, ty] = bez(p, s), d = Math.hypot(tx, ty) || 1, w = (w0 * (1 - (1 - taper) * s)) / 2; L.push([x - (ty / d) * w, y + (tx / d) * w]); R.push([x + (ty / d) * w, y - (tx / d) * w]); }
  g.beginPath(); L.concat(R.reverse()).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
const strandBand = (g, st, k = 1) => band(g, st.p, st.w * k, 0.42, 0.93);   // 到 0.93 为止：再往下只有梢头那片叶，不露方头
const leafFill = (g, l, k = 1) => fillLeaf(g, l.x, l.y, l.L * k, l.a, WILLOW.leaf[1] * k);
function trunkFill(g, G, k = 1) {
  if (G.stem) { const [y0, y1] = G.stem, w = G.h * 0.045 * k; fillLimb(g, 0, y0 - G.h * 0.09, 0, (y0 + y1) / 2, 0, y1 + G.h * 0.02, w * 0.25, w); }   // 第二片：干顶到枝之间的一小段，把两侧的枝连成一片
  const [x0, y0, cx, cy, x1, y1, w0, w1] = G.trunk, X = (o) => x0 + o * w0 * k, y = (q) => G.h * q; fillLimb(g, x0, y0, cx, cy, x1, y1, w0 * k, w1 * k);
  g.beginPath(); g.moveTo(X(-0.74), 0); g.quadraticCurveTo(X(-0.8), y(0.028), X(-0.6), y(0.036)); g.quadraticCurveTo(X(-0.46), y(0.046), x0 + (cx - x0) * 0.3 - w0 * 0.44 * k, y(0.1));   // 根脚：两个圆钝的根瓣（尖三角像金属底座）
  g.lineTo(x0 + (cx - x0) * 0.3 + w0 * 0.44 * k, y(0.1)); g.quadraticCurveTo(X(0.46), y(0.034), X(0.56), y(0.026)); g.quadraticCurveTo(X(0.72), y(0.02), X(0.68), 0); g.closePath(); g.fill();
}
const limbsFill = (g, G, k = 1) => { for (const L of G.limbs) band(g, L.p, L.w * k, 0.35); };

const cutDraw = (G, k = 1) => (g) => { trunkFill(g, G); limbsFill(g, G); for (const L of G.limbs) for (const l of L.cover) leafFill(g, l, k); for (const st of G.strands) { strandBand(g, st, k * k); for (const l of st.leaves) leafFill(g, l, k); } };
export function willowOutline(G, name) { return drawn(cutDraw(G), { w: G.half * 2.3 + G.h * 0.15, h: G.h * 1.08, name }); }
/** 冠里条与条、枝与帘之间围住的空当：剪穿，真的透底（12-22 两位评审：冠顶是实心"拇指"、枝下是没印的平板）。只剪主片；第二片的枝不叠，围不出空当。描孔时叶子放大一点：孔边离印的叶子留一线，不剪出带刺的破口。 */
export function willowHoles(G, pts) {
  const inside = ([x, y]) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xa, ya] = pts[i], [xb, yb] = pts[j]; if (ya > y !== yb > y && x < ((xb - xa) * (y - ya)) / (yb - ya) + xa) c = !c; } return c; };
  const wide = (h) => { let A = 0, q = 0; h.forEach(([x, y], i) => { const [x1, y1] = h[(i + 1) % h.length]; A += x * y1 - x1 * y; q += Math.hypot(x1 - x, y1 - y); }); const X = h.map((e) => e[0]), Y = h.map((e) => e[1]); return Math.abs(A) / q >= WILLOW.hole[1] * G.half * 2 && Math.max(...Y) - Math.min(...Y) >= WILLOW.hole[2] * (Math.max(...X) - Math.min(...X)); };   // 平均宽 = 2 × 面积 / 周长
  return (innerHoles(cutDraw(G, 1.18), G.half * 2.3 + G.h * 0.15, G.h * 1.08 * 1.1, WILLOW.hole[0], P2) || []).filter((h) => h.every(inside) && wide(h));   // 叶子放大后才围起来的空当，实际通到轮廓外：不能再剪（孔压着外轮廓，三角化会出白屑）
}

/** 切边墨线，也是纸片裁边外的出血色：出血留默认的奶油色，会从边缘渗进来，树脚一条白线、条子两侧浅边（r5 两位评审）。 */
export const willowInk = (PAL) => mix(shade(mix(PAL.willow, PAL.moss, 0.35), -0.5), PAL.ink, 0.22);

/** 印刷：后层帘（深一档）→ 主干和主枝 → 中层帘（柳黄绿）→ 前层帘（迎光、偏黄）。每层：打底带一档、叶两档交替；藤黄叶成小簇。最后自己描切边：墨线细、偏橄榄，亮边只在受光侧。 */
export function paintWillow(PAL, G) {
  const dim = G.second ? WILLOW.dim2 : 0, base = shade(mix(PAL.willow, PAL.moss, [0.3, 0.5, 0.15, 0.4][G.v]), 0.14 + dim), gold = shade(mix(PAL.gamboge, PAL.willow, 0.15), 0.04 + dim * 0.7);
  const tone = { deep: shade(mix(base, PAL.evergreen, 0.62), -0.1), [BACK]: [shade(mix(base, PAL.evergreen, 0.4), -0.2), shade(mix(base, PAL.evergreen, 0.4), -0.08), shade(mix(base, PAL.evergreen, 0.3), 0.02)],
    [MID]: [shade(base, -0.24), shade(base, -0.08), shade(mix(base, PAL.gamboge, 0.12), 0.14)],
    [FRONT]: [shade(base, -0.12), shade(mix(base, PAL.gamboge, 0.06), 0.06), shade(mix(base, PAL.gamboge, 0.22), 0.36)] };
  const bark = shade(mix(PAL.ochre, PAL.tile, 0.66), 0.1), FL = { depth: 0.55, shade: 0 };
  return (P) => {
    P.fill(tone[BACK][0]);
    for (const m of [0, 1]) P.layer((g) => { const d = G.h * 0.05; for (let i = -Math.ceil(G.half / d); i <= G.half / d; i++) for (let y = G.h * 1.0, k = 0; y > G.h * 0.1; y -= G.h * 0.045, k++) if ((k + i + 99) % 2 === m) fillLeaf(g, i * d, y, G.h * 0.085, -Math.PI / 2 + (m ? 0.2 : -0.2), 0.17); }, tone[m ? MID : BACK][1], { depth: 0.55, shade: 0, lip: 0.2, shadow: 0.5 });   // 枝和帘围出来的空当：印成冠里深处的柳条，不是一块平板
    const curtain = (c) => { const S = G.strands.filter((s) => s.layer === c), all = S.flatMap((s) => s.leaves), T = tone[c];
      P.layer((g) => S.forEach((s) => strandBand(g, s, 0.95)), T[0], { ...FL, lip: 0, shadow: c === BACK ? 0 : c === FRONT ? 1.1 : 0.8 });
      P.layer((g) => all.forEach((l) => { if (!l.gold && l.dark) leafFill(g, l, 0.94); }), tone.deep, { ...FL, lip: 0.3, shadow: 0.5 });
      for (const m of [0, 1]) P.layer((g) => all.forEach((l) => { if (!l.gold && !l.dark && l.k % 2 === m) leafFill(g, l, 0.94); }), T[m + 1], { ...FL, lip: 0.35, shadow: 0.5 });
      P.layer((g) => all.forEach((l) => { if (l.gold) leafFill(g, l, 0.94); }), gold, { ...FL, lip: 0.4, shadow: 0.5 }); };
    curtain(BACK);
    P.layer((g) => { limbsFill(g, G, 0.92); trunkFill(g, G, 0.94); }, bark, { ...FL, lip: 0.4, shadow: 0.7 });
    if (G.trunk) P.draw((g) => {   // 树皮：三档明暗的竖向树皮块 + 长短不一的裂纹 + 一片苔 + 树节（每个变体形状、高度不同，v2 没有）
      const [x0, y0, cx, cy, x1, y1, w0, w1] = G.trunk, R = P2.rng(910 + G.v * 17), at = (t) => { const [x, y] = limbPoint(x0, y0, cx, cy, x1, y1, t); return [x, y, w0 + (w1 - w0) * t]; };
      const plate = (o, a, b, w, c) => { g.fillStyle = c; g.beginPath(); const L = [], Q = []; for (let i = 0; i <= 8; i++) { const u = i / 8, [x, y, W] = at(a + (b - a) * u), k = (W * w * Math.sin(Math.PI * (0.08 + 0.84 * u))) / 2, d = W * 0.025 * Math.sin(i * 2.3 + o * 9); L.push([x + o * W - k + d, y]); Q.push([x + o * W + k + d, y]); } L.concat(Q.reverse()).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
      for (const [o, a, w, c] of [[-0.33, 0.06, 0.24, 0.16], [-0.1, 0.2, 0.26, 0.09], [0.32, 0.1, 0.26, -0.2], [0.14, 0.46, 0.24, 0.1], [-0.28, 0.5, 0.24, 0.2], [-0.34, 0.28, 0.26, 0.24], [0.3, 0.56, 0.22, -0.18]]) { const q = (R() - 0.5) * 0.12; plate(o, Math.max(0.03, a + q), a + q + 0.3 + 0.1 * R(), w, shade(bark, c)); }
      for (const o of [-0.21, 0.02, 0.21, -0.38, 0.4, 0.1]) { const a = 0.04 + 0.5 * R(); plate(o, a, a + 0.22 + 0.2 * R(), 0.06 + 0.025 * R(), shade(bark, -0.42)); }
      plate(-0.36, 0.0, 0.2, 0.2, mix(bark, PAL.moss, 0.6)); plate(-0.24, 0.0, 0.12, 0.14, mix(bark, PAL.moss, 0.45));
      const K = G.second ? null : [[0.5, 0.15, 2.0, 0.2], [0.4, 0.13, 2.1, -0.35], null, [0.62, 0.13, 2.2, 0.15]][G.v];
      if (K) { const [x, y, W] = at(K[0]); for (const [q, c] of [[1, -0.27], [0.55, 0.04]]) { g.fillStyle = shade(bark, c); g.beginPath(); g.ellipse(x - W * 0.2, y, W * K[1] * q, W * K[1] * q * K[2], K[3], 0, Math.PI * 2); g.fill(); } } });
    curtain(MID);
    P.layer((g) => G.limbs.forEach((L) => L.cover.forEach((l) => { if (l.dark) leafFill(g, l, 0.94); })), tone.deep, { ...FL, lip: 0.3, shadow: 0.5 });
    for (const m of [0, 1]) P.layer((g) => G.limbs.forEach((L) => L.cover.forEach((l) => { if (!l.dark && l.k % 2 === m) leafFill(g, l, 0.94); })), tone[m ? FRONT : MID][m ? 1 : 2], { ...FL, lip: 0.35, shadow: 0.6 });
    curtain(FRONT);
    P.rim({ width: WILLOW.rim[0], darkWidth: WILLOW.rim[1], dark: willowInk(PAL), skip: (xa, ya, xb, yb) => Math.max(ya, yb) < 0.01 });
  };
}

/** 薄叶透光：柳帘是薄纸，落在上面的影子不许整块压黑（WILLOW.thin）。只改这一种材质的着色器，别的纸件不变。 */
export function thinLeaf(mats) {
  const from = 'mix( uPaperLeak, vec3( 1.0 ), gPaperShadow )';
  const nl = 'float front = saturate( ( nl + uPaperWrap ) / ( 1.0 + uPaperWrap ) );';
  mats.forEach((m, i) => { if (!m || m.userData.thin) return; const old = m.onBeforeCompile, sideM = i === 1; m.userData.thin = true;
    m.onBeforeCompile = (sh, r) => { old.call(m, sh, r); if (!sh.fragmentShader.includes(from) || !sh.fragmentShader.includes(nl)) throw new Error('thinLeaf：纸材质的着色器变了，找不到影子那一行');
      sh.fragmentShader = sh.fragmentShader.replace(from, `mix( uPaperLeak, vec3( 1.0 ), max( gPaperShadow, ${WILLOW.thin.toFixed(2)} ) )`);
      if (sideM) {   // 侧边：背光也留一点底光；树干那一段（离插槽轴线近、在帘下）换成树皮的深褐，不跟叶帘一个色（干边上一道金线，r5 两位评审）
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWillowP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWillowP = position;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWillowP;').replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb *= mix( mix( vec3( ${WILLOW.trunkSide[0].map((c) => c.toFixed(2)).join(', ')} ), vec3( ${WILLOW.trunkSide[3].map((c) => c.toFixed(2)).join(', ')} ), smoothstep( ${WILLOW.trunkSide[4].toFixed(2)}, ${WILLOW.trunkSide[5].toFixed(2)}, vWillowP.y ) ), vec3( 1.0 ), smoothstep( -0.05, 0.05, length( vWillowP.xz ) - ( ${WILLOW.trunkSide[1].toFixed(2)} - ${WILLOW.trunkSide[2].toFixed(2)} * vWillowP.y ) ) );`)
          .replace(nl, nl + ` front = max( front, ${WILLOW.sideLit.toFixed(2)} );`);
        if (!sh.fragmentShader.includes('vWillowP.xz') || !sh.vertexShader.includes('vWillowP = position')) throw new Error('thinLeaf：找不到树干侧边要改的那一行');
      } };
    m.customProgramCacheKey = () => (sideM ? 'papercraft-paper-thinleaf-side' : 'papercraft-paper-thinleaf'); });
  return mats;
}
