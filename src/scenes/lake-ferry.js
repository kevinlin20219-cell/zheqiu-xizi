import { ferryBoat, stopSign, STOP_SIGN, FERRY } from '../pieces/ferry.js';
import { createWake } from './lake-wake.js';
import { DOCK } from '../pieces/build3d.js';
import { mix, tone } from '../pieces/build3c.js';
const TAU = Math.PI * 2, wrap = (a)=>Math.atan2(Math.sin(a), Math.cos(a)), mod = (a, n)=>(a % n + n) % n;
export function ferryLine(D, V) {
    const P = D.line, n = P.length, cum = new Float64Array(n + 1), len = ()=>cum[n];
    for(let i = 0; i < n; i++){
        const a = P[i], b = P[(i + 1) % n];
        cum[i + 1] = cum[i] + Math.hypot(b[0] - a[0], b[1] - a[1]);
    }
    const find = (u)=>{
        let i = Math.min(n - 1, Math.floor(u / cum[n] * n));
        while(cum[i] > u)i--;
        while(cum[i + 1] <= u && i < n - 1)i++;
        return i;
    };
    const L = D.routeLength, head = new Float64Array(n), look = new Float64Array(n);
    for(let i = 0; i < n; i++){
        const a = P[(i + n - 2) % n], b = P[(i + 2) % n];
        head[i] = Math.atan2(b[0] - a[0], b[1] - a[1]);
    }
    {
        const w = Math.round(V.smooth / (cum[n] / n)), ks = Array.from({
            length: 6 * w + 1
        }, (_, j)=>Math.exp(-0.5 * ((j - 3 * w) / w) ** 2));
        for(let i = 0; i < n; i++){
            let sx = 0, sz = 0;
            for(let j = 0; j < ks.length; j++){
                const h = head[mod(i + j - 3 * w, n)];
                sx += Math.sin(h) * ks[j];
                sz += Math.cos(h) * ks[j];
            }
            look[i] = Math.atan2(sx, -sz) * 180 / Math.PI + (typeof V.side === 'function' ? V.side(cum[i], cum[n]) : V.side);
        }
    }
    const at = (u, o)=>{
        u = mod(u, cum[n]);
        const i = find(u), j = (i + 1) % n, t = (u - cum[i]) / (cum[i + 1] - cum[i] || 1), a = P[i], b = P[j];
        o.x = a[0] + (b[0] - a[0]) * t;
        o.z = a[1] + (b[1] - a[1]) * t;
        o.h = head[i] + wrap(head[j] - head[i]) * t;
        let ds = b[2] - a[2];
        if (ds < -L / 2) ds += L;
        o.s = mod(a[2] + ds * t, L);
        let dy = look[j] - look[i];
        dy = mod(dy + 180, 360) - 180;
        o.yaw = mod(look[i] + dy * t, 360);
        return o;
    };
    const lookNear = (x, z)=>{
        let b = 0, bd = Infinity;
        for(let i = 0; i < n; i += 3){
            const d = (P[i][0] - x) ** 2 + (P[i][1] - z) ** 2;
            if (d < bd) {
                bd = d;
                b = i;
            }
        }
        return look[b];
    };
    return {
        at,
        length: len(),
        n,
        lookNear
    };
}
export function seaOf(FD, IL) {
    const S = FD.stops, k = S.findIndex((q)=>q.isle), at = [
        S[k - 1].at,
        S[k].at,
        S[k + 1].at
    ], t = (x)=>{
        const v = Math.max(0, Math.min(1, (x - IL.harbor * 0.4) / (IL.harbor * 1.2)));
        return v * v * (3 - 2 * v);
    };
    return (u)=>{
        u = mod(u, FD.length);
        return u <= at[0] || u >= at[2] ? 0 : t(Math.min(...at.map((q)=>Math.abs(u - q))));
    };
}
export function createFerry(H, { PAL, FE, FD, FI, IL, RP, line, docks, onIsle = ()=>false, atS = ()=>0, traffic = ()=>[], doll, C, quality = {}, padAt, inWater, low = ()=>1, say = ()=>{}, onMode = ()=>{} }) {
    const Q = FE.sail, BD = FE.board, BB = FE.bob, V = FE.view, F = FERRY, dockOf = (id)=>docks.find((d)=>d.id === id), stops = FD.stops.map((q)=>({
            ...q,
            dock: dockOf(q.id)
        })), stops0 = stops.filter((q)=>!q.isle), ISLE_K = stops.findIndex((q)=>q.isle), RING = {
        isle: false,
        line,
        stops,
        len: line.length
    }, ringK = (k)=>stops.indexOf(stops0[k]), tell = (q)=>q.id === FI.isle.id ? IL.label : q.name;
    const trips = [], ease = (a, b, x)=>{
        const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
        return t * t * (3 - 2 * t);
    }, open = (u, at, len)=>ease(IL.harbor * 0.4, IL.harbor * 1.6, Math.min(...at.map((q)=>{
            const d = mod(u - q, len);
            return Math.min(d, len - d);
        })));
    const tripOf = (k)=>trips[k] || (trips[k] = (()=>{
            const T = FI.trips[k], at = [
                0,
                T.isleAt
            ], ln = ferryLine({
                line: T.line.map(([x, z])=>[
                        x,
                        z,
                        T.s
                    ]),
                routeLength: FD.routeLength
            }, {
                ...V,
                side: (u, len)=>V.side + (IL.look - V.side) * open(u, at, len)
            });
            return {
                isle: true,
                home: k,
                line: ln,
                len: ln.length,
                stops: [
                    {
                        ...stops0[k],
                        at: 0
                    },
                    {
                        id: FI.isle.id,
                        name: FI.isle.name,
                        s: T.s,
                        at: T.isleAt,
                        dock: dockOf(FI.isle.id)
                    }
                ]
            };
        })());
    let R = RING;
    const openAt = seaOf(FD, IL), openNow = (u)=>R.isle ? open(u, [
            R.stops[0].at,
            R.stops[1].at
        ], R.len) : openAt(u);
    {
        const bad = stops0.concat({
            name: FI.isle.name,
            dock: dockOf(FI.isle.id)
        }).filter((q)=>!q.dock).map((q)=>q.name);
        if (bad.length) throw new Error(`data/ferry.json 里的码头在布局里没有：${bad.join('、')}（重跑 python3 tools/build_ferry.py）`);
    }
    const boat = ferryBoat(PAL, H.paper, 21, quality);
    boat.name = 'lakeFerry';
    boat.visible = false;
    H.scene.add(boat);
    const B = {
        ...RP.boat,
        ...FE.wake
    }, wake = createWake(H, {
        B,
        y: RP.y,
        color: tone(mix(PAL.cream, PAL.water, RP.boat.tint), RP.boat.glow),
        dark: mix(PAL.cream, PAL.waterDeep, RP.boat.nightTint),
        n: 1,
        low,
        lowOut: RP.lowOut,
        inWater,
        padAt
    });
    const st = {
        state: 'moored',
        held: 0,
        k: 0,
        home: 0,
        ds: 0,
        dsLeft: 0,
        u: stops0[0].at,
        v: 0,
        p: 0,
        t: 0,
        off: false,
        fast: false,
        time: 0,
        ph: 0,
        night: 0
    }, now = {}, tmp = {}, seat = {
        x: 0,
        y: 0,
        z: 0,
        heading: 0,
        step: 0,
        gait: 0
    };
    R.line.at(st.u, now);
    const lamp = {
        x: 0,
        z: 0,
        hx: 0,
        hz: 0,
        y: FE.lamp.y,
        hy: FE.lamp.halo,
        k: 0,
        color: null,
        kind: 'stoneLantern',
        dist: FE.lamp.dist,
        s: 0
    };
    const W = (lx, lz, o = now)=>{
        const c = Math.cos(o.h), s = Math.sin(o.h);
        return [
            o.x + lx * c + lz * s,
            o.z - lx * s + lz * c
        ];
    };
    const ground = (x, z)=>{
        const q = H.walk.surface(x, z);
        return q ? q.y : C.dockH ?? 0.65;
    };
    const on = ()=>st.state !== 'moored';
    const target = ()=>R.stops[st.k];
    const use = (r, k)=>{
        R = r;
        st.k = k;
        st.u = r.stops[k].at;
        r.line.at(st.u, now);
        wake.leave(0);
    };
    const place = (dt)=>{
        R.line.at(st.u, now);
        const w = st.time * BB.hz * TAU, y = Math.sin(w) * BB.y;
        boat.position.set(now.x, 0, now.z);
        boat.rotation.y = now.h;
        boat.userData.all.position.y = y;
        boat.userData.all.rotation.z = Math.sin(w * 0.77 + 1) * BB.roll;
        boat.userData.all.rotation.x = Math.sin(w * 0.61) * BB.pitch;
        const go = Math.min(1, st.v / (Q.speed * 0.5));
        st.ph += dt * TAU * BB.row * (0.35 + 0.65 * go) * (st.fast ? 1.25 : 1);
        boat.userData.row(st.ph, BB.idle + (1 - BB.idle) * go);
        const [lx, lz] = W(0, F.lamp.z + 0.4);
        lamp.x = lamp.hx = lx;
        lamp.z = lamp.hz = lz;
        lamp.k = FE.lamp.k * st.p;
        return y;
    };
    let trip = null;
    const seatW = ()=>W(0, F.bow.z);
    function gangway() {
        const d = target().dock, c = Math.cos(d.yaw), s = Math.sin(d.yaw), loc = (x, z)=>{
            const dx = x - d.x, dz = z - d.z;
            return [
                dx * c - dz * s,
                dx * s + dz * c
            ];
        }, cl = (v, a)=>Math.max(-a, Math.min(a, v)), hw = DOCK.w / 2 - BD.inset, hl = DOCK.len / 2 - BD.inset;
        let best = null;
        for (const lz of BD.gates){
            const lx0 = F.half.w - BD.rail;
            for (const sd of [
                1,
                -1
            ]){
                const g = W(sd * lx0, lz), [a, b] = loc(...g), q = [
                    cl(a, hw),
                    Math.max(-DOCK.len / 2 - BD.tread, Math.min(hl, b))
                ], e = [
                    d.x + q[0] * c + q[1] * s,
                    d.z - q[0] * s + q[1] * c
                ], l = Math.hypot(e[0] - g[0], e[1] - g[1]);
                if (!best || l < best.l - 0.05) best = {
                    l,
                    g,
                    e
                };
            }
        }
        return best;
    }
    function beginBoard() {
        const p = H.hero.group.position;
        st.state = 'boarding';
        st.t = 0;
        st.off = false;
        trip = {
            leg: 0,
            x: p.x,
            z: p.z,
            y: ground(p.x, p.z),
            h: H.hero.group.rotation.y,
            t: 0
        };
        onMode('boat');
        say(`上船：${R.isle ? st.k ? `直接回${stops0[R.home].name}` : `直达${IL.label}` : `环湖船，下一站 ${tell(stops[(st.k + 1) % stops.length])}`}`);
    }
    function beginLeave() {
        const [x, z] = seatW();
        st.state = 'leaving';
        st.off = false;
        doll.userData.setSitting(false);
        trip = {
            leg: 0,
            x,
            z,
            y: F.deck,
            h: now.h,
            t: 0
        };
    }
    const stepTo = (tx, tz, dt, onBoat)=>{
        const dx = tx - trip.x, dz = tz - trip.z, d = Math.hypot(dx, dz), m = Math.min(d, BD.walk * dt);
        if (d > 0.02) {
            trip.x += dx / d * m;
            trip.z += dz / d * m;
            trip.h += wrap(Math.atan2(dx, dz) - trip.h) * (1 - Math.exp(-dt * BD.turn));
        }
        trip.y = onBoat ? F.deck : ground(trip.x, trip.z);
        seat.step = m;
        seat.gait = d > 0.05 ? 1 : 0;
        return d <= m + 0.02;
    };
    const hopTo = (a, b, ya, yb, dt)=>{
        trip.t += dt / BD.hop;
        const t = Math.min(1, trip.t);
        trip.x = a[0] + (b[0] - a[0]) * t;
        trip.z = a[1] + (b[1] - a[1]) * t;
        trip.y = ya + (yb - ya) * t + BD.arc * 4 * t * (1 - t);
        trip.h += wrap(Math.atan2(b[0] - a[0], b[1] - a[1]) - trip.h) * (1 - Math.exp(-dt * BD.turn));
        seat.gait = 0;
        if (t >= 1) {
            trip.t = 0;
            return true;
        }
        return false;
    };
    function walkTrip(dt, y) {
        const { g: G, e: E } = gangway(), S = seatW(), eY = ground(E[0], E[1]);
        seat.step = 0;
        if (st.state === 'boarding') {
            if (trip.leg === 0) {
                if (stepTo(E[0], E[1], dt, false)) trip.leg = 1;
            } else if (trip.leg === 1) {
                if (hopTo(E, G, eY, F.deck, dt)) trip.leg = 2;
            } else if (stepTo(S[0], S[1], dt, true)) {
                trip.t += dt;
                trip.h += wrap(now.h - trip.h) * (1 - Math.exp(-dt * BD.turn));
                if (Math.abs(wrap(now.h - trip.h)) < 0.15 || trip.t > 1) {
                    doll.userData.setSitting(true);
                    st.state = 'docked';
                    st.t = Q.wait - 1;
                    st.off = false;
                    trip = null;
                }
            }
        } else if (trip.leg === 0) {
            if (stepTo(G[0], G[1], dt, true)) trip.leg = 1;
        } else if (trip.leg === 1) {
            if (hopTo(G, E, F.deck, eY, dt)) trip.leg = 2;
        } else {
            const d = target().dock;
            if (stepTo(d.x, d.z, dt, false)) {
                st.state = 'moored';
                trip = null;
                seat.x = d.x;
                seat.z = d.z;
                seat.y = ground(d.x, d.z);
                if (R.isle) use(RING, st.k === 0 ? ringK(R.home) : ISLE_K);
                onMode('walk');
                return true;
            }
        }
        if (trip) {
            seat.x = trip.x;
            seat.z = trip.z;
            seat.y = trip.y + (trip.leg === 2 && st.state === 'boarding' ? y : 0);
            seat.heading = trip.h;
        }
        return false;
    }
    function headway(dt) {
        let g = Infinity;
        const far = Q.aside * openNow(st.u);
        for (const b of traffic()){
            b.push = b.push || 0;
            if (b.state === 'off' || b.state === 'fall') {
                b.push = 0;
                continue;
            }
            const dx = b.x - now.x, dz = b.z - now.z;
            if (dx * dx + dz * dz > (Q.see + 8) ** 2) {
                b.push = 0;
                continue;
            }
            const hd = b.show ?? b.hd;
            let hit = null;
            for(let u = -F.half.len; u < Q.see; u += 1.5){
                R.line.at(st.u + u, tmp);
                const ex = b.x - tmp.x, ez = b.z - tmp.z, c = Math.cos(tmp.h), s = Math.sin(tmp.h), rh = hd - tmp.h, side = ex * c - ez * s, wide = F.half.w + Q.room + Math.abs(Math.sin(rh)) * b.bw * 0.5 + Math.abs(Math.cos(rh)) * 0.8, long = 0.8 + Math.abs(Math.cos(rh)) * b.bw * 0.5;
                if (Math.abs(side) < wide + far && Math.abs(ex * s + ez * c) < long) {
                    hit = {
                        u,
                        side,
                        wide,
                        c,
                        s
                    };
                    break;
                }
            }
            if (hit) {
                const free = (sg)=>[
                        2,
                        5
                    ].every((m)=>inWater(b.x + hit.c * sg * (m + b.bw * 0.5), b.z - hit.s * sg * (m + b.bw * 0.5))), pre = b.pushTo || Math.sign(hit.side) || 1, sg = free(pre) ? pre : free(-pre) ? -pre : 0;
                b.pushTo = sg;
                b.pushC = [
                    hit.c,
                    hit.s
                ];
                if (hit.u > 0 && hit.wide - Math.abs(hit.side) > Q.room - 0.4) g = Math.min(g, Math.max(0, hit.u - F.half.len - 0.8));
            }
            b.push += ((hit && b.pushTo ? Q.push : 0) - b.push) * (1 - Math.exp(-dt * 3));
            if (!hit && b.push < 0.05) {
                b.push = 0;
                b.pushTo = 0;
            }
            if (b.push > 0 && b.pushTo) {
                const [c, s] = b.pushC, nx = b.x + c * b.pushTo * b.push * dt, nz = b.z - s * b.pushTo * b.push * dt;
                if (inWater(nx, nz)) {
                    b.x = nx;
                    b.z = nz;
                }
            }
        }
        return g;
    }
    function sail(dt) {
        const d = mod(target().at - st.u, R.len), top = (Q.speed + (IL.speed - Q.speed) * openNow(st.u)) * (st.fast ? Q.fast : 1), gap = headway(dt), want = Math.min(top, Math.sqrt(2 * Q.brake * d) + 0.12, Math.sqrt(2 * Q.brake * gap));
        st.held = want < 1 && gap < 3 ? st.held + dt : 0;
        st.v += Math.max(-Q.brake * 1.6 * dt, Math.min(Q.accel * dt, want - st.v));
        const m = Math.min(d, st.v * dt);
        st.u = mod(st.u + m, R.len);
        if (st.dsLeft > m) {
            st.ds *= 1 - m / st.dsLeft;
            st.dsLeft -= m;
        } else st.ds = st.dsLeft = 0;
        if (d - m < 0.03) {
            st.u = target().at;
            st.v = 0;
            st.state = 'docked';
            st.t = 0;
            if (!st.off) say(`${tell(target())}到了：按 B 下船`);
            else say(`${tell(target())}到了`);
        }
    }
    const shiftIn = (t)=>{
        const left = mod(R.stops[st.k].at - st.u, R.len), q = R.line.at(mod(st.u + Math.min(left, Q.speed * t), R.len), {});
        return [
            q.x - now.x,
            q.z - now.z
        ];
    };
    const D = {
        on,
        shiftIn,
        state: ()=>st.state,
        stops: stops0,
        line,
        isle: ()=>R.isle,
        ring: stops,
        home: ()=>st.home,
        route: ()=>R.isle ? R.home + 1 : 0,
        path: ()=>R.isle ? FI.trips[R.home].line : FD.line,
        stopsNow: ()=>R.stops,
        lookNear: (x, z)=>R.line.lookNear(x, z),
        trip: tripOf,
        boat,
        wake,
        lamp,
        now,
        raw: st,
        view: V,
        drive (dt) {
            if (!on()) return null;
            st.time += dt;
            if (st.state === 'sailing') sail(dt);
            else if (st.state === 'docked') {
                st.t += dt;
                if (st.off) beginLeave();
                else if (st.t >= Q.wait) {
                    st.k = (st.k + 1) % R.stops.length;
                    st.state = 'sailing';
                    st.off = R.isle;
                    say(R.isle ? `开船：${st.k ? `去${tell(target())}` : `回${target().name}`}，到了就下船` : `开船：下一站 ${tell(target())}（按 B 到站下船）`);
                }
            }
            if (st.state === 'boarding' || st.state === 'docked' && !st.off) headway(dt);
            const y = place(dt);
            if (trip) {
                if (walkTrip(dt, y)) return {
                    ...seat
                };
            } else {
                const [x, z] = seatW();
                seat.x = x;
                seat.z = z;
                seat.y = F.deck + y;
                seat.heading = now.h;
                seat.step = seat.gait = 0;
            }
            return seat;
        },
        update (dt) {
            const p = H.hero.group.position;
            if (!on()) {
                st.time += dt;
                st.v = 0;
                const isl = onIsle(p.x, p.z);
                if (isl !== (st.k === ISLE_K)) {
                    if (isl) {
                        const s = atS();
                        st.home = stops0.reduce((b, q, i)=>{
                            const e = (j)=>{
                                const d = mod(stops0[j].s - s, FD.routeLength);
                                return Math.min(d, FD.routeLength - d);
                            };
                            return e(i) < e(b) ? i : b;
                        }, 0);
                        use(RING, ISLE_K);
                    } else use(RING, ringK(st.home));
                }
                const d = Math.hypot(now.x - p.x, now.z - p.z);
                if (st.p < 0.02 && !isl && d > Q.reach + 10) {
                    let b = st.k, bd = d;
                    stops.forEach((q, i)=>{
                        if (q.isle) return;
                        const e = Math.hypot(q.dock.x - p.x, q.dock.z - p.z);
                        if (e < bd - 5) {
                            bd = e;
                            b = i;
                        }
                    });
                    if (b !== st.k) {
                        st.k = b;
                        st.u = stops[b].at;
                        wake.leave(0);
                    }
                }
                place(dt);
            }
            const near = on() || Math.hypot(now.x - p.x, now.z - p.z) < Q.reach, q = near ? 1 : 0;
            st.p = dt > 0 ? Math.max(0, Math.min(1, st.p + (q ? dt : -dt) / Q.rise)) : q;
            boat.visible = st.p > 0.01;
            if (boat.visible) boat.userData.follow(st.p * st.p * (3 - 2 * st.p));
            const dx = Math.sin(now.h), dz = Math.cos(now.h);
            wake.lay(0, now.x, now.z, dx, dz, F.half.len * 2, st.v / (Q.speed * 0.5), st.p > 0.95 && st.v > 0.5, true);
            wake.update(dt);
        },
        setNight (k) {
            st.night = k;
            boat.userData.setNight(k);
            wake.setNight(k);
        },
        stopNear (x, z) {
            if (on()) return null;
            let b = null, bd = Q.near;
            R.stops.forEach((q, i)=>{
                const d = Math.hypot(q.dock.x - x, q.dock.z - z);
                if (d < bd) {
                    bd = d;
                    b = i;
                }
            });
            return b == null ? null : R.stops[b];
        },
        pressIsle (riding) {
            if (on()) return false;
            const p = H.hero.group.position, q = D.stopNear(p.x, p.z);
            if (!q) return false;
            if (riding) {
                say('自行车上不了船：先到租车点还车');
                return true;
            }
            if (q.isle) {
                use(tripOf(st.home), 1);
                D.board(1);
            } else {
                use(tripOf(stops0.indexOf(q)), 0);
                D.board(0);
            }
            return true;
        },
        press (riding) {
            const p = H.hero.group.position;
            if (!on()) {
                const q = D.stopNear(p.x, p.z);
                if (!q) return false;
                if (riding) {
                    say('自行车上不了船：先到租车点还车');
                    return true;
                }
                D.board(R.stops.indexOf(q));
                return true;
            }
            if (st.state === 'docked') {
                st.off = true;
                return true;
            }
            if (st.state === 'sailing') {
                st.off = !st.off;
                say(st.off ? `到${tell(target())}下船` : R.isle ? '不下船，靠一下岸再坐回去' : '不下船，接着坐');
            }
            return true;
        },
        board (k) {
            if (on()) return;
            st.k = k;
            if (!R.isle && k !== ISLE_K) st.home = stops0.indexOf(stops[k]);
            else if (R.isle) st.home = R.home;
            st.u = R.stops[k].at;
            st.v = 0;
            st.p = Math.max(st.p, 0.02);
            R.line.at(st.u, now);
            st.ds = mod(atS() - now.s + FD.routeLength / 2, FD.routeLength) - FD.routeLength / 2;
            st.dsLeft = IL.blend;
            beginBoard();
        },
        seatAt (k, extra = 0, isle = false) {
            R = isle ? tripOf(k) : RING;
            const S = R.stops, a = isle ? 0 : ringK(k);
            trip = null;
            st.home = k;
            st.ds = 0;
            st.dsLeft = 0;
            st.k = (a + 1) % S.length;
            st.u = mod(S[a].at + extra, R.len);
            for(let n = 0; n < S.length && mod(S[st.k].at - S[a].at, R.len) < extra; n++)st.k = (st.k + 1) % S.length;
            st.state = 'sailing';
            st.off = R.isle;
            st.p = 1;
            st.v = Q.speed;
            R.line.at(st.u, now);
            wake.leave(0);
            doll.userData.setSitting(true);
            onMode('boat');
        },
        setFast (v) {
            st.fast = v;
        },
        yawBy: (x, z)=>{
            let b = now.yaw, bd = Infinity;
            for(let u = V.face[0]; u <= V.face[1]; u += 6){
                const o = R.line.at(st.u + u, tmp), d = (o.x - x) ** 2 + (o.z - z) ** 2;
                if (d < bd) {
                    bd = d;
                    b = o.yaw;
                }
            }
            if (!D.turning()) return b;
            const e = mod(b - now.yaw + 180, 360) - 180;
            return now.yaw + Math.max(-V.landLead, Math.min(V.landLead, e));
        },
        yaw: (ahead = 0)=>ahead ? R.line.at(st.u + ahead, tmp).yaw : now.yaw,
        open: ()=>on() ? openNow(st.u) : 0,
        turning: ()=>{
            if (st.state !== 'sailing') return false;
            const n = R.stops.length, a = R.stops[mod(st.k - 1, n)], b = target();
            return (a.id === FI.isle.id || b.id === FI.isle.id) && Math.min(mod(b.at - st.u, R.len), mod(st.u - a.at, R.len)) < IL.land;
        },
        gangway,
        s: ()=>mod(now.s + st.ds, FD.routeLength),
        reveal: ()=>FE.sail.reach,
        hud () {
            const n = tell(target());
            if (R.isle && st.state === 'sailing') return `乘船 · ${st.k ? '去' : '回'}${n}${st.off ? '' : '（不下船）'}`;
            return st.state === 'sailing' ? `乘船 · 下一站 ${n}${st.off ? '（下船）' : '：按 B 到站下船'}` : st.state === 'docked' ? `乘船 · ${n}：按 B 下船` : '乘船';
        },
        rings: (()=>{
            const N = Math.ceil((Q.ahead + Q.astern) / Q.every), pool = Array.from({
                length: 3 + N
            }, ()=>[
                    0,
                    0,
                    0
                ]), out = [];
            return ()=>{
                out.length = 0;
                if (st.p < 0.02) return out;
                for(let i = 0; i < 3; i++){
                    const [x, z] = W(0, (i - 1) * 3.6), r = pool[i];
                    r[0] = x;
                    r[1] = z;
                    r[2] = Q.bow;
                    out.push(r);
                }
                const p = H.hero.group.position;
                if (on() || D.stopNear(p.x, p.z)) for(let i = 0; i < N; i++){
                    R.line.at(st.u - Q.astern + i * Q.every, tmp);
                    const r = pool[i + 3];
                    r[0] = tmp.x;
                    r[1] = tmp.z;
                    r[2] = Q.bow;
                    out.push(r);
                }
                return out;
            };
        })(),
        reset () {
            if (on()) {
                doll.userData.setSitting(false);
                onMode('walk');
            }
            trip = null;
            st.state = 'moored';
            st.off = false;
            st.v = st.p = 0;
            st.ds = 0;
            if (R.isle) use(RING, ringK(R.home));
            wake.reset();
        }
    };
    return D;
}
export function dockSign(PAL, paper, dk, camYaw, rideYaw, quality) {
    let d = mod(rideYaw - camYaw + 180, 360) - 180;
    if (d > 90) d -= 180;
    else if (d < -90) d += 180;
    const g = stopSign(PAL, paper, dk.name, 40, quality);
    g.name = 'ferry stop sign';
    g.position.set(-dk.boatSide * STOP_SIGN.at[0], 0, STOP_SIGN.at[1]);
    g.rotation.y = (360 - camYaw - d / 2) * Math.PI / 180 - dk.yaw;
    return g;
}
