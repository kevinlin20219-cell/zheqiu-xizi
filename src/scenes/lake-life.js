import * as THREE from 'three';
import { mix, tone } from '../pieces/build3c.js';
import { cloneMaterial, paperFloat, PAPER_SWAY } from 'papercraft/lib/paperkit-3d.js';
import { createLeaves } from './lake-leaves.js';
import { createRipples } from './lake-ripples.js';
import { createWake } from './lake-wake.js';
import { createWaves } from './lake-waves.js';
import { createSparrows } from './lake-sparrows.js';
import { createEgrets } from './lake-birds.js';
import { placeKind } from '../pieces/library.js';
import { puppet, PUPPETS, EXTRA_WEAR, BOATMAN } from '../pieces/walkers.js';
import { cut } from '../pieces/build3e.js';
const rngOf = (seed)=>{
    let a = seed >>> 0;
    return ()=>{
        a = a + 0x6d2b79f5 >>> 0;
        let t = Math.imul(a ^ a >>> 15, 1 | a);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
};
const lerp = (a, b, t)=>a + (b - a) * t;
const pick = (r, v)=>Array.isArray(v) ? lerp(v[0], v[1], r()) : v;
const angTo = (a, b)=>{
    let d = (b - a) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
};
export function createLakeLife(H, { PAL, LF, C, layout, K, st, moment = null, blockers = ()=>[], decks = ()=>[], moored = ()=>[], spans = [], keepOut = ()=>[], signSight = ()=>[], coverSight = ()=>[], viewYaw = ()=>0, waveYaw = ()=>0, padAt = ()=>9, noBoat = ()=>false, camShift = ()=>null, lampAt = ()=>0, bigBoxes = ()=>[], tagFold = ()=>false, statics = ()=>[], ducks = ()=>[], props = ()=>[], trees = ()=>[], obstacles = ()=>[], beats = [], seed = 41 }) {
    const r = rngOf(seed), W = LF.walkers, BT = LF.boats, len = layout.length;
    const wrap = (s)=>(s % len + len) % len;
    const dS = (a, b)=>{
        let d = a - b;
        if (d > len / 2) d -= len;
        if (d < -len / 2) d += len;
        return d;
    };
    const tang = (s)=>{
        const [x0, z0] = layout.pointAt(s - 0.6), [x1, z1] = layout.pointAt(s + 0.6), l = Math.hypot(x1 - x0, z1 - z0) || 1;
        return [
            (x1 - x0) / l,
            (z1 - z0) / l
        ];
    };
    const groundY = (x, z)=>{
        const s = H.walk._top(x, z);
        return s ? s.y : 0;
    };
    const walkable = (x, z)=>{
        const q = H.walk.surface(x, z);
        return !!q && q.y < 10;
    };
    const cam = ()=>H.camera.position;
    let night = 0;
    let corr = null;
    const corrOf = ()=>{
        if (corr) return corr;
        const w = moment ? moment(st.s).w : 0, c = cam(), t = H.target, fx = t.x - c.x, fz = t.z - c.z, fl = Math.hypot(fx, fz) || 1;
        return corr = {
            on: w >= 0.2 && H.camera.matrixWorld.elements[9] < Math.sin(LF.lively.corridorPitch * Math.PI / 180),
            cx: c.x,
            cz: c.z,
            ux: fx / fl,
            uz: fz / fl
        };
    };
    const inCorridor = (x, z)=>{
        const q = corrOf();
        if (!q.on) return false;
        const px = x - q.cx, pz = z - q.cz, along = px * q.ux + pz * q.uz, perp = Math.abs(px * q.uz - pz * q.ux);
        return along > 0 && along < LF.corridor[1] && perp < LF.corridor[0] / 2;
    };
    const walkers = [];
    for(let i = 0; i < W.count; i++){
        const more = i >= PUPPETS.length, v = more ? 2 : i, ht = +lerp(W.height[0], W.height[1], v * 2 % 3 / 2).toFixed(2), P = puppet(PAL, H.paper, v, ht, 300 + v, {
            ppu: W.ppu,
            effects: 0,
            gait: W.gait,
            head: W.head
        }, more ? {
            ...PUPPETS[v],
            ...EXTRA_WEAR
        } : null);
        const h = H.popup(null, null, {
            node: P.group,
            height: ht,
            x: 0,
            z: 0,
            yaw: 0,
            sway: 0,
            level: true
        });
        h.reset(0);
        h.group.visible = false;
        h.life = true;
        walkers.push({
            rr: rngOf(seed * 7919 + 101 + i),
            h,
            P,
            v,
            ht,
            s: 0,
            lane: 0,
            dir: 1,
            sp: 1,
            walked: 0,
            gait: 0,
            yaw: 0,
            state: 'off',
            t: 0,
            dodge: 0,
            clock: 0,
            pausing: false,
            x: 0,
            z: 0
        });
    }
    const pupMats = new Set();
    for (const w of walkers)w.P.group.traverse((o)=>{
        if (o.isMesh) {
            for (const m of [].concat(o.material))if (m.emissive && m.map) pupMats.add(m);
        }
    });
    const liftPuppets = (k)=>{
        for (const m of pupMats){
            m.emissiveMap = m.map;
            m.emissive.setRGB(1, 1, 1);
            m.emissiveIntensity = k * W.nightLift;
            m.needsUpdate = true;
        }
    };
    const posAt = (s, off)=>{
        const [x, z] = layout.pointAt(s), [tx, tz] = tang(s);
        return [
            x - tz * off,
            z + tx * off,
            tx,
            tz
        ];
    };
    const reachMemo = new Map(), reachAt = (s, sd, rail = LF.walkers.cover.edge)=>{
        const q = Math.round(wrap(s)), k = q * sd;
        if (!H.walk.surface(...posAt(q, 0))) return 0;
        if (!reachMemo.has(k)) {
            let m = 0;
            for(let o = 0.3; o <= 4.5; o += 0.3){
                if (!walkable(...posAt(q, sd * o))) break;
                m = o;
            }
            reachMemo.set(k, m);
        }
        return Math.max(0, reachMemo.get(k) - rail);
    };
    const frontAt = (s)=>{
        const va = viewYaw(s), [ax, az] = posAt(s, 0), [bx, bz] = posAt(s, 1);
        return (bx - ax) * Math.sin(va) + (bz - az) * Math.cos(va);
    };
    const gapX = (w)=>W.part.gap + (W.part.gapX - W.part.gap) * (w.fx ?? 0);
    const wideOf = (w)=>w.P.kid ? W.kid.wide : w.v === 2 ? W.cover.umbrella : 0;
    const walkBox = (x, z, extra, y = groundY(x, z))=>{
        const e = H.camera.matrixWorld.elements, R = W.cover.box, hw = R.hw + extra + R.pad;
        _wb.set(x, y, z).project(H.camera);
        const x0 = _wb.x, y0 = _wb.y;
        if (_wb.z > 1) return [
            9,
            9,
            9,
            9
        ];
        _wb.set(x, y + R.h, z).project(H.camera);
        const x1 = _wb.x, y1 = _wb.y;
        _wb.set(x + e[0] * hw, y, z + e[2] * hw).project(H.camera);
        const d = Math.abs(_wb.x - x0);
        return [
            Math.min(x0, x1) - d,
            Math.max(x0, x1) + d,
            Math.min(y0, y1),
            Math.max(y0, y1)
        ];
    }, _wb = new THREE.Vector3();
    const boxHit = (a, b)=>a[0] < b[1] && b[0] < a[1] && a[2] < b[3] && b[2] < a[3];
    const squeeze = (d)=>{
        const M = W.cover.room, sm = wrap(st.s + d * W.cover.meetAt), f0 = frontAt(sm), need = lerp(M.need[0], M.need[1], Math.abs(f0));
        let best = need;
        for (const sd of Math.abs(f0) > W.cover.meetSide ? [
            -Math.sign(f0)
        ] : [
            1,
            -1
        ]){
            let w0 = 0;
            for(let o = M.step; o <= need + 0.01; o += M.step){
                if (![
                    -M.span,
                    0,
                    M.span
                ].every((u)=>walkable(...posAt(wrap(sm + u), sd * (o + W.cover.rail))))) break;
                w0 = o;
            }
            best = Math.min(best, Math.max(0, need - w0));
        }
        const [mx, mz] = posAt(sm, 0);
        return best + (keepOut().some(([kx, kz])=>Math.hypot(kx - mx, kz - mz) < M.sign) ? M.signCost : 0);
    };
    function placeWalker(w, s, free = false, dir = 0) {
        let lane = (w.rr() < 0.5 ? -1 : 1) * pick(w.rr, W.lane);
        if (!free && dir < 0) {
            const sm = wrap(st.s + dS(wrap(s), st.s) * W.cover.meetAt), f0 = frontAt(sm);
            if (Math.abs(f0) > W.cover.meetSide && walkable(...posAt(wrap(s), -Math.sign(f0) * Math.abs(lane)))) lane = -Math.sign(f0) * Math.abs(lane);
        }
        if (!free) {
            if (inCorridor(...posAt(wrap(s), lane))) lane = -lane;
            const [qx, qz] = posAt(wrap(s), lane);
            if (inCorridor(qx, qz) || !walkable(qx, qz) || keepOut().some(([kx, kz, kr])=>Math.abs(kx - qx) < kr + W.keep && Math.hypot(kx - qx, kz - qz) < kr + W.keep)) return false;
        }
        w.gen = (w.gen || 0) + 1;
        w.pin = false;
        w.born = time;
        w.s = wrap(s);
        w.dir = w.rr() < 0.5 ? 1 : -1;
        if (dir) w.dir = dir;
        w.sp = pick(w.rr, W.speed);
        w.lane = lane;
        w.lat = lane;
        w.dodge = 0;
        w.pausing = w.rr() < W.pauseShare;
        w.clock = pick(w.rr, w.pausing ? W.pauseFor : W.walkFor) * (0.3 + 0.7 * w.rr());
        if (dir && w.rr() >= W.stand) w.pausing = false;
        w.tgt = null;
        w.gait = w.pausing ? 0 : 1;
        w.chk = 0;
        w.leaving = 0;
        w.k = 1;
        w.y0 = null;
        const [x, z, tx, tz] = posAt(w.s, w.lane);
        w.x = x;
        w.z = z;
        w.yaw = Math.atan2(tx * w.dir, tz * w.dir);
        w.h.group.position.set(x, groundY(x, z), z);
        w.h.group.rotation.y = w.yaw;
        w.h.group.visible = true;
        w.state = 'rise';
        w.t = 0;
        w.h.reset(0);
        spawnCool = PO.gap + Math.max(spawnCool, -lastDt);
    }
    {
        const q = rngOf(seed * 131 + Math.round(st.s));
        for(let i = walkers.length - 1; i > 0; i--){
            const j = Math.floor(q() * (i + 1));
            [walkers[i], walkers[j]] = [
                walkers[j],
                walkers[i]
            ];
        }
    }
    const _pw = new THREE.Vector3(), PO = LF.pop;
    const riseP = (t)=>{
        const u = Math.min(1, t / PO.rise), a = PO.peak, o = PO.overshoot;
        return u < a ? (1 + o) * (1 - Math.cos(Math.PI * u / a)) / 2 : 1 + o * (1 + Math.cos(Math.PI * (u - a) / (1 - a))) / 2;
    };
    const fallP = (t, p0)=>{
        const u = t / PO.fall;
        if (u < 1) return p0 * (1 - u * u);
        const b = (t - PO.fall) / PO.landT;
        return b < 1 ? PO.land * Math.sin(Math.PI * b) : 0;
    };
    const fallDone = (t)=>t >= PO.fall + PO.landT;
    const poseHinges = (hs, p)=>{
        for (const h of hs)if (h) h.reset(Math.max(0, p));
    };
    let spawnCool = 0, sharpCool = 0, lastDt = 0;
    const fold = (o)=>{
        o.p0 = o.h.p;
        o.state = 'fall';
        o.t = 0;
    };
    const tooClose = (w, s)=>walkers.some((o)=>o !== w && o.state !== 'off' && Math.abs(dS(o.s, s)) < Math.max(o.v === w.v ? W.sameGap : W.gap, dS(s, o.s) * o.dir > 0 && o.state === 'walk' ? W.gapBehind : 0));
    const WV = LF.waves, waves = createWaves(H, {
        W: WV,
        light: mix(PAL.cream, PAL.water, WV.tint),
        dark: tone(PAL.waterDeep, WV.darkTone),
        swell: mix(PAL.water, PAL.cream, WV.swell.tint),
        nightSwell: mix(PAL.water, PAL.waterDeep, WV.swell.nightTint),
        nightLight: mix(PAL.cream, PAL.waterDeep, WV.nightTint),
        nightDark: tone(PAL.waterDeep, WV.nightDark),
        inWater: (x, z)=>layout.inWater(x, z),
        onPad: (x, z)=>padAt(x, z) < 0,
        yawAt: waveYaw
    });
    const RP = LF.ripples, ripples = createRipples(H, {
        RP,
        color: mix(PAL.cream, PAL.water, RP.tint),
        dark: mix(PAL.cream, PAL.waterDeep, RP.nightTint)
    }), ring = (q, x, z)=>{
        if ([
            0,
            1,
            2,
            3
        ].every((k)=>layout.inWater(x + Math.cos(k * 1.571) * q.r[1], z + Math.sin(k * 1.571) * q.r[1]))) ripples.emit({
            x,
            z,
            r0: q.r[0],
            r1: q.r[1],
            w: q.w,
            dur: q.dur,
            yaw: (x * 7.3 + z * 3.1) % 6.28
        });
    };
    const wake = createWake(H, {
        B: RP.boat,
        y: RP.y,
        color: tone(mix(PAL.cream, PAL.water, RP.boat.tint), RP.boat.glow),
        dark: mix(PAL.cream, PAL.waterDeep, RP.boat.nightTint),
        n: LF.boats.count,
        low: ()=>ripples.low(),
        lowOut: RP.lowOut,
        inWater: (x, z)=>layout.inWater(x, z),
        padAt
    });
    const vee = (x, z, dx, dz, L, B, own)=>{
        const yaw = Math.atan2(-dz, dx), R = B.R * L, lo = 1 + (ripples.low() - 1) * RP.lowOut;
        for (const sd of [
            -1,
            1
        ])for (const [at, off, len, dur, out] of [
            B.stern,
            B.bow
        ].map(([a0, o0, ...q])=>[
                a0,
                o0 * lo,
                ...q
            ])){
            const a = yaw + sd * B.open, nx = sd * dz, nz = -sd * dx, px = x + dx * L * at + nx * L * off, pz = z + dz * L * at + nz * L * off;
            if (!layout.inWater(px + nx, pz + nz)) continue;
            const cx = Math.cos(a), cz = -Math.sin(a), s1 = Math.sign((cz * nx - cx * nz) * sd) || 1, qx = cz * sd * s1, qz = -cx * sd * s1;
            ripples.emit({
                x: px - qx * R,
                z: pz - qz * R,
                yaw: Math.atan2(-qz, qx),
                r0: R,
                r1: R,
                w: B.w * L,
                spread: len * L / 2 / R,
                dur,
                own,
                flat: true,
                vx: nx * out,
                vz: nz * out
            });
        }
    };
    const _fl = {};
    let duckList = [], duckT = 0;
    function updateDucks(dt) {
        if ((duckT -= dt) <= 0) {
            duckT = 1;
            duckList = ducks();
        }
        for (const h of duckList){
            if (h.p < 0.95) continue;
            const q = h.lake;
            q.arcOn = Math.max(0, (q.arcOn || 0) - dt);
            paperFloat(PAPER_SWAY.t.value, h.x, h.z, _fl, q.swim);
            if (_fl.turning) {
                if (!q.turned) {
                    ripples.fade(q, RP.duck.clear);
                    q.turned = true;
                    q.arcT = RP.duck.clear;
                }
                {
                    const c = h.pivot.children[0], sg = Math.sign(c ? c.scale.x : 1) || 1, a = h.group.rotation.y, hx = Math.cos(a) * sg * Math.cos(_fl.yaw) - Math.sin(a) * Math.sin(_fl.yaw), hz = -Math.sin(a) * sg * Math.cos(_fl.yaw) - Math.cos(a) * Math.sin(_fl.yaw);
                    for (const o of ripples.live)if (o.own === q && !o.die && Math.cos(o.yaw) * hx - Math.sin(o.yaw) * hz > RP.duck.arc.front) o.die = RP.duck.arc.off;
                }
                if ((q.arcT -= dt) <= 0) {
                    q.arcT = RP.duck.arc.again;
                    q.arcOn = RP.duck.arc.dur;
                    const A = RP.duck.arc, c = h.pivot.children[0], sc = c ? c.scale.x : 1, a = h.group.rotation.y, sg = Math.sign(sc) || 1, hx = Math.cos(a) * sg * Math.cos(_fl.yaw) - Math.sin(a) * Math.sin(_fl.yaw), hz = -Math.sin(a) * sg * Math.cos(_fl.yaw) - Math.cos(a) * Math.sin(_fl.yaw), x = h.x + Math.cos(a) * _fl.dx * sc + Math.sin(a) * _fl.dz, z = h.z - Math.sin(a) * _fl.dx * sc + Math.cos(a) * _fl.dz;
                    if (q.swim && layout.inWater(x - hx * A.r[1], z - hz * A.r[1])) ripples.emit({
                        own: q,
                        x,
                        z,
                        r0: A.r[0],
                        r1: A.r[1],
                        w: A.w,
                        spread: A.open,
                        dur: A.dur,
                        yaw: Math.atan2(hz, -hx)
                    });
                }
                q.rip = 0;
                continue;
            }
            q.turned = false;
            if (_fl.go < RP.duck.from || q.arcOn > 0) continue;
            if ((q.rip = (q.rip ?? Math.abs(q.x * 1.7 + q.z) % 1 * RP.duck.every) - dt) > 0) continue;
            q.rip = RP.duck.every;
            const c = h.pivot.children[0], sc = c ? c.scale.x : 1, a = h.group.rotation.y;
            const d = (_fl.dir || 1) * (Math.sign(sc) || 1);
            if (q.swim) vee(h.x + Math.cos(a) * _fl.dx * sc + Math.sin(a) * _fl.dz, h.z - Math.sin(a) * _fl.dx * sc + Math.cos(a) * _fl.dz, Math.cos(a) * d, -Math.sin(a) * d, RP.duck.len, RP.duck, q);
        }
    }
    const boats = [];
    const dashPts = [
        [
            -0.5,
            -0.09
        ],
        [
            0.5,
            -0.09
        ],
        [
            0.56,
            0
        ],
        [
            0.5,
            0.09
        ],
        [
            -0.5,
            0.09
        ],
        [
            -0.56,
            0
        ]
    ];
    const wakeOf = (i, bw)=>{
        if (!BT.wake.show) return new THREE.Group();
        if (BT.wake.strip) {
            const g = new THREE.Group(), WK = BT.wake, L = bw * WK.len, a = WK.spread / 2 * Math.PI / 180, w0 = bw * WK.w0, w1 = bw * WK.w1, c0 = tone(mix(PAL.cream, PAL.water, WK.tint), WK.lift);
            for (const sd of [
                -1,
                1
            ]){
                const pts = (()=>{
                    const up = [], dn = [], N = 14;
                    for(let k = 0; k <= N; k++){
                        const t = k / N, x = -L * t, y = -sd * WK.bow * L * t * t, h = (w0 * (1 - t) + w1 * t) * Math.sin(Math.PI * Math.min(1, 0.08 + t * 0.92)) ** 0.6;
                        up.push([
                            x,
                            y + h
                        ]);
                        dn.push([
                            x,
                            y - h
                        ]);
                    }
                    return [
                        ...up,
                        ...dn.reverse()
                    ];
                })(), d = cut('wakeStrip' + i + sd, pts, {
                    paper: H.paper,
                    thickness: 0.02,
                    pxPerUnit: 48,
                    seed: 900,
                    edgeWidth: 0,
                    keyline: false,
                    paint: (P)=>{
                        P.gradient(c0, mix(c0, PAL.water, 0.75), Math.PI);
                        P.felt(0.12);
                    },
                    folds: [],
                    back: 'mirror',
                    contact: false
                });
                d.rotation.x = -Math.PI / 2;
                const q = new THREE.Group();
                q.add(d);
                q.rotation.y = -sd * a;
                q.position.z = sd * bw * WK.gap;
                g.add(q);
            }
            return g;
        }
        const g = new THREE.Group(), n = BT.wake.n, L = bw * BT.wake.len, Wd = bw * BT.wake.w / 2, seg = Math.hypot(L, Wd) / n, ang = Math.atan2(Wd, L);
        for (const sd of [
            -1,
            1
        ])for(let k = 0; k < n; k++){
            const t = (k + 0.5) / n, d = cut('wakeDash', dashPts, {
                paper: H.paper,
                thickness: 0.02,
                pxPerUnit: 48,
                seed: 900,
                edgeWidth: 0,
                keyline: false,
                paint: (P)=>{
                    P.fill(tone(mix(PAL.cream, PAL.water, BT.wake.tint), BT.wake.lift));
                    P.felt(0.12);
                },
                folds: [],
                back: 'mirror',
                contact: false
            });
            d.material = [].concat(d.material).map((m)=>{
                const c = cloneMaterial(m);
                c.color.lerp(new THREE.Color(PAL.water), 0.5 * t);
                return c;
            });
            d.rotation.x = -Math.PI / 2;
            const a = new THREE.Group();
            a.add(d);
            a.position.set(-t * L, 0, sd * t * Wd);
            a.rotation.y = -sd * ang;
            a.scale.set(seg * 0.78 * (1 - 0.35 * t), 1, bw * BT.wake.width / 0.18 * (1 - 0.3 * t));
            g.add(a);
        }
        return g;
    };
    for(let i = 0; i < BT.count; i++){
        const k = BT.kinds[i % BT.kinds.length];
        if (!K[k]) continue;
        const { main, back } = placeKind(H, K, k, {
            x: 0,
            z: 0,
            scale: 1,
            sway: 0
        });
        for (const h of [
            main,
            back
        ])if (h) {
            h.reset(0);
            h.group.visible = false;
        }
        const bw = (K[k].pts || []).reduce((m, p)=>Math.max(m, Math.abs(p[0])), 1) * 2;
        const bh = (K[k].pts || []).reduce((m, p)=>Math.max(m, p[1]), 1), lamp = cut('boatLamp', [
            [
                -0.22,
                -0.3
            ],
            [
                0.22,
                -0.3
            ],
            [
                0.3,
                -0.12
            ],
            [
                0.3,
                0.12
            ],
            [
                0.22,
                0.3
            ],
            [
                -0.22,
                0.3
            ],
            [
                -0.3,
                0.12
            ],
            [
                -0.3,
                -0.12
            ]
        ], {
            paper: H.paper,
            thickness: 0.04,
            pxPerUnit: 64,
            seed: 950,
            edgeWidth: 0,
            keyline: true,
            ink: '#3a291c',
            paint: (P)=>{
                P.fill(PAL.cinnabar);
                P.layer((gg)=>{
                    gg.beginPath();
                    gg.ellipse(0, 0, 0.17, 0.19, 0, 0, Math.PI * 2);
                    gg.fill();
                }, PAL.persimmon, {
                    lip: 0,
                    shadow: 0
                });
                P.layer((gg)=>{
                    gg.beginPath();
                    gg.ellipse(0, 0, 0.09, 0.13, 0, 0, Math.PI * 2);
                    gg.fill();
                }, PAL.lampLight, {
                    lip: 0,
                    shadow: 0
                });
                P.felt(0.15);
                P.layer((gg)=>{
                    for (const x of [
                        -0.2,
                        -0.105,
                        0,
                        0.105,
                        0.2
                    ])gg.fillRect(x - 0.011, -0.24, 0.022, 0.48);
                }, tone(PAL.cinnabar, 0.55), {
                    lip: 0,
                    shadow: 0
                });
                P.layer((gg)=>{
                    gg.fillRect(-0.3, -0.3, 0.6, 0.07);
                    gg.fillRect(-0.3, 0.23, 0.6, 0.07);
                }, PAL.ochre, {
                    lip: 0.2
                });
            },
            folds: [],
            back: 'mirror',
            contact: false
        });
        lamp.position.set(-bw * BT.lamp.at, bh * BT.lamp.y, 0.12);
        if (main.pivot.children[0]) main.pivot.children[0].add(lamp);
        {
            const pl = bh * (BT.lamp.y - BT.lamp.deck), hk = BT.lamp.hook, pw = 0.05, pole = cut('boatPole' + k, [
                [
                    -pw,
                    -pl
                ],
                [
                    pw,
                    -pl
                ],
                [
                    pw,
                    0.62
                ],
                [
                    -hk,
                    0.5
                ],
                [
                    -hk,
                    0.42
                ],
                [
                    -pw,
                    0.5
                ]
            ], {
                paper: H.paper,
                thickness: 0.04,
                pxPerUnit: 48,
                seed: 951,
                edgeWidth: 0,
                keyline: true,
                ink: '#3a291c',
                paint: (P)=>{
                    P.fill(tone(PAL.ochre, 0.6));
                },
                folds: [],
                back: 'mirror',
                contact: false
            });
            pole.position.set(hk, 0, -0.03);
            pole.userData.unlit = true;
            lamp.add(pole);
        }
        const wake = new THREE.Group(), wk = wakeOf(i, bw);
        wake.add(wk);
        wake.visible = false;
        H.scene.add(wake);
        const M = BT.man, man = puppet(PAL, H.paper, 0, M.h, 960, {
            ppu: W.ppu,
            effects: 0,
            gait: W.gait,
            head: W.head
        }, BOATMAN), mg = new THREE.Group();
        mg.add(man.group);
        main.pivot.add(mg);
        const oar = new THREE.Group(), ow = M.oarW / 2, oc = cut('boatOar', [
            [
                0,
                -ow
            ],
            [
                0,
                ow
            ],
            [
                -M.oarLen,
                ow
            ],
            [
                -M.oarLen - M.bladeL,
                M.bladeW * 0.45
            ],
            [
                -M.oarLen - M.bladeL,
                -M.bladeW * 0.55
            ],
            [
                -M.oarLen,
                -ow
            ]
        ], {
            paper: H.paper,
            thickness: 0.04,
            pxPerUnit: 48,
            seed: 961,
            edgeWidth: 0,
            keyline: true,
            ink: tone(PAL.ink, 1.2),
            paint: (P)=>{
                P.fill(tone(PAL.ochre, 0.72));
                P.felt(0.2);
            },
            folds: [],
            back: 'mirror',
            contact: false
        });
        oc.rotation.z = M.oarTilt;
        oar.add(oc);
        oar.position.set(-M.h * 0.12, M.h * 0.55, 0.1);
        mg.add(oar);
        const GS = BT.gusset, wood = mix(PAL.ochre, PAL.pillar, 0.15), gus = new THREE.Group(), gp = (k0, pts, col)=>cut(k0 + k, pts.map(([x, y])=>[
                    x * bw,
                    y * bh
                ]), {
                paper: H.paper,
                thickness: 0.05,
                pxPerUnit: 40,
                seed: 962,
                edgeWidth: 0,
                keyline: true,
                ink: tone(PAL.ink, 1.2),
                paint: (P)=>{
                    P.gradient(tone(col, 0.72), tone(col, 1.02), Math.PI / 2);
                    P.felt(0.18);
                },
                folds: [],
                back: 'mirror',
                contact: false
            });
        for (const [q, at] of GS.at.entries()){
            const e = new THREE.Group();
            e.add(gp('boatEndHull', GS.hull, wood), gp('boatEndRoof', GS.roof, k === 'boatT1' ? PAL.cream : PAL.tile));
            for (const sd of [
                -1,
                1
            ]){
                const po = gp('boatEndPost', GS.post, PAL.pillar);
                po.position.x = sd * GS.postAt * bw;
                e.add(po);
            }
            e.position.x = at * bw;
            e.rotation.y = Math.PI / 2;
            e.userData.q = q;
            gus.add(e);
        }
        gus.visible = false;
        main.pivot.add(gus);
        boats.push({
            gus,
            h: main,
            back,
            k,
            bw,
            wake,
            lamp,
            man: mg,
            arms: man.arms,
            oar,
            hz: pick(r, M.hz),
            vs: 0,
            x: 0,
            z: 0,
            hd: 0,
            want: 0,
            state: 'off',
            t: 0,
            ph: r() * 6.28,
            offB: null
        });
    }
    const warmMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(tone(mix(PAL.lampLight, PAL.cream, BT.night.pale), BT.night.glow)),
        side: THREE.DoubleSide
    }), shine = new THREE.InstancedMesh(new THREE.ShapeGeometry(new THREE.Shape(dashPts.map(([x, y])=>new THREE.Vector2(x, y)))).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({
        color: new THREE.Color(mix(mix(PAL.lampLight, PAL.persimmon, 0.3), PAL.waterDeep, BT.night.dim)),
        side: THREE.DoubleSide
    }), (BT.count + BT.night.moor.max) * BT.night.dash);
    const _gm = new THREE.Matrix4(), _gp = new THREE.Vector3(), _gq = new THREE.Quaternion(), _gs = new THREE.Vector3(), _gy = new THREE.Vector3(0, 1, 0);
    shine.count = 0;
    shine.frustumCulled = false;
    H.scene.add(shine);
    const cabinMat = (()=>{
        const cv = document.createElement('canvas');
        cv.width = 256;
        cv.height = 96;
        const g = cv.getContext('2d'), gr = g.createRadialGradient(128, 30, 8, 128, 48, 140), hx = (c)=>'#' + new THREE.Color(c).getHexString();
        gr.addColorStop(0, hx(mix(PAL.lampLight, PAL.cream, 0.6)));
        gr.addColorStop(0.55, hx(mix(PAL.lampLight, PAL.persimmon, 0.25)));
        gr.addColorStop(1, hx(mix(PAL.persimmon, PAL.ink, 0.45)));
        g.fillStyle = gr;
        g.fillRect(0, 0, 256, 96);
        g.fillStyle = hx(mix(PAL.ink, PAL.persimmon, 0.22));
        for (const x of [
            0,
            82,
            168,
            249
        ])g.fillRect(x, 0, 7, 96);
        g.fillRect(0, 0, 256, 6);
        g.fillRect(108, 66, 42, 5);
        g.fillRect(126, 70, 6, 26);
        g.fillRect(118, 58, 7, 8);
        g.fillRect(134, 60, 6, 6);
        for (const [x, d] of [
            [
                98,
                1
            ],
            [
                160,
                -1
            ]
        ]){
            g.beginPath();
            g.arc(x, 41, 9.5, 0, 6.3);
            g.fill();
            g.beginPath();
            g.ellipse(x - d * 2, 78, 14, 27, d * 0.12, 0, 6.3);
            g.fill();
            g.beginPath();
            g.arc(x - d * 5, 32, 4.5, 0, 6.3);
            g.fill();
        }
        g.beginPath();
        g.moveTo(128, 6);
        g.lineTo(128, 14);
        g.lineWidth = 2;
        g.strokeStyle = g.fillStyle;
        g.stroke();
        g.fillStyle = hx(PAL.cream);
        g.beginPath();
        g.ellipse(128, 20, 8, 7, 0, 0, 6.3);
        g.fill();
        const t = new THREE.CanvasTexture(cv);
        t.colorSpace = THREE.SRGBColorSpace;
        return new THREE.MeshBasicMaterial({
            map: t,
            side: THREE.DoubleSide,
            color: new THREE.Color(BT.night.glow, BT.night.glow, BT.night.glow)
        });
    })();
    for (const b of boats){
        const v = +b.k.slice(5), q = BT.night.win[v], sc = b.bw / 6.36;
        if (!q) continue;
        const m = new THREE.Mesh(new THREE.PlaneGeometry((q[2] - q[0]) * 0.86 * sc, (q[3] - q[1]) * sc), cabinMat);
        m.position.set((q[0] + q[2]) / 2 * 0.86 * sc, (q[1] + q[3]) / 2 * sc, -0.09);
        m.visible = false;
        if (b.h.pivot.children[0]) {
            b.h.pivot.children[0].add(m);
            b.warm = m;
        }
    }
    const MR = BT.night.moor, moorCabin = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), (()=>{
        const m = cabinMat.clone();
        m.color.multiplyScalar(MR.k);
        return m;
    })(), MR.max), moorLamp = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), (()=>{
        const cv = document.createElement('canvas');
        cv.width = 64;
        cv.height = 128;
        const g = cv.getContext('2d'), hx = (c)=>'#' + new THREE.Color(c).getHexString();
        g.fillStyle = hx(tone(PAL.ochre, 0.45));
        g.fillRect(50, 8, 5, 120);
        g.fillRect(26, 8, 28, 5);
        g.fillRect(30, 8, 3, 14);
        g.fillStyle = hx(PAL.cinnabar);
        g.beginPath();
        g.ellipse(32, 46, 22, 24, 0, 0, 6.3);
        g.fill();
        g.fillStyle = hx(PAL.persimmon);
        g.beginPath();
        g.ellipse(32, 46, 14, 18, 0, 0, 6.3);
        g.fill();
        g.fillStyle = hx(PAL.lampLight);
        g.beginPath();
        g.ellipse(32, 46, 7, 12, 0, 0, 6.3);
        g.fill();
        g.fillStyle = hx(PAL.ochre);
        g.fillRect(18, 20, 28, 5);
        g.fillRect(18, 67, 28, 5);
        const t = new THREE.CanvasTexture(cv);
        t.colorSpace = THREE.SRGBColorSpace;
        return new THREE.MeshBasicMaterial({
            map: t,
            alphaTest: 0.5,
            side: THREE.DoubleSide,
            color: new THREE.Color(MR.k, MR.k, MR.k)
        });
    })(), MR.max), moorAt = [];
    let moorT = 0;
    for (const m of [
        moorCabin,
        moorLamp
    ]){
        m.count = 0;
        m.frustumCulled = false;
        m.visible = false;
        H.scene.add(m);
    }
    function lightMoored(dt) {
        const on = night > BT.night.from;
        moorCabin.visible = moorLamp.visible = on;
        if (!on) {
            moorAt.length = 0;
            moorT = 0;
            return;
        }
        if ((moorT -= dt) > 0) return;
        moorT = MR.every;
        moorAt.length = 0;
        const hp = H.hero.group.position;
        for (const [q, h] of moored().sort(([p], [o])=>Math.hypot(p.x - hp.x, p.z - hp.z) - Math.hypot(o.x - hp.x, o.z - hp.z))){
            const card = h.pivot.children[0], v = +q.k.slice(5), w = v === 3 ? MR.win3 : BT.night.win[v];
            if (!card || q.part === 'b' || h.p < 0.95 || !w || moorAt.length >= MR.max) continue;
            card.updateWorldMatrix(true, false);
            const n = moorAt.length, bw = (K[q.k].pts || []).reduce((m, p)=>Math.max(m, Math.abs(p[0])), 1) * 2, sc = bw / 6.36, M = card.matrixWorld;
            _gm.compose(_gp.set((w[0] + w[2]) / 2 * 0.86 * sc, (w[1] + w[3]) / 2 * sc, -0.09), _gq.identity(), _gs.set((w[2] - w[0]) * 0.86 * sc, (w[3] - w[1]) * sc, 1)).premultiply(M);
            moorCabin.setMatrixAt(n, _gm);
            _gm.compose(_gp.set(MR.lamp[0] * sc, MR.lamp[1] * sc, 0.12), _gq.identity(), _gs.set(MR.lamp[2] * sc, MR.lamp[2] * 2 * sc, 1)).premultiply(M);
            moorLamp.setMatrixAt(n, _gm);
            moorAt.push({
                x: M.elements[12],
                z: M.elements[14],
                dx: M.elements[0],
                dz: M.elements[2],
                bw: bw * Math.hypot(M.elements[0], M.elements[2]),
                ph: (q.x * 1.7 + q.z) % 6.28
            });
        }
        moorCabin.count = moorLamp.count = moorAt.length;
        moorCabin.instanceMatrix.needsUpdate = moorLamp.instanceMatrix.needsUpdate = true;
    }
    const dashes = (b, dx, dz, p, n0)=>{
        const cp = cam(), nx = Math.sign(dz * (cp.x - b.x) - dx * (cp.z - b.z)) || 1;
        let n = n0;
        for(let q = 0; q < BT.night.dash; q++){
            const row = q % 3, u = q / (BT.night.dash - 1) - 0.5 + 0.09 * Math.sin(q * 5.3 + b.ph * 3), a = Math.sin(Math.floor(time / BT.night.step + q * 0.37) * 2.4 + q * 2.1 + b.ph), o = BT.night.out + row * BT.night.gap, l = u * b.bw * 0.42 * (1 - 0.2 * row) + a * 0.12, pk = Math.max(0, Math.min(1, (padAt(b.x + dx * l + dz * nx * o, b.z + dz * l - dx * nx * o) - 0.35) / RP.boat.pad));
            _gm.compose(_gp.set(b.x + dx * l + dz * nx * o, RP.y + 0.01, b.z + dz * l - dx * nx * o), _gq.setFromAxisAngle(_gy, Math.atan2(-dz, dx)), _gs.set(b.bw * BT.night.len * (0.45 + 0.55 * Math.abs(Math.sin(q * 3.1 + b.ph * 5))) * (0.8 + 0.2 * a) * (1 - 0.25 * row) * p * pk, 1, p * (1 - 0.18 * row)));
            shine.setMatrixAt(n++, _gm);
        }
        return n;
    };
    const crossHeading = (side, q)=>{
        const c = cam(), fx = q.x - c.x, fz = q.z - c.z;
        return Math.atan2(fz * side, -fx * side);
    };
    const viewClamp = (a, q)=>{
        const c = cam(), va = Math.atan2(q.x - c.x, q.z - c.z), mv = BT.minView * Math.PI / 180;
        let d = angTo(va, a), sg = Math.sign(d) || 1, ad = Math.abs(d);
        if (ad < mv) ad = mv;
        else if (ad > Math.PI - mv) ad = Math.PI - mv;
        return va + sg * ad;
    };
    let lmHard = [], lmNear = [], lmT = 0, stBoats = [];
    const refreshLm = ()=>{
        const hp = H.hero.group.position, R = BT.range + 20, sts = statics();
        stBoats = sts.filter((q)=>q[3]).map(([x, z, rr])=>({
                x,
                z,
                bw: rr * 2,
                state: 'drift'
            }));
        lmHard = [
            ...blockers(),
            ...decks()
        ].filter(([bx, bz, br])=>Math.hypot(bx - hp.x, bz - hp.z) < R + br);
        lmNear = [
            ...lmHard,
            ...sts.map(([x, z, rr])=>[
                    x,
                    z,
                    rr + BT.gapStatic - BT.gapLm
                ])
        ].filter(([bx, bz, br])=>Math.hypot(bx - hp.x, bz - hp.z) < R + br);
    };
    const headNow = (b)=>{
        if (!(b.about > 0)) return b.hd;
        const A = BT.about, e = 1 - b.about / A.dur, m = A.ease, p = 1 / (1 - m), k = e < m ? p * e * e / (2 * m) : e > 1 - m ? 1 - p * (1 - e) * (1 - e) / (2 * m) : p * (e - m / 2);
        return b.hd - b.spin * (1 - k) * (b.swing ?? Math.PI);
    };
    const atEnd = (s, dir)=>spans.some((d)=>[
                d.from,
                d.to
            ].some((q)=>{
                const u = dS(q, s) * dir;
                return u > -W.cover.bridgeEnd.after && u < W.cover.bridgeEnd.before;
            }));
    const hitsLm = (x, z)=>{
        const g = BT.gapLm;
        for(let i = 0; i < lmNear.length; i++){
            const q = lmNear[i], dx = x - q[0], dz = z - q[1], rr = q[2] + g;
            if (dx * dx + dz * dz < rr * rr) return true;
        }
        return false;
    };
    const clearWater = (x, z, rad)=>{
        if (!layout.inWater(x, z) || noBoat(x, z) || hitsLm(x, z)) return false;
        for(let k = 0; k < 8; k++){
            const a = k * Math.PI / 4;
            const px = x + Math.cos(a) * rad, pz = z + Math.sin(a) * rad;
            if (!layout.inWater(px, pz) || hitsLm(px, pz)) return false;
        }
        return true;
    };
    const PD = BT.pads, padsOn = (x, z, a, len, bw, from = 0.5)=>{
        let n = 0;
        const s = Math.sin(a), c = Math.cos(a);
        for(let d = from * bw; d <= len; d += PD.step)for (const q of [
            -PD.half,
            0,
            PD.half
        ])if (padAt(x + s * d + c * q * bw, z + c * d - s * q * bw) < PD.gap) n++;
        return n;
    };
    const roundPads = (b, free)=>{
        const len = b.bw * PD.look, w = b.want;
        if (!padsOn(b.x, b.z, w, len, b.bw)) return w;
        let best = null, bc = 1e9;
        for (const d of PD.turn)for (const sg of d ? [
            1,
            -1
        ] : [
            1
        ]){
            const a = viewClamp(w + sg * d, b);
            if (d && !free(a)) continue;
            const c = padsOn(b.x, b.z, a, len, b.bw) + Math.abs(angTo(a, b.hd)) * PD.keep;
            if (c < bc) {
                bc = c;
                best = a;
            }
        }
        return best ?? w;
    };
    const _pv = new THREE.Vector3();
    const onScreen = (b)=>{
        _pv.set(b.x, 0.5, b.z).project(H.camera);
        return Math.abs(_pv.x) < 1.05 && Math.abs(_pv.y) < 1.05 && _pv.z < 1;
    };
    const boatBox = (x, z, bw, k = 1)=>{
        const e = H.camera.matrixWorld.elements, w = bw * BT.boxW * k;
        const p = (dx, y)=>{
            _pv.set(x + e[0] * dx, y, z + e[2] * dx).project(H.camera);
            return [
                _pv.x,
                _pv.y
            ];
        };
        const [l, y0] = p(-w, 0), [rt] = p(w, 0), [, y1] = p(0, bw * BT.boxH);
        return [
            l,
            rt,
            y0,
            y1
        ];
    };
    const overlaps = (x, z, b, k = 1, list = boats.concat(stBoats))=>{
        const A = boatBox(x, z, b.bw, k);
        return list.some((o)=>{
            if (o === b || o.state === 'off' || o.state === 'fall') return false;
            const B = boatBox(o.x, o.z, o.bw, k);
            return A[0] < B[1] && B[0] < A[1] && A[2] < B[3] && B[2] < A[3];
        });
    };
    const passes = (b)=>{
        if (boats.some((o)=>o !== b && o.state === 'drift' && Math.hypot(o.x - b.x, o.z - b.z) < b.bw * 3 && (o.about > 0 || (o.blocked || o.stuck || o.hold) && (o.x - b.x) * Math.sin(b.hd) + (o.z - b.z) * Math.cos(b.hd) > 0))) return false;
        let x = b.x, z = b.z;
        for(let k = 0, d = BT.pass[1] * BT.speed * BT.haste / 8; k < 8; k++){
            const a = viewClamp(crossHeading(b.side, {
                x,
                z
            }), {
                x,
                z
            });
            x += Math.sin(a) * d;
            z += Math.cos(a) * d;
            if (!clearWater(x, z, b.bw * 0.5)) return false;
            if (k && !overlaps(x, z, b, 1, boats)) return true;
        }
        return false;
    };
    const willLap = (x, z, hd, b, to = (px, pz)=>[
            px,
            pz
        ], sec = BT.ahead, real = false)=>{
        const run = (px, pz, a, v)=>{
            const out = [];
            let k = 1;
            for(let t = 0; t <= sec; t += 2){
                out.push([
                    px,
                    pz
                ]);
                if (k) {
                    const qx = px + Math.sin(a) * v * 2, qz = pz + Math.cos(a) * v * 2;
                    if (layout.inWater(qx + Math.sin(a) * b.bw * 0.5, qz + Math.cos(a) * b.bw * 0.5)) {
                        px = qx;
                        pz = qz;
                    } else k = 0;
                }
            }
            return out;
        };
        const me = run(x, z, hd, BT.speed).map(([px, pz])=>boatBox(...to(px, pz), b.bw, BT.boxSpawn));
        const hit = (A, B)=>A[0] < B[1] && B[0] < A[1] && A[2] < B[3] && B[2] < A[3];
        return boats.some((o)=>o !== b && o.state !== 'off' && o.state !== 'fall' && !(real && hit(me[0], boatBox(...to(o.x, o.z), o.bw, BT.boxSpawn))) && run(o.x, o.z, o.hd, real && (o.about > 0 || o.stuck || o.hold || o.blocked && !o.near) ? 0 : BT.speed).some(([px, pz], i)=>hit(me[i], boatBox(...to(px, pz), o.bw, BT.boxSpawn))));
    };
    let walkV = 0, lastS = null;
    const noteWalk = (dt)=>{
        const d = lastS === null || dt <= 0 ? 0 : dS(st.s, lastS) / dt;
        lastS = st.s;
        if (Math.abs(d) < 60) walkV += (d - walkV) * Math.min(1, dt * 2);
    };
    const swept = (x, z, hd, b)=>{
        if (!camShift(0)) return false;
        const Z = BT.sweep, v = BT.speed;
        for(let t = 0; t <= Z.sec; t += Z.step){
            const [dx, dz] = camShift(t), A = boatBox(x + Math.sin(hd) * v * t - dx, z + Math.cos(hd) * v * t - dz, b.bw);
            if (A[1] > -Z.x && A[0] < Z.x && A[2] > Z.lo && A[2] < Z.hi) return true;
        }
        return false;
    };
    function sailIn(b, hs) {
        const E = BT.enter, cam = H.camera.position, hp = H.hero.group.position, ndc = (x, z)=>{
            _pv.set(x, 0.5, z).project(H.camera);
            return _pv.z < 1 ? [
                _pv.x,
                _pv.y
            ] : [
                9,
                9
            ];
        }, inF = (q, m)=>Math.abs(q[0]) < m && Math.abs(q[1]) < m;
        const [p0x, p0z] = layout.pointAt(wrap(hs)), y0 = layout.cameraYawAt(wrap(hs)), dir = walkV < 0 ? -1 : 1, moving = Math.abs(walkV) > 1;
        const views = (moving ? E.lead : []).map((d)=>{
            const [px, pz] = layout.pointAt(wrap(hs + d * dir)), q = (layout.cameraYawAt(wrap(hs + d * dir)) - y0) * Math.PI / 180, c = Math.cos(q), n = Math.sin(q);
            return {
                later: (x, z)=>[
                        px + (x - p0x) * c - (z - p0z) * n,
                        pz + (x - p0x) * n + (z - p0z) * c
                    ],
                now: (x, z)=>[
                        p0x + (x - px) * c + (z - pz) * n,
                        p0z - (x - px) * n + (z - pz) * c
                    ],
                sail: BT.speed * d / Math.max(1, Math.abs(walkV))
            };
        });
        const same = {
            now: (x, z)=>[
                    x,
                    z
                ],
            sail: E.sail
        };
        for(let j = 0; j < E.tries; j++){
            const V = moving ? views[j % views.length] : same;
            let x, z;
            if (moving) {
                const e = H.camera.matrixWorld.elements, a = Math.atan2(-e[8], -e[10]) + (r() * 2 - 1) * Math.atan(Math.tan(H.camera.fov * Math.PI / 360) * H.camera.aspect) * E.box, R = Math.hypot(cam.x - hp.x, cam.z - hp.z) * E.from + r() * E.reach;
                [x, z] = V.later(cam.x + Math.sin(a) * R, cam.z + Math.cos(a) * R);
            } else {
                const a = r() * Math.PI * 2, R = E.near + r() * (E.reach - E.near);
                x = hp.x + Math.sin(a) * R;
                z = hp.z + Math.cos(a) * R;
            }
            if (Math.hypot(x - hp.x, z - hp.z) > E.reach || !layout.inWater(x, z) || boatOn(x, z, b.bw)) continue;
            if (inCorridor(x, z) || boats.some((o)=>o !== b && o.state !== 'off' && Math.hypot(o.x - x, o.z - z) < E.apart) || !clearWater(x, z, b.bw * BT.clear)) continue;
            let side = 0;
            const along = (sd)=>{
                const h = crossHeading(sd, {
                    x,
                    z
                }), [qx, qz] = layout.pointAt(wrap(hs + 6 * dir));
                return Math.sin(h) * (qx - p0x) + Math.cos(h) * (qz - p0z);
            };
            for (const sd of moving && along(1) < along(-1) ? [
                -1,
                1
            ] : [
                1,
                -1
            ]){
                const h = crossHeading(sd, {
                    x,
                    z
                }), sx = x + Math.sin(h) * V.sail, sz = z + Math.cos(h) * V.sail;
                if (!clearWater(x + Math.sin(h) * b.bw, z + Math.cos(h) * b.bw, b.bw * 0.5) || !layout.inWater(sx, sz)) continue;
                if (inF(ndc(...V.now(sx, sz)), E.inside)) {
                    side = sd;
                    break;
                }
            }
            if (side && j < E.tries * PD.try && padsOn(x, z, crossHeading(side, {
                x,
                z
            }), V.sail + b.bw * 2, b.bw, -0.5)) continue;
            if (!side || swept(x, z, crossHeading(side, {
                x,
                z
            }), b) || lapSoon(x, z, b, V.now) || willLap(x, z, crossHeading(side, {
                x,
                z
            }), b, V.now)) continue;
            wake.leave(boats.indexOf(b));
            b.side = side;
            b.hd = b.want = crossHeading(side, {
                x,
                z
            });
            Object.assign(b, {
                x,
                z,
                sid: (b.sid || 0) + 1,
                state: 'drift',
                t: 9,
                vs: BT.speed,
                seen: false,
                near: false,
                blocked: false,
                away: 0,
                idle: 0,
                about: 0,
                esc: 0,
                pass: 0
            });
            if (b.back && !b.offB) b.offB = [
                b.back.group.position.x - b.h.group.position.x,
                b.back.group.position.z - b.h.group.position.z,
                b.h.group.rotation.y
            ];
            for (const h of [
                b.h,
                b.back
            ])if (h) {
                h.group.visible = true;
                h.reset(1);
            }
            poseHinges([
                b.h,
                b.back
            ], 1);
            b.wake.visible = true;
            return true;
        }
        return false;
    }
    const lapSoon = (x, z, b, to)=>{
        const A = boatBox(...to(x, z), b.bw, BT.boxSpawn);
        return boats.concat(stBoats).some((o)=>{
            if (o === b || o.state === 'off' || o.state === 'fall') return false;
            const B = boatBox(...to(o.x, o.z), o.bw, BT.boxSpawn);
            return A[0] < B[1] && B[0] < A[1] && A[2] < B[3] && B[2] < A[3];
        });
    };
    const clearHard = (x, z, rad, b)=>{
        for(let k = 0; k < 8; k++){
            const a = k * Math.PI / 4;
            if (!layout.inWater(x + Math.cos(a) * rad, z + Math.sin(a) * rad)) return false;
        }
        return !lmHard.some(([bx, bz, br])=>{
            const d = Math.hypot(x - bx, z - bz);
            return d < br + BT.gapLm + rad && d <= Math.hypot(b.x - bx, b.z - bz);
        });
    };
    const openSide = (x, z, bw)=>{
        let ox = 0, oz = 0, n = 0;
        const rad = bw * BT.clear;
        for(let k = 0; k < 8; k++){
            const a = k * Math.PI / 4, sx = Math.sin(a), sz = Math.cos(a);
            if (layout.inWater(x + sx * rad, z + sz * rad) && !hitsLm(x + sx * rad, z + sz * rad)) {
                ox += sx;
                oz += sz;
                n++;
            }
        }
        return [
            n,
            Math.atan2(ox, oz)
        ];
    };
    const boatOn = (x, z, bw)=>{
        const e = H.camera.matrixWorld.elements;
        return [
            -0.6,
            0,
            0.6
        ].some((u)=>[
                0,
                bw * BT.boxH
            ].some((y)=>{
                _pv.set(x + e[0] * bw * u, y, z + e[2] * bw * u).project(H.camera);
                return _pv.z < 1 && Math.abs(_pv.x) < BT.enter.edge && Math.abs(_pv.y) < BT.enter.edge;
            }));
    };
    function placeBoat(b, hs, ahead) {
        const cam = H.camera.position;
        let nx = 0;
        if (time > BT.enter.boot) return sailIn(b, hs);
        const S0 = BT.sharpTries, C0 = S0 + BT.centerTries, seen = (o)=>{
            _pv.set(o.x, 0.5, o.z).project(H.camera);
            return _pv.z < 1 && Math.abs(_pv.x) < BT.center[0] && Math.abs(_pv.y) < BT.center[1];
        }, first = time < BT.enter.inFirst && !boats.some((o)=>o !== b && o.state !== 'off' && seen(o));
        for(let tries = 0; tries < (first ? C0 : BT.tries + S0); tries++){
            let x, z;
            const fr = tries < S0 ? tries / S0 : tries < C0 ? (tries - S0) / (C0 - S0) : 1, dry = fr < 1;
            if (tries < C0) {
                const sharp = tries < S0, rg = sharp || first || tries < S0 + BT.centerTries / 2 ? BT.center : BT.outer;
                x = null;
                let got = 0, bx = 9;
                for(let j = 0; j < BT.screenPicks && (sharp ? got < BT.sharpBest : x === null); j++){
                    nx = (r() * 2 - 1) * Math.min(rg[0], sharp ? BT.sharpX : 9, first ? BT.enter.firstX : 9);
                    _pv.set(nx, sharp ? pick(r, BT.sharpY) : (r() * 2 - 1) * rg[1], 0.5).unproject(H.camera);
                    const dx = _pv.x - cam.x, dy = _pv.y - cam.y, dz = _pv.z - cam.z;
                    if (dy > -1e-3) continue;
                    const k = -cam.y / dy, px = cam.x + dx * k, pz = cam.z + dz * k;
                    if (layout.inWater(px, pz) && !inCorridor(px, pz) && !(dry && padAt(px, pz) < b.bw * PD.half) && (!sharp || clearWater(px, pz, b.bw * BT.sharpClear))) {
                        got++;
                        if (!sharp || Math.abs(nx) < bx) {
                            bx = Math.abs(nx);
                            x = px;
                            z = pz;
                        }
                    }
                }
                if (sharp && x !== null) nx = Math.sign(nx) * bx;
                if (x === null) {
                    BF.center++;
                    tries = sharp ? S0 - 1 : C0 - 1;
                    continue;
                }
            } else {
                nx = 0;
                [x, z] = posAt(wrap(hs + ahead + (r() - 0.5) * 20), (r() < 0.5 ? -1 : 1) * pick(r, BT.off));
            }
            const hp = H.hero.group.position;
            if (Math.hypot(x - hp.x, z - hp.z) > BT.range * BT.spawnIn) {
                BF.range++;
                continue;
            }
            if (inCorridor(x, z)) {
                BF.corridor++;
                continue;
            }
            if (boats.some((o)=>o !== b && o.state !== 'off' && Math.hypot(o.x - x, o.z - z) < 12) || overlaps(x, z, b, BT.boxSpawn)) {
                BF.boat++;
                continue;
            }
            if (!clearWater(x, z, b.bw * (tries < S0 ? BT.sharpClear : BT.clear))) {
                BF.water++;
                continue;
            }
            const runOf = (sd)=>{
                const a = crossHeading(sd, {
                    x,
                    z
                }), tail = b.bw * BT.man.at + BT.man.oarLen;
                let n = 0;
                if (!layout.inWater(x - Math.sin(a) * tail, z - Math.cos(a) * tail)) return 0;
                for(let k = 1; k <= BT.runMax; k++){
                    const d = k * b.bw;
                    if (!clearWater(x + Math.sin(a) * d, z + Math.cos(a) * d, b.bw * 0.5)) break;
                    n = k;
                }
                return n;
            };
            const r1 = runOf(1), r0 = runOf(-1), edge = Math.abs(nx) > 0.95 ? Math.sign(nx) : 0;
            if (edge ? (edge > 0 ? r1 : r0) < BT.minRun : Math.max(r0, r1) < BT.minRun) {
                BF.run++;
                continue;
            }
            const inward = (()=>{
                const a = crossHeading(1, {
                    x,
                    z
                }), px = (k)=>{
                    _pv.set(x + Math.sin(a) * k, 0.5, z + Math.cos(a) * k).project(H.camera);
                    return Math.hypot(_pv.x, _pv.y);
                };
                return px(b.bw * BT.minRun) < px(-b.bw * BT.minRun) ? 1 : -1;
            })();
            const leaves = (()=>{
                const a = crossHeading(-inward, {
                    x,
                    z
                });
                _pv.set(x + Math.sin(a) * BT.stay, 0.5, z + Math.cos(a) * BT.stay).project(H.camera);
                return Math.abs(_pv.x) > BT.center[0];
            })();
            if (tries < C0 && !edge && (leaves || (inward > 0 ? r1 : r0) >= BT.minRun)) b.side = inward;
            else b.side = edge || (r1 === r0 ? r() < 0.5 ? 1 : -1 : r1 > r0 ? 1 : -1);
            if (willLap(x, z, crossHeading(b.side, {
                x,
                z
            }), b)) {
                if (willLap(x, z, crossHeading(-b.side, {
                    x,
                    z
                }), b)) {
                    BF.boat++;
                    continue;
                }
                b.side *= -1;
            }
            if (swept(x, z, crossHeading(b.side, {
                x,
                z
            }), b)) {
                BF.sweep = (BF.sweep || 0) + 1;
                continue;
            }
            if (dry && padsOn(x, z, crossHeading(b.side, {
                x,
                z
            }), b.bw * (fr < PD.try ? PD.look : 0.6), b.bw, -0.5)) {
                BF.pad = (BF.pad || 0) + 1;
                continue;
            }
            b.hd = b.want = crossHeading(b.side, {
                x,
                z
            });
            Object.assign(b, {
                x,
                z,
                sid: (b.sid || 0) + 1,
                state: 'rise',
                t: 0,
                vs: 0,
                esc: 0,
                pass: 0
            });
            if (b.back && !b.offB) b.offB = [
                b.back.group.position.x - b.h.group.position.x,
                b.back.group.position.z - b.h.group.position.z,
                b.h.group.rotation.y
            ];
            for (const h of [
                b.h,
                b.back
            ])if (h) {
                h.group.visible = true;
                h.reset(0);
            }
            spawnCool = PO.gap + Math.max(spawnCool, -lastDt);
            b.wake.visible = true;
            return true;
        }
        return false;
    }
    const egrets = createEgrets(H, {
        LF,
        PAL,
        C,
        st,
        layout,
        beats,
        obstacles,
        seed: seed + 11,
        heads: ()=>{
            const p = H.hero.group.position;
            return [
                [
                    p.x,
                    p.z,
                    C.heroHeight
                ],
                ...walkers.filter((w)=>w.state !== 'off').map((w)=>[
                        w.x,
                        w.z,
                        C.heroHeight
                    ])
            ];
        },
        avoid: ()=>{
            const p = H.hero.group.position;
            return [
                [
                    p.x,
                    p.z,
                    C.heroHeight
                ],
                ...walkers.filter((w)=>w.state !== 'off').map((w)=>[
                        w.x,
                        w.z,
                        C.heroHeight,
                        1,
                        w.vel || [
                            0,
                            0
                        ]
                    ]),
                ...obstacles().filter((q)=>q[4]).map((q)=>[
                        q[0],
                        q[1],
                        q[3],
                        LF.flock.clear.small,
                        [
                            0,
                            0
                        ]
                    ]),
                ...keepOut().map((q)=>[
                        q[0],
                        q[1],
                        C.heroHeight * 0.6
                    ]),
                ...ducks().map((h)=>[
                        h.x,
                        h.z,
                        0.6,
                        LF.flock.clear.small
                    ]),
                ...critters.list.filter((b)=>b.state !== 'off').map((b)=>[
                        b.x,
                        b.z,
                        0.6,
                        LF.flock.clear.small
                    ]),
                ...boats.concat(stBoats).filter((b)=>b.state !== 'off').map((b)=>[
                        b.x,
                        b.z,
                        1.6,
                        LF.flock.clear.small
                    ]),
                ...blockers().filter((q)=>Math.hypot(q[0] - p.x, q[1] - p.z) < 45).map((q)=>[
                        q[0],
                        q[1],
                        C.heroHeight,
                        LF.flock.clear.small * 1.3
                    ])
            ];
        }
    });
    const leaves = createLeaves(H, {
        LF,
        PAL,
        C,
        trees,
        inWater: (x, z)=>layout.inWater(x, z),
        onWater: (x, z)=>{
            if (padAt(x, z) > LF.ripples.leaf.r[1]) ring(LF.ripples.leaf, x, z);
        },
        signs: ()=>keepOut(),
        seed: seed + 23
    });
    const BF = {
        range: 0,
        corridor: 0,
        boat: 0,
        center: 0,
        water: 0,
        run: 0
    };
    const stats = {
        walkersUp: 0,
        paused: 0,
        boatsUp: 0,
        spawns: 0,
        boatFail: BF,
        walkFail: {}
    }, wf = (k)=>{
        stats.walkFail[k] = (stats.walkFail[k] || 0) + 1;
    };
    let covT = 0, cov = [], hs0 = null, heroV = 0;
    function updateWalkers(dt) {
        if (hs0 != null && dt > 0) heroV += (Math.max(-9, Math.min(9, dS(st.s, hs0) / dt)) - heroV) * Math.min(1, dt * 3);
        hs0 = st.s;
        if ((covT -= dt) <= 0) {
            covT = W.checkEvery;
            cov = coverSight();
        }
        const hp = H.hero.group.position, hs = st.s, want = Math.round(W.count * lerp(1, W.night, night));
        stats.walkersUp = 0;
        stats.paused = 0;
        const sharpOn = (x, z)=>{
            _pw.set(x, groundY(x, z) + 1.5, z).project(H.camera);
            return Math.abs(_pw.x) < W.screen && Math.abs(_pw.y) < W.screen;
        };
        const inView = (x, z)=>{
            _pw.set(x, groundY(x, z) + 1.5, z).project(H.camera);
            return _pw.z < 1 && Math.abs(_pw.x) < W.popScreen && Math.abs(_pw.y) < W.popScreen;
        };
        const need = !walkers.some((o)=>o.state !== 'off' && o.state !== 'fall' && sharpOn(o.x, o.z));
        {
            const up = walkers.filter((o, i)=>i < want && o.state !== 'off' && !o.pin);
            const old = up.filter((o)=>o.state === 'walk' && time - (o.born ?? -1e9) >= W.minUp);
            if (need && sharpCool <= 0 && up.length >= want && old.length && !up.some((o)=>o.state === 'fall')) {
                const far = old.reduce((a, o)=>Math.abs(dS(o.s, hs)) > Math.abs(dS(a.s, hs)) ? o : a);
                if (Math.abs(dS(far.s, hs)) > W.sharpR && !inView(far.x, far.z)) fold(far);
            }
        }
        const lowCam = !!moment && [
            0,
            25,
            W.cover.lowAhead
        ].some((u)=>{
            const q = moment(wrap(hs + u));
            return q.w > 0.15 && q.m && q.m.kind === 'far';
        });
        if (!seeded) {
            seeded = true;
            if (night > 0.5) {
                const late = LF.lively.nightLast;
                walkers.sort((a, b)=>(late.includes(PUPPETS[a.v].id) ? 1 : 0) - (late.includes(PUPPETS[b.v].id) ? 1 : 0));
            }
            for (const [i, SD] of LF.lively.seed.entries()){
                const w = walkers[i];
                if (lowCam || i >= want || w.state !== 'off') continue;
                let q0 = null, zb = LF.lively.squeeze;
                for(let d = SD[0]; d <= SD[1]; d += 2){
                    const [x, z] = posAt(wrap(hs + d), 0);
                    if (inCorridor(x, z) || !walkable(x, z)) continue;
                    const z0 = squeeze(d);
                    if (z0 < zb) {
                        zb = z0;
                        q0 = d;
                    }
                }
                if (q0 != null && placeWalker(w, hs + q0, false, SD[2]) !== false) {
                    w.pausing = false;
                    w.clock = Math.max(w.clock || 0, 6);
                    w.h.reset(1);
                    w.state = 'walk';
                    stats.spawns++;
                }
            }
        }
        walkers.forEach((w, i)=>{
            if (w.state === 'off') {
                if (i >= want || spawnCool > 0) return;
                if ((w.wait = (w.wait || 0) - dt) > 0) return;
                w.wait = W.retry;
                if (lowCam && walkers.filter((o)=>o !== w && o.state !== 'off' && dS(o.s, hs) > -6).length >= W.cover.lowMax) return;
                let s = hs + (w.rr() < 0.7 ? 1 : -0.6) * pick(w.rr, W.respawn);
                let dir = 0;
                if (need || w.rr() < W.meet) {
                    let q0 = null, zb = 1e9;
                    for(let d = W.enterAt[0]; d <= W.enterAt[1]; d += 2){
                        const q = hs + d, [qx, qz] = posAt(wrap(q), 0);
                        if (!inView(qx, qz) && !tooClose(w, q) && (need || walkers.every((o)=>o === w || o.state === 'off' || Math.abs(dS(o.s, q)) > (w.gapTo ??= pick(w.rr, W.spread)))) && !inCorridor(qx, qz) && walkable(qx, qz)) {
                            const z0 = squeeze(d);
                            if (z0 < zb) {
                                zb = z0;
                                q0 = q;
                            }
                            if (zb <= 0.05) break;
                        }
                    }
                    if (q0 != null) {
                        s = q0;
                        dir = w.rr() >= (need ? W.sameNeed : W.same) ? -1 : 1;
                    } else if (need) sharpCool = W.sharpRetry + Math.max(sharpCool, -lastDt);
                }
                const [x, z] = posAt(wrap(s), 0);
                {
                    const why = tooClose(w, s) ? '太近' : inCorridor(x, z) ? '走廊' : !walkable(x, z) ? '不能走' : inView(x, z) ? '画面里' : '';
                    if (why) {
                        wf((need ? 'need ' : '') + why);
                        return;
                    }
                }
                if (placeWalker(w, s, false, dir) !== false) {
                    stats.spawns++;
                    w.gapTo = null;
                } else wf('放不下');
                return;
            }
            if (w.state === 'show') return;
            const d = dS(w.s, hs);
            const trig = w.state !== 'fall' && !w.pin && (d < W.range[0] || d > W.range[1] || i >= want || inCorridor(w.x, w.z) || tagFold(w.x, w.z));
            if (!trig) w.leaving = 0;
            else if (inView(w.x, w.z) && (w.leaving = (w.leaving || 0) + dt) < W.leaveMax) {
                if (w.pausing) {
                    w.pausing = false;
                    w.clock = pick(w.rr, W.walkFor);
                }
            } else {
                w.leaving = 0;
                fold(w);
            }
            if (w.state === 'fall') {
                w.t += dt;
                w.h.reset(fallP(w.t, w.p0 ?? 1));
                if (fallDone(w.t)) {
                    w.state = 'off';
                    w.h.group.visible = false;
                }
                return;
            }
            if (w.state === 'rise') {
                w.t += dt;
                w.h.reset(riseP(w.t));
                if (w.t > Math.max(W.rise, PO.rise)) w.state = 'walk';
            }
            stats.walkersUp++;
            w.clock -= dt;
            if (w.clock <= 0 && !w.pausing && walkers.some((o)=>o !== w && o.state === 'walk' && Math.abs(o.x - w.x) < W.passGap && Math.hypot(o.x - w.x, o.z - w.z) < W.passGap)) w.clock = W.passWait;
            if (w.clock <= 0) {
                w.pausing = !w.pausing;
                w.clock += pick(w.rr, w.pausing ? W.pauseFor : W.walkFor);
            }
            const dh = Math.hypot(w.x - hp.x, w.z - hp.z), near = dh < W.avoid;
            if (dh < W.slowAt * 2 && w.pausing) {
                w.pausing = false;
                w.clock = pick(w.rr, W.walkFor);
            }
            if (w.pausing && !w.pin && keepOut().some(([kx, kz, kr])=>Math.abs(kx - w.x) < kr + W.keep && Math.hypot(kx - w.x, kz - w.z) < kr + W.keep)) {
                w.pausing = false;
                w.clock = pick(w.rr, W.walkFor);
            }
            const moving = w.state === 'walk' && !w.pausing && !w.hold, PT = W.part, myL = w.lane + w.dodge;
            let blocked = false, side = 0, apart = 0, apartD = 1e9;
            for (const o of walkers){
                if (o === w || o.state === 'off') continue;
                const ds = dS(o.s, w.s), dl = o.lane + o.dodge - myL, dr = o.lat - w.lat;
                if (o.dir !== w.dir && ds * w.dir > -PT.past && Math.abs(ds) < apartD && Math.abs(ds) < PT.meet && Math.abs(dr) < gapX(w)) {
                    const sd = (dr || walkers.indexOf(o) - walkers.indexOf(w)) > 0 ? -1 : 1;
                    if (dh > PT.herGap || w.past || (w.lat - (w.herLat || 0)) * sd > 0) {
                        apart = sd;
                        apartD = Math.abs(ds);
                    }
                }
                if (Math.abs(dl) >= PT.lane) continue;
                if (o.dir === w.dir && ds * w.dir > 0 && ds * w.dir < PT.ahead) blocked = blocked || Math.abs(dr) < PT.lane;
                else if (o.dir !== w.dir && Math.abs(ds) < PT.pass) side = dl > 0 ? -1 : 1;
            }
            w.gait += ((moving ? (dh < W.slowAt ? W.nearSlow : 1) * (blocked ? near && w.tgt != null && Math.abs(w.tgt - w.lat) > 0.5 ? PT.yield : PT.slow : 1) : 0) - w.gait) * Math.min(1, dt * 4);
            if (w.pausing) stats.paused++;
            const bySign = near && [
                0,
                2,
                4
            ].some((u)=>{
                const [qx, qz] = posAt(wrap(w.s + w.dir * u), w.lane + Math.sign(w.lane) * W.dodge);
                return keepOut().some(([kx, kz, kr])=>Math.hypot(kx - qx, kz - qz) < kr + W.keep);
            });
            w.dodge += ((w.tgt == null ? near && !w.past && !bySign ? Math.sign(w.lane) * W.dodge : 0 : w.tgt - w.lane) + side * PT.side - w.dodge) * Math.min(1, dt * 2.5);
            if (apart) w.dodge += (Math.max(-Math.max(PT.stone, -w.lat), Math.min(Math.max(PT.stone, w.lat), w.lat + apart * PT.side)) - w.lane - w.dodge) * Math.min(1, dt * PT.quick);
            const step = w.sp * w.gait * dt, off = w.lane + w.dodge;
            if ((w.chk = (w.chk || 0) - dt) <= 0) {
                w.chk = Math.max(0, w.chk + W.checkEvery);
                w.k = 1;
                w.fx = Math.abs(frontAt(w.s));
                {
                    const CV = W.cover, low = Math.abs(dS(w.s, hs)) < CV.reach ? props() : [], sg = signSight(), wide = wideOf(w), inside = (q, o, u, g)=>{
                        const [qx, qz] = posAt(wrap(w.s + w.dir * u), o), rx = qx - q.x, rz = qz - q.z, al = rx * q.dx + rz * q.dz;
                        return al > -g && al < q.len + g && Math.abs(rx * q.dz - rz * q.dx) < q.hw + g;
                    };
                    const hitS = (o, look = W.signLook)=>sg.some((q)=>Math.abs(q.x - w.x) < 24 && Math.abs(q.z - w.z) < 24 && look.some((u)=>inside(q, o, u, W.signGap) || w.P.kid && inside(q, o + (Math.sign(o) || s0) * W.kid.gap * w.ht, u, W.signGap))), hitH = (o, look = CV.look)=>cov.some((q)=>q.tag === 'hero' && Math.abs(q.x - w.x) < 24 && Math.abs(q.z - w.z) < 24 && look.some((u)=>inside(q, o, u, CV.gap + wide))), hitC = (o, look = CV.look)=>cov.some((q)=>q.tag !== 'hero' && Math.abs(q.x - w.x) < CV.max && Math.abs(q.z - w.z) < CV.max && look.some((u)=>inside(q, o, u, CV.treeGap)));
                    const rel0 = w.dir * w.sp - heroV, ds0 = dS(w.s, hs);
                    w.past = ds0 * rel0 >= 0 && Math.abs(ds0) > CV.past;
                    const base = near && !w.past && !bySign ? w.lane + Math.sign(w.lane) * W.dodge : w.lane, s0 = Math.sign(w.lat) || Math.sign(w.lane) || 1, can = (o)=>[
                            -3,
                            0,
                            3
                        ].every((u)=>walkable(...posAt(wrap(w.s + w.dir * u), o + Math.sign(o) * CV.rail)));
                    const inLow = (o)=>[
                            1,
                            3,
                            5
                        ].some((u)=>{
                            const [qx, qz] = posAt(wrap(w.s + w.dir * u), o);
                            return low.some((q)=>Math.abs(q.x - qx) < CV.prop && Math.abs(q.z - qz) < CV.prop);
                        });
                    const ds = dS(w.s, hs), rel = w.dir * w.sp - heroV, meet = Math.abs(ds) < (w.past ? CV.past : 6) || ds * rel < 0 && Math.abs(ds) < CV.meet, [c0x, c0z] = posAt(hs, 0), [c1x, c1z] = posAt(hs, 1), hl = w.herLat = (hp.x - c0x) * (c1x - c0x) + (hp.z - c0z) * (c1z - c0z);
                    const sm = wrap(hs + (ds * rel < 0 ? Math.max(-CV.meet, Math.min(CV.meet, -ds * heroV / rel)) : 0)), f0 = frontAt(sm), front = Math.sign(f0) * Math.max(0, Math.abs(f0) - CV.sideways) / (1 - CV.sideways);
                    const walkM = meet && ds * rel < 0 ? Math.min(CV.waitAhead, Math.abs(dS(sm, w.s))) : 0, bay = (sd)=>{
                        let m = 0;
                        for(let u = 0; u <= walkM; u += 2)m = Math.max(m, Math.min(reachAt(w.s + w.dir * (u - 1), sd), reachAt(w.s + w.dir * (u + 1), sd), sd * w.lat + u * W.side));
                        return m;
                    };
                    const need1 = CV.body + 0.3, [loM, hiM] = [
                        -1,
                        1
                    ].map((sd)=>{
                        const m = Math.min(...[
                            -4,
                            -2,
                            0,
                            2,
                            4
                        ].map((u)=>reachAt(sm + u, sd)));
                        return sd * (walkM && m < need1 ? Math.max(m, Math.min(need1 + 0.4, bay(sd))) : m);
                    }), fits = (o)=>Math.max(loM, Math.min(hiM, o));
                    const cand = [
                        ...w.tgt != null ? [
                            w.tgt
                        ] : [],
                        base,
                        ...W.signLanes.flatMap((v)=>[
                                v * s0,
                                ...dh < W.signNear ? [] : [
                                    -v * s0
                                ]
                            ]),
                        ...CV.mid,
                        ...meet ? [
                            hl + CV.body,
                            hl - CV.body,
                            Math.min(hl + need1, hiM),
                            Math.max(hl - need1, loM)
                        ] : []
                    ].filter((o)=>dh >= W.signNear || (Math.sign(o) || s0) === s0);
                    const K = CV.stack, PB = [], stackAt = (o, L0 = PB)=>{
                        let n = 0;
                        for (const [q, b] of L0){
                            const u = K.soon[q], lt = w.lat + Math.max(-1, Math.min(1, u * W.side * w.sp / Math.max(0.01, Math.abs(o - w.lat)))) * (o - w.lat), a = walkBox(...posAt(wrap(w.s + (w.pausing ? 0 : w.dir * w.sp * u)), lt), wide, w.y0 ?? 0), g = K.pad * Math.max(a[3] - a[2], b[3] - b[2]);
                            if (a[0] < b[1] && b[0] < a[1] && a[2] - g < b[3] && b[2] - g < a[3]) n++;
                        }
                        return n / K.soon.length;
                    };
                    for (const p of walkers){
                        if (p === w || p.state !== 'walk' || walkers.indexOf(p) > walkers.indexOf(w) && !((p.pausing || p.hold) && !w.pausing) || Math.abs(p.x - w.x) > K.reach || Math.abs(p.z - w.z) > K.reach) continue;
                        K.soon.forEach((u, q)=>PB.push([
                                q,
                                walkBox(...posAt(wrap(p.s + (p.pausing || p.hold ? 0 : p.dir * p.sp * u)), p.lat + (p.pausing || p.hold || p.tgt == null ? 0 : Math.max(-1, Math.min(1, u * W.side * p.sp / Math.max(0.01, Math.abs(p.tgt - p.lat)))) * (p.tgt - p.lat))), wideOf(p), p.y0 ?? 0)
                            ]));
                    }
                    const OP = walkers.filter((p)=>p !== w && p.state === 'walk' && p.dir !== w.dir && (p.pausing || p.hold || walkers.indexOf(p) < walkers.indexOf(w)) && dS(p.s, w.s) * w.dir > 0 && dS(p.s, w.s) * w.dir < PT.see).map((p)=>p.pausing || p.hold ? p.lat : p.tgt ?? p.lat);
                    const GB = [];
                    if (Math.abs(dS(w.s, hs)) < K.reach) K.soon.forEach((u, q)=>GB.push([
                            q,
                            walkBox(...posAt(wrap(hs + heroV * u), hl), 0, 0)
                        ]));
                    const CO = CV.cost, need0 = lerp(CV.pass[0], CV.pass[1], Math.abs(f0)) + (w.P.kid ? w.kidIn ? W.kid.gap * w.ht : CV.passWide : w.v === 2 ? CV.passUmbrella : 0), reach = Math.abs(ds) / Math.max(1, Math.abs(rel)) * w.sp * W.side, latAt = (o)=>{
                        const rk = Math.sign(o - hl) !== Math.sign(w.lat - hl) ? reach * CV.crossK : reach, v = w.lat + Math.max(-rk, Math.min(rk, o - w.lat));
                        return meet && ds * rel < 0 ? fits(v) : v;
                    }, kidOut = w.P.kid && meet ? Math.max(0, W.kid.gap * w.ht * Math.sqrt(Math.max(0, 1 - f0 * f0)) - W.kid.verge) : 0, body = CV.body + (w.P.kid && w.kidIn ? W.kid.gap * w.ht : 0), cost = (o)=>(hitS(o) ? CO.sign : 0) + (meet ? CO.through * Math.max(0, 1 - Math.abs(latAt(o) - hl) / body) : 0) + (meet ? CO.girl * Math.max(0, need0 - Math.abs(latAt(o) - hl)) : hitH(o) ? CO.girl * 2 : 0) + (meet ? CO.front * Math.max(0, Math.sign(o - hl) * front) : 0) + (hitC(o, W.signStop) ? CO.tree : hitC(o) ? CO.tree * 0.6 : 0) + (inLow(o) ? CO.prop : 0) + (dh < CV.merge && Math.abs(o - hl) < need0 && Math.abs(o - hl) < Math.abs(w.lat - hl) - 0.3 ? CO.cross : 0) + OP.reduce((n, q)=>n + CO.oncoming * Math.max(0, 1 - Math.abs(o - q) / gapX(w)), 0) + (PB.length ? CO.stack * stackAt(o) : 0) + (GB.length ? CO.stackGirl * stackAt(o, GB) : 0) + (atEnd(w.s, w.dir) ? CO.off * Math.max(0, Math.abs(o) - CV.bridgeEnd.lane) : 0) + (meet && Math.abs(ds) < CV.crossAt && Math.sign(o - hl) !== Math.sign(w.lat - hl) && Math.abs(w.lat - hl) > 0.4 ? CO.cross : 0) + CO.off * (w.P.kid ? W.kid.off : 1) * Math.max(0, Math.abs(o) + kidOut - lerp(CV.path, meet ? CV.pathX : CV.path, Math.abs(f0))) + CO.move * Math.abs(o - w.lat) - (o === w.tgt ? CO.keep : 0);
                    let c = null, cc = 1e9;
                    for (const o of cand){
                        if (!can(o) && !(meet && ds * rel < 0 && Math.abs(fits(o) - o) < 0.05)) continue;
                        const v = cost(o);
                        if (v < cc) {
                            cc = v;
                            c = o;
                        }
                    }
                    w.hold = false;
                    w.tgt = c ?? null;
                    if (w.pausing && !w.pin && (meet && ds > 0 || PB.length && stackAt(w.lat) > 0) && c != null && Math.abs(c - w.lat) > 0.5) {
                        w.pausing = false;
                        w.clock = pick(w.rr, W.walkFor);
                    }
                    if (c != null && cc > CO.skip && ds > 0 && !w.pin && !inView(w.x, w.z)) {
                        fold(w);
                        return;
                    }
                    if (!w.pin && dh > W.signNear && Math.abs(w.lat - hl) > 1.6 && !hitS(w.lat, W.signHere) && !hitC(w.lat, W.signHere) && (c == null || cc > CO.wait || hitC(w.lat, W.signStop) || hitS(w.lat, W.signStop) && hitS(c))) w.hold = true;
                    if (!w.pin && meet && ds * rel < 0 && Math.abs(ds) > CV.gateWait[0] && Math.abs(ds) < CV.gateWait[1] && Math.abs(w.lat - hl) > Math.min(need0 - CV.gateSlack, CV.body - 0.2) && [
                        1,
                        3,
                        5,
                        7
                    ].some((u)=>!walkable(...posAt(wrap(w.s + w.dir * u), w.lat + Math.sign(w.lat) * CV.rail)))) w.hold = true;
                    if (!w.pin && meet && ds * rel < 0 && Math.abs(ds) < CV.gateWait[1]) {
                        const sd = Math.sign(w.lat - hl) || 1, now = Math.abs(w.lat - hl);
                        if (now > CV.body * 0.6 && now < need0 && [
                            1,
                            2,
                            3,
                            4
                        ].some((u)=>sd * (Math.min(reachAt(w.s + w.dir * u, sd), Math.abs(w.lat)) * sd - hl) < now - 0.15)) w.hold = true;
                    }
                    {
                        const R = CV.box, me = walkBox(w.x, w.z, wide), at = (u)=>{
                            const lt = w.lat + Math.sign((w.tgt ?? w.lane) - w.lat) * Math.min(Math.abs((w.tgt ?? w.lane) - w.lat), u * W.side);
                            return walkBox(...posAt(wrap(w.s + w.dir * u), lt), wide);
                        };
                        let stop = false, by = null;
                        if (!w.pin && w.state === 'walk') {
                            const next = R.soon.map(at), bump = (q)=>!boxHit(me, q) && next.some((n)=>boxHit(n, q));
                            if (Math.abs(heroV) < R.still && bump(walkBox(hp.x, hp.z, 0))) stop = true;
                            for (const o of walkers){
                                if (stop) break;
                                if (o === w || o.state !== 'walk' || Math.abs(o.x - w.x) > 14 || Math.abs(o.z - w.z) > 14 || o.boxBy === w) continue;
                                if ((o.pausing || o.hold || walkers.indexOf(o) < walkers.indexOf(w)) && bump(walkBox(o.x, o.z, wideOf(o)))) {
                                    stop = true;
                                    by = o;
                                }
                            }
                        }
                        w.boxBy = by;
                        if (stop) {
                            w.hold = true;
                            w.held = 0;
                            w.jam = (w.jam || 0) + W.checkEvery;
                            if (w.jam > (meet && Math.abs(w.lat - hl) < need0 ? R.turnSoon : dh < W.greet[0] && ds * rel < 0 && Math.abs(heroV) > R.still ? Infinity : R.turnBack)) {
                                w.jam = 0;
                                w.dir *= -1;
                                w.tgt = null;
                                w.pausing = false;
                                w.clock = pick(w.rr, W.walkFor);
                                stats.turned = (stats.turned || 0) + 1;
                            }
                        } else w.jam = 0;
                    }
                    if (w.pausing && (hitC(w.lat, W.signHere) || hitH(w.lat, W.signHere) || sg.some((q)=>{
                        const rx = w.x - q.x, rz = w.z - q.z, al = -(rx * q.dx + rz * q.dz);
                        return al > 0 && al < q.top && Math.abs(rx * q.dz - rz * q.dx) < q.hw + W.signGap;
                    }))) {
                        w.pausing = false;
                        w.clock = pick(w.rr, W.walkFor);
                    }
                    if (w.hold && meet && ds * rel < 0 && Math.abs(w.lat - hl) < CV.body && c != null && Math.abs(c - hl) > Math.abs(w.lat - hl) + 0.3) w.hold = false;
                    w.held = w.hold ? (w.held || 0) + W.checkEvery : Math.max(0, (w.held || 0) - W.checkEvery);
                    if (w.held > W.signWait) w.hold = false;
                }
                {
                    const rail = near ? W.cover.edge : W.cover.rail;
                    let lo = -9, hi = 9;
                    for (const u of near ? [
                        -0.3,
                        0,
                        0.3,
                        0.6
                    ] : [
                        -0.9,
                        0,
                        0.5,
                        1
                    ]){
                        const q = w.s + w.dir * W.ahead * u;
                        lo = Math.max(lo, -reachAt(q, -1, rail));
                        hi = Math.min(hi, reachAt(q, 1, rail));
                    }
                    w.k = Math.abs(off) < 1e-3 ? 1 : Math.max(lo, Math.min(hi, off)) / off;
                }
                const [qx, qz] = posAt(w.s, w.lat);
                w.y1 = groundY(qx, qz);
                if (w.y0 == null) w.y0 = w.y1;
            }
            const lim = step * W.side, dl = Math.max(-lim, Math.min(lim, off * w.k - w.lat)), fw = Math.sqrt(Math.max(0, step * step - dl * dl));
            w.lat += dl;
            const bend = ()=>{
                const u = 0.5, [ax, az] = posAt(wrap(w.s - u), w.lat), [bx, bz] = posAt(wrap(w.s + u), w.lat);
                return Math.max(0.5, Math.min(2, Math.hypot(bx - ax, bz - az) / (2 * u)));
            };
            const ns = wrap(w.s + (fw > 0 ? w.dir * fw / bend() : 0)), [x, z, tx, tz] = posAt(ns, w.lat);
            w.y0 += (w.y1 - w.y0) * Math.min(1, dt / W.checkEvery);
            w.s = ns;
            w.walked += Math.hypot(x - w.x, z - w.z);
            if (dt > 0) {
                const m = Math.min(1, dt * 3), v = w.vel ??= [
                    0,
                    0
                ];
                if (Math.hypot(x - w.x, z - w.z) < 1) {
                    v[0] += ((x - w.x) / dt - v[0]) * m;
                    v[1] += ((z - w.z) / dt - v[1]) * m;
                }
            }
            w.x = x;
            w.z = z;
            const sg = Math.sign(w.lane) || 1, look0 = Math.atan2(tx * w.dir, tz * w.dir), look = (w.pausing || w.hold) && dh < W.greet[0] && Math.cos(angTo(look0, w.yaw)) < -0.5 && Math.cos(angTo(look0, Math.atan2(hp.x - x, hp.z - z))) < 0.5 ? look0 + Math.PI : look0, toHer = angTo(look, Math.atan2(hp.x - x, hp.z - z)), goal = (w.pausing || w.hold) && dh < W.greet[0] ? look + Math.max(-W.greet[1], Math.min(W.greet[1], Math.cos(toHer) > 0 ? toHer : 0)) : w.pausing || w.hold ? Math.atan2(-tz * sg, tx * sg) : step > 1e-6 ? Math.atan2(tx * w.dir * fw - tz * dl, tz * w.dir * fw + tx * dl) : w.yaw;
            w.yaw += Math.max(-W.turn * dt, Math.min(W.turn * dt, angTo(w.yaw, goal)));
            {
                const d = angTo(w.yaw, Math.atan2(cam().x - x, cam().z - z)), k = Math.sin(Math.min(Math.PI, Math.abs(d))) ** 2;
                w.h.group.position.set(x, w.y0, z);
                w.h.group.rotation.y = w.yaw + Math.sign(d) * W.toCam * k;
            }
            if (w.P.kid) {
                const e = H.camera.matrixWorld.elements, KQ = W.kid, ra = Math.atan2(e[2], e[0]), lf = Math.cos(ra - Math.atan2(-Math.sin(w.yaw), Math.cos(w.yaw)));
                const gx = (x - hp.x) * e[0] + (z - hp.z) * e[2], byHer = Math.abs(dS(w.s, hs)) < (w.past ? KQ.after : KQ.reach) && Math.abs(gx) > KQ.side, sd = byHer ? Math.sign(gx) : w.kidSd == null || Math.abs(lf) > KQ.flip ? lf < 0 ? 1 : -1 : w.kidSd;
                if (w.kidSd == null || sd !== w.kidSd && (w.kidT = (w.kidT || 0) - dt) <= 0) {
                    const kx = x + e[0] * sd * w.ht * KQ.gap, kz = z + e[2] * sd * w.ht * KQ.gap;
                    if (w.kidSd == null || walkable(kx, kz)) w.kidSd = sd;
                    w.kidT = KQ.hold;
                }
                w.kidIn = !w.past && gx * w.kidSd < 0;
                const want = ra + (w.kidSd > 0 ? 0 : Math.PI);
                w.kidA = w.kidA == null ? want : w.kidA + Math.max(-KQ.turn * dt, Math.min(KQ.turn * dt, angTo(w.kidA, want)));
                let wx = Math.cos(w.kidA) * w.ht * KQ.gap, wz = Math.sin(w.kidA) * w.ht * KQ.gap;
                {
                    const [ax, az] = posAt(w.s, w.lat), [bx, bz] = posAt(w.s, w.lat + 0.5), ox = (bx - ax) * 2, oz = (bz - az) * 2, G = w.ht * KQ.gap, la = wx * ox + wz * oz, to = Math.max(-KQ.edge - w.lat, Math.min(KQ.edge - w.lat, la)), wantK = Math.sign(la) * Math.max(0, to * Math.sign(la));
                    w.kidL = w.kidL == null ? wantK : w.kidL + Math.max(-dt * KQ.tuck, Math.min(dt * KQ.tuck, wantK - w.kidL));
                    const lk = Math.max(-G, Math.min(G, w.kidL)), back = Math.sqrt(Math.max(0, G * G - lk * lk)), al = wx * tx + wz * tz, sgn = Math.abs(lk - la) < 0.05 ? Math.sign(al) || -w.dir : -w.dir;
                    w.kidB = w.kidB == null ? sgn * back : w.kidB + Math.max(-dt * KQ.tuck, Math.min(dt * KQ.tuck, sgn * back - w.kidB));
                    wx = ox * lk + tx * w.kidB;
                    wz = oz * lk + tz * w.kidB;
                }
                const a = w.h.group.rotation.y, c = Math.cos(a), s1 = Math.sin(a);
                w.P.kid.position.set(wx * c - wz * s1, 0, wx * s1 + wz * c);
            }
            w.P.stride(w.walked, w.gait, w.pausing && w.v === 1 ? 1 : 0);
            if (w.P.parasol) {
                const c = cam(), hp = H.hero.group.position, cl = Math.hypot(c.x - w.x, c.z - w.z) || 1, hx = hp.x - w.x, hz = hp.z - w.z, hl = Math.hypot(hx, hz) || 1, k = W.shy[1] * Math.max(0, 1 - hl / W.shy[0]);
                w.P.parasol(Math.atan2((c.x - w.x) / cl + hx / hl * k, (c.z - w.z) / cl + hz / hl * k) - w.h.group.rotation.y, dt);
            }
        });
    }
    const critters = createSparrows(H, {
        SP: LF.sparrows,
        PAL,
        C,
        posAt,
        dS,
        wrap,
        st,
        groundY,
        seed: seed + 31,
        signs: ()=>keepOut(),
        people: ()=>walkers,
        wet: (x, z)=>layout.inWater(x, z),
        boxes: ()=>bigBoxes().concat(cov.filter((q)=>q.tag === 'tree')),
        props: ()=>props().filter((q)=>q.x != null),
        clear: (x, z, R)=>[
                [
                    0,
                    0
                ],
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
            ].every(([a, b])=>{
                const px = x + a * R, pz = z + b * R;
                return !layout.inWater(px, pz) && !H.walk.blocks.some((q)=>q(px, pz)) && groundY(px, pz) < 0.5;
            }) && !lmNear.some(([bx, bz, br])=>Math.hypot(bx - x, bz - z) < br * 0.6)
    });
    function updateBoats(dt, time) {
        let gn = 0;
        const hp = H.hero.group.position, cp = cam();
        noteWalk(dt);
        if ((lmT -= dt) <= 0) {
            lmT = BT.lmEvery;
            refreshLm();
        }
        stats.boatsUp = 0;
        for (const b of boats){
            if (b.state === 'off') {
                b.retry = (b.retry || 0) - dt;
                if (b.retry <= 0 && spawnCool <= 0) {
                    b.retry = BT.retry;
                    if (placeBoat(b, st.s, pick(r, BT.respawn))) stats.spawns++;
                }
                continue;
            }
            if (b.state !== 'fall' && (Math.hypot(b.x - hp.x, b.z - hp.z) > BT.range || inCorridor(b.x, b.z))) {
                b.why = 'cor';
                fold(b);
            }
            if (onScreen(b)) b.seen = true;
            b.away = b.state === 'drift' && !onScreen(b) ? (b.away || 0) + dt : 0;
            if (b.away > (b.seen === false ? BT.enter.wait : BT.gone) || b.state === 'drift' && camShift(0) && !boatOn(b.x, b.z, b.bw) && swept(b.x, b.z, b.hd, b)) {
                b.away = 0;
                b.about = 0;
                b.state = 'off';
                b.retry = 0;
                for (const h of [
                    b.h,
                    b.back
                ])if (h) h.group.visible = false;
                b.wake.visible = false;
                continue;
            }
            if (b.state === 'fall') {
                b.t += dt;
                poseHinges([
                    b.h,
                    b.back
                ], fallP(b.t, b.p0 ?? 1));
                if (fallDone(b.t)) {
                    b.about = 0;
                    b.state = 'off';
                    for (const h of [
                        b.h,
                        b.back
                    ])if (h) h.group.visible = false;
                    b.wake.visible = false;
                    continue;
                }
            } else {
                if (b.state === 'rise') {
                    b.t += dt;
                    poseHinges([
                        b.h,
                        b.back
                    ], riseP(b.t));
                    if (b.t > Math.max(BT.rise, PO.rise)) b.state = 'drift';
                }
                stats.boatsUp++;
                if (b.state === 'drift' && (b.steer = (b.steer || 0) - dt) <= 0) {
                    b.steer = Math.max(0, b.steer + BT.steerEvery);
                    b.hold = inCorridor(b.x + Math.sin(b.hd) * b.bw * 0.8, b.z + Math.cos(b.hd) * b.bw * 0.8);
                    const pr = BT.probe + b.bw * BT.clear, px = b.x + Math.sin(b.hd) * pr, pz = b.z + Math.cos(b.hd) * pr;
                    const free = (a, room = b.pass > 0 ? BT.pass[2] : 1.5)=>{
                        const qx = b.x + Math.sin(a) * pr, qz = b.z + Math.cos(a) * pr;
                        return (b.esc > 0 ? clearHard(qx, qz, b.bw * 0.35, b) : clearWater(qx, qz, b.bw * 0.5)) && !boats.some((o)=>o !== b && o.state !== 'off' && Math.hypot(o.x - qx, o.z - qz) < b.bw * room);
                    };
                    b.blocked = !free(b.hd);
                    if (b.blocked && (b.idle || 0) >= BT.pass[0] && !b.stuck && free(b.hd, BT.pass[2]) && passes(b)) {
                        b.pass = BT.pass[1];
                        b.blocked = false;
                    }
                    b.detour = null;
                    if (b.blocked) for (const d of BT.detour){
                        const c = [
                            viewClamp(b.hd + d, b),
                            viewClamp(b.hd - d, b)
                        ].find((a)=>Math.abs(angTo(a, b.hd)) > 0.05 && free(a));
                        if (c != null) {
                            b.detour = c;
                            b.blocked = false;
                            break;
                        }
                    }
                    b.idle = b.blocked || b.hold || b.stuck || b.near ? (b.idle || 0) + BT.steerEvery : 0;
                    b.pass = b.near && !b.blocked && !b.hold && b.idle >= BT.pass[0] && passes(b) ? BT.pass[1] : Math.max(0, (b.pass || 0) - BT.steerEvery);
                    b.near = false;
                    if (b.idle > BT.idleFold && !onScreen(b)) {
                        b.idle = 0;
                        b.why = 'idle';
                        fold(b);
                        continue;
                    }
                    b.haste = 1;
                    if (b.pass > 0) {
                        b.lap = 0;
                        b.haste = BT.haste;
                    } else if (overlaps(b.x, b.z, b)) {
                        const A = boatBox(b.x, b.z, b.bw), o = boats.find((q)=>{
                            if (q === b || q.state !== 'drift') return false;
                            const B = boatBox(q.x, q.z, q.bw);
                            return A[0] < B[1] && B[0] < A[1] && A[2] < B[3] && B[2] < A[3];
                        });
                        if (o && !(b.about > 0)) {
                            if (o.about > 0 || boats.indexOf(o) < boats.indexOf(b)) b.blocked = b.near = true;
                            else b.haste = BT.haste;
                        }
                        if ((b.lap = (b.lap || 0) + BT.steerEvery) > (onScreen(b) ? BT.lapShow : BT.lapFold)) {
                            b.lap = 0;
                            b.why = 'lap';
                            fold(b);
                            continue;
                        }
                    } else {
                        b.lap = 0;
                        if (overlaps(b.x + Math.sin(b.hd) * b.bw * 0.4, b.z + Math.cos(b.hd) * b.bw * 0.4, b) || b.state === 'drift' && !(b.about > 0) && !(b.esc > 0) && willLap(b.x, b.z, b.hd, b, undefined, BT.look, true)) b.blocked = b.near = true;
                    }
                    b.want = crossHeading(b.side, b);
                    if (!b.blocked && b.detour == null && !(b.esc > 0) && !(b.about > 0)) b.want = roundPads(b, free);
                    {
                        const [n, open] = openSide(b.x, b.z, b.bw);
                        b.tight = n < 8;
                        if (b.tight && n > 0) b.want = open;
                        if (b.detour != null) b.want = b.detour;
                        b.want = viewClamp(b.want, b);
                        b.stuck = b.tight && Math.abs(angTo(b.hd, b.want)) > Math.PI / 2;
                        if (b.esc > 0) {
                            b.want = b.out;
                            b.tight = false;
                        }
                        b.stuck = b.stuck && !(b.esc > 0);
                        if (b.stuck) {
                            b.blocked = true;
                            b.want = b.hd;
                        }
                    }
                }
                if (b.state === 'drift' && (b.blocked || b.hold) && (b.idle || 0) >= BT.about.after && time > BT.about.first && !(b.about > 0) && !boats.some((o)=>o.about > 0) && time - (b.aboutAt ?? -99) > BT.about.every) {
                    const back = b.hd + Math.PI, pr = BT.probe * 0.6 + b.bw * BT.clear, qx = b.x + Math.sin(back) * pr, qz = b.z + Math.cos(back) * pr;
                    if (clearWater(qx, qz, b.bw * 0.5) && !inCorridor(qx, qz) && !boats.some((o)=>o !== b && o.state !== 'off' && Math.hypot(o.x - qx, o.z - qz) < b.bw * 1.5)) {
                        const R2 = 2 * BT.about.speed * BT.about.dur / Math.PI, arcOk = (hit)=>[
                                1,
                                -1
                            ].find((v)=>[
                                    0.25,
                                    0.5,
                                    0.75,
                                    1
                                ].every((u)=>{
                                    const l = v * R2 / 2 * (1 - Math.cos(Math.PI * u)), f = R2 / 2 * Math.sin(Math.PI * u), ex = b.x + Math.cos(b.hd) * l + Math.sin(b.hd) * f, ez = b.z - Math.sin(b.hd) * l + Math.cos(b.hd) * f;
                                    return clearWater(ex, ez, b.bw * 0.5) && !inCorridor(ex, ez) && !hit(ex, ez);
                                }));
                        const sd = arcOk((x, z)=>overlaps(x, z, b, BT.boxSpawn)) || arcOk((x, z)=>overlaps(x, z, b));
                        const hold = !sd && (b.idle || 0) < BT.about.after + BT.about.wait && arcOk(()=>false);
                        if (!hold && !((b.idle || 0) < BT.about.after + BT.about.wait * 2 && willLap(qx, qz, back, b))) {
                            b.side *= -1;
                            b.arc = sd ? 1 : 0;
                            b.spin = sd || 1;
                            b.swing = Math.PI;
                            b.hd = b.want = back > Math.PI ? back - 2 * Math.PI : back;
                            b.about = BT.about.dur;
                            b.aboutAt = time;
                            b.idle = 0;
                            b.steer = 0;
                            b.blocked = b.hold = false;
                            b.vs = 0;
                        }
                    }
                }
                if (b.state === 'drift' && (b.stuck || b.blocked) && (b.idle || 0) >= BT.about.stuck * (b.stuck ? 1 : 2) && (b.stuck || time > BT.about.first) && !(b.about > 0) && time - (b.aboutAt ?? -99) > BT.about.dur + BT.about.stuck) {
                    const pr = BT.probe + b.bw * BT.clear, go = (a, far, hard = false)=>far.every((u)=>{
                            const qx = b.x + Math.sin(a) * pr * u, qz = b.z + Math.cos(a) * pr * u;
                            return (hard ? clearHard(qx, qz, b.bw * 0.35, b) : clearWater(qx, qz, b.bw * 0.5) && !inCorridor(qx, qz)) && !boats.some((o)=>o !== b && o.state !== 'off' && Math.hypot(o.x - qx, o.z - qz) < b.bw * BT.pass[2]);
                        });
                    let d = null;
                    for (const [far, hard] of [
                        [
                            [
                                0.6,
                                1,
                                1.6
                            ]
                        ],
                        [
                            [
                                0.5,
                                1
                            ]
                        ],
                        [
                            [
                                0.5,
                                1,
                                1.6
                            ],
                            true
                        ],
                        [
                            [
                                0.5,
                                1
                            ],
                            true
                        ]
                    ])for(let k = 1; k <= 12 && d == null; k++)for (const sg of [
                        1,
                        -1
                    ])if (d == null && go(b.hd + sg * k * Math.PI / 12, far, hard)) d = sg * k * Math.PI / 12;
                    if (d != null) {
                        b.arc = 0;
                        b.spin = Math.sign(d);
                        b.swing = Math.abs(d);
                        b.hd = b.want = b.out = angTo(0, b.hd + d);
                        b.side = Math.abs(angTo(crossHeading(1, b), b.out)) < Math.abs(angTo(crossHeading(-1, b), b.out)) ? 1 : -1;
                        b.about = BT.about.dur;
                        b.aboutAt = time;
                        b.esc = BT.about.dur + BT.about.out;
                        b.idle = 0;
                        b.steer = 0;
                        b.blocked = b.hold = b.stuck = false;
                        b.vs = 0;
                    }
                }
                if (b.about > 0) b.about -= dt;
                if (b.state === 'drift') {
                    const blocked = b.blocked || b.about > 0;
                    const tr = BT.turn * (b.tight ? BT.tightTurn : 1);
                    b.hd += Math.max(-tr * dt, Math.min(tr * dt, angTo(b.hd, b.want)));
                    if (b.esc > 0) b.esc -= dt;
                    else b.hd = viewClamp(b.hd, b);
                    const ae = b.about > 0 ? 1 - b.about / BT.about.dur : -1, v = ae >= 0 ? BT.about.speed * b.arc : b.hold || blocked ? 0 : BT.speed * (b.haste || 1) * (b.tight ? BT.tightSpeed : 1);
                    b.vs += (v - b.vs) * Math.min(1, dt * BT.wake.ease);
                    const hs1 = b.show ?? headNow(b);
                    b.x += Math.sin(hs1) * b.vs * dt;
                    b.z += Math.cos(hs1) * b.vs * dt;
                }
            }
            {
                const q = headNow(b), d = b.show == null || b.placed !== b.sid ? 9 : angTo(b.show, q), m = BT.spinMax * dt;
                b.show = d === 9 ? q : b.show + Math.max(-m, Math.min(m, d));
                b.placed = b.sid;
            }
            const dx = Math.sin(b.show), dz = Math.cos(b.show);
            let yaw = Math.atan2(-dz, dx);
            const nx = Math.sin(yaw), nz = Math.cos(yaw);
            let flip = nx * (cp.x - b.x) + nz * (cp.z - b.z) < 0;
            if (flip) yaw += Math.PI;
            const side = angTo(yaw, Math.atan2(cp.x - b.x, cp.z - b.z)), lean = Math.sign(side) * Math.max(0, Math.abs(side) - Math.PI / 6) * 1.5;
            {
                const o = Math.max(0, Math.min(1, (Math.abs(Math.sin(side)) - BT.gusset.open[0]) / (BT.gusset.open[1] - BT.gusset.open[0]))), so = o * o * (3 - 2 * o);
                b.gus.visible = so > 0.01;
                if (b.gus.visible) for (const e of b.gus.children)e.scale.x = so;
            }
            const rock = Math.sin(time * BT.rockHz * 6.283 + b.ph) * BT.rock, bob = Math.sin(time * BT.rockHz * 4.1 + b.ph) * BT.bob;
            b.h.group.position.set(b.x, 0, b.z);
            b.h.group.rotation.y = yaw;
            b.h.pivot.position.y = bob;
            b.h.pivot.rotation.z = rock;
            const ch = b.h.pivot.children[0];
            if (ch) ch.scale.x = Math.abs(ch.scale.x) * (flip ? -1 : 1);
            {
                const sg = flip ? -1 : 1, M = BT.man, row = Math.sin(time * b.hz * 6.283 + b.ph) * (0.1 + 0.9 * Math.min(1, b.vs / (BT.speed * 0.6))) + (1 - Math.min(1, b.vs / (BT.speed * 0.6))) * BT.idleRow * Math.sin(time * BT.idleHz * 6.283 + b.ph * 2);
                b.man.position.set(-sg * b.bw * M.at, b.bw * M.deck, M.z);
                b.man.scale.x = 1;
                b.man.rotation.y = lean;
                b.oar.rotation.y = (sg > 0 ? 0 : Math.PI) + row * M.sweep - lean;
                b.man.rotation.z = row * M.lean * sg;
                b.arms.forEach((a, q)=>{
                    a.rotation.x = -M.arm[0] + row * M.arm[1] * (q ? 1 : 0.8);
                });
            }
            if (b.back && b.offB) {
                const [ox, oz, y0] = b.offB, a = yaw - y0, c = Math.cos(a), s = Math.sin(a);
                b.back.group.position.set(b.x + ox * c + oz * s, 0, b.z - ox * s + oz * c);
                b.back.group.rotation.y = yaw;
                b.back.pivot.position.y = bob;
                b.back.pivot.rotation.z = rock;
            }
            const p = Math.max(0, Math.min(1, b.h.p));
            b.wake.position.set(b.x - dx * b.bw * 0.45, 0.035, b.z - dz * b.bw * 0.45);
            b.wake.rotation.y = Math.atan2(-dz, dx);
            if (b.warm) {
                b.warm.visible = night > BT.night.from;
                if (b.warm.visible) gn = dashes(b, dx, dz, p, gn);
            }
            {
                const m = Math.sign(b.vs) || 1;
                wake.lay(boats.indexOf(b), b.x, b.z, dx * m, dz * m, b.bw, b.vs / (BT.speed * 0.5), p > 0.95 && Math.abs(b.vs) >= RP.boat.from, !(b.about > 0));
            }
            b.wake.children[0].scale.setScalar(Math.max(0.001, p * Math.min(1, b.vs / BT.speed)));
        }
        lightMoored(dt);
        for (const m of moorAt)gn = dashes(m, m.dx, m.dz, 1, gn);
        shine.count = gn;
        if (gn) shine.instanceMatrix.needsUpdate = true;
    }
    let time = 0;
    const cost = [
        0,
        0,
        0
    ];
    let quiet = 0, seeded = false;
    const LV0 = LF.lively, _lv = new THREE.Vector3(), seen = (x, y, z)=>{
        _lv.set(x, y, z).project(H.camera);
        return _lv.z < 1 && Math.abs(_lv.x) < LV0.screen && Math.abs(_lv.y) < LV0.screen;
    };
    function hurry(dt) {
        const T = LV0.lead, hv = heroV, [ax, az] = posAt(wrap(st.s), 0), [bx, bz] = posAt(wrap(st.s + hv * T), 0), mx = bx - ax, mz = bz - az;
        const some = walkers.some((w)=>{
            if (w.state === 'off') return false;
            const [x, z] = posAt(wrap(w.s + ((w.pausing || w.hold ? 0 : w.dir * w.sp) - hv) * T), w.lat);
            return seen(x, 2, z);
        }) || boats.some((b)=>b.state !== 'off' && seen(b.x + Math.cos(b.hd) * b.vs * T - mx, 2, b.z - Math.sin(b.hd) * b.vs * T - mz)) || critters.list.some((b)=>b.state !== 'off' && seen(b.x, b.y + 0.4, b.z)) || egrets.birds.some((b)=>b.group.visible && seen(b.group.position.x, b.group.position.y, b.group.position.z));
        quiet = some ? 0 : quiet + dt;
        if (quiet < LV0.after) return;
        critters.hurry();
        if (quiet > LV0.after * 2) egrets.hurry();
        for (const w of walkers)if (w.state === 'off') w.wait = Math.min(w.wait || 0, 0.1);
        for (const b of boats)if (b.state === 'off') b.retry = Math.min(b.retry || 0, 0.1);
    }
    function update(dt) {
        corr = null;
        time += dt;
        lastDt = dt;
        spawnCool -= dt;
        sharpCool -= dt;
        const t0 = performance.now();
        updateWalkers(dt);
        if (night > 0) lampDim();
        const t1 = performance.now();
        updateBoats(dt, time);
        const t2 = performance.now();
        egrets.update(dt);
        leaves.update(dt);
        updateDucks(dt);
        critters.update(dt);
        ripples.update(dt);
        wake.update(dt);
        waves.lanes(boats.filter((b)=>{
            b.lane = b.state === 'off' ? 0 : (b.lane || 0) + (Math.min(1, Math.abs(b.vs) / BT.speed) - (b.lane || 0)) * Math.min(1, dt / LF.waves.lane.ease);
            return b.lane > 0.02 && b.bw;
        }).map((b)=>{
            const m = Math.sign(b.vs) || 1;
            return [
                b.x,
                b.z,
                Math.cos(b.hd) * m,
                -Math.sin(b.hd) * m,
                b.bw * b.lane
            ];
        }));
        hurry(dt);
        waves.update(dt);
        cost[0] += t1 - t0;
        cost[1] += t2 - t1;
        cost[2] += performance.now() - t2;
    }
    const lampDim = ()=>{
        const Q = W.lampDim;
        for (const w of walkers){
            if (w.state === 'off') continue;
            const v = 1 - Q.k * Math.min(1, lampAt(w.x, w.z, Q.r));
            if (Math.abs(v - (w.dim ?? 1)) < 0.01) continue;
            w.dim = v;
            for (const m of w.mats ??= matsOf(w))m.color.copy(m.userData.c0 ??= m.color.clone()).multiplyScalar(v);
        }
    };
    const matsOf = (w)=>{
        const s = new Set();
        w.P.group.traverse((o)=>{
            if (o.isMesh) {
                for (const m of [].concat(o.material))if (m.color) s.add(m);
            }
        });
        return s;
    };
    function setNight(k) {
        night = k;
        egrets.setNight(k);
        leaves.setNight(k);
        critters.setNight(k);
        ripples.setNight(k);
        wake.setNight(k);
        waves.setNight(k);
        liftPuppets(k);
        for (const b of boats)b.lamp.traverse((o)=>{
            if (o.isMesh && !o.userData.unlit && !(o.parent && o.parent.userData.unlit)) {
                for (const m of [].concat(o.material))if (m.emissive) {
                    m.emissiveMap = m.map;
                    m.emissive.setRGB(1, 0.72, 0.4);
                    m.emissiveIntensity = Math.max(0, (k - BT.lamp.from) / (1 - BT.lamp.from)) * BT.lamp.glow;
                }
            }
        });
    }
    function reset() {
        corr = null;
        time = 0;
        seeded = false;
        quiet = 0;
        egrets.reset();
        leaves.reset();
        ripples.reset();
        wake.reset();
        waves.reset();
        critters.reset();
        duckT = 0;
        for (const w of walkers){
            w.state = 'off';
            w.h.reset(0);
            w.h.group.visible = false;
        }
        for (const b of boats){
            b.about = 0;
            b.state = 'off';
            for (const h of [
                b.h,
                b.back
            ])if (h) {
                h.reset(0);
                h.group.visible = false;
            }
            b.wake.visible = false;
        }
    }
    const debug = {
        boatLap: ()=>{
            const o = boats.filter((b)=>b.state !== 'off' && b.state !== 'fall');
            return [
                o.length,
                o.filter((b)=>overlaps(b.x, b.z, b)).length
            ];
        },
        pose (kind, t) {
            const p = kind === 'rise' ? riseP(t) : fallP(t, 1);
            walkers.forEach((w)=>{
                if (w.state === 'show') w.h.reset(p);
            });
            return p;
        },
        lmNear: ()=>lmNear,
        clearWater: (x, z, rad)=>clearWater(x, z, rad),
        placeWalker (i, s, dir, lane, pausing) {
            const w = walkers[i];
            placeWalker(w, s, true);
            w.dir = dir;
            w.lane = lane;
            w.pausing = pausing;
            w.clock = 99;
            w.gait = pausing ? 0 : 1;
            w.pin = true;
        },
        lineup (side, gap = 2.6, ahead = null) {
            const c = cam(), t = H.target, fx = t.x - c.x, fz = t.z - c.z, fl = Math.hypot(fx, fz) || 1, ux = fx / fl, uz = fz / fl, deg = side === 1 ? 90 : side, face = Math.atan2(-ux, -uz) + deg * Math.PI / 180, fp = window.__lake?.focus?.(), ah = ahead ?? 2, [bx, bz] = ahead == null && fp ? [
                fp.x,
                fp.z
            ] : [
                t.x + ux * ah,
                t.z + uz * ah
            ];
            walkers.forEach((w, i)=>{
                const k = i - (walkers.length - 1) / 2, x = bx - uz * k * gap, z = bz + ux * k * gap;
                w.state = 'show';
                w.pin = true;
                w.x = x;
                w.z = z;
                w.h.group.visible = true;
                w.h.reset(1);
                w.h.group.position.set(x, groundY(x, z), z);
                w.h.group.rotation.y = face;
                w.P.stride(0, 0);
            });
        }
    };
    const parts = ()=>[
            ...boats.flatMap((b)=>[
                    b.h.group,
                    b.back && b.back.group,
                    b.wake
                ]),
            ...walkers.map((w)=>w.h.group),
            ...egrets.birds.map((b)=>b.group),
            ...egrets.shades.list,
            ...critters.list.map((b)=>b.g),
            ...critters.shades.list,
            shine,
            moorCabin,
            moorLamp
        ].filter(Boolean);
    return {
        update,
        setNight,
        reset,
        parts,
        stats,
        time: ()=>time,
        walkers,
        boats,
        egrets,
        leaves,
        critters,
        ripples,
        waves,
        wake,
        moored: moorAt,
        ring,
        cost,
        debug
    };
}
