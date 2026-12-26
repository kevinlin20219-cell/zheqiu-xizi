import * as THREE from 'three';
import { mix, tone } from '../pieces/build3c.js';
import { cut } from '../pieces/build3e.js';
import { sparrowSolid } from '../pieces/bird.js';
import { createShades } from './lake-shade.js';
export function createSparrows(H, { SP, PAL, C, posAt, dS, wrap, st, clear, groundY, props = ()=>[], signs = ()=>[], people = ()=>[], boxes = ()=>[], wet = ()=>false, seed = 91 }) {
    let a0 = seed >>> 0;
    const r = ()=>{
        a0 = a0 + 0x6d2b79f5 >>> 0;
        let t = Math.imul(a0 ^ a0 >>> 15, 1 | a0);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }, pick = (v)=>v[0] + (v[1] - v[0]) * r();
    const s = SP.size * C.heroHeight, base = {
        paper: H.paper,
        thickness: 0.03,
        pxPerUnit: 130,
        seed: 970,
        edgeWidth: 0.012,
        keyline: true,
        ink: tone(PAL.ink, 1.1),
        folds: [],
        back: 'mirror',
        contact: false
    };
    const BR = mix(mix(PAL.ochre, PAL.stone, SP.tone.grey), PAL.ink, SP.tone.ink), DK = mix(PAL.ink, PAL.ochre, 0.18), BL = mix(PAL.cream, PAL.ochre, SP.tone.belly), sc = (p)=>p.map(([x, y])=>[
                x * s,
                y * s
            ]);
    const poly = (g, p)=>{
        g.beginPath();
        sc(p).forEach(([x, y], i)=>g[i ? 'lineTo' : 'moveTo'](x, y));
        g.closePath();
        g.fill();
    };
    const LEGS = [
        [
            -0.05,
            0
        ],
        [
            0.21,
            0
        ],
        [
            0.21,
            0.05
        ],
        [
            0.13,
            0.05
        ],
        [
            0.13,
            0.2
        ],
        [
            0.07,
            0.2
        ],
        [
            0.07,
            0.05
        ],
        [
            0.0,
            0.05
        ],
        [
            0.0,
            0.2
        ],
        [
            -0.06,
            0.2
        ],
        [
            -0.05,
            0.05
        ]
    ];
    const WING = [
        [
            0.2,
            0
        ],
        [
            0.24,
            0.3
        ],
        [
            0.14,
            0.62
        ],
        [
            -0.02,
            0.86
        ],
        [
            -0.14,
            0.9
        ],
        [
            -0.25,
            0.78
        ],
        [
            -0.31,
            0.5
        ],
        [
            -0.32,
            0.2
        ],
        [
            -0.28,
            0
        ]
    ];
    const FOLD = [
        [
            0.2,
            0.06
        ],
        [
            0.1,
            0.15
        ],
        [
            -0.16,
            0.12
        ],
        [
            -0.62,
            -0.08
        ],
        [
            -0.3,
            -0.13
        ],
        [
            0.02,
            -0.14
        ],
        [
            0.16,
            -0.06
        ]
    ];
    const bars = (P, pts)=>{
        P.gradient(tone(BR, 0.8), tone(BR, 1.0), 0);
        P.felt(0.15);
        P.layer((g)=>{
            for (const p of pts)poly(g, p);
        }, DK, {
            lip: 0.15,
            shadow: 0.2
        });
    };
    const paintWing = (P)=>{
        P.gradient(tone(BR, 0.86), tone(BR, 1.08), 0);
        P.felt(0.15);
        P.layer((g)=>poly(g, [
                [
                    0.3,
                    0.6
                ],
                [
                    0.02,
                    0.88
                ],
                [
                    -0.16,
                    0.92
                ],
                [
                    -0.34,
                    0.72
                ],
                [
                    -0.38,
                    0.52
                ],
                [
                    -0.1,
                    0.58
                ]
            ]), DK, {
            lip: 0.2,
            shadow: 0.25
        });
    };
    const paintFold = (P)=>{
        bars(P, [
            [
                [
                    -0.1,
                    0.06
                ],
                [
                    -0.62,
                    -0.08
                ],
                [
                    -0.34,
                    -0.1
                ],
                [
                    -0.02,
                    0
                ]
            ],
            [
                [
                    0.02,
                    -0.05
                ],
                [
                    -0.3,
                    -0.13
                ],
                [
                    0,
                    -0.13
                ]
            ]
        ]);
        P.layer((g)=>poly(g, [
                [
                    0.12,
                    0.1
                ],
                [
                    0.05,
                    0.13
                ],
                [
                    -0.06,
                    -0.06
                ],
                [
                    0.0,
                    -0.08
                ]
            ]), BL, {
            lip: 0.1,
            shadow: 0.15
        });
    };
    const birds = [];
    const root = new THREE.Group();
    root.name = 'lakeSparrows';
    H.scene.add(root);
    for(let i = 0; i < SP.count; i++){
        const g = new THREE.Group(), solid = sparrowSolid(H.paper, s, {
            back: BR,
            belly: BL,
            cap: mix(BR, PAL.lacquer, SP.tone.cap),
            dark: DK,
            ink: base.ink
        }), body = solid.body, neck = new THREE.Group(), fold = new THREE.Group(), wings = [], legs = cut('spLegs', sc(LEGS), {
            ...base,
            paint: (P)=>P.fill(mix(PAL.persimmon, PAL.ink, 0.45))
        });
        neck.position.set(0.22 * s, 0.72 * s, 0);
        neck.add(solid.head);
        body.add(neck);
        body.add(legs);
        g.add(body);
        for (const sd of [
            1,
            -1
        ]){
            const f = cut('spFold', sc(FOLD), {
                ...base,
                paint: paintFold
            });
            f.position.set(-0.04 * s, 0.56 * s, sd * 0.235 * s);
            f.rotation.x = -sd * 0.3;
            fold.add(f);
            const hg = new THREE.Group(), w = cut('spWing', sc(WING), {
                ...base,
                paint: paintWing
            });
            hg.position.set(0, 0.7 * s, 0);
            w.rotation.x = sd * Math.PI / 2;
            hg.add(w);
            body.add(hg);
            wings.push([
                hg,
                sd
            ]);
        }
        body.add(fold);
        g.visible = false;
        g.traverse((o)=>{
            if (o.isMesh) {
                o.castShadow = true;
                o.receiveShadow = false;
            }
        });
        g.userData.flier = true;
        root.add(g);
        birds.push({
            g,
            body,
            legs,
            neck,
            fold,
            wings,
            state: 'off',
            x: 0,
            z: 0,
            y: 0,
            yaw: 0,
            t: 0,
            act: 0,
            k: pick([
                0.88,
                1.1
            ]),
            ph: r() * 6.28,
            fq: 1 + (birds.length % 2 ? 1 : -1) * pick(SP.flapVar),
            busy: false
        });
    }
    const shades = createShades(H, {
        n: birds.length,
        SH: SP.shade,
        color: tone(mix(PAL.ink, PAL.waterDeep, SP.shade.cool), SP.shade.dark),
        groundY,
        root,
        name: 'sparrow shade'
    }), shade = ()=>birds.forEach((b, k)=>shades.update(k, b, s, b.g.visible ? 1 - night : 0));
    const _v = new THREE.Vector3(), _c = new THREE.Vector3(), stats = {
        sites: 0,
        flush: 0,
        up: 0
    };
    let rush = false, miss = 0, gone = 0, wait = SP.first, site = null, night = 0;
    const screen = (x, y, z)=>{
        _v.set(x, y, z).project(H.camera);
        return _v;
    }, off = (b)=>{
        const q = screen(b.x, b.y, b.z);
        return q.z > 1 || Math.abs(q.x) > 1.15 || Math.abs(q.y) > 1.15;
    };
    const zone = [], zp = Array.from({
        length: 40
    }, ()=>[
            0,
            0,
            0,
            0,
            0,
            0
        ]);
    function zones(wide = 1) {
        zone.length = 0;
        const e = H.camera.matrixWorld.elements;
        const add = (x, z, hw, h, px, py, vx = 0, vz = 0)=>{
            if (zone.length >= zp.length) return;
            let q = screen(x, 0, z);
            if (q.z > 1) return;
            const x0 = q.x, y0 = q.y;
            q = screen(x, h, z);
            const x1 = q.x, y1 = q.y;
            q = screen(x + e[0] * hw, 0, z + e[2] * hw);
            const w = Math.abs(q.x - x0), t = zp[zone.length];
            t[0] = Math.min(x0, x1) - w - px;
            t[1] = Math.max(x0, x1) + w + px;
            t[2] = Math.min(y0, y1) - py;
            t[3] = Math.max(y0, y1) + py;
            t[4] = vx;
            t[5] = vz;
            zone.push(t);
        };
        const hp = H.hero.group.position, [gx, gy] = SP.clearNdc;
        add(hp.x, hp.z, 0.7, C.heroHeight, gx, gy);
        for (const w of people())if (w.state !== 'off') {
            const on = !(w.pausing || w.hold), q = on ? posAt(wrap(w.s + w.dir * w.sp), w.lat) : null;
            add(w.x, w.z, w.P && w.P.kid ? SP.pairHalf : 0.6, C.heroHeight, gx * 0.6 * wide, gy * 0.5 * wide, q ? q[0] - w.x : 0, q ? q[1] - w.z : 0);
        }
        for (const q of boxes())add(q.x, q.z, q.hw, q.h, SP.boxPad[0], SP.boxPad[1]);
    }
    const overWater = (x, y, z)=>{
        const c = H.camera.position, t = c.y / Math.max(0.5, c.y - y), q = screen(x, y, z);
        return Math.abs(q.x) < 1.05 && Math.abs(q.y) < 1.05 && wet(c.x + (x - c.x) * t, c.z + (z - c.z) * t);
    };
    const hv = [
        0,
        0
    ];
    let hx0 = null, hz0 = 0;
    const inZone = (q, t)=>q.x > t[0] && q.x < t[1] && q.y > t[2] && q.y < t[3];
    const clash = (x, y, z, sec = 0)=>{
        if (sec && zone.length && inZone(screen(x - hv[0] * sec, y, z - hv[1] * sec), zone[0])) return true;
        const q = screen(x, y, z), qx = q.x, qy = q.y;
        return zone.some((t, i)=>{
            if (!i && sec) return false;
            if (sec && (t[4] || t[5])) return inZone(screen(x - t[4] * sec, y, z - t[5] * sec), t);
            return qx > t[0] && qx < t[1] && qy > t[2] && qy < t[3];
        });
    };
    const why = {
        band: 0,
        blur: 0,
        clear: 0,
        props: 0,
        hid: 0,
        clash: 0,
        fly: 0
    };
    stats.why = why;
    function hidden(x, z, near, mx, mz) {
        const c = H.camera.position, dx = c.x + mx - x, dz = c.z + mz - z, D = Math.hypot(dx, dz) || 1, ux = dx / D, uz = dz / D, up = c.y / D;
        return near.some((o)=>{
            const a = (o.x - x) * ux + (o.z - z) * uz, tall = o.tall < 50 ? o.tall : 4;
            if (a < 0 || a * up > tall) return false;
            return Math.abs((o.x - x) * uz - (o.z - z) * ux) < SP.room * 0.6 + Math.max(0.7, tall * SP.hide);
        });
    }
    function busyBehind(x, z, near, mx, mz) {
        const c = H.camera.position, dx = x - c.x - mx, dz = z - c.z - mz, D = Math.hypot(dx, dz) || 1, ux = dx / D, uz = dz / D;
        if (c.y / D > SP.behind[0]) return false;
        return near.some((o)=>{
            const a = (o.x - x) * ux + (o.z - z) * uz;
            return a > 0 && a < SP.behind[1] && Math.abs((o.x - x) * uz - (o.z - z) * ux) < SP.room * 0.6 + 1;
        });
    }
    const refuse = (x, z, room, near, mx, mz)=>H.post.cocPx(_c.set(x - mx, 0.4, z - mz)) > SP.blur ? 'blur' : !clear(x, z, room) ? 'clear' : near.some((o)=>Math.hypot(o.x - x, o.z - z) < room + SP.props) ? 'props' : hidden(x, z, near, mx, mz) || busyBehind(x, z, near, mx, mz) ? 'hid' : clash(x, 0.6, z) ? 'clash' : '';
    const spotNear = ()=>SP.spots.find((q)=>{
            const d = dS(q.at, st.s);
            return d > 0 && d < q.lead;
        }), spotSoon = ()=>SP.spots.some((q)=>{
            const d = dS(q.at, st.s);
            return d >= q.lead && d < q.lead + q.keep;
        });
    const due = ()=>!(site && site.spot) && !!spotNear();
    function findSite() {
        const near = props(), ppl = people(), hp = H.hero.group.position;
        let best = null;
        zones();
        const room = rush ? SP.roomMin : SP.room, T = SP.fly + SP.dwell[0], mx = hv[0] * T, mz = hv[1] * T;
        {
            const sp = spotNear();
            if (sp) {
                const [x, z] = posAt(wrap(sp.at), sp.lat);
                if (clear(x, z, SP.roomMin) && !hidden(x, z, near, mx, mz) && !ppl.some((w)=>w.state !== 'off' && Math.hypot(w.x - x, w.z - z) < SP.peopleGap)) return {
                    x,
                    z,
                    c: 0,
                    room: SP.roomMin,
                    spot: true
                };
                return null;
            }
            if (spotSoon()) return null;
        }
        for(let k = 0; k < SP.tries; k++){
            const d = pick(rush ? SP.wide : SP.ahead), sd = r() < 0.5 ? 1 : -1, [x, z] = posAt(wrap(st.s + d), sd * pick(rush ? SP.wideSide : SP.side));
            if (Math.hypot(x - mx - hp.x, z - mz - hp.z) < SP.scare + room + 1) continue;
            const q = screen(x - mx, 0.3, z - mz), qx = q.x, qy = q.y, band = rush ? SP.wideBand : SP.band;
            if (q.z > 1 || Math.abs(qx) > 0.8 || qy > band[1] || qy < band[0]) {
                why.band++;
                continue;
            }
            const w = refuse(x, z, room, near, mx, mz);
            if (w) {
                why[w]++;
                continue;
            }
            if (ppl.some((w)=>w.state !== 'off' && Math.hypot(w.x - x, w.z - z) < SP.peopleGap * 2)) continue;
            const [ox, oz] = posAt(wrap(st.s + d), 0), ol = Math.hypot(x - ox, z - oz) || 1, front = near.some((o)=>{
                const u = ((o.x - x) * (x - ox) + (o.z - z) * (z - oz)) / ol;
                return u < room && u > -ol && Math.abs((o.x - x) * (z - oz) - (o.z - z) * (x - ox)) / ol < room + (o.r || 1);
            }), crowd = near.some((o)=>{
                const u = ((o.x - x) * (x - ox) + (o.z - z) * (z - oz)) / ol;
                return u > 0 && u < SP.behind[1] && Math.abs((o.x - x) * (z - oz) - (o.z - z) * (x - ox)) / ol < room + 1;
            });
            if (front) {
                why.front = (why.front || 0) + 1;
                continue;
            }
            const c = Math.abs(qx) + Math.abs(qy - 0.1) + (crowd ? SP.crowd : 0);
            if (!best || c < best.c) best = {
                x,
                z,
                c,
                room
            };
        }
        return best;
    }
    function launch() {
        const q = findSite();
        if (!q) return false;
        const e = H.camera.matrixWorld.elements, sg = signs(), n0 = Math.hypot(e[0], e[2]) || 1, hits = ([sd, f])=>sg.some(([kx, kz, kr])=>{
                const u = Math.max(0, Math.min(1, ((kx - q.x) * e[0] * sd + (kz - q.z) * e[2] * sd) / n0 / SP.from / f));
                return Math.hypot(q.x + e[0] / n0 * sd * u * SP.from * f - kx, q.z + e[2] / n0 * sd * u * SP.from * f - kz) < kr + SP.signGap;
            });
        const n = Math.round(pick(SP.flock)), spots = Array.from({
            length: n
        }, (_, i)=>{
            const a = i / n * 6.28 + 0.5 * r(), R = q.room * (0.72 + 0.2 * r());
            return [
                q.x + Math.cos(a) * R,
                q.z + Math.sin(a) * R,
                SP.fly * (0.9 + 0.2 * r())
            ];
        });
        const over = ([sd, f])=>spots.some(([sx, sz, du], i)=>{
                for(let k = 0; k <= 12; k++){
                    const w = (1 - k / 12) ** 2, sec = k / 12 * du + i * SP.gap;
                    const px = sx + (e[0] * SP.from * f * sd - e[8] * 4) * w, py = SP.height * w ** 0.7 + 0.5, pz = sz + (e[2] * SP.from * f * sd - e[10] * 4) * w;
                    if (q.spot ? zone.length && inZone(screen(px - hv[0] * sec, py, pz - hv[1] * sec), zone[0]) : clash(px, py, pz, sec) || overWater(px, py, pz)) return true;
                }
                return false;
            });
        const sds = SP.steep.flatMap((f)=>r() < 0.5 ? [
                [
                    1,
                    f
                ],
                [
                    -1,
                    f
                ]
            ] : [
                [
                    -1,
                    f
                ],
                [
                    1,
                    f
                ]
            ]).filter((v)=>!hits(v) && !over(v));
        if (!sds.length) {
            why.fly++;
            return false;
        }
        site = q;
        stats.sites++;
        const [sd, f] = sds[0];
        birds.forEach((b, i)=>{
            if (i >= n) return;
            [b.tx, b.tz, b.dur] = spots[i];
            b.lift = 0;
            b.x0 = b.tx + e[0] * SP.from * f * sd + e[8] * -4;
            b.z0 = b.tz + e[2] * SP.from * f * sd + e[10] * -4;
            b.y0 = SP.height;
            b.state = 'in';
            b.t = -i * SP.gap;
        });
        return true;
    }
    function heading(hx, hz) {
        zones(SP.flushWide);
        const e = H.camera.matrixWorld.elements, m = Math.hypot(e[0], e[2]) || 1, rx = e[0] / m, rz = e[2] / m, away = Math.sign((site.x - hx) * rx + (site.z - hz) * rz) || 1;
        let best = null;
        for(let k = 0; k < SP.angles; k++)for (const sd of [
            away,
            -away
        ]){
            const deep = -SP.outDeep * k / Math.max(1, SP.angles - 1) * 1.6, d = Math.max(-0.95, deep), w = Math.sqrt(1 - d * d) * sd, ux = rx * w - rz * d, uz = rz * w + rx * d;
            let bad = sd === away ? 0 : 0.6;
            {
                const hl = Math.hypot(site.x - hx, site.z - hz) || 1;
                bad += 1.5 * (1 - (ux * (site.x - hx) + uz * (site.z - hz)) / hl);
            }
            for(let q = 1; q <= 9; q++){
                const t = q * 0.16;
                if (clash(site.x + ux * SP.speed * t, 0.6 + Math.min(SP.top, SP.climb * t), site.z + uz * SP.speed * t, t)) bad += 1;
                else if (overWater(site.x + ux * SP.speed * t, 0.6 + Math.min(SP.top, SP.climb * t), site.z + uz * SP.speed * t)) bad += 0.35;
            }
            if (!best || bad < best.bad) best = {
                bad,
                ux,
                uz
            };
        }
        return best;
    }
    const ramp = (t, r)=>t <= 0 ? 0 : t < r ? t * t / (2 * r) : t - r / 2, flown = (b, ux, uz, up, t)=>{
        const f = SP.speed * ramp(t, 0.2);
        return [
            b.x + ux * f,
            b.y + Math.min(SP.top, SP.climb * up * ramp(t, SP.lift)),
            b.z + uz * f
        ];
    };
    function steerClear(b, j0) {
        let best = j0, bad0 = 1e9;
        const hp = H.hero.group.position, hl = Math.hypot(hp.x - b.x, hp.z - b.z) || 1, wait = Math.max(0, -b.t);
        b.up = 1;
        for (const up of SP.steep)for (const o of SP.sidestep){
            const j = j0 + o, c = Math.cos(j), s = Math.sin(j), ux = site.dir.ux * c - site.dir.uz * s, uz = site.dir.ux * s + site.dir.uz * c;
            let bad = Math.abs(o) * 0.8 + (up - 1) * 0.6 + SP.toHer * Math.max(0, (ux * (hp.x - b.x) + uz * (hp.z - b.z)) / hl);
            for(let q = 0; q <= 12; q++){
                const t = q * 0.12, [x, y, z] = flown(b, ux, uz, up, t);
                if (clash(x, y + 0.3, z, t + wait)) bad += 1;
            }
            for(let q = 1; q <= 9; q++){
                const t = q * 0.08, p = screen(...flown(b, ux, uz, up, t)), px = p.x, py = p.y;
                for (const m of birds){
                    if (m === b || m.state === 'off') continue;
                    const out = m.state === 'out' && m.vx != null, g = screen(...out ? flown(m, m.vx / SP.speed, m.vz / SP.speed, m.up || 1, t + wait + Math.min(0, m.t)) : [
                        m.x,
                        m.y,
                        m.z
                    ]);
                    const near = Math.hypot((g.x - px) / SP.mateNdc[0], (g.y - py) / SP.mateNdc[1]);
                    if (near < 1) bad += SP.mateBad * (1 - near);
                }
            }
            if (bad < bad0) {
                bad0 = bad;
                best = j;
                b.up = up;
            }
        }
        return best;
    }
    function flush(b, hx, hz, now = false) {
        b.lift = 0;
        site.dir ??= heading(hx, hz);
        b.state = 'out';
        {
            const near = site.near ??= birds.filter((q)=>q.state !== 'off').sort((p, q)=>Math.hypot(p.x - hx, p.z - hz) - Math.hypot(q.x - hx, q.z - hz));
            b.t = now ? 0.01 : -near.indexOf(b) * pick(SP.stagger) - 0.02;
        }
        const side = (q)=>(q.x - site.x) * -site.dir.uz + (q.z - site.z) * site.dir.ux, mates = site.rank ??= birds.filter((q)=>q.state !== 'off').sort((p, q)=>side(p) - side(q)), j0 = (mates.indexOf(b) - (mates.length - 1) / 2) * SP.fan, j = steerClear(b, j0), c = Math.cos(j), q = Math.sin(j), { ux, uz } = site.dir;
        b.vx = (ux * c - uz * q) * SP.speed;
        b.vz = (ux * q + uz * c) * SP.speed;
        b.yawT = null;
    }
    function pose(b, dt, flying) {
        b.fold.visible = b.legs.visible = !flying;
        b.body.scale.set(flying ? SP.flyPose[3] : 1, flying ? SP.flyPose[4] : 1, 1);
        for (const [hg, sd] of b.wings){
            hg.visible = flying;
            if (flying) hg.rotation.x = -sd * (SP.beat[0] + SP.beat[1] * Math.sin(b.t * 6.28 * SP.flap * b.fq + b.ph));
        }
        b.g.position.set(b.x, b.y, b.z);
        b.g.rotation.order = 'YXZ';
        b.g.rotation.set(flying ? 0 : (b.sg || 1) * SP.lean * (b.lk ?? 1), b.yaw, 0);
        const cam = H.camera.position, hp = H.hero.group.position, near = Math.hypot(b.x - cam.x, b.y - cam.y, b.z - cam.z) < Math.hypot(hp.x - cam.x, hp.y - cam.y, hp.z - cam.z);
        b.g.scale.setScalar(Math.max(1e-3, b.k * (b.state === 'out' ? Math.max(0, Math.min(1, (SP.outMax - b.t) / SP.outFade)) : 1) * (near ? Math.min(1, Math.max(0, (SP.nearBlur[1] - H.post.cocPx(_c.set(b.x, b.y, b.z)) * 1080 / H.post.H) / (SP.nearBlur[1] - SP.nearBlur[0]))) : 1)));
    }
    const sideOf = (dx, dz)=>{
        const e = H.camera.matrixWorld.elements;
        return dx * e[0] + dz * e[2] < 0 ? 1 : -1;
    };
    const face = (b, dx, dz, k = 9)=>{
        const e = H.camera.matrixWorld.elements, rt = Math.atan2(-e[2], e[0]);
        let a = Math.atan2(-dz, dx) - rt;
        a = Math.atan2(Math.sin(a), Math.cos(a));
        const back = Math.abs(a) > Math.PI / 2;
        if (back) a -= Math.sign(a) * Math.PI;
        a = Math.max(-k, Math.min(k, a));
        b.yaw = rt + a + (back ? Math.PI : 0);
        b.sg = back ? 1 : -1;
        b.lk = 1;
    };
    const turnTo = (a, b)=>Math.atan2(Math.sin(b - a), Math.cos(b - a)), landing = (b)=>{
        const e = H.camera.matrixWorld.elements, i = birds.indexOf(b) % SP.faces.length, f = b.sg > 0 ? Math.PI - SP.faces[i] : SP.faces[i];
        return [
            Math.atan2(-e[2], e[0]) - f,
            Math.cos(f)
        ];
    };
    function dodge(b, dt, u) {
        let want = 0;
        if (u > 0 && u < 0.9) for (const w of people()){
            if (w.state === 'off') continue;
            const a = screen(w.x, 0, w.z), ax = a.x, ay = a.y, c = screen(w.x, C.heroHeight, w.z), cy = c.y, tall = Math.abs(cy - ay), q = screen(b.x, b.y, b.z);
            if (Math.abs(q.x - ax) < tall * SP.dodge[0] && q.y > ay - tall * 0.3 && q.y < cy + tall * SP.dodge[1]) want = Math.max(want, (cy + tall * SP.dodge[1] - q.y) / tall * C.heroHeight);
        }
        b.lift = (b.lift || 0) + Math.max(-SP.dodge[2] * dt, Math.min(SP.dodge[2] * dt, want - (b.lift || 0)));
        return b.lift;
    }
    function update(dt) {
        const hp = H.hero.group.position;
        stats.up = 0;
        if (hx0 != null && dt > 0) {
            const vx = (hp.x - hx0) / dt, vz = (hp.z - hz0) / dt, k = Math.min(1, dt * 4), on = Math.hypot(vx, vz) < 40;
            hv[0] += ((on ? vx : 0) - hv[0]) * k;
            hv[1] += ((on ? vz : 0) - hv[1]) * k;
        }
        hx0 = hp.x;
        hz0 = hp.z;
        gone = site && birds.every((b)=>b.state === 'off' || b.state !== 'in' && off(b)) ? gone + dt : 0;
        if (gone > (due() ? 0.1 : SP.drop)) for (const b of birds){
            b.state = 'off';
            b.g.visible = false;
        }
        if (birds.every((b)=>b.state === 'off')) {
            site = null;
            wait -= dt;
            if (due()) wait = Math.min(wait, SP.retry);
            if (wait <= 0 && night < SP.nightMax) {
                wait = SP.retry;
                rush ||= miss >= SP.missMax;
                if (launch()) {
                    wait = pick(SP.every);
                    miss = 0;
                } else miss++;
                rush = false;
            }
        }
        let veil = false;
        if (site && Math.hypot(site.x - hp.x, site.z - hp.z) < SP.veil[2]) {
            const p = screen(site.x, 0.4, site.z), px = p.x, py = p.y, q = screen(hp.x, hp.y + 1.4, hp.z), gx = px - q.x;
            veil = Math.abs(gx) < SP.veil[0] && Math.abs(py - q.y) < SP.veil[1];
        }
        const scare = site && (veil || Math.hypot(site.x - hp.x, site.z - hp.z) < SP.scare || people().some((w)=>w.state !== 'off' && Math.hypot(w.x - site.x, w.z - site.z) < SP.peopleGap) || night >= SP.nightMax);
        for (const b of birds){
            b.busy = false;
            if (b.state === 'off') continue;
            stats.up++;
            b.busy = true;
            if (b.state === 'in' && scare) {
                if (b.t <= 0) {
                    b.state = 'off';
                    b.g.visible = false;
                    continue;
                }
                flush(b, hp.x, hp.z, true);
            }
            if (b.state === 'in') {
                b.t += dt;
                b.g.visible = b.t > 0;
                const u = Math.min(1, Math.max(0, b.t / b.dur)), e = 1 - (1 - u) * (1 - u);
                b.x = b.x0 + (b.tx - b.x0) * e;
                b.z = b.z0 + (b.tz - b.z0) * e;
                b.y = groundY(b.tx, b.tz) + b.y0 * (1 - e) ** 1.4;
                b.y += dodge(b, dt, b.t > 0 ? u : 0) * Math.min(1, 5 * (1 - u));
                face(b, b.tx - b.x0, b.tz - b.z0);
                if (u > SP.faceAt[0]) {
                    const k = Math.min(1, (u - SP.faceAt[0]) / (SP.faceAt[1] - SP.faceAt[0]));
                    b.yaw += turnTo(b.yaw, landing(b)[0]) * k * k * (3 - 2 * k);
                }
                b.body.rotation.z = 0.25 * u;
                pose(b, dt, u < 1);
                if (u >= 1) {
                    b.state = 'ground';
                    b.act = SP.first1[0] + SP.first1[1] * birds.indexOf(b);
                    b.pecked = false;
                    b.kind = 'look';
                    b.at = 0;
                    b.held = 0;
                    {
                        const [w, c] = landing(b);
                        b.yaw = w;
                        b.sg = c < 0 ? 1 : -1;
                        b.lk = Math.abs(c);
                    }
                    b.turn = false;
                    b.body.rotation.z = 0;
                }
                continue;
            }
            if (b.state === 'ground') {
                if (scare) {
                    flush(b, hp.x, hp.z);
                } else {
                    b.at += dt;
                    b.t += dt;
                    b.held = (b.held || 0) + dt;
                    if (b.at >= b.act) {
                        b.at = 0;
                        const q = r();
                        b.kind = !b.pecked ? 'peck' : b.turn ? 'hop' : q < 0.42 ? 'hop' : q < 0.84 ? 'peck' : 'look';
                        b.act = b.kind === 'hop' ? SP.hop.dur : b.kind === 'peck' ? pick(SP.peck.dur) : pick(SP.look);
                        if (b.kind === 'peck') b.pecked = true;
                        if (b.kind === 'hop') {
                            let a = r() * 6.28;
                            for(let k = 0; k < 6; k++, a += 1.05){
                                const x = b.x + Math.cos(a) * SP.hop.len, z = b.z + Math.sin(a) * SP.hop.len;
                                if (Math.hypot(x - site.x, z - site.z) < site.room && !birds.some((o)=>o !== b && o.state === 'ground' && Math.hypot(o.x - x, o.z - z) < s * SP.apart) && (b.turn ? sideOf(x - b.x, z - b.z) !== b.sg : b.held > SP.hold || sideOf(x - b.x, z - b.z) === b.sg)) {
                                    b.turn = false;
                                    if (sideOf(x - b.x, z - b.z) !== b.sg) b.held = 0;
                                    b.hx = b.x;
                                    b.hz = b.z;
                                    b.gx = x;
                                    b.gz = z;
                                    b.w0 = b.yaw;
                                    face(b, x - b.x, z - b.z, SP.side3);
                                    b.w1 = b.yaw;
                                    b.yaw = b.w0;
                                    break;
                                }
                                if (k === 5) {
                                    b.kind = 'look';
                                    b.turn = false;
                                }
                            }
                        }
                    }
                    let nod = 0, y = 0, tilt = 0;
                    const u = Math.min(1, b.at / b.act);
                    if (b.kind === 'hop') {
                        b.x = b.hx + (b.gx - b.hx) * u;
                        b.z = b.hz + (b.gz - b.hz) * u;
                        b.yaw = b.w0 + turnTo(b.w0, b.w1) * u;
                        y = Math.sin(Math.PI * u) * SP.hop.up;
                        tilt = 0.18 * Math.cos(Math.PI * u);
                    } else if (b.kind === 'peck') {
                        const w = 0.5 - 0.5 * Math.cos(6.28 * Math.min(1, u) * Math.max(1, Math.round(b.act / 0.42)));
                        nod = -SP.peck.nod * w;
                        tilt = -SP.peck.tilt * w;
                    } else nod = 0.18 * Math.sin(b.at * 5);
                    b.neck.rotation.z = nod;
                    b.body.rotation.z = tilt;
                    b.y = groundY(b.x, b.z) + y;
                    pose(b, dt, false);
                    continue;
                }
            }
            if (b.state === 'out') {
                b.t += dt;
                if (b.t > 0) {
                    const v = Math.min(1, b.t * 5);
                    b.x += b.vx * v * dt;
                    b.z += b.vz * v * dt;
                    b.y += SP.climb * (b.up ??= 0.8 + 0.4 * r()) * Math.min(1, b.t / SP.lift) * dt * Math.max(0, 1 - (b.y - groundY(b.x, b.z)) / SP.top);
                    {
                        const l0 = b.lift || 0;
                        b.y -= l0;
                        b.y += dodge(b, dt, 0.5);
                    }
                    {
                        const y0 = b.yaw;
                        face(b, b.vx, b.vz);
                        const d = Math.atan2(Math.sin(b.yaw - y0), Math.cos(b.yaw - y0)), m = SP.spin * dt * Math.min(1, b.t / SP.spinIn);
                        b.yaw = y0 + Math.max(-m, Math.min(m, d));
                    }
                    const lean = Math.min(1, b.t / SP.flyPose[2]);
                    b.neck.rotation.z = SP.flyPose[1] * lean;
                    b.body.rotation.z = SP.flyPose[0] * lean;
                }
                pose(b, dt, b.t > 0);
                if (b.t > 0.6 && (off(b) || b.t > SP.outMax)) {
                    b.state = 'off';
                    b.g.visible = false;
                    stats.flush++;
                }
            }
        }
    }
    return {
        refuse,
        near: ()=>props(),
        posAt,
        update: (...a)=>{
            const q = update(...a);
            shade();
            return q;
        },
        list: birds,
        shades,
        stats,
        hurry: ()=>{
            wait = Math.min(wait, 0);
            rush = true;
        },
        setNight: (k)=>{
            night = k;
        },
        reset: ()=>{
            for (const b of birds){
                b.state = 'off';
                b.g.visible = false;
            }
            shades.hide();
            wait = SP.first;
            site = null;
        }
    };
}
