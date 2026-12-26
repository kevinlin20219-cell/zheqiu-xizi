// B 版通用件：papertrails 图集子集（src/assets/papertrails/，MIT，见该目录 README / LICENSE）。
// sprite(name, height) 返回 { pts, paint }：pts = 图集自带轮廓（归一化、y 向上）按高度缩放、底边居中；
// paint 把图集里的那块画到卡片上（再由 withRim 加奶油切边，printCard 加深色切口线）。
import { trace as traceOutline } from './traceCache.js';
const BASE = new URL('../assets/papertrails/', import.meta.url);

const loadImg = (file) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = new URL(file, BASE).href; });
/** set：'generic'（B 版测试纸卡用的 16 张子集）| 'atlas'（完整图集 183 张，关卡 3 通用件，用户 2026-12-09 定）。 */
export async function loadAtlas(set = 'generic', P2 = null) {   // 给了 P2 才能用 opts.trace
  const [meta, img] = await Promise.all([fetch(new URL(set + '.json', BASE)).then((r) => r.json()), loadImg((set === 'atlas' ? 'atlas-derim' : set) + '.webp')  /* 出口第 14 轮：去掉奶油描边的那一份（tools/derim_atlas.py 从 atlas.webp 生成） */]);
  const S = meta.sprites;
  // opts.crop：裁掉底部这一比例（鸭子：腿在水下，评审"像站在水面上"）；opts.filter：canvas 滤镜
  // （默认略降饱和，评审：B 版灌木黄绿太艳、接近游戏绿）。height 指裁剪后的高度。
  // opts.mirror：左右镜像（同一张图出第二个变体）
  // opts.trace：轮廓不用图集自带的粗多边形，而是从图片透明度重新描（评审第 3 轮：蕨的切线是直线折段加尖刺，没贴着画走）
  // opts.holes：内部透空（亭子拱洞、长椅靠背缝）剪穿卡片；值 = 最小面积（单位²），0 = 不剪（3c，2026-12-10）
  // opts.tint：[[y0, y1, filter], …] 只在卡片高度 y0–y1（占高度比例）这一段换滤镜（亭子换黛瓦屋顶）
  // opts.stretch：[v0, v1, k] 精灵高度 v0–v1 这一段（从底往上的比例）竖向拉长 k 倍，再整体缩回 height（把路灯、路牌的柱子拉长：
  //   盲认把矮柱宽板读成"キ"字、把路灯读成字母 r / y，3c-1 剪影）；用了就强制从图片描轮廓，不能和 crop 同用
  // opts.under / opts.over：(g, w, h) 在精灵下面 / 上面补画（卡片坐标，y 向上，底边居中；w、h = 原图宽、高对应的单位数，拉长段以下 y = v·h），轮廓和镂空一起描（石灯笼补实底拱、亭子加翘角）
  // opts.decor：(P, T) 只在印刷时跑（不参与描轮廓）：在原图上加印刷层；T = { X(u), Y(v) 原图坐标 → 卡片坐标, w, h, redraw(poly, filter) 局部换色, layer(poly, filter, opts) 局部重画成一层剪纸 }
  // opts.cut：[[u0, v0, u1, v1], …] 按原图比例坐标剪穿的矩形孔（石灯笼火袋窗格：盲认两次把实心灯笼读成张臂小人）
  function sprite(name, height, { crop = 0, filter = 'saturate(0.86) brightness(0.97)', mirror = false, trace = false, holes = 0, tint = null, stretch = null, under = null, over = null, cut = null, decor = null } = {}) {
    const s = S[name];
    if (!s) throw new Error(`图集里没有 ${name}`);
    if (stretch && crop) throw new Error(`${name}：stretch 不能和 crop 同用`);
    const [sx, sy, sw, sh] = s.rect;
    const segs = stretch ? [[0, stretch[0], 1], [stretch[0], stretch[1], stretch[2]], [stretch[1], 1, 1]] : null;
    const ph = segs ? segs.reduce((t, [a, b, k]) => t + (b - a) * k, 0) : 1;   // 拉长后的高度（以原图高为 1）
    const h = height / (1 - crop) / ph;   // 原图高 1 对应的单位数
    const w = h * (sw / sh);
    const custom = !!(segs || under || over);
    const put = (g) => {
      g.save();
      if (mirror) g.scale(-1, 1);
      if (under) under(g, w, h);
      if (segs) {
        let y = 0;
        for (const [a, b, k] of segs) {
          const yh = (b - a) * k * h;
          const srcY = sy + sh * (1 - b);
          const srcH = sh * (b - a);
          const lap = b < 1 ? 0.004 * height : 0;   // 上下两段叠一点，接缝不露透明细线
          g.save();
          g.translate(-w / 2, y + yh + lap);
          g.scale(w / sw, -(yh + lap) / srcH);
          g.drawImage(img, sx, srcY, sw, srcH, 0, 0, sw, srcH);
          g.restore();
          y += yh;
        }
      } else {
        g.save();
        g.translate(-w / 2, h * (1 - crop));
        g.scale(w / sw, -h / sh);   // 卡片坐标 y 向上；图片 y 向下
        g.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
        g.restore();
      }
      if (over) over(g, w, h);
      g.restore();
    };
    const W = w, Hb = h * ph;   // 外框：拉长后的宽高
    let pts = clipBelow(s.outline, crop).map(([u, v]) => [(u - 0.5) * w, (v - crop) * h]);
    if (custom && P2) pts = traceOutline(put, { w: W * 1.08, h: Hb * 1.08, res: Math.min(160, sh / h), simplify: 1.0, name: name + (mirror ? '-m' : '') + '-c' }).pts;
    else if (trace && P2 && !crop) pts = traceOutline((g) => { g.save(); if (mirror) g.scale(-1, 1); g.translate(-w / 2, h); g.scale(w / sw, -h / sh); g.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh); g.restore(); },
      { w: w * 1.08, h: h * 1.06, res: Math.min(160, sh / h), simplify: 1.0, name: name + (mirror ? '-m' : '') }).pts;   // 旧件：绘制指令保持原样，轮廓缓存照旧命中
    else if (mirror) pts = pts.map(([x, y]) => [-x, y]).reverse();
    const redraw = (g, poly, f) => {   // 只在原图多边形 poly（u, v）里按滤镜 f 重画一遍原图（换局部颜色）
      g.save();
      g.beginPath();
      poly.forEach(([u, v], i) => (i ? g.lineTo(mx(u), mapV(v)) : g.moveTo(mx(u), mapV(v))));
      g.closePath();
      g.clip();
      g.filter = f;
      put(g);
      g.restore();
    };
    const mapV = (v) => {   // 原图 v → 卡片 y（算上拉长段）
      if (!segs) return (v - crop) * h;
      let y = 0;
      for (const [a, b, k] of segs) {
        y += (Math.min(Math.max(v, a), b) - a) * k * h;
      }
      return y;
    };
    const mx = (u) => (mirror ? -1 : 1) * (u - 0.5) * w;
    const paint = (P) => {
      const { g } = P;
      g.save();
      g.filter = filter;
      put(g);
      g.restore();
      for (const [y0, y1, f] of tint || []) {
        g.save();
        g.beginPath();
        g.rect(-W, y0 * height, W * 2, (y1 - y0) * height);
        g.clip();
        g.filter = f;
        put(g);
        g.restore();
      }
      const layer = (poly, f, o = {}) => P.layer((mg) => redraw(mg, poly, f), '#000', o);   // 原图一块区域重画成一层剪纸（亮边、远边暗带、短投影）
      if (decor) decor(P, { X: mx, Y: mapV, w, h, redraw: (poly, f) => redraw(P.g, poly, f), layer });
    };
    const hs = holes && P2 ? innerHoles(put, W * 1.08, Hb * 1.08, holes, P2) : null;
    const cuts = (cut || []).map(([u0, v0, u1, v1]) => {
      const r = [[mx(u0), mapV(v0)], [mx(u1), mapV(v0)], [mx(u1), mapV(v1)], [mx(u0), mapV(v1)]];
      return mirror ? r.reverse() : r;
    });
    const allHoles = [...(hs || []), ...cuts];
    return { pts, paint, w: W, h: height, holes: allHoles.length ? allHoles : null, px: h / sh };   // px：原图 1 像素 = 多少单位（量描边宽用）
  }
  return { sprite, names: Object.keys(S) };
}

/** 把归一化轮廓裁到 v ≥ c（Sutherland–Hodgman，单条水平线）。 */
function clipBelow(poly, c) {
  if (c <= 0) return poly;
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], ina = a[1] >= c, inb = b[1] >= c;
    if (ina) out.push(a);
    if (ina !== inb) { const t = (c - a[1]) / (b[1] - a[1]); out.push([a[0] + t * (b[0] - a[0]), c]); }
  }
  return out;
}

/** 动物图集（papertrails animals.png / animals.json，MIT）：每种动物几个姿势（stand / walk / float…），只给矩形，没有轮廓 →
 *  轮廓从图片透明度描出（P2.fromDrawing）。animal(name, pose, height, { mirror, filter }) 返回 { pts, paint }。 */
export async function loadAnimals(P2) {
  const [meta, img] = await Promise.all([fetch(new URL('animals.json', BASE)).then((r) => r.json()), loadImg('animals.png')]);
  function animal(name, pose, height, { mirror = false, filter = 'saturate(0.9) brightness(0.97)' } = {}) {
    const a = meta.animals[name], p = a && a.poses[pose];
    if (!p) throw new Error(`动物图集里没有 ${name}/${pose}`);
    const h = height, w = h * (p.w / p.h);
    const draw = (g) => { g.save(); if (mirror) g.scale(-1, 1); g.translate(-w / 2, h); g.scale(w / p.w, -h / p.h); g.drawImage(img, p.x, p.y, p.w, p.h, 0, 0, p.w, p.h); g.restore(); };
    const pts = traceOutline(draw, { w: w * 1.2, h: h * 1.15, name: name + '-' + pose + (mirror ? '-m' : '') }).pts;   // 轮廓缓存
    const paint = (P) => { P.g.save(); P.g.filter = filter; draw(P.g); P.g.restore(); };
    return { pts, paint, w, h };
  }
  return { animal, names: Object.keys(meta.animals) };
}

/** 内部透空 → 镂空轮廓：按 fromDrawing 的像素格画一遍，从边框灌水标出外部透明，剩下的透明连通块（面积 ≥ minArea 单位²）
 *  逐块交给 P2.fromDrawing 描边。返回轮廓数组（单位坐标，y 向上），没有就返回 null。 */
export function innerHoles(draw, w, h, minArea, P2) {
  const res = 60;
  const pad = 2;
  const W = Math.ceil(w * res) + pad * 2;
  const H = Math.ceil(h * res) + pad * 2;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.setTransform(res, 0, 0, -res, pad + (w / 2) * res, H - pad);
  draw(g);
  const d = g.getImageData(0, 0, W, H).data;
  const solid = (i) => d[i * 4 + 3] > 127;
  const lab = new Int32Array(W * H);   // -1 外部透明；>0 内部透明块编号
  const flood = (start, id) => {
    const stack = [start];
    const cells = [];
    lab[start] = id;
    while (stack.length) {
      const p = stack.pop();
      cells.push(p);
      const x = p % W;
      const y = (p - x) / W;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const q = ny * W + nx;
        if (!lab[q] && !solid(q)) { lab[q] = id; stack.push(q); }
      }
    }
    return cells;
  };
  for (let x = 0; x < W; x++) for (const y of [0, H - 1]) if (!lab[y * W + x] && !solid(y * W + x)) flood(y * W + x, -1);
  for (let y = 0; y < H; y++) for (const x of [0, W - 1]) if (!lab[y * W + x] && !solid(y * W + x)) flood(y * W + x, -1);
  const out = [];
  let id = 0;
  for (let p = 0; p < W * H; p++) {
    if (lab[p] || solid(p)) continue;
    const cells = flood(p, ++id);
    if (cells.length < minArea * res * res) continue;
    const m = document.createElement('canvas');
    m.width = W;
    m.height = H;
    const mg = m.getContext('2d');
    const im = mg.createImageData(W, H);
    for (const q of cells) im.data[q * 4 + 3] = 255;
    mg.putImageData(im, 0, 0);
    const pts = P2.fromDrawing((gg) => { gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.drawImage(m, 0, 0); gg.restore(); }, { w, h, res, simplify: 0.8 });
    if (pts.length >= 3) out.push(pts);
  }
  return out.length ? out : null;
}
