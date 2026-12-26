// 关卡 3 · 3b 西湖特有的水边件（评审 3b 共 9 轮，2026-12-09 通过；灌木 / 地被 / 岩石 / 苔石 / 蕨 / 香蒲 / 野鸭改用 papertrails 图集，
// 菊丛 = 图集草丛 + 程序菊头、芦苇 = 参考草丛配方，见 refparts.js）。
//   太湖石 taihu      竖向 S 扭转、腰偏 ≈ 19%、整块斜 ≈ 8°；顶部向上开口的洞（切进外轮廓）+ 两个错开的画出深凹 + 一道斜皱槽；
//                     后层另一套轮廓（≈ 80% 高、反扭、斜向裂口）。孔不切穿：切穿的孔整圈露受光切边。
//   莲蓬群 lotusPod   弯杆上 3 个干莲蓬（一个重垂 ≈ 85°、第三个在后卡），1 根断茎，1 片浮叶；无叶。
//   残荷群 wlotus     莲蓬茎 + 断茎 + 锐角折垂茎 + 挂塌叶茎，从一个根丛扇形散开；塌叶 6 道放射褶、撕边卷边；1 片浮叶。
//   莲蓬头（两者共用）：圆底角、微凸侧边、宽高 ≈ 1.37、籽面暗一档且微鼓（≈ 头高 49%）、籽孔带凸环、4 条近平行竖棱、无颈。
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { drawn } from './papercut.js';

const { shade, fillLimb, fillLeaf } = P2;
const TAU = Math.PI * 2;
const ell = (g, x, y, a, b, t = 0) => { g.beginPath(); g.ellipse(x, y, Math.abs(a), Math.abs(b), t, 0, TAU); g.fill(); };
const polyFill = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
const area = (pts) => pts.reduce((s, [x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; return s + x * v - u * y; }, 0) / 2;
const ccw = (pts) => (area(pts) < 0 ? pts.slice().reverse() : pts);
const bbox = (pts) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2, (Math.max(...xs) - Math.min(...xs)) / 2, (Math.max(...ys) - Math.min(...ys)) / 2]; };


// ── 太湖石
// 4c C-04 / C-05：0 立峰更斜（斜倚悬挑）、1 卧石压扁（高宽比 0.55）、3 改多孔透漏（5 孔，上半部不放左右并排的两孔）；后层只留斜皱槽和一个低处小坑（原来后层翻面后大孔和前层大孔同高、左右各一，读成一双眼窝）
// 四种石形（出口修补 12-18：原来四个变体只是同一个轮廓翻面 / 缩放，一屏 6 块读成"同一块石头复制了 6 次"）：
//   0 立峰（竖向 S 扭、顶上开口洞） 1 卧石（矮、宽、整块斜） 2 云头（脚细头大的瘦高石） 3 双峰（顶上一道深谷分成一高一低两个峰）
// kh 高度倍数、asp 高宽比、lean 整块斜、prof [高度比, 半宽比]、amp / ph 腰偏的幅度和相位
// 4c 第 2 轮盲认：孔读成眼窝——外圈暗环 + 亮心 = 画出来的眼眶。改成整块深洞 + 洞里下沿一道受光内壁（光从上面进洞，照亮下壁），不画外圈；大孔都在石高 0.6 以下
export const TAIHU_PIT = [[1.0, -0.55, 0], [0.62, -0.22, 0.42]];
/* 4c 挂账 C-04（E058）：孔位改成一条规则，不再每种石形各写一张表（两轮逐形调都读成脸 / 头）。
   孔只在下 tMax 高度内，上下错开 ≥ gap，左右交替；宽 ≥ 石宽 size[0]，长宽比 asp（不再是细长斜缝）；上半部不画成对记号（不开顶洞、不做双峰、弯皱带只留下半）。 */
export const TAIHU_PIT_RULE = { tMin: 0.16, tMax: 0.56, gap: 0.32, size: [0.38, 0.2], asp: [1.3, 1.1], dx: 0.2, wrinkleTop: 0.5, wideAsp: 1 };   /* size / asp：第一孔大、第二孔约一半（两个等大的孔读成一对眼）；石形宽 > 高（asp < wideAsp）只开一孔 */
const taihuPits = (S, sd) => { const R = TAIHU_PIT_RULE, n = S.asp < R.wideAsp ? 1 : 2, side = sd % 2 ? 1 : -1;
  return Array.from({ length: n }, (_, i) => { const t = R.tMin + i * R.gap + (sd % 3) * 0.02, k = i;
    return [Math.min(t, R.tMax), side * (i % 2 ? -1 : 1) * R.dx, R.size[k], R.asp[k], (i % 2 ? 0.35 : -0.3)]; }); };
export const TAIHU_SHAPES = [
  { kh: 1, asp: 1.8, lean: 0.24, amp: 0.19, ph: 0.3, prof: [[0, 0.4], [0.2, 0.46], [0.42, 0.28], [0.62, 0.4], [0.8, 0.3], [0.93, 0.22]] },   // 4c 第 2 轮：上收下放（宽头窄脚读成鱼头 / 兜帽人）
  { kh: 0.56, asp: 0.55, lean: 0.3, amp: 0.07, ph: 1.4, pits: [[0.42, -0.2, 0.2, 1.9, 0.5, 0.3], [0.3, 0.24, 0.1, 1.6, -0.2], [0.62, 0.1, 0.42, 6, 0.25, 0, 1]], prof: [[0, 0.5], [0.3, 0.48], [0.55, 0.42], [0.8, 0.34], [0.95, 0.26]] },   // 4c 第 2 轮：顶不收尖（小凸头读成猫头 / 乌龟头）
  { kh: 1.2, asp: 2.7, lean: -0.08, amp: 0.14, ph: 2.2, pits: [[0.5, 0.12, 0.34, 2.2, 1.1, 0.3], [0.28, -0.2, 0.16, 1.6, -0.5], [0.16, 0.06, 0.14, 6, 1.35, 0, 1], [0.4, -0.08, 0.1, 1.5, 0.3]], prof: [[0, 0.36], [0.16, 0.28], [0.36, 0.38], [0.56, 0.26], [0.76, 0.32], [0.92, 0.16]] },   // 4c 第 2 轮：三处腰身起伏、顶最窄（原来上部最宽读成鱼 / 海豹）
  { kh: 0.9, asp: 1.2, lean: 0.05, amp: 0.09, ph: 0.9, pits: [[0.36, -0.22, 0.24, 1.8, -0.6, 0.3], [0.2, 0.2, 0.12, 1.6, 0.4], [0.5, 0.2, 0.14, 1.7, 0.9], [0.12, -0.08, 0.1, 1.5, -0.3], [0.48, 0.02, 0.3, 6.5, 1.25, 0, 1]], prof: [[0, 0.44], [0.22, 0.48], [0.44, 0.38], [0.62, 0.46], [0.8, 0.44], [0.9, 0.36]] },
];
export function taihuGeom(r, h, { flip = 1, alt = false, shape = 0 } = {}) {   // alt：后层用另一套轮廓和孔位（评审第 3 轮：前后两层同一轮廓读成"两块一样的石头"）
  const S = alt ? TAIHU_SHAPES[0] : TAIHU_SHAPES[shape % TAIHU_SHAPES.length], w = h / S.asp, kL = S.twin || 1, prof = alt ? [[0, 0.36], [0.2, 0.33], [0.42, 0.35], [0.62, 0.3], [0.8, 0.26], [0.93, 0.2]]   /* 4c 挂账：后层轮廓去掉 0.72–0.84 的凸鼻（盲认读成侧脸） */
    : S.prof;   // 两处不对称凸起（0.2 右、0.63 右）打破"8"字
  const off = (t) => w * S.amp * Math.sin(Math.PI * t * 1.6 + S.ph), R = [], L = [];   // 腰偏 ≈ 19%（第 5 轮：打破 8 字）
  prof.forEach(([t, hw], i) => { const y = t * h, c = off(t), jy = () => (i ? (r() - 0.5) * h * 0.02 : 0);
    R.push([c + hw * w * (1 + (r() - 0.5) * 0.06), y + jy()]); L.push([c - hw * w * (1 + (r() - 0.5) * 0.06), y * kL + jy()]); });   /* 双峰：左半边矮一截 */
  const tc = off(0.9), cave = alt || !S.cave ? [] : [[tc + w * 0.26, h * 0.93], [tc + w * 0.2, h * 0.8], [tc + w * 0.06, h * 0.74], [tc - w * 0.02, h * 0.79], [tc + w * 0.05, h * 0.88], [tc + w * 0.02, h * 0.96]];   // 顶部向上开口的不规则洞（大孔读成眼睛 / 鸟，第 5 轮）
  const top = S.twin && !alt ? [[tc + w * 0.22, h], [tc + w * 0.08, h * 0.99], [tc - w * 0.02, h * 0.74], [tc - w * 0.12, h * 0.76], [tc - w * 0.2, h * kL * 1.04], [tc - w * 0.32, h * kL * 1.02]]
    : [...cave, [off(0.97) - w * 0.06, h], [off(0.97) - w * 0.22, h * 0.96]];
  const nt = 0.34, nc = off(nt), nhw = 0.24 * w;   // 缺口：右侧腰下挖进 ≈ 70% 半宽（"至少一个孔开到轮廓边"）
  const notch = [[nc + nhw * 0.95, h * (nt - 0.03)], [nc + nhw * 0.3, h * (nt + 0.06)], [nc + nhw * 0.26, h * (nt + 0.1)], [nc + nhw * 0.95, h * (nt + 0.02)]];   // 斜向上的裂口（水平楔读成嘴，第 7 轮）
  const pts = ccw([...R.slice(0, 3), ...R.slice(3),   /* 4c 挂账：后层不再挖缺口（盲认：锯齿侧边读成人头侧影 / 摩艾） */ ...top, ...L.reverse()].map(([x, y]) => [flip * x, y]));   // 外轮廓只留 4–5 处大转折（第 6 轮：碎了读成涂鸦字）
  // 孔：不规则泪滴长条（长宽比 1.5–2.5、斜放、边缘抖动），两大两小、大孔在上半；上面两个大孔连成一个弯长孔（评审第 2 轮 M5：圆孔读成奶酪）
  const hole = (t, dx, len, asp, ang, k2 = 0) => { const cx = off(t) + dx * w, cy = t * h, a2 = len / 2, b2 = a2 / asp;
    return ccw(Array.from({ length: 22 }, (_, i) => { const th = (i / 22) * TAU, tear = 1 + 0.35 * Math.cos(th), q = 0.9 + 0.18 * r(), lx = Math.cos(th) * a2 * q, ly = Math.sin(th) * b2 * q * tear + k2 * (lx / a2) ** 2 * b2;
      return [flip * (cx + lx * Math.cos(ang) - ly * Math.sin(ang)), cy + lx * Math.sin(ang) + ly * Math.cos(ang)]; })); };
  // 凹坑横向错开 ≥ 30% 石宽、大小差一倍，加一道斜皱槽（第 7 轮：上下对齐的两坑加缺口读成脸）
  const holes = alt ? [hole(0.24, 0.2, w * 0.13, 1.6, 0.4), hole(0.52, 0.0, h * 0.26, 6, 1.05)]
    : taihuPits(S, shape).map(([t, dx, len, asp, ang]) => hole(t, dx, w * len, asp, ang, 0.15));   /* 4c 挂账：按 TAIHU_PIT_RULE（表里的 pits 不再用） */   /* 每种石形自己的凹坑位置：云头石上照搬立峰的两坑一槽，读成两眼一嘴 */
  const lean = (p) => [p[0] + flip * p[1] * S.lean, p[1]];   // 整块向一侧斜（立峰 ≈ 8°）
  const offL = (t) => flip * off(t) + flip * t * h * S.lean;
  return { h, w, flip, pts: pts.map(lean), holes: [], pits: holes.map((hp) => hp.map(lean)), off: offL,   // 孔改成画出的深凹（不切穿）：切穿的孔整圈露受光切边，第 6 轮
    wr: [0.3, 0.47, 0.63, 0.8].filter((t) => t < TAIHU_PIT_RULE.wrinkleTop).map((t) => [offL(t), t * h]), vr: [-0.34, -0.17, 0, 0.16, 0.31, 0.42].map((dx, i) => ({ dx: flip * dx * w, t0: 0.08 + 0.05 * (i % 3), t1: 0.82 - 0.07 * (i % 2), lean: S.lean * flip })) };
}
export function paintTaihuT(PAL, G, v = 0) {
  const base0 = ['#9aa0a4', '#a0a4a2', '#959ca2', '#9ea09c'][v % 4], base = v % 2 ? P2.mix(base0, PAL.ochre, 0.14) : base0, light = shade(base, 0.18), dark = shade(base, -0.24), deep = '#4a4f55', { h, w, off } = G;   /* 4c C-05：v1 / v3 黄石，v0 / v2 青灰 */
  return (P) => {
    P.fill(base); P.felt(0.15);
    P.layer((g) => { const pts = []; for (let t = 0; t <= 0.96; t += 0.06) pts.push([off(t) + w * 0.06, t * h]); for (let t = 0.96; t >= 0; t -= 0.06) pts.push([off(t) + w * 0.7, t * h]); polyFill(g, pts); }, dark, { lip: 0, shadow: 0.4, depth: 0.5 });   // 背光面（右）
    P.layer((g) => { polyFill(g, [[off(0.6) - w * 0.45, h * 0.6], [off(0.74) - w * 0.04, h * 0.79], [off(0.9) - w * 0.08, h * 0.95], [off(0.9) - w * 0.55, h * 0.9]]);
      polyFill(g, [[off(0.02) - w * 0.36, 0], [off(0.12) - w * 0.06, h * 0.18], [off(0.24) - w * 0.36, h * 0.27]]); }, light, { lip: 0.5, shadow: 0.3, depth: 0.5 });   // 迎光斜切面（左上）
    P.layer((g) => G.vr.forEach(({ dx, t0, t1, lean }) => {   /* 4c C-04：竖皱 6 道（顺着石身的扭转），一道窄的暗槽 */
      g.beginPath(); const n = 8; for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n, x = off(t) + dx + t * h * lean + Math.sin(t * 9 + dx) * w * 0.03; i ? g.lineTo(x - w * 0.018, t * h) : g.moveTo(x - w * 0.018, t * h); }
      for (let i = n; i >= 0; i--) { const t = t0 + (t1 - t0) * i / n, x = off(t) + dx + t * h * lean + Math.sin(t * 9 + dx) * w * 0.03; g.lineTo(x + w * 0.018 * Math.sin(Math.PI * i / n), t * h); } g.closePath(); g.fill(); }), shade(base, -0.2), { lip: 0.35, shadow: 0.3, depth: 0.3 });
    P.layer((g) => G.wr.forEach(([cx, cy], i) => { const s = i % 2 ? 1 : -1; g.beginPath(); g.ellipse(cx + s * w * 0.1, cy, w * 0.28, h * 0.05, s * 0.35, 0.15 * Math.PI, 0.85 * Math.PI);
      g.ellipse(cx + s * w * 0.1, cy + h * 0.016, w * 0.24, h * 0.03, s * 0.35, 0.85 * Math.PI, 0.15 * Math.PI, true); g.closePath(); g.fill(); }), shade(base, -0.16), { lip: 0.3, shadow: 0.4, depth: 0.4 });   // 皱：深一档弯带
    // 4c C-04：孔 = 外圈暗一档 → 洞口深色 → 下半是受光的浅色内壁（只在上沿留一弯深影）；不再一层层压到近黑（平涂黑椭圆读成眼窝）
    for (const [k, col, dy] of TAIHU_PIT.map(([k2, sh, dy2]) => [k2, shade(base, sh), dy2])) P.layer((g) => G.pits.forEach((hp) => { const [cx, cy, bw, bh] = bbox(hp); polyFill(g, hp.map(([x, y]) => [cx + (x - cx) * k, cy - h * 0.012 - (bh || 0) * dy + (y - cy) * k])); }), col, { lip: dy ? 0.4 : 0, shadow: 0.2, depth: 0.3 });   // 深凹：外圈暗一档 → 洞口 → 洞底，由浅到深（不加浅唇）
    P.layer((g) => { ell(g, off(0.03) - w * 0.15, h * 0.02, w * 0.2, h * 0.05); ell(g, off(0.05) + w * 0.14, h * 0.025, w * 0.12, h * 0.035);
      for (const [t, dx, r] of [[0.86, -0.12, 0.09], [0.8, 0.02, 0.05], [0.9, 0.08, 0.04], [0.56, -0.3, 0.05]]) ell(g, off(t) + dx * w, t * h, w * r, h * r * 0.45); }, '#7a8a4a', { lip: 0.5, shadow: 0.4, depth: 0.4 });   // 石脚苔 + 4c C-04 顶上苔点（对比色）   // 石脚苔
    P.innerShade(shade(base, -0.45), { alpha: 0.14, blurPx: 8 });
  };
}

// ── 莲蓬
const podLocal = (g, p, fn) => { g.save(); g.translate(p.x1, p.y1); g.rotate(p.tilt); fn(p.tw, p.ph); g.restore(); };
const podSide = (g, tw, ph, sgn) => { g.quadraticCurveTo(sgn * tw * 0.2, -ph * 0.01, sgn * tw * 0.3, ph * 0.16); g.quadraticCurveTo(sgn * tw * 0.47, ph * 0.42, sgn * tw * 0.5, ph * 0.72); };   // 底角圆角（≈ 头高 20%）+ 微凸侧边
const podShape = (g, tw, ph) => { g.beginPath(); g.moveTo(-tw * 0.08, -ph * 0.02); g.lineTo(tw * 0.08, -ph * 0.02); podSide(g, tw, ph, 1); g.quadraticCurveTo(0, ph * 1.3, -tw * 0.5, ph * 0.72);
  g.quadraticCurveTo(-tw * 0.47, ph * 0.42, -tw * 0.3, ph * 0.16); g.quadraticCurveTo(-tw * 0.2, -ph * 0.01, -tw * 0.08, -ph * 0.02); g.closePath(); g.fill(); };   // 第 9 轮：直边尖楔 + 放射棱读成扇面 → 圆底角、微凸侧边
const podFace = (g, tw, ph) => { g.beginPath(); g.moveTo(tw * 0.5, ph * 0.72); g.quadraticCurveTo(0, ph * 1.3, -tw * 0.5, ph * 0.72); g.ellipse(0, ph * 0.72, tw * 0.5, ph * 0.2, 0, Math.PI, 0, true); g.closePath(); g.fill(); };   // 籽面高 ≈ 头高 49%
// ── 残荷群 / 莲蓬群（第 5 轮重做，评审 3b 第 4 轮 H1、H2：单根茎挂一团读成音符 / 小旗 → 每张卡一小片残荷群）
// 局部坐标按 flip = 1 写，画的时候整体 scale(flip, 1)。4 根高矮不一的茎（高差 ≥ 30%）：最外侧莲蓬茎、断茎、
// 折断下垂茎（莲蓬群里换成第二个莲蓬）、挂枯叶茎；枯叶 = 塌下来的皱缩盾形叶（宽 ≈ 0.48 件高、6 道放射褶明暗交替、
// 下缘撕裂、右侧垂到近水面）；底部一片平躺浮水的枯叶。茎顶之间留缝（E033：轮廓追踪会把封闭的缝填成板）。
/** 残荷四款的骨架（出口第 10 轮，两位评审：残荷每处都一样）：[横向张开, 莲蓬杆高, 挂叶杆高, 折茎高, 断茎高, 塌叶大小] —— 0 舒展、1 高瘦、2 矮阔、3 莲蓬独高叶贴水。 */
const WLOTUS_V = [[1, 0.84, 0.72, 0.64, 0.4, 1], [0.5, 1.06, 0.92, 0.7, 0.3, 0.62], [1.45, 0.5, 0.5, 0.3, 0.36, 1.12], [1.05, 1.02, 0.42, 0.78, 0.24, 0.86]];
/** 莲蓬四款的骨架（出口第 38 轮，两位评审：四款是同一个剪影左右翻）：每根杆 [根 x, 头 x, 头高, 弯点 x, 弯点 y, 莲蓬倾角, 莲蓬大小]，bk 断茎 [x, 高]，c 在后卡 —— 0 两头张开、1 一枝独高、2 弯到水面、3 三枝错落。 */
const LPOD_V = [
  { a: [-0.026, -0.3, 0.78, -0.02, 0.55, 0.1, 1], b: [0, 0.24, 0.7, 0.1, 0.98, -1.5, 0.92], bk: [0.12, 0.28], c: [0.05, -0.16, 0.56, 0.12, 0.3, 0.35, 0.85] },
  { a: [-0.01, 0.08, 0.98, -0.1, 0.55, -0.1, 1.15], b: [0.02, 0.34, 0.36, 0.14, 0.52, -1.1, 0.8], bk: [-0.16, 0.46], c: [0.04, -0.24, 0.42, -0.06, 0.3, 0.5, 0.75] },
  { a: [0.02, -0.46, 0.3, -0.2, 0.98, 2.3, 1], b: [0, 0.2, 0.88, 0.02, 0.5, -0.18, 0.95], bk: [0.3, 0.2], c: [0.04, 0.4, 0.44, 0.16, 0.3, -0.35, 0.75] },
  { a: [-0.03, -0.18, 0.62, -0.05, 0.4, 0.2, 0.95], b: [0.02, 0.12, 0.92, 0.0, 0.5, -0.06, 0.9], bk: [-0.36, 0.3], c: [0.05, 0.4, 0.62, 0.3, 0.3, -0.25, 1] }];
export function lotusGroupGeom(r, h, { flip = 1, pods = 1, v = 0 } = {}) {
  const j = () => (r() - 0.5) * h * 0.06, U = (k) => k * h;
  const podOf = (S, tilt, k = 1) => ({ x1: S.x1, y1: S.top, tilt, ph: U(0.22) * k, tw: U(0.22) * 1.37 * k, n: 5 + Math.floor(r() * 3) });   // 矮胖：顶宽 ≈ 1.55 头高；头高 ≈ 0.22 件高（游戏镜头下 ≥ 0.2 主角高）
  if (pods > 1) {   // 莲蓬群（第 8 轮）：弯杆；一个重垂 ≈ 85°、一个 ≈ 15°；第三根在后卡（≈ 35°），和前卡的茎交叉一次（交叉放前卡会把茎间封成板）
    const K = LPOD_V[v % 4], st = ([x0, x1, top, cx, cy]) => ({ x0: U(x0), x1: U(x1), top: U(top) + j(), c: [U(cx), U(cy)] }), A = st(K.a), B = st(K.b), Bk = { x0: U(0.026), x1: U(K.bk[0]), top: U(K.bk[1]) + j(), broken: true }, C = st(K.c);
    return { h, flip, sw: U(0.036), stems: [A, B, Bk], leaf: null, apex: null, pods: [podOf(A, K.a[5], K.a[6]), podOf(B, K.b[5], K.b[6])], float: null, v,
      back: { stems: [C], pods: [podOf(C, K.c[5], K.c[6])] } };
  }
  const [vs, va, vd, vc, vb, vl] = WLOTUS_V[v % 4];
  const A = { x0: U(-0.04), x1: U(-0.33 * vs), top: U(va) + j() };
  const B = pods > 1 ? { x0: U(-0.013), x1: U(-0.1), top: U(0.6) + j(), pod: true } : { x0: U(-0.013), x1: U(-0.13 * vs), top: U(vb) + j(), broken: true };
  const Cc = pods > 1 ? { x0: U(0.013), x1: U(0.05), top: U(0.3) + j(), broken: true } : { x0: U(0.013), x1: U(0.03), top: U(vc) + j(), bend: [U(-0.06), U(vc * 0.78)] };
  const D = { x0: U(0.04), x1: U(0.26 * vs), top: U(vd) + j() };
  const sx = D.x1, st = D.top, jag = () => (r() - 0.5) * h * 0.025;
  const leaf0 = [[sx - U(0.1), st - U(0.06)], [sx - U(0.04), st + U(0.03)], [sx + U(0.08), st + U(0.045)], [sx + U(0.24), st - U(0.03)], [sx + U(0.34), st - U(0.22)], [sx + U(0.38), U(0.1)],
    [sx + U(0.31), U(0.17) + jag()], [sx + U(0.27), U(0.14)], [sx + U(0.22), U(0.27) + jag()], [sx + U(0.14), st - U(0.36)], [sx + U(0.1), st - U(0.29)], [sx + U(0.04), st - U(0.33) + jag()], [sx - U(0.03), st - U(0.22)], [sx - U(0.1), st - U(0.15)]];
  const leaf = leaf0.map(([x, y]) => [sx + (x - sx) * vl, Math.max(U(0.03), st + (y - st) * vl)]);
  const apex = [sx + U(0.02), st + U(0.01)];
  A.c = [U(-0.03), U(va * 0.65)];
  const P = [podOf(A, 0.15 + (r() - 0.5) * 0.08)];   // 朝外微倾，籽面朝镜头
  if (B.pod) P.push(podOf(B, -0.12, 0.82));
  const float = { x: U(-0.17), y: U(0.06), rx: U(0.15), ry: U(0.085) };   // 浮叶：贴着茎丛根部、在莲蓬一侧（横过所有茎根读成栏杆，第 5 轮）
  return { h, flip, sw: U(0.036), stems: [A, B, Cc, D], leaf: ccw(leaf), apex, pods: P, float: null, v };   /* 出口第 20 轮：立着的卡脚上那片浮叶读成靴子，去掉；浮叶印在水面上 */
}
const lgStems = (g, G) => G.stems.forEach((S) => {
  if (S.bend) { fillLimb(g, S.x0, 0, (S.x0 + S.x1) / 2, S.top * 0.5, S.x1, S.top, G.sw, G.sw * 0.9); fillLimb(g, S.x1, S.top, (S.x1 + S.bend[0]) / 2 + G.sw, (S.top + S.bend[1]) / 2 + G.sw, S.bend[0], S.bend[1], G.sw * 0.85, G.sw * 0.7); ell(g, S.x1, S.top, G.sw * 0.5, G.sw * 0.5); return; }
  const [cx, cy] = S.c || [(S.x0 + S.x1) / 2, S.top * 0.5];
  fillLimb(g, S.x0, 0, cx, cy, S.x1, S.top + (S.broken ? 0 : G.sw * 0.3), G.sw, S.broken ? G.sw * 0.85 : G.sw * 1.5);
  if (S.broken) polyFill(g, [[S.x1 - G.sw * 0.42, S.top - G.sw * 0.2], [S.x1 + G.sw * 0.42, S.top - G.sw * 0.2], [S.x1 + G.sw * 0.38, S.top + G.sw * 1.0], [S.x1 + G.sw * 0.05, S.top + G.sw * 0.35], [S.x1 - G.sw * 0.3, S.top + G.sw * 0.65]]);
});
const lgFloat = (g, G) => { const f = G.float; if (!f) return; polyFill(g, Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * TAU + Math.PI * 0.5, notch = i === 0 ? 0.15 : 1; return [f.x + Math.cos(a) * f.rx * notch, f.y + Math.sin(a) * f.ry * notch]; })); };   // 近圆浮叶，顶上一道 V 缺口
const flipped = (G, fn) => (g) => { g.save(); g.scale(G.flip, 1); fn(g); g.restore(); };
export function lotusGroupOutline(G, name) {
  return drawn(flipped(G, (g) => { lgStems(g, G); G.pods.forEach((p) => { podLocal(g, p, (tw, ph) => podShape(g, tw, ph)); }); if (G.leaf) polyFill(g, G.leaf); lgFloat(g, G); }), { w: G.h * 1.5, h: G.h * 1.15, name });
}
export function paintLotusGroup(PAL, G) {
  const stem = ['#7a5a34', '#76583a', '#7e5c32', '#735536'][G.v % 4], cone = ['#9c8466', '#98846a', '#a08668', '#958266'][G.v % 4], F = (fn) => flipped(G, fn);
  const soft = { lip: 0.35, shadow: 0.3, depth: 0.35 };   // 收弱层阴影：对齐图集的水彩平涂（评审：程序件的"内部黑线"）
  return (P) => {
    P.fill(stem); P.felt(0.1);
    if (G.float) {
    P.layer(F((g) => lgFloat(g, G)), '#7e5a32', soft);
    P.layer(F((g) => { const f = G.float; g.save(); g.translate(f.x, f.y); g.scale(0.86, 0.8); g.translate(-f.x, -f.y); lgFloat(g, G); g.restore(); }), '#9a7040', soft);   // 卷边：外圈留深一档
    P.layer(F((g) => { const f = G.float; for (let i = 0; i < 5; i++) { const a = Math.PI * 0.5 + ((i + 0.5) / 5) * TAU, b = a + 0.2; polyFill(g, [[f.x, f.y], [f.x + Math.cos(a) * f.rx * 0.78, f.y + Math.sin(a) * f.ry * 0.7], [f.x + Math.cos(b) * f.rx * 0.78, f.y + Math.sin(b) * f.ry * 0.7]]); } }), '#b08450', soft);   // 5 条放射叶脉（块面）
    }
    P.layer(F((g) => lgStems(g, G)), stem, { lip: 0.12, shadow: 0.3, depth: 0.35 });   // 茎的亮唇收窄（通长奶油条 ≈ 茎宽 1/4 → 1/8，第 9 轮）
    P.layer(F((g) => G.stems.forEach((S) => { const [cx, cy] = S.c || [(S.x0 + S.x1) / 2, S.top * 0.5]; fillLimb(g, S.x0 - G.sw * 0.28, G.h * 0.03, cx - G.sw * 0.28, cy, S.x1 - G.sw * 0.28, S.top - G.sw * 1.2, G.sw * 0.13, G.sw * 0.1); })), '#93703f', { lip: 0, shadow: 0, depth: 0.2 });   // 亮边：茎宽 1/8
    // 枯叶：6 道放射褶，相邻褶面亮度差 ≈ 15%
    const L = G.leaf || [], low = L.slice(5), cols = ['#8e5c2e', '#a56e3a'];
    if (G.leaf) {
    P.layer(F((g) => polyFill(g, L)), cols[0], { lip: 0.45, shadow: 0.45, depth: 0.45 });
    P.layer(F((g) => { g.save(); g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
      const edge = [L[2], L[3], L[4], ...low]; for (let i = 0; i < edge.length - 1; i += 2) polyFill(g, [G.apex, edge[i], edge[i + 1]]); g.restore(); }), cols[1], { lip: 0.2, shadow: 0.25, depth: 0.3 });
    P.layer(F((g) => { g.save(); g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
      const k = 0.12 * G.h; for (let i = 0; i < low.length - 1; i++) { const [a, b] = [low[i], low[i + 1]]; polyFill(g, [a, b, [b[0] + (G.apex[0] - b[0]) * 0.16, b[1] + (G.apex[1] - b[1]) * 0.16 + (i % 2 ? k * 0.1 : 0)], [a[0] + (G.apex[0] - a[0]) * 0.12, a[1] + (G.apex[1] - a[1]) * 0.12]]); } g.restore(); }), '#5a3a22', { lip: 0.15, shadow: 0.2, depth: 0.25 });   // 撕裂焦边
    P.layer(F((g) => polyFill(g, [L[1], L[2], L[3], [L[3][0] - G.h * 0.02, L[3][1] - G.h * 0.035], [L[2][0], L[2][1] - G.h * 0.04], [L[1][0] + G.h * 0.01, L[1][1] - G.h * 0.035]])), '#6e4626', soft);   // 卷起的上缘
    }
    // 莲蓬
    P.layer(F((g) => G.pods.forEach((p) => podLocal(g, p, (tw, ph) => podShape(g, tw, ph)))), cone, { lip: 0.45, shadow: 0.45, depth: 0.45 });
    P.layer(F((g) => G.pods.forEach((p) => podLocal(g, p, (tw, ph) => polyFill(g, [[-tw * 0.14, ph * 0.08], [-tw * 0.02, ph * 0.08], [-tw * 0.16, ph * 0.8], [-tw * 0.5, ph * 0.8]])))), shade(cone, 0.12), soft);   // 迎光侧面（两档灰褐）
    P.layer(F((g) => G.pods.forEach((p) => podLocal(g, p, (tw, ph) => [-0.3, -0.1, 0.1, 0.3].forEach((u) => polyFill(g, [[u * tw * 0.8 - tw * 0.016, ph * 0.18], [u * tw * 0.8 + tw * 0.016, ph * 0.18], [u * tw + tw * 0.02, ph * 0.58], [u * tw - tw * 0.02, ph * 0.58]]))))), shade(cone, 0.2), { lip: 0, shadow: 0.1, depth: 0.2 });   // 4 条近乎平行的竖棱（底端间距 ≈ 头宽 40%，不汇到一点）
    P.layer(F((g) => G.pods.forEach((p) => podLocal(g, p, (tw, ph) => podFace(g, tw, ph)))), '#6b5440', { lip: 0.3, shadow: 0.35, depth: 0.35 });   // 籽面：比锥身暗一档、微鼓
    const seedsOf = (p) => [[-0.24, 0.8], [0, 0.88], [0.24, 0.8], [-0.12, 0.98], [0.12, 0.98], [0, 0.68], [0.33, 0.68]].slice(0, p.n);
    P.layer(F((g) => G.pods.forEach((p) => podLocal(g, p, (tw, ph) => seedsOf(p).forEach(([u, y]) => ell(g, u * tw, y * ph, tw / 10, tw / 12))))), '#8a7258', { lip: 0.4, shadow: 0.3, depth: 0.3 });   // 籽孔外凸环（亮一档）
    P.layer(F((g) => G.pods.forEach((p) => podLocal(g, p, (tw, ph) => seedsOf(p).forEach(([u, y]) => ell(g, u * tw, y * ph, tw / 15, tw / 18))))), '#2e2218', { lip: 0, shadow: 0.2, depth: 0.2 });   // 籽孔
    P.innerShade(shade(stem, -0.4), { alpha: 0.1, blurPx: 6 });
  };
}



// ── 落叶堆（地面印花，不立卡；读法卡 docs/读法卡.md，评审 docs/评审/2026-12-10-关卡3-3b落叶堆.md，括号里是问题清单编号）
// 参数表：每个变体一行。
//   clusters：叶团 [cx, cz, R, asp]（世界单位，相对堆中心）；n 叶数；stray 散叶比例；straySides 散叶只在 z 两侧（长条带）
//   kinds：叶形权重；cols：每种叶形的配色 [[PAL 键或 [键, 明暗], 权重], …]；main：顶层大主叶片数；base：有无灰驼衬底
const LEAF_PILE = [
  { clusters: [[0, 0, 1.2, 1.15]], n: 120,   // 去掉第二个小叶团：叶少、散成孤叶，和拖尾围成 C 形（第 5 轮）
    stray: 0.12, kinds: { maple: 0.8, almond: 0.2 }, base: true, mainLeaf: { n: 4, kind: 'maple', L: 0.95, cols: [['persimmon', 0.6], ['gamboge', 0.4]] },
    cols: { maple: [['cinnabar', 0.6], ['persimmon', 0.3], ['gamboge', 0.1]], almond: [['persimmon', 0.6], ['cinnabar', 0.4]] } },
  { clusters: [[-0.35, 0.1, 1.0, 1.15], [0.8, -0.3, 0.7, 1], [0.05, -0.9, 0.45, 1]], n: 120, stray: 0.1, kinds: { ginkgo: 1 }, base: true, mainLeaf: { n: 4, kind: 'ginkgo', L: 0.85, cols: [['gamboge', 0.6], ['marigold', 0.4]] },
    cols: { ginkgo: [['gamboge', 0.6], ['marigold', 0.3], [['gamboge', 0.15], 0.1]] } },
  { clusters: [[-1.65, 0, 0.72, 1], [-0.55, 0.12, 0.85, 1], [0.6, -0.06, 0.85, 1], [1.65, 0.1, 0.68, 1]], n: 120, stray: 0.1, straySides: true, kinds: { plane: 0.85, maple: 0.15 }, base: true, mainLeaf: { n: 4, kind: 'plane', L: 0.85 * 1.3, cols: [['ochre', 0.5], [['ochre', 0.2], 0.5]] },
    cols: { plane: [['ochre', 0.5], [['ochre', 0.2], 0.3], [['ochre', -0.25], 0.2]], maple: [['cinnabar', 1]] } },
  { clusters: [[-0.85, 0, 0.36, 1], [0.75, -0.25, 0.34, 1], [0, 1.25, 0.32, 1]], n: 30, stray: 0.12, kinds: { maple: 1 }, small: true, base: false, mainLeaf: { n: 3, each: true, kind: 'maple', L: 0.8, cols: [['gamboge', 0.5], [['persimmon', 0.1], 0.5]] },   // 簇间距 ≥ 1 个簇径（18）；主叶 ≈ 簇内叶 2 倍（1）
    cols: { maple: [['persimmon', 0.6], ['gamboge', 0.4]] } },
];
const LEAF_L = 0.45;                 // 基准叶长（世界单位，读法卡上限）；实际 ×(0.7–1.3)，小叶多大叶少（12）
const leafSize = (r) => {           // 三档：大 ≈ 6%、中 ≈ 25%、其余小（12，第 3 轮：只有两档）
  const t = r();
  if (t < 0.06) return 1.35 + r() * 0.15;
  if (t < 0.31) return 0.95 + r() * 0.2;
  return 0.65 + r() * 0.2;
};
const LEAF_KIND_K = { maple: 1, ginkgo: 1, almond: 1, plane: 1.3 };   // 悬铃木叶是枫叶的 1.3 倍（3）
const LEAF_LIGHT = [-0.6, -0.8];     // 印刷固定光向（世界 x、z，指向光源）：地面印花不随镜头变（10、14）
const LEAF_TIERS = [-0.22, -0.1, 0.05];   // 底 / 中 / 顶层明暗（9）
const LEAF_SHADOW = 0.03;            // 叶下短影偏移（世界单位）（9）
const PILE_SHADOW = 0.06;            // 外圈薄影偏移（15）：每片叶一个叶形淡影
const PILE_BASE_K = 1.15;            // 衬底：内层叶的叶形放大 1.15 倍垫在下面，只在叶缝里透出（11；自查：1.3 在堆边露出暗边）

const pickW = (r, list) => {          // 按权重挑 [值, 权重]
  let t = r() * list.reduce((a, e) => a + e[1], 0);
  for (const e of list) {
    t -= e[1];
    if (t <= 0) return e[0];
  }
  return list[list.length - 1][0];
};

/** 落叶堆几何：叶片列表（世界单位，相对堆中心，按层排好）+ 衬底 + 外接直径 d。 */
export function leafPileGeom(r, v) {
  const S = LEAF_PILE[v % LEAF_PILE.length];
  const rot = (r() - 0.5) * 0.5;      // 整堆小转角；长条带的长轴保持沿 x（铺装时按路边方向转）
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  const turn = ([x, z]) => [x * c - z * s, x * s + z * c];
  const kindW = Object.entries(S.kinds);
  const leaves = [];
  const add = (x, z, a, L, depth, kind, cols = S.cols[kind]) => {
    const [wx, wz] = turn([x, z]);
    leaves.push({ x: wx, z: wz, a: a + rot, L, depth, kind, col: pickW(r, cols), flip: r() < 0.5 });
  };
  // 分布规则（补改第 2 次重设计）：圆堆 = 主体（只到 0.85 R，不留外圈）+ 一条单向拖尾（风吹的方向，±20°）；
  // 不再有"边缘叶 + 两向散叶"，因为任何沿周边的叶都会连成环（第 7 条连续两轮没过）。长条带（v2）保留两侧散叶（已过）。
  const tailDir = r() * TAU;
  const nCore = Math.round(S.n * (1 - S.stray));
  const nTail = S.n - nCore;
  if (S.small) {                      // 稀疏小簇（v3）：每簇 2–3 片叶柄朝簇心、放射叠放，再 1 片偏出（18：串珠 → 莲座）
    const per = Math.floor(nCore / S.clusters.length);
    S.clusters.forEach(([cx, cz, R], ci) => {
      const a0 = r() * TAU;
      for (let j = 0; j < per; j++) {
        const out = j === per - 1;    // 最后一片偏出去
        const th = a0 + j * 2.4;      // 黄金角：相邻转角差 ≥ 40°、中心不共线
        const kind = pickW(r, kindW);
        const L = LEAF_L * leafSize(r) * LEAF_KIND_K[kind];
        const a = th + (r() - 0.5) * 0.3;
        const o = out ? R * 0.9 : -0.3 * L;   // 簇内叶：叶身中心离簇心 0.25 L，叶身互相盖住；叶柄根退到簇心另一侧，压在对面叶下（18，第 5 轮：露出交汇点读成枝条 / 胸针）
        add(cx + Math.cos(a) * o, cz + Math.sin(a) * o, a, L, out ? 0.2 : 1, kind);
      }
    });
  } else {
    for (let i = 0; i < nCore; i++) {
      const [cx, cz, R, asp] = S.clusters[Math.floor(Math.pow(r(), 1.4) * S.clusters.length)];   // 前面的叶团叶多（8：主团偏心）
      const th = r() * TAU;
      const k0 = (S.straySides ? 1 : 0.85) * Math.pow(r(), 1.15);   // 圆堆主体只到 0.85 R
      const k = S.straySides || Math.cos(th - tailDir) > 0.82 ? k0 : Math.min(k0, 0.72);   // 外缘只在拖尾方向 ±35° 放开，其余收进 0.72 R（第 5 轮：孤立外缘叶和拖尾围成 C 形；半边放开不够）
      const along = k > 0.6 && r() < 0.5;   // 只有一半外侧叶沿切线（12）
      const a = along ? th + Math.PI / 2 + (r() - 0.5) * 1.4 : r() * TAU;
      const kind = pickW(r, kindW);
      add(cx + Math.cos(th) * R * k * asp, cz + Math.sin(th) * R * k, a, LEAF_L * leafSize(r) * LEAF_KIND_K[kind], 1 - k + r() * 0.2, kind);
    }
  }
  for (let i = 0; i < nTail; i++) {   // 拖尾 / 散叶：比堆内叶小 10–20%（7）
    const [cx, cz, R, asp] = S.clusters[S.straySides || S.small ? Math.floor(r() * S.clusters.length) : 0];
    const u = Math.pow(r(), 0.7);
    const th = S.straySides ? (r() < 0.5 ? 1 : -1) * Math.PI / 2 + (r() - 0.5) * 0.9 : tailDir + (r() - 0.5) * 0.7 + (S.small ? i * 2.1 : 0);   // 小簇没有拖尾：几片散叶各朝一方（第 5 轮：v3 拖尾连成弧线）
    const k = S.straySides ? 1.05 + r() * 0.5 : (S.small ? 2.2 + u : 0.85 + u * 0.7);   // 单向拖尾：越远越稀；小簇的散叶在簇外 2–3 R
    const kind = pickW(r, kindW);
    add(cx + Math.cos(th) * R * k * asp, cz + Math.sin(th) * R * k, r() * TAU, LEAF_L * leafSize(r) * LEAF_KIND_K[kind] * (0.8 + r() * 0.1), -0.2, kind);
  }
  const M = S.mainLeaf;               // 顶层主叶：固定叶形、固定亮色、按本堆定大小（1，第 3 轮：随机挑叶形 / 随主色，看不出）
  for (let i = 0; i < M.n; i++) {
    const [mx, mz, mR] = S.clusters[M.each ? i % S.clusters.length : 0];
    const th = i * 2.3 + r() * 0.6;
    const k = M.each ? 0.1 + r() * 0.2 : 0.2 + r() * 0.4;
    const ma = r() * TAU;
    const mL = M.L * (0.92 + r() * 0.16);
    const back = M.each ? 0.55 * mL : 0;   // 小簇：主叶叶身中心压在簇心上（叶柄位置往回退半片叶）
    add(mx + Math.cos(th) * mR * k - Math.cos(ma) * back, mz + Math.sin(th) * mR * k - Math.sin(ma) * back, ma, mL, 2, M.kind, M.cols);
    if (M.each) leaves[leaves.length - 1].noStem = true;   // 小簇顶层主叶不露叶柄（第 5 轮：读成棒棒糖 / 胸针）
  }
  leaves.sort((p, q) => p.depth - q.depth);
  leaves.forEach((p, i) => { p.tier = Math.min(2, Math.floor((i / leaves.length) * 3)); });   // 三档（9）
  let d = 0;
  for (const p of leaves) for (const q of leaves) d = Math.max(d, Math.hypot(p.x - q.x, p.z - q.z));
  return { S, leaves, d: +(d + LEAF_L).toFixed(2) };
}

/** 叶片径向轮廓：中心 (c, 0)，角度 th 处的半径。lobes：[角, 长] 列表；notch：裂口处半径占比。 */
function lobedPath(g, c, lobes, notch, teeth, back, lobeW) {
  const N = 96;
  const w = lobeW * Math.abs(lobes[1][0] - lobes[0][0]);   // 每个裂片的半宽（角）：窄一些裂口才看得出（自查：0.62 时裂片连成圆片）
  for (let i = 0; i <= N; i++) {
    const th = -Math.PI + (i / N) * TAU;
    let rad = back;
    for (const [a, len] of lobes) {
      const dd = (th - a) / w;
      const bump = Math.max(0, 1 - dd * dd);              // 抛物线：裂片头圆（2）
      rad = Math.max(rad, len * (notch + (1 - notch) * bump));
    }
    if (teeth && Math.abs(th) < 1.6) rad *= 1 + teeth * Math.cos(th * 14);   // 悬铃木钝齿（3）
    const px = c + Math.cos(th) * rad;
    const py = Math.sin(th) * rad;
    if (i) g.lineTo(px, py); else g.moveTo(px, py);
  }
}

const LEAF_SHAPES = {                 // 单位叶：长约 1，沿 +x，叶柄从 x = 0 起
  maple: { petiole: [0.25, 0.08], draw: (g) => lobedPath(g, 0.6, [[-1.15, 0.27], [-0.58, 0.36], [0, 0.42], [0.58, 0.36], [1.15, 0.27]], 0.62, 0, 0.14, 0.42) },   // 裂口深 38%（2）
  plane: { petiole: [0.2, 0.07], draw: (g) => lobedPath(g, 0.5, [[-1.25, 0.34], [-0.62, 0.44], [0, 0.48], [0.62, 0.44], [1.25, 0.34]], 0.68, 0.04, 0.2, 0.44) },   // 浅裂、宽 > 长（3）；自查：裂口 0.82 读成圆片 / 荷叶
  ginkgo: { petiole: [0.2, 0.08], draw: (g) => {    // 扇面 145°、叶柄 20%、外缘中间缺口（13、17，第 2 轮：散叶读成伞 / 蘑菇）
    const N = 32;
    g.moveTo(0.2, 0);
    for (let i = 0; i <= N; i++) {
      const th = -1.27 + (i / N) * 2.54;
      const rad = 0.7 * (1 - 0.2 * Math.exp(-th * th * 40)) * (1 + 0.025 * Math.sin(i * 1.7));
      g.lineTo(0.2 + Math.cos(th) * rad, Math.sin(th) * rad);
    }
  } },
  almond: { petiole: [0.12, 0.07], draw: (g) => g.ellipse(0.56, 0, 0.44, 0.2, 0, 0, TAU) },   // 圆头、2.2:1（16）
};

function leafShape(g, kind, stem = true) {   // stem false：叶柄塞在叶下不画（小簇顶层主叶）
  const S = LEAF_SHAPES[kind];
  g.beginPath();
  S.draw(g);
  g.closePath();
  const [pl, pw] = S.petiole;
  if (stem) g.rect(0, -pw / 2, pl + 0.05, pw);  // 粗叶柄（2、13）
}

function leafVeins(g, kind) {
  g.beginPath();
  if (kind === 'ginkgo') {
    for (const [a, len] of [[-0.82, 0.58], [-0.42, 0.32], [-0.05, 0.6], [0.36, 0.3], [0.78, 0.52]]) {   // 放射脉 5 条、间距不等、两条半截（10；补改：像折扇）
      g.moveTo(0.22, 0);
      g.lineTo(0.2 + Math.cos(a) * len, Math.sin(a) * len);
    }
  } else if (kind === 'almond') {
    g.moveTo(0.14, 0);
    g.lineTo(0.94, 0);
  } else {
    const c = kind === 'plane' ? 0.5 : 0.6;
    for (const a of [-1.15, -0.58, 0, 0.58, 1.15]) {
      g.moveTo(c - 0.08, 0);
      g.lineTo(c + Math.cos(a) * 0.3, Math.sin(a) * 0.3);
    }
  }
  g.stroke();
}

/** 把落叶堆印到地面画布上。t：printGround 的工具（g、X、Z、ppu）；(cx, cz) 堆中心（世界）；mono：单色剪影（盲认用）。 */
export function printLeafPile(t, cx, cz, G, PAL, { mono = false, rim = true } = {}) {   // rim：亮边开关（评审要开 / 关对比图）
  const { g, X, Z, ppu } = t;
  const colOf = (c) => (Array.isArray(c) ? shade(PAL[c[0]], c[1]) : PAL[c]);
  const warmShadow = shade(PAL.ochre, -0.5);
  const lightLen = Math.hypot(LEAF_LIGHT[0], LEAF_LIGHT[1]);
  const lx = LEAF_LIGHT[0] / lightLen;
  const lz = LEAF_LIGHT[1] / lightLen;
  // 衬底与外圈薄影（补改第 2 次重设计）：都跟着叶形走，不再画整块的圆 / 椭圆，所以不会从叶堆里露出成"杯垫""晕斑"（第 11 条）
  const stamp = (p, dx, dz, k) => {   // 叶片变换；k：绕叶片中心放大
    g.restore();
    g.save();
    g.translate(X(cx + p.x + dx), Z(cz + p.z + dz));
    g.rotate(p.a);
    g.scale(p.L * ppu, p.L * ppu * (p.flip ? -1 : 1));
    g.translate(0.55, 0);
    g.scale(k, k);
    g.translate(-0.55, 0);
  };
  g.save();
  if (!mono) {
    for (const p of G.leaves) {       // 外圈薄影：每片叶一个偏移的叶形淡影（15）
      stamp(p, -lx * PILE_SHADOW, -lz * PILE_SHADOW, 1.05);
      g.fillStyle = P2.rgba(warmShadow, 0.14);
      leafShape(g, p.kind, !p.noStem);
      g.fill();
    }
    if (G.S.base) {
      const baseCol = shade(P2.mix(PAL.groundDark, PAL.ochre, 0.25), -0.18);   // 衬底：叶缝里透出的暗层，比地面暗（11）
      for (const p of G.leaves) {
        if (p.depth < 0.5) continue;    // 只垫在内层叶下，外圈 / 拖尾不垫
        stamp(p, 0, 0, PILE_BASE_K);
        g.fillStyle = baseCol;
        leafShape(g, p.kind, !p.noStem);
        g.fill();
      }
    }
  }
  for (const p of G.leaves) {
    const place = (dx, dz) => stamp(p, dx, dz, 1);
    if (mono) {
      place(0, 0);
      g.fillStyle = PAL.ink;
      leafShape(g, p.kind, !p.noStem);
      g.fill();
      continue;
    }
    const tone = shade(colOf(p.col), LEAF_TIERS[p.tier]);
    const top = p.tier === 2 ? P2.mix(tone, PAL.marigold, 0.08) : tone;   // 顶层略偏暖（9）
    place(-lx * LEAF_SHADOW, -lz * LEAF_SHADOW);   // 叶下暖褐短影，背光方向（9）
    g.fillStyle = P2.rgba(warmShadow, 0.35);
    leafShape(g, p.kind, !p.noStem);
    g.fill();
    place(0, 0);
    const ny = (p.flip ? -1 : 1);       // 叶片局部 +y 在世界里的朝向，判断哪半边朝光（10）
    const wy = [-Math.sin(p.a) * ny, Math.cos(p.a) * ny];
    const litY = wy[0] * lx + wy[1] * lz > 0 ? 1 : -1;
    const half = (lit) => g.rect(-0.2, (lit ? litY > 0 : litY < 0) ? 0 : -1, 1.6, 1);
    g.fillStyle = shade(top, -0.05);
    leafShape(g, p.kind, !p.noStem);
    g.fill();
    g.save();
    leafShape(g, p.kind, !p.noStem);
    g.clip();
    g.fillStyle = shade(top, 0.06);     // 朝光半边亮 ≈ 11%（10）
    g.beginPath();
    half(true);
    g.fill();
    g.clip();
    g.lineJoin = 'round';
    if (rim) {                          // 朝光半边的浅亮边（14）
      g.lineWidth = 0.14;
      g.strokeStyle = shade(top, 0.4);
      leafShape(g, p.kind, !p.noStem);
      g.stroke();
    }
    g.restore();
    for (const lit of [false, true]) {  // 深色切口线：背光半边粗、朝光半边细，不盖住亮边（14）
      g.save();
      g.beginPath();
      half(lit);
      g.clip();
      g.lineJoin = 'round';
      g.lineWidth = lit ? 0.018 : 0.05;
      g.strokeStyle = shade(top, -0.4);
      leafShape(g, p.kind, !p.noStem);
      g.stroke();
      g.restore();
    }
    g.lineCap = 'round';
    g.lineWidth = p.kind === 'ginkgo' ? 0.035 : 0.05;
    g.strokeStyle = shade(top, p.kind === 'ginkgo' ? -0.07 : -0.18);  // 脉：深一档、不用细墨线（10）；银杏再降对比
    leafVeins(g, p.kind);
  }
  g.restore();
}

// ── 香蒲两款（出口第 38 轮）：1 高挑、五根蒲棒高低错开；3 被风吹向一边、一根折断垂下。叶 [根 x, 半宽, 尖 x, 尖高, 弯, 色号]，棒 [根 x, 头 x, 棒底高, 棒长, 斜]
const CATTAIL_V = {
  1: { h: 4.9, w: 3.4, blades: [[-0.5, 0.13, -1.25, 2.5, -0.1, 1], [0.5, 0.13, 1.3, 2.2, 0.15, 0], [-0.3, 0.14, -0.75, 3.5, -0.05, 0], [0.32, 0.14, 0.85, 3.3, 0.05, 1], [-0.62, 0.11, -1.5, 1.2, -0.3, 0], [0.62, 0.11, 1.45, 1.0, 0.3, 1], [0, 0.14, 0.12, 2.4, 0, 1]],
    heads: [[-0.15, -0.3, 3.35, 0.85, 0.05], [0.12, 0.2, 3.75, 0.9, -0.03], [-0.35, -0.95, 2.6, 0.7, 0.18], [0.35, 0.72, 2.75, 0.75, -0.12], [0.02, -0.05, 2.3, 0.65, 0]] },
  2: { h: 5.0, w: 5.0, fat: 0.15, blades: [[-0.6, 0.12, -2.2, 1.7, -0.55, 0], [0.6, 0.12, 2.3, 1.4, 0.6, 1], [-0.4, 0.12, -1.5, 2.9, -0.4, 1], [0.4, 0.12, 1.6, 2.7, 0.4, 0], [-0.15, 0.13, -0.5, 3.7, -0.15, 0], [0.2, 0.13, 0.7, 3.5, 0.2, 1], [0.65, 0.1, 1.9, 0.7, 0.5, 0], [-0.65, 0.1, -1.8, 0.8, -0.5, 1]],
    heads: [[0, 0.1, 3.85, 0.75, -0.03], [-0.25, -0.85, 3.2, 0.7, 0.2], [0.3, 1.15, 2.7, 0.65, -0.28]] },   /* 出口第 39 轮（两位评审：宽叶三穗香蒲到处是同一张脸）：细长叶往两边披开，三根细穗 */
  3: { h: 4.5, w: 4.8, fat: 0.21, blades: [[-0.7, 0.15, -1.7, 1.5, -0.2, 1], [-0.4, 0.16, 0.1, 2.9, -0.45, 0], [0, 0.16, 1.25, 2.9, -0.3, 1], [0.35, 0.16, 2.1, 2.1, -0.1, 0], [0.6, 0.14, 2.2, 1.0, 0.15, 1], [-0.55, 0.14, -1.0, 2.3, -0.15, 0]],
    heads: [[-0.2, 0.25, 3.05, 1.0, -0.2], [0.2, 1.3, 2.45, 0.9, -0.42]] } };   /* 出口第 38 轮：被风吹向一侧，两个粗棒；高 3.6–5.2（check_catalog） */
const CATTAIL_C = { leaf: ['#b8923c', '#5d6a3c'], stalk: '#8a7436', head: '#5c2e20' };
export function cattailCard(v) {
  const C = CATTAIL_V[v], blade = (g, [x, w, tx, ty, b]) => { g.beginPath(); const q = w * 1.5; g.moveTo(x - q, 0); g.quadraticCurveTo((x + tx) / 2 + b - q, ty * 0.62, tx, ty); g.quadraticCurveTo((x + tx) / 2 + b + q * 1.3, ty * 0.5, x + q, 0); g.closePath(); g.fill(); };
  const stalk = (g, [x, hx, y]) => fillLimb(g, x, 0, (x + hx) / 2 - (hx - x) * 0.2, y * 0.55, hx, y, 0.09, 0.07), head = (g, [, hx, y, l, t]) => { g.save(); g.translate(hx, y); g.rotate(t); g.beginPath(); const f = C.fat || 0.18; g.roundRect(-f, 0, f * 2, l, f * 0.9); g.fill(); g.fillRect(-0.035, l - 0.05, 0.07, 0.24); g.restore(); };
  const bent = (g) => { if (!C.bent) return; const [x, kx, ky, ex, ey] = C.bent; fillLimb(g, x, 0, (x + kx) / 2, ky * 0.5, kx, ky, 0.09, 0.08); fillLimb(g, kx, ky, (kx + ex) / 2, (ky + ey) / 2 + 0.15, ex, ey + 0.55, 0.08, 0.07); }, bentHead = (g) => { if (!C.bent) return; const [, , , ex, ey, l] = C.bent; g.save(); g.translate(ex, ey); g.rotate(-0.3); g.beginPath(); g.roundRect(-0.15, 0, 0.3, l, 0.14); g.fill(); g.restore(); };
  const foot = (g) => { const xs = C.blades.map((b) => b[0]), a = Math.min(...xs) - 0.12, b = Math.max(...xs) + 0.12; g.fillRect(a, 0, b - a, 0.16); }, S = { lip: 0.45, shadow: 0.45, depth: 0.4 };
  return { pts: drawn((g) => { foot(g); C.blades.forEach((b) => blade(g, b)); C.heads.forEach((q) => { stalk(g, q); head(g, q); }); bent(g); bentHead(g); }, { w: C.w, h: C.h, name: 'cattailT' + v }),
    paint: (P) => { P.fill(CATTAIL_C.leaf[1]); P.felt(0.14); C.blades.forEach((b, i) => P.layer((g) => blade(g, b), shade(CATTAIL_C.leaf[b[5]], ((i % 3) - 1) * 0.07), S)); C.heads.forEach((q) => { P.layer((g) => stalk(g, q), CATTAIL_C.stalk, S); P.layer((g) => head(g, q), CATTAIL_C.head, S); }); P.layer(bent, CATTAIL_C.stalk, S); P.layer(bentHead, CATTAIL_C.head, S); } };
}
