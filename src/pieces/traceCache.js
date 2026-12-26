import * as P2 from 'papercraft/lib/paperkit-2d.js';
const VERSION = 3;
const off = typeof location !== 'undefined' && new URLSearchParams(location.search).has('notracecache');
let CACHE = {};
if (!off && typeof fetch !== 'undefined') {
    try {
        const r = await fetch(new URL('../assets/outlines.json', import.meta.url));
        if (r.ok) {
            const j = await r.json();
            if (j.version === VERSION) CACHE = j.outlines;
        }
    } catch  {
        CACHE = {};
    }
}
export const misses = {};
if (typeof window !== 'undefined') window.__traceMisses = misses;
function fnv(str) {
    let a = 0x811c9dc5, b = 0x01000193 ^ 0x5bd1e995;
    for(let i = 0; i < str.length; i++){
        const c = str.charCodeAt(i);
        a = Math.imul(a ^ c, 0x01000193);
        b = Math.imul(b ^ c, 0x5bd1e995);
    }
    return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0');
}
function record(draw) {
    const ops = [], parts = [];
    let ok = true;
    const arg = (v)=>{
        if (typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean' || v == null) return String(v);
        if (typeof HTMLImageElement !== 'undefined' && v instanceof HTMLImageElement) return 'img:' + new URL(v.src).pathname;
        if (Array.isArray(v)) return '[' + v.map(arg).join(',') + ']';
        ok = false;
        return '?';
    };
    const g = new Proxy({}, {
        get: (_, k)=>k === 'canvas' ? {
                width: 0,
                height: 0
            } : (...a)=>{
                ops.push([
                    k,
                    a
                ]);
                parts.push(String(k) + '(' + a.map(arg).join(',') + ')');
            },
        set: (_, k, v)=>{
            ops.push([
                k,
                v,
                true
            ]);
            parts.push(String(k) + '=' + arg(v));
            return true;
        }
    });
    draw(g);
    return {
        ops,
        str: ok ? parts.join(';') : null
    };
}
const replay = (ops)=>(g)=>{
        for (const [k, a, set] of ops){
            if (set) g[k] = a;
            else g[k](...a);
        }
    };
export function trace(draw, opts = {}) {
    const { ops, str } = record(draw);
    const key = str == null ? null : [
        opts.name || '',
        opts.w,
        opts.h,
        opts.res ?? '',
        opts.simplify ?? '',
        fnv(str)
    ].join('|');
    if (key && CACHE[key]) return {
        pts: CACHE[key].map(([x, y])=>[
                x,
                y
            ]),
        cached: true
    };
    const pts = P2.fromDrawing(replay(ops), opts);
    if (key) misses[key] = pts;
    return {
        pts,
        cached: false
    };
}
export const NOOP_CANVAS = new Proxy({}, {
    get: (_, k)=>k === 'canvas' ? {
            width: 0,
            height: 0
        } : ()=>{},
    set: ()=>true
});
export const TRACE_VERSION = VERSION;
