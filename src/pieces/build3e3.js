// 3e-3 地标搭建件：曲院风荷（六角亭 + 荷塘）、柳浪闻莺（柳廊）、钱王祠（牌坊 + 祠 + 灯笼）、涌金门（城门）、湖滨（喷泉 + 人群）。
// 读法卡：docs/读法卡.md「3e-3」；评审：docs/评审/2026-12-18-关卡3-3e3地标.md。做法、坐标、立起方式同 build3e.js（一圈圈面片、每节 fuse、套筒式立起）。
// 规则：参数集中在下面的表里；颜色只从 palette.json（PAL）取。不可走。
import * as THREE from 'three';
import { rng } from 'papercraft/lib/paperkit-2d.js';
import { cloneMaterial } from 'papercraft/lib/paperkit-3d.js';
import { mix, tone } from './build3c.js';
import { stoneJoint, stoneWarm, zigRun } from './build3d.js';
import { willowGeom, willowOutline, willowHoles, paintWillow, thinLeaf, willowInk, WILLOW } from './willow.js';
import { pavilionBody, rowTile, column, flatCard } from './pavilion.js';
import { taihuGeom, paintTaihuT } from './ground.js';
import { cut, cardOpts, fuse, ringFacets, facet, rectRing, flatPoly, latheMesh, telescope, faceCam, hornInto, hipGable, stoneBase, paintTile, paintUnder, paintGable, paintTpWall, paintDeck, paintLfBase, paintStone, glowCut, tpTile, tpWood, lfPaper, lfLattice, GLOW, PRINT } from './build3e.js';

// ---- 参数表（人高 H = 3.6）------------------------------------------------------------------------------
// 六角亭：台、柱（柱圈半径、柱径、柱高）、额枋带高、美人靠（高、外倾）、顶（檐口半径、檐口下垂、三段坡的两道腰圈 [半径比, 高] + 顶高 → 凹曲，U-17；檐角起翘、垂脊高 / 半宽、封檐带高、瓦垄间距）、翘角、宝顶
export const QY_PAV = { n: 6, base: { r: 3.5, h: 0.55 }, col: { r: 2.7, rad: 0.16, h: 5.4 }, beam: 1.6, seat: [0.8, 0.18],
  roof: { r: 3.7, drop: 0.3, rings: [[0.74, 0.2], [0.4, 1.0]], h: 2.5, lift: 0.5, pow: 2.6, tip: 0.16, ridge: 0.22, ridgeW: 0.08, fascia: 0.2, rows: 0.36 }, horn: [0.34, 0.66], beamDrop: 0.8, finial: { r: 0.34, h: 1.1 } };
// 荷塘：水面印刷（宽、深、每单位像素、平铺荷叶数）、团（中心 x、z、散布半径）、立叶（数、茎高、叶半径）、折茎比例、垂叶比例、莲蓬数
/* 出口第 38 轮（两位评审：曲院荷叶又小又碎）：叶子放大一半、数量减半（flat 平叶、flatR 平叶 [最小半径, 加多少]、stand 立叶） */
export const LOTUS_POND = { w: 18, d: 11, ppu: 40, ppuMin: 26, flat: 14, flatR: [0.85, 0.65], clumps: [[-3.2, -0.6, 2.9], [5.0, 0.9, 1.7], [-3.6, 0.2, 2.6]], stand: 3, sets: [[[-5.2, -0.9, 1, 0, 0.95, 0.12, 0], [0.2, 1.0, 0, 2, 0.35, -0.3, 2], [5.4, 0.2, 1, 1, 0.55, -0.34, 1]], [[-5.8, 0.6, 0, 2, 0.5, 0.35, 1], [-0.8, -0.9, 1, 0, 0.8, 0.28, 0], [5.6, 0.8, 0, 1, 0.3, -0.2, 0]]], postJit: 0.25, stalk: [0.9, 2.5], turn: 0.4, podOut: 1.35, nearZ: 3.3, leaf: [1.05, 1.45],
  forms: [[0.14, 0.13], [-0.18, 0.12], [-0.55, 0.16]], tip: [0.05, 0.25], fold: { n: 11, vary: 0.3, seg: 6, wave: 0.07, lobe: [0.78, 0.98], off: 0.1, bite: 0.42, tone: [1.08, 0.9], dry: 0.42, back: 0.7, burn: 0.1, rust: [0.62, 0.95, 0.75], vein: 0.03, hub: 0.1 }, pads: { n: 36, wave: 0.04, notch: [0.2, 0.75] }, pods: 3, podAt: [[-2.6, 1.7], [2.9, -1.6], [8.0, 1.3]], stalkR: 0.06, ripples: 3, red: 0.08 };
// 柳廊：半长、半深、台高、柱、挂落带高、靠背栏高、屋面（起脊高、檐挑出、两端挑出）、灯笼（宽、高、挂在柱前多远）、柳（高、冠半径（湖景占地用）、两株各自的 [大小, 形状种子, 印刷款, 补的鼓包 [x, y, 半宽, 半高]（占冠宽、冠高）]（同一套造型语言、不同外形）、第二片的大小（同一张整片的后半）、离主片的缝、垂穗收窄、垂穗弯摆、离廊）
export const CORRIDOR = { hl: 6.4, hd: 1.5, plinth: 0.35, col: { n: 4, rad: 0.14, h: 5.0 }, beam: 1.0, seat: 0.8, roof: { rise: 0.85, eave: 0.15, over: 0.45 },
  lantern: { w: 0.78, h: 0.95, out: 0.4, swing: 0.05 }, willow: { ppu: 27, h: 9.5, r: 3.6, trees: [[1.05, 3, 1], [1.05, 11, 2], [1.0, 7, 0]], turn: 48, out: 3.2, dz: 1.5, mid: [-2.2, 4.2] } };
// 钱王祠：台基、祠身、歇山顶、脊、翘角；牌坊（立体：四柱三间，柱宽、明间 / 次间半宽、柱高、额枋高、离祠心）、灯杆
export const QIANWANG = { base: { hw: 6.2, hd: 3.9, h: 0.6, stepW: 3.6, steps: 2, run: 0.42 }, hall: { hw: 5.1, hd: 2.9, h: 4.6 }, bays: 3,
  roof: { out: 0.75, drop: 0.25, inset: 0.5, hip: 0.5, gable: 2.1, over: 0.2, lift: 0.4, pow: 4, horn: 0.9 }, ridge: { h: 0.4, owl: 1.3, pearl: 0.22, thick: 0.3, pearlTone: 0.85 }, horn: [0.85, 0.8],
  gate: { z: 7.4, post: 0.36, mid: 2.6, side: 1.2, h: [6.2, 4.8], beam: 0.55, text: '功德坊' }, lamp: { x: 7.0, z: 6.0, h: 4.6, r: 0.14, arm: 0.75, w: 0.8, hh: 1.0 } };
// 涌金门：城墙（半长、半厚、高 ≥ 2.5 H，U-12）、垛口、门洞（宽、高 ≥ 1.6 H）、砖（高、长）、城楼（半宽、半深、高、平座挑出 / 栏高）、歇山顶
export const YONGJIN = { hw: 9.0, hd: 2.4, h: 9.4, merlon: [1.0, 0.6, 0.9], arch: [3.8, 6.1], brick: [0.36, 1.0],
  tower: { hw: 5.4, hd: 1.5, h: 3.2, deck: 0.55, rail: 0.75 }, roof: { out: 0.8, drop: 0.25, inset: 0.4, hip: 0.5, gable: 1.7, over: 0.25, lift: 0.4, pow: 4, horn: 0.9 }, ridge: { h: 0.4, owl: 0.8, pearl: 0.2, thick: 0.3, pearlTone: 0.7 }, horn: [0.85, 0.8] };
// 喷泉（第 6、7 轮重做：水池里两排高低错落的直水柱，不再是一圈拱形水带——那个读成龙舌兰）：印刷半幅、水池（半长、半深、石沿宽）、7 根水柱 jets [x, z, 高]（中间一根最高、比次高的高三成以上，其余高低环绕；矮于 capMin 的不放水花）、柱（根半宽、梢半宽；thin：最矮的柱宽缩到几成）、柱边起伏、水的透光度（半透明硫酸纸）、柱顶水花放大倍数（cap / 5）、落水带 fall（单位 = 柱高：往外落多远、水带半宽 [根, 梢]、起点、等宽到哪（后面才收细，一直落到水面）、水带外侧的泪滴水珠 [位置, 半宽, 离带多远]、中间那根另一侧的长度比）、柱根泡沫圈 foam（几面、半径、x 向拉长、高、朝镜头那半圈的高度比、转角——没有一面正对镜头）、水雾帘（占柱高、透光度、下沿离水、夜里亮度）、柱脚泡沫环半径、两端细水带（arcX：起点；落点在池内；cut：梢部断开处，后面两颗水珠）、夜里亮度；mid.h = 最高一柱
export const FOUNTAIN = { r: 6.2, ppu: 24, pool: [5.8, 2.6, 0.36], jets: [[0.2, -0.25, 8.2], [-2.1, -0.4, 5.2], [2.3, -0.35, 6.0], [-3.6, 0.25, 3.0], [3.7, 0.2, 3.4]], capMin: 4,
  crown: { w: 0.034, tones: [0.55, 0.12], edge: 0.3, glow: 0.45, sx: 1, tall: [[0.86, 0.12, 1.06, 0.24, 0.62], [0.74, 0.22, 0.92, 0.42, 0.36]], low: [[0.8, 0.16, 1.02, 0.3, 0.5]], tail: [[0.06, -0.12, 0.021], [0.1, -0.25, 0.017], [0.125, -0.36, 0.02]] },   /* 出口第 9 轮：每柱左右对称的弧形水带（arcPts），高柱三道、矮柱一道 */
  dance: { period: 3.6, amp: [0.22, 0.3, 0.3, 0.4, 0.4], phase: [0, 0.5, 0.5, 0.22, 0.22], slim: 0.4, rain: { n: 3, out: 0.17, dur: [0.75, 0.045], size: 0.022, fallN: 4 } },   /* 起落：一轮几秒、每根最多矮几成、相位（中间高时两侧低，外侧跟在后面） */
  jet: [0.2, 0.11], side: [0.6, 0.8], thin: 0.6, wob: 0.055, sheer: 1, cap: 5.6, fine: 6, bead: [0.13, 0.09, 0.06], spit: [[50, 0.5, 0], [80, 0.82, 1], [103, 0.48, 1], [122, 0.78, 2], [28, 0.74, 2], [90, 1.12, 2], [144, 0.44, 2]], spitTop: [[64, 1.32, 2], [112, 1.14, 1]], veil: [0.5, 0.2, 0.3, 0.04], ring: 0.52, fall: { out: 0.24, w: [0.021, 0.007], from: 0.06, keep: 0.66, ribbon: false, drops: [[0.12, 0.012, 0.0], [0.24, 0.016, 0.004], [0.36, 0.013, -0.004], [0.47, 0.019, 0.006], [0.58, 0.015, -0.003], [0.68, 0.021, 0.005], [0.78, 0.017, -0.004], [0.87, 0.022, 0.006], [0.95, 0.016, 0]], short: 0.62, side: 0.8 }, foam: { n: 8, r: 1.32, sx: 2.6, h: 0.62, front: 0.38, phase: 22.5 }, arcs: [], arcX: 3.15, cut: 0.7, drops: [[0.82, 0.11], [0.94, 0.085]], seg: 14, mid: { h: 8.2 }, glow: 0.5, edgeDeep: 0.55, keyline: true, edgeW: 0.05, backTone: 0.92 };   /* 4c C-19：夜里自发光 1 → 0.55、切边改深青（近白切边 + 全亮读成玻璃碎片） */
// 人群：每人（x、z、身高、朝向偏角、款式、衣色号、围巾色号；3 = 不戴）；skull：后脑发片的进深（占头半径）；head：头半径占身高（大人、小孩）；neck：领口在头心下面几个头半径（露出一截脖子）。款式：short / long / hat / pony / raise（举手机）/ pair（大人牵小孩）
export const CROWD = { people: [[-4.4, 0.3, 3.5, 0.2, 'long', 0, 0], [-3.1, -0.5, 3.3, -0.15, 'raise', 1, 3], [-1.7, 0.4, 3.45, 0.1, 'pair', 2, 2], [0.1, -0.2, 3.6, 0.22, 'hat', 3, 0], [1.4, 0.5, 3.35, -0.2, 'pony', 1, 1], [2.6, -0.4, 3.55, 0.12, 'short', 0, 3], [3.9, 0.3, 3.4, -0.1, 'raise', 2, 2]], span: 10, skull: 0.66, head: [0.088, 0.115], neck: 1.6 };

// ---- 颜色（只从 PAL 换算）-------------------------------------------------------------------------------
const brick = (PAL) => tone(mix(mix(PAL.tile, PAL.waterDeep, 0.4), PAL.stone, 0.22), 1.2);           // 城砖：冷灰青、压暗（U-13）
const leafTones = (PAL) => [mix(PAL.gamboge, PAL.cream, 0.42), mix(mix(PAL.gamboge, PAL.ochre, 0.4), PAL.stone, 0.25), mix(PAL.moss, PAL.gamboge, 0.3), mix(PAL.moss, PAL.cream, 0.38), mix(mix(PAL.ochre, PAL.stone, 0.3), PAL.ink, 0.22)];   /* 出口第 15 轮（两位评审：荷丛暗成一团，单片叶子读不出）：拉开成浅黄、土黄、枯绿、浅绿、赭五档 */   // 残荷：枯赭、土黄褐、暗橄榄、枯黄、深赭褐（U-05）
const standTones = (PAL) => [mix(PAL.moss, PAL.cream, 0.14), mix(mix(PAL.moss, PAL.jade, 0.3), PAL.cream, 0.22), mix(mix(PAL.gamboge, PAL.ochre, 0.5), PAL.stone, 0.3)];   /* 立着的残荷叶：苔绿、灰绿、枯黄褐（E290：全是金黄的读成秋叶） */
const lanternC = (PAL) => tone(PAL.cinnabar, 1.02);   /* 第 6 轮：掺柿色发橙，像一片橙色圆片 */                // 灯笼红
const lanternGlow = (PAL) => mix(PAL.cinnabar, PAL.persimmon, 0.45);   /* 第 6 轮：暖黄的光把红灯笼冲成橙色圆片 */
const sprayC = (PAL) => mix(tone(PAL.water, 1.35), PAL.whiteWall, 0.55);   /* 出口第 6 轮（两位评审第 5 轮：喷泉仍像半透明灰玻璃）：湖水第 3 轮改成石青灰以后，由湖水色换算的水柱白跟着发灰——往白墙色掺，读成白纸片 */   // 水带：偏白的浅湖青（太白像纸条、太绿像叶子，第 2、3 轮）   // 水柱：浅湖青（U-01）
const sprayDeep = (PAL) => tone(mix(PAL.waterDeep, PAL.tile, 0.35), 0.82);   /* 切边、暗面：深青蓝（不用玉绿：像叶子，第 4 轮） */
const sprayGlow = (PAL) => tone(mix(PAL.tile, PAL.water, 0.35), 1.5);   /* 夜里：青白（第 7 轮掺玉色，发薄荷绿） */
const sprayLip = (PAL) => mix(tone(PAL.water, 1.5), PAL.whiteWall, 0.78);   /* 出口第 6 轮：见 sprayC */   /* 近白（不掺奶白：和湖青混出灰绿） */                        // 水带的亮唇：偏青的白
const pfStone = (PAL) => mix(PAL.stone, PAL.waterDeep, 0.22);                    // 牌坊青石
const coats = (PAL) => [mix(PAL.ink, PAL.waterDeep, 0.5), mix(PAL.ink, PAL.stone, 0.3), mix(PAL.ink, PAL.ochre, 0.38), mix(PAL.ink, PAL.moss, 0.42)].map((c) => tone(c, 1.3));   // 深藏青、炭灰、褐、橄榄（U-11）
const scarves = (PAL) => [PAL.cinnabar, PAL.gamboge, PAL.jade];
const skin = (PAL) => tone(mix(PAL.cream, PAL.ochre, 0.35), 0.92);
const hair = (PAL) => tone(mix(PAL.ink, PAL.ochre, 0.15), 1.35);
const hairs = (PAL) => [tone(PAL.ink, 1.25), hair(PAL), tone(mix(PAL.ink, PAL.stone, 0.4), 1.25), tone(mix(PAL.stone, PAL.ochre, 0.12), 0.9), tone(mix(PAL.ink, PAL.ochre, 0.4), 1.3)];   /* 发色：黑、深褐、深灰、花白（浅灰、略暖）、栗 */

// ---- 小工具 ---------------------------------------------------------------------------------------------
const still = (g, foot) => { g.userData.glows = true; g.userData.foot = foot; return g; };
/** 一张贴水平面（透明底的印刷）：随件出现。画布 (cx, cy) = 本地 (x + W/2, z + D/2)。 */
function waterPlane(g, R, key, W, D, ppu, drawFn, cache) {
  let E = cache.get(key);
  if (!E) { const cv = document.createElement('canvas'); cv.width = Math.ceil(W * ppu); cv.height = Math.ceil(D * ppu); const c2 = cv.getContext('2d'); c2.scale(ppu, ppu); drawFn(c2);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; E = new THREE.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false }); cache.set(key, E); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W, D), E); m.rotation.x = -Math.PI / 2; m.position.y = 0.03; m.userData.flat = true; m.renderOrder = 1; m.receiveShadow = true; R.add(m); g.userData.waterMesh = m;
}
const withWater = (g) => { const f0 = g.userData.follow, wm = g.userData.waterMesh; g.userData.follow = (p) => { f0(p); if (wm) wm.visible = p > 0.3; }; g.userData.follow(1); };
/** 红灯笼：两张十字插片（朱红鼓身 + 金箍 + 金骨 + 穗），琥珀纸夜里亮。stem：顶上挂绳的长度。 */
function lantern(PAL, base, K, w, h, stem = 0) {
  const pts = []; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 10; pts.push([Math.cos(a) * w / 2, h * 0.5 + Math.sin(a) * h * 0.36]); }
  const out = [[0.05, -h * 0.22], [0.05, h * 0.1], ...pts, [w * 0.3, h * 0.87], [w * 0.3, h * 0.94], [0.1, h * 0.94], [0.1, h], [0.03, h], [0.03, h + stem], [-0.03, h + stem], [-0.03, h], [-0.1, h], [-0.1, h * 0.94], [-w * 0.3, h * 0.94], [-w * 0.3, h * 0.87], ...pts.slice().reverse().map(([x, y]) => [-x, y]), [-0.05, h * 0.1], [-0.05, -h * 0.22]];
  const G = new THREE.Group();
  for (const a of [0, Math.PI / 2]) { const c = cut(`${K}lantern${w}`, out, { ...base, contact: false, back: 'mirror', glowColor: lanternGlow(PAL), paint: (P) => { P.fill(lanternC(PAL));
    P.layer((g) => { g.fillRect(-w, h * 0.12, 2 * w, h * 0.1); g.fillRect(-w, h * 0.78, 2 * w, h * 0.1); }, mix(PAL.ink, PAL.cinnabar, 0.2), { lip: 0.5, shadow: 0.6, depth: 0.4 });   /* 上下黑盖 */
    P.layer((g) => { g.fillRect(-w, h * 0.2, 2 * w, h * 0.025); g.fillRect(-w, h * 0.775, 2 * w, h * 0.025); g.fillRect(-0.05, -h * 0.3, 0.1, h * 0.4); }, PAL.gamboge, { lip: 0.6, shadow: 0.6, depth: 0.4 });   /* 金线 + 流苏 */
    P.draw((g) => { g.strokeStyle = tone(PAL.cinnabar, 0.62); g.lineWidth = 0.05; for (const u of [-0.75, -0.4, 0, 0.4, 0.75]) { g.beginPath(); g.moveTo(u * w * 0.5, h * 0.21); g.quadraticCurveTo(u * w, h * 0.5, u * w * 0.5, h * 0.79); g.stroke(); } g.fillStyle = tpWood(PAL); g.fillRect(-0.1, h * 0.9, 0.2, h * 0.1 + stem + 1); });
    P.glow((g) => { for (const [k2, al] of [[1, 0.35], [0.62, 0.7], [0.3, 1]]) { g.globalAlpha = al; g.fillRect(-w * 0.5 * k2, h * 0.23, w * k2, h * 0.54); } }); } }); glowBack(c);   /* 中间亮、两边暗 */ c.rotation.y = a; G.add(c); }
  return G;
}
/** 背面也发光：背面材质借正面的发光图，亮度跟着正面走（卡默认只有正面亮，转到背面是黑的，U-02）。 */
function glowBack(m) {
  const ms = [].concat(m.material), f = ms[0], b = ms[2];   /* 材质顺序：正面、切边、背面 */
  if (f && b && b !== f && f.emissiveMap && !b.userData.lit) { b.emissiveMap = f.emissiveMap; b.emissive.copy(f.emissive); Object.defineProperty(b, 'emissiveIntensity', { get: () => f.emissiveIntensity, set: () => {} }); b.userData.lit = true; b.needsUpdate = true; }
  return m;
}
/** 水带：切边染深青（卡的切边默认按印刷色偏牛皮纸，白天是褐金色）；夜里发光用印刷本身（留住亮唇和暗面，不是一片白）。 */
function waterCard(m, edge) {
  const ms = [].concat(m.material), f = ms[0], sd = ms[1], b = ms[2];
  if (sd && !sd.userData.wet) { sd.color.set(edge); sd.userData.wet = true; }
  if (f && f.emissiveMap && f.map && !f.userData.own) { f.emissiveMap = f.map; f.userData.own = true; f.needsUpdate = true; }
  if (f && b && b !== f && f.emissiveMap && !b.userData.lit) { b.emissiveMap = b.map || f.emissiveMap; b.emissive.copy(f.emissive); Object.defineProperty(b, 'emissiveIntensity', { get: () => f.emissiveIntensity, set: () => {} }); b.userData.lit = true; b.needsUpdate = true; }
  return m;
}
/** 一个方盒（四面 + 可选顶面）：中心 (x, z)，从 y0 到 y1。mk(pts, k, s) 做侧面，top(pts) 做顶面。 */
function boxAt(G, x, z, hw, hd, y0, y1, mk, top) {
  const B = new THREE.Group(); B.position.set(x, 0, z); B.add(rectRing(hw, hd, y0, hw, hd, y1, mk));
  if (top) { const t = top([[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]]); t.rotation.x = -Math.PI / 2; t.position.y = y1; B.add(t); } G.add(B);
}
/** 细茎 / 细杆：两张十字窄条（同印刷，能并成一个网格）。 */
function stalkCards(G, base, key, c, len, w) {
  for (const a of [0, Math.PI / 2]) { const s = cut(key, [[-w, 0], [w, 0], [w * 0.45, len], [-w * 0.45, len]], { ...base, contact: false, keyline: false, back: 'mirror', paint: (P) => { P.fill(c); } }); s.rotation.y = a; G.add(s); }
}

/** 瓦面（3e-3 自己的印刷，U-20）：瓦垄顺坡平行（各段对齐）+ 错开的瓦缝 + 几片深浅不一的瓦；eave：檐口一排瓦当，跟着起翘。 */
// ---- 曲院风荷：六角亭 ---------------------------------------------------------------------------------------
/** 六角攒尖亭：石台 + 6 根朱柱 + 额枋彩画带 + 剪穿挂落 + 外弯美人靠（前后两面开口）+ 两段坡的凹曲瓦顶 + 实心垂脊 + 6 个宽根翘角 + 葫芦宝顶。任何方位都是立体的。 */
export function hexPavilion(PAL, paper, seed = 1, q = {}) {
  const S = QY_PAV, base = cardOpts(paper, seed, q), g = new THREE.Group(), R = faceCam(g), [B, U] = pavilionBody(PAL, base, S);
  R.add(fuse(B)); R.add(fuse(U));
  telescope(g, [{ G: B, h: S.base.h, full: S.base.h }, { G: U, h: hexPavilionHeight() - S.base.h, full: hexPavilionHeight() }]); return still(g, { len: 2 * S.base.r, width: 2 * S.base.r });
}
export const hexPavilionHeight = () => QY_PAV.base.h + QY_PAV.col.h + QY_PAV.roof.h + QY_PAV.finial.h - 0.15;

// ---- 曲院风荷：荷塘 -----------------------------------------------------------------------------------------
const PONDS = new Map();
const spot = (r, S, k, out = 0) => { const [cx, cz, rad] = S.clumps[k % S.clumps.length], a = r() * 6.28, d = (out ? out : Math.sqrt(r())) * rad;   /* out：放到团的外沿（莲蓬不插进叶堆） */ return [cx + Math.cos(a) * d, cz + Math.sin(a) * d * 0.75]; };
function leafOutline(rr, r) {   // 浮叶：圆边缓波 + 一个收到叶心附近的窄口（E290：原来每个点随机进出、撕两三个口，读成碎落叶）
  const Q = LOTUS_POND.pads, pts = [], ph = r() * 6.28, w = Q.notch[0] * (0.7 + r() * 0.6);
  for (let i = 0; i <= Q.n; i++) { const a = w / 2 + (i * (2 * Math.PI - w)) / Q.n, k = 0.96 + Q.wave * Math.sin(a * 3 + ph) + Q.wave * 0.5 * Math.sin(a * 7 + ph); pts.push([Math.cos(a) * rr * k, Math.sin(a) * rr * k]); }
  pts.push([rr * (1 - Q.notch[1]), 0]); return pts;
}
function drawFlatLeaf(c2, PAL, cx, cy, rr, sq, rot, col, r) {   // 贴水残荷叶：贴水短影（U-23）+ 焦边 + 偏心弯脉 + 斑驳
  const pts = leafOutline(rr, r), path = (k) => { c2.beginPath(); pts.forEach(([x, y], i) => (i ? c2.lineTo(x * k, y * k) : c2.moveTo(x * k, y * k))); c2.closePath(); };
  c2.save(); c2.translate(cx + 0.08, cy + 0.13); c2.rotate(rot); c2.scale(1, sq); c2.globalAlpha = 0.7; c2.fillStyle = mix(PAL.waterDeep, PAL.ink, 0.3); path(1); c2.fill(); c2.restore();
  c2.save(); c2.translate(cx, cy); c2.rotate(rot); c2.scale(1, sq); c2.globalAlpha = 1;
  c2.fillStyle = tone(mix(col, PAL.ink, 0.45), 0.95); path(1); c2.fill(); c2.fillStyle = col; path(0.86); c2.fill();
  const ox = (r() - 0.5) * rr * 0.4, oy = (r() - 0.5) * rr * 0.4;
  c2.strokeStyle = tone(col, 0.7); c2.lineWidth = 0.035; for (let k = 0; k < 7; k++) { const [x, y] = pts[(Math.floor((k * pts.length) / 7) + 1) % pts.length]; c2.beginPath(); c2.moveTo(ox, oy); c2.quadraticCurveTo((ox + x) * 0.5 + y * 0.14, (oy + y) * 0.5 - x * 0.14, x * 0.84, y * 0.84); c2.stroke(); }
  c2.fillStyle = tone(col, 0.78); c2.globalAlpha = 0.6; for (let k = 0; k < 5; k++) { const a = r() * 6.28, d = r() * rr * 0.6; c2.beginPath(); c2.arc(Math.cos(a) * d, Math.sin(a) * d, 0.05 + r() * 0.1, 0, 6.3); c2.fill(); }
  c2.globalAlpha = 1; c2.restore();
}
/**
 * 立起的残荷叶（出口第 41 轮重做，E290）：八片扇形从叶心放射，相邻两片一高一低（打褶的圆纸），叶缘是圆的、只有缓波。
 * 原来是两张半叶沿中线对折、边上每个点随机进出还带一个大撕口——镜头里读成银杏叶。
 * form：[叶缘比叶心高几成半径（负 = 垂成伞）, 褶子一高一低各差几成]
 */
function standLeaf(PAL, base, key, col, r, form) {
  const L = new THREE.Group(), F = LOTUS_POND.fold, [lift, pleat] = form, n = F.n, da = (2 * Math.PI) / n, V = THREE.Vector3;
  const q = rng(47 + Math.round(r * 10) + Math.round(lift * 100)), at = Array.from({ length: n }, (_, k) => [(k + (q() - 0.5) * F.vary * 2) * da, r * (lift + (k % 2 ? -pleat : pleat) * (0.5 + q()))]), lob = Array.from({ length: n }, (_, k) => (k % 2 ? F.lobe[0] : F.lobe[1]) + (q() - 0.5) * 0.06), oa = q() * 6.28, bite = Math.floor(q() * n), rim = (k) => { const [a, y] = at[k % n], l = lob[k % n]; return new V(Math.cos(a) * r * l + Math.cos(oa) * r * F.off, y, Math.sin(a) * r * l + Math.sin(oa) * r * F.off); };   /* E404（甲：正圆、单一黄绿、看不到叶柄，像柠檬片）：叶缘五六个起伏、叶心偏一边、咬缺一口 */   /* 褶子宽窄、高低不一（等分的像油纸伞） */
  const O = { ...base, contact: false, edgeWidth: 0, keyline: false, back: (P) => { P.fill(tone(col, F.back)); }, paint: paintSector(PAL, col, r) }, bx = Math.sin(da / 2) * r;
  cut(key, [[-bx, 0], [bx, 0], [bx, r * 1.08], [-bx, r * 1.08]], O);   /* 先印一张整块的长方形版子（只为存印刷）：扇片宽窄不一，从版子上裁，不会露出轮廓外的底色 */
  for (let k = 0; k < n; k++) {
    const A = rim(k), B = rim(k + 1), la = A.length(), lb = B.length(), Y = A.clone().normalize().add(B.clone().normalize()).normalize(), Z = B.clone().cross(A).normalize(); if (Z.y < 0) Z.negate();
    const X = Y.clone().cross(Z).normalize(), ang = (P) => Math.atan2(P.dot(X), P.dot(Y)), a0 = ang(A), a1 = ang(B), pts = [[0, 0]];
    for (let i = 0; i <= F.seg; i++) { const t = i / F.seg, a = a0 + (a1 - a0) * t, q = (la + (lb - la) * t) * (1 + F.wave * Math.sin(t * Math.PI) * (0.4 + 0.6 * ((k * 5) % 4) / 3)) * (k === bite ? 1 - F.bite * Math.sin(t * Math.PI) ** 0.7 : 1); pts.push([Math.sin(a) * q, Math.cos(a) * q]); }
    if (a0 < a1) pts.reverse();   // 逆时针
    const c = cut(key, pts, O);
    c.matrixAutoUpdate = true; c.setRotationFromMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); L.add(c);
  }
  return L;
}
const rgbaOf = (c, a) => { const h = new THREE.Color(c).getHex(); return `rgba(${h >> 16}, ${(h >> 8) & 255}, ${h & 255}, ${a})`; };
/** 一片扇形：叶心浅、往外深，焦边，中间一道主脉分两叉。 */
const paintSector = (PAL, c, r) => (P) => { const F = LOTUS_POND.fold; const dry = mix(c, PAL.ochre, F.dry); P.gradient(tone(c, F.tone[0]), tone(dry, F.tone[1]), 90); P.felt(0.2);
  P.draw((g) => { const rg = g.createRadialGradient(0, 0, r * F.rust[0], 0, 0, r * F.rust[1]), rs = mix(PAL.ochre, PAL.ink, 0.42); rg.addColorStop(0, rgbaOf(rs, 0)); rg.addColorStop(1, rgbaOf(rs, F.rust[2])); g.fillStyle = rg; g.fillRect(-r, 0, 2 * r, r * 1.1);   /* 往边上枯成褐色 */ g.lineCap = 'round'; g.strokeStyle = tone(mix(c, PAL.ink, 0.45), 0.95); g.lineWidth = r * F.burn; g.beginPath(); g.moveTo(-r, r * 1.05); g.lineTo(r, r * 1.05); g.stroke();   /* 焦边：版子最外一条 */
    g.strokeStyle = tone(mix(c, PAL.cream, 0.5), 1); g.lineWidth = r * F.vein; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, r * 0.6); g.lineTo(r * 0.13, r * 0.92); g.moveTo(0, r * 0.6); g.lineTo(-r * 0.13, r * 0.92); g.moveTo(0, r * 0.38); g.lineTo(r * 0.12, r * 0.66); g.moveTo(0, r * 0.3); g.lineTo(-r * 0.1, r * 0.56); g.stroke();
    g.fillStyle = tone(mix(c, PAL.cream, 0.35), 1); g.beginPath(); g.arc(0, 0, r * F.hub, 0, 6.3); g.fill(); }); };
/** 荷塘：一张贴水印刷（成团的残荷浮叶 + 贴水短影 + 纸条涟漪）+ 立起的残荷（细茎，近半折茎；叶片对折上翘或收拢下垂，有几片垂到水面）+ 莲蓬（顶面朝镜头、印莲子孔，有歪头的）。 */
/** 荷塘里立着的荷叶、莲蓬（荷塘 lotusPond 与岸上荷池 koiPond lotus 共用；4b G-12 抽出）。at(i)：第 i 株的 [x, z] */
function lotusUprights(PAL, base, K, S, rnd, at) {
  const Up = new THREE.Group(), stalkC = tone(mix(PAL.ochre, PAL.ink, 0.62), 0.8), stalk = `${K}stalk`, lim = S.w / 2 - 2, tones = leafTones(PAL);
  for (let i = 0; i < S.stand; i++) { const [x, z] = at(i), W = S.posts[i % S.posts.length], r = S.leaf[W[2]], f = W[3], h = S.stalk[0] + W[4] * (S.stalk[1] - S.stalk[0]), col = standTones(PAL)[W[6]], key = `${K}leaf${W[6]}${W[2]}${f}`;
    const T = new THREE.Group(); T.position.set(Math.max(-lim, Math.min(lim, x)), 0, z); T.rotation.y = (S.face || 0) + (rnd() * 2 - 1) * S.turn; stalkCards(T, base, stalk, stalkC, h, S.stalkR);
    const lf = standLeaf(PAL, base, key, col, r, S.forms[f]); lf.position.y = h; lf.rotation.x = S.tip[0] + rnd() * S.tip[1]; lf.rotation.z = W[5]; lf.rotation.y = i * 1.3; T.add(lf);   /* 叶面往镜头这边倾一点：看得到放射的褶和叶心 */
    Up.add(T); }
  const podC = tone(mix(PAL.ochre, PAL.ink, 0.5), 0.9);
  for (let i = 0; i < S.pods; i++) { const [x, z] = at(i, S.podOut), h = 1.2 + rnd() * 1.6, P0 = new THREE.Group(); P0.position.set(Math.max(-lim, Math.min(lim, x)), 0, z); P0.rotation.z = (rnd() - 0.5) * 0.4;
    stalkCards(P0, base, stalk, stalkC, h, S.stalkR); const Hd = new THREE.Group(), Hq = new THREE.Group(), tip = i % 2 === 0; Hq.position.y = h - 0.02; Hq.rotation.y = -P0.rotation.y; Hq.add(Hd); Hd.rotation.x = -0.5; Hd.rotation.z = tip ? (i % 4 ? 0.95 : -0.95) : 0.15;   /* 顶面往后仰（背着镜头）：镜头里看到的是锥体侧面，不是一块带孔圆饼 */   // 莲蓬：倒圆锥体（一圈梯形片 + 顶面），顶面略斜朝镜头；隔一个歪头 ≥ 45°
    Hd.add(ringFacets(8, 0.07, 0, 0.33, 0.62, (pts) => cut(`${K}pod`, pts, { ...base, contact: false, keyline: false, back: 'kraft', paint: (P) => { P.gradient(tone(podC, 0.72), tone(podC, 1.1), 90); P.draw((g2) => { g2.strokeStyle = tone(podC, 0.6); g2.lineWidth = 0.03; g2.beginPath(); g2.moveTo(0, P.box.y0); g2.lineTo(0, P.box.y1); g2.stroke(); }); } })));
    Hd.add(flatCard(`${K}podtop`, flatPoly(8, 0.33), { ...base, back: 'mirror', paint: (P) => { P.fill(tone(podC, 1.3)); P.layer((g2) => { for (let j = 0; j < 7; j++) { const a = (j * 2 * Math.PI) / 6, d = j === 6 ? 0 : 0.2; g2.moveTo(Math.cos(a) * d + 0.05, Math.sin(a) * d); g2.arc(Math.cos(a) * d, Math.sin(a) * d, 0.05, 0, 6.3); } g2.fill(); }, tone(podC, 0.5), { lip: 0.3, shadow: 0.4, depth: 0.3 }); } }, 0.625));
    P0.add(Hq); Up.add(P0); }
  return Up;
}
export function lotusPond(PAL, paper, seed = 1, q = {}) {
  const S = LOTUS_POND, base = cardOpts(paper, seed, q), K = `lp:${base.pxPerUnit}:`, g = new THREE.Group(), R = faceCam(g), tones = leafTones(PAL), rnd = rng(300 + seed);
  waterPlane(g, R, `${PAL.water}:${seed}:${q.ppu || 0}`, S.w, S.d, q.ppu ? Math.max(S.ppuMin, Math.round((S.ppu * q.ppu) / PRINT.ppu)) : S.ppu, (c2) => { const r = rng(310 + seed);
    for (let i = 0; i < S.ripples; i++) { const [x, z] = spot(r, S, i, S.podOut), a0 = r() * 6.28; c2.globalAlpha = 0.9; c2.strokeStyle = tone(PAL.water, 1.16); c2.lineWidth = 0.13; c2.lineCap = 'round'; c2.beginPath(); c2.arc(x + S.w / 2, z + S.d / 2, 1.1 + r() * 0.8, a0, a0 + 1.5); c2.stroke(); }
    for (let i = 0; i < S.flat; i++) { const [x, z] = spot(r, S, i), cx = Math.min(S.w - 1, Math.max(1, x + S.w / 2)), cy = Math.min(S.d - 1, Math.max(1, z + S.d / 2));
      drawFlatLeaf(c2, PAL, cx, cy, S.flatR[0] + r() * S.flatR[1], 0.62 + r() * 0.3, r() * 6.28, r() < S.red ? tones[4] : tones[Math.floor(r() * 4)], r); } }, PONDS);   /* 赭红叶只占一成以内（U-05） */
  const PS = S.sets[Math.abs(Math.round(seed)) % S.sets.length], Up = lotusUprights(PAL, base, K, { ...S, posts: PS, face: q.face || 0, ...(q.near ? { stalk: [S.stalk[0] * 0.6, S.stalk[1] * 0.42] } : null) }, rnd, (i, out) => { const J = S.postJit, w = PS[i % PS.length], sg = 1, p = out ? S.podAt[i % S.podAt.length] : [sg * w[0] + (rnd() * 2 - 1) * J, w[1] + (rnd() * 2 - 1) * J];   /* 站位表 sets（两套，相邻两处塘不重样）：[x, z, 叶大小号, 叶形, 茎高 0–1, 侧倾, 颜色号]（出口第 40、41 轮） */ return q.near ? [p[0], q.near * Math.max(S.nearZ, Math.abs(p[1]))] : p; });   /* near：桥在它和镜头对面，立叶压低、离桥远，不盖住桥面（E283） */
  R.add(fuse(Up)); telescope(g, [{ G: Up, h: 0, full: S.stalk[1] + 1.4 }]); withWater(g);
  return still(g, { len: S.w, width: S.d });
}

// ---- 花港观鱼：红鱼池（出口修补 12-18：花港观鱼原来只有一个素色盒子，画面里没有"鱼"）-------------------------------
// 贴水印刷：一圈湖石岸、深一档的池水、从上往下看的锦鲤成群绕圈游（朱红、柿橙、藤黄、白底红斑、少数墨色）+ 远侧一道矮石栏（望柱 + 剪穿栏板）
export const KOI_POND = { w: 12, d: 8, ppu: 22, ppuMin: 13, rim: 0.55, school: [[7, 0.84, 0.15], [3, 0.36, 0.9]], fishL: [1.4, 1.75], rings: [[-2.8, 0.15, 1.75], [2.65, -0.25, 2.0], [0.15, 1.2, 1.3], [-0.25, -1.35, 1.2]], ripples: 8,
  rail: { h: 1.3, panel: 0.9, post: 0.22, bays: 6, inset: 1.2, hole: [0.3, 0.3] }, rock: { h: 2.1, x: -1.6, z: -0.8, turn: 0.35, wide: 1.9, low: 0.85, shape: 2 },
  lotus: { w: 22, d: 14, flat: 26, leaf: [0.8, 1.35], stand: 7, pods: 6, stalk: [0.8, 2.2], zig: { scale: 0.36, z: 0.5 } } };   /* 4c C-07：池放大到 22×14、平叶 26、立叶 7；池上架一段缩小的三折曲桥（同湖里曲桥的件），去掉后墙 */   /* lotus：岸上荷池变体（4b G-12）——池宽、池深、平叶数、平叶半径、立叶、莲蓬、茎高（4b 第 3 轮：池放大、叶放大、立叶少两株不挡平叶） */
function koiPath(c2, L, w) {   // 一条鱼（头朝 +x）：圆头、往尾收窄的身子、分叉的尾、两片胸鳍
  c2.beginPath(); c2.moveTo(L * 0.5, 0); c2.bezierCurveTo(L * 0.42, w, L * 0.05, w * 1.05, -L * 0.3, w * 0.28); c2.lineTo(-L * 0.62, w * 0.95); c2.lineTo(-L * 0.5, 0); c2.lineTo(-L * 0.62, -w * 0.95); c2.lineTo(-L * 0.3, -w * 0.28);
  c2.bezierCurveTo(L * 0.05, -w * 1.05, L * 0.42, -w, L * 0.5, 0); c2.closePath();
  for (const sg of [1, -1]) { c2.moveTo(L * 0.16, sg * w * 0.7); c2.lineTo(L * 0.02, sg * w * 1.9); c2.lineTo(-L * 0.08, sg * w * 0.85); c2.closePath(); }
}
export function koiPond(PAL, paper, seed = 1, q = {}) {
  const S = q.lotus ? { ...KOI_POND, w: KOI_POND.lotus.w, d: KOI_POND.lotus.d } : KOI_POND, base = cardOpts(paper, seed, q), K = `koi${q.lotus ? 'L' : ''}:${base.pxPerUnit}:`, g = new THREE.Group(), R = faceCam(g), hw = S.w / 2, hd = S.d / 2;
  const edge = (a, k = 1) => { const m = 1 + 0.07 * Math.sin(a * 3 + seed) + 0.05 * Math.sin(a * 5 + 1.7 * seed); return [hw + Math.cos(a) * (hw - 0.5) * m * k, hd + Math.sin(a) * (hd - 0.5) * m * k]; };
  waterPlane(g, R, `koi:${PAL.water}:${seed}:${q.ppu || 0}${q.lotus ? ':lotus' : ''}`, S.w, S.d, q.ppu ? Math.max(S.ppuMin, Math.round((S.ppu * q.ppu) / PRINT.ppu)) : S.ppu, (c2) => { const r = rng(520 + seed), wat = mix(PAL.water, PAL.waterDeep, q.lotus ? q.deep ?? 0.62 : 0.62);   /* 荷池水色浅一档，和湖同一家（第 48 轮：孤立的深蓝小池） */
    const blob = (k) => { c2.beginPath(); for (let i = 0; i <= 48; i++) { const [x, y] = edge((i * 2 * Math.PI) / 48, k); if (i) c2.lineTo(x, y); else c2.moveTo(x, y); } c2.closePath(); };
    const tornBlob = (k, j) => { c2.beginPath(); for (let i = 0; i < 120; i++) { const [x, y] = edge((i * 2 * Math.PI) / 120, k * (1 + j * (Math.sin(i * 2.7 + seed) * 0.6 + (r() - 0.5) * 1.2))); if (i) c2.lineTo(x, y); else c2.moveTo(x, y); } c2.closePath(); };   /* 撕边：高频小齿 */
    c2.fillStyle = tone(stoneWarm(PAL), 0.7); blob(1); c2.fill(); c2.fillStyle = tone(stoneWarm(PAL), 1.06); blob(0.97); c2.fill();   /* 石岸：外沿一道暗边 + 亮面 */
    { let a = r() * 0.3; for (let i = 0; a < 2 * Math.PI - 0.12; i++) { const [x0, y0] = edge(a, 1), [x1, y1] = edge(a, 1 - (S.rim * 1.25) / hd), deep = i % 3 === 0;   /* 4c C-06：石块大小不一（间隔随机 0.16–0.5 弧度）、每三道一道深缝 */
      c2.strokeStyle = deep ? mix(PAL.ink, stoneWarm(PAL), 0.25) : tone(stoneWarm(PAL), 0.55); c2.lineWidth = deep ? 0.12 : 0.07; c2.beginPath(); c2.moveTo(x0, y0); c2.lineTo(x1, y1); c2.stroke(); a += r() < 0.45 ? 0.42 + r() * 0.1 : 0.17 + r() * 0.05; } }   /* 第 2 轮：大小两档（≥ 1.6 倍）、深缝用墨 */
    const kIn = 1 - S.rim / hd; c2.fillStyle = tone(wat, 0.8); blob(kIn); c2.fill(); c2.fillStyle = wat; tornBlob(kIn - 0.035, 0.02); c2.fill(); c2.fillStyle = tone(wat, 1.12); tornBlob(kIn - 0.3, 0.04); c2.fill(); c2.fillStyle = tone(wat, 1.24); tornBlob(kIn - 0.55, 0.05); c2.fill();   /* 4c C-06：内两档撕边、再加一档最浅 */   /* 池水三档：岸脚暗水线、深水、中间浅 */
    c2.lineCap = 'round'; for (let i = 0; i < S.ripples; i++) { const [cx, cz, rad] = S.rings[i % S.rings.length], a0 = r() * 6.28, rr = rad * (0.55 + 0.5 * r()); c2.strokeStyle = tone(wat, 1.3); c2.globalAlpha = 0.8; c2.lineWidth = 0.1; c2.beginPath(); c2.arc(hw + cx, hd + cz, rr, a0, a0 + 0.9 + r()); c2.stroke(); }
    c2.globalAlpha = 1; const cols = [PAL.cinnabar, PAL.persimmon, PAL.cinnabar, PAL.cream, PAL.gamboge, PAL.cinnabar, PAL.cream, mix(PAL.ink, PAL.waterDeep, 0.25)];
    if (q.lotus) { const tones = leafTones(PAL), LP = KOI_POND.lotus;   /* 岸上荷池（4b G-12，曲院风荷）：池里不放鱼，铺平叶 */
      for (let i = 0; i < LP.flat; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 0.78, x = hw + Math.cos(a) * (hw - S.rim - 0.6) * d, y = hd + Math.sin(a) * (hd - S.rim - 0.6) * d;
        drawFlatLeaf(c2, PAL, x, y, LP.leaf[0] + r() * (LP.leaf[1] - LP.leaf[0]), 0.62 + r() * 0.3, r() * 6.28, r() < LOTUS_POND.red ? tones[4] : tones[Math.floor(r() * 4)], r); } }
    else for (const [i, n, ring, a0] of S.school.flatMap(([n, ring, a0]) => Array.from({ length: n }, (_, i) => [i, n, ring, a0]))) { const a = a0 + ((i + (r() - 0.5) * 0.3) / n) * 6.283, ex = (hw - S.rim - 1) * ring, ey = (hd - S.rim - 0.8) * ring, x = hw + Math.cos(a) * ex, y = hd + Math.sin(a) * ey,   /* 出口第 59 轮（两位评审：13 条随机朝向，叠成一堆）：10 条分里外两圈，朝同一个方向绕着游，互不压。school：[几条, 圈多大, 起头角] */ L = S.fishL[0] + r() * (S.fishL[1] - S.fishL[0]), w = L * 0.17, col = cols[Math.floor(r() * cols.length)], rot = Math.atan2(Math.cos(a) * ey, -Math.sin(a) * ex) + (r() - 0.5) * 0.3;
      c2.save(); c2.translate(x + 0.1, y + 0.16); c2.rotate(rot); c2.globalAlpha = 0.5; c2.fillStyle = mix(PAL.waterDeep, PAL.ink, 0.45); koiPath(c2, L, w); c2.fill(); c2.restore();   /* 池底的影子：鱼浮在水里 */
      c2.save(); c2.translate(x, y); c2.rotate(rot); c2.globalAlpha = 1; c2.fillStyle = tone(mix(col, PAL.ink, 0.35), 0.95); koiPath(c2, L, w); c2.fill(); c2.scale(0.86, 0.8); c2.fillStyle = col; koiPath(c2, L, w); c2.fill();   /* 暗描边 + 身色 */
      if (col === PAL.cream) { c2.fillStyle = PAL.cinnabar; for (let j = 0; j < 2; j++) { c2.beginPath(); c2.ellipse(L * (0.24 - 0.36 * j) + (r() - 0.5) * 0.1, (r() - 0.5) * w * 0.5, L * (0.1 + 0.06 * r()), w * 0.62, r(), 0, 6.3); c2.fill(); } }   /* 白底红斑 */
      else { c2.strokeStyle = tone(col, 1.32); c2.lineWidth = w * 0.3; c2.beginPath(); c2.moveTo(L * 0.3, 0); c2.lineTo(-L * 0.22, 0); c2.stroke(); }   /* 背脊一道亮线 */
      c2.restore(); } }, PONDS);
  const Up = new THREE.Group(), T = S.rail, x0 = -hw + T.inset + 1.2, x1 = hw - T.inset - 1.2, bay = (x1 - x0) / T.bays, pts = [[x0 - T.post, 0]], holes = [];
  for (let i = 0; i <= T.bays; i++) { const x = x0 + i * bay; pts.push([x - T.post, T.panel], [x - T.post, T.h - 0.12], [x - T.post * 0.5, T.h], [x + T.post * 0.5, T.h], [x + T.post, T.h - 0.12], [x + T.post, T.panel]);
    if (i < T.bays) { const cx = x + bay / 2, [hx, hy] = T.hole, cy = T.panel * 0.52; holes.push([[cx - bay / 2 + T.post + hx, cy - hy], [cx + bay / 2 - T.post - hx, cy - hy], [cx + bay / 2 - T.post - hx, cy + hy], [cx - bay / 2 + T.post + hx, cy + hy]]); } }
  pts.push([x1 + T.post, 0]);
  const rail = cut(`${K}rail${seed}`, pts.slice().reverse(), { ...base, holes, back: 'kraft', paint: (P) => { const c = stoneWarm(PAL); P.gradient(tone(c, 1.1), tone(c, 0.9), 90); P.felt(0.15); P.draw((g2) => { g2.strokeStyle = tone(c, 0.66); g2.lineWidth = 0.05; g2.beginPath(); g2.moveTo(x0 - T.post, T.panel - 0.1); g2.lineTo(x1 + T.post, T.panel - 0.1); g2.moveTo(x0 - T.post, 0.14); g2.lineTo(x1 + T.post, 0.14); g2.stroke(); }); } });
  rail.position.z = -hd + T.inset;   /* 4c C-06 / C-07：锦鲤池、荷池都去掉垛口墙（rail 只留作参照，不入画） */
  if (q.lotus) { const Z = KOI_POND.lotus.zig, zb = zigRun(PAL, paper, 7, q); zb.scale.setScalar(Z.scale); zb.rotation.y = Math.PI / 2; zb.position.set(0, 0.02, Z.z); R.add(zb); }
  if (!q.lotus) { const rr = rng(560 + seed), G = taihuGeom(rr, KOI_POND.rock.h, { flip: 1, shape: KOI_POND.rock.shape }), rock = cut(`${K}rock`, G.pts, { ...base, paint: paintTaihuT(PAL, G, 0), back: 'mirror', folds: ['bottom'] }); rock.position.set(KOI_POND.rock.x, 0, KOI_POND.rock.z); rock.rotation.y = KOI_POND.rock.turn; rock.scale.set(KOI_POND.rock.wide, KOI_POND.rock.low, 1); Up.add(rock);   /* 第 59 轮：又高又尖像鱼鳍，压低放宽 */ }   /* 池中立一块太湖石（池中 ≥ 1 组立件） */
  if (q.lotus) { const LP = KOI_POND.lotus, LS = { ...LOTUS_POND, posts: LOTUS_POND.sets.flat(), w: S.w, stand: LP.stand, pods: LP.pods, stalk: LP.stalk }, rl = rng(540 + seed);   /* 立着的荷叶、莲蓬（与湖里荷塘同一套） */
    Up.add(lotusUprights(PAL, base, `koiL:${base.pxPerUnit}:`, LS, rl, () => { const a = rl() * 6.28, d = Math.sqrt(rl()) * 0.62; return [Math.cos(a) * (hw - S.rim) * d, Math.sin(a) * (hd - S.rim) * d]; })); }
  R.add(fuse(Up)); telescope(g, [{ G: Up, h: 0, full: Math.max(T.h + 0.3, q.lotus ? KOI_POND.lotus.stalk[1] + 1.4 : 0) }]); withWater(g);
  return still(g, { len: S.w, width: S.d });
}

// ---- 柳浪闻莺：柳廊 -----------------------------------------------------------------------------------------
/** 一株垂柳：和湖里的垂柳同一套造型语言（trees.js：错落鼓包的云团冠 + 一根根长短不一的垂穗 + 斜弯主干 + 拱形主枝），放大到廊后的尺寸；结构和湖里的垂柳一样是 90° 十字，第二片用同一张整片（第 9 轮的 ±60° 小片读成玉米棒，第 10 轮三张整片互成 52° 读成伞骨，第 11 轮只有冠的 0.7 宽第二片侧看成刀片 + 暗盘）。第 6–8 轮试过三层垂帘、折面圆顶，分别读成棕榈、灯罩。 */
function willowTree(PAL, base, K, Wl, i) {   /* 和湖里的垂柳同一套造型、同一种插法：两片完整的冠十字插接，整棵转开一个角，两片都看得见；出口第 5 轮（两位评审：柳浪的柳像拱门、冠中空）两株改用 v1 老柳帘、v3 风吹偏的歪柳（WILLOW.form，冠宽按 v0 归一） */
  const T = new THREE.Group(), [sc, sd, v] = Wl.trees[i], h = Wl.h * sc, G = willowGeom(sd, h, v), G2 = willowGeom(sd, h * WILLOW.k2, v, { second: true }), pts = willowOutline(G, `corridorWillow${v}`);
  const o = { ...base, pxPerUnit: Math.max(base.pxPerUnit, Wl.ppu), back: 'mirror', edgeWidth: 0, edgeColor: willowInk(PAL) };   /* ppu：E402（甲：叶子印纹糊成一片片）——廊子按最低一档印，柳叶太细，单独印密一些 */
  T.add(cut(`${K}willow${v}`, pts, { ...o, holes: willowHoles(G, pts), folds: ['bottom'], paint: paintWillow(PAL, G) }));
  const c2 = cut(`${K}willow${v}b`, willowOutline(G2, `corridorWillow${v}b`), { ...o, contact: false, paint: paintWillow(PAL, G2) }); c2.rotation.y = (-WILLOW.cross.angle * Math.PI) / 180; T.add(c2);   /* 两片夹角和湖里的垂柳一样，第二片朝主光一侧 */   /* turn：E402（第 57 轮两位评审：廊边的柳像拉花的布片、露黑缝）——廊后来改成顺着路摆，树还按横着摆时的 8° 转，侧对镜头 28–71°；转到两片都朝镜头。只改朝向，造型和印刷不动 */
  T.rotation.y = (Wl.turn * Math.PI) / 180; T.traverse((o) => { if (o.isMesh) { const ms = [].concat(o.material); if (ms[1]) ms[1].color.set(WILLOW.side); thinLeaf(ms); } });
  return T;
}
/** 柳廊：石台 + 两排朱柱 + 前后挂落（每间一道弧）+ 靠背栏 + 缓坡瓦顶（檐下看得见）+ 每根前柱前一盏红灯笼（檐口线以下）；廊后两株垂柳。 */
export function willowCorridor(PAL, paper, seed = 1, q = {}) {
  const S = CORRIDOR, base = cardOpts(paper, seed, q), K = `wc:${base.pxPerUnit}:`, g = new THREE.Group(), R = faceCam(g), stages = [], { hl, hd } = S, C = S.col;
  const B = new THREE.Group(); stoneBase(B, PAL, base, K, { hw: hl + 0.4, hd: hd + 0.4, h: S.plinth, steps: 0 }); R.add(fuse(B)); stages.push({ G: B, h: S.plinth, full: S.plinth });
  const U = new THREE.Group(), xs = Array.from({ length: C.n }, (_, i) => -hl + (2 * hl * i) / (C.n - 1)), bw = (2 * hl) / (C.n - 1);
  for (const x of xs) for (const z of [hd, -hd]) U.add(column(PAL, C.rad, C.h, x, z));
  { const bh = S.beam, low = []; for (let b = 0; b < C.n - 1; b++) for (let i = 0; i <= 8; i++) { const u = i / 8; low.push([-hl + (b + u) * bw, 0.06 + (bh * 0.42) * Math.sin(u * Math.PI) ** 0.7]); }   // 挂落：每间一道弧
    const pts = [...low, [hl, bh], [-hl, bh]];
    for (const sg of [1, -1]) { const c = cut(`${K}beam`, pts, { ...base, back: 'mirror', contact: false, paint: (P) => { const { box } = P; P.fill(tone(PAL.cinnabar, 1.05));   /* 挂落比柱亮一档（U-06） */
      P.layer((g2) => { g2.fillRect(box.x0 - 1, box.y0 + bh * 0.58, box.w + 2, bh * 0.3); }, mix(PAL.jade, PAL.water, 0.25), { lip: 0.7, shadow: 0.7, depth: 0.5 });
      P.layer((g2) => { const k2 = Math.round(box.w / 0.9); for (let i = 0; i < k2; i++) g2.fillRect(box.x0 + (box.w * (i + 0.2)) / k2, box.y0 + bh * 0.64, (box.w * 0.6) / k2, bh * 0.18); }, PAL.gamboge, { lip: 0.5, shadow: 0.5, depth: 0.3 });
      P.layer((g2) => { g2.fillRect(box.x0 - 1, box.y1 - bh * 0.1, box.w + 2, 1); }, tpWood(PAL), { lip: 0.6, shadow: 0.6, depth: 0.4 }); } });
      c.position.set(0, C.h - bh, sg * hd); if (sg < 0) c.rotation.y = Math.PI; U.add(c); } }
  U.add(facet(Math.PI, hl - C.rad, hd, 0, hl - C.rad, hd, S.seat, (pts) => cut(`${K}seat`, pts, { ...base, back: 'mirror', folds: ['bottom'], paint: (P) => { const { box } = P; P.fill(tone(tpWood(PAL), 0.8));   // 靠背栏（背面一侧）
    P.layer((g2) => { g2.fillRect(box.x0 - 1, box.y1 - 0.16, box.w + 2, 1); g2.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, 0.14 + 1); }, PAL.pillar, { lip: 0.7, shadow: 0.7, depth: 0.5 });
    P.layer((g2) => { const m = Math.round(box.w / 0.3); for (let i = 0; i < m; i++) g2.fillRect(box.x0 + (box.w * (i + 0.3)) / m, box.y0 + 0.14, (box.w * 0.4) / m, box.h - 0.3); }, tone(PAL.pillar, 1.15), { lip: 0.5, shadow: 0.6, depth: 0.4 }); } })));
  const hung = [], Rf = S.roof, yE = C.h + 0.02, yR = C.h + Rf.rise;
  for (const rot of [0, Math.PI]) U.add(facet(rot, hl + Rf.over, hd + Rf.eave, yE, hl + Rf.over, 0, yR, (pts) => cut(`${K}slope`, pts, { ...base, paint: rowTile(PAL, 0.4, 3, 0, 2, true), back: paintUnder(PAL), contact: false })));
  for (const rot of [Math.PI / 2, -Math.PI / 2]) U.add(facet(rot, hd + Rf.eave * 0.6, hl + Rf.over - 0.15, yE + 0.1, 0, hl + Rf.over - 0.15, yR - 0.05, (pts) => cut(`${K}gable`, pts, { ...base, paint: paintGable(PAL), back: 'kraft', contact: false })));
  for (const sg of [1, -1]) { const rc = cut(`${K}ridge`, [[-hl - Rf.over, 0], [hl + Rf.over, 0], [hl + Rf.over + 0.3, 0.5], [hl + Rf.over - 0.2, 0.34], [-hl - Rf.over + 0.2, 0.34], [-hl - Rf.over - 0.3, 0.5]], { ...base, paint: (P) => { P.fill(tone(tpTile(PAL), 1.3)); }, back: 'mirror', contact: false }); rc.position.set(0, yR - 0.12, sg * 0.1); U.add(rc); }
  { const L = S.lantern, top = C.h - S.beam - 0.12; for (const x of xs) { const ln = lantern(PAL, base, K, L.w, L.h, yE - top); const hk = new THREE.Group(); hk.position.set(x, yE, hd + L.out); ln.position.set(0, top - L.h - yE, 0); hk.add(ln); hk.userData.dance = (t) => { const g = 0.7 + 0.3 * Math.sin(t * 0.9 - x * 0.35); hk.rotation.z = L.swing * g * Math.sin(t * 2.3 - x * 0.6); hk.rotation.x = L.swing * 0.5 * Math.sin(t * 1.9 - x * 0.6 + 1); }; hung.push(hk); } }   // 灯笼：每根前柱前一盏，挂在檐口线以下（U-07）；绕挂点随风摆，沿风向依次晚一拍（E317）
  { const F = fuse(U); for (const q of hung) F.add(q); R.add(F); } stages.push({ G: U, h: yR + 0.4, full: yR + 0.8 });
  const Wg = new THREE.Group(), Wl = S.willow;   // 两株垂柳：廊后两端
  for (const sx of [-1, 1]) { const T = willowTree(PAL, base, K, Wl, sx < 0 ? 0 : 1); T.position.set(sx * (hl + Wl.out), 0, -hd - Wl.dz); Wg.add(T); }
  { const T = willowTree(PAL, base, K, Wl, 2); T.position.set(Wl.mid[0], 0, -hd - Wl.mid[1]); Wg.add(T); } Wg.userData.hang = true;   /* 第三株在廊后，冠从屋脊上探出来（12-22 评审乙：柳浪闻莺的清晰带里至少 2–3 株柳） */   /* 两株立在廊的两头外侧、略靠后：整棵（干、下摆）都看得见，冠搭在廊头的檐上 */
  R.add(fuse(Wg)); stages.unshift({ G: Wg, h: 0, full: Wl.h + 0.4 });   /* 落地的组排最前（telescope 一节叠一节） */
  telescope(g, stages); return still(g, { len: 2 * (hl + Wl.out + Wl.r), width: 2 * hd + 2 * Wl.dz });
}

// ---- 钱王祠 -------------------------------------------------------------------------------------------------
/** 立体石牌坊（四柱三间）：方柱盒 + 柱脚石 + 额枋盒 + 明间字板（前后各印一遍，不出镜像字）+ 三个小瓦顶。青石三档明暗（U-15）。 */
function paifang3d(PAL, base, K, Gt) {
  const G = new THREE.Group(), p = Gt.post / 2, xo = Gt.mid + 2 * Gt.side, [hi, ho] = Gt.h, bm = Gt.beam, o = { ...base, keyline: false, contact: false };
  const face = (key, k) => (pts, i, s) => cut(`${K}pf${key}${s ? 's' : 'f'}`, pts, { ...o, paint: (P) => { const c = tone(pfStone(PAL), s ? k * 0.76 : k); P.gradient(tone(c, 0.94), tone(c, 1.05), 90); P.felt(0.15); }, back: 'kraft' });
  const top = (key, k) => (pts) => cut(`${K}pf${key}t`, pts, { ...o, paint: (P) => { P.fill(tone(pfStone(PAL), k * 1.14)); }, back: 'kraft' });
  for (const [x, h] of [[-xo, ho], [-Gt.mid, hi], [Gt.mid, hi], [xo, ho]]) { boxAt(G, x, 0, p, p, 0, h, face('post', 0.95), top('post', 0.95)); boxAt(G, x, 0, p + 0.14, p + 0.34, 0, 0.9, face('foot', 0.8), top('foot', 0.8)); boxAt(G, x, 0, p + 0.08, p + 0.08, h - 0.28, h + 0.02, face('cap', 1.12), top('cap', 1.12)); }   /* 夹杆石 + 柱头 */
  boxAt(G, 0, 0, Gt.mid, p * 0.8, hi - 0.9, hi - 0.9 + bm, face('beam', 1.06), top('beam', 1.06)); boxAt(G, 0, 0, Gt.mid, p * 0.8, hi - 2.55, hi - 2.55 + bm, face('beam', 1.06), top('beam', 1.06));
  for (const sx of [1, -1]) { boxAt(G, sx * (Gt.mid + Gt.side), 0, Gt.side, p * 0.8, ho - 0.9, ho - 0.9 + bm, face('beam', 1.06), top('beam', 1.06)); boxAt(G, sx * (Gt.mid + Gt.side), 0, Gt.side, p * 0.8, ho - 2.0, ho - 2.0 + bm * 0.8, face('beam', 1.06), top('beam', 1.06)); }
  { const y0 = hi - 2.55 + bm, y1 = hi - 0.9, w = Gt.mid - p, pts = [[-w, y0], [w, y0], [w, y1], [-w, y1]], n = Gt.text.length;   // 明间字板
    for (const sg of [1, -1]) { const c = cut(`${K}pfsign`, pts, { ...o, back: 'kraft', paint: (P) => { P.fill(tone(stoneWarm(PAL), 1.12)); P.layer((g2) => { g2.fillRect(-w + 0.12, y0 + 0.1, 2 * w - 0.24, y1 - y0 - 0.2); }, tone(stoneWarm(PAL), 0.86), { lip: 0.7, shadow: 0.8, depth: 0.5 });
      P.draw((g2) => { g2.save(); g2.translate(0, (y0 + y1) / 2); g2.scale(1, -1); g2.fillStyle = mix(PAL.ink, PAL.cinnabar, 0.35); g2.font = `700 ${Math.min(0.8, (2 * w - 0.5) / n)}px "Songti SC", "STSong", "PingFang SC", serif`; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(Gt.text, 0, 0.02); g2.restore(); }); } });
      c.position.z = sg * (p * 0.8 - 0.06); if (sg < 0) c.rotation.y = Math.PI; G.add(c); } }
  const cap = (x, hw, y) => { const C2 = new THREE.Group(); C2.position.x = x;   // 小瓦顶：两坡 + 一条脊
    for (const rot of [0, Math.PI]) C2.add(facet(rot, hw, 0.8, y - 0.12, hw, 0, y + 0.55, (pts) => cut(`${K}pfroof`, pts, { ...base, paint: paintTile(PAL, 0, 2, false), back: paintUnder(PAL), contact: false })));
    for (const dz of [0.06, -0.06]) { const rc = cut(`${K}plainR`, [[-hw, 0], [hw, 0], [hw + 0.22, 0.4], [hw - 0.12, 0.26], [-hw + 0.12, 0.26], [-hw - 0.22, 0.4]], { ...base, paint: (P) => { P.fill(tone(tpTile(PAL), 1.22)); }, back: 'mirror', contact: false }); rc.position.set(0, y + 0.45, dz); C2.add(rc); } G.add(C2); };
  cap(0, Gt.mid + 0.8, hi); for (const sx of [1, -1]) cap(sx * (Gt.mid + Gt.side), Gt.side + 0.45, ho);
  return G;
}
/** 钱王祠：石台基 + 黄墙三间祠（单檐歇山、匾"钱王祠"、密格圆窗）；祠前立体石牌坊 + 两根双挑红灯笼的灯杆。 */
export function qianwangCi(PAL, paper, seed = 1, q = {}) {
  const S = QIANWANG, base = cardOpts(paper, seed, q), K = `qw:${base.pxPerUnit}:`, g = new THREE.Group(), R = faceCam(g), stages = [];
  const B = new THREE.Group(); stoneBase(B, PAL, base, K, S.base); R.add(fuse(B)); stages.push({ G: B, h: S.base.h, full: S.base.h });
  const Hl = new THREE.Group(), { hw, hd, h } = S.hall;
  Hl.add(rectRing(hw, hd, 0, hw, hd, h, (pts, k, s) => { const kind = s ? 'side' : k === 0 ? 'front' : 'back'; return cut(`${K}wall${kind}`, pts, { ...base, paint: paintTpWall(PAL, kind, s ? 1 : S.bays, kind === 'front' ? '钱王祠' : '', { wan: true }), back: 'kraft', folds: ['bottom'] }); }));
  const top = hipGable(Hl, PAL, base, K + 'r:', hw, hd, h, S.roof, S.ridge, S.horn);
  R.add(fuse(Hl)); stages.push({ G: Hl, h: top, full: top + 0.3 });
  const Fr = new THREE.Group(), Gt = S.gate;
  { const G2 = paifang3d(PAL, base, K, Gt); G2.position.set(0, 0, Gt.z); Fr.add(G2); }
  for (const sx of [1, -1]) { const L = S.lamp, P0 = new THREE.Group(); P0.position.set(sx * L.x, 0, L.z);   // 灯杆：深木杆 + 两头挑臂 + 两盏红灯笼（U-16）
    P0.add(latheMesh([[L.r * 1.9, 0], [L.r * 1.9, 0.25], [L.r, 0.32], [L.r, L.h], [L.r * 1.7, L.h + 0.06], [0.001, L.h + 0.32]], tpWood(PAL)));
    const arm = cut(`${K}arm`, [[-L.arm - 0.1, 0.1], [-L.arm, 0], [L.arm, 0], [L.arm + 0.1, 0.1], [L.arm + 0.16, 0.3], [L.arm - 0.1, 0.16], [-L.arm + 0.1, 0.16], [-L.arm - 0.16, 0.3]], { ...base, contact: false, back: 'mirror', paint: (P) => { P.fill(tpWood(PAL)); } }); arm.position.y = L.h - 0.5; P0.add(arm);
    for (const s2 of [1, -1]) { const ln = lantern(PAL, base, K, L.w, L.hh, 0.18); ln.rotation.y = 0.4; ln.position.set(s2 * L.arm * 0.86, L.h - 0.5 - 0.18 - L.hh, 0); P0.add(ln); } Fr.add(P0); }
  R.add(fuse(Fr)); stages.unshift({ G: Fr, h: 0, full: Gt.h[0] + 1.2 });
  telescope(g, stages); return still(g, { len: 2 * S.base.hw, width: 2 * S.base.hd + Gt.z });
}
export const qianwangHeight = () => { const S = QIANWANG; return S.base.h + S.hall.h + S.roof.hip + S.roof.gable - 0.3 + Math.max(S.ridge.owl, S.ridge.h + 0.1 + S.ridge.pearl * 2.1); };

// ---- 涌金门 -------------------------------------------------------------------------------------------------
const paintBrick = (PAL, S, sign, arch) => (P) => { const { box } = P, c = brick(PAL), [bh, bl] = S.brick, cx = (box.x0 + box.x1) / 2, rs = rng(59); P.fill(tone(c, 0.6));
  for (const k of [0, 1, 2]) P.layer((g) => { const r2 = rng(53); let j = 0; for (let y = box.y0; y < box.y1; y += bh, j++) for (let x = box.x0 - (j % 2) * bl * 0.5; x < box.x1; x += bl) if (Math.floor(r2() * 3) === k) g.fillRect(x + 0.03, y + 0.03, bl - 0.06, bh - 0.06); }, tone(c, [0.84, 1.0, 1.16][k]), { lip: 0.45, shadow: 0.5, depth: 0.3 });   // 青砖三档明暗（U-13）
  P.draw((g) => { for (let i = 0; i < 9; i++) { const x = box.x0 + rs() * box.w, w = 0.25 + rs() * 0.5, l = 1.5 + rs() * 4; g.globalAlpha = 0.16; g.fillStyle = tone(c, 0.45); g.fillRect(x, S.h - S.merlon[2] - 0.2 - l, w, l); }   // 水渍
    for (let i = 0; i < 12; i++) { const x = box.x0 + rs() * box.w; g.globalAlpha = 0.14; g.fillStyle = mix(PAL.moss, c, 0.6); g.beginPath(); g.ellipse(x, 0.55 + rs() * 0.9, 0.5 + rs() * 0.7, 0.22 + rs() * 0.3, 0, 0, 6.3); g.fill(); } g.globalAlpha = 1; });   // 苔痕
  P.layer((g) => { g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, 0.6 + 1); }, tone(stoneWarm(PAL), 0.6), { lip: 0.6, shadow: 0.6, depth: 0.4 });   // 墙脚条石：压暗一档
  P.layer((g) => { g.fillRect(box.x0 - 1, S.h - S.merlon[2] - 0.22, box.w + 2, 0.22); }, tone(c, 1.3), { lip: 0.7, shadow: 0.8, depth: 0.5 });   // 垛口下一道出沿
  if (!arch) return; const [aw, ah] = S.arch, ring = (g, e) => { g.beginPath(); g.moveTo(cx - aw / 2 - e, box.y0 - 1); g.lineTo(cx - aw / 2 - e, ah - aw / 2); g.arc(cx, ah - aw / 2, aw / 2 + e, Math.PI, 0, true); g.lineTo(cx + aw / 2 + e, box.y0 - 1); g.closePath(); g.fill(); };
  P.layer((g) => ring(g, 0.5), tone(stoneWarm(PAL), 0.92), { lip: 0.8, shadow: 0.9, depth: 0.6 });   // 石门券
  P.draw((g) => { g.strokeStyle = tone(stoneWarm(PAL), 0.6); g.lineWidth = 0.04; for (let i = 0; i <= 10; i++) { const a = (i * Math.PI) / 10; g.beginPath(); g.moveTo(cx + Math.cos(a) * aw / 2, ah - aw / 2 + Math.sin(a) * aw / 2); g.lineTo(cx + Math.cos(a) * (aw / 2 + 0.5), ah - aw / 2 + Math.sin(a) * (aw / 2 + 0.5)); g.stroke(); } });
  if (sign) { const pw = 1.2 * sign.length + 0.6, ph = 1.5, py = ah + 0.6;   // 石匾：深石底、藤黄字（不做白底红字的招牌）
    P.layer((g) => { g.fillRect(cx - pw / 2 - 0.14, py - 0.14, pw + 0.28, ph + 0.28); }, tone(stoneWarm(PAL), 0.95), { lip: 0.8, shadow: 0.9, depth: 0.6 });
    P.layer((g) => { g.fillRect(cx - pw / 2, py, pw, ph); }, tone(c, 0.5), { lip: 0.3, shadow: 0.7, depth: 0.4 });
    P.draw((g) => { g.save(); g.translate(cx, py + ph / 2); g.scale(1, -1); g.fillStyle = mix(PAL.gamboge, PAL.cream, 0.25); g.font = '700 1.05px "Songti SC", "STSong", "PingFang SC", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sign, 0, 0.03); g.restore(); }); } };
const crenel = (w, h, [mw, gap, mh]) => { const pts = [[-w, 0], [w, 0]], n = Math.max(2, Math.round((2 * w + gap) / (mw + gap))), step = (2 * w + gap) / n, m = step - gap; for (let i = n - 1; i >= 0; i--) { const x0 = -w + i * step; pts.push([x0 + m, h], [x0, h]); if (i) pts.push([x0, h - mh], [x0 - gap, h - mh]); } return pts; };
const paintGateTower = (PAL, kind, bays) => (P) => { const { box } = P; P.fill(tone(tpWood(PAL), 0.95));   // 城楼：朱柱 + 满间木格门（不用寺黄墙，U-14）
  if (kind !== 'side') { const bw = box.w / bays; for (let b = 0; b < bays; b++) { const x0 = box.x0 + b * bw + 0.3, x1 = box.x0 + (b + 1) * bw - 0.3, y0 = box.y0 + 0.8, y1 = box.y1 - 0.8, ls = [], m = Math.max(3, Math.round((x1 - x0) / 0.42));
      for (let i = 1; i < m; i++) ls.push([x0 + ((x1 - x0) * i) / m, y0, x0 + ((x1 - x0) * i) / m, y1]); for (const u of [0.3, 0.7]) ls.push([x0, y0 + (y1 - y0) * u, x1, y0 + (y1 - y0) * u]);
      P.layer((g) => { g.fillRect(x0, y0, x1 - x0, y1 - y0); }, tone(mix(lfPaper(PAL), tpWood(PAL), 0.72), 1.15), { lip: 0, shadow: 0.6, depth: 0.4 });   /* 白天是木色格心，暮色 / 夜里才亮 */
      P.glow((g) => { g.globalAlpha = GLOW.win * 0.45; g.fillRect(x0, y0, x1 - x0, y1 - y0); glowCut(g, ls); });
      P.draw((g) => { g.strokeStyle = lfLattice(PAL); g.lineWidth = 0.09; for (const [xa, ya, xb, yb] of ls) { g.beginPath(); g.moveTo(xa, ya); g.lineTo(xb, yb); g.stroke(); } }); }
    P.layer((g) => { for (let b = 0; b <= bays; b++) g.fillRect(box.x0 + b * bw - 0.17, box.y0 - 1, 0.34, box.h + 2); }, PAL.pillar, { lip: 0.8, shadow: 0.8, depth: 0.6 }); }
  P.layer((g) => { g.fillRect(box.x0 - 1, box.y1 - 0.62, box.w + 2, 0.36); }, mix(PAL.jade, PAL.evergreen, 0.35), { lip: 0.7, shadow: 0.7, depth: 0.5 });
  P.layer((g) => { g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, 0.62 + 1); }, tone(PAL.pillar, 0.8), { lip: 0.6, shadow: 0.6, depth: 0.4 }); };
/** 涌金门：一段高城墙（≥ 2.5 H，垛口是轮廓剪出来的）+ 前后剪穿的拱门洞（里面暗壁、暗顶，透出另一头的亮口）+ 石匾"涌金门" + 墙顶城楼（朱柱格门、平座栏杆、歇山顶）。 */
export function yongjinGate(PAL, paper, seed = 1, q = {}) {
  const S = YONGJIN, base = cardOpts(paper, seed, q), K = `yj:${base.pxPerUnit}:`, g = new THREE.Group(), R = faceCam(g), stages = [], { hw, hd, h } = S, [aw, ah] = S.arch, deckY = h - S.merlon[2];
  const W = new THREE.Group(), hole = [[-aw / 2, 0.02], [aw / 2, 0.02], [aw / 2, ah - aw / 2]]; for (let i = 1; i < 12; i++) { const a = (i / 12) * Math.PI; hole.push([Math.cos(a) * aw / 2, ah - aw / 2 + Math.sin(a) * aw / 2]); } hole.push([-aw / 2, ah - aw / 2]);
  for (let k = 0; k < 4; k++) { const s = k % 2, F = new THREE.Group(); F.rotation.y = (k * Math.PI) / 2;
    const c = cut(`${K}wall${s ? 's' : k}`, crenel(s ? hd : hw, h, S.merlon), { ...base, holes: s ? undefined : [hole], paint: paintBrick(PAL, S, k === 0 ? '涌金门' : '', !s), back: (P) => { P.fill(tone(brick(PAL), 0.8)); }, folds: ['bottom'] });
    c.position.z = s ? hw : hd; F.add(c); W.add(F); }
  W.add(flatCard(`${K}deck`, [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]], { ...base, paint: paintDeck(PAL, 0.8), back: 'kraft' }, deckY));
  { const sp = ah - aw / 2, dark = (P) => { P.fill(tone(mix(brick(PAL), PAL.ink, 0.6), 0.75)); };   // 门洞里：两片暗壁 + 暗顶
    for (const sx of [1, -1]) { const c = cut(`${K}tun`, [[-hd, 0], [hd, 0], [hd, sp + 0.3], [-hd, sp + 0.3]], { ...base, contact: false, back: 'mirror', paint: dark }); c.rotation.y = Math.PI / 2; c.position.x = sx * (aw / 2 + 0.02); W.add(c); }
    { const fl = flatCard(`${K}tunf`, [[-aw / 2, -hd], [aw / 2, -hd], [aw / 2, hd], [-aw / 2, hd]], { ...base, back: 'mirror', keyline: false, paint: (P) => { P.fill(tone(mix(brick(PAL), PAL.ink, 0.6), 0.6)); } }, 0.03); fl.userData.flat = true; W.add(fl); }   /* 门洞地面：深色衬底，只铺墙厚这一段（伸出墙外侧看是一块黑垫，第 3 轮附记） */
    W.add(flatCard(`${K}tunc`, [[-aw / 2 - 0.3, -hd], [aw / 2 + 0.3, -hd], [aw / 2 + 0.3, hd], [-aw / 2 - 0.3, hd]], { ...base, back: 'mirror', paint: dark }, ah + 0.05, true)); }
  R.add(fuse(W)); stages.push({ G: W, h: deckY, full: h });
  const T = new THREE.Group(), t = S.tower;
  T.add(rectRing(t.hw, t.hd, 0, t.hw, t.hd, t.h, (pts, k, s) => { const kind = s ? 'side' : k === 0 ? 'front' : 'back'; return cut(`${K}tw${kind}`, pts, { ...base, paint: paintGateTower(PAL, kind, 3), back: 'kraft', folds: ['bottom'] }); }));
  T.add(rectRing(t.hw + t.deck, t.hd + t.deck, 0, t.hw + t.deck, t.hd + t.deck, t.rail, (pts) => cut(`${K}rail`, pts, { ...base, back: 'mirror', folds: ['bottom'], paint: (P) => { const { box } = P; P.fill(tone(tpWood(PAL), 0.6));   // 平座栏杆
    P.layer((g2) => { const m = Math.round(box.w / 0.34); for (let i = 0; i < m; i++) g2.fillRect(box.x0 + (box.w * (i + 0.3)) / m, box.y0, (box.w * 0.4) / m, box.h); }, tone(PAL.pillar, 1.15), { lip: 0.5, shadow: 0.6, depth: 0.4 });
    P.layer((g2) => { g2.fillRect(box.x0 - 1, box.y1 - 0.16, box.w + 2, 1); g2.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, 0.14 + 1); }, PAL.pillar, { lip: 0.7, shadow: 0.7, depth: 0.5 }); } })));
  const top = hipGable(T, PAL, base, K + 'r:', t.hw, t.hd, t.h, S.roof, S.ridge, S.horn);
  R.add(fuse(T)); stages.push({ G: T, h: top, full: top + 0.3 });
  telescope(g, stages); return still(g, { len: 2 * hw, width: 2 * hd });
}
export const yongjinHeight = () => { const S = YONGJIN; return S.h - S.merlon[2] + S.tower.h + S.roof.hip + S.roof.gable - 0.3 + Math.max(S.ridge.owl, S.ridge.h + 0.1 + S.ridge.pearl * 2.1); };

// ---- 湖滨：喷泉、人群 ---------------------------------------------------------------------------------------
const FOUNTS = new Map();
const jetAt = (J, t, off) => { const x = J.out * t, y = J.h * 4 * t * (1 - t), w = J.w[0] + (J.w[1] - J.w[0]) * t, dy = J.h * 4 * (1 - 2 * t), l = Math.hypot(J.out, dy); return [x - (dy / l) * w * off, y + (J.out / l) * w * off]; };
function jetPts(J, seg, end = 1) {   // 一道抛物线细水带（只在两端各用两道；end < 1：梢部断开，后面换成水珠）
  const up = [], dn = []; for (let i = 0; i <= seg; i++) { const t = (i / seg) * end; up.push(jetAt(J, t, 1)); dn.push(jetAt(J, t, -1)); }
  return [...dn, ...up.reverse()].map(([x, y]) => [x, Math.max(0, y)]);
}
/** 一根水柱（单位高 1，按柱高拉长）：根宽、往上收细、圆钝的梢，两边略有起伏（不对称，不是尺子画的）。 */
function plumePts(w0, w1, wob) {
  const N = 14, rt = [], lf = [], hw = (t) => w0 + (w1 - w0) * t ** 0.55;   /* 根粗、往上很快收细再慢慢收（水柱是收梢的，不是等宽直板） */
  for (let i = 0; i <= N; i++) { const t = (i / N) * 0.97; rt.push([hw(t) + wob * Math.sin(t * 9 + 0.6), t]); lf.push([-hw(t) + wob * Math.sin(t * 7 + 2.1), t]); }
  return [...rt, [w1 * 0.6, 0.992], [0, 1], [-w1 * 0.6, 0.992], ...lf.reverse()];
}
/** 弧形水带（出口第 9 轮，两位评审连续几轮：几根弯柱像象牙）：从柱身甩出、过顶、落回水面的一条等宽纸带，剪影就是喷泉。单位：柱高 = 1。q = [起点高, 顶点偏出, 顶点高, 落点偏出, 落点高]，w 半宽 */
function arcPts([y0, xa, ya, xb, yb], w, sx) {
  const N = 16, L = [], R = [], at = (t) => { const u = 1 - t, cx = xa * 0.9, cy = 2 * ya - (y0 + yb) / 2; return [u * u * 0 + 2 * u * t * cx + t * t * xb, u * u * y0 + 2 * u * t * cy + t * t * yb]; };
  for (let i = 0; i <= N; i++) { const t = i / N, [x, y] = at(t), [x1, y1] = at(Math.min(1, t + 0.01)), [x2, y2] = at(Math.max(0, t - 0.01)), l = Math.hypot(x1 - x2, y1 - y2) || 1, k = w * (1.5 - 1.25 * t) , nx = -(y1 - y2) / l * k, ny = (x1 - x2) / l * k; L.push([sx * (x + nx), y + ny]); R.push([sx * (x - nx), y - ny]); }
  const e = at(1); return [...L, [sx * (e[0] + w * 0.2), e[1] - w * 1.1], ...R.reverse()];
}
/** 柱顶水花（第 8 轮：圆顶 + 垂丝读成蘑菇 / 水母）：水到顶炸开成几片不对称的短水舌——中间一片往上、右边一片短的往外落、左边一片长的往外落。单位：柱梢半宽 = 0.2。 */
const CAP_PTS = (() => { const pts = [], M = 54, lobes = [[32, 1.1, 2.0], [98, 0.62, 2.6], [158, 0.8, 2.4]];   /* 第 13 轮：5 个等大圆瓣 + 中心点读成五瓣花 → 3 个大小不等、不对称的圆头水瓣（大瓣偏向水带落下的一侧），没有中心点 */
  for (let i = 0; i <= M; i++) { const a = -18 + (216 * i) / M; let rr = 0.17; for (const [a0, len, k] of lobes) { const d = ((a - a0) * Math.PI) / 180; if (Math.abs(d * k) < Math.PI / 2) rr = Math.max(rr, 0.17 + 0.4 * len * Math.cos(d * k) ** 0.8); } pts.push([Math.cos((a * Math.PI) / 180) * rr, 0.3 + Math.sin((a * Math.PI) / 180) * rr * 0.74]); }
  return [...pts, [-0.19, 0], [0.19, 0]]; })();
const falls2 = (S) => S.jets.map(([x, z, h]) => [x, z, h * (h >= S.capMin ? 0.93 : 0.97) * S.fall.side, z < 0 ? -1 : 1]);   /* 第二个平面的落水带 [x, z, 高, 朝前(+1) / 朝后(-1)]：转到侧面看也有落下的弧 */
const falls = (S) => S.jets.flatMap(([x, z, h], i) => { const hs = h * (h >= S.capMin ? 0.93 : 0.97); return i ? [[x, z, hs, x < 0 ? -1 : 1]] : [[x, z, hs, 1], [x, z, hs * S.fall.short, -1]]; });   /* 落水带列表 [x, z, 高, 朝哪边]：立体件和水面溅环共用 */
/** 落回水面的水带（单位 = 柱高，原点在柱根）：从柱顶往外甩、沿抛物线落下的渐细纸带，到 cut 处断开（后面是单独的泪滴水珠）。 */
function fallPts(Fl, sx = 1) {
  const N = 36, rt = [], lf = [];
  for (let i = 0; i <= N; i++) { const t = Fl.from + ((1 - Fl.from) * i) / N, u = i / N, w = u < Fl.keep ? Fl.w[0] : Fl.w[0] + (Fl.w[1] - Fl.w[0]) * ((u - Fl.keep) / (1 - Fl.keep)), tx = Fl.out, ty = -2 * t, L = Math.hypot(tx, ty), nx = -ty / L, ny = tx / L, x = Fl.out * t, y = 1 - t * t;
    rt.push([sx * (x + nx * w), y + ny * w]); lf.push([sx * (x - nx * w), y - ny * w]); }
  return sx > 0 ? [...rt, ...lf.reverse()] : [...lf, ...rt.reverse()];   /* 左右各一张（镜像轮廓）：不靠转 180° 或负缩放，两侧受光一样 */
}
const BEAD_PTS = Array.from({ length: 14 }, (_, i) => [Math.cos((i / 14) * 2 * Math.PI), Math.sin((i / 14) * 2 * Math.PI)]);   /* 圆水珠 */
const DROP_PTS = (() => { const p = []; for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI; p.push([Math.cos(a), Math.sin(a)]); } return [...p, [0.5, 1.2], [0, 2.6], [-0.5, 1.2]]; })();   /* 泪滴：下圆上尖 */
/** 水的纸：半透明（硫酸纸），切边染浅青；夜里发光用印刷本身。 */
function sheer(m, edge, op) {
  const ms = [].concat(m.material); waterCard(m, edge);
  if (ms[1] && !ms[1].userData.sheer) { ms[1].map = null; ms[1].color.set(edge); ms[1].emissive.set(edge); ms[1].emissiveIntensity = 0.18; ms[1].userData.sheer = true; ms[1].needsUpdate = true; }   /* 切边：浅青、不带牛皮纸纹（不自发光：白天会在柱顶糊出一圈光晕） */
  if (op < 1) for (const k of [0, 2]) { const t = ms[k]; if (t && !t.userData.sheer) { t.transparent = true; t.opacity = op; t.depthWrite = false; t.userData.sheer = true; t.needsUpdate = true; } }
  if (op < 1) m.renderOrder = 2; return m;   /* op = 1：不透明的白纸（半透明片会被移轴虚化糊成一团光晕，只剩纸边像细棍——第 8 轮放大看到的） */
}
const stadium = (c2, cx, cy, hl, hd) => { c2.beginPath(); c2.moveTo(cx - hl + hd, cy - hd); c2.lineTo(cx + hl - hd, cy - hd); c2.arc(cx + hl - hd, cy, hd, -Math.PI / 2, Math.PI / 2); c2.lineTo(cx - hl + hd, cy + hd); c2.arc(cx - hl + hd, cy, hd, Math.PI / 2, Math.PI * 1.5); c2.closePath(); };
const paintJet = (PAL, F, shade, tint = 0) => (P) => { const { box } = P; P.gradient(mix(sprayLip(PAL), sprayC(PAL), Math.min(1, tint + 0.4)), mix(sprayLip(PAL), sprayC(PAL), tint), 90);   // 水柱：柱顶近白、柱根带青
  P.layer((g) => { g.beginPath(); g.moveTo(box.x0 + box.w * 0.55, box.y0 - 1); for (let k = 0; k <= 10; k++) g.lineTo(box.x0 + box.w * (0.58 + 0.05 * Math.sin(k * 1.3)), box.y0 + box.h * k / 10); g.lineTo(box.x1 + 1, box.y1 + 1); g.lineTo(box.x1 + 1, box.y0 - 1); g.closePath(); g.fill(); }, tone(sprayC(PAL), FOUNTAIN.backTone), { lip: 0, shadow: 0, depth: 0.2 });   /* 4c C-19：背光半边压一档青（浅青白两档） */
  P.draw((g) => { g.lineCap = 'round'; g.strokeStyle = mix(sprayLip(PAL), PAL.water, 0.4); for (const [u, y0, y1, ph] of [[0.36, 0.04, 0.5, 0], [0.56, 0.16, 0.74, 2], [0.47, 0.5, 0.9, 4]]) { g.globalAlpha = shade; g.lineWidth = box.w * 0.05; g.beginPath();   /* 第 13 轮：斜向色块读成大理石纹 / 霉点 → 三道顺着柱身的浅青细水纹 */
      for (let k = 0; k <= 12; k++) { const t = k / 12, y = y0 + (y1 - y0) * t; g.lineTo(box.x0 + box.w * (0.5 + (u - 0.5) * (1 - 0.6 * y) + 0.025 * Math.sin(t * 5 + ph)), box.y0 + box.h * y); } g.stroke(); } });
  P.glow((g) => { g.globalAlpha = F.glow; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h + 2); }); };
/** 水柱起落（出口第 39 轮：喷泉一动不动像冻住）：合并绘制以后仍能一根一根动——合并前把第 i 根往 z 挪 i × GAP，合并后按 z 认出每个顶点是哪根的、再挪回来；起落时只改顶点高度，不多一次绘制 */
function jetDance(g, Up, jetOf, D, X0) { const GAP = 64, fixed = [], single = []; for (const [o, i] of jetOf) o.position.z += GAP * i; fuse(Up);
  for (const o of Up.children) { const i = jetOf.get(o); if (i) { o.position.z -= GAP * i; single.push([o, i, o.position.y, o.scale.y]); } else if (o.isMesh && o.userData.card && o.userData.card.fused) { const a = o.geometry.attributes.position, y0 = new Float32Array(a.count), x0 = new Float32Array(a.count), id = new Uint8Array(a.count); for (let n = 0; n < a.count; n++) { x0[n] = a.getX(n); id[n] = Math.round(a.getZ(n) / GAP); a.setZ(n, a.getZ(n) - id[n] * GAP); y0[n] = a.getY(n); } o.geometry.computeBoundingSphere(); o.geometry.computeBoundingBox(); fixed.push([a, y0, id, x0]); } }
  const k = [1]; g.userData.dance = (t) => { D.amp.forEach((A, i) => { k[i + 1] = 1 - A * (0.5 - 0.5 * Math.cos(6.2832 * (t / D.period + D.phase[i]))); });
    for (const [o, i, y, s] of single) { o.position.y = y * k[i]; o.scale.y = s * k[i]; } for (const [a, y0, id, x0] of fixed) { const v = a.array, st = a.itemSize; for (let n = 0; n < y0.length; n++) { const q = k[id[n]]; v[n * st + 1] = y0[n] * q; if (id[n]) v[n * st] = X0[id[n] - 1] + (x0[n] - X0[id[n] - 1]) * (1 - D.slim * (1 - q)); } a.needsUpdate = true; }   /* 水柱矮下去时水弧一起收窄（第 42 轮：张着像撑伞） */
    if (g.userData.rain) g.userData.rain(t, k); };
  return Up; }
/** 音乐喷泉：一张贴水印刷（暗水池 + 石沿 + 泡沫 + 一圈圈断开的涟漪）+ 两排高低错落的直水柱（十字插片，柱顶散开的水花）+ 柱脚一圈扇贝边泡沫 + 两端各两道细抛物线水带；夜里整体亮。q.open：在湖里，不画池底和石沿。 */
export function fountain(PAL, paper, seed = 1, q = {}) {
  const S = FOUNTAIN, base = cardOpts(paper, seed, q), K = `ft:${base.pxPerUnit}:`, g = new THREE.Group(), R = faceCam(g), [pl, pd, rim] = S.pool;
  const xEnd = S.arcX, feet = S.jets, wide = (h) => S.thin + (1 - S.thin) * (h / S.mid.h);
  waterPlane(g, R, PAL.water + (q.open ? ':open' : ''), 2 * S.r, 2 * S.r, S.ppu, (c2) => { const cx = S.r, r = rng(71), wat = mix(PAL.water, PAL.waterDeep, 0.5);
    if (!q.open) { c2.fillStyle = wat; stadium(c2, cx, cx, pl, pd); c2.fill(); c2.fillStyle = tone(wat, 1.14); stadium(c2, cx, cx, pl - 0.9, pd - 0.9); c2.fill();   /* 池水：石青灰两档（外圈深、中间浅） */
      c2.strokeStyle = tone(PAL.stone, 0.72); c2.lineWidth = rim; stadium(c2, cx, cx, pl, pd); c2.stroke(); c2.strokeStyle = tone(PAL.stone, 1.08); c2.lineWidth = rim * 0.4; stadium(c2, cx, cx, pl - rim * 0.1, pd - rim * 0.1); c2.stroke(); }   /* 石沿 */
    c2.lineCap = 'round';
    for (let i = 0; i < 34; i++) { const x = cx + (r() * 2 - 1) * (pl - 0.9), y = cx + (r() * 2 - 1) * (pd - 0.6), L = 0.3 + r() * 0.5, kind = i % 3; if (feet.some(([fx, fz]) => Math.hypot(x - cx - fx, y - cx - fz) < S.ring + 0.3)) continue;   /* 涟漪：三种形状（月牙、小波浪、一对短线），错落分布 */
      c2.globalAlpha = 0.45 + r() * 0.4; c2.strokeStyle = sprayLip(PAL); c2.lineWidth = 0.05 + r() * 0.03; c2.beginPath();
      if (kind === 0) c2.arc(x, y - L * 1.2, L * 1.5, Math.PI / 2 - 0.4 - r() * 0.2, Math.PI / 2 + 0.4 + r() * 0.2); else if (kind === 1) for (let k = 0; k <= 8; k++) c2.lineTo(x + (k / 8 - 0.5) * L * 2, y + Math.sin((k / 8) * 6.28) * 0.06); else { c2.moveTo(x - L * 0.6, y); c2.lineTo(x - L * 0.1, y + 0.02); c2.moveTo(x + L * 0.1, y + 0.1); c2.lineTo(x + L * 0.7, y + 0.08); } c2.stroke(); }
    for (const [fx, fz, hs, sx] of falls(S)) { const px = cx + fx + sx * S.fall.out * hs, py = cx + fz + 0.04 * sx; c2.strokeStyle = sprayLip(PAL); for (const [rr, al, lw] of [[0.2, 0.95, 0.07], [0.36, 0.7, 0.05], [0.52, 0.4, 0.04]]) { c2.globalAlpha = al; c2.lineWidth = lw; c2.beginPath(); c2.ellipse(px, py, rr, rr * 0.6, 0, 0.4 + rr, 5.9 - rr); c2.stroke(); } }   /* 水带落点：三圈断开的溅环 */
    for (const [fx, fz, hs, sz] of falls2(S)) { const px = cx + fx, py = cx + fz + sz * S.fall.out * hs; c2.strokeStyle = sprayLip(PAL); for (const [rr, al, lw] of [[0.18, 0.9, 0.06], [0.32, 0.55, 0.045]]) { c2.globalAlpha = al; c2.lineWidth = lw; c2.beginPath(); c2.ellipse(px, py, rr, rr * 0.6, 0, 0.4 + rr, 5.9 - rr); c2.stroke(); } }
    feet.forEach(([fx, fz, h], fi) => { const rr = S.ring * wide(h) * (0.8 + 0.45 * ((fi * 7) % 5) / 4), n = 7 + (fi % 3); c2.globalAlpha = 0.95; c2.fillStyle = sprayLip(PAL); c2.beginPath();   /* 柱脚：一圈贴水的扇贝边泡沫环，大小不一 */
      for (let i = 0; i <= n * 6; i++) { const a = (i / (n * 6)) * 2 * Math.PI, k = 1 + 0.18 * Math.abs(Math.sin((a * n) / 2 + fi)); c2.lineTo(cx + fx + Math.cos(a) * rr * k, cx + fz + Math.sin(a) * rr * k * 0.8); } c2.fill();
      c2.globalAlpha = 0.5; c2.fillStyle = mix(sprayLip(PAL), wat, 0.5); c2.beginPath(); c2.ellipse(cx + fx, cx + fz, rr * 0.5, rr * 0.4, 0, 0, 6.3); c2.fill(); });
    for (const sx of [1, -1]) S.arcs.forEach((J, k) => { const x = cx + sx * (xEnd + 0.25 + J.out), y = cx + (k ? 0.45 : -0.5); for (const [e, al] of [[1, 0.9], [1.7, 0.5]]) { c2.globalAlpha = al; c2.strokeStyle = sprayLip(PAL); c2.lineWidth = 0.06; c2.beginPath(); c2.ellipse(x, y, (0.26 - k * 0.06) * e, (0.17 - k * 0.04) * e, 0, 0.5 + e, 5.2 + e); c2.stroke(); } }); }, FOUNTS);   /* 水带落点：两圈溅水环 */
  const Up = new THREE.Group(), deep = sprayDeep(PAL), spray = { ...base, contact: false, edgeColor: deep, ink: deep, glowColor: sprayGlow(PAL), back: 'mirror' };
  const [w0, w1] = S.jet, wet = { ...spray, keyline: S.keyline, edgeWidth: S.edgeW },   /* 出口第 5 轮（两位评审第 4 轮：湖滨喷泉像玻璃）：水柱、水珠加回细墨线和纸厚切边（edgeDeep 深一档到 0.8）、自发光 glow 0.7 → 0.3——读成印好的白纸片，不是发亮的玻璃 */ edge = mix(sprayLip(PAL), deep, S.edgeDeep), ppts = plumePts(w0, w1, S.wob), ck = (w1 / 0.2) * 1.0, cpts = CAP_PTS.map(([x, y]) => [x * ck, y * ck]), ch = 0.72 * ck;
  const plainW = (P) => { P.gradient(mix(sprayLip(PAL), sprayC(PAL), 0.3), sprayLip(PAL), 90); P.glow((g2) => { g2.globalAlpha = S.glow; g2.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, P.box.h + 2); }); };
  /* 出口第 13 轮（评审甲：喷泉像发光矢量线）：弧带加宽，三档色（外缘深青、中间浅蓝灰、迎光一条奶白），发光减半，看得出是剪纸片 */
  const arcW = (q, s1) => (P) => { const C = S.crown, dk = mix(sprayLip(PAL), deep, C.edge * 2), md = mix(sprayLip(PAL), sprayC(PAL), C.tones[0]); P.fill(dk); P.draw((g2) => { for (const [f, dx, c] of [[0.68, 0, md], [0.3, -0.16, sprayLip(PAL)]]) { g2.fillStyle = c; g2.beginPath(); arcPts(q, C.w * f, s1).forEach(([ax, ay], n) => (n ? g2.lineTo(ax + dx * C.w, ay - dx * C.w) : g2.moveTo(ax + dx * C.w, ay - dx * C.w))); g2.closePath(); g2.fill(); } }); P.glow((g2) => { g2.globalAlpha = S.glow * C.glow; g2.fillStyle = '#fff'; g2.beginPath(); arcPts(q, C.w * 0.68, s1).forEach(([ax, ay], n) => (n ? g2.lineTo(ax, ay) : g2.moveTo(ax, ay))); g2.closePath(); g2.fill(); }); };
  const streams = [], jetOf = new Map(), own = (i, fn) => { const n0 = Up.children.length; fn(); for (const o of Up.children.slice(n0)) jetOf.set(o, i + 1); };   /* 哪张卡属于哪根水柱：起落时一根一根动 */
  S.jets.forEach(([x, z, h], i) => own(i, () => { const k = wide(h), capped = h >= S.capMin;   // 每柱：两张十字水柱片（侧翼那张压一档浅青）；高柱顶上两张十字的炸开水花（互为镜像），矮柱只有收尖的柱梢
    const sx = x < 0 ? -1 : 1;
    [0, Math.PI / 2].forEach((a, j) => { const c = sheer(cut(`${K}jet`, ppts, { ...wet, pxPerUnit: base.pxPerUnit * S.fine, paint: paintJet(PAL, S, 0.7, 0.12) }), edge, S.sheer); c.scale.set(k * (j ? S.side[0] : 1), h * (j ? S.side[1] : 1), 1); c.position.set(x, 0, z); c.rotation.y = a; Up.add(c); });   /* 主片正对镜头；侧片窄一些、矮一截（±45° 的十字有一片在暗面，发青灰像冰晶；两片等宽斜看是一块白板） */
    const spit = capped ? (i ? S.spit : [...S.spit, ...S.spitTop]) : S.spit.slice(0, 3), bs = capped ? 1 : 0.7;   /* 第 14 轮：柱顶不放任何整体形状（伞、皇冠、花、螺旋桨都是这么读错的），只留一把向上散开、偏向落水一侧的圆水珠，三档大小；最高柱多两颗 */
    if (S.crown) for (const [ri, q] of (capped ? S.crown.tall : S.crown.low).entries()) for (const s1 of [1, -1]) { const c = sheer(cut(`${K}arc${capped ? 't' : 'l'}${ri}${s1}`, arcPts(q, S.crown.w, s1), { ...wet, keyline: false, edgeWidth: 0, effects: 0, thickness: (wet.thickness || 0.05) / 6, pxPerUnit: base.pxPerUnit * 12, paint: arcW(q, s1) } /* 弧按柱高放大 3–8 倍，墨线和切边跟着变粗，把白水弧盖成灰条 */), edge, S.sheer); c.scale.set(h * S.crown.sx, h, 1); c.position.set(x, 0, z + 0.05 * (ri + 1)); Up.add(c);
      streams.push([i + 1, x, z + 0.05 * (ri + 1), s1 * q[3] * h, q[4] * h, s1 * S.dance.rain.out * h, h]);
      for (const [dx, dy, dr] of S.dance.rain ? [] : S.crown.tail) { const yy = (q[4] + dy) * h; if (yy < 0.12) continue; const d = sheer(cut(`${K}drop`, DROP_PTS, { ...wet, paint: plainW }), edge, S.sheer); d.position.set(x + s1 * (q[3] + dx) * h, yy, z + 0.05 * (ri + 1)); d.scale.setScalar(dr * h * 0.62); Up.add(d); } }   /* 弧的末段断成下落的水珠（出口第 10 轮） */
    spit.forEach(([ang, dist, tier], n) => { const d = sheer(cut(`${K}bead`, BEAD_PTS, { ...wet, pxPerUnit: base.pxPerUnit * 2, paint: plainW }), edge, S.sheer), a = (ang * Math.PI) / 180; d.position.set(x + sx * Math.cos(a) * dist * k * bs, h + Math.sin(a) * dist * k * bs * 0.9 - 0.1, z + (n % 2 ? 0.04 : -0.04)); d.scale.setScalar(S.bead[tier] * k * bs); Up.add(d); }); }));
  for (const [zr, sel] of []) {   /* 水雾帘停用（第 8 轮：半透明糊成光晕，不透明又成硬纸板）；留着代码，关卡 4 若有雾面材质再开 */ const row = S.jets.filter(([, z]) => sel(z)).sort((a, b) => a[0] - b[0]), top = [], low = [], [vk, vo, vy, vg] = S.veil, x0 = row[0][0] - 0.6, x1 = row[row.length - 1][0] + 0.6, M = 40, ri = zr < 0 ? 0 : 1;   // 每排后面一张很透的水雾帘：上沿是跟着柱高起伏的云朵边，下沿离水、不留直线；夜里几乎不亮
    const hAt = (x) => { let a = row[0], b = row[row.length - 1]; for (let i = 0; i < row.length - 1; i++) if (x >= row[i][0] && x <= row[i + 1][0]) { a = row[i]; b = row[i + 1]; } const t = Math.min(1, Math.max(0, (x - a[0]) / Math.max(0.01, b[0] - a[0]))), sm = t * t * (3 - 2 * t); return a[2] * (1 - sm) + b[2] * sm; };
    for (let i = 0; i <= M; i++) { const x = x0 + (i / M) * (x1 - x0), e = Math.sin((i / M) * Math.PI) ** 0.35; top.push([x, vy + (hAt(x) * vk * (0.84 + 0.16 * Math.abs(Math.sin(i * 0.9 + ri))) - vy) * e]); low.push([x, vy * (1 - 0.6 * Math.abs(Math.sin(i * 0.7 + ri * 2))) * e]); }
    const v = sheer(cut(`${K}veil${ri}`, [...low.slice(1, -1), ...top.reverse()], { ...wet, paint: (P) => { const { box } = P; P.gradient(mix(sprayLip(PAL), PAL.water, 0.35), mix(sprayLip(PAL), PAL.water, 0.15), 90);
      P.draw((g2) => { g2.fillStyle = mix(sprayLip(PAL), PAL.water, 0.5); const rr = rng(41 + ri); for (let x = box.x0; x < box.x1; x += 0.16 + rr() * 0.22) g2.fillRect(x, box.y0 - 1, 0.03 + rr() * 0.04, box.h + 2); });
      P.glow((g2) => { g2.globalAlpha = S.glow * vg; g2.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h + 2); }); } }), edge, vo); v.position.z = zr; Up.add(v); }
  { const Fl = S.fall, fpts = { 1: fallPts(Fl, 1), [-1]: fallPts(Fl, -1) };   // 每柱往外一侧甩出一道落回水面的水带（面朝镜头；左右各一种印刷，按柱高整体放大）：前三分之二等宽、最后才收细，一直落到水面的溅环中心；外侧跟着几颗泪滴水珠。中间那根两侧都有、一长一短
    falls(S).forEach(([x, z, hs, sx]) => { const F = new THREE.Group(); F.position.set(x, 0, z + 0.04 * sx);
      if (Fl.ribbon) { const c = sheer(cut(`${K}fall${sx > 0 ? 'R' : 'L'}`, fpts[sx], { ...wet, paint: plainW }), edge, S.sheer); c.scale.setScalar(hs); F.add(c); }   /* 出口第 8 轮（两位评审：喷泉像弯角 / 鱼鳍）：整条水带不画了，只留一串沿抛物线落下的水珠 */
      if (S.dance.rain) streams.push([1 + S.jets.findIndex((j) => j[0] === x && j[1] === z), x, z + 0.04 * sx, 0, hs * 0.96, sx * Fl.out * hs, hs]);
      for (const [t, rr, off] of S.dance.rain ? [] : Fl.drops) { const d = sheer(cut(`${K}drop`, DROP_PTS, { ...wet, paint: plainW }), edge, S.sheer); d.position.set(sx * (Fl.out * t + off) * hs, Math.max(0.1, (1 - t * t) * hs + off * hs * 0.6), 0.01); d.scale.setScalar(rr * hs); F.add(d); }
      Up.add(F); jetOf.set(F, 1 + S.jets.findIndex((j) => j[0] === x && j[1] === z)); });
    if (Fl.ribbon) for (const [x, z, hs, sz] of falls2(S)) { const c = sheer(cut(`${K}fallR`, fpts[1], { ...wet, paint: plainW }), edge, S.sheer); c.scale.setScalar(hs); c.rotation.y = -sz * Math.PI / 2; c.position.set(x, 0, z); Up.add(c); }   /* 和主平面成 90° 的第二道水带（往前或往后落，0.8 大小）：侧看不是一整块白板 */
    const Fm = S.foam, wa = Fm.r * Math.sin(Math.PI / Fm.n) * 1.12, top = [], M = 18; for (let i = 0; i <= M; i++) { const u = -1 + (2 * i) / M; top.push([u * wa, Fm.h * (0.3 + 0.7 * Math.abs(Math.sin(((i + 0.5) / (M + 1)) * Math.PI * 3)) ** 0.6)]); }   /* 每面三个圆瓣，瓣间凹到三成高（上沿没有直边） */   // 柱根一圈低矮的云朵边泡沫（一面一张、围成闭合的圈，x 向拉长）：所有柱子都从这圈泡沫里冒出来，任何方位都没有直切的板边
    const ring = ringFacets(Fm.n, Fm.r, 0, Fm.r, Fm.h, () => sheer(cut(`${K}foam`, [[-wa, 0], [wa, 0], ...top.reverse()], { ...wet, paint: (P) => { const { box } = P; P.gradient(mix(sprayLip(PAL), sprayC(PAL), 0.45), sprayLip(PAL), 90);
      P.layer((g2) => { const rr = rng(23); for (let x = box.x0 + 0.1; x < box.x1; x += 0.3 + rr() * 0.15) { g2.beginPath(); g2.arc(x, box.y0 + 0.14 + rr() * 0.2, 0.12 + rr() * 0.06, 0, 6.3); g2.fill(); } }, sprayLip(PAL), { lip: 0.3, shadow: 0.35, depth: 0.2 });
      P.glow((g2) => { g2.globalAlpha = S.glow * 0.8; g2.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h + 2); }); } }), edge, S.sheer), { phase: Fm.phase }); ring.children.forEach((F) => { if (Math.cos(F.rotation.y) > 0.2) F.scale.y = Fm.front; }); ring.scale.x = Fm.sx; Up.add(ring); }   /* 朝镜头的半圈压矮：不挡柱根、不成一块底座板 */
  const bead = []; for (let i = 0; i < 10; i++) bead.push([Math.cos(i * 0.628) * 0.1, Math.sin(i * 0.628) * 0.1]);
  for (const sx of [1, -1]) S.arcs.forEach((J, k) => { const F = new THREE.Group(); F.position.set(sx * (xEnd + 0.25), 0, k ? 0.45 : -0.5); if (sx < 0) F.rotation.y = Math.PI;   // 两端：往外喷的细抛物线水带（面朝镜头），梢部断成两颗水珠，落在池内
    const plain = (P) => { P.fill(sprayLip(PAL)); P.glow((g2) => { g2.globalAlpha = S.glow; g2.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, P.box.h + 2); }); };
    F.add(sheer(cut(`${K}arc${k}`, jetPts(J, S.seg, S.cut), { ...wet, paint: plain }), edge, S.sheer));
    for (const [t, rr] of S.drops) { const [x, y] = jetAt(J, t, 0), d = sheer(cut(`${K}bead`, bead, { ...wet, paint: plain }), edge, S.sheer); d.position.set(x, Math.max(0.12, y), 0); d.scale.setScalar(rr / 0.1); F.add(d); }
    Up.add(F); });
  R.add(jetDance(g, Up, jetOf, S.dance, S.jets.map((j) => j[0])));
  if (S.dance.rain) {   /* 第 42 轮（E301，两位评审：水滴像粘在水柱旁边）：水滴从弧梢、柱顶出发，沿抛物线落到水面，落水起一圈水纹，再从头来；一次绘制 */
    const RN = S.dance.rain, proto = sheer(cut(`${K}drop`, DROP_PTS, { ...wet, paint: plainW }), edge, S.sheer), n = RN.n * streams.length, im = new THREE.InstancedMesh(proto.geometry, [].concat(proto.material).map(cloneMaterial), n), O = new THREE.Object3D(), last = new Float32Array(streams.length), w = new THREE.Vector3(); im.frustumCulled = false; im.userData.rain = true; Up.add(im);
    g.userData.rain = (t, k) => { streams.forEach(([j, x, z, dx0, y0, dx1, h], s) => { const T = RN.dur[0] + RN.dur[1] * h, q = k[j] ?? 1, nar = 1 - S.dance.slim * (1 - q);
      for (let m = 0; m < RN.n; m++) { const u = (((t / T + m / RN.n + s * 0.37) % 1) + 1) % 1, X = x + (dx0 + dx1 * u) * nar, Y = y0 * q * (1 - u * u), vx = dx1 * nar, vy = -2 * y0 * q * u; O.position.set(X, Math.max(0.05, Y), z); O.rotation.z = Math.atan2(vx, -vy + 0.4 * h); O.scale.setScalar(RN.size * (0.6 + 0.4 * Math.min(1, h / 5)) * h * Math.min(1, u * 6) * (u > 0.94 ? (1 - u) / 0.06 : 1) + 1e-4); O.updateMatrix(); im.setMatrixAt(s * RN.n + m, O.matrix);
        if (!m) { if (u < last[s] - 0.5 && g.userData.onLand) { R.localToWorld(w.set(x + (dx0 + dx1) * nar, 0, z)); g.userData.onLand(w.x, w.z); } last[s] = u; } } }); im.instanceMatrix.needsUpdate = true; };
    g.userData.dance(0); }
  telescope(g, [{ G: Up, h: 0, full: S.mid.h + 0.6 }]); withWater(g);
  return still(g, { len: 2 * S.r, width: 2 * S.r });
}
/** 一个人的轮廓（单位：身高 h）。style：short / long / hat / pony；armR / armL：down / raise（举手机）/ reach（平伸去牵人）；kid：头大身短。 */
function personPts(h, style, armR = 'down', armL = 'down', kid = false) {
  const W = h * (kid ? 0.18 : 0.16), hr = h * (kid ? CROWD.head[1] : CROWD.head[0]), hy = h - hr, long = style === 'long', hem = (long ? 0.2 : 0.4) * h, hc = (long ? 0.95 : 0.74) * W, fo = (long ? 0.5 : 0.6) * W, a0 = -1.1, ny = hy - hr * CROWD.neck;
  const side = (arm) => [[fo, 0], [fo + 0.04 * W, hem], [hc, hem], [0.8 * W, 0.69 * h], ...(arm === 'raise' ? [[1.45 * W, 0.78 * h], [1.4 * W, 1.02 * h], [1.5 * W, 1.02 * h], [1.5 * W, 1.12 * h], [1.0 * W, 1.12 * h], [1.0 * W, 1.02 * h], [1.1 * W, 1.02 * h], [1.12 * W, 0.86 * h], [0.85 * W, ny + 0.01 * h]]
    : arm === 'reach' ? [[0.8 * W, 0.64 * h], [1.55 * W, 0.64 * h], [1.72 * W, 0.71 * h], [1.5 * W, 0.76 * h], [1.05 * W, ny - 0.02 * h]] : arm === 'out' ? [[1.3 * W, 0.47 * h], [1.58 * W, 0.5 * h], [1.12 * W, ny - 0.02 * h]] : [[1.02 * W, 0.45 * h], [1.3 * W, 0.46 * h], [1.08 * W, ny - 0.02 * h]]), [0.34 * W, ny + 0.02 * h], [0.45 * hr, ny + 0.035 * h]];
  let head = [];
  if (style === 'hat') head = [[Math.cos(a0) * hr, hy + Math.sin(a0) * hr], [hr, hy + 0.3 * hr], [1.7 * hr, hy + 0.32 * hr], [1.7 * hr, hy + 0.5 * hr], [0.85 * hr, hy + 0.55 * hr], [0.75 * hr, hy + 1.2 * hr], [-0.75 * hr, hy + 1.2 * hr], [-0.85 * hr, hy + 0.55 * hr], [-1.7 * hr, hy + 0.5 * hr], [-1.7 * hr, hy + 0.32 * hr], [-hr, hy + 0.3 * hr], [-Math.cos(a0) * hr, hy + Math.sin(a0) * hr]];
  else { for (let i = 0; i <= 10; i++) { const a = a0 + (i * (Math.PI - 2 * a0)) / 10; if (style === 'pony' && a > 2.5) break; head.push([Math.cos(a) * hr, hy + Math.sin(a) * hr]); }
    if (style === 'pony') head.push([-1.3 * hr, hy + 0.55 * hr], [-1.8 * hr, hy + 0.1 * hr], [-1.65 * hr, hy - 1.1 * hr], [-1.3 * hr, hy - 1.0 * hr], [-1.2 * hr, hy - 0.2 * hr], [-Math.cos(a0) * hr, hy + Math.sin(a0) * hr]); }
  return [[-fo, 0], [-0.12 * W, 0], [0, Math.min(0.3 * h, hem - 0.02 * h)], [0.12 * W, 0], ...side(armR), ...head, ...side(armL).slice(1).reverse().map(([x, y]) => [-x, y])];
}
/** 人的印刷。face = false：背影（后脑勺、领口、围巾尾、外衣后片）；face = true：正面（脸、五官、围巾、扣子）。只有围巾和手机屏是亮色（U-09、U-11）。 */
const paintPerson = (PAL, h, style, ci, si, armR, kid, face, hi = 0) => (P) => { const c = coats(PAL)[ci], W = h * (kid ? 0.18 : 0.16), hr = h * (kid ? CROWD.head[1] : CROWD.head[0]), hy = h - hr, hem = (style === 'long' ? 0.2 : 0.4) * h, ny = hy - hr * CROWD.neck, sc = scarves(PAL)[si], hc = hairs(PAL)[hi], o = { lip: 0.4, shadow: 0.5, depth: 0.3 };
  P.gradient(tone(c, 0.9), tone(c, 1.14), 90);
  P.layer((g) => { g.fillRect(-2 * W, -0.1, 4 * W, hem + 0.1); }, tone(mix(c, PAL.stone, 0.18), 0.92), o);   /* 裤：只比上衣暗一点、偏灰（夜里不成一片黑） */   // 裤：暗一档
  P.layer((g) => { g.fillRect(-0.4 * W, ny - 0.02 * h, 0.8 * W, hr * 1.0); for (const sx of [1, -1]) g.fillRect(sx > 0 ? 0.98 * W : -1.62 * W, 0.42 * h, 0.64 * W, 0.07 * h); if (armR === 'raise') g.fillRect(1.05 * W, 0.94 * h, 0.4 * W, 0.08 * h); if (face) { g.beginPath(); g.arc(0, hy, hr * 1.04, 0, 6.3); g.fill(); } }, skin(PAL), o);
  P.layer((g) => { g.beginPath(); if (face) { g.arc(0, hy + hr * 0.2, hr * 1.08, 0.05, Math.PI - 0.05); g.closePath(); } else g.arc(0, hy, hr * 1.06, 0, 6.3); g.fill(); if (style === 'pony') g.fillRect(-1.9 * hr, hy - 1.2 * hr, 0.85 * hr, 1.9 * hr); }, hc, { lip: 0.3, shadow: 0.3, depth: 0.2 });
  if (!face) {    /* 后脑勺：下半一档暗的发片 + 顶上一道亮边 + 浅色衣领（不画发旋：像栗子） */
    P.layer((g) => { g.fillRect(-0.7 * W, ny - 0.075 * h, 1.4 * W, 0.04 * h); }, tone(c, 1.8), o);
    if (style === 'long') P.layer((g) => { g.beginPath(); g.moveTo(-0.6 * W, ny - 0.04 * h); g.quadraticCurveTo(0, ny - 0.2 * h, 0.6 * W, ny - 0.04 * h); g.closePath(); g.fill(); }, tone(c, 1.3), { lip: 0.5, shadow: 0.6, depth: 0.4 });   /* 帽兜 */
    if (style === 'short' || style === 'hat') P.layer((g) => { for (const sx of [1, -1]) g.fillRect(sx > 0 ? 0.2 * W : -0.66 * W, 0.44 * h, 0.46 * W, 0.035 * h); }, tone(c, 0.72), { lip: 0.3, shadow: 0.4, depth: 0.3 });   /* 口袋盖 */
    P.draw((g) => { g.strokeStyle = tone(c, 0.62); g.lineWidth = 0.03; g.beginPath(); g.moveTo(0, 0.42 * h); g.lineTo(0, ny - 0.09 * h); g.stroke(); g.beginPath(); g.moveTo(-0.7 * W, 0.415 * h); g.lineTo(0.7 * W, 0.415 * h); g.stroke(); }); }   /* 背缝 + 下摆线 */
  if (style === 'hat') P.layer((g) => { g.fillRect(-1.8 * hr, hy + 0.3 * hr, 3.6 * hr, hr); }, tone(c, 1.5), o);
  if (style === 'hat') P.layer((g) => { g.fillRect(-0.9 * hr, hy + 0.52 * hr, 1.8 * hr, 0.18 * hr); }, sc || tone(c, 0.7), o);
  if (style === 'pony' && !face) P.layer((g) => { g.fillRect(-0.55 * W, 0.47 * h, 1.1 * W, 0.26 * h); }, tone(c, 1.5), { lip: 0.6, shadow: 0.7, depth: 0.5 });   // 背包
  if (sc) P.layer((g) => { g.fillRect(-0.62 * W, ny - 0.035 * h, 1.24 * W, 0.055 * h); if (face) g.fillRect(0.34 * W, 0.6 * h, 0.26 * W, ny - 0.6 * h); else { g.beginPath(); g.moveTo(0.3 * W, ny); g.lineTo(0.58 * W, ny); g.lineTo(0.84 * W, 0.6 * h); g.lineTo(0.6 * W, 0.6 * h); g.closePath(); g.fill(); for (let i = 0; i < 3; i++) g.fillRect((0.6 + i * 0.09) * W, 0.57 * h, 0.05 * W, 0.04 * h); } }   /* 垂尾搭在一侧肩后、斜着垂（居中竖挂像领带） */, sc, { lip: 0.6, shadow: 0.6, depth: 0.4 });   // 围巾：绕颈一圈 + 一条垂尾
  P.draw((g) => { g.strokeStyle = tone(c, 0.6); g.lineWidth = 0.035; if (face) { g.beginPath(); g.moveTo(0, hem); g.lineTo(0, 0.58 * h); g.stroke(); }
    if (face) { g.fillStyle = PAL.ink; for (const sx of [1, -1]) { g.beginPath(); g.arc(sx * hr * 0.38, hy - hr * 0.05, hr * 0.1, 0, 6.3); g.fill(); } g.strokeStyle = mix(PAL.ink, PAL.cinnabar, 0.4); g.lineWidth = hr * 0.09; g.beginPath(); g.arc(0, hy - hr * 0.3, hr * 0.28, Math.PI + 0.5, 2 * Math.PI - 0.5); g.stroke(); } });
  if (armR === 'raise') { P.layer((g) => { g.fillRect(1.0 * W, 1.02 * h, 0.5 * W, 0.1 * h); }, mix(PAL.ink, PAL.stone, 0.2), o); P.layer((g) => { g.fillRect(1.09 * W, 1.04 * h, 0.32 * W, 0.06 * h); }, mix(PAL.water, PAL.jade, 0.3), { lip: 0.2, shadow: 0.2, depth: 0.1 });   /* 手机：深色机身 + 浅青亮屏（一片奶白像举着白纸） */ P.glow((g) => { g.globalAlpha = 0.9; g.fillRect(1.09 * W, 1.04 * h, 0.32 * W, 0.06 * h); }); } };
const HEADS = new Map();
/** 湖滨人群：一排背对镜头、面向喷泉的游客（一人一张卡 + 一张侧向窄片，转到侧面不是薄片）；款式各不相同（长短外套、帽子、马尾背包、举手机、大人牵小孩）。q.cam：朝镜头的方位。 */
export function crowd(PAL, paper, seed = 1, q = {}) {
  const S = CROWD, base = cardOpts(paper, seed, q), K = `cr:${base.pxPerUnit}:`, g = new THREE.Group(), R = faceCam(g), Up = new THREE.Group(), heads = [];
  const one = (T, key, x, h, style, ci, si, armR, armL, kid) => { const hi = (ci * 2 + si + (kid ? 1 : 0)) % 5, c = cut(key + (q.faceOnly ? 'f' : ''), personPts(h, style, armR, armL, kid), { ...base, folds: ['bottom'], glowColor: mix(PAL.water, PAL.whiteWall, 0.45), paint: paintPerson(PAL, h, style, ci, si, armR, kid, !!q.faceOnly, hi), back: q.faceOnly ? 'mirror' : paintPerson(PAL, h, style, ci, si, armR, kid, true, hi) })   /* q.faceOnly：湖景里镜头只看得到朝湖的一面，两面都印正脸（少 8 张贴图） */; c.position.x = x; T.add(c);
    if (q.faceOnly) { glowBack(c); const ms = [].concat(c.material); if (ms[0] && ms[2] && ms[2].map) ms[0].map = ms[2].map; }   /* 朝岸的一面镜头看不到：借用朝湖一面的贴图（它自己那张不上传） */
    heads.push([T, x, h, h * (kid ? CROWD.head[1] : CROWD.head[0]), hi, style]); };   /* 后脑：一片折出来的发片（第 6 轮：十字插片留竖缝像咖啡豆；第 7 轮：光滑的半球像保龄球，换成折面） */
  S.people.forEach(([x, z, h, a, style, ci, si], i) => { const T = new THREE.Group(); T.position.set(x, 0, z); T.rotation.y = (q.cam || 0) + a;
    if (style === 'pair') { one(T, `${K}p${i}`, 0, h, 'short', ci, si, 'down', 'out', false); const hk = h * 0.64; one(T, `${K}k${i}`, -(1.3 * 0.16 * h + 1.72 * 0.18 * hk) + 0.06, hk, 'short', (ci + 1) % 4, (si + 1) % 3, 'reach', 'down', true); }
    else one(T, `${K}p${i}`, 0, h, style === 'raise' ? 'short' : style, ci, si, style === 'raise' ? 'raise' : i % 2 ? 'down' : 'out', i % 2 ? 'out' : 'down', false);
    Up.add(T); });
  { const pos = [], nor = [], col = [], M = new THREE.Matrix4(), N3 = new THREE.Matrix3(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), n = new THREE.Vector3(), cc = new THREE.Color(); Up.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(Up.matrixWorld).invert();   // 所有后脑发片并成一个网格（一次绘制）：每片是折成 4 面的半筒 + 收拢的顶，每面一档明度（折面，不是球）
    heads.forEach(([T, x, h, hr, hi, style]) => { const hy = h - hr, hcol = hairs(PAL)[hi], ring = (y, k) => [-1, -0.5, 0, 0.5, 1].map((u) => { const a = (u * Math.PI) / 2; return [x + Math.sin(a) * hr * 1.02 * k, y, 0.02 + Math.cos(a) * hr * S.skull * k]; });
      const r0 = ring(hy - hr * 0.78, 0.84), r1 = ring(hy + hr * 0.1, 1), r2 = ring(hy + hr * 0.78, 0.6), top = [x, hy + hr * 1.0, 0.02 + hr * 0.12], tris = [];
      for (let i = 0; i < 4; i++) { tris.push([r0[i], r0[i + 1], r1[i + 1], 0.88 + 0.05 * (i % 2)], [r0[i], r1[i + 1], r1[i], 0.88 + 0.05 * (i % 2)], [r1[i], r1[i + 1], r2[i + 1], 1.0 + 0.06 * ((i + 1) % 2)], [r1[i], r2[i + 1], r2[i], 1.0 + 0.06 * ((i + 1) % 2)], [r2[i], r2[i + 1], top, 1.14]); }
      if (style === 'long') { const b0 = ring(hy - hr * 1.5, 0.5).map(([px, py, pz]) => [px, py, pz * 0.6]); for (let i = 0; i < 4; i++) tris.push([b0[i], b0[i + 1], r0[i + 1], 0.7], [b0[i], r0[i + 1], r0[i], 0.7]); }   /* 长发：发片往下垂到领口 */
      M.copy(inv).multiply(T.matrixWorld); N3.getNormalMatrix(M);
      for (const [a, b, c, k] of tris) { A.set(...a); B.set(...b); C.set(...c); n.copy(B).sub(A).cross(C.clone().sub(A)); const out = (A.x + B.x + C.x) / 3 - x; let ord = [A, B, C]; if (n.z < 0 || (Math.abs(n.z) < 1e-6 && n.x * out < 0)) { ord = [A, C, B]; n.negate(); }
        n.applyMatrix3(N3).normalize(); cc.set(tone(hcol, k)); for (const p of ord) { const w = p.clone().applyMatrix4(M); pos.push(w.x, w.y, w.z); nor.push(n.x, n.y, n.z); col.push(cc.r, cc.g, cc.b); } } });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    let hm = HEADS.get('m'); if (!hm) { hm = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); HEADS.set('m', hm); }
    const m = new THREE.Mesh(geo, hm); m.castShadow = true; m.receiveShadow = true; m.userData.card = true; Up.add(m); }
  R.add(fuse(Up)); telescope(g, [{ G: Up, h: 0, full: 4.4 }]);
  return still(g, { len: S.span, width: 2.4 });
}
export const LAKE_Q3E3 = { ppu: PRINT.lakePpu3, effects: 0 };
/** 4d 行人：一张人形卡（和湖滨人群同一套轮廓与印刷），正面印脸、背面印背影；脚下一道折痕，能从地上立起。
 *  v：款式下标（WALKER_STYLES），h：身高。返回 { group, card }；卡面朝 +z（正脸），转 180° 是背影。 */
export const WALKER_STYLES = [['short', 0, 1, 'down', 'out'], ['long', 2, 0, 'out', 'down'], ['hat', 3, 2, 'down', 'down'], ['pony', 1, 1, 'out', 'down'], ['short', 2, 2, 'down', 'down'], ['long', 0, 0, 'down', 'out']];
export function walkerCard(PAL, paper, seed = 1, q = {}, v = 0, h = 3.5) {
  const [style, ci, si, armR, armL] = WALKER_STYLES[v % WALKER_STYLES.length], base = cardOpts(paper, seed, q), hi = (ci * 2 + si + v) % 5;
  const c = cut(`walk:${base.pxPerUnit}:${v}:${h}`, personPts(h, style, armR, armL, false), { ...base, folds: ['bottom'], paint: paintPerson(PAL, h, style, ci, si, armR, false, true, hi), back: paintPerson(PAL, h, style, ci, si, armR, false, false, hi) });
  const g = new THREE.Group(); g.add(c); return { group: g, card: c };
}
