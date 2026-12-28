import { rng, rgba } from '../papercraft/lib/paperkit-2d.js';
export function clipPoly(pts, x0, z0, x1, z1) {
    let out = pts;
    for (const [ax, lim, keepGreater] of [
        [
            0,
            x0,
            true
        ],
        [
            0,
            x1,
            false
        ],
        [
            1,
            z0,
            true
        ],
        [
            1,
            z1,
            false
        ]
    ]){
        const inp = out;
        out = [];
        if (!inp.length) break;
        for(let i = 0; i < inp.length; i++){
            const a = inp[i], b = inp[(i + 1) % inp.length], ina = keepGreater ? a[ax] >= lim : a[ax] <= lim, inb = keepGreater ? b[ax] >= lim : b[ax] <= lim;
            if (ina) out.push(a);
            if (ina !== inb) {
                const t = (lim - a[ax]) / (b[ax] - a[ax]);
                out.push([
                    a[0] + (b[0] - a[0]) * t,
                    a[1] + (b[1] - a[1]) * t
                ]);
            }
        }
    }
    return out;
}
const hash = (a, b = 0)=>{
    let h = (Math.imul(a | 0, 0x9e3779b1) ^ Math.imul(b | 0, 0x85ebca6b)) >>> 0;
    h ^= h >>> 15;
    h = Math.imul(h, 0x2c1b3c6d) >>> 0;
    h ^= h >>> 12;
    return (h >>> 0) / 4294967296;
};
function paintPave(g, X, Z, ppu, D, box, M) {
    const P = D.print.pave, jw = P.joint * ppu, nT = D.paveCol.length;
    const rangeAt = (s)=>D.paveRegions.find(([a, b])=>s >= a && s < b) || null;
    for (const [ri, run] of D.paveRuns.entries()){
        if (run.length < 2) continue;
        const own = D.paveOwn && D.paveOwn[ri], W = own ? own.w : D.pathW, hw = W / 2;
        const mouth = own ? (x, z)=>D.paveOwn.some((o, j)=>o && j !== ri && D.paveRuns[j].some(([a, b])=>(a - x) * (a - x) + (b - z) * (b - z) < (o.w / 2 - 0.2) ** 2)) : ()=>false;
        const s0 = run[0][2], s1 = run[run.length - 1][2], kindAt = (s)=>{
            if (own) return own.kind;
            const r = rangeAt(s);
            return r ? r[2] : P.default;
        };
        let lo = 0;
        const at = (s)=>{
            while(lo > 0 && run[lo][2] > s)lo--;
            while(lo < run.length - 2 && run[lo + 1][2] < s)lo++;
            const a = run[lo], b = run[lo + 1], t = Math.min(1, Math.max(0, (s - a[2]) / Math.max(1e-6, b[2] - a[2]))), dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
            return [
                a[0] + dx * t,
                a[1] + dz * t,
                -dz / l,
                dx / l
            ];
        };
        const near = (s)=>{
            const [x, z] = at(s);
            return x > box.x0 - M && x < box.x1 + M && z > box.z0 - M && z < box.z1 + M;
        };
        const pt = (s, u)=>{
            const p = at(s);
            return [
                X(p[0] + p[2] * u),
                Z(p[1] + p[3] * u)
            ];
        };
        const quad = (a0, b0, u0, u1)=>{
            const n = Math.max(1, Math.ceil((b0 - a0) / 0.35));
            g.beginPath();
            for(let i = 0; i <= n; i++){
                const [x, z] = pt(a0 + (b0 - a0) * i / n, u0);
                i ? g.lineTo(x, z) : g.moveTo(x, z);
            }
            for(let i = n; i >= 0; i--)g.lineTo(...pt(a0 + (b0 - a0) * i / n, u1));
            g.closePath();
        };
        const segs = [];
        {
            const cuts = [
                s0,
                ...D.paveRegions.flatMap((r)=>[
                        r[0],
                        r[1]
                    ]).filter((v)=>v > s0 && v < s1).sort((a, b)=>a - b),
                s1
            ];
            for(let i = 0; i + 1 < cuts.length; i++){
                if (cuts[i + 1] - cuts[i] < 1e-6) continue;
                const kd = kindAt((cuts[i] + cuts[i + 1]) / 2), l = segs[segs.length - 1];
                if (l && l[2] === kd) l[1] = cuts[i + 1];
                else segs.push([
                    cuts[i],
                    cuts[i + 1],
                    kd
                ]);
            }
        }
        const clampTo = (sa, sb, kind)=>{
            const out = [], m = P[kind].len[0] * P.minCut;
            for (const [A, B, kd] of segs){
                if (kd !== kind || sb <= A || sa >= B) continue;
                let a = Math.max(sa, A), b = Math.min(sb, B);
                if (b - a < m) continue;
                if (a - A < m) a = A;
                if (B - b < m) b = B;
                out.push([
                    a,
                    b
                ]);
            }
            return out;
        };
        const slab = (a0, b0, u0, u1, key, avoid)=>{
            if (b0 - a0 < 0.12 || u1 - u0 < 0.15) return -1;
            let t = Math.floor(hash(key, 3) * nT);
            for(let k = 0; k < nT && avoid.includes(t); k++)t = (t + 1) % nT;
            quad(a0, b0, u0, u1);
            g.fillStyle = D.paveCol[t];
            g.fill();
            g.strokeStyle = D.paveJoint;
            g.lineWidth = jw;
            g.stroke();
            const e = P.lip.w * ppu, o = (P.joint + P.lip.w) / 2;
            g.strokeStyle = D.paveLip;
            g.lineWidth = e;
            g.beginPath();
            g.moveTo(...pt(a0 + o, u0 + o));
            g.lineTo(...pt(a0 + o, u1 - o));
            g.stroke();
            if (hash(key, 61) < P.crack.p) {
                const ta = a0 + (b0 - a0) * (0.2 + hash(key, 63) * 0.6), tb = a0 + (b0 - a0) * (0.2 + hash(key, 65) * 0.6), um = (u0 + u1) / 2 + (hash(key, 67) - 0.5) * (u1 - u0) * 0.4;
                g.strokeStyle = D.paveJoint;
                g.lineWidth = jw * 0.55;
                g.beginPath();
                g.moveTo(...pt(ta, u0));
                g.lineTo(...pt((ta + tb) / 2 + (hash(key, 69) - 0.5) * 0.3, um));
                g.lineTo(...pt(tb, u1));
                g.stroke();
            }
            return t;
        };
        for (const [kind, K] of Object.entries(P).filter(([, v])=>v && v.cols)){
            if (own ? own.kind !== kind : !D.paveRegions.some((r)=>r[2] === kind) && P.default !== kind) continue;
            if (K.stagger) {
                let prevCol = [];
                for(let c = 0; c < K.cols; c++){
                    const u0 = -hw + W * c / K.cols, u1 = -hw + W * (c + 1) / K.cols, off = hash(c, 77) * K.len[1], cur = [];
                    let k = Math.floor((s0 - off) / 1.2) - 2, sa = k * 1.2 + off, last = -1;
                    while(sa < s1){
                        const len = K.len[0] + (K.len[1] - K.len[0]) * hash(k, 7 + c * 5), sb = sa + len;
                        for (const cl of clampTo(sa, sb, kind))if (near((cl[0] + cl[1]) / 2)) {
                            const nb = prevCol.find(([a, b])=>a < (cl[0] + cl[1]) / 2 && b > (cl[0] + cl[1]) / 2);
                            last = slab(cl[0], cl[1], u0, u1, k * 31 + c, [
                                last,
                                nb ? nb[2] : -1
                            ]);
                            cur.push([
                                cl[0],
                                cl[1],
                                last
                            ]);
                        }
                        sa = sb;
                        k++;
                    }
                    prevCol = cur;
                }
            } else {
                let k = Math.floor(s0 / 1.2) - 2, sa = k * 1.2, prevRow = [];
                while(sa < s1){
                    const len = K.len[0] + (K.len[1] - K.len[0]) * hash(k, 7), sb = sa + len, row = [];
                    for (const cl of clampTo(sa, sb, kind))if (near((cl[0] + cl[1]) / 2)) {
                        const cuts = [
                            -hw
                        ];
                        for(let c = 1; c < K.cols; c++)cuts.push(-hw + W * c / K.cols + (K.bond && k % 2 ? W / K.cols * K.bond : 0) + (hash(k, c) - 0.5) * K.jitter);
                        cuts.push(hw);
                        cuts.sort((u, v)=>u - v);
                        let left = -1;
                        for(let c = 0; c + 1 < cuts.length; c++){
                            const u0 = Math.max(-hw, cuts[c]), u1 = Math.min(hw, cuts[c + 1]);
                            left = slab(cl[0], cl[1], u0, u1, k * 7 + c, [
                                left,
                                prevRow[c] ?? -1
                            ]);
                            row.push(left);
                        }
                    }
                    prevRow = row;
                    sa = sb;
                    k++;
                }
            }
        }
        const C = P.cobble;
        let n = Math.floor(s0 / C.step);
        for(let s = n * C.step; s < s1; s += C.step, n++){
            if (s < s0 || !near(s)) continue;
            for (const side of [
                -1,
                1
            ]){
                const h = hash(n, side + 5);
                const wave = C.wave * Math.sin(s * C.waveK + side * 1.7) + C.wave * 0.6 * Math.sin(s * C.waveK * 2.3 + side), [x, z, nx, nz] = at(s + (h - 0.5) * C.step * 0.7), o = side * (hw - C.inset + wave + (hash(n, side + 13) - 0.5) * 0.12);
                if (own && mouth(x + nx * o, z + nz * o)) continue;
                if (hash(n, side + 19) >= C.gap) {
                    const r = C.r[0] + (C.r[1] - C.r[0]) * hash(n, side + 9);
                    g.beginPath();
                    g.ellipse(X(x + nx * o), Z(z + nz * o), r * ppu, r * (0.6 + 0.25 * hash(n, side + 23)) * ppu, Math.atan2(nz, nx) + (h - 0.5), 0, 6.3);
                    g.fillStyle = D.cobbleCol[Math.floor(hash(n, side + 17) * D.cobbleCol.length)];
                    g.fill();
                    g.strokeStyle = D.paveJoint;
                    g.lineWidth = jw * 0.7;
                    g.stroke();
                }
                {
                    const G = P.edgeTuft.tongue;
                    if (hash(n, side + 53) < G.p) {
                        const m = G.n[0] + Math.floor(hash(n, side + 55) * (G.n[1] - G.n[0] + 1)), into = Math.atan2(-nz * side, -nx * side);
                        for(let q = 0; q < m; q++){
                            const u = (q - (m - 1) / 2) * G.along, dep = G.into * (1 - ((2 * q - m + 1) / m) ** 2) * (0.6 + 0.4 * hash(n * 7 + q, side + 57)), o2 = side * (hw + 0.15), bx = x + nx * o2 - nz * u, bz = z + nz * o2 + nx * u;
                            for(let k = 0; k <= dep / 0.5; k++){
                                const cx = bx - nx * side * k * 0.5, cz = bz - nz * side * k * 0.5;
                                for(let b = 0; b < 5; b++){
                                    const a = into + (hash(n * 23 + q * 5 + b, side + 59 + k) - 0.5) * 2.6, l = (G.len[0] + hash(n * 29 + q * 5 + b, side + 61 + k) * (G.len[1] - G.len[0])) * ppu * (1 - 0.12 * k);
                                    blade(g, X(cx), Z(cz), a, l, P.edgeTuft.width * ppu * 1.25, D.grassCol[Math.floor(hash(n * 31 + q * 5 + b, side + 63 + k) * D.grassCol.length)], D.grassInk, ppu * 0.03);
                                }
                            }
                        }
                    }
                }
                if (hash(n, side + 29) < P.edgeTuft.p) {
                    const T = P.edgeTuft, o2 = side * (hw + T.out + wave), bx = x + nx * o2, bz = z + nz * o2, nb = T.blades[0] + Math.floor(hash(n, side + 31) * (T.blades[1] - T.blades[0] + 1)), base = Math.atan2(nz * side, nx * side);
                    for(let b = 0; b < nb; b++){
                        const a = base + (hash(n * 13 + b, side + 41) - 0.5) * 2.4, l = (T.len[0] + hash(n * 17 + b, side + 43) * (T.len[1] - T.len[0])) * ppu;
                        blade(g, X(bx), Z(bz), a, l, T.width * ppu, D.grassCol[Math.floor(hash(n * 19 + b, side + 37) * D.grassCol.length)], D.grassInk, ppu * 0.03);
                    }
                }
            }
        }
    }
}
function bladeTo(p, px, pz, a, l, w) {
    const c = Math.cos(a), s = Math.sin(a), tx = px + c * l, tz = pz + s * l, bend = l * 0.18, mx = px + c * l * 0.5 - s * bend, mz = pz + s * l * 0.5 + c * bend;
    p.moveTo(px - s * w, pz + c * w);
    p.quadraticCurveTo(mx - s * w * 0.8, mz + c * w * 0.8, tx, tz);
    p.quadraticCurveTo(mx + s * w * 0.8, mz - c * w * 0.8, px + s * w, pz - c * w);
    p.closePath();
}
function blade(g, px, pz, a, l, w, col, ink, iw) {
    g.beginPath();
    bladeTo(g, px, pz, a, l, w);
    g.fillStyle = col;
    g.fill();
    if (iw) {
        g.strokeStyle = ink;
        g.lineWidth = iw;
        g.stroke();
    }
}
const inkPaths = (g, paths, ink, iw)=>{
    for (const [col, p] of paths){
        g.fillStyle = col;
        g.fill(p);
        if (iw) {
            g.strokeStyle = ink;
            g.lineWidth = iw;
            g.stroke(p);
        }
    }
};
const vnoise = (x, z, salt)=>{
    const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz), h = (a, b)=>hash(a * 7 + salt, b * 13 + salt * 3) * 2 - 1;
    return (h(ix, iz) * (1 - sx) + h(ix + 1, iz) * sx) * (1 - sz) + (h(ix, iz + 1) * (1 - sx) + h(ix + 1, iz + 1) * sx) * sz;
};
const WOB = new WeakMap();
function wobbled(D) {
    if (WOB.has(D.regions)) return WOB.get(D.regions);
    const E = D.print.edge, f = (x, z)=>{
        let dx = 0, dz = 0;
        for (const [wl, a] of E.octaves){
            dx += vnoise(x / wl, z / wl, 5) * a;
            dz += vnoise(x / wl, z / wl, 9) * a;
        }
        return [
            x + dx * E.amp,
            z + dz * E.amp
        ];
    };
    const out = D.regions.map((r)=>{
        const P = r.polygon, Q = [];
        for(let i = 0; i < P.length; i++){
            const a = P[i], b = P[(i + 1) % P.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / E.step));
            for(let k = 0; k < n; k++)Q.push(f(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n));
        }
        return {
            ...r,
            polygon: Q
        };
    });
    WOB.set(D.regions, out);
    return out;
}
const cellSeed = (ci, cj, salt)=>rng((Math.imul(ci, 73856093) ^ Math.imul(cj, 19349663) ^ salt) >>> 0 || 1);
export function waterCell(D, wet, ci, cj) {
    const WL = D.print.waterLeaves, PD = WL.pad, FD = WL.field, GL = D.print.leaves, R = cellSeed(ci, cj, 83), out = {
        pads: [],
        leaves: []
    };
    const nearShore = (x, z)=>{
        for(let k = 0; k < 8; k++){
            const a = k * 0.785;
            if (!wet(x + Math.cos(a) * WL.shoreR, z + Math.sin(a) * WL.shoreR)) return true;
        }
        return false;
    };
    const inField = (x, z)=>(D.lotusFields || []).reduce((m, [fx, fz, fr, fp])=>Math.hypot(x - fx, z - fz) < fr ? Math.max(m, fp) : m, 0) * (Math.sin(x / FD.wl + 1.3 * Math.sin(z / FD.wl)) + Math.sin(z / FD.wl2 - x / FD.wl) > FD.lo ? 1 : FD.gap);
    const u0 = R(), ox = ci * WL.cell + R() * WL.cell, oz = cj * WL.cell + R() * WL.cell;
    if (!wet(ox, oz)) return out;
    const fld = inField(ox, oz);
    if (u0 > (fld || WL.p) || !fld && !nearShore(ox, oz)) return out;
    const u1 = R(), PR = fld ? FD.per : PD.per, RR = fld ? FD.rPad : PD.r;
    if (fld || u1 < PD.p) {
        const m = PR[0] + Math.floor(R() * (PR[1] - PR[0] + 1));
        for(let q = 0; q < m; q++){
            const rr = Math.sqrt(R()) * WL.radius, a = R() * 6.283, x = ox + Math.cos(a) * rr, z = oz + Math.sin(a) * rr, r = RR[0] + R() * (RR[1] - RR[0]), col = D.padCol[Math.floor(R() * D.padCol.length)], n0 = R() * 6.283;
            if (wet(x, z)) out.pads.push([
                x,
                z,
                r,
                col,
                n0
            ]);
        }
        return out;
    }
    const m = WL.per[0] + Math.floor(R() * (WL.per[1] - WL.per[0] + 1));
    for(let q = 0; q < m; q++){
        const rr = Math.sqrt(R()) * WL.radius, a = R() * 6.283, x = ox + Math.cos(a) * rr, z = oz + Math.sin(a) * rr * 0.7, len = GL.len[0] + R() * (GL.len[1] - GL.len[0]), col = D.leafCol[Math.floor(R() * D.leafCol.length)];
        if (wet(x, z)) out.leaves.push([
            x,
            z,
            len,
            R() * 6.283,
            col
        ]);
    }
    return out;
}
export function padClear(D, wet, far = 1.5, step = 0.35) {
    const WL = D.print.waterLeaves, cells = new Map(), memo = new Map(), cell = (i, j)=>{
        const k = i * 100003 + j;
        let c = cells.get(k);
        if (!c) {
            if (cells.size > 4000) cells.clear();
            cells.set(k, c = waterCell(D, wet, i, j).pads);
        }
        return c;
    };
    const at = (x0, z0)=>{
        const a = Math.round(x0 / step), b = Math.round(z0 / step), k = a * 1000003 + b;
        let v = memo.get(k);
        if (v !== undefined) return v;
        const x = a * step, z = b * step, ci = Math.floor(x / WL.cell), cj = Math.floor(z / WL.cell);
        v = far;
        for(let i = ci - 1; i <= ci + 1; i++)for(let j = cj - 1; j <= cj + 1; j++)for (const [px, pz, r] of cell(i, j))v = Math.min(v, Math.hypot(x - px, z - pz) - r);
        if (memo.size > 60000) memo.clear();
        memo.set(k, v);
        return v;
    };
    at.near = (x, z, gap, out)=>{
        const ci = Math.floor(x / WL.cell), cj = Math.floor(z / WL.cell);
        for(let i = ci - 1; i <= ci + 1; i++)for(let j = cj - 1; j <= cj + 1; j++)for (const p of cell(i, j))if (Math.hypot(x - p[0], z - p[1]) < p[2] + gap) out.add(p);
        return out;
    };
    return at;
}
export function rippleYaw(YP, x, z) {
    let best = 0, bd = Infinity;
    for(let k = 0; k < YP.length; k += 3){
        const dx = YP[k] - x, dz = YP[k + 1] - z, d = dx * dx + dz * dz;
        if (d < bd) {
            bd = d;
            best = YP[k + 2];
        }
    }
    return best;
}
const mixHex = (a, b, k)=>'#' + [
        1,
        3,
        5
    ].map((i)=>Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
export function shallowBands(D) {
    const { mid, near, fade: n, spread } = D.print.shallow, W = D.WATER, out = [];
    for(let i = 1; i <= n; i++){
        const t = i / n;
        out.push([
            mixHex(W[2], W[1], t),
            mid[0] * (spread + (0.72 - spread) * (i - 1) / (n - 1)),
            mid[1]
        ]);
    }
    for(let i = 1; i <= 3; i++)out.push([
        mixHex(W[1], W[0], i / 3),
        near[0] * (1.7 - 0.35 * (i - 1)),
        near[1]
    ]);
    return out;
}
export function paintWorld(g, X, Z, ppu, detail, box, D, beforePath = null) {
    g.fillStyle = D.LAND;
    g.fillRect(-1e5, -1e5, 2e5, 2e5);
    const M = Math.max(20, ...shallowBands(D).map(([, half, amp])=>half + amp + 2)), cut = (pts)=>box ? clipPoly(pts, box.x0 - M, box.z0 - M, box.x1 + M, box.z1 + M) : pts;
    const regs = wobbled(D).map((r)=>({
            ...r,
            polygon: cut(r.polygon)
        })).filter((r)=>r.polygon.length > 2);
    const poly = (pts)=>{
        g.beginPath();
        pts.forEach(([x, z], i)=>i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)));
        g.closePath();
    };
    for (const r of regs){
        if (detail && !r.water) {
            g.save();
            g.translate(0.3 * ppu, 0.45 * ppu);
            poly(r.polygon);
            g.fillStyle = '#7d6a4c';
            g.fill();
            g.restore();
        }
        if (detail && r.water) {
            poly(r.polygon);
            g.fillStyle = '#7d6a4c';
            g.fill();
            g.save();
            g.translate(-0.3 * ppu, -0.45 * ppu);
        }
        poly(r.polygon);
        g.fillStyle = r.water ? D.WATER[0] : r.from === 'landStrips' ? D.CAUSE : D.LAND;
        g.fill();
        if (detail && r.water) g.restore();
    }
    const deepWater = (r)=>{
        g.save();
        poly(r.polygon);
        g.clip();
        g.fillStyle = D.WATER[2];
        g.fillRect(-1e5, -1e5, 2e5, 2e5);
        const SW = D.print.shallow;
        g.lineJoin = 'round';
        for (const [col, half, amp] of shallowBands(D)){
            const R0 = half + amp + 1, far = ([x, z], l)=>box && (x < box.x0 - R0 - l || x > box.x1 + R0 + l || z < box.z0 - R0 - l || z > box.z1 + R0 + l);
            g.strokeStyle = g.fillStyle = col;
            g.lineWidth = 2 * (half - amp) * ppu;
            poly(r.polygon);
            g.stroke();
            g.beginPath();
            const P = r.polygon;
            for(let i = 0; i < P.length; i++){
                const a = P[i], b = P[(i + 1) % P.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(len / SW.step));
                if (far(a, len)) continue;
                for(let q = 0; q < n; q++){
                    const x = a[0] + (b[0] - a[0]) * q / n, z = a[1] + (b[1] - a[1]) * q / n, rr = (half + amp * (Math.sin(x * SW.k[0] + z * SW.k[1]) + Math.sin(z * SW.k[2] - x * SW.k[3] + 1.7)) / 2) * ppu;
                    g.moveTo(X(x) + rr, Z(z));
                    g.arc(X(x), Z(z), rr, 0, 6.2832);
                }
            }
            g.fill();
        }
        g.restore();
    };
    const tornEdge = (r)=>{
        const FB = D.print.fiber;
        poly(r.polygon);
        g.strokeStyle = rgba(D.page, FB.a[0]);
        g.lineWidth = FB.w[0] * ppu;
        g.stroke();
        g.strokeStyle = rgba(D.page, FB.a[1]);
        g.lineWidth = FB.w[1] * ppu;
        g.stroke();
        g.strokeStyle = rgba(D.page, FB.a[1]);
        g.lineWidth = FB.hair * ppu;
        const P = r.polygon;
        for(let i = 0; i < P.length; i++){
            const a = P[i], b = P[(i + 1) % P.length], h = hash(Math.round(a[0] * 10), Math.round(a[1] * 10));
            if (h > FB.hairP) continue;
            const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, L = FB.hairLen * (0.5 + h / FB.hairP);
            g.beginPath();
            g.moveTo(X(a[0]), Z(a[1]));
            g.lineTo(X(a[0] + nx * L + dx / l * L * 0.4), Z(a[1] + nz * L + dz / l * L * 0.4));
            g.moveTo(X(a[0]), Z(a[1]));
            g.lineTo(X(a[0] - nx * L * 0.7), Z(a[1] - nz * L * 0.7));
            g.stroke();
        }
    };
    if (detail) {
        for (const r of regs)if (r.water && r.from === 'rings') deepWater(r);
        const FB = D.print.fiber;
        g.lineJoin = 'round';
        g.save();
        for (const pts of D.inlets || []){
            g.beginPath();
            g.rect(-1e5, -1e5, 2e5, 2e5);
            pts.forEach(([x, z], i)=>i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)));
            g.closePath();
            g.clip('evenodd');
        }
        for (const r of regs)if (r.water && r.from === 'rings') tornEdge(r);
        g.restore();
        g.save();
        g.beginPath();
        for (const r of regs)if (r.water) r.polygon.forEach(([x, z], i)=>i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)));
        g.clip();
        for (const r of regs)if (!r.water && r.from !== 'rings') {
            poly(r.polygon);
            g.fillStyle = r.from === 'landStrips' ? D.CAUSE : D.LAND;
            g.fill();
            for (const [col, w] of [
                [
                    rgba(D.WATER[0], FB.strip.shallow[1]),
                    FB.strip.shallow[0]
                ],
                [
                    rgba('#5a4a36', FB.strip.ink[1]),
                    2 * FB.w[1] + FB.strip.ink[0] * 2
                ],
                [
                    rgba(D.page, FB.a[0]),
                    FB.w[0]
                ],
                [
                    rgba(D.page, FB.a[1]),
                    2 * FB.w[1]
                ]
            ]){
                g.strokeStyle = col;
                g.lineWidth = w * ppu;
                g.stroke();
            }
        }
        g.restore();
        for (const r of regs)if (!r.water && r.from !== 'rings') {
            poly(r.polygon);
            g.fillStyle = r.from === 'landStrips' ? D.CAUSE : D.LAND;
            g.fill();
        }
        for (const r of regs)if (r.from === 'pond') {
            g.save();
            g.translate(-0.3 * ppu, -0.45 * ppu);
            poly(r.polygon);
            g.fillStyle = '#7d6a4c';
            g.fill();
            g.restore();
            deepWater(r);
            tornEdge(r);
        }
        for (const r of regs)if (r.from === 'islet') {
            g.save();
            g.translate(0.3 * ppu, 0.45 * ppu);
            poly(r.polygon);
            g.fillStyle = '#7d6a4c';
            g.fill();
            g.restore();
            poly(r.polygon);
            g.strokeStyle = rgba(D.WATER[0], FB.strip.shallow[1]);
            g.lineWidth = FB.strip.shallow[0] * ppu;
            g.stroke();
            g.fillStyle = D.LAND;
            g.fill();
            tornEdge(r);
        }
    }
    for (const pts of D.inlets || []){
        g.save();
        g.beginPath();
        g.rect(-1e5, -1e5, 2e5, 2e5);
        for (const r of regs)if (r.water) r.polygon.forEach(([x, z], i)=>i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)));
        g.clip('evenodd');
        poly(pts);
        g.fillStyle = D.WATER[0];
        g.fill();
        if (detail) {
            const FB = D.print.fiber;
            g.lineJoin = 'round';
            for (const k of [
                0,
                1
            ]){
                poly(pts);
                g.strokeStyle = rgba(D.page, FB.a[k]);
                g.lineWidth = FB.w[k] * ppu;
                g.stroke();
            }
        }
        g.restore();
    }
    g.lineCap = 'butt';
    g.lineJoin = 'round';
    const inBox = ([x, z])=>!box || x > box.x0 - M && x < box.x1 + M && z > box.z0 - M && z < box.z1 + M;
    const stroke = (pts, w, col)=>{
        g.strokeStyle = col;
        g.lineWidth = w * ppu;
        g.beginPath();
        let on = false;
        for(let i = 0; i < pts.length; i++){
            const p = pts[i], keep = inBox(p) || i > 0 && inBox(pts[i - 1]) || i + 1 < pts.length && inBox(pts[i + 1]);
            if (!keep) {
                on = false;
                continue;
            }
            if (on) g.lineTo(X(p[0]), Z(p[1]));
            else {
                g.moveTo(X(p[0]), Z(p[1]));
                on = true;
            }
        }
        g.stroke();
    };
    if (beforePath) beforePath();
    g.lineCap = 'butt';
    if (detail) for (const run of D.routeRuns)stroke(run, D.pathW + 0.5, D.pathDark);
    g.lineCap = 'butt';
    if (detail) for (const q of D.laneRuns || [])stroke(q.pts, q.w + 0.5, D.pathDark);
    for (const q of D.laneRuns || [])stroke(q.pts, q.w, D.page);
    for (const run of D.routeRuns)stroke(run, D.pathW, D.page);
    g.lineCap = 'butt';
    for (const br of D.bridges){
        const pts = br.pts;
        if (detail) stroke(pts, br.deckWidth + 1.2, '#5a4a36');
        stroke(pts, br.deckWidth, br.kind === 'boardwalk' ? '#b08a5a' : D.stone);
    }
    for (const cl of D.causeways)stroke(cl, D.pathW, D.page);
    if (detail && D.paveRuns && box) {
        g.lineCap = 'butt';
        paintPave(g, X, Z, ppu, D, box, M);
    }
}
export function paintFar(g, X, Z, ppu, D, wet, B) {
    const F = D.print.far, regs = wobbled(D), poly = (pts)=>{
        g.beginPath();
        pts.forEach(([x, z], i)=>i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)));
        g.closePath();
    };
    g.lineJoin = 'round';
    g.lineCap = 'round';
    for (const r of regs)if (r.water && r.from === 'rings') {
        g.save();
        poly(r.polygon);
        g.clip();
        g.fillStyle = D.WATER[2];
        g.fillRect(0, 0, g.canvas.width, g.canvas.height);
        for (const [col, half] of shallowBands(D)){
            g.strokeStyle = col;
            g.lineWidth = 2 * half * ppu;
            poly(r.polygon);
            g.stroke();
        }
        g.restore();
    }
    for (const r of regs)if (!r.water && r.from !== 'rings') {
        poly(r.polygon);
        g.strokeStyle = D.page;
        g.lineWidth = F.edge[0] * ppu;
        g.stroke();
        g.fillStyle = r.from === 'landStrips' ? D.CAUSE : D.LAND;
        g.fill();
    }
    for (const r of regs)if (r.water && r.from === 'rings') {
        poly(r.polygon);
        g.strokeStyle = D.page;
        g.lineWidth = F.edge[0] * ppu;
        g.stroke();
        g.strokeStyle = D.grassInk;
        g.lineWidth = F.edge[1] * ppu;
        g.stroke();
    }
    for (const r of regs)if (!r.water && r.from !== 'rings') {
        poly(r.polygon);
        g.fillStyle = r.from === 'landStrips' ? D.CAUSE : D.LAND;
        g.fill();
    }
    for (const r of regs)if (r.from === 'pond') {
        g.save();
        poly(r.polygon);
        g.clip();
        g.fillStyle = D.WATER[2];
        g.fillRect(0, 0, g.canvas.width, g.canvas.height);
        for (const [col, half] of shallowBands(D)){
            g.strokeStyle = col;
            g.lineWidth = 2 * half * ppu;
            poly(r.polygon);
            g.stroke();
        }
        g.restore();
    }
    for (const r of regs)if (r.from === 'pond' || r.from === 'islet') {
        poly(r.polygon);
        if (r.from === 'islet') {
            g.fillStyle = D.LAND;
            g.fill();
        }
        g.strokeStyle = D.page;
        g.lineWidth = F.edge[0] * ppu;
        g.stroke();
        g.strokeStyle = D.grassInk;
        g.lineWidth = F.edge[1] * ppu;
        g.stroke();
    }
    for (const q of D.laneRuns || []){
        g.strokeStyle = D.page;
        g.lineWidth = q.w * ppu;
        g.beginPath();
        q.pts.forEach(([x, z], i)=>i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)));
        g.stroke();
    }
    const cells = (cell, salt, fn)=>{
        for(let ci = Math.floor(B.x0 / cell); ci * cell < B.x1; ci++)for(let cj = Math.floor(B.z0 / cell); cj * cell < B.z1; cj++)fn(ci * cell, cj * cell, rng((Math.imul(ci, 73856093) ^ Math.imul(cj, 19349663) ^ salt) >>> 0 || 1));
    };
    const batch = ()=>{
        const all = new Path2D();
        let part = new Path2D(), k = 0;
        return {
            next: ()=>{
                if (++k > 32) {
                    all.addPath(part);
                    part = new Path2D();
                    k = 1;
                }
                return part;
            },
            done: ()=>{
                all.addPath(part);
                return all;
            }
        };
    };
    const wave = [
        new Path2D(),
        new Path2D()
    ], grass = new Map(), trees = [];
    cells(F.wave.cell, 171, (cx, cz, R)=>{
        if (R() > F.wave.p) return;
        const x = cx + R() * F.wave.cell, z = cz + R() * F.wave.cell;
        if (!wet(x, z)) return;
        const b = D.yawPts ? rippleYaw(D.yawPts, x, z) : 0, rx = Math.cos(b), rz = Math.sin(b), fx = Math.sin(b), fz = -Math.cos(b), p = wave[R() < D.print.ripple.darkShare ? 0 : 1], n = 1 + Math.floor(R() * F.wave.lines);
        for(let k = 0; k < n; k++){
            const l = (F.wave.len[0] + R() * (F.wave.len[1] - F.wave.len[0])) * ppu, o = (R() - 0.5) * 2 * ppu, q = -k * F.wave.gap * ppu, px = X(x) + rx * o + fx * q, pz = Z(z) + rz * o + fz * q;
            p.moveTo(px - rx * l / 2, pz - rz * l / 2);
            p.quadraticCurveTo(px + fx * l * 0.12, pz + fz * l * 0.12, px + rx * l / 2, pz + rz * l / 2);
        }
    });
    g.lineWidth = F.wave.width * ppu;
    g.strokeStyle = D.rippleDark;
    g.stroke(wave[0]);
    g.strokeStyle = D.rippleLite;
    g.stroke(wave[1]);
    const land = (x, z, r)=>!wet(x, z) && !wet(x + r, z) && !wet(x - r, z) && !wet(x, z + r) && !wet(x, z - r);
    cells(F.grass.cell, 173, (cx, cz, R)=>{
        for(let k = 0; k < F.grass.n; k++){
            const x = cx + R() * F.grass.cell, z = cz + R() * F.grass.cell, r = F.grass.r[0] + R() * (F.grass.r[1] - F.grass.r[0]), col = D.mottleCol[Math.floor(R() * D.mottleCol.length)], a = R() * 3.14;
            if (!land(x, z, r)) continue;
            const p = grass.get(col) || grass.set(col, batch()).get(col), q = p.next();
            q.moveTo(X(x) + r * ppu * Math.cos(a), Z(z) + r * ppu * Math.sin(a));
            q.ellipse(X(x), Z(z), r * ppu, r * 0.6 * ppu, a, 0, 6.3);
        }
    });
    g.globalAlpha = F.grass.a;
    for (const [col, p] of grass){
        g.fillStyle = col;
        g.fill(p.done());
    }
    g.globalAlpha = 1;
    const nearPath = (x, z)=>(D.laneRuns || []).some((q)=>q.pts.some(([a, b])=>Math.abs(a - x) < F.tree.path && Math.abs(b - z) < F.tree.path)) || D.routeRuns.some((run)=>run.some(([a, b])=>Math.abs(a - x) < F.tree.path && Math.abs(b - z) < F.tree.path));
    cells(F.tree.cell, 179, (cx, cz, R)=>{
        if (R() > F.tree.p) return;
        const x = cx + R() * F.tree.cell, z = cz + R() * F.tree.cell;
        if (!land(x, z, F.tree.r[1] * 1.5) || nearPath(x, z)) return;
        const n = F.tree.n[0] + Math.floor(R() * (F.tree.n[1] - F.tree.n[0] + 1));
        for(let k = 0; k < n; k++)trees.push([
            x + (R() - 0.5) * F.tree.r[1] * 3,
            z + (R() - 0.5) * F.tree.r[1] * 3,
            F.tree.r[0] + R() * (F.tree.r[1] - F.tree.r[0]),
            D.farTreeCol[Math.floor(R() * D.farTreeCol.length)]
        ]);
    });
    g.lineWidth = F.edge[1] * ppu;
    for (const [x, z, r, col] of trees){
        g.beginPath();
        g.arc(X(x) + 0.5 * ppu, Z(z) + 0.8 * ppu, r * ppu, 0, 6.3);
        g.fillStyle = 'rgba(40,34,24,0.28)';
        g.fill();
        g.beginPath();
        g.arc(X(x), Z(z), r * ppu, 0, 6.3);
        g.fillStyle = col;
        g.fill();
        g.strokeStyle = D.grassInk;
        g.stroke();
    }
}
export function paintTile(g, i, j, D, T) {
    const { TILE, TPPU } = T, sub = T.sub, span = sub ? sub.size : TILE, x0 = i * TILE + (sub ? sub.ox : 0), z0 = j * TILE + (sub ? sub.oz : 0), W = span * TPPU, area = (span / TILE) ** 2, rnd = rng((i * 7919 ^ j * 104729 ^ (sub ? sub.ox * 31 + sub.oz * 17 + 5 : 0)) >>> 0 || 1);
    const wetFast = T.wet, pilesOf = T.piles, pileStamp = T.stamp;
    const GP = D.print, leaf = (px, pz, len, ang, col)=>{
        const L = len * TPPU, w = L * GP.leaves.wide, c = Math.cos(ang), sn = Math.sin(ang), P0 = [
            px - c * L / 2,
            pz - sn * L / 2
        ], P1 = [
            px + c * L / 2,
            pz + sn * L / 2
        ];
        if (hash(Math.round(px * 7), Math.round(pz * 11)) < GP.leaves.ginkgo) {
            g.beginPath();
            g.moveTo(...P0);
            g.arc(P0[0], P0[1], L, ang - 0.75, ang + 0.75);
            g.closePath();
            g.fillStyle = D.ginkgoCol;
            g.fill();
            g.strokeStyle = D.leafRib;
            g.lineWidth = GP.leaves.rib * TPPU;
            g.beginPath();
            g.moveTo(P0[0] + c * L * 0.55, P0[1] + sn * L * 0.55);
            g.lineTo(P0[0] + c * L, P0[1] + sn * L);
            g.moveTo(P0[0], P0[1]);
            g.lineTo(P0[0] - c * L * 0.3, P0[1] - sn * L * 0.3);
            g.stroke();
            return;
        }
        g.beginPath();
        g.moveTo(...P0);
        g.quadraticCurveTo(px - sn * w, pz + c * w, ...P1);
        g.quadraticCurveTo(px + sn * w, pz - c * w, ...P0);
        g.fillStyle = col;
        g.fill();
        g.strokeStyle = D.leafRib;
        g.lineWidth = GP.leaves.rib * TPPU;
        g.beginPath();
        g.moveTo(...P0);
        g.lineTo(...P1);
        g.stroke();
    };
    const cells = (cell, pad, salt, fn)=>{
        for(let ci = Math.floor((x0 - pad) / cell); ci * cell < x0 + span + pad; ci++)for(let cj = Math.floor((z0 - pad) / cell); cj * cell < z0 + span + pad; cj++)fn(ci * cell, cj * cell, rng((Math.imul(ci, 73856093) ^ Math.imul(cj, 19349663) ^ salt) >>> 0 || 1));
    };
    const under = ()=>{
        g.lineCap = 'round';
        cells(GP.mottle.cell, GP.mottle.r[1], 11, (cx, cz, R)=>{
            for(let k = 0; k < GP.mottle.n; k++){
                const x = cx + R() * GP.mottle.cell, z = cz + R() * GP.mottle.cell, r = (GP.mottle.r[0] + R() * (GP.mottle.r[1] - GP.mottle.r[0])) * TPPU, col = D.mottleCol[Math.floor(R() * D.mottleCol.length)];
                if (wetFast(x, z) || [
                    0,
                    1,
                    2,
                    3,
                    4,
                    5,
                    6,
                    7
                ].some((q)=>wetFast(x + Math.cos(q * 0.785) * r / TPPU * 0.85, z + Math.sin(q * 0.785) * r / TPPU * 0.85))) continue;
                const px = (x - x0) * TPPU, pz = (z - z0) * TPPU, gr = g.createRadialGradient(px, pz, 0, px, pz, r);
                gr.addColorStop(0, rgba(col, GP.mottle.a));
                gr.addColorStop(1, rgba(col, 0));
                g.fillStyle = gr;
                g.beginPath();
                g.ellipse(px, pz, r, r * 0.7, R() * 3.14, 0, 6.3);
                g.fill();
            }
        });
        const CL = GP.grass.clump, clumpAt = (x, z)=>{
            const v = vnoise(x / CL.wl, z / CL.wl, 41) * (1 - CL.mix2) + vnoise(x / CL.wl2, z / CL.wl2, 43) * CL.mix2;
            return Math.min(1, Math.max(0, (v - CL.lo) / (CL.hi - CL.lo)));
        };
        {
            const F = GP.grass.fine;
            g.lineWidth = F.width * TPPU;
            const fp = new Map();
            cells(2, 0.5, 19, (cx, cz, R)=>{
                const n = Math.floor(F.perArea * 4 + R());
                for(let k = 0; k < n; k++){
                    const x = cx + R() * 2, z = cz + R() * 2, a = -Math.PI / 2 + (R() - 0.5) * 0.9, l = (F.len[0] + R() * (F.len[1] - F.len[0])) * TPPU, col = D.fineCol[Math.floor(R() * D.fineCol.length)];
                    if (wetFast(x, z) || R() > CL.fineFloor + (1 - CL.fineFloor) * clumpAt(x, z)) continue;
                    const px = (x - x0) * TPPU, pz = (z - z0) * TPPU, p = fp.get(col) || fp.set(col, new Path2D()).get(col);
                    p.moveTo(px, pz);
                    p.lineTo(px + Math.cos(a) * l, pz + Math.sin(a) * l);
                    p.moveTo(px + 0.06 * TPPU, pz);
                    p.lineTo(px + Math.cos(a + 0.5) * l * 0.7 + 0.06 * TPPU, pz + Math.sin(a + 0.5) * l * 0.7);
                }
            });
            for (const [col, p] of fp){
                g.strokeStyle = col;
                g.stroke(p);
            }
        }
        const gp = new Map(), fl = [];
        cells(4, 1, 23, (cx, cz, R)=>{
            const n = Math.floor(GP.grass.perArea * 16 + R());
            for(let k = 0; k < n; k++){
                const x = cx + R() * 4, z = cz + R() * 4, nb0 = GP.grass.blades[0] + Math.floor(R() * (GP.grass.blades[1] - GP.grass.blades[0] + 1)), col = D.grassCol[Math.floor(R() * D.grassCol.length)];
                const sk = GP.grass.scale[0] + R() * (GP.grass.scale[1] - GP.grass.scale[0]), bl = [];
                let hk = hash(Math.round(x * 53), Math.round(z * 47) + 211), K = GP.grass.kinds[0];
                for (const q of GP.grass.kinds){
                    K = q;
                    if ((hk -= q.p) < 0) break;
                }
                const nb = Math.max(2, Math.round(nb0 * K.n));
                for(let b = 0; b < nb0; b++){
                    const ra = R(), rl = R();
                    if (b < nb) bl.push([
                        -Math.PI / 2 + K.lean + (ra - 0.5) * K.spread,
                        (GP.grass.len[0] + rl * (GP.grass.len[1] - GP.grass.len[0])) * sk * K.len * TPPU
                    ]);
                }
                if (wetFast(x, z) || R() > clumpAt(x, z)) continue;
                const px = (x - x0) * TPPU, pz = (z - z0) * TPPU, c2 = D.grassCol[(D.grassCol.indexOf(col) + 1) % D.grassCol.length];
                bl.forEach(([a, l], b)=>{
                    const cc = b % 2 ? col : c2;
                    bladeTo(gp.get(cc) || gp.set(cc, new Path2D()).get(cc), px + (b - nb / 2) * 0.05 * TPPU, pz, a, l, GP.grass.width * TPPU);
                });
            }
            if (R() < GP.grass.flowers * 16) {
                const x = cx + R() * 4, z = cz + R() * 4, col = D.flowerCol[Math.floor(R() * D.flowerCol.length)];
                if (wetFast(x, z)) return;
                const px = (x - x0) * TPPU, pz = (z - z0) * TPPU;
                fl.push(()=>{
                    g.fillStyle = col;
                    for(let m = 0; m < 5; m++){
                        const a = m * 1.2566;
                        g.beginPath();
                        g.arc(px + Math.cos(a) * 0.09 * TPPU, pz + Math.sin(a) * 0.09 * TPPU, 0.07 * TPPU, 0, 6.3);
                        g.fill();
                    }
                    g.fillStyle = D.flowerEye;
                    g.beginPath();
                    g.arc(px, pz, 0.05 * TPPU, 0, 6.3);
                    g.fill();
                });
            }
        });
        inkPaths(g, gp, D.grassInk, GP.grass.ink * TPPU);
        for (const f of fl)f();
        cells(8, GP.leaves.radius + 0.5, 37, (cx, cz, R)=>{
            if (R() > GP.leaves.clustersPerArea * 64) return;
            const ox = cx + R() * 8, oz = cz + R() * 8, m = GP.leaves.perCluster[0] + Math.floor(R() * (GP.leaves.perCluster[1] - GP.leaves.perCluster[0]));
            for(let q = 0; q < m; q++){
                const rr = Math.sqrt(R()) * GP.leaves.radius, a = R() * 6.283, x = ox + Math.cos(a) * rr, z = oz + Math.sin(a) * rr * 0.8, len = GP.leaves.len[0] + R() * (GP.leaves.len[1] - GP.leaves.len[0]), ang = R() * 6.283, col = D.leafCol[Math.floor(R() * D.leafCol.length)];
                if (!wetFast(x, z)) leaf((x - x0) * TPPU, (z - z0) * TPPU, len, ang, col);
            }
        });
    };
    paintWorld(g, (x)=>(x - x0) * TPPU, (z)=>(z - z0) * TPPU, TPPU, true, {
        x0,
        z0,
        x1: x0 + span,
        z1: z0 + span
    }, D, under);
    g.lineCap = 'round';
    const RP = GP.ripple, YP = D.yawPts;
    const yawNear = (x, z)=>rippleYaw(YP, x, z);
    cells(RP.cell, 3, 71, (cx, cz, R)=>{
        if (R() > RP.p) return;
        const x = cx + R() * RP.cell, z = cz + R() * RP.cell, kind = R(), col = R() < RP.darkShare ? D.rippleDark : D.rippleLite, jit = (R() - 0.5) * RP.yawJit;
        if (!wetFast(x, z)) return;
        const b = (YP ? yawNear(x, z) : 0) + jit, rx = Math.cos(b), rz = Math.sin(b), fx = Math.sin(b), fz = -Math.cos(b);
        const px = (x - x0) * TPPU, pz = (z - z0) * TPPU;
        g.strokeStyle = col;
        g.lineWidth = RP.width * TPPU;
        if (kind < RP.ringShare) {
            for(let k = 1; k <= 3; k++){
                g.beginPath();
                g.ellipse(px, pz, k * 0.45 * TPPU, k * 0.3 * TPPU, b, 0, 6.3);
                g.stroke();
            }
            return;
        }
        const long = kind < RP.ringShare + RP.longShare, n = long ? 1 + Math.floor(R() * 2) : RP.lines[0] + Math.floor(R() * (RP.lines[1] - RP.lines[0] + 1)), Ls = long ? RP.longLen : RP.len, sag = long ? RP.sagLong : RP.sag;
        for(let k = 0; k < n; k++){
            const l = (Ls[0] + R() * (Ls[1] - Ls[0])) * TPPU, sh = (R() - 0.5) * 0.6 * TPPU, dn = -k * RP.gap * TPPU, qx = px + rx * sh + fx * dn, qz = pz + rz * sh + fz * dn;
            g.beginPath();
            g.moveTo(qx - rx * l / 2, qz - rz * l / 2);
            g.quadraticCurveTo(qx + fx * sag * l * 2, qz + fz * sag * l * 2, qx + rx * l / 2, qz + rz * l / 2);
            g.stroke();
        }
    });
    {
        const WL = GP.waterLeaves, PD = WL.pad;
        cells(WL.cell, WL.radius + 1, 83, (cx, cz)=>{
            const Q = waterCell(D, wetFast, Math.round(cx / WL.cell), Math.round(cz / WL.cell));
            for (const [x, z, r0, col, n0] of Q.pads){
                const r = r0 * TPPU, px = (x - x0) * TPPU, pz = (z - z0) * TPPU;
                g.fillStyle = col;
                g.beginPath();
                g.moveTo(px, pz);
                g.arc(px, pz, r, n0 + PD.notch / 2, n0 + 6.283 - PD.notch / 2);
                g.closePath();
                g.fill();
                g.strokeStyle = D.padRib;
                g.lineWidth = GP.leaves.rib * TPPU;
                g.beginPath();
                for(let k = 0; k < 5; k++){
                    const b = n0 + PD.notch / 2 + (k + 0.5) * (6.283 - PD.notch) / 5;
                    g.moveTo(px, pz);
                    g.lineTo(px + Math.cos(b) * r * 0.85, pz + Math.sin(b) * r * 0.85);
                }
                g.stroke();
            }
            for (const [x, z, len, ang, col] of Q.leaves)leaf((x - x0) * TPPU, (z - z0) * TPPU, len, ang, col);
        });
    }
    cells(8, 0.5, 53, (cx, cz, R)=>{
        for(let k = 0, n = Math.floor(GP.leaves.onPath * 64 / 576 + R()); k < n; k++){
            const x = cx + R() * 8, z = cz + R() * 8, len = GP.leaves.len[0] + R() * (GP.leaves.len[1] - GP.leaves.len[0]), ang = R() * 6.283, col = D.leafCol[Math.floor(R() * D.leafCol.length)];
            if (!wetFast(x, z)) leaf((x - x0) * TPPU, (z - z0) * TPPU, len, ang, col);
        }
    });
    for(let di = -1; di <= 1; di++)for(let dj = -1; dj <= 1; dj++)for (const [px, pz, v] of pilesOf(i + di, j + dj)){
        const S = pileStamp(v), r = S.r * (D.print.pileScale || 1);
        if (px + r < x0 || px - r > x0 + span || pz + r < z0 || pz - r > z0 + span) continue;
        g.drawImage(S.c, (px - x0 - r) * TPPU, (pz - z0 - r) * TPPU, 2 * r * TPPU, 2 * r * TPPU);
    }
    {
        const pat = g.createPattern(T.sheet, 'repeat'), sw = T.sheet.width, sh = T.sheet.height, m = (a, n)=>(a % n + n) % n;
        pat.setTransform(new DOMMatrix().translate(-m(x0 * TPPU, sw), -m(z0 * TPPU, sh)));
        g.globalCompositeOperation = 'multiply';
        g.globalAlpha = D.print.sheetAlpha;
        g.fillStyle = pat;
        g.fillRect(0, 0, W, W);
        g.globalAlpha = 1;
    }
}
