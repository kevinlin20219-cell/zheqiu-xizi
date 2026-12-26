import * as THREE from 'three';
import { mix, tone } from './build3c.js';
import { cut, cardOpts } from './build3d.js';
import { puppet, BOATMAN } from './walkers.js';
export const FERRY = {
    hull: [
        [
            -5.4,
            0.85,
            1.2
        ],
        [
            -3.9,
            1.38,
            0.86
        ],
        [
            -1.3,
            1.6,
            0.74
        ],
        [
            1.6,
            1.58,
            0.74
        ],
        [
            3.9,
            1.12,
            0.92
        ],
        [
            5.5,
            0.5,
            1.32
        ]
    ],
    deck: 0.36,
    canopy: {
        z: [
            -2.9,
            1.5
        ],
        w: 2.7,
        h: 3.15,
        sag: 0.17,
        n: 7,
        over: 0.28,
        posts: 3,
        post: 0.12,
        band: 0.26,
        val: 0.34
    },
    bench: {
        z: [
            -2.4,
            1.1
        ],
        x: 0.95,
        w: 0.5,
        h: 0.66
    },
    bow: {
        z: 3.15,
        w: 1.75,
        d: 0.72,
        h: 0.58
    },
    lamp: {
        z: 1.62,
        x: 1.0,
        r: 0.3,
        h: 0.72,
        drop: 0.2
    },
    man: {
        z: -4.25,
        h: 3.3,
        x: -0.1
    },
    oar: {
        y: 1.95,
        z: -4.75,
        len: 4.6,
        w: 0.15,
        blade: [
            1.5,
            0.46
        ],
        tilt: 0.52,
        sweep: 0.36
    },
    half: {
        len: 5.6,
        w: 1.65
    }
};
export const STOP_SIGN = {
    at: [
        1.72,
        2.55
    ],
    post: 0.2,
    y: 1.5,
    w: 1.12,
    font: 0.66,
    step: 0.76,
    pad: 0.36,
    roof: [
        0.86,
        0.36
    ]
};
const FLAT = -Math.PI / 2;
const flat = (m, y)=>{
    m.rotation.x = FLAT;
    m.position.y = y;
    return m;
};
const rect = (w, h, y = 0)=>[
        [
            -w / 2,
            y
        ],
        [
            w / 2,
            y
        ],
        [
            w / 2,
            y + h
        ],
        [
            -w / 2,
            y + h
        ]
    ];
function post(K, base, w, h, c) {
    const g = new THREE.Group();
    for(let k = 0; k < 4; k++){
        const a = k * Math.PI / 2, m = cut(`${K}post${w}${h}`, rect(w, h), {
            ...base,
            thickness: 0.02,
            contact: false,
            folds: [],
            back: 'mirror',
            paint: (P)=>{
                P.fill(c);
                P.felt(0.15);
            }
        });
        m.rotation.y = a;
        m.position.set(Math.sin(a) * w / 2, 0, Math.cos(a) * w / 2);
        g.add(m);
    }
    return g;
}
export function ferryBoat(PAL, paper, seed = 1, q = {}) {
    const F = FERRY, base = {
        paper,
        ...cardOpts(seed),
        ...q.ppu ? {
            pxPerUnit: q.ppu
        } : {}
    }, K = `ferry:${base.pxPerUnit}:`;
    const wood = mix(mix(PAL.ochre, PAL.pillar, 0.28), PAL.tile, 0.16), dark = mix(wood, PAL.ink, 0.45), cloth = tone(mix(PAL.tile, PAL.water, 0.42), 0.98);
    const G = new THREE.Group(), all = new THREE.Group(), hull = new THREE.Group(), top = new THREE.Group();
    G.add(all);
    all.add(hull, top);
    const H = F.hull, plan = [
        ...H.map(([z, w])=>[
                w,
                z
            ]),
        ...[
            ...H
        ].reverse().map(([z, w])=>[
                -w,
                z
            ])
    ];
    const paintSide = (i, len, h0, h1)=>(P)=>{
            const yAt = (x)=>h0 + (h1 - h0) * x / len;
            P.gradient(tone(wood, 0.8), tone(wood, 1.06), Math.PI / 2);
            P.felt(0.2);
            P.layer((g)=>g.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, 1.2), dark, {
                lip: 0.2,
                shadow: 0.3,
                depth: 0.2
            });
            P.draw((g)=>{
                g.strokeStyle = tone(wood, 0.62);
                g.lineWidth = 0.035;
                g.globalAlpha = 0.85;
                for (const u of [
                    0.42,
                    0.64
                ]){
                    g.beginPath();
                    g.moveTo(-0.1, h0 * u);
                    g.lineTo(len + 0.1, h1 * u);
                    g.stroke();
                }
            });
            P.layer((g)=>{
                g.beginPath();
                g.moveTo(-0.1, yAt(-0.1) + 0.05);
                g.lineTo(len + 0.1, yAt(len + 0.1) + 0.05);
                g.lineTo(len + 0.1, yAt(len + 0.1) - 0.15);
                g.lineTo(-0.1, yAt(-0.1) - 0.15);
                g.closePath();
                g.fill();
            }, tone(wood, 1.42), {
                lip: 0.5,
                shadow: 0.5,
                depth: 0.4
            });
        };
    for(let i = 0; i < H.length - 1; i++){
        const [z0, w0, h0] = H[i], [z1, w1, h1] = H[i + 1], len = Math.hypot(z1 - z0, w1 - w0);
        for (const sd of [
            1,
            -1
        ]){
            const c = cut(`${K}side${i}`, [
                [
                    0,
                    0
                ],
                [
                    len,
                    0
                ],
                [
                    len,
                    h1
                ],
                [
                    0,
                    h0
                ]
            ], {
                ...base,
                seed: seed + i,
                thickness: 0.1,
                folds: [],
                contact: false,
                back: 'mirror',
                edgeColor: tone(wood, 1.25),
                paint: paintSide(i, len, h0, h1)
            });
            c.position.set(sd * w0, 0, z0);
            c.rotation.y = Math.atan2(-(z1 - z0), sd * (w1 - w0));
            hull.add(c);
        }
    }
    for (const [z, w, h, up] of [
        [
            H[0][0],
            H[0][1],
            H[0][2],
            0.16
        ],
        [
            H[5][0],
            H[5][1],
            H[5][2],
            0.22
        ]
    ]){
        const pts = [
            [
                -w,
                0
            ],
            [
                w,
                0
            ],
            [
                w,
                h
            ]
        ];
        for(let k = 1; k < 8; k++){
            const t = k / 8;
            pts.push([
                w * (1 - 2 * t),
                h + up * Math.sin(Math.PI * t)
            ]);
        }
        pts.push([
            -w,
            h
        ]);
        const c = cut(`${K}end${z}`, pts, {
            ...base,
            seed: seed + 9,
            thickness: 0.1,
            folds: [],
            contact: false,
            back: 'mirror',
            edgeColor: tone(wood, 1.25),
            paint: (P)=>{
                P.gradient(tone(wood, 0.74), tone(wood, 1), Math.PI / 2);
                P.felt(0.2);
                P.layer((g)=>g.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, 1.2), dark, {
                    lip: 0.2,
                    shadow: 0.3,
                    depth: 0.2
                });
                P.layer((g)=>{
                    g.beginPath();
                    g.ellipse(0, h * 0.72, w * 0.34, 0.13, 0, 0, 6.3);
                    g.fill();
                }, PAL.cinnabar, {
                    lip: 0.3,
                    shadow: 0.4
                });
            }
        });
        c.position.z = z;
        hull.add(c);
    }
    const planks = (P)=>{
        P.fill(tone(mix(PAL.ochre, PAL.cream, 0.24), 0.92));
        P.felt(0.2);
        P.draw((g)=>{
            g.fillStyle = tone(wood, 0.66);
            for(let y = -5.2; y < 5.4; y += 0.52)g.fillRect(P.box.x0, y, P.box.w, 0.04);
        });
    };
    hull.add(flat(cut(`${K}deck`, plan.map(([x, z])=>[
            x * 0.97,
            -z * 0.985
        ]), {
        ...base,
        seed: seed + 11,
        folds: [],
        contact: false,
        back: 'kraft',
        paint: planks
    }), F.deck));
    const ring = flat(cut(`${K}ring`, plan.map(([x, z])=>[
            x * 1 + Math.sign(x) * 0.2,
            -z * 1.03
        ]), {
        ...base,
        seed: seed + 12,
        thickness: 0.02,
        folds: [],
        contact: false,
        back: 'kraft',
        paint: (P)=>P.fill(tone(PAL.water, 1.22))
    }), 0.012);
    G.add(ring);
    const bench = (name, w, d, h)=>{
        const g = new THREE.Group(), c = tone(mix(PAL.ochre, PAL.pillar, 0.42), 1.02);
        g.add(flat(cut(`${K}${name}T`, rect(w, d, -d / 2), {
            ...base,
            seed: seed + 14,
            thickness: 0.1,
            folds: [],
            contact: false,
            back: 'kraft',
            paint: (P)=>{
                P.fill(c);
                P.felt(0.2);
                P.draw((k)=>{
                    k.fillStyle = tone(c, 0.72);
                    k.fillRect(P.box.x0, -0.02, P.box.w, 0.04);
                });
            }
        }), h));
        for (const s of [
            1,
            -1
        ]){
            const f = cut(`${K}${name}F`, rect(w - 0.12, h), {
                ...base,
                seed: seed + 15,
                folds: [],
                contact: false,
                back: 'mirror',
                paint: (P)=>{
                    P.fill(tone(c, 0.74));
                    P.felt(0.2);
                }
            });
            f.position.z = s * (d / 2 - 0.08);
            g.add(f);
        }
        return g;
    };
    {
        const B = F.bench, len = B.z[1] - B.z[0];
        for (const s of [
            1,
            -1
        ]){
            const b = bench('side', len, B.w, B.h);
            b.rotation.y = Math.PI / 2;
            b.position.set(s * B.x, F.deck, (B.z[0] + B.z[1]) / 2);
            top.add(b);
        }
    }
    {
        const b = bench('bow', F.bow.w, F.bow.d, F.bow.h);
        b.position.set(0, F.deck, F.bow.z);
        top.add(b);
    }
    const C = F.canopy, len = C.z[1] - C.z[0], mid = (C.z[0] + C.z[1]) / 2, wH = C.w / 2 + C.over, Lc = len + C.over * 2, y0 = F.deck, ey = y0 + C.h;
    const phi = 2 * Math.atan(2 * C.sag), R = wH / Math.sin(phi), yA = (a)=>ey + R * Math.cos(a) - R * Math.cos(phi), red = tone(mix(PAL.pillar, PAL.cinnabar, 0.25), 0.95);
    for(let i = 0; i < C.posts; i++)for (const s of [
        1,
        -1
    ]){
        const p = post(K, base, C.post, C.h, red);
        p.position.set(s * (C.w / 2), y0, C.z[0] + len * i / (C.posts - 1));
        top.add(p);
    }
    const stripW = 2 * R * Math.sin(phi / C.n) + 0.04;
    for(let i = 0; i < C.n; i++){
        const am = -phi + 2 * phi * (i + 0.5) / C.n;
        const r = cut(`${K}arch`, rect(stripW, Lc, -Lc / 2), {
            ...base,
            seed: seed + 20,
            folds: [],
            contact: false,
            back: 'kraft',
            paint: (P)=>{
                P.fill(cloth);
                P.felt(0.22);
                P.layer((g)=>{
                    g.beginPath();
                    for(let y = P.box.y0; y < P.box.y1; y += 0.24)g.rect(P.box.x0 - 1, y, P.box.w + 2, 0.09);
                    g.fill();
                }, tone(cloth, 1.12), {
                    lip: 0.15,
                    shadow: 0.2,
                    depth: 0.15
                });
                P.layer((g)=>{
                    g.beginPath();
                    for (const y of [
                        -Lc / 3,
                        0,
                        Lc / 3
                    ])g.rect(P.box.x0 - 1, y - 0.08, P.box.w + 2, 0.16);
                    g.fill();
                }, tone(cloth, 0.56), {
                    lip: 0.3,
                    shadow: 0.5,
                    depth: 0.3
                });
            }
        });
        flat(r, 0);
        const rp = new THREE.Group();
        rp.position.set(R * Math.sin(am), yA(am), mid);
        rp.rotation.z = -am;
        rp.add(r);
        top.add(rp);
    }
    const arc = [];
    for(let i = 0; i <= 18; i++){
        const a = -phi + 2 * phi * i / 18;
        arc.push([
            (R + 0.06) * Math.sin(a),
            yA(a) + 0.06 - ey
        ]);
    }
    for(let i = 18; i >= 0; i--){
        const a = -phi + 2 * phi * i / 18;
        arc.push([
            (R - C.band) * Math.sin(a),
            yA(a) - C.band - ey
        ]);
    }
    for (const s of [
        1,
        -1
    ]){
        const v = cut(`${K}archEnd`, arc, {
            ...base,
            seed: seed + 22,
            folds: [],
            contact: false,
            back: 'mirror',
            edgeColor: PAL.gamboge,
            paint: (P)=>{
                P.fill(PAL.cinnabar);
                P.felt(0.2);
            }
        });
        v.position.set(0, ey, mid + s * Lc / 2);
        top.add(v);
    }
    const n = Math.round(Lc / 0.46), sc = [
        [
            -Lc / 2,
            0.04
        ],
        [
            Lc / 2,
            0.04
        ]
    ];
    for(let i = n; i >= 0; i--)sc.push([
        -Lc / 2 + Lc * i / n,
        i % 2 ? -C.val : -C.val * 0.55
    ]);
    for (const s of [
        1,
        -1
    ]){
        const v = cut(`${K}val`, sc, {
            ...base,
            seed: seed + 23,
            folds: [],
            contact: false,
            back: 'mirror',
            paint: (P)=>{
                P.fill(PAL.cinnabar);
                P.felt(0.2);
                P.layer((g)=>g.fillRect(P.box.x0 - 1, -0.09, P.box.w + 2, 1), PAL.gamboge, {
                    lip: 0.3,
                    shadow: 0.3,
                    depth: 0.2
                });
            }
        });
        v.rotation.y = Math.PI / 2;
        v.position.set(s * wH, ey + 0.02, mid);
        top.add(v);
    }
    const lit = [], L = F.lamp;
    for (const s of [
        1,
        -1
    ]){
        const g = new THREE.Group(), side = 2 * L.r * Math.tan(Math.PI / 6);
        for(let k = 0; k < 6; k++){
            const a = k * Math.PI / 3, c = cut(`${K}lamp`, [
                [
                    -side * 0.36,
                    0
                ],
                [
                    side * 0.36,
                    0
                ],
                [
                    side / 2,
                    L.h * 0.28
                ],
                [
                    side / 2,
                    L.h * 0.72
                ],
                [
                    side * 0.36,
                    L.h
                ],
                [
                    -side * 0.36,
                    L.h
                ],
                [
                    -side / 2,
                    L.h * 0.72
                ],
                [
                    -side / 2,
                    L.h * 0.28
                ]
            ], {
                ...base,
                seed: seed + 25,
                thickness: 0.02,
                folds: [],
                contact: false,
                back: 'mirror',
                paint: (P)=>{
                    P.gradient(PAL.cinnabar, tone(mix(PAL.cinnabar, PAL.persimmon, 0.5), 1.05), Math.PI / 2);
                    P.layer((c2)=>{
                        c2.fillRect(-1, -0.01, 2, 0.08);
                        c2.fillRect(-1, L.h - 0.07, 2, 0.1);
                    }, PAL.gamboge, {
                        lip: 0.2,
                        shadow: 0.2
                    });
                }
            });
            c.rotation.y = a;
            c.position.set(Math.sin(a) * L.r, 0, Math.cos(a) * L.r);
            c.material = [].concat(c.material).map((m)=>m.clone());
            for (const m of c.material)if (m.map && m.emissive) {
                m.emissive.set(PAL.lampLight);
                m.emissiveMap = m.map;
                m.emissiveIntensity = 0;
                lit.push(m);
            }
            g.add(c);
        }
        const st = cut(`${K}lampStr`, rect(0.03, L.drop + 0.1), {
            ...base,
            thickness: 0.02,
            folds: [],
            contact: false,
            back: 'mirror',
            paint: (P)=>P.fill(dark)
        });
        st.position.y = L.h - 0.02;
        g.add(st);
        g.position.set(s * L.x, ey - 0.12 - L.drop - L.h, L.z);
        g.name = 'ferry lamp';
        top.add(g);
    }
    const man = puppet(PAL, paper, 0, F.man.h, seed + 30, {
        ppu: base.pxPerUnit,
        effects: 0,
        ...q.puppet || {}
    }, BOATMAN), mg = new THREE.Group();
    mg.add(man.group);
    mg.position.set(F.man.x, F.deck, F.man.z);
    top.add(mg);
    const O = F.oar, og = new THREE.Group(), oc = cut(`${K}oar`, [
        [
            0,
            -O.w / 2
        ],
        [
            O.len,
            -O.w / 2
        ],
        [
            O.len + O.blade[0],
            -O.blade[1] / 2
        ],
        [
            O.len + O.blade[0],
            O.blade[1] / 2
        ],
        [
            O.len,
            O.w / 2
        ],
        [
            0,
            O.w / 2
        ]
    ], {
        ...base,
        seed: seed + 31,
        folds: [],
        contact: false,
        back: 'mirror',
        paint: (P)=>{
            P.fill(tone(PAL.ochre, 0.72));
            P.felt(0.2);
        }
    });
    oc.rotation.z = -O.tilt;
    og.add(oc);
    og.position.set(0.3, F.deck + O.y - 0.36, O.z);
    og.rotation.y = Math.PI / 2;
    top.add(og);
    G.userData.row = (ph, k)=>{
        const w = Math.sin(ph) * k;
        og.rotation.y = Math.PI / 2 + w * O.sweep;
        mg.rotation.y = w * 0.16;
        mg.rotation.x = 0.05 + w * 0.07;
        man.arms.forEach((a, i)=>{
            a.rotation.x = -0.8 + w * 0.4 * (i ? 1 : 0.8);
        });
    };
    G.userData.row(0, 0);
    G.userData.setNight = (k)=>{
        for (const m of lit)m.emissiveIntensity = k * 1.15;
    };
    G.userData.follow = (p)=>{
        const e = (a, b)=>{
            const t = Math.min(1, Math.max(0, (p - a) / (b - a)));
            return t * t * (3 - 2 * t);
        };
        hull.scale.y = Math.max(0.015, e(0, 0.62));
        top.scale.y = Math.max(0.015, e(0.28, 1));
        top.visible = p > 0.3;
        ring.visible = p > 0.05;
    };
    G.userData.walk = {
        heightAt: ()=>null,
        halfSpan: 0,
        halfWidth: 0
    };
    G.userData.follow(1);
    G.userData.all = all;
    return G;
}
export function stopSign(PAL, paper, name, seed = 1, q = {}) {
    const S = STOP_SIGN, base = {
        paper,
        ...cardOpts(seed),
        ...q.ppu ? {
            pxPerUnit: q.ppu
        } : {}
    }, chars = [
        ...name
    ], h = chars.length * S.step + S.pad * 2, G = new THREE.Group(), K = `stop:${base.pxPerUnit}:`;
    const wood = tone(mix(PAL.pillar, PAL.ochre, 0.3), 0.92), p = post(K, base, S.post, S.y + h + 0.2, wood);
    G.add(p);
    for (const s of [
        1,
        -1
    ]){
        const c = cut(`${K}${name}`, rect(S.w, h), {
            ...base,
            pxPerUnit: Math.max(base.pxPerUnit, 40),
            seed: seed + 1,
            thickness: 0.06,
            folds: [],
            contact: false,
            back: 'kraft',
            edgeColor: wood,
            paint: (P)=>{
                P.fill(tone(PAL.cream, 0.98));
                P.felt(0.1);
                P.layer((g)=>{
                    g.fillRect(-S.w, -0.1, S.w * 2, 0.24);
                    g.fillRect(-S.w, h - 0.14, S.w * 2, 0.3);
                }, mix(PAL.water, PAL.waterDeep, 0.55), {
                    lip: 0.3,
                    shadow: 0.3,
                    depth: 0.2
                });
                P.draw((g)=>{
                    g.fillStyle = PAL.ink;
                    g.font = `700 ${S.font}px "Kaiti SC", "STKaiti", "PingFang SC", serif`;
                    g.textAlign = 'center';
                    g.textBaseline = 'middle';
                    chars.forEach((ch, i)=>{
                        g.save();
                        g.translate(0, h - S.pad - S.step * (i + 0.5));
                        g.scale(1, -1);
                        g.fillText(ch, 0, 0.03);
                        g.restore();
                    });
                });
            }
        });
        c.position.set(0, S.y, s * (S.post / 2 + 0.05));
        if (s < 0) c.rotation.y = Math.PI;
        G.add(c);
    }
    const [rw, rh] = S.roof, rl = Math.hypot(0.5, rh);
    for (const s of [
        1,
        -1
    ]){
        const c = cut(`${K}roof`, rect(rw * 2, rl), {
            ...base,
            seed: seed + 2,
            thickness: 0.05,
            folds: [],
            contact: false,
            back: 'kraft',
            paint: (P)=>{
                P.fill(PAL.tile);
                P.felt(0.2);
                P.draw((g)=>{
                    g.fillStyle = tone(PAL.tile, 0.7);
                    for(let x = -rw; x < rw; x += 0.2)g.fillRect(x, -0.1, 0.05, rl + 0.2);
                });
            }
        });
        const g = new THREE.Group();
        c.rotation.x = -Math.atan2(0.5, rh);
        c.position.set(0, 0, 0.5);
        g.add(c);
        g.rotation.y = s > 0 ? 0 : Math.PI;
        g.position.y = S.y + h;
        G.add(g);
    }
    G.userData.walk = {
        heightAt: ()=>null,
        halfSpan: 0,
        halfWidth: 0
    };
    G.userData.h = S.y + h + rh;
    return G;
}
