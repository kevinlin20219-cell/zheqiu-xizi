function inRing(x, z, r) {
    let hit = false;
    for(let i = 0, j = r.length - 1; i < r.length; j = i++){
        const pi = r[i], pj = r[j], xi = pi[0], zi = pi[1], xj = pj[0], zj = pj[1];
        if (zi > z !== zj > z && x < xi + (z - zi) * (xj - xi) / (zj - zi)) hit = !hit;
    }
    return hit;
}
function rowsOf(r, b) {
    const n = Math.max(1, Math.ceil((b.z1 - b.z0) / GRID_CELL)), out = Array.from({
        length: n
    }, ()=>[]), row = (z)=>Math.min(n - 1, Math.floor((z - b.z0) / GRID_CELL));
    for(let i = 0, j = r.length - 1; i < r.length; j = i++){
        const zi = r[i][1], zj = r[j][1];
        if (zi === zj) continue;
        for(let k = row(Math.min(zi, zj)), e = row(Math.max(zi, zj)); k <= e; k++)out[k].push(r[i][0], zi, r[j][0], zj);
    }
    return out.map((q)=>Float64Array.from(q));
}
function inRows(x, z, q) {
    const e = q.rows[Math.min(q.rows.length - 1, Math.floor((z - q.b.z0) / GRID_CELL))];
    let hit = false;
    for(let i = 0; i < e.length; i += 4){
        const zi = e[i + 1], zj = e[i + 3];
        if (zi > z !== zj > z && x < e[i] + (z - zi) * (e[i + 2] - e[i]) / (zj - zi)) hit = !hit;
    }
    return hit;
}
function inAny(x, z, list) {
    for(let k = 0; k < list.length; k++){
        const q = list[k], b = q.b;
        if (x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1 && inRows(x, z, q)) return true;
    }
    return false;
}
function bbox(r) {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const [x, z] of r){
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        z0 = Math.min(z0, z);
        z1 = Math.max(z1, z);
    }
    return {
        x0,
        x1,
        z0,
        z1
    };
}
const GRID_CELL = 4;
const wrap180 = (a)=>(a % 360 + 540) % 360 - 180;
export class Layout {
    constructor(L){
        this.L = L;
        const P = L.route.centerline;
        this.P = P;
        this.n = P.length;
        this.cum = new Float64Array(this.n + 1);
        for(let i = 0; i < this.n; i++){
            const a = P[i], b = P[(i + 1) % this.n];
            this.cum[i + 1] = this.cum[i] + Math.hypot(b[0] - a[0], b[1] - a[1]);
        }
        this.length = this.cum[this.n];
        const withBox = (r)=>{
            const b = bbox(r);
            return {
                r,
                b,
                rows: rowsOf(r, b)
            };
        };
        this.rings = L.water.rings.map(withBox);
        this.holes = L.water.holes.map(withBox);
        this.channels = (L.water.channels || []).map((c)=>withBox(c.polygon));
        this.strips = L.landStrips.map((s)=>withBox(s.polygon));
        this.cam = L.camera.controls;
    }
    waterGrid() {
        const all = [
            ...this.rings,
            ...this.holes,
            ...this.channels,
            ...this.strips
        ], C = GRID_CELL;
        const x0 = Math.min(...all.map((q)=>q.b.x0)) - C, z0 = Math.min(...all.map((q)=>q.b.z0)) - C, x1 = Math.max(...all.map((q)=>q.b.x1)) + C, z1 = Math.max(...all.map((q)=>q.b.z1)) + C;
        const nx = Math.ceil((x1 - x0) / C), nz = Math.ceil((z1 - z0) / C), g = new Uint8Array(nx * nz);
        for (const { r } of all)for(let i = 0, j = r.length - 1; i < r.length; j = i++){
            const ax = Math.floor((Math.min(r[i][0], r[j][0]) - x0) / C), bx = Math.floor((Math.max(r[i][0], r[j][0]) - x0) / C), az = Math.floor((Math.min(r[i][1], r[j][1]) - z0) / C), bz = Math.floor((Math.max(r[i][1], r[j][1]) - z0) / C);
            for(let gz = az; gz <= bz; gz++)for(let gx = ax; gx <= bx; gx++)g[gz * nx + gx] = 3;
        }
        return {
            x0,
            z0,
            nx,
            nz,
            g
        };
    }
    inWater(x, z) {
        const G = this.grid || (this.grid = this.waterGrid()), gx = Math.floor((x - G.x0) / GRID_CELL), gz = Math.floor((z - G.z0) / GRID_CELL);
        if (!(gx >= 0 && gz >= 0 && gx < G.nx && gz < G.nz)) return false;
        const k = gz * G.nx + gx, v = G.g[k];
        if (v === 3) return this.inWaterExact(x, z);
        if (v === 0) return (G.g[k] = this.inWaterExact(x, z) ? 2 : 1) === 2;
        return v === 2;
    }
    inWaterExact(x, z) {
        const lake = inAny(x, z, this.rings) && !inAny(x, z, this.holes) || inAny(x, z, this.channels);
        return lake && !inAny(x, z, this.strips);
    }
    inWaterSlow(x, z) {
        const any = (l)=>l.some(({ r })=>inRing(x, z, r));
        return (any(this.rings) && !any(this.holes) || any(this.channels)) && !any(this.strips);
    }
    onBridge(s, offset) {
        return this.L.bridges.some((br)=>s >= br.from && s <= br.to && Math.abs(offset) <= br.deckWidth / 2);
    }
    pointAt(s) {
        s = (s % this.length + this.length) % this.length;
        let lo = 0, hi = this.n;
        while(hi - lo > 1){
            const m = lo + hi >> 1;
            if (this.cum[m] <= s) lo = m;
            else hi = m;
        }
        const a = this.P[lo], b = this.P[(lo + 1) % this.n], t = (s - this.cum[lo]) / (this.cum[lo + 1] - this.cum[lo] || 1);
        return [
            a[0] + (b[0] - a[0]) * t,
            a[1] + (b[1] - a[1]) * t
        ];
    }
    project(x, z, hint = null, window = 80) {
        let best = {
            s: 0,
            dist: Infinity,
            side: 1
        };
        const step = this.L.route.step, n = this.n;
        const i0 = hint == null ? 0 : Math.floor(hint / step) - Math.ceil(window / step);
        const cnt = hint == null ? n : 2 * Math.ceil(window / step);
        for(let k = 0; k < cnt; k++){
            const i = ((i0 + k) % n + n) % n, a = this.P[i], b = this.P[(i + 1) % n];
            const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1e-9;
            const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L2));
            const px = a[0] + dx * t, pz = a[1] + dz * t, d = Math.hypot(x - px, z - pz);
            if (d < best.dist) best = {
                s: this.cum[i] + t * Math.sqrt(L2),
                dist: d,
                side: dx * (z - a[1]) - dz * (x - a[0]) > 0 ? -1 : 1
            };
        }
        return best;
    }
    cameraYawAt(s) {
        const c = this.cam, L = this.length;
        s = (s % L + L) % L;
        let i = c.length - 1;
        while(i >= 0 && c[i].s > s)i--;
        const a = i >= 0 ? c[i] : c[c.length - 1], sa = i >= 0 ? a.s : a.s - L;
        const b = c[(i + 1) % c.length], sb = i >= 0 && i + 1 >= c.length ? b.s + L : b.s;
        const t = (s - sa) / (sb - sa);
        return (a.yaw + wrap180(b.yaw - a.yaw) * t + 360) % 360;
    }
    groundRegions() {
        const L = this.L;
        return [
            ...L.water.rings.map((polygon)=>({
                    water: true,
                    polygon,
                    from: 'rings'
                })),
            ...L.water.holes.map((polygon)=>({
                    water: false,
                    polygon,
                    from: 'holes'
                })),
            ...(L.water.channels || []).flatMap((c)=>c.pond ? [
                    {
                        water: true,
                        polygon: c.outer,
                        from: 'pond'
                    },
                    ...c.islets.map((polygon)=>({
                            water: false,
                            polygon,
                            from: 'islet'
                        }))
                ] : [
                    {
                        water: true,
                        polygon: c.polygon,
                        from: 'channels'
                    }
                ]),
            ...L.landStrips.map((st)=>({
                    water: false,
                    polygon: st.polygon,
                    from: 'landStrips'
                }))
        ];
    }
    paintedWater(x, z) {
        let w = false;
        for (const g of this.groundRegions())if (inRing(x, z, g.polygon)) w = g.water;
        return w;
    }
    routeRunsNear(pred) {
        const P = this.P, n = this.n, inside = P.map(([x, z])=>pred(x, z));
        if (inside.every(Boolean)) return [
            [
                ...P,
                P[0]
            ]
        ];
        let k0 = inside.findIndex((v)=>!v);
        const runs = [];
        let cur = null;
        for(let j = 1; j <= n; j++){
            const i = (k0 + j) % n;
            if (inside[i]) {
                (cur ||= []).push(P[i]);
            } else if (cur) {
                runs.push(cur);
                cur = null;
            }
        }
        if (cur) runs.push(cur);
        return runs.filter((r)=>r.length > 1);
    }
    static maxGap(runs) {
        let g = 0;
        for (const r of runs)for(let i = 1; i < r.length; i++)g = Math.max(g, Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]));
        return g;
    }
    harnessView(s) {
        const b = this.cameraYawAt(s) * Math.PI / 180, { left, fwd } = this.L.camera.follow;
        const lx = -Math.cos(b), lz = -Math.sin(b), fx = Math.sin(b), fz = -Math.cos(b);
        return {
            yaw: (360 - this.cameraYawAt(s)) % 360,
            follow: [
                lx * left + fx * fwd,
                lz * left + fz * fwd
            ],
            targetHeight: this.L.camera.targetHeight
        };
    }
    legAt(s) {
        return this.L.route.legs.find((g)=>s >= g.from && s < g.to) || this.L.route.legs.at(-1);
    }
    progress(s) {
        return (s % this.length + this.length) % this.length / this.length * 100;
    }
}
