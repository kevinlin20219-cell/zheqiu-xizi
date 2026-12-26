// 轮廓缓存（用户 2026-12-10 定方案 A：轮廓预先算好存成文件，画面不变，省加载时间）。
// 所有"从画出的形状描轮廓"（P2.fromDrawing）都走这里的 trace()：
// - 键 = 名字 + 尺寸 + 描边参数 + 绘制指令的指纹。绘制指令先在一个只记账的假画布上跑一遍（不光栅化，很便宜），
//   形状改了指令就变、指纹就变，查不到就现场描 —— 缓存不会过期成错的轮廓。
// - 现场描的记进 window.__traceMisses；tools/bake_outlines.py 把它们写进 src/assets/outlines.json，
//   tests/check_outlines.py 查湖景、样品册加载时没有未缓存的轮廓。
// - URL 带 &notracecache：一律现场描（烘焙用）。
// - 指令里出现认不出的对象参数（如 Path2D）就不缓存，每次现场描。
import * as P2 from 'papercraft/lib/paperkit-2d.js';

const VERSION = 3;   // fromDrawing 算法或本文件的取整规则改了就加 1（旧缓存整体作废）

const off = typeof location !== 'undefined' && new URLSearchParams(location.search).has('notracecache');
let CACHE = {};
if (!off && typeof fetch !== 'undefined') {
  try {
    const r = await fetch(new URL('../assets/outlines.json', import.meta.url));
    if (r.ok) { const j = await r.json(); if (j.version === VERSION) CACHE = j.outlines; }
  } catch { CACHE = {}; }
}
export const misses = {};
if (typeof window !== 'undefined') window.__traceMisses = misses;

function fnv(str) {   // FNV-1a 32 位，两轮不同初值拼成 64 位，碰撞可忽略
  let a = 0x811c9dc5, b = 0x01000193 ^ 0x5bd1e995;
  for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b ^ c, 0x5bd1e995); }
  return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0');
}

/** 在只记账的假画布上跑一次 draw，返回 { ops, str }：ops 可回放到真画布，str 算指纹；
 *  遇到认不出的对象参数（Path2D 等）str = null（不缓存，但仍可回放）。
 *  注意：有的 draw 在画的时候会抽随机数（如 cloudCrown(g, …, r)），所以 draw 只能跑这一次，描轮廓靠回放 ops，
 *  保证随机序列的消耗和改动前一模一样（已评审的形状不变）。 */
function record(draw) {
  const ops = [], parts = [];
  let ok = true;
  const arg = (v) => {
    if (typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean' || v == null) return String(v);
    if (typeof HTMLImageElement !== 'undefined' && v instanceof HTMLImageElement) return 'img:' + new URL(v.src).pathname;
    if (Array.isArray(v)) return '[' + v.map(arg).join(',') + ']';
    ok = false;
    return '?';
  };
  const g = new Proxy({}, {
    get: (_, k) => (k === 'canvas' ? { width: 0, height: 0 } : (...a) => { ops.push([k, a]); parts.push(String(k) + '(' + a.map(arg).join(',') + ')'); }),
    set: (_, k, v) => { ops.push([k, v, true]); parts.push(String(k) + '=' + arg(v)); return true; },
  });
  draw(g);
  return { ops, str: ok ? parts.join(';') : null };
}
const replay = (ops) => (g) => { for (const [k, a, set] of ops) { if (set) g[k] = a; else g[k](...a); } };

/** 与 P2.fromDrawing 同参；返回 { pts, cached }。draw 恰好被调用一次（见 record 的说明）。 */
export function trace(draw, opts = {}) {
  const { ops, str } = record(draw);
  const key = str == null ? null : [opts.name || '', opts.w, opts.h, opts.res ?? '', opts.simplify ?? '', fnv(str)].join('|');
  if (key && CACHE[key]) return { pts: CACHE[key].map(([x, y]) => [x, y]), cached: true };   // 给副本：调用方改了也不污染缓存
  const pts = P2.fromDrawing(replay(ops), opts);   // 不取整：别的件会拿这条轮廓当底再描（菊丛），取整会让那边差 1–2 个点
  if (key) misses[key] = pts;
  return { pts, cached: false };
}
/** 什么都不画的假画布：只为让 draw 照旧抽掉随机数（drawn 命中缓存时跳过了面积核对那一遍 draw，用它补上）。 */
export const NOOP_CANVAS = new Proxy({}, { get: (_, k) => (k === 'canvas' ? { width: 0, height: 0 } : () => {}), set: () => true });
export const TRACE_VERSION = VERSION;
