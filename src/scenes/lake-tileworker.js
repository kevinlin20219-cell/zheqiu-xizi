import { paintTile } from './lake-tilepaint.js';
let S = null;
const stamps = new Map();
self.onmessage = (e)=>{
    const m = e.data;
    if (m.init) {
        const { wet } = m.init;
        S = {
            ...m.init,
            wetFn: (x, z)=>{
                const i = Math.floor((x - wet.x0) * wet.ppu), j = Math.floor((z - wet.z0) * wet.ppu);
                return i >= 0 && j >= 0 && i < wet.W && j < wet.H && wet.m[j * wet.W + i] === 1;
            }
        };
        return;
    }
    if (m.stamps) {
        for (const [v, c, r] of m.stamps)stamps.set(v, {
            c,
            r
        });
        return;
    }
    const ppu = m.ppu || S.TPPU, W = (m.sub ? m.sub.size : S.TILE) * ppu, c = new OffscreenCanvas(W, W), g = c.getContext('2d');
    paintTile(g, m.i, m.j, S.D, {
        TILE: S.TILE,
        TPPU: ppu,
        sub: m.sub,
        wet: S.wetFn,
        piles: (i, j)=>m.piles[`${i},${j}`] || [],
        stamp: (v)=>stamps.get(v),
        sheet: S.sheet
    });
    const bmp = c.transferToImageBitmap();
    self.postMessage({
        id: m.id,
        bmp,
        ppu
    }, [
        bmp
    ]);
};
