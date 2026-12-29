import * as THREE from 'three';
import { dropCopied } from './lite.js';
const PAGES = {};
export const setPages = (p)=>Object.assign(PAGES, p);
const done = new WeakSet(), kept = [];
const stats = {
    packed: 0,
    pages: 0
};
export const pageStats = ()=>({
        ...stats
    });
export const isPaged = (t)=>done.has(t);
const wild = new WeakSet();
const fits = (t)=>{
    if (wild.has(t)) return false;
    const c = t && t.image;
    return c && !done.has(t) && t.isCanvasTexture && t.flipY && !t.rotation && t.center.x === 0 && t.center.y === 0 && t.wrapS === THREE.ClampToEdgeWrapping && t.wrapT === THREE.ClampToEdgeWrapping && typeof c.getContext === 'function' && c.width > 0 && Math.max(c.width, c.height) <= PAGES.maxSide;
};
export function packTextures(list) {
    const { size, cell, pad, maxSide } = PAGES, groups = new Map();
    void maxSide;
    for (const t of new Set(list))if (fits(t)) {
        const k = [
            t.colorSpace,
            t.anisotropy,
            t.minFilter,
            t.magFilter,
            t.generateMipmaps
        ].join('|');
        (groups.get(k) || groups.set(k, []).get(k)).push(t);
    }
    for (const ts of groups.values()){
        const by = new Map();
        for (const t of ts)(by.get(t.image) || by.set(t.image, []).get(t.image)).push(t);
        if (by.size < 2) continue;
        const up = (v)=>Math.ceil((v + pad * 2) / cell) * cell, items = [
            ...by
        ].map(([c, tx])=>({
                c,
                tx,
                w: up(c.width),
                h: up(c.height)
            })).sort((a, b)=>b.h - a.h || b.w - a.w);
        let page = null;
        const flush = ()=>{
            if (page) paint(page);
            page = null;
        };
        for (const q of items){
            if (page && page.x + q.w > size) {
                page.x = 0;
                page.y += page.row;
                page.row = 0;
            }
            if (page && page.y + q.h > size) flush();
            if (!page) page = {
                x: 0,
                y: 0,
                row: 0,
                w: 0,
                list: []
            };
            q.x = page.x;
            q.y = page.y;
            page.x += q.w;
            page.row = Math.max(page.row, q.h);
            page.w = Math.max(page.w, page.x);
            page.list.push(q);
        }
        flush();
    }
}
const pot = (v)=>2 ** Math.ceil(Math.log2(Math.max(16, v)));
function paint(page) {
    const { pad } = PAGES, W = pot(page.w), Hh = pot(page.y + page.row), cv = document.createElement('canvas');
    cv.width = W;
    cv.height = Hh;
    const g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    const src = new THREE.CanvasTexture(cv).source;
    for (const q of page.list){
        const { c, w, h } = q, cw = c.width, ch = c.height, x = q.x + pad, y = q.y + pad, rx = w - pad - cw, ry = h - pad - ch;
        g.drawImage(c, x, y);
        g.drawImage(c, 0, 0, 1, ch, q.x, y, pad, ch);
        g.drawImage(c, cw - 1, 0, 1, ch, x + cw, y, rx, ch);
        g.drawImage(c, 0, 0, cw, 1, x, q.y, cw, pad);
        g.drawImage(c, 0, ch - 1, cw, 1, x, y + ch, cw, ry);
        g.drawImage(c, 0, 0, 1, 1, q.x, q.y, pad, pad);
        g.drawImage(c, cw - 1, 0, 1, 1, x + cw, q.y, rx, pad);
        g.drawImage(c, 0, ch - 1, 1, 1, q.x, y + ch, pad, ry);
        g.drawImage(c, cw - 1, ch - 1, 1, 1, x + cw, y + ch, rx, ry);
        for (const t of q.tx){
            t.source = src;
            t.repeat.set(t.repeat.x * cw / W, t.repeat.y * ch / Hh);
            t.offset.set((x + t.offset.x * cw) / W, 1 - (y + ch) / Hh + t.offset.y * ch / Hh);
            t.needsUpdate = true;
            done.add(t);
            stats.packed++;
        }
        if (!dropCopied(c)) kept.push(c);
    }
    stats.pages++;
}
const seenUv = new WeakMap();
function reach(o) {
    const uv = o.geometry && o.geometry.attributes.uv;
    if (!uv) return;
    const ms = [].concat(o.material), grs = Array.isArray(o.material) ? o.geometry.groups : [
        {
            start: 0,
            count: Infinity,
            materialIndex: 0
        }
    ], ix = o.geometry.index;
    let boxes = seenUv.get(o.geometry);
    if (!boxes) seenUv.set(o.geometry, boxes = new Map());
    for (const q of grs){
        const m = ms[q.materialIndex];
        if (!m || !(m.map || m.emissiveMap)) continue;
        const key = q.start + '|' + q.count;
        let b = boxes.get(key);
        if (!b) {
            b = [
                Infinity,
                -Infinity,
                Infinity,
                -Infinity
            ];
            const n = Math.min(q.start + q.count, ix ? ix.count : uv.count);
            for(let i = q.start; i < n; i++){
                const j = ix ? ix.getX(i) : i, u = uv.getX(j), v = uv.getY(j);
                if (u < b[0]) b[0] = u;
                if (u > b[1]) b[1] = u;
                if (v < b[2]) b[2] = v;
                if (v > b[3]) b[3] = v;
            }
            boxes.set(key, b);
        }
        for (const t of [
            m.map,
            m.emissiveMap
        ])if (t && t.image && !done.has(t)) {
            const over = (a, e, k, off, px)=>{
                const p = a * k + off, r = e * k + off, lim = PAGES.pad / 2 / px;
                return Math.min(p, r) < -lim || Math.max(p, r) > 1 + lim;
            };
            if (over(b[0], b[1], t.repeat.x, t.offset.x, t.image.width) || over(b[2], b[3], t.repeat.y, t.offset.y, t.image.height)) {
                if (!wild.has(t)) stats.wild = (stats.wild || 0) + 1;
                wild.add(t);
            }
        }
    }
}
export function mapsOf(...roots) {
    const out = new Set(), mat = (m)=>{
        for (const x of [].concat(m || []))for (const t of [
            x.map,
            x.emissiveMap
        ])if (t) out.add(t);
    };
    for (const r of roots)if (r) {
        if (r.isObject3D) r.traverse((o)=>{
            if (o.material) {
                mat(o.material);
                reach(o);
            }
        });
        else mat(r);
    }
    return out;
}
