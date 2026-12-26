// 飞鸟的软影（E328 / E335，两位评审：离地的麻雀、白鹭看不到影子，像贴在画面上）：鸟小、离地高，真阴影被柔化没了，
// 补一片软影落在主光的另一侧，越高越淡、越散。麻雀和白鹭共用；参数在 life.json（sparrows.shade / flock.shade）。
import * as THREE from 'three';

let tex = null, geo = null;
/* 展翅的鸟影：身子顺着 x（鸟头 +x），两翼往后掠；边缘是软的（第 48、49 轮两位评审：连拍里鸟影是一团圆斑，看不出是谁的） */
const softTex = () => { if (tex) return tex; const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); x.filter = 'blur(4px)'; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(N * 0.5, N * 0.5, N * 0.3, N * 0.075, 0, 0, 6.2832); x.fill();
  for (const s of [-1, 1]) { x.beginPath(); x.moveTo(N * 0.64, N * 0.5); x.quadraticCurveTo(N * 0.62, N * (0.5 + s * 0.24), N * 0.44, N * (0.5 + s * 0.42)); x.quadraticCurveTo(N * 0.34, N * (0.5 + s * 0.3), N * 0.38, N * 0.5); x.closePath(); x.fill(); } return (tex = new THREE.CanvasTexture(c)); };

/** 建 n 片软影。update(i, 鸟, 鸟身宽, 这一帧的浓度 0–1)：鸟 = { x, y, z, yaw }；浓度 0 就藏起来。 */
export function createShades(H, { n, SH, color, groundY, root, name }) {
  geo ??= new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const list = Array.from({ length: n }, () => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, map: softTex(), transparent: true, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.visible = false; m.name = name; m.renderOrder = 998;   /* 和小女孩脚下的接触影一样放到地面之后画：原来排在前面，被地面盖掉 */ root.add(m); return m; }), l = new THREE.Vector3();
  return { list, hide: () => { for (const m of list) m.visible = false; },
    update(i, b, w, on) { const m = list[i], h = on > 0 ? b.y - groundY(b.x, b.z) : 0, v = h > 0 ? l.set(b.x, b.y, b.z).project(H.camera) : l.set(0, 0, 0), out = Math.max(Math.abs(v.x), Math.abs(v.y)), k = Math.min(1, h / SH.from) * Math.max(0, 1 - h / SH.top) * on * Math.max(0, Math.min(1, (1.08 - out) / 0.1));   /* 鸟在画面外就不留影子（第 48 轮两位评审：地上一块找不到主人的圆影） */  if (k <= 0.01) { m.visible = false; return; }
      const K = H.lights.key; l.copy(K.position).sub(K.target.position).normalize(); const hl = Math.hypot(l.x, l.z) || 1, u = Math.min(h / Math.max(SH.minUp, l.y), SH.near ? SH.near / hl : 1e9), x = b.x - l.x * u, z = b.z - l.z * u, r = w * SH.r * (1 + h * SH.grow);
      m.visible = true; m.position.set(x, groundY(x, z) + 0.06, z); m.rotation.y = b.yaw; m.scale.set(r * SH.long, 1, r); m.material.opacity = SH.op * k; } };
}
