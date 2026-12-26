// 湖景地面块 Worker：在 OffscreenCanvas 上印地面块（lake-tilepaint.paintTile，与主线程同一份代码），
// 印完 transferToImageBitmap 交回。主线程只上传位图：显卡忙时 2D 画布要排队等显卡（实测一次 55–137 ms 卡顿），搬到这里不挡帧。
// 消息：{ init: { D, wet: { m, W, H, x0, z0, ppu }, sheet, TILE, TPPU } }；{ stamps: [[v, bitmap, r]] }；
//       { id, i, j, piles: { 'i,j': [[x, z, v]] } } → 回 { id, bmp }
import { paintTile } from './lake-tilepaint.js';

let S = null;
const stamps = new Map();
self.onmessage = (e) => {
  const m = e.data;
  if (m.init) {
    const { wet } = m.init;
    S = { ...m.init, wetFn: (x, z) => { const i = Math.floor((x - wet.x0) * wet.ppu), j = Math.floor((z - wet.z0) * wet.ppu); return i >= 0 && j >= 0 && i < wet.W && j < wet.H && wet.m[j * wet.W + i] === 1; } };
    return;
  }
  if (m.stamps) { for (const [v, c, r] of m.stamps) stamps.set(v, { c, r }); return; }
  const ppu = m.ppu || S.TPPU, W = (m.sub ? m.sub.size : S.TILE) * ppu, c = new OffscreenCanvas(W, W), g = c.getContext('2d');   /* 4b：每块可指定分辨率（远档 / 清晰档） */
  paintTile(g, m.i, m.j, S.D, { TILE: S.TILE, TPPU: ppu, sub: m.sub, wet: S.wetFn, piles: (i, j) => m.piles[`${i},${j}`] || [], stamp: (v) => stamps.get(v), sheet: S.sheet });
  const bmp = c.transferToImageBitmap();
  self.postMessage({ id: m.id, bmp, ppu }, [bmp]);
};
