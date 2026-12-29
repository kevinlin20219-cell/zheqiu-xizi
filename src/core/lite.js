import * as THREE from 'three';
export const isLite = (Q)=>Q.has('lite') ? Q.get('lite') !== '0' : matchMedia('(pointer: coarse)').matches;
let on = false, waitMs = 0;
const pend = new Map(), keep = new WeakSet(), queue = new Map(), stats = {
    freed: 0,
    mb: 0,
    bad: 0
};
const isCanvas = (c)=>!!c && typeof c.getContext === 'function';
const drop = (c)=>{
    if (keep.has(c) || !c.width) return;
    stats.freed++;
    stats.mb += c.width * c.height * 4 / 1048576;
    c.width = c.height = 0;
};
export function startLite(cfg) {
    if (on) return;
    on = true;
    waitMs = cfg.freeAfter * 1000;
    const P = THREE.Texture.prototype, d = Object.getOwnPropertyDescriptor(P, 'needsUpdate');
    Object.defineProperty(P, 'needsUpdate', {
        ...d,
        set (v) {
            d.set.call(this, v);
            const c = this.source && this.source.data;
            if (v !== true || !isCanvas(c)) return;
            if (!c.width) {
                stats.bad++;
                console.error('省内存档：画布已经放掉，又拿来建贴图');
                return;
            }
            queue.delete(c);
            (pend.get(c) || pend.set(c, new Set()).get(c)).add(this.source);
        }
    });
    Object.defineProperty(P, 'onUpdate', {
        configurable: true,
        set () {},
        get () {
            return uploaded;
        }
    });
}
function uploaded(t) {
    const c = t.source.data;
    if (!c) return;
    if (typeof c.close === 'function') {
        c.close();
        return;
    }
    const s = pend.get(c);
    if (!s) return;
    s.delete(t.source);
    if (!s.size) {
        pend.delete(c);
        queue.set(c, performance.now());
    }
}
export const keepCanvas = (...cs)=>{
    for (const c of cs)if (c) keep.add(c);
};
export const dropCopied = (c)=>{
    if (on) {
        pend.delete(c);
        queue.delete(c);
        drop(c);
    }
    return on;
};
export function freeSome(n = 40) {
    if (!on || !queue.size) return;
    const now = performance.now();
    for (const [c, t] of queue){
        if (now - t < waitMs) break;
        queue.delete(c);
        drop(c);
        if (--n <= 0) break;
    }
}
export const liteStats = ()=>({
        on,
        ...stats,
        waiting: queue.size,
        pending: pend.size
    });
export function reopenOnLost(canvas, where) {
    canvas.addEventListener('webglcontextlost', ()=>{
        const go = ()=>{
            if (document.hidden) return;
            document.removeEventListener('visibilitychange', go);
            try {
                const k = 'lite-reopen', last = +(sessionStorage.getItem(k) || 0);
                if (Date.now() - last < 60000) return;
                sessionStorage.setItem(k, Date.now());
            } catch  {
                return;
            }
            const u = new URL(location.href);
            u.searchParams.set('at', String(where()));
            location.replace(u);
        };
        document.addEventListener('visibilitychange', go);
        go();
    });
}
