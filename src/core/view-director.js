const wrap180 = (a)=>(a % 360 + 540) % 360 - 180;
const ss = (x)=>{
    const t = Math.min(1, Math.max(0, x));
    return t * t * (3 - 2 * t);
};
export const VIEW_PICKS = [
    'auto',
    'lake',
    'follow'
];
export const ownsPose = (m)=>!!m && (m.kind === 'far' || !!m.yawDelta);
export function lakeTable(layout, LV, towers = []) {
    const TW = LV.vista.tower, bear = (p, x, z)=>Math.atan2(p[0] - x, z - p[1]) * 180 / Math.PI;
    const n = Math.round(layout.length / LV.step), offs = [], F = LV.fan, score = [], wet = [];
    for(let o = -LV.maxTurn; o <= LV.maxTurn + 1e-6; o += LV.turnStep)offs.push(o);
    for(let i = 0; i < n; i++){
        const s = i * layout.length / n, [x, z] = layout.pointAt(s), b = layout.cameraYawAt(s), seen = new Map();
        score.push(offs.map((o)=>{
            let w = 0, c = 0;
            for(let r = 0; r < F.rays; r++){
                const q = o - F.half + 2 * F.half * r / (F.rays - 1), key = Math.round(q * 1e4);
                let hit = seen.get(key);
                c += F.steps;
                if (hit === undefined) {
                    const a = (b + q) * Math.PI / 180, dx = Math.sin(a), dz = -Math.cos(a);
                    hit = 0;
                    for(let j = 0; j < F.steps; j++){
                        const d = F.ring[0] + (F.ring[1] - F.ring[0]) * j / (F.steps - 1);
                        if (layout.inWater(x + dx * d, z + dz * d)) hit++;
                    }
                    seen.set(key, hit);
                }
                w += hit;
            }
            let t = 0;
            for (const q of towers)if (Math.hypot(q.pos[0] - x, q.pos[1] - z) >= TW.min) t = Math.max(t, 1 - Math.abs(wrap180(bear(q.pos, x, z) - b - o)) / TW.win);
            wet[i] ??= [];
            wet[i].push(w / c);
            return w / c + TW.bonus * t;
        }));
    }
    const m = offs.length, N = 2 * n, from = [];
    let best = offs.map((_, k)=>score[0][k]);
    for(let i = 1; i < N; i++){
        const nx = [], fr = [];
        for(let k = 0; k < m; k++){
            let bv = -Infinity, bj = 0;
            for(let j = 0; j < m; j++){
                const v = best[j] - LV.turnCost * Math.abs(offs[k] - offs[j]);
                if (v > bv) {
                    bv = v;
                    bj = j;
                }
            }
            nx.push(bv + score[i % n][k]);
            fr.push(bj);
        }
        best = nx;
        from.push(fr);
    }
    let k = best.indexOf(Math.max(...best));
    const path = new Array(N);
    path[N - 1] = k;
    for(let i = N - 1; i > 0; i--)path[i - 1] = k = from[i - 1][k];
    const raw = Array.from({
        length: n
    }, (_, i)=>path[i < n / 2 ? i + n : i]), h = Math.round(LV.smooth / LV.step);
    return raw.map((q, i)=>{
        let t = 0;
        for(let d = -h; d <= h; d++)t += offs[raw[(i + d + n) % n]];
        const off = t / (2 * h + 1), s = i * layout.length / n, [x, z] = layout.pointAt(s), b = layout.cameraYawAt(s);
        let tower = null, best = TW.win;
        for (const p of towers){
            const a = Math.abs(wrap180(bear(p.pos, x, z) - b - off));
            if (a <= best && Math.hypot(p.pos[0] - x, p.pos[1] - z) >= TW.min) {
                best = a;
                tower = p.id;
            }
        }
        return {
            off,
            wet: wet[i][q],
            tower
        };
    });
}
export function lakeZones(layout, moments, table, A, shops = []) {
    const n = table.length, L = layout.length, step = L / n, zones = [];
    let a = null;
    const ok = (i)=>{
        const s = i * step;
        if (s < A.endPad || s > L - A.endPad || table[i].wet < A.wet || shops.some((q)=>Math.abs(((s - q + L / 2) % L + L) % L - L / 2) < A.shopPad)) return false;
        return !moments.some((m)=>{
            const c = (m.from + m.to) / 2, hw = (m.to - m.from) / 2 + m.ramp + A.pad;
            return Math.abs(((s - c + L / 2) % L + L) % L - L / 2) < hw;
        });
    };
    for(let i = 0; i <= n; i++){
        if (i < n && ok(i)) {
            a ??= i;
            continue;
        }
        if (a != null) {
            if ((i - 1 - a) * step >= A.minLen) zones.push([
                a * step,
                (i - 1) * step
            ]);
            a = null;
        }
    }
    return zones;
}
export function createViewDirector({ layout, moments, momentAt, A, LV, towers = [], shops = [] }) {
    const L = layout.length, table = lakeTable(layout, LV, towers), zones = lakeZones(layout, moments, table, A, shops), n = table.length;
    const rel = (s, c)=>((s - c + L / 2) % L + L) % L - L / 2;
    const poses = moments.filter(ownsPose).map((m)=>[
            m.from - m.ramp,
            m.to + m.ramp
        ]), holds = poses.concat(zones);
    const fars = moments.filter((m)=>m.kind === 'far');
    const D = {
        farM: null,
        farK: 0,
        s: 0,
        dir: 1,
        locked: true,
        fade: 1,
        far: false,
        pick: 'auto',
        m: null,
        w: 0,
        lake: false,
        off: 0,
        table,
        zones
    };
    D.reset = (s)=>{
        D.s = s;
        D.dir = 1;
        D.locked = true;
        D.fade = 1;
        D.far = false;
    };
    D.lakeOff = (s)=>{
        const u = (s % L + L) % L / L * n, i = Math.floor(u) % n, t = u - Math.floor(u);
        return table[i].off + (table[(i + 1) % n].off - table[i].off) * t;
    };
    D.wetAt = (s)=>table[Math.round((s % L + L) % L / L * n) % n].wet;
    D.towerAt = (s)=>table[Math.round((s % L + L) % L / L * n) % n].tower;
    D.cycle = ()=>D.pick = VIEW_PICKS[(VIEW_PICKS.indexOf(D.pick) + 1) % VIEW_PICKS.length];
    D.update = (dt, hs, dist, ride = false)=>{
        const d = rel(hs, D.s);
        if (dt <= 0 || Math.abs(d) > A.jump) D.reset(hs);
        else {
            let slack = Math.min(A.slack[1], A.slack[0] + Math.max(0, dist - A.onRoad) * A.slackPer);
            const base = slack;
            for (const g of D.pick === 'follow' ? poses : holds){
                const c = rel(D.s, (g[0] + g[1]) / 2), hw = (g[1] - g[0]) / 2;
                const wild = base - A.slack[0], o = c * D.dir - hw;
                if (Math.abs(c) < hw) slack = Math.max(slack, hw + c * D.dir + A.hold + wild);
                else if (o >= 0 && o < 2 * A.hold + wild) slack = Math.max(slack, 2 * A.hold + wild);
            }
            if (d * D.dir < -slack) {
                D.dir = -D.dir;
                D.locked = false;
            }
            if (d * D.dir > 0) {
                if (D.locked && Math.abs(d) <= A.follow * dt) D.s = hs;
                else {
                    D.locked = false;
                    const go = Math.min(Math.abs(d) * (1 - Math.exp(-dt / A.catchTau)) + A.catchMin * dt, Math.abs(d));
                    D.s = ((D.s + Math.sign(d) * go) % L + L) % L;
                    if (Math.abs(d) - go < 0.05) D.locked = true;
                }
            }
            D.far = D.far ? dist > A.off[1] : dist > A.off[0];
            D.fade = Math.min(1, Math.max(0, D.fade + (D.far ? -1 : 1) * dt / A.fadeFor));
        }
        const f = fars.find((m)=>Math.abs(rel(D.s, (m.from + m.to) / 2)) < (m.to - m.from + m.ramp) / 2);
        if (f && (!D.farM || D.farK <= 0)) D.farM = f;
        D.farK = dt <= 0 ? f ? 1 : 0 : Math.min(1, Math.max(0, D.farK + (f && f === D.farM && !D.far ? 1 : -1) * dt / A.farFor));
        if (D.farK > 0) {
            D.m = D.farM;
            D.w = ss(D.farK);
        } else {
            const q = momentAt(D.s, true);
            D.m = q.m;
            D.w = q.w * ss(D.fade);
        }
        if (ride) {
            D.m = null;
            D.w = 0;
            D.farK = 0;
        }
        D.off = D.lakeOff(D.s);
        D.lake = ride ? false : D.pick === 'lake' ? D.wetAt(D.s) >= LV.minWet : D.pick === 'auto' && zones.some(([a, b])=>D.s >= a && D.s <= b);
        return D;
    };
    return D;
}
export { wrap180 };
