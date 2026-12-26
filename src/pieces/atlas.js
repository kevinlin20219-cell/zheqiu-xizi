import { trace as traceOutline } from './traceCache.js';
const BASE = new URL('../assets/papertrails/', import.meta.url);
const loadImg = (file)=>new Promise((res, rej)=>{
        const im = new Image();
        im.onload = ()=>res(im);
        im.onerror = rej;
        im.src = new URL(file, BASE).href;
    });
export async function loadAtlas(set = 'generic', P2 = null) {
    const [meta, img] = await Promise.all([
        fetch(new URL(set + '.json', BASE)).then((r)=>r.json()),
        loadImg((set === 'atlas' ? 'atlas-derim' : set) + '.webp')
    ]);
    const S = meta.sprites;
    function sprite(name, height, { crop = 0, filter = 'saturate(0.86) brightness(0.97)', mirror = false, trace = false, holes = 0, tint = null, stretch = null, under = null, over = null, cut = null, decor = null } = {}) {
        const s = S[name];
        if (!s) throw new Error(`图集里没有 ${name}`);
        if (stretch && crop) throw new Error(`${name}：stretch 不能和 crop 同用`);
        const [sx, sy, sw, sh] = s.rect;
        const segs = stretch ? [
            [
                0,
                stretch[0],
                1
            ],
            [
                stretch[0],
                stretch[1],
                stretch[2]
            ],
            [
                stretch[1],
                1,
                1
            ]
        ] : null;
        const ph = segs ? segs.reduce((t, [a, b, k])=>t + (b - a) * k, 0) : 1;
        const h = height / (1 - crop) / ph;
        const w = h * (sw / sh);
        const custom = !!(segs || under || over);
        const put = (g)=>{
            g.save();
            if (mirror) g.scale(-1, 1);
            if (under) under(g, w, h);
            if (segs) {
                let y = 0;
                for (const [a, b, k] of segs){
                    const yh = (b - a) * k * h;
                    const srcY = sy + sh * (1 - b);
                    const srcH = sh * (b - a);
                    const lap = b < 1 ? 0.004 * height : 0;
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
                g.scale(w / sw, -h / sh);
                g.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
                g.restore();
            }
            if (over) over(g, w, h);
            g.restore();
        };
        const W = w, Hb = h * ph;
        let pts = clipBelow(s.outline, crop).map(([u, v])=>[
                (u - 0.5) * w,
                (v - crop) * h
            ]);
        if (custom && P2) pts = traceOutline(put, {
            w: W * 1.08,
            h: Hb * 1.08,
            res: Math.min(160, sh / h),
            simplify: 1.0,
            name: name + (mirror ? '-m' : '') + '-c'
        }).pts;
        else if (trace && P2 && !crop) pts = traceOutline((g)=>{
            g.save();
            if (mirror) g.scale(-1, 1);
            g.translate(-w / 2, h);
            g.scale(w / sw, -h / sh);
            g.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
            g.restore();
        }, {
            w: w * 1.08,
            h: h * 1.06,
            res: Math.min(160, sh / h),
            simplify: 1.0,
            name: name + (mirror ? '-m' : '')
        }).pts;
        else if (mirror) pts = pts.map(([x, y])=>[
                -x,
                y
            ]).reverse();
        const redraw = (g, poly, f)=>{
            g.save();
            g.beginPath();
            poly.forEach(([u, v], i)=>i ? g.lineTo(mx(u), mapV(v)) : g.moveTo(mx(u), mapV(v)));
            g.closePath();
            g.clip();
            g.filter = f;
            put(g);
            g.restore();
        };
        const mapV = (v)=>{
            if (!segs) return (v - crop) * h;
            let y = 0;
            for (const [a, b, k] of segs){
                y += (Math.min(Math.max(v, a), b) - a) * k * h;
            }
            return y;
        };
        const mx = (u)=>(mirror ? -1 : 1) * (u - 0.5) * w;
        const paint = (P)=>{
            const { g } = P;
            g.save();
            g.filter = filter;
            put(g);
            g.restore();
            for (const [y0, y1, f] of tint || []){
                g.save();
                g.beginPath();
                g.rect(-W, y0 * height, W * 2, (y1 - y0) * height);
                g.clip();
                g.filter = f;
                put(g);
                g.restore();
            }
            const layer = (poly, f, o = {})=>P.layer((mg)=>redraw(mg, poly, f), '#000', o);
            if (decor) decor(P, {
                X: mx,
                Y: mapV,
                w,
                h,
                redraw: (poly, f)=>redraw(P.g, poly, f),
                layer
            });
        };
        const hs = holes && P2 ? innerHoles(put, W * 1.08, Hb * 1.08, holes, P2) : null;
        const cuts = (cut || []).map(([u0, v0, u1, v1])=>{
            const r = [
                [
                    mx(u0),
                    mapV(v0)
                ],
                [
                    mx(u1),
                    mapV(v0)
                ],
                [
                    mx(u1),
                    mapV(v1)
                ],
                [
                    mx(u0),
                    mapV(v1)
                ]
            ];
            return mirror ? r.reverse() : r;
        });
        const allHoles = [
            ...hs || [],
            ...cuts
        ];
        return {
            pts,
            paint,
            w: W,
            h: height,
            holes: allHoles.length ? allHoles : null,
            px: h / sh
        };
    }
    return {
        sprite,
        names: Object.keys(S)
    };
}
function clipBelow(poly, c) {
    if (c <= 0) return poly;
    const out = [];
    for(let i = 0; i < poly.length; i++){
        const a = poly[i], b = poly[(i + 1) % poly.length], ina = a[1] >= c, inb = b[1] >= c;
        if (ina) out.push(a);
        if (ina !== inb) {
            const t = (c - a[1]) / (b[1] - a[1]);
            out.push([
                a[0] + t * (b[0] - a[0]),
                c
            ]);
        }
    }
    return out;
}
export async function loadAnimals(P2) {
    const [meta, img] = await Promise.all([
        fetch(new URL('animals.json', BASE)).then((r)=>r.json()),
        loadImg('animals.webp')
    ]);
    function animal(name, pose, height, { mirror = false, filter = 'saturate(0.9) brightness(0.97)' } = {}) {
        const a = meta.animals[name], p = a && a.poses[pose];
        if (!p) throw new Error(`动物图集里没有 ${name}/${pose}`);
        const h = height, w = h * (p.w / p.h);
        const draw = (g)=>{
            g.save();
            if (mirror) g.scale(-1, 1);
            g.translate(-w / 2, h);
            g.scale(w / p.w, -h / p.h);
            g.drawImage(img, p.x, p.y, p.w, p.h, 0, 0, p.w, p.h);
            g.restore();
        };
        const pts = traceOutline(draw, {
            w: w * 1.2,
            h: h * 1.15,
            name: name + '-' + pose + (mirror ? '-m' : '')
        }).pts;
        const paint = (P)=>{
            P.g.save();
            P.g.filter = filter;
            draw(P.g);
            P.g.restore();
        };
        return {
            pts,
            paint,
            w,
            h
        };
    }
    return {
        animal,
        names: Object.keys(meta.animals)
    };
}
export function innerHoles(draw, w, h, minArea, P2) {
    const res = 60;
    const pad = 2;
    const W = Math.ceil(w * res) + pad * 2;
    const H = Math.ceil(h * res) + pad * 2;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d', {
        willReadFrequently: true
    });
    g.setTransform(res, 0, 0, -res, pad + w / 2 * res, H - pad);
    draw(g);
    const d = g.getImageData(0, 0, W, H).data;
    const solid = (i)=>d[i * 4 + 3] > 127;
    const lab = new Int32Array(W * H);
    const flood = (start, id)=>{
        const stack = [
            start
        ];
        const cells = [];
        lab[start] = id;
        while(stack.length){
            const p = stack.pop();
            cells.push(p);
            const x = p % W;
            const y = (p - x) / W;
            for (const [dx, dy] of [
                [
                    1,
                    0
                ],
                [
                    -1,
                    0
                ],
                [
                    0,
                    1
                ],
                [
                    0,
                    -1
                ]
            ]){
                const nx = x + dx;
                const ny = y + dy;
                if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
                const q = ny * W + nx;
                if (!lab[q] && !solid(q)) {
                    lab[q] = id;
                    stack.push(q);
                }
            }
        }
        return cells;
    };
    for(let x = 0; x < W; x++)for (const y of [
        0,
        H - 1
    ])if (!lab[y * W + x] && !solid(y * W + x)) flood(y * W + x, -1);
    for(let y = 0; y < H; y++)for (const x of [
        0,
        W - 1
    ])if (!lab[y * W + x] && !solid(y * W + x)) flood(y * W + x, -1);
    const out = [];
    let id = 0;
    for(let p = 0; p < W * H; p++){
        if (lab[p] || solid(p)) continue;
        const cells = flood(p, ++id);
        if (cells.length < minArea * res * res) continue;
        const m = document.createElement('canvas');
        m.width = W;
        m.height = H;
        const mg = m.getContext('2d');
        const im = mg.createImageData(W, H);
        for (const q of cells)im.data[q * 4 + 3] = 255;
        mg.putImageData(im, 0, 0);
        const pts = P2.fromDrawing((gg)=>{
            gg.save();
            gg.setTransform(1, 0, 0, 1, 0, 0);
            gg.drawImage(m, 0, 0);
            gg.restore();
        }, {
            w,
            h,
            res,
            simplify: 0.8
        });
        if (pts.length >= 3) out.push(pts);
    }
    return out.length ? out : null;
}
