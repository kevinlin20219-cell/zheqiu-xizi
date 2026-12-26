// 出口第 42 轮（E296，两位评审：船看不出在走、野鸭和落水的叶子四周没有水纹）：水面上会扩开的剪纸波纹。
// 一条带子两头收尖、中间最宽：张角大的是一圈水纹（留一个口，像剪开的纸环），张角小的是船尾留在水上的一道道弧。
// 半径从 r0 扩到 r1，带宽只收 thin 成，后一半从两头往中间断短到没（E312：原来越扩越细，最后剩一根发丝线）。全湖一个 InstancedMesh，一次绘制。参数在 life.json ripples。
import * as THREE from 'three';

export function createRipples(H, { RP, color, dark = color }) {
  const N = RP.max, S = 36, pos = [], idx = [];
  for (let i = 0; i <= S; i++) for (const v of [-0.5, 0.5]) pos.push((i / S) * 2 - 1, v, 0);
  for (let i = 0; i < S; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);   /* 正面朝上 */ }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); geo.setIndex(idx);
  const arc = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); arc.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aArc', arc);
  const mat = new THREE.MeshLambertMaterial({ color, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  mat.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aArc;')
    .replace('#include <begin_vertex>', 'float ra = position.x * aArc.z, rr = aArc.x + position.y * aArc.y * (1.0 - pow(abs(position.x), 4.0));\nvec3 transformed = vec3(cos(ra) * rr, 0.0, sin(ra) * rr);'); };
  mat.customProgramCacheKey = () => 'lake-ripple';
  const mesh = new THREE.InstancedMesh(geo, mat, N); mesh.count = 0; mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.name = 'lakeRipples'; H.scene.add(mesh);
  const live = [], _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _y = new THREE.Vector3(0, 1, 0);
  /** 起一道：x, z 圆心；yaw 张口方向（本地 +x）；r0 → r1 半径；w 带宽；spread 半张角（弧度）；dur 秒；vx, vz 圆心漂移。 */
  function emit(o) { if (live.length >= N) live.shift(); live.push({ yaw: 0, spread: RP.ring, vx: 0, vz: 0, dk: 1, ...o, t: 0 }); }
  /** own 这一只留下的水痕在 sec 秒里收掉（野鸭一开始转身，旧水痕就不再指着原来的方向，E321）。 */
  const fade = (own, sec) => { for (const q of live) if (q.own === own && !q.die) q.die = sec; };
  const low = () => Math.max(1, Math.min(RP.lowVee, RP.lowRef / Math.max(0.02, H.camera.matrixWorld.elements[9])));
  function update(dt) {
    const lk = RP.lowRef / Math.max(0.02, H.camera.matrixWorld.elements[9]), lw = Math.max(1, Math.min(RP.lowMax, lk)), lv = low();   /* lv：船和野鸭身后的短纸条，抬头远景俯角不到 2 度时要加宽得更多才看得见 */   /* E317：镜头压低时贴水的纸条只剩一根线，按俯角加宽（elements[9] = 俯角的正弦） */
    let n = 0; for (let i = live.length - 1; i >= 0; i--) { const q = live[i]; q.t += dt; q.x += q.vx * dt; q.z += q.vz * dt; if (q.die) q.dk -= dt / q.die; if (q.t >= q.dur || q.dk <= 0) live.splice(i, 1); }
    for (const q of live) { const k = q.t / q.dur, e = 1 - (1 - k) * (1 - k); _m.compose(_p.set(q.x, RP.y, q.z), _q.setFromAxisAngle(_y, q.yaw), _s); mesh.setMatrixAt(n, _m); arc.setXYZ(n, q.r0 + (q.r1 - q.r0) * e, q.w * (q.flat ? lv : lw) * Math.min(1, k * 8) * (1 - RP.thin * k) * q.dk, q.spread * (0.4 + 0.6 * q.dk) * (k < 0.5 ? 1 : 1 - ((k - 0.5) / 0.5) ** 2)); n++; }
    mesh.count = n; if (n) { mesh.instanceMatrix.needsUpdate = true; arc.needsUpdate = true; }
  }
  const c0 = new THREE.Color(color), c1 = new THREE.Color(dark);
  return { emit, fade, low, update, setNight: (k) => mat.color.copy(c0).lerp(c1, k), reset: () => { live.length = 0; mesh.count = 0; }, live, mesh };
}
