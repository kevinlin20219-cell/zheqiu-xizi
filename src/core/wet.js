export function wetKey(L) {
    const s = JSON.stringify([
        L.water,
        L.landStrips,
        L.bridges,
        L.sceneryCauseways || 0,
        L.route
    ]);
    let h = 0x811c9dc5;
    for(let i = 0; i < s.length; i++)h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
    return h.toString(16);
}
export function packWet(m) {
    const out = [];
    let v = 0, n = 0;
    const put = (x)=>{
        while(x > 127){
            out.push(x & 127 | 128);
            x >>>= 7;
        }
        out.push(x);
    };
    for(let i = 0; i < m.length; i++){
        if (m[i] !== v) {
            put(n);
            v = m[i];
            n = 0;
        }
        n++;
    }
    put(n);
    let s = '';
    for(let i = 0; i < out.length; i += 4096)s += String.fromCharCode(...out.slice(i, i + 4096));
    return btoa(s);
}
export function unpackWet(W) {
    const s = atob(W.runs), m = new Uint8Array(W.w * W.h);
    let at = 0, v = 0, x = 0, k = 0;
    for(let i = 0; i < s.length; i++){
        const b = s.charCodeAt(i);
        x |= (b & 127) << k;
        if (b & 128) {
            k += 7;
            continue;
        }
        if (v) m.fill(1, at, at + x);
        at += x;
        v ^= 1;
        x = 0;
        k = 0;
    }
    if (at !== m.length) throw new Error(`data/wet.json 解出来 ${at} 格，应为 ${m.length} 格（重跑 python3 tools/bake_wet.py）`);
    return {
        m,
        W: W.w,
        H: W.h
    };
}
