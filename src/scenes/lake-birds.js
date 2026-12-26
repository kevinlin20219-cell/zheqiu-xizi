// 4d 白鹭（评审 D-08 / D-09）：一只 = 身子一张侧面卡（米白身、黄嘴、深色长腿往后拖）+ 两张翼卡（各自绕身子前后轴的铰链扇动，翼面印中折痕）；
// 一群 size 只，白天每 every 秒从画面一侧外面飞进、沿缓弯横穿画面、从另一侧飞出（不在画面里凭空出现）；扇 2–3 Hz 夹滑翔、各只相位错开；
// 离地 / 离水 height H；暮色频率降到约 1/3，夜里不飞；锁澜桥节奏点写定一次低飞掠湖。卡片投影：主光下地面 / 水面有小影子。参数在 life.json flock。
import * as THREE from 'three';
import { cut } from '../pieces/build3e.js';
import { mix, tone } from '../pieces/build3c.js';
import { createShades } from './lake-shade.js';

const rngOf = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const lerp = (a, b, t) => a + (b - a) * t;
const pick = (r, v) => (Array.isArray(v) ? lerp(v[0], v[1], r()) : v);

function egret(PAL, paper, span, seed, legW = 0.028) {
  const s = span, base = { paper, thickness: 0.04, pxPerUnit: 64, effects: 0, seed, folds: [], contact: false, edgeWidth: 0, keyline: true, ink: mix(PAL.ink, PAL.stone, 0.25) }, K = `egret:${s}:`;
  const white = mix(PAL.cream, '#ffffff', 0.62), shade = mix(PAL.cream, PAL.stone, 0.22), tip = mix(PAL.ink, PAL.stone, 0.45);   /* 出口第 10 轮（两位评审：像叶子）：去掉像叶脉的中折痕，底色提白，翼尖三组深灰大羽 */
  // 身子侧面：本地 +x = 头的方向；脖子缩成 S（鹭飞时缩颈），腿往后拖
  const L = s * 0.7, B = [[-0.5, 0.0], [-0.3, 0.08], [0.0, 0.1], [0.12, 0.09], [0.1, 0.14], [0.06, 0.19], [0.1, 0.245], [0.18, 0.275], [0.25, 0.265], [0.29, 0.235], [0.5, 0.208], [0.5, 0.198], [0.29, 0.185], [0.24, 0.15], [0.18, 0.15], [0.17, 0.12], [0.21, 0.08], [0.2, 0.02], [0.12, -0.07], [-0.1, -0.09], [-0.35, -0.05], [-0.4, -0.035], [-0.92, -0.05], [-0.92, -0.075], [-0.4, -0.068], [-0.5, -0.03]], body = B.map(([x, y]) => [x * L, y * L]);
  const g = new THREE.Group(), bodyCard = cut(K + 'body', body, { ...base, back: 'mirror', paint: (P) => { P.gradient(shade, white, Math.PI / 2); P.felt(0.12);
    P.layer((gg) => { gg.beginPath(); gg.moveTo(0.28 * L, 0.236 * L); gg.lineTo(0.5 * L, 0.205 * L); gg.lineTo(0.28 * L, 0.184 * L); gg.closePath(); gg.fill(); }, PAL.gamboge, { lip: 0.3, shadow: 0.3 });   // 黄嘴
    P.layer((gg) => { gg.fillRect(-0.93 * L, -0.08 * L, 0.54 * L, legW * L); gg.fillRect(-0.95 * L, -0.08 * L, 0.05 * L, legW * 1.4 * L); }, PAL.ink, { lip: 0.2, shadow: 0.3 });   // 焦墨长腿 + 脚（4e U-06）
    P.layer((gg) => { gg.beginPath(); gg.ellipse(-0.1 * L, 0.0, 0.32 * L, 0.05 * L, 0, 0, 6.3); gg.fill(); }, tone(white, 0.9), { lip: 0.2, shadow: 0.2 });   // 腹部一道浅阴影：第二层
    P.layer((gg) => { gg.beginPath(); gg.arc(0.235 * L, 0.225 * L, 0.014 * L, 0, 6.3); gg.fill(); }, PAL.ink, { lip: 0, shadow: 0 }); } });
  g.add(bodyCard);
  // 翼：平放，本地 +z 方向展开；绕 x 轴（身子前后轴）扇；中折痕 + 翼尖一道灰
  const wl = s / 2, ch = s * 0.3, wing = [[0.4, 0], [0.48, 0.28], [0.44, 0.58], [0.3, 0.84], [0.06, 1.0], [-0.1, 0.95], [-0.04, 0.88], [-0.24, 0.86], [-0.17, 0.78], [-0.36, 0.74], [-0.29, 0.66], [-0.46, 0.6], [-0.4, 0.52], [-0.56, 0.42], [-0.52, 0.16], [-0.5, 0]].map(([x, y]) => [x * ch, y * wl]);
  const feather = [[-0.62, 0.36, 0.1], [-0.52, 0.56, 0.1], [-0.42, 0.72, 0.11], [-0.26, 0.86, 0.12]];
  const paintWing = (P) => { P.gradient(white, shade, Math.PI); P.felt(0.1);
    P.layer((gg) => { gg.beginPath(); gg.moveTo(-0.7 * ch, wl * 0.06); gg.lineTo(-0.12 * ch, wl * 0.1); gg.lineTo(-0.02 * ch, wl * 0.62); gg.lineTo(-0.7 * ch, wl * 0.5); gg.closePath(); gg.fill(); }, shade, { lip: 0.3, shadow: 0.4 });   // 后缘一层覆羽
    P.layer((gg) => { gg.beginPath(); gg.moveTo(-0.7 * ch, wl * 0.7); gg.lineTo(-0.02 * ch, wl * 0.78); gg.lineTo(0.34 * ch, wl * 0.84); gg.lineTo(0.2 * ch, wl * 1.05); gg.lineTo(-0.7 * ch, wl * 1.05); gg.closePath(); gg.fill(); }, tip, { lip: 0.3, shadow: 0.4 });   // 翼尖深灰
    P.draw((gg) => { gg.strokeStyle = tone(shade, 0.72); gg.lineWidth = 0.028; for (const [x, y, l] of feather) { gg.beginPath(); gg.moveTo(x * ch, y * wl); gg.lineTo((x + 0.36) * ch, (y - l) * wl); gg.stroke(); } }); };   // 大羽分缝：斜着，不沿翼中线
  const wings = [1, -1].map((sd) => { const hinge = new THREE.Group(); hinge.position.set(L * 0.02, L * 0.06, 0); const c = cut(K + 'wing', wing, { ...base, back: 'mirror', paint: paintWing });
    c.rotation.x = Math.PI / 2 * sd; hinge.add(c); g.add(hinge); return { hinge, sd }; });   // 卡面平放：右翼往 +z、左翼往 -z 展开
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } });
  return { group: g, wings };
}

export function createEgrets(H, { LF, PAL, C, st, layout, beats = [], obstacles = () => [], avoid = () => [], heads = () => [], seed = 91 }) {
  const F = LF.flock, Hh = C.heroHeight, r = rngOf(seed), span = +(pick(r, F.wing) * Hh).toFixed(2);
  const birds = Array.from({ length: F.size[1] }, (_, i) => { const b = egret(PAL, H.paper, span, 700 + i, F.legW); b.group.visible = false; b.group.userData.flier = true; H.scene.add(b.group);   /* flier：飞过的鸟，纸签遮挡检查（check_ui ⑦）不算它 */ return { ...b, i, ph: r() * 6.28, off: [0, 0, 0] }; });
  const gyS = (x, z) => { const s = H.walk._top(x, z); return s ? Math.max(0, s.y) : 0; }, shades = createShades(H, { n: birds.length, SH: F.shade, color: tone(mix(PAL.ink, PAL.waterDeep, F.shade.cool), F.shade.dark), groundY: gyS, root: H.scene, name: 'egret shade' });
  let fl = null, wait = pick(r, F.first), night = 0, scriptedLap = -1;   // 第一群：进场后 first 秒就来（4e：原来 10–18 秒，到位拍的几帧里一只都没有）
  const script = beats.find((b) => b.id === F.script.at);
  const stats = { flights: 0, up: 0 };
  const _v = new THREE.Vector3(), _lk = new THREE.Vector3();
  function plan(low, rk = 1) {
    const c = H.camera.position, T = H.target, fx = T.x - c.x, fz = T.z - c.z, fl0 = Math.hypot(fx, fz) || 1, ux = fx / fl0, uz = fz / fl0, rx = -uz, rz = ux, sd = r() < 0.5 ? 1 : -1;
    const y0 = (low ? F.script.height : pick(r, F.height)) * Hh, tanP = Math.max(0.3, (c.y - T.y) / fl0);   // 镜头是按深度对焦的：鸟要和小人在同一个对焦深度上才清楚——
    const D = F.reach * rk, ahead = pick(r, F.ahead) + y0 * tanP * F.depthK, A = [T.x - rx * D * sd + ux * ahead, T.z - rz * D * sd + uz * ahead], bj = pick(r, F.bJit), B = [T.x + rx * D * sd + ux * (ahead + bj), T.z + rz * D * sd + uz * (ahead + bj)];
    const bend = pick(r, F.bend) * (F.bendAway || r() < 0.5 ? 1 : -1),   /* E103：只往远处弯——往镜头弯的那段比焦点近，虚成白块 */ M = [(A[0] + B[0]) / 2 + ux * bend, (A[1] + B[1]) / 2 + uz * bend];   // 缓弯：二次贝塞尔
    return { A, M, B, y0 };
  }
  const bzp = (P, t) => [(1 - t) * (1 - t) * P.A[0] + 2 * (1 - t) * t * P.M[0] + t * t * P.B[0], (1 - t) * (1 - t) * P.A[1] + 2 * (1 - t) * t * P.M[1] + t * t * P.B[1]];
  const NS = 32;
  const lift = (P, obs) => {   // 沿航线每点要飞多高：经过树冠就抬到冠顶上 clearH 个 H（平滑爬升、下降）；碰塔 / 寺或要抬过 maxY 就算不通
    const need = []; for (let i = 0; i <= NS; i++) { const [x, z] = bzp(P, i / NS); let y = P.y0; for (const [ox, oz, or, top] of obs) if (Math.hypot(x - ox, z - oz) < or + Hh * F.clearR) y = Math.max(y, top + Hh * F.clearH); need.push(y); }
    if (Math.max(...need) > F.maxY * Hh) return null;
    const sm = need.map((_, i) => Math.max(...need.slice(Math.max(0, i - 4), i + 5))); return sm.map((_, i) => { const w = sm.slice(Math.max(0, i - 3), i + 4); return w.reduce((a, b) => a + b, 0) / w.length; });
  };
  /* E396（两位评审：白鹭盖在小女孩头上，同类第 3 次）：镜头跟着她走，航线在画面上会跟着错位；按她走到的地方算，不按起飞那一刻 */
  /* E403（白鹭又飞到老人帽子上，E402 同类第 2 次）：挑航线时只能预测，镜头会转、人会停，边上那只还是会压到人——每只鸟飞近人头时自己往上让，过去了再落回来 */
  const DG = F.clear.dodge, _hd = new THREE.Vector3(), _bd = new THREE.Vector3();
  function dodge(b, dt, hs) {
    const p = b.group.position, cam = H.camera, v = _bd.copy(p).project(cam); let want = 0;
    if (v.z < 1 && Math.abs(v.x) < 1.2 && Math.abs(v.y) < 1.2) for (const [x, z, y] of hs) { const h = _hd.set(x, y, z).project(cam); if (h.z >= 1) continue; const dx = Math.abs(v.x - h.x), dy = v.y - h.y; if (dx < DG.look && dy < DG.gap && dy > -DG.under) { const k = Math.min(1, (DG.look - dx) / (DG.look - DG.near)); want = Math.max(want, (DG.gap - dy) * k * k * (3 - 2 * k)); } }
    if (want > 0) { const d = cam.position.distanceTo(p), fw = cam.getWorldDirection(_bd); want = Math.min(DG.max, want * d * Math.tan(cam.fov * Math.PI / 360) / Math.max(0.3, Math.hypot(fw.x, fw.z))); }   /* 画面上的距离 → 往上飞多少 */
    b.dg = (b.dg || 0) + (want - (b.dg || 0)) * Math.min(1, dt * DG.rate); p.y += b.dg;
  }
  const herV = [0, 0], herAt = [null, 0], crossT = (F.cross[0] + F.cross[1]) / 2;
  const enter = (Q, q) => { for (let i = 0; i <= NS; i++) { const [x, z] = bzp(Q, i / NS); _v.set(x, q[i], z).project(H.camera); if (Math.abs(_v.x) <= F.edge && Math.abs(_v.y) <= F.edge && _v.z < 1) return i; } return 0; };
  function launch(low = false) {
    const her = avoid()[0], hq = her && new THREE.Vector3(her[0], her[2], her[1]).project(H.camera), HC = F.clear.her, onHer = (Q, q, i) => { if (!hq || hq.z > 1) return 0; const [x, z] = bzp(Q, i / NS), sec = Math.max(0, i - (Q.in0 ??= enter(Q, q))) / NS * crossT; _v.set(x - herV[0] * sec, q[i], z - herV[1] * sec).project(H.camera); return Math.abs(_v.x - hq.x) < HC[0] && Math.abs(_v.y - hq.y) < HC[1] ? HC[2] : 0; };   /* E383（两位评审：白鹭压在小女孩头上）：一群有队形，航线中线擦过她、边上那只就压住她——挑航线时在她四周留得更宽。只用来挑，不决定飞不飞 */
    /* E402（第 57 轮两位评审：白鹭停在老人帽子上、贴着廊檐角和石塔尖）：行人的头、地标的顶也按那一刻走到的地方在画面上绕开——先挑得开的航线，不决定飞不飞 */
    const hV = new THREE.Vector3(), tops = avoid().slice(1).filter((q) => q[4]), HD = F.clear.head, onTop = (Q, q, i) => { if (!tops.length) return 0; const [x, z] = bzp(Q, i / NS), sec = Math.max(0, i - (Q.in0 ??= enter(Q, q))) / NS * crossT; _v.set(x - herV[0] * sec, q[i], z - herV[1] * sec).project(H.camera); if (Math.abs(_v.x) > 1.05 || Math.abs(_v.y) > 1.05) return 0; for (const [hx, hz, hy, , v] of tops) { hV.set(hx + (v[0] - herV[0]) * sec, hy, hz + (v[1] - herV[1]) * sec).project(H.camera); if (hV.z < 1 && Math.abs(_v.x - hV.x) < HD[0] && Math.abs(_v.y - hV.y) < HD[1]) return HD[2]; } return 0; };
    const AV = avoid().map(([x, z, h, w = 1]) => { const q = new THREE.Vector3(x, h, z).project(H.camera); return q.z < 1 ? [q.x, q.y, w] : null; }).filter(Boolean), nearBy = (x, y, w0 = 0) => AV.some((q) => q[2] >= w0 && Math.abs(q[0] - x) < F.clear.ndc[0] * q[2] && Math.abs(q[1] - y) < F.clear.ndc[1] * q[2]);
    const obs = obstacles(); let P = null, ys = null;
    const _w = new THREE.Vector3(), gyP = (x, z) => { const s = H.walk._top(x, z); return s ? Math.max(0, s.y) : 0; };
    const inView = (Q, q, i, w0 = 0) => { const [x, z] = bzp(Q, i / NS); _v.set(x, q[i], z).project(H.camera); if (!(Math.abs(_v.x) <= 1 && Math.abs(_v.y) <= 1 && _v.z < 1)) return 0; const by = nearBy(_v.x, _v.y, w0) ? F.clear.k : 0;   /* E103：按实测弥散圆算（post.cocPx，和着色器同一算法），不再只按屏幕上的一条带 */
      const c = H.post.cocPx(_w.set(x, Math.max(gyP(x, z) + Q.y0, q[i]), z)); return (c <= F.blurPx ? 1 : -F.blurK) - by; };   // 4e U-06：按对焦带（屏幕中部一条）算，不按画面中心方块
    let best = -Infinity; for (let k = 0; k < F.tries; k++) { const Q = plan(low, k < F.tries / 2 ? 1 : F.reachShort), q = lift(Q, obs); if (!q) continue;   /* 出口第 6 轮：后一半候选用短航线（reach × reachShort，两端仍在画面外）——花港换了摆位后整条 110 单位长的航线条条都要越过竹丛，10 秒里一群都起不来（check_life ⑪） */   // 几条候选里取「投到画面中间最多、抬得少」的（4e 补 D-08：原来只比抬升，白鹭多半在画面边上的虚化区）
      let c = 0; for (let i = 0; i <= NS; i++) c += inView(Q, q, i) - onHer(Q, q, i) - onTop(Q, q, i);
      const m = c / (NS + 1) - F.liftK * (q.reduce((a, b) => a + b, 0) / q.length - Q.y0) / Hh; if (m > best) { best = m; P = Q; ys = q; } }
    if (ys) { let c = 0; for (let i = 0; i <= NS; i++) c += inView(P, ys, i, 1); best = c / (NS + 1) - F.liftK * (ys.reduce((a, b) => a + b, 0) / ys.length - P.y0) / Hh; }   /* 野鸭、船、石塔只用来挑航线，不拿来决定飞不飞：都算进去，曲院、花港 10 秒里一群都起不来（第 48 轮自查，check_life ⑪） */
    if (!ys || best < F.minSharp) { stats.miss = (stats.miss || 0) + 1; stats.missBest = ys ? +best.toFixed(2) : null; return false; }   // 这一次找不到不碰塔寺的航线、或最好的航线也大半虚着（E103）：不飞（下一轮再来）
    const { A, M, B, y0 } = P;
    const n = Math.round(pick(r, F.size)), y = y0;
    const form = F.forms[Math.floor(r() * F.forms.length)], gk = pick(r, F.gapK);   // 4e U-06：每群换队形、间距；每只大小、扇翅相位各不同
    birds.forEach((b, i) => { b.group.visible = i < n; const j = Math.ceil(i / 2), sd = i % 2 ? 1 : -1;
      b.off = form === 'line' ? [(r() - 0.5) * span * 0.3, (r() - 0.5) * 0.4, -i * span * 1.2 * gk] : form === 'loose' ? [(r() - 0.5) * span * 3 * gk, (r() - 0.5) * F.yJit, -(i * span * 0.9 + r() * span) * gk] : form === 'cluster' ? [(r() - 0.5) * span * F.cluster.w * gk, (r() - 0.5) * F.yJit, -r() * n * span * F.cluster.d * gk] : [-sd * j * span * 0.9 * gk, (r() - 0.5) * F.yJit, -j * span * 1.1 * gk];
      b.group.scale.setScalar(pick(r, F.scaleK)); b.ph = r() * 6.28; b.dg = 0; b.per = 1 + (i - 1) * F.perJit; b.cyc = (i + r() * 0.5) * (F.flapFor + F.glideFor) / n;   /* 出口第 22 轮（乙：三只白鹭同一个姿势）：一群里扇翅和滑翔错开 */ b.gl = F.glide + ((i % 3) - 1) * F.glideStep + (r() - 0.5) * F.glideJit; });
    /* 出口第 24 轮（E234，盲认员：雷峰塔右上两只白鹭叠在一起，像四翅怪鸟）：排好队形后两两推开，至少隔 apart 个翼展 */
    for (let it = 0; it < 8; it++) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const p = birds[i].off, q = birds[j].off, dx = q[0] - p[0], dz = q[2] - p[2], d = Math.hypot(dx, dz), w = span * F.apart - d; if (w <= 0) continue; const ax = d > 0.01 ? dx / d : 1, az = d > 0.01 ? dz / d : 0; p[0] -= ax * w / 2; p[2] -= az * w / 2; q[0] += ax * w / 2; q[2] += az * w / 2; }
    /* 出口第 27 轮（E247，两位评审：远景雷峰塔两只白鹭上下相叠；E234 只按地面距离推开，镜头放平时前后两只投到同一处）：航线横穿画面，所以再按沿航向的先后排开，任意两只至少隔 track 个翼展；横向错落不动，不会排成一条线 */
    { const o = birds.slice(0, n).map((b) => b.off).sort((p, q) => q[2] - p[2]); for (let i = 1; i < o.length; i++) o[i][2] = Math.min(o[i][2], o[i - 1][2] - span * F.track * (1 + 0.35 * r())); }
    stats.sharp = +(best + F.liftK * 0).toFixed(2); stats.form = form;
    let i0 = 0;   // 从刚好在画面外的那一点起飞（不在画面里凭空出现，又很快飞进画面中间）
    for (; i0 < NS; i0++) { const [x, z] = bzp(P, (i0 + 1) / NS); _v.set(x, ys[i0 + 1], z).project(H.camera); if (Math.abs(_v.x) <= F.edge && Math.abs(_v.y) <= F.edge && _v.z < 1) break; }
    const dur = pick(r, F.cross); fl = { A, M, B, t: (i0 / NS) * dur, dur, y, n, ys, lk: 0 }; stats.flights++; return true;
  }
  function update(dt) {
    if (dt > 0) { const p = H.hero.group.position; if (herAt[0] != null && Math.hypot(p.x - herAt[0], p.z - herAt[1]) < 5) { const m = Math.min(1, dt * 2); herV[0] += ((p.x - herAt[0]) / dt - herV[0]) * m; herV[1] += ((p.z - herAt[1]) / dt - herV[1]) * m; } herAt[0] = p.x; herAt[1] = p.z; }
    const k = Math.max(0, 1 - night / F.nightOff);   // 白天 1、暮色约 1/3、夜里 0
    if (script && st.lap !== scriptedLap) { const d = ((st.s - (script.s - F.script.lead)) % layout.length + layout.length) % layout.length; if (d < 4 && !fl && k > 0) { scriptedLap = st.lap; launch(true); } }
    if (!fl) { shades.hide(); for (const b of birds) b.group.visible = false; stats.up = 0; wait -= dt; if (wait <= 0) { wait = pick(r, F.every); if (r() < k && launch() === false) wait = F.retry; } if (!fl) return; }   // 先藏再起飞（4d 是起飞后又全藏、此后不再显示：白鹭从没出现过，E065）
    fl.t += dt; const u = fl.t / fl.dur;
    if (u >= 1) { fl = null; shades.hide(); return; }
    const bz = (a, m, b, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * m + t * t * b;
    const x = bz(fl.A[0], fl.M[0], fl.B[0], u), z = bz(fl.A[1], fl.M[1], fl.B[1], u), u2 = Math.min(1, u + 0.01), x2 = bz(fl.A[0], fl.M[0], fl.B[0], u2), z2 = bz(fl.A[1], fl.M[1], fl.B[1], u2);
    const hx = x2 - x, hz = z2 - z, hl = Math.hypot(hx, hz) || 1, dx = hx / hl, dz = hz / hl, yaw = Math.atan2(-dz, dx);
    const gy = (px, pz) => { const s = H.walk._top(px, pz); return s ? Math.max(0, s.y) : 0; };
    const cam = H.camera, fw = cam.getWorldDirection(_v), fh = Math.hypot(fw.x, fw.z) || 1, cp = fh;   /* E103：群中心往焦点深度上收（见 life.json flock._虚化说明 ⑥） */
    const fzF = -_lk.copy(H.post.focus).applyMatrix4(cam.matrixWorldInverse).z, zc = -_lk.set(x, gy(x, z) + fl.y, z).applyMatrix4(cam.matrixWorldInverse).z;
    const want = Math.max(-F.lock.max, Math.min(F.lock.max, (fzF - zc) / Math.max(0.2, cp)));
    fl.lk += (want - fl.lk) * Math.min(1, dt * F.lock.rate); const lx = fw.x / fh * fl.lk, lz = fw.z / fh * fl.lk; stats.lk = +fl.lk.toFixed(1); stats.lkWant = +want.toFixed(1);
    stats.up = 0; const hs = heads();
    birds.forEach((b, i) => { b.group.visible = i < fl.n; if (i >= fl.n) { shades.update(i, b, 0, 0); return; } stats.up++;
      const [ox, oy, oz] = b.off, px = x + lx + dx * oz + -dz * ox, pz = z + lz + dz * oz + dx * ox;   // 编队偏移：oz 沿航向（往后）、ox 横向
      const yi = u * NS, i0 = Math.min(NS - 1, Math.floor(yi)), ya = fl.ys[i0] + (fl.ys[i0 + 1] - fl.ys[i0]) * (yi - i0);
      b.group.position.set(px, Math.max(gy(px, pz) + fl.y, ya) + oy + Math.sin(fl.t * 1.1 + b.ph) * 0.15, pz); b.group.rotation.set(0, yaw, 0); dodge(b, dt, hs); { const p = b.group.position; shades.update(i, { x: p.x, y: p.y, z: p.z, yaw }, span, k); }
      b.cyc += dt; const per = (F.flapFor + F.glideFor) * (b.per ?? 1), inFlap = (b.cyc % per) < F.flapFor * (b.per ?? 1);   // 扇一阵、滑一会儿
      const beat = (lag) => { const u = (((F.flap * b.cyc + (b.ph - lag) / 6.283) % 1) + 1) % 1, D = F.down; return F.amp[0] + F.amp[1] * (u < D ? Math.cos(Math.PI * u / D) : -Math.cos(Math.PI * (u - D) / (1 - D))); };   /* E298：下拍快、上抬慢；远侧翅膀错开 lag */
      const gl = b.gl ?? F.glide, near = Math.sign(b.wings[0].sd * ((cam.position.x - px) * dz * -1 + (cam.position.z - pz) * dx)) || 1; b.fk = (b.fk ?? 1) + ((inFlap ? 1 : 0) - (b.fk ?? 1)) * Math.min(1, dt * 9);   /* 扇和滑之间顺过去，不跳 */
      b.wings.forEach((w, j) => { const far = (j === 0 ? 1 : -1) * near < 0; w.hinge.rotation.x = -w.sd * lerp(gl + (far ? F.lag * 0.6 : 0), beat(far ? F.lag : 0), b.fk); });
    });
  }
  return { hurry: () => { wait = Math.min(wait, 0); }, update, setNight: (v) => { night = v; }, reset: () => { fl = null; shades.hide(); wait = pick(r, F.first); scriptedLap = -1; for (const b of birds) b.group.visible = false; }, stats, birds, shades, launch };
}
