// 合并绘制（2026-12-11，关卡 3，用户定"先改合并绘制"）
// 立定、静止的图集纸件（同一变体共用印刷和轮廓）收进按「变体 × 部件」分的 InstancedMesh：
// 一款一次绘制，原件从场景和铰链表里摘掉（不再每帧算铰链、摆动、矩阵）。
// 风吹摆动在显卡上算（paperkit-3d.injectSway，与 windSway 同一公式），所以收进来看不出区别。
// 件要动（折平让视线、走远折回、整块卸掉）之前先 unbake：实例删掉，原件放回场景和铰链表，照原来的动画走。
import * as THREE from 'three';
import { PAPER_SWAY, PAPER_FLOAT, PAPER_NOD, PAPER_HANG, PAPER_HANG_Z, paperFloat, injectSway, cloneMaterial } from '../papercraft/lib/paperkit-3d.js';

export const BATCH = { cap0: 64, sway: 1.6 };   // 初始容量（满了翻倍）；摆幅系数与 harness.step 一致（1.6 × swayAmp 度）

/** 浮件的原件（没收进合并绘制时）：和显卡同一条曲线，按立起程度淡入（躺平的不漂）。t = null：放回原位（收进去之前）。 */
const _fl = { dx: 0, roll: 0 };
export function floatPose(h, t) {
  const card = h.pivot.children[0]; if (!card) return; h.fl0 ??= [card.position.x, card.rotation.z];
  if (t == null) { card.position.x = h.fl0[0]; card.rotation.z = h.fl0[1]; card.rotation.y = 0; if (h.fl0[3] != null) card.position.z = h.fl0[3]; return; }
  paperFloat(t, h.x, h.z, _fl, h.lake.swim || 0); const k = Math.max(0, Math.min(1, h.p));
  card.position.x = h.fl0[0] + _fl.dx * k * card.scale.x; card.position.z = (h.fl0[3] ??= card.position.z) + (_fl.dz || 0) * k; card.rotation.z = h.fl0[1] + _fl.roll * k; card.rotation.y = k < 0.95 ? (Math.cos(_fl.yaw) < 0 ? Math.PI : 0) : _fl.yaw;
}
/** 垂条的顶点（E297）：离本列冠顶越远摆得越多，树干那一条不动；相邻几束相位错开。g：卡片坐标下的几何。 */
function hangAttr(g, HG) {
  const p = g.attributes.position, n = p.count, N = 24; let x0 = 1e9, x1 = -1e9, h = 0; const X = (i) => p.getX(i) + p.getZ(i);
  for (let i = 0; i < n; i++) { x0 = Math.min(x0, X(i)); x1 = Math.max(x1, X(i)); h = Math.max(h, p.getY(i)); }
  const col = (x) => Math.max(0, Math.min(N - 1, Math.floor((x - x0) / (x1 - x0 + 1e-6) * N))), top = new Float32Array(N), a = new Float32Array(n * 2); let tx = 0, tn = 0;
  for (let i = 0; i < n; i++) { const y = p.getY(i), c = col(X(i)); top[c] = Math.max(top[c], y); if (y < 0.03 * h) { tx += X(i); tn++; } } tx = tn ? tx / tn : 0;
  const soft = top.map((_, c) => { let s = 0, w = 0; for (let d = -2; d <= 2; d++) { const v = top[c + d]; if (v > 0) { const k = 3 - Math.abs(d); s += v * k; w += k; } } return w ? s / w : top[c]; }), topAt = (x) => { const f = Math.max(0, Math.min(N - 1, (x - x0) / (x1 - x0 + 1e-6) * N - 0.5)), a = Math.floor(f), b = Math.min(N - 1, a + 1); return soft[a] + (soft[b] - soft[a]) * (f - a); };   /* E405（两位评审：有一根柳条忽粗忽细）：冠顶高度逐列一格一跳，一根柳条跨着两列，左右半边摆的幅度不一样，就被拉宽 */
  for (let i = 0; i < n; i++) { const x = X(i), y = p.getY(i), k = Math.max(0, Math.min(1, (topAt(x) - y) / (HG.len * h))), d = Math.abs(x - tx) / h, m0 = Math.max(0, Math.min(1, (d - HG.trunk[0]) / (HG.trunk[1] - HG.trunk[0]))), up = Math.max(0, Math.min(1, (y / h - HG.trunkY) / HG.trunkUp)), m = m0 + (1 - m0) * up * up * (3 - 2 * up);   /* E396：树干从 trunkY 往上渐渐放开；原来一刀切，摆得大时树干中段折一道 */  a[i * 2] = k * m * Math.max(0, Math.min(1, (y / h - HG.root[0]) / (HG.root[1] - HG.root[0]))); a[i * 2 + 1] = x / h * HG.phase; }
  g.setAttribute('aHang', new THREE.BufferAttribute(a, 2));
}

/** 不走合并绘制的垂条（长廊边那几株柳）：几何带上 aHang，材质加 PAPER_HANG_SOLO，和湖里的柳同一套摆法。 */
export function hangSolo(root, HG) {
  root.traverse((o) => { if (!o.isMesh || !o.geometry.attributes.normal) return; o.geometry = o.geometry.clone(); hangAttr(o.geometry, HG); for (const m of [].concat(o.material)) { m.defines = { ...(m.defines || {}), PAPER_HANG_SOLO: '' }; m.needsUpdate = true; } });   /* 直接改材质、不复制：入夜的发光开关还指着原来的材质；没有 aHang 的件读到 0，不受影响 */
}

export function createLakeBatch(H, { heroHeight, chunk = 48, float = null, hang = null }) {
  if (float) { PAPER_FLOAT.value.set(float.go, float.turn, float.roll, float.hz); PAPER_NOD.value.set(...float.nod); }
  const hangRe = hang ? new RegExp(hang.kinds) : null; if (hang) PAPER_HANG.value.set(hang.tip * heroHeight, hang.hz[0], hang.hz[1], hang.fadeIn), PAPER_HANG_Z.value = hang.depth;
  PAPER_SWAY.k.value = 0.6 / heroHeight;
  const depthMat = new THREE.MeshDepthMaterial();
  depthMat.onBeforeCompile = injectSway; depthMat.customProgramCacheKey = () => 'papercraft-sway-depth';
  const pools = new Map();                          // 「地块|变体|部件|姿态|序号」→ 池（按地块分：整块能被视锥剔除，屏幕外的地块不画，阴影也不画）
  const geos = new Map();                           // 「变体|部件|姿态|序号」→ 卡片坐标下的几何（各地块的池共用顶点缓冲）
  // 实例网格用材质的副本（纹理共用、不新增贴图）：同一个材质同时给普通网格和实例网格用，three 每次绘制都要换程序、重算参数（实测 getParameters 占一帧 6%、走路卡顿）
  const twin = new Map(), glowTwins = [], dimTwins = [];
  const twinOf = (m) => { let c = twin.get(m); if (!c) { c = cloneMaterial(m); twin.set(m, c); if (m.emissiveMap) glowTwins.push([m, c]); if (m.userData.nightDim) dimTwins.push([m, c]); } return c; };
  const _inv = new THREE.Matrix4(), _rel = new THREE.Matrix4();
  let baked = 0, refused = 0, slept = 0, handoffs = 0;   // handoffs：实例拆回原件的次数（评审 M5：走路时件确实经历了换手）

  class Pool {
    constructor(src, mat) { const geo = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(src.attributes)) geo.setAttribute(k, a); geo.setIndex(src.index); for (const gr of src.groups) geo.addGroup(gr.start, gr.count, gr.materialIndex);
      this.geo = geo; this.mat = mat; this.n = 0; this.recs = []; this.mesh = null; this.grow(BATCH.cap0); }
    grow(cap) {
      const old = this.mesh, m = new THREE.InstancedMesh(this.geo, this.mat, cap);
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      const sw = new THREE.InstancedBufferAttribute(new Float32Array(cap), 1); this.geo.setAttribute('aSway', sw);
      const sp = new THREE.InstancedBufferAttribute(new Float32Array(cap), 1);   // 4d D-15：每件一个风摆相位（同 harness 的 h.windPh），同种树不齐步
      if (old) { m.instanceMatrix.array.set(old.instanceMatrix.array); sw.array.set(old.geometry.getAttribute('aSway').array.subarray(0, Math.min(old.count, cap))); sp.array.set(this.sp.array.subarray(0, Math.min(old.count, cap))); H.scene.remove(old); old.dispose(); }
      this.geo.setAttribute('aSwayPh', sp); this.sw = sw; this.sp = sp;
      const lv = new THREE.InstancedBufferAttribute(new Float32Array(cap * 2), 2); if (old) lv.array.set(this.lv.array.subarray(0, Math.min(old.count, cap) * 2)); this.geo.setAttribute('aLive', lv); this.lv = lv;   /* [收进时刻, 游幅 × 头朝向] */
      m.count = this.n; m.castShadow = m.receiveShadow = true; m.customDepthMaterial = depthMat; m.name = 'lakeBatch';
      this.mesh = m; H.scene.add(m);
    }
    add(matrix, amp, rec, ph = 0, swim = 0) {
      if (this.n >= this.mesh.instanceMatrix.count) this.grow(this.mesh.instanceMatrix.count * 2);
      const i = this.n++;
      this.mesh.setMatrixAt(i, matrix); this.sw.array[i] = amp; this.sp.array[i] = ph; this.lv.array[i * 2] = PAPER_SWAY.t.value; this.lv.array[i * 2 + 1] = swim; this.recs[i] = rec; rec.pool = this; rec.i = i;
      this.dirty();
    }
    remove(rec) {
      const i = rec.i, last = --this.n;
      if (i !== last) {
        const a = this.mesh.instanceMatrix.array; a.copyWithin(i * 16, last * 16, last * 16 + 16);
        this.sw.array[i] = this.sw.array[last]; this.sp.array[i] = this.sp.array[last]; this.lv.array.copyWithin(i * 2, last * 2, last * 2 + 2); const mv = this.recs[last]; this.recs[i] = mv; mv.i = i;
      }
      this.recs.length = this.n; rec.pool = null;
      this.dirty();
    }
    dirty() { const m = this.mesh; m.count = this.n; m.visible = this.n > 0; m.instanceMatrix.needsUpdate = true; this.sw.needsUpdate = true; this.sp.needsUpdate = true; this.lv.needsUpdate = true; m.boundingSphere = null; m.boundingBox = null; }
  }

  // 一件的所有网格（十字插片的半片也算），变换到卡片自身坐标（卡片的缩放不算进去，放进实例矩阵）
  function partsOf(h) {
    const card = h.pivot.children[0], out = [];
    card.updateMatrixWorld(true); _inv.copy(card.matrixWorld).invert();
    card.traverse((o) => { if (o.isMesh && o.visible) out.push(o); });
    return { card, meshes: out };
  }

  /** 收进合并绘制；不合适（不是图集件、轮廓和同款对不上）返回 false，原件照旧。
   *  看不见的件（收起的、远处平躺的）任何种类都"睡"：摘出场景和铰链表，不建实例（h.bk = []）。
   *  看得见的图集件：立定（p = 1，带显卡摆动）或平躺（p = 0，不摆）两种姿态各一套实例。 */
  function bake(h) {
    if (h.bk) return false;
    if (!h.group.visible || (h.lake?.rise && h.p <= 0)) { h.bk = [];   /* rise：从纸面里升起来的立体件（房子），没升起时整件在纸面以下，不用画 */ h.group.parent?.remove(h.group); slept++; return true; }
    if (!h.lake || !h.lake.k || h.lake.own) { h.noBake = true; return false; }
    const up = h.p >= 1;
    if (h.lake.float) floatPose(h, null);
    h.sway = 0; h.update(0);                               // 立定、无风的姿态（摆动交给显卡）
    h.group.updateMatrixWorld(true);
    const { card, meshes } = partsOf(h);
    const g0 = h.lake.k + '|' + (h.lake.part || 'm') + (up ? '|u|' : '|f|'), c0 = chunk === Infinity ? '' : Math.floor(h.lake.x / chunk) + ',' + Math.floor(h.lake.z / chunk) + '|';   // chunk = Infinity：全湖一个池（按地块分池时 draw call 多 3 倍，uniform 写入的垃圾随之多，12-12 实测）
    const recs = [];
    for (let r = 0; r < meshes.length; r++) {
      const o = meshes[r], gk = g0 + r, key = c0 + gk;
      let pool = pools.get(key);
      if (!pool) {
        let g = geos.get(gk);
        if (!g) {
          _rel.multiplyMatrices(_inv, o.matrixWorld);
          g = o.geometry.clone(); g.applyMatrix4(_rel);
          for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'aFace'].includes(name)) g.deleteAttribute(name);
          g.userData.src = o.geometry.attributes.position.count; if (up && hangRe && hangRe.test(h.lake.k)) hangAttr(g, hang); geos.set(gk, g);
        }
        pool = new Pool(g, Array.isArray(o.material) ? o.material.map(twinOf) : twinOf(o.material)); pool.src = g.userData.src; pools.set(key, pool);
      }
      if (pool.src !== o.geometry.attributes.position.count) { refused++; for (const rc of recs) rc.pool.remove(rc); return false; }
      const rec = { h }; pool.add(card.matrixWorld, up ? (h.lake.float ? -Math.max(1e-3, BATCH.sway * (h.swayAmp || 0)) : BATCH.sway * (h.swayAmp || 0)) : 0, rec, h.windPh || 0, up && h.lake.float ? h.lake.swim || 0 : 0); recs.push(rec);
    }
    h.bk = recs; h.group.parent?.remove(h.group); baked++;
    return true;
  }
  /** 拆回原件（要动之前）：put = 放回场景和铰链表。 */
  function unbake(h, put = true) {
    if (!h.bk) return false;
    if (h.bk.length) { baked--; handoffs++; } else slept--;
    for (const rc of h.bk) rc.pool.remove(rc);
    h.bk = null;
    if (put) { H.scene.add(h.group); H.hinges.push(h); }
    return true;
  }
  /** 一批件从铰链表里摘掉（原地过滤：harness 持有同一个数组）。 */
  function dropHinges(set) {
    if (!set.size) return;
    const hs = H.hinges; let j = 0;
    for (let i = 0; i < hs.length; i++) if (!set.has(hs[i])) hs[j++] = hs[i];
    hs.length = j;
  }
  const settled = (h) => !h.bk && !h.pending && h.spring.atRest && (!h.group.visible || (!h.noBake && (h.p >= 1 || h.p <= 0)));
  /** 开场预编译：实例网格用到的着色器程序（每种材质参数组合 + 阴影深度）开场就编好。
   *  走路途中第一次遇到新组合时，显卡进程编译要 70–120 ms，同一帧的画布操作（印地面块）全得等它（实测 3 次卡顿 = 3 个新程序）。 */
  let warm = null;
  const sig = (m) => [m.type, !!m.map, !!m.normalMap, !!m.emissiveMap, !!m.alphaMap, m.alphaTest, m.side, m.shadowSide, m.transparent, m.vertexColors, m.fog, m.toneMapped, m.flatShading, Object.keys(m.defines || {}), m.customProgramCacheKey()].join();
  const seen = new Set(), had = new Set();          // 已经预热过的：合并绘制用的材质版本 / 原件的材质版本
  let warmAt = { x: 0, z: 0 }, warmGeo = null, warmUni = null;
  /** three 的投影全用同一个深度材质，换正反面、有没有贴图时不马上换程序，要等别的参数变了才换——哪一帧编、编哪种全看绘制的先后。这里每种组合自己留一份（材质一直在，程序就不会被回收）。 */
  const depthOf = new Map();
  const ownDepth = (m) => { const k = [m.shadowSide ?? m.side, !!m.map].join(); let d = depthOf.get(k); if (!d) depthOf.set(k, d = new THREE.MeshDepthMaterial()); return d; };
  const later = (list) => { if (list.length) warm = { tmp: [...(warm ? warm.tmp : []), ...list], frames: 0, at: H.renderer.info.render.frame }; };   // 跟正常的帧一起画（走后期那条路：输出色彩空间与实际一致），画过两帧再摘掉
  /** 合并绘制用的那一版（实例网格 + 摆动的投影）。 */
  function takeTwin(m, out) { if (!m || !m.isMaterial) return; const k = sig(m); if (seen.has(k)) return; seen.add(k);
    const im = new THREE.InstancedMesh(warmGeo, twinOf(m), 1); im.setMatrixAt(0, new THREE.Matrix4().makeTranslation(warmAt.x, 1, warmAt.z));
    im.castShadow = im.receiveShadow = true; im.customDepthMaterial = depthMat; im.frustumCulled = false; H.scene.add(im); out.push(im); }
  /** 原件那一版：roots 底下每种材质版本放一个缩小的替身（几何、材质都共用）。twin：这些件立定后会收进合并绘制，那一版也预热。
   *  E354、E364、E419：同一类毛病三次都是名单漏了件，所以名单不再手写——开场在场景里的、预建过的，整棵传进来按版本去重。 */
  function warmRoots(roots, twin = false) {
    const out = [], all = []; for (const r of roots) r.traverse((o) => { if ((o.isMesh && o.name !== 'lakeBatch' && o.geometry) || o.isSprite) all.push(o); });
    for (const o0 of all) { let o = o0; if (warmUni && o.isMesh && !o.isInstancedMesh && Array.isArray(o.material)) { o = new THREE.Mesh(o0.geometry, o0.material); o.castShadow = o0.castShadow; o.receiveShadow = o0.receiveShadow; o.customDepthMaterial = o0.customDepthMaterial; warmUni(o); }   /* 三面并成一次绘制是摆放时才做的：先在替身上做一遍，预热的才是真正要画的那一版 */
      const ms = [].concat(o.material); if (twin && o.isMesh && !o.isInstancedMesh) for (const m of ms) if (m.type === 'MeshLambertMaterial' && !m.transparent) takeTwin(m, out);
      const k = ms.map(sig).join('|') + (o.isSprite ? 'S' : Object.keys(o.geometry.attributes)) + o.castShadow + o.receiveShadow + (o.customDepthMaterial ? sig(o.customDepthMaterial) : '') + (o.isInstancedMesh ? 'I' + !!o.instanceColor : ''); if (had.has(k)) continue; had.add(k);
      const m = o.isSprite ? new THREE.Sprite(o.material) : o.isInstancedMesh ? new THREE.InstancedMesh(o.geometry, o.material, 1) : new THREE.Mesh(o.geometry, o.material); if (o.isInstancedMesh) { m.setMatrixAt(0, new THREE.Matrix4()); if (o.instanceColor) m.setColorAt(0, new THREE.Color()); } m.position.set(warmAt.x, 0.5, warmAt.z); m.scale.setScalar(0.001);
      if (!o.isSprite) { m.castShadow = o.castShadow; m.receiveShadow = o.receiveShadow; m.customDepthMaterial = o.customDepthMaterial || (o.castShadow && !ms[0].alphaTest ? ownDepth(ms[0]) : undefined); } m.frustumCulled = false; m.dispose = () => {}; H.scene.add(m); out.push(m); }
    later(out); return out.length;
  }
  /** nodes：整栋搭建的样板（房子、店家、墙），整栋先画两帧；loose：单独画的零件和场景里现有的；built：预建过又拆下来的地标件。 */
  function prewarm(K, at, nodes = [], loose = [], built = [], uni = null) {
    const tmp = []; warmAt = at; warmUni = uni; warmGeo = new THREE.PlaneGeometry(1, 1); warmGeo.setAttribute('aSway', new THREE.InstancedBufferAttribute(new Float32Array(1), 1));
    const take = (m) => takeTwin(m, tmp);
    for (const k in K) { const d = K[k]; if (!d || d.print) continue; [].concat(d.mat || []).forEach(take); if (d.back) [].concat(d.back.mat || []).forEach(take); }
    for (const n of nodes) { n.traverse((o) => { if (o.isMesh) [].concat(o.material).forEach(take); }); const w = new THREE.Group(); w.position.set(at.x, 0.5, at.z); w.scale.setScalar(0.001); w.add(n); w.traverse((o) => { if (o.isMesh) { o.userData.cullWas = o.frustumCulled; o.frustumCulled = false; } }); w.dispose = () => { n.traverse((o) => { if (o.isMesh) o.frustumCulled = o.userData.cullWas; }); w.remove(n); }; H.scene.add(w); tmp.push(w); }
    { const map = [...twin.keys()].find((m) => m.map)?.map; for (const side of [THREE.FrontSide, THREE.BackSide, THREE.DoubleSide]) for (const mp of [null, map]) { const mat = new THREE.MeshLambertMaterial({ side, map: mp }), m = new THREE.Mesh(warmGeo, mat);
      m.position.set(at.x, 0.5, at.z); m.scale.setScalar(0.001); m.castShadow = true; m.frustumCulled = false; m.customDepthMaterial = ownDepth(mat); m.dispose = () => mat.dispose(); H.scene.add(m); tmp.push(m); } }
    later(tmp); warmRoots(loose); warmRoots([...nodes, ...built], true);
    const R = H.renderer; for (let i = 0; i < 6 && warm; i++) { R.setRenderTarget(H.post.rtScene); R.render(H.scene, H.camera); warmStep(); } R.setRenderTarget(null);   /* 当场画完，不拖到游戏里（拖出去的那一帧实测 35 ms）；画到后期的中间画布上，输出格式和平时一样 */
    return seen.size + had.size;
  }
  let again = false;
  function warmStep() { if (!warm) return; const f = H.renderer.info.render.frame; if (f === warm.at) return; warm.at = f;   /* 数真正画过的帧：开场会连推几步才画一次 */
    if (++warm.frames === 1) for (const d of depthOf.values()) d.needsUpdate = true;   /* 头一帧画投影时 three 还没数出场上几盏灯，编的是「0 盏灯」那一版，用不上：第二帧再编一次 */
    if (warm.frames < 2) return; for (const im of warm.tmp) { H.scene.remove(im); im.dispose(); } warm = null; if (!again) { again = true; warmRoots([H.scene]); } }   /* 彩蛋这类件开场头一两帧才放进场景、并成一次绘制：第一遍完了再扫一遍，只补新出现的版本 */
  return {
    bake, unbake, dropHinges, settled, pools, prewarm, warmRoots,
    setTime(t) { PAPER_SWAY.t.value = t; for (const h of H.hinges) if (h.lake && h.lake.float) floatPose(h, t);   /* 浮件没收进来的（正在立起 / 折倒）*/ warmStep(); for (const [m, c] of glowTwins) c.emissiveIntensity = m.emissiveIntensity; for (const [m, c] of dimTwins) c.color.copy(m.color); },   // 夜里灯窗亮度跟原件走
    stats: () => ({ baked, slept, refused, handoffs, pools: pools.size, instances: [...pools.values()].reduce((n, p) => n + p.n, 0) }),
  };
}
