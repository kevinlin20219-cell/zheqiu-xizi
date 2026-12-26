import * as THREE from 'three';
import { cut } from '../pieces/build3e.js';
import { mix, tone } from '../pieces/build3c.js';
import { createShades } from './lake-shade.js';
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
function egret(PAL, paper, span, seed, legW = 0.028) {
    const s = span, base = {
        paper,
        thickness: 0.04,
        pxPerUnit: 64,
        effects: 0,
        seed,
        folds: [],
        contact: false,
        edgeWidth: 0,
        keyline: true,
        ink: mix(PAL.ink, PAL.stone, 0.25)
    }, K = `egret:${s}:`;
    const white = mix(PAL.cream, '#ffffff', 0.62), shade = mix(PAL.cream, PAL.stone, 0.22), tip = mix(PAL.ink, PAL.stone, 0.45);
    const L = s * 0.7, B = [
        [
            -0.5,
            0.0
        ],
        [
            -0.3,
            0.08
        ],
        [
            0.0,
            0.1
        ],
        [
            0.12,
            0.09
        ],
        [
            0.1,
            0.14
        ],
        [
            0.06,
            0.19
        ],
        [
            0.1,
            0.245
        ],
        [
            0.18,
            0.275
        ],
        [
            0.25,
            0.265
        ],
        [
            0.29,
            0.235
        ],
        [
            0.5,
            0.208
        ],
        [
            0.5,
            0.198
        ],
        [
            0.29,
            0.185
        ],
        [
            0.24,
            0.15
        ],
        [
            0.18,
            0.15
        ],
        [
            0.17,
            0.12
        ],
        [
            0.21,
            0.08
        ],
        [
            0.2,
            0.02
        ],
        [
            0.12,
            -0.07
        ],
        [
            -0.1,
            -0.09
        ],
        [
            -0.35,
            -0.05
        ],
        [
            -0.4,
            -0.035
        ],
        [
            -0.92,
            -0.05
        ],
        [
            -0.92,
            -0.075
        ],
        [
            -0.4,
            -0.068
        ],
        [
            -0.5,
            -0.03
        ]
    ], body = B.map(([x, y])=>[
            x * L,
            y * L
        ]);
    const g = new THREE.Group(), bodyCard = cut(K + 'body', body, {
        ...base,
        back: 'mirror',
        paint: (P)=>{
            P.gradient(shade, white, Math.PI / 2);
            P.felt(0.12);
            P.layer((gg)=>{
                gg.beginPath();
                gg.moveTo(0.28 * L, 0.236 * L);
                gg.lineTo(0.5 * L, 0.205 * L);
                gg.lineTo(0.28 * L, 0.184 * L);
                gg.closePath();
                gg.fill();
            }, PAL.gamboge, {
                lip: 0.3,
                shadow: 0.3
            });
            P.layer((gg)=>{
                gg.fillRect(-0.93 * L, -0.08 * L, 0.54 * L, legW * L);
                gg.fillRect(-0.95 * L, -0.08 * L, 0.05 * L, legW * 1.4 * L);
            }, PAL.ink, {
                lip: 0.2,
                shadow: 0.3
            });
            P.layer((gg)=>{
                gg.beginPath();
                gg.ellipse(-0.1 * L, 0.0, 0.32 * L, 0.05 * L, 0, 0, 6.3);
                gg.fill();
            }, tone(white, 0.9), {
                lip: 0.2,
                shadow: 0.2
            });
            P.layer((gg)=>{
                gg.beginPath();
                gg.arc(0.235 * L, 0.225 * L, 0.014 * L, 0, 6.3);
                gg.fill();
            }, PAL.ink, {
                lip: 0,
                shadow: 0
            });
        }
    });
    g.add(bodyCard);
    const wl = s / 2, ch = s * 0.3, wing = [
        [
            0.4,
            0
        ],
        [
            0.48,
            0.28
        ],
        [
            0.44,
            0.58
        ],
        [
            0.3,
            0.84
        ],
        [
            0.06,
            1.0
        ],
        [
            -0.1,
            0.95
        ],
        [
            -0.04,
            0.88
        ],
        [
            -0.24,
            0.86
        ],
        [
            -0.17,
            0.78
        ],
        [
            -0.36,
            0.74
        ],
        [
            -0.29,
            0.66
        ],
        [
            -0.46,
            0.6
        ],
        [
            -0.4,
            0.52
        ],
        [
            -0.56,
            0.42
        ],
        [
            -0.52,
            0.16
        ],
        [
            -0.5,
            0
        ]
    ].map(([x, y])=>[
            x * ch,
            y * wl
        ]);
    const feather = [
        [
            -0.62,
            0.36,
            0.1
        ],
        [
            -0.52,
            0.56,
            0.1
        ],
        [
            -0.42,
            0.72,
            0.11
        ],
        [
            -0.26,
            0.86,
            0.12
        ]
    ];
    const paintWing = (P)=>{
        P.gradient(white, shade, Math.PI);
        P.felt(0.1);
        P.layer((gg)=>{
            gg.beginPath();
            gg.moveTo(-0.7 * ch, wl * 0.06);
            gg.lineTo(-0.12 * ch, wl * 0.1);
            gg.lineTo(-0.02 * ch, wl * 0.62);
            gg.lineTo(-0.7 * ch, wl * 0.5);
            gg.closePath();
            gg.fill();
        }, shade, {
            lip: 0.3,
            shadow: 0.4
        });
        P.layer((gg)=>{
            gg.beginPath();
            gg.moveTo(-0.7 * ch, wl * 0.7);
            gg.lineTo(-0.02 * ch, wl * 0.78);
            gg.lineTo(0.34 * ch, wl * 0.84);
            gg.lineTo(0.2 * ch, wl * 1.05);
            gg.lineTo(-0.7 * ch, wl * 1.05);
            gg.closePath();
            gg.fill();
        }, tip, {
            lip: 0.3,
            shadow: 0.4
        });
        P.draw((gg)=>{
            gg.strokeStyle = tone(shade, 0.72);
            gg.lineWidth = 0.028;
            for (const [x, y, l] of feather){
                gg.beginPath();
                gg.moveTo(x * ch, y * wl);
                gg.lineTo((x + 0.36) * ch, (y - l) * wl);
                gg.stroke();
            }
        });
    };
    const wings = [
        1,
        -1
    ].map((sd)=>{
        const hinge = new THREE.Group();
        hinge.position.set(L * 0.02, L * 0.06, 0);
        const c = cut(K + 'wing', wing, {
            ...base,
            back: 'mirror',
            paint: paintWing
        });
        c.rotation.x = Math.PI / 2 * sd;
        hinge.add(c);
        g.add(hinge);
        return {
            hinge,
            sd
        };
    });
    g.traverse((o)=>{
        if (o.isMesh) {
            o.castShadow = true;
            o.receiveShadow = false;
        }
    });
    return {
        group: g,
        wings
    };
}
export function createEgrets(H, { LF, PAL, C, st, layout, beats = [], obstacles = ()=>[], avoid = ()=>[], heads = ()=>[], seed = 91 }) {
    const F = LF.flock, Hh = C.heroHeight, r = rngOf(seed), span = +(pick(r, F.wing) * Hh).toFixed(2);
    const birds = Array.from({
        length: F.size[1]
    }, (_, i)=>{
        const b = egret(PAL, H.paper, span, 700 + i, F.legW);
        b.group.visible = false;
        b.group.userData.flier = true;
        H.scene.add(b.group);
        return {
            ...b,
            i,
            ph: r() * 6.28,
            off: [
                0,
                0,
                0
            ]
        };
    });
    const gyS = (x, z)=>{
        const s = H.walk._top(x, z);
        return s ? Math.max(0, s.y) : 0;
    }, shades = createShades(H, {
        n: birds.length,
        SH: F.shade,
        color: tone(mix(PAL.ink, PAL.waterDeep, F.shade.cool), F.shade.dark),
        groundY: gyS,
        root: H.scene,
        name: 'egret shade'
    });
    let fl = null, wait = pick(r, F.first), night = 0, scriptedLap = -1;
    const script = beats.find((b)=>b.id === F.script.at);
    const stats = {
        flights: 0,
        up: 0
    };
    const _v = new THREE.Vector3(), _lk = new THREE.Vector3();
    function plan(low, rk = 1) {
        const c = H.camera.position, T = H.target, fx = T.x - c.x, fz = T.z - c.z, fl0 = Math.hypot(fx, fz) || 1, ux = fx / fl0, uz = fz / fl0, rx = -uz, rz = ux, sd = r() < 0.5 ? 1 : -1;
        const y0 = (low ? F.script.height : pick(r, F.height)) * Hh, tanP = Math.max(0.3, (c.y - T.y) / fl0);
        const D = F.reach * rk, ahead = pick(r, F.ahead) + y0 * tanP * F.depthK, A = [
            T.x - rx * D * sd + ux * ahead,
            T.z - rz * D * sd + uz * ahead
        ], bj = pick(r, F.bJit), B = [
            T.x + rx * D * sd + ux * (ahead + bj),
            T.z + rz * D * sd + uz * (ahead + bj)
        ];
        const bend = pick(r, F.bend) * (F.bendAway || r() < 0.5 ? 1 : -1), M = [
            (A[0] + B[0]) / 2 + ux * bend,
            (A[1] + B[1]) / 2 + uz * bend
        ];
        return {
            A,
            M,
            B,
            y0
        };
    }
    const bzp = (P, t)=>[
            (1 - t) * (1 - t) * P.A[0] + 2 * (1 - t) * t * P.M[0] + t * t * P.B[0],
            (1 - t) * (1 - t) * P.A[1] + 2 * (1 - t) * t * P.M[1] + t * t * P.B[1]
        ];
    const NS = 32;
    const lift = (P, obs)=>{
        const need = [];
        for(let i = 0; i <= NS; i++){
            const [x, z] = bzp(P, i / NS);
            let y = P.y0;
            for (const [ox, oz, or, top] of obs)if (Math.hypot(x - ox, z - oz) < or + Hh * F.clearR) y = Math.max(y, top + Hh * F.clearH);
            need.push(y);
        }
        if (Math.max(...need) > F.maxY * Hh) return null;
        const sm = need.map((_, i)=>Math.max(...need.slice(Math.max(0, i - 4), i + 5)));
        return sm.map((_, i)=>{
            const w = sm.slice(Math.max(0, i - 3), i + 4);
            return w.reduce((a, b)=>a + b, 0) / w.length;
        });
    };
    const DG = F.clear.dodge, _hd = new THREE.Vector3(), _bd = new THREE.Vector3();
    function dodge(b, dt, hs) {
        const p = b.group.position, cam = H.camera, v = _bd.copy(p).project(cam);
        let want = 0;
        if (v.z < 1 && Math.abs(v.x) < 1.2 && Math.abs(v.y) < 1.2) for (const [x, z, y] of hs){
            const h = _hd.set(x, y, z).project(cam);
            if (h.z >= 1) continue;
            const dx = Math.abs(v.x - h.x), dy = v.y - h.y;
            if (dx < DG.look && dy < DG.gap && dy > -DG.under) {
                const k = Math.min(1, (DG.look - dx) / (DG.look - DG.near));
                want = Math.max(want, (DG.gap - dy) * k * k * (3 - 2 * k));
            }
        }
        if (want > 0) {
            const d = cam.position.distanceTo(p), fw = cam.getWorldDirection(_bd);
            want = Math.min(DG.max, want * d * Math.tan(cam.fov * Math.PI / 360) / Math.max(0.3, Math.hypot(fw.x, fw.z)));
        }
        b.dg = (b.dg || 0) + (want - (b.dg || 0)) * Math.min(1, dt * DG.rate);
        p.y += b.dg;
    }
    const herV = [
        0,
        0
    ], herAt = [
        null,
        0
    ], crossT = (F.cross[0] + F.cross[1]) / 2;
    const enter = (Q, q)=>{
        for(let i = 0; i <= NS; i++){
            const [x, z] = bzp(Q, i / NS);
            _v.set(x, q[i], z).project(H.camera);
            if (Math.abs(_v.x) <= F.edge && Math.abs(_v.y) <= F.edge && _v.z < 1) return i;
        }
        return 0;
    };
    function launch(low = false) {
        const her = avoid()[0], hq = her && new THREE.Vector3(her[0], her[2], her[1]).project(H.camera), HC = F.clear.her, onHer = (Q, q, i)=>{
            if (!hq || hq.z > 1) return 0;
            const [x, z] = bzp(Q, i / NS), sec = Math.max(0, i - (Q.in0 ??= enter(Q, q))) / NS * crossT;
            _v.set(x - herV[0] * sec, q[i], z - herV[1] * sec).project(H.camera);
            return Math.abs(_v.x - hq.x) < HC[0] && Math.abs(_v.y - hq.y) < HC[1] ? HC[2] : 0;
        };
        const hV = new THREE.Vector3(), tops = avoid().slice(1).filter((q)=>q[4]), HD = F.clear.head, onTop = (Q, q, i)=>{
            if (!tops.length) return 0;
            const [x, z] = bzp(Q, i / NS), sec = Math.max(0, i - (Q.in0 ??= enter(Q, q))) / NS * crossT;
            _v.set(x - herV[0] * sec, q[i], z - herV[1] * sec).project(H.camera);
            if (Math.abs(_v.x) > 1.05 || Math.abs(_v.y) > 1.05) return 0;
            for (const [hx, hz, hy, , v] of tops){
                hV.set(hx + (v[0] - herV[0]) * sec, hy, hz + (v[1] - herV[1]) * sec).project(H.camera);
                if (hV.z < 1 && Math.abs(_v.x - hV.x) < HD[0] && Math.abs(_v.y - hV.y) < HD[1]) return HD[2];
            }
            return 0;
        };
        const AV = avoid().map(([x, z, h, w = 1])=>{
            const q = new THREE.Vector3(x, h, z).project(H.camera);
            return q.z < 1 ? [
                q.x,
                q.y,
                w
            ] : null;
        }).filter(Boolean), nearBy = (x, y, w0 = 0)=>AV.some((q)=>q[2] >= w0 && Math.abs(q[0] - x) < F.clear.ndc[0] * q[2] && Math.abs(q[1] - y) < F.clear.ndc[1] * q[2]);
        const obs = obstacles();
        let P = null, ys = null;
        const _w = new THREE.Vector3(), gyP = (x, z)=>{
            const s = H.walk._top(x, z);
            return s ? Math.max(0, s.y) : 0;
        };
        const inView = (Q, q, i, w0 = 0)=>{
            const [x, z] = bzp(Q, i / NS);
            _v.set(x, q[i], z).project(H.camera);
            if (!(Math.abs(_v.x) <= 1 && Math.abs(_v.y) <= 1 && _v.z < 1)) return 0;
            const by = nearBy(_v.x, _v.y, w0) ? F.clear.k : 0;
            const c = H.post.cocPx(_w.set(x, Math.max(gyP(x, z) + Q.y0, q[i]), z));
            return (c <= F.blurPx ? 1 : -F.blurK) - by;
        };
        let best = -Infinity;
        for(let k = 0; k < F.tries; k++){
            const Q = plan(low, k < F.tries / 2 ? 1 : F.reachShort), q = lift(Q, obs);
            if (!q) continue;
            let c = 0;
            for(let i = 0; i <= NS; i++)c += inView(Q, q, i) - onHer(Q, q, i) - onTop(Q, q, i);
            const m = c / (NS + 1) - F.liftK * (q.reduce((a, b)=>a + b, 0) / q.length - Q.y0) / Hh;
            if (m > best) {
                best = m;
                P = Q;
                ys = q;
            }
        }
        if (ys) {
            let c = 0;
            for(let i = 0; i <= NS; i++)c += inView(P, ys, i, 1);
            best = c / (NS + 1) - F.liftK * (ys.reduce((a, b)=>a + b, 0) / ys.length - P.y0) / Hh;
        }
        if (!ys || best < F.minSharp) {
            stats.miss = (stats.miss || 0) + 1;
            stats.missBest = ys ? +best.toFixed(2) : null;
            return false;
        }
        const { A, M, B, y0 } = P;
        const n = Math.round(pick(r, F.size)), y = y0;
        const form = F.forms[Math.floor(r() * F.forms.length)], gk = pick(r, F.gapK);
        birds.forEach((b, i)=>{
            b.group.visible = i < n;
            const j = Math.ceil(i / 2), sd = i % 2 ? 1 : -1;
            b.off = form === 'line' ? [
                (r() - 0.5) * span * 0.3,
                (r() - 0.5) * 0.4,
                -i * span * 1.2 * gk
            ] : form === 'loose' ? [
                (r() - 0.5) * span * 3 * gk,
                (r() - 0.5) * F.yJit,
                -(i * span * 0.9 + r() * span) * gk
            ] : form === 'cluster' ? [
                (r() - 0.5) * span * F.cluster.w * gk,
                (r() - 0.5) * F.yJit,
                -r() * n * span * F.cluster.d * gk
            ] : [
                -sd * j * span * 0.9 * gk,
                (r() - 0.5) * F.yJit,
                -j * span * 1.1 * gk
            ];
            b.group.scale.setScalar(pick(r, F.scaleK));
            b.ph = r() * 6.28;
            b.dg = 0;
            b.per = 1 + (i - 1) * F.perJit;
            b.cyc = (i + r() * 0.5) * (F.flapFor + F.glideFor) / n;
            b.gl = F.glide + (i % 3 - 1) * F.glideStep + (r() - 0.5) * F.glideJit;
        });
        for(let it = 0; it < 8; it++)for(let i = 0; i < n; i++)for(let j = i + 1; j < n; j++){
            const p = birds[i].off, q = birds[j].off, dx = q[0] - p[0], dz = q[2] - p[2], d = Math.hypot(dx, dz), w = span * F.apart - d;
            if (w <= 0) continue;
            const ax = d > 0.01 ? dx / d : 1, az = d > 0.01 ? dz / d : 0;
            p[0] -= ax * w / 2;
            p[2] -= az * w / 2;
            q[0] += ax * w / 2;
            q[2] += az * w / 2;
        }
        {
            const o = birds.slice(0, n).map((b)=>b.off).sort((p, q)=>q[2] - p[2]);
            for(let i = 1; i < o.length; i++)o[i][2] = Math.min(o[i][2], o[i - 1][2] - span * F.track * (1 + 0.35 * r()));
        }
        stats.sharp = +(best + F.liftK * 0).toFixed(2);
        stats.form = form;
        let i0 = 0;
        for(; i0 < NS; i0++){
            const [x, z] = bzp(P, (i0 + 1) / NS);
            _v.set(x, ys[i0 + 1], z).project(H.camera);
            if (Math.abs(_v.x) <= F.edge && Math.abs(_v.y) <= F.edge && _v.z < 1) break;
        }
        const dur = pick(r, F.cross);
        fl = {
            A,
            M,
            B,
            t: i0 / NS * dur,
            dur,
            y,
            n,
            ys,
            lk: 0
        };
        stats.flights++;
        return true;
    }
    function update(dt) {
        if (dt > 0) {
            const p = H.hero.group.position;
            if (herAt[0] != null && Math.hypot(p.x - herAt[0], p.z - herAt[1]) < 5) {
                const m = Math.min(1, dt * 2);
                herV[0] += ((p.x - herAt[0]) / dt - herV[0]) * m;
                herV[1] += ((p.z - herAt[1]) / dt - herV[1]) * m;
            }
            herAt[0] = p.x;
            herAt[1] = p.z;
        }
        const k = Math.max(0, 1 - night / F.nightOff);
        if (script && st.lap !== scriptedLap) {
            const d = ((st.s - (script.s - F.script.lead)) % layout.length + layout.length) % layout.length;
            if (d < 4 && !fl && k > 0) {
                scriptedLap = st.lap;
                launch(true);
            }
        }
        if (!fl) {
            shades.hide();
            for (const b of birds)b.group.visible = false;
            stats.up = 0;
            wait -= dt;
            if (wait <= 0) {
                wait = pick(r, F.every);
                if (r() < k && launch() === false) wait = F.retry;
            }
            if (!fl) return;
        }
        fl.t += dt;
        const u = fl.t / fl.dur;
        if (u >= 1) {
            fl = null;
            shades.hide();
            return;
        }
        const bz = (a, m, b, t)=>(1 - t) * (1 - t) * a + 2 * (1 - t) * t * m + t * t * b;
        const x = bz(fl.A[0], fl.M[0], fl.B[0], u), z = bz(fl.A[1], fl.M[1], fl.B[1], u), u2 = Math.min(1, u + 0.01), x2 = bz(fl.A[0], fl.M[0], fl.B[0], u2), z2 = bz(fl.A[1], fl.M[1], fl.B[1], u2);
        const hx = x2 - x, hz = z2 - z, hl = Math.hypot(hx, hz) || 1, dx = hx / hl, dz = hz / hl, yaw = Math.atan2(-dz, dx);
        const gy = (px, pz)=>{
            const s = H.walk._top(px, pz);
            return s ? Math.max(0, s.y) : 0;
        };
        const cam = H.camera, fw = cam.getWorldDirection(_v), fh = Math.hypot(fw.x, fw.z) || 1, cp = fh;
        const fzF = -_lk.copy(H.post.focus).applyMatrix4(cam.matrixWorldInverse).z, zc = -_lk.set(x, gy(x, z) + fl.y, z).applyMatrix4(cam.matrixWorldInverse).z;
        const want = Math.max(-F.lock.max, Math.min(F.lock.max, (fzF - zc) / Math.max(0.2, cp)));
        fl.lk += (want - fl.lk) * Math.min(1, dt * F.lock.rate);
        const lx = fw.x / fh * fl.lk, lz = fw.z / fh * fl.lk;
        stats.lk = +fl.lk.toFixed(1);
        stats.lkWant = +want.toFixed(1);
        stats.up = 0;
        const hs = heads();
        birds.forEach((b, i)=>{
            b.group.visible = i < fl.n;
            if (i >= fl.n) {
                shades.update(i, b, 0, 0);
                return;
            }
            stats.up++;
            const [ox, oy, oz] = b.off, px = x + lx + dx * oz + -dz * ox, pz = z + lz + dz * oz + dx * ox;
            const yi = u * NS, i0 = Math.min(NS - 1, Math.floor(yi)), ya = fl.ys[i0] + (fl.ys[i0 + 1] - fl.ys[i0]) * (yi - i0);
            b.group.position.set(px, Math.max(gy(px, pz) + fl.y, ya) + oy + Math.sin(fl.t * 1.1 + b.ph) * 0.15, pz);
            b.group.rotation.set(0, yaw, 0);
            dodge(b, dt, hs);
            {
                const p = b.group.position;
                shades.update(i, {
                    x: p.x,
                    y: p.y,
                    z: p.z,
                    yaw
                }, span, k);
            }
            b.cyc += dt;
            const per = (F.flapFor + F.glideFor) * (b.per ?? 1), inFlap = b.cyc % per < F.flapFor * (b.per ?? 1);
            const beat = (lag)=>{
                const u = ((F.flap * b.cyc + (b.ph - lag) / 6.283) % 1 + 1) % 1, D = F.down;
                return F.amp[0] + F.amp[1] * (u < D ? Math.cos(Math.PI * u / D) : -Math.cos(Math.PI * (u - D) / (1 - D)));
            };
            const gl = b.gl ?? F.glide, near = Math.sign(b.wings[0].sd * ((cam.position.x - px) * dz * -1 + (cam.position.z - pz) * dx)) || 1;
            b.fk = (b.fk ?? 1) + ((inFlap ? 1 : 0) - (b.fk ?? 1)) * Math.min(1, dt * 9);
            b.wings.forEach((w, j)=>{
                const far = (j === 0 ? 1 : -1) * near < 0;
                w.hinge.rotation.x = -w.sd * lerp(gl + (far ? F.lag * 0.6 : 0), beat(far ? F.lag : 0), b.fk);
            });
        });
    }
    return {
        hurry: ()=>{
            wait = Math.min(wait, 0);
        },
        update,
        setNight: (v)=>{
            night = v;
        },
        reset: ()=>{
            fl = null;
            shades.hide();
            wait = pick(r, F.first);
            scriptedLap = -1;
            for (const b of birds)b.group.visible = false;
        },
        stats,
        birds,
        shades,
        launch
    };
}
