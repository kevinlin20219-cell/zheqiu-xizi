// 光线：把 src/config/lighting.json 换算成技能 harness 的 mood 对象。
// 主光方位跟着镜头走（规格第 17 节改造 #6）：在镜头轴线左侧 keyAzimuthLeftDeg、略朝向镜头，仰角按时段。
// harness 约定：harness yaw=0 时镜头在看点的 +z 一侧、朝 −z 看；屏幕左 = (−cos y, sin y)，镜头一侧 = (sin y, cos y)。

/** 主光方向（指向光源的单位向量，世界坐标 [x, y, z]）。harnessYawDeg 用 layout.harnessView(s).yaw。 */
export function keyDir(harnessYawDeg, azLeftDeg, elevationDeg) {
  const y = harnessYawDeg * Math.PI / 180, a = azLeftDeg * Math.PI / 180, e = elevationDeg * Math.PI / 180;
  const left = [-Math.cos(y), Math.sin(y)], back = [Math.sin(y), Math.cos(y)];
  const hx = left[0] * Math.sin(a) + back[0] * Math.cos(a), hz = left[1] * Math.sin(a) + back[1] * Math.cos(a);
  const c = Math.cos(e);
  return [hx * c, Math.sin(e), hz * c];
}

/** lighting.json 的 moods 叠上 scenes[scene] 的同名覆盖（post 逐键合并）；scenes[scene] 里 moods 没有的新时段用 base 指定从哪一组改起。关卡 4（4a）：湖景的光照改动只放在 scenes.lake，
 *  关卡 1 冻结样张 testcard2 和样品册仍读原 moods（决策日志 12-19）。 */
export function moodTable(LT, scene) {
  const over = (scene && LT.scenes && LT.scenes[scene]) || {}, out = {};
  for (const k of new Set([...Object.keys(LT.moods), ...Object.keys(over).filter((q) => /^[a-z]+$/.test(q) && q !== 'schedule')])) {
    const m = LT.moods[k] || LT.moods[over[k].base], o = over[k] || {};
    out[k] = { ...m, ...o, post: { ...(m.post || {}), ...(o.post || {}) } }; delete out[k].base;
  }
  return out;
}

/** lighting.json → { golden, dusk, night } 三个 harness mood 对象（主光方向按 harnessYawDeg；scene 见 moodTable）。 */
export function moodsFor(LT, harnessYawDeg, scene = null) {
  const out = {};
  for (const [k, m] of Object.entries(moodTable(LT, scene))) {
    const o = { key: m.key, ki: m.ki, fill: m.fill, fi: +(m.ki * m.fillRatio).toFixed(4), sky: m.sky, skyG: m.skyG, si: m.si, leak: m.leak,
      dir: keyDir(harnessYawDeg, LT.keyAzimuthLeftDeg, m.elevationDeg), post: { ...m.post, haze: m.haze } };
    for (const opt of ['wrap', 'glow', 'lamp']) if (m[opt] != null) o[opt] = m[opt];
    out[k] = o;
  }
  return out;
}

/** 按进度取光线：schedule = [[进度 %, 时段], …]（升序），相邻两帧之间线性混；返回 [a, b, k]（给 H.mixMood）。 */
export function moodAtProgress(schedule, p) {
  if (p <= schedule[0][0]) return [schedule[0][1], schedule[0][1], 0];
  for (let i = 1; i < schedule.length; i++) if (p <= schedule[i][0]) { const [p0, a] = schedule[i - 1], [p1, b] = schedule[i]; return [a, b, p1 > p0 ? (p - p0) / (p1 - p0) : 1]; }
  const z = schedule[schedule.length - 1][1]; return [z, z, 0];
}
