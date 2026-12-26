import * as THREE from 'three';
import { rng } from 'papercraft/lib/paperkit-2d.js';
import { mix, tone, glyphs } from './build3c.js';
import { cut, cardOpts, fuse, facet, rectRing, stoneBase, latheMesh, telescope, hipGable, tpTile, paintTile, paintUnder } from './build3e.js';
import { pavilionBody, pavilionHeight, PAVS } from './pavilion.js';
import { QY_PAV } from './build3e3.js';
import { gardenWallSolid, wallHeight, WALLS } from './wall.js';
import { taihuGeom, paintTaihuT } from './ground.js';
const SQ = PAVS.pinghu;
export const ISLE = {
    ppu: 20,
    deck: {
        slab: 0.16,
        skirt: 0.34,
        mod: 1.9,
        post: 0.26,
        up: 0.16,
        t: 0.12,
        foot: 0.02,
        joint: 1.15,
        step: 0.62,
        dry: 1.7
    },
    kaiwang: {
        ...SQ,
        id: 'kw',
        n: 3,
        open: 3,
        base: {
            r: 3.3,
            h: 0.5
        },
        col: {
            r: 2.6,
            rad: 0.17,
            h: 4.7
        },
        beam: 1.0,
        roof: {
            ...SQ.roof,
            r: 3.9,
            h: 2.5,
            lift: 0.6
        },
        finial: {
            r: 0.26,
            h: 0.5
        },
        plaque: [
            0.95,
            0.62,
            0.12
        ],
        text: '開網亭'
    },
    tingting: {
        ...SQ,
        id: 'tt',
        open: 2,
        base: {
            r: 3.0,
            h: 0.5
        },
        col: {
            r: 2.5,
            rad: 0.16,
            h: 4.3
        },
        roof: {
            ...SQ.roof,
            r: 3.7,
            h: 2.4
        },
        finial: {
            r: 0.3,
            h: 0.9
        },
        plaque: [
            0.95,
            0.62,
            0.12
        ],
        text: '亭亭亭'
    },
    stele: {
        ...QY_PAV,
        id: 'yb',
        open: 1,
        base: {
            r: 3.5,
            h: 0.6
        },
        col: {
            r: 2.9,
            rad: 0.2,
            h: 5.0
        },
        beam: 0.8,
        beamDrop: 0.35,
        roof: {
            ...QY_PAV.roof,
            r: 4.0,
            h: 2.6
        },
        finial: {
            r: 0.34,
            h: 0.9
        },
        slab: [
            2.3,
            3.0,
            0.44
        ],
        head: 0.7,
        foot: [
            2.8,
            0.5,
            1.0
        ],
        z: 1.15,
        font: 0.95,
        rows: [
            2.24,
            1.2
        ],
        text: '三潭印月'
    },
    wan: {
        base: 0.5,
        cell: 1.95,
        edge: 0.28,
        h: 3.9,
        rad: 0.15,
        seat: 0.62,
        roof: {
            out: 0.34,
            over: 0.2,
            rise: 1.3
        },
        cap: {
            r: 1.6,
            h: 1.55,
            up: 0.34,
            lift: 0.3
        },
        text: '萬字亭'
    },
    xin: {
        base: {
            hw: 4.2,
            hd: 2.6,
            h: 0.45,
            stepW: 2.6,
            steps: 1,
            run: 0.5
        },
        hw: 3.6,
        hd: 2.0,
        h: 4.2,
        cols: 4,
        rad: 0.17,
        roof: {
            side: 0.8,
            out: 0.85,
            drop: 0.25,
            inset: 0.45,
            hip: 0.5,
            gable: 1.6,
            over: 0.2,
            lift: 0.42,
            pow: 4,
            horn: 0.8
        },
        seat: 0.75,
        text: '我心相印'
    },
    lions: {
        rocks: [
            [
                -0.5,
                -1.5,
                4.5,
                0,
                1,
                0.1
            ],
            [
                1.7,
                -1.0,
                3.5,
                2,
                -1,
                -0.16
            ],
            [
                -2.1,
                -0.4,
                3.1,
                3,
                1,
                0.2
            ],
            [
                0.5,
                0.2,
                3.3,
                3,
                -1,
                -0.08
            ],
            [
                2.4,
                0.6,
                2.3,
                1,
                1,
                0.14
            ],
            [
                -1.2,
                1.1,
                2.0,
                1,
                -1,
                -0.12
            ],
            [
                1.0,
                1.7,
                1.3,
                1,
                1,
                0.1
            ]
        ]
    },
    gate: {
        v: 3,
        text: '竹徑通幽',
        sign: [
            2.5,
            0.72
        ]
    },
    moon: {
        y: 0.06,
        r: 1.2,
        zk: 2.9,
        at: 5.1,
        cuts: [
            [
                -1,
                -0.6
            ],
            [
                -0.53,
                -0.2
            ],
            [
                -0.11,
                0.3
            ],
            [
                0.37,
                0.66
            ],
            [
                0.76,
                1
            ]
        ],
        sway: [
            0.05,
            -0.12,
            0.1,
            -0.13,
            0.2
        ],
        wave: [
            0.15,
            3.1
        ],
        tone: [
            0,
            0.03,
            0.09,
            0.2,
            0.36
        ],
        glow: [
            0.5,
            0.3
        ],
        bits: [
            [
                -0.45,
                9.3,
                1.5,
                0.46
            ],
            [
                0.5,
                10.4,
                1.15,
                0.4
            ],
            [
                -0.25,
                11.5,
                0.85,
                0.34
            ],
            [
                0.3,
                12.5,
                0.5,
                0.26
            ]
        ]
    }
};
const RIDGE = {
    h: 0.36,
    owl: 0.62,
    pearl: 0.16,
    thick: 0.26,
    pearlTone: 0.75
}, HORN = [
    0.6,
    0.62
];
export const opt = (paper, seed, q)=>cardOpts(paper, seed, {
        ppu: ISLE.ppu,
        effects: 0,
        ...q
    });
export const rect = (w, h, y = 0)=>[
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
export const plain = (c)=>(P)=>{
        P.fill(c);
        P.felt(0.12);
    };
export const stoneC = (PAL)=>mix(PAL.stone, PAL.page, 0.35);
export const done = (g, foot)=>{
    g.userData.glows = true;
    g.userData.foot = foot;
    return g;
};
export function mitre(pts, d) {
    const out = [];
    for(let i = 0; i < pts.length; i++){
        const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[Math.min(pts.length - 1, i + 1)], n = (p, q)=>{
            const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
            return [
                -(q[1] - p[1]) / l,
                (q[0] - p[0]) / l
            ];
        };
        const n0 = i ? n(a, b) : n(b, c), n1 = i < pts.length - 1 ? n(b, c) : n(a, b), k = 1 + n0[0] * n1[0] + n0[1] * n1[1], mx = (n0[0] + n1[0]) / Math.max(0.3, k), mz = (n0[1] + n1[1]) / Math.max(0.3, k);
        out.push([
            b[0] + mx * d,
            b[1] + mz * d
        ]);
    }
    return out;
}
const inPoly = (x, z, r)=>{
    let hit = false;
    for(let i = 0, j = r.length - 1; i < r.length; j = i++)if (r[i][1] > z !== r[j][1] > z && x < r[i][0] + (z - r[i][1]) * (r[j][0] - r[i][0]) / (r[j][1] - r[i][1])) hit = !hit;
    return hit;
};
function railCard(PAL, base, K, h, rail) {
    const D = ISLE.deck, L = D.mod, top = h + rail, c = stoneC(PAL), y0 = D.foot, ys = h - D.skirt, p = D.post / 2, m = 0.3;
    const pts = [
        [
            0,
            y0
        ],
        [
            m,
            y0
        ],
        [
            m,
            ys
        ],
        [
            L - m,
            ys
        ],
        [
            L - m,
            y0
        ],
        [
            L,
            y0
        ],
        [
            L,
            top + D.up
        ],
        [
            L - p,
            top + D.up
        ],
        [
            L - p,
            top
        ],
        [
            p,
            top
        ],
        [
            p,
            top + D.up
        ],
        [
            0,
            top + D.up
        ]
    ];
    const hole = [
        [
            p + 0.1,
            h + 0.12
        ],
        [
            L - p - 0.1,
            h + 0.12
        ],
        [
            L - p - 0.1,
            top - 0.2
        ],
        [
            p + 0.1,
            top - 0.2
        ]
    ], mid = L / 2, w = 0.36;
    const holes = [
        [
            hole[0],
            [
                mid - w,
                hole[0][1]
            ],
            [
                mid - w,
                hole[2][1]
            ],
            hole[3]
        ],
        [
            [
                mid + w,
                hole[0][1]
            ],
            hole[1],
            hole[2],
            [
                mid + w,
                hole[2][1]
            ]
        ]
    ];
    return cut(`${K}rail${h}${rail}`, pts, {
        ...base,
        thickness: D.t,
        holes,
        folds: [
            'bottom'
        ],
        contact: false,
        back: 'mirror',
        edgeColor: tone(c, 1.08),
        paint: (P)=>{
            P.gradient(tone(c, 0.8), tone(c, 1.03), 90);
            P.felt(0.18);
            P.layer((g)=>g.fillRect(P.box.x0 - 1, h - 0.02, P.box.w + 2, 0.1), tone(c, 0.72), {
                lip: 0.3,
                shadow: 0.4,
                depth: 0.3
            });
            P.layer((g)=>{
                g.fillRect(p, top - 0.16, L - 2 * p, 0.16);
                g.fillRect(0, h, p, rail + D.up);
                g.fillRect(L - p, h, p, rail + D.up);
            }, tone(c, 1.12), {
                lip: 0.6,
                shadow: 0.6,
                depth: 0.4
            });
            P.layer((g)=>g.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, 1.14), mix(c, PAL.waterDeep, 0.5), {
                lip: 0.1,
                shadow: 0.2,
                depth: 0.1
            });
        }
    });
}
function railLine(T, PAL, base, K, line, h, rail, only = null) {
    const L = ISLE.deck.mod;
    for(let i = 0; i + 1 < line.length; i++){
        if (only && !only(i)) continue;
        const a = line[i], b = line[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(len / L)), yaw = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
        for(let k = 0; k < n; k++){
            const m = railCard(PAL, base, K, h, rail), t = k / n;
            m.scale.x = len / n / L;
            m.position.set(a[0] + (b[0] - a[0]) * t, 0, a[1] + (b[1] - a[1]) * t);
            m.rotation.y = yaw;
            T.add(m);
        }
    }
}
export function zigDeck(PAL, paper, pts, { w, h, rail }, seed = 1, q = {}, key = '') {
    const D = ISLE.deck, base = opt(paper, seed, q), K = `isle:${base.pxPerUnit}:`, g = new THREE.Group(), T = new THREE.Group(), c = stoneC(PAL), r = rng(311 + seed);
    const A = mitre(pts, w / 2), Bk = mitre(pts, -w / 2), poly = [
        ...A,
        ...[
            ...Bk
        ].reverse()
    ];
    const area = poly.reduce((s, p, i)=>{
        const n = poly[(i + 1) % poly.length];
        return s + p[0] * -n[1] - n[0] * -p[1];
    }, 0), face = (area < 0 ? [
        ...poly
    ].reverse() : poly).map(([x, z])=>[
            x,
            -z
        ]);
    const top = cut(`${K}deck:${key}`, face, {
        ...base,
        thickness: D.slab,
        folds: [],
        contact: false,
        back: 'kraft',
        edgeColor: tone(c, 1.02),
        paint: (P)=>{
            P.fill(tone(c, 0.98));
            P.felt(0.2);
            for(let i = 0; i + 1 < pts.length; i++){
                const a = pts[i], b = pts[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len, n = Math.max(1, Math.round((len + w) / D.joint)), at = (s, o)=>[
                        a[0] + ux * s - uz * o,
                        -(a[1] + uz * s + ux * o)
                    ];
                P.draw((g2)=>{
                    for(let k = 0; k < n; k++)for (const [o0, o1] of [
                        [
                            -w / 2,
                            0
                        ],
                        [
                            0,
                            w / 2
                        ]
                    ]){
                        const s0 = -w / 2 + (len + w) * k / n, s1 = -w / 2 + (len + w) * (k + 1) / n, sh = [
                            0.86,
                            0.94,
                            1.0,
                            1.06
                        ][Math.floor(r() * 4)];
                        g2.fillStyle = tone(c, sh);
                        g2.beginPath();
                        [
                            [
                                s0,
                                o0
                            ],
                            [
                                s1,
                                o0
                            ],
                            [
                                s1,
                                o1
                            ],
                            [
                                s0,
                                o1
                            ]
                        ].forEach(([s, o], j)=>j ? g2.lineTo(...at(s, o)) : g2.moveTo(...at(s, o)));
                        g2.closePath();
                        g2.fill();
                        g2.strokeStyle = tone(c, 0.62);
                        g2.lineWidth = 0.05;
                        g2.stroke();
                    }
                });
            }
        }
    });
    top.rotation.x = -Math.PI / 2;
    top.position.y = h - D.slab / 2;
    T.add(top);
    for (const [a, b] of [
        [
            pts[0],
            pts[1]
        ],
        [
            pts[pts.length - 1],
            pts[pts.length - 2]
        ]
    ]){
        const l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, E = new THREE.Group(), st = D.step, wall = (key, ww, hh, z)=>{
            const m = cut(`${K}${key}${ww}`, rect(ww, hh), {
                ...base,
                thickness: 0.1,
                folds: [],
                contact: false,
                back: 'kraft',
                edgeColor: tone(c, 0.9),
                paint: plain(tone(c, 0.8))
            });
            m.position.z = z;
            E.add(m);
        };
        wall('end', w, h - 0.02, 0.02);
        wall('stepf', w - 0.3, h * 0.5, st);
        const tr = cut(`${K}stept${w}`, rect(w - 0.3, st), {
            ...base,
            thickness: 0.06,
            folds: [],
            contact: false,
            back: 'kraft',
            edgeColor: tone(c, 0.95),
            paint: plain(tone(c, 1.04))
        });
        tr.rotation.x = -Math.PI / 2;
        tr.position.set(0, h * 0.5, st);
        E.add(tr);
        E.position.set(a[0], 0, a[1]);
        E.rotation.y = Math.atan2((a[0] - b[0]) / l, (a[1] - b[1]) / l);
        T.add(E);
    }
    const inset = (q)=>{
        const n = q.length - 1, cutBack = (a, b)=>{
            const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = Math.min(D.dry, l * 0.4);
            return [
                a[0] + (b[0] - a[0]) / l * d,
                a[1] + (b[1] - a[1]) / l * d
            ];
        };
        return [
            cutBack(q[0], q[1]),
            ...q.slice(1, n),
            cutBack(q[n], q[n - 1])
        ];
    }, wetPts = inset(pts), wetPoly = [
        ...mitre(wetPts, w / 2),
        ...mitre(wetPts, -w / 2).reverse()
    ].map(([x, z])=>[
            x,
            -z
        ]);
    const under = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(wetPoly.map(([x, y])=>new THREE.Vector2(x, y)))), new THREE.MeshStandardMaterial({
        color: tone(PAL.water, 0.72),
        roughness: 1,
        metalness: 0
    }));
    under.rotation.x = -Math.PI / 2;
    under.position.y = 0.012;
    under.receiveShadow = true;
    under.name = 'zigUnder';
    if (rail > 0) for (const e of [
        A,
        Bk
    ])railLine(T, PAL, base, K, e, h, rail);
    g.add(fuse(T));
    telescope(g, [
        {
            G: g.children[0],
            h: h + rail + D.up,
            full: h + rail + D.up
        }
    ]);
    g.add(under);
    const f0 = g.userData.follow;
    if (f0) g.userData.follow = (p)=>{
        under.visible = p > 0.05;
        f0(p);
    };
    g.userData.walk = {
        heightAt: (x, z)=>inPoly(x, z, poly) ? h : null,
        halfSpan: 6,
        halfWidth: w / 2
    };
    let len = 0;
    for(let i = 0; i + 1 < pts.length; i++)len += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    return done(g, {
        len,
        width: w
    });
}
export function shoreRail(PAL, paper, pts, rail = 0.85, seed = 1, q = {}) {
    const base = opt(paper, seed, q), g = new THREE.Group(), T = new THREE.Group();
    railLine(T, PAL, base, `isle:${base.pxPerUnit}:g`, pts, 0.34, rail);
    g.add(fuse(T));
    telescope(g, [
        {
            G: T,
            h: rail + 0.6,
            full: rail + 0.6
        }
    ]);
    return done(g, {
        len: 8,
        width: 0.4
    });
}
export const railTop = 0.34 + 0.85 + ISLE.deck.up;
function crane(PAL, base, K) {
    const pts = [
        [
            -0.62,
            0.72
        ],
        [
            -0.2,
            0.62
        ],
        [
            -0.1,
            0
        ],
        [
            0.02,
            0
        ],
        [
            0.04,
            0.6
        ],
        [
            0.3,
            0.7
        ],
        [
            0.42,
            1.0
        ],
        [
            0.46,
            1.3
        ],
        [
            0.72,
            1.28
        ],
        [
            0.5,
            1.44
        ],
        [
            0.34,
            1.42
        ],
        [
            0.28,
            1.1
        ],
        [
            0.1,
            0.98
        ],
        [
            -0.3,
            0.98
        ]
    ];
    return cut(`${K}crane`, pts, {
        ...base,
        pxPerUnit: 40,
        thickness: 0.16,
        folds: [],
        contact: false,
        back: 'mirror',
        edgeColor: PAL.cream,
        paint: (P)=>{
            P.fill(PAL.cream);
            P.layer((g)=>{
                g.beginPath();
                g.moveTo(-0.8, 0.5);
                g.lineTo(-0.2, 0.56);
                g.lineTo(-0.3, 0.86);
                g.lineTo(-0.8, 0.86);
                g.fill();
                g.fillRect(0.3, 1.02, 0.12, 0.26);
            }, PAL.ink, {
                lip: 0.2,
                shadow: 0.2
            });
            P.layer((g)=>{
                g.beginPath();
                g.arc(0.42, 1.44, 0.1, 0, 6.3);
                g.fill();
            }, PAL.cinnabar, {
                lip: 0.2,
                shadow: 0.2
            });
        }
    });
}
const twoStage = (g, B, U, hb, hu, foot)=>{
    g.add(fuse(B));
    g.add(fuse(U));
    telescope(g, [
        {
            G: B,
            h: hb,
            full: hb
        },
        {
            G: U,
            h: hu - hb,
            full: hu
        }
    ]);
    return done(g, foot);
};
export function isleKaiwang(PAL, paper, seed = 1, q = {}) {
    const S = ISLE.kaiwang, base = opt(paper, seed, q), g = new THREE.Group(), [B, U] = pavilionBody(PAL, base, S), c = crane(PAL, base, 'isle:');
    c.position.y = pavilionHeight(S) - 0.3;
    U.add(c);
    return twoStage(g, B, U, S.base.h, pavilionHeight(S) + 1.2, {
        len: 2 * S.base.r,
        width: 2 * S.base.r
    });
}
export function isleTingting(PAL, paper, seed = 1, q = {}) {
    const S = ISLE.tingting, base = opt(paper, seed, q), g = new THREE.Group(), [B, U] = pavilionBody(PAL, base, S);
    return twoStage(g, B, U, S.base.h, pavilionHeight(S), {
        len: 2 * S.base.r,
        width: 2 * S.base.r
    });
}
export function isleStele(PAL, paper, seed = 1, q = {}) {
    const S = ISLE.stele, base = opt(paper, seed, q), g = new THREE.Group(), pal = {
        ...PAL,
        pillar: tone(mix(PAL.stone, PAL.tile, 0.2), 1.02)
    }, [B, U] = pavilionBody(pal, base, S), [w, h, t] = S.slab, [fw, fh, ft] = S.foot, y = S.base.h, c = tone(mix(PAL.stone, PAL.page, 0.5), 1.02);
    const foot = cut('isle:sf', rect(fw, fh), {
        ...base,
        thickness: ft,
        contact: false,
        folds: [],
        back: 'mirror',
        edgeColor: tone(PAL.stone, 0.98),
        paint: plain(tone(PAL.stone, 0.92))
    });
    foot.position.set(0, y, S.z);
    B.add(foot);
    const pts = [
        [
            -w / 2,
            0
        ],
        [
            w / 2,
            0
        ],
        [
            w / 2,
            h
        ]
    ];
    for(let i = 1; i < 10; i++){
        const a = Math.PI * i / 10;
        pts.push([
            w / 2 * Math.cos(a),
            h + S.head * Math.sin(a)
        ]);
    }
    pts.push([
        -w / 2,
        h
    ]);
    const slab = cut('isle:stele', pts, {
        ...base,
        pxPerUnit: 40,
        thickness: t,
        contact: false,
        folds: [],
        back: 'mirror',
        edgeColor: tone(c, 0.86),
        paint: (P)=>{
            P.fill(c);
            P.felt(0.2);
            P.layer((g2)=>g2.fillRect(-w / 2 + 0.16, 0.2, w - 0.32, h - 0.25), tone(c, 0.9), {
                lip: 0.4,
                shadow: 0.4,
                depth: 0.3
            });
            P.draw((g2)=>{
                g2.fillStyle = PAL.cinnabar;
                g2.font = `700 ${S.font}px "Kaiti SC", "STKaiti", serif`;
                g2.textAlign = 'center';
                g2.textBaseline = 'middle';
                [
                    ...S.text
                ].forEach((ch, i)=>{
                    g2.save();
                    g2.translate((i < 2 ? 1 : -1) * 0.51, S.rows[i % 2]);
                    g2.scale(1, -1);
                    g2.fillText(ch, 0, 0);
                    g2.restore();
                });
            });
        }
    });
    slab.position.set(0, y + fh, S.z);
    B.add(slab);
    return twoStage(g, B, U, S.base.h, pavilionHeight(S), {
        len: 2 * S.base.r,
        width: 2 * S.base.r
    });
}
function saddle(T, PAL, base, K, hw, len, y, R) {
    const wr = hw + R.out, lr = len + R.over, m = new THREE.Group();
    for (const r of [
        0,
        Math.PI
    ])m.add(facet(r + Math.PI / 2, lr, wr, y - 0.2, lr, 0.04, y + R.rise, (pts)=>cut(`${K}sad${lr.toFixed(2)}`, pts, {
            ...base,
            paint: paintTile(PAL, 0, 2, true),
            back: paintUnder(PAL),
            contact: false
        })));
    for (const s of [
        -1,
        1
    ]){
        const e = cut(`${K}gab${wr.toFixed(2)}`, [
            [
                -hw - 0.1,
                y - 0.12
            ],
            [
                hw + 0.1,
                y - 0.12
            ],
            [
                0,
                y + R.rise - 0.1
            ]
        ], {
            ...base,
            contact: false,
            folds: [],
            back: 'mirror',
            paint: plain(tone(PAL.whiteWall, 0.94))
        });
        e.position.z = s * (len - 0.05);
        m.add(e);
    }
    const rg = cut(`${K}rdg${lr.toFixed(2)}`, rect(2 * lr, 0.34, y + R.rise - 0.08), {
        ...base,
        thickness: 0.24,
        contact: false,
        folds: [],
        back: 'mirror',
        edgeColor: tone(tpTile(PAL), 1.1),
        paint: plain(tone(tpTile(PAL), 0.84))
    });
    rg.rotation.y = Math.PI / 2;
    m.add(rg);
    T.add(m);
    return m;
}
export const posts = (T, PAL, rad, h, at)=>{
    for (const [x, z] of at){
        const c = latheMesh([
            [
                rad * 1.7,
                0
            ],
            [
                rad * 1.7,
                0.14
            ],
            [
                rad,
                0.22
            ],
            [
                rad,
                h
            ]
        ], PAL.pillar, 12);
        c.position.set(x, 0, z);
        T.add(c);
    }
};
export const beamPaint = (PAL)=>(P)=>{
        P.fill(tone(PAL.pillar, 0.9));
        P.layer((g)=>g.fillRect(P.box.x0 - 1, P.box.y0 + 0.16, P.box.w + 2, 0.22), mix(PAL.jade, PAL.water, 0.25), {
            lip: 0.5,
            shadow: 0.4,
            depth: 0.3
        });
    };
export const plaque = (PAL, base, K, text, w, h)=>cut(`${K}pl${text}`, rect(w, h), {
        ...base,
        pxPerUnit: 40,
        thickness: 0.1,
        contact: false,
        folds: [],
        back: 'kraft',
        edgeColor: PAL.gamboge,
        paint: (P)=>{
            P.fill(tone(PAL.gamboge, 0.72));
            P.layer((g)=>g.fillRect(-w / 2 + 0.08, 0.08, w - 0.16, h - 0.16), tone(PAL.ink, 1.1), {
                lip: 0.4,
                shadow: 0.5,
                depth: 0.3
            });
            P.draw((g)=>glyphs(g, rng(7), {
                    x0: -w / 2 + 0.12,
                    x1: w / 2 - 0.12,
                    y0: 0.08,
                    y1: h - 0.08,
                    cell: Math.min(h - 0.18, (w - 0.24) / text.length),
                    color: PAL.gamboge,
                    alpha: 1,
                    horizontal: true,
                    text
                }));
        }
    });
export function isleWan(PAL, paper, seed = 1, q = {}) {
    const S = ISLE.wan, base = opt(paper, seed, q), K = `isle:wan:${base.pxPerUnit}:`, g = new THREE.Group(), B = new THREE.Group(), U = new THREE.Group(), u = S.cell, e = S.edge, p = u / 2 - 0.16, h = S.base + S.h, end = 2.5 * u - 0.16;
    stoneBase(B, PAL, base, `${K}b0:`, {
        hw: u / 2 + e,
        hd: u / 2 + e,
        h: S.base
    });
    const run = (T, x0, z0, x1, z1, seat)=>{
        const L = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(-(z1 - z0), x1 - x0), put = (key, hh, y, o)=>{
            const m = cut(`${K}${key}${L.toFixed(1)}`, rect(L + 0.2, hh, y), {
                ...base,
                thickness: 0.12,
                contact: false,
                folds: [],
                back: 'mirror',
                ...o
            });
            m.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
            m.rotation.y = yaw;
            T.add(m);
        };
        put('bm', 0.5, h - 0.56, {
            paint: beamPaint(PAL)
        });
        if (seat) put('st', S.seat, S.base, {
            paint: plain(tone(PAL.pillar, 1.05))
        });
    };
    for(let k = 0; k < 4; k++){
        const b = new THREE.Group(), a = new THREE.Group();
        b.rotation.y = a.rotation.y = k * Math.PI / 2;
        const z0 = u / 2 + e, z1 = 2.5 * u + e, x0 = u / 2 + e, x1 = 2.5 * u + e, s1 = new THREE.Group(), s2 = new THREE.Group();
        s1.position.set(0, 0, (z0 + z1) / 2);
        stoneBase(s1, PAL, base, `${K}b1:`, {
            hw: u / 2 + e,
            hd: (z1 - z0) / 2,
            h: S.base
        });
        s2.position.set((x0 + x1) / 2, 0, 2 * u);
        stoneBase(s2, PAL, base, `${K}b2:`, {
            hw: (x1 - x0) / 2,
            hd: u / 2 + e,
            h: S.base
        });
        b.add(s1, s2);
        B.add(b);
        const c = new THREE.Group();
        posts(c, PAL, S.rad, S.h, [
            [
                p,
                p
            ],
            [
                -p,
                1.5 * u
            ],
            [
                -p,
                2 * u + p
            ],
            [
                1.35 * u,
                2 * u + p
            ],
            [
                1.35 * u,
                2 * u - p
            ],
            [
                end,
                2 * u + p
            ],
            [
                end,
                2 * u - p
            ]
        ]);
        c.children.forEach((m)=>{
            m.position.y = S.base;
        });
        a.add(c);
        run(a, -p, p, -p, 2 * u + p, true);
        run(a, p, p, p, 2 * u - p, false);
        run(a, -p, 2 * u + p, end, 2 * u + p, false);
        run(a, p, 2 * u - p, end, 2 * u - p, true);
        run(a, end, 2 * u - p, end, 2 * u + p, false);
        const r1 = saddle(a, PAL, base, K, u / 2, u, h, S.roof);
        r1.position.z = u;
        const R2 = new THREE.Group();
        R2.position.set(u, 0, 2 * u);
        R2.rotation.y = Math.PI / 2;
        saddle(R2, PAL, base, K, u / 2, 1.5 * u, h, S.roof);
        a.add(R2);
        U.add(a);
    }
    const C = S.cap, y0 = h + S.roof.rise + C.up, d = u / 2 + 0.12;
    for(let k = 0; k < 4; k++)U.add(facet(k * Math.PI / 2, C.r, C.r, y0, 0.08, 0.08, y0 + C.h, (pts)=>cut(`${K}cap`, pts, {
            ...base,
            paint: paintTile(PAL, C.lift, 3, true),
            back: paintUnder(PAL),
            contact: false
        }), {
        lift: C.lift,
        pow: 3
    }), facet(k * Math.PI / 2, d, d, h + 0.2, d, d, y0 + 0.12, (pts)=>cut(`${K}drum`, pts, {
            ...base,
            paint: beamPaint(PAL),
            back: 'kraft',
            contact: false
        })));
    for(let k = 0; k < 4; k++){
        const F = new THREE.Group(), sl = Math.hypot(C.r, C.h), hr = (C.r - C.lift * C.r / sl) * Math.SQRT2, hy = C.h - C.lift * C.h / sl, L = Math.hypot(hr, hy), m = cut(`${K}hip`, [
            [
                0,
                0
            ],
            [
                L,
                0
            ],
            [
                L,
                0.2
            ],
            [
                0,
                0.26
            ]
        ], {
            ...base,
            thickness: 0.2,
            contact: false,
            folds: [],
            back: 'mirror',
            edgeColor: tone(tpTile(PAL), 1.1),
            paint: plain(tone(tpTile(PAL), 0.84))
        });
        F.rotation.y = Math.PI / 4 + k * Math.PI / 2;
        F.position.y = y0 + C.h;
        m.rotation.z = -Math.atan2(hy, hr);
        F.add(m);
        U.add(F);
    }
    U.add(latheMesh([
        [
            0.2,
            y0 + C.h - 0.1
        ],
        [
            0.3,
            y0 + C.h + 0.15
        ],
        [
            0.12,
            y0 + C.h + 0.4
        ],
        [
            0.2,
            y0 + C.h + 0.6
        ],
        [
            0.001,
            y0 + C.h + 0.9
        ]
    ], tone(tpTile(PAL), 1.25)));
    const pl = plaque(PAL, base, K, S.text, 2.2, 0.7);
    pl.position.set(1.1 * u, h - 1.25, 2 * u + p + S.roof.out + 0.1);
    U.add(pl);
    return twoStage(g, B, onDeck(U, S.base), S.base, isleWanHeight(), {
        len: 5 * u + 2 * e,
        width: 5 * u + 2 * e
    });
}
function onDeck(U, base) {
    const V = new THREE.Group();
    V.position.y = -base;
    V.add(...U.children);
    U.add(V);
    return U;
}
export const isleWanHeight = ()=>ISLE.wan.base + ISLE.wan.h + ISLE.wan.roof.rise + ISLE.wan.cap.up + ISLE.wan.cap.h + 0.9;
export function isleXin(PAL, paper, seed = 1, q = {}) {
    const S = ISLE.xin, base = opt(paper, seed, q), K = `isle:xin:${base.pxPerUnit}:`, g = new THREE.Group(), B = new THREE.Group(), U = new THREE.Group(), y0 = S.base.h, h = y0 + S.h;
    stoneBase(B, PAL, base, `${K}b:`, S.base);
    const at = [];
    for(let i = 0; i < S.cols; i++)for (const s of [
        -1,
        1
    ])at.push([
        -S.hw + 0.2 + i * 2 * (S.hw - 0.2) / (S.cols - 1),
        s * (S.hd - 0.15)
    ]);
    posts(U, PAL, S.rad, S.h, at);
    U.children.forEach((c)=>{
        c.position.y = y0;
    });
    U.add(rectRing(S.hw, S.hd, h - 0.6, S.hw, S.hd, h, (pts, k, s)=>cut(`${K}bm${s}`, pts, {
            ...base,
            contact: false,
            back: 'mirror',
            paint: beamPaint(PAL)
        })));
    for (const s of [
        -1,
        1
    ]){
        const st = cut(`${K}st`, rect(2 * S.hd - 0.5, S.seat, y0), {
            ...base,
            thickness: 0.4,
            contact: false,
            folds: [],
            back: 'mirror',
            edgeColor: tone(PAL.pillar, 1.2),
            paint: plain(tone(PAL.pillar, 1.0))
        });
        st.rotation.y = Math.PI / 2;
        st.position.x = s * (S.hw - 0.3);
        U.add(st);
    }
    const PALR = {
        ...PAL,
        templeYellow: PAL.whiteWall,
        gamboge: PAL.whiteWall
    }, rh = hipGable(U, PALR, base, `${K}r:`, S.hw, S.hd, h, S.roof, RIDGE, HORN);
    const pl = plaque(PAL, base, K, S.text, 2.9, 0.78);
    pl.position.set(0, h - 0.92, S.hd + 0.16);
    U.add(pl);
    const H = Math.max(rh || 0, h + S.roof.hip + S.roof.gable + 0.6);
    return twoStage(g, B, onDeck(U, y0), y0, H, {
        len: 2 * S.base.hw,
        width: 2 * S.base.hd
    });
}
export function isleLions(PAL, paper, seed = 1, q = {}) {
    const base = opt(paper, seed, q), g = new THREE.Group(), T = new THREE.Group(), r = rng(907 + seed);
    ISLE.lions.rocks.forEach(([x, z, h, shape, flip, yaw], i)=>{
        const G = taihuGeom(r, h, {
            flip,
            shape
        }), m = cut(`isle:lion${i}`, G.pts, {
            ...base,
            pxPerUnit: 30,
            thickness: 0.34,
            folds: [
                'bottom'
            ],
            contact: false,
            back: 'mirror',
            edgeColor: tone(mix(PAL.stone, PAL.tile, 0.45), 0.8),
            paint: paintTaihuT(PAL, G, i)
        });
        m.position.set(x, 0, z);
        m.rotation.y = yaw;
        T.add(m);
    });
    g.add(fuse(T));
    const H = isleLionsHeight();
    telescope(g, [
        {
            G: g.children[0],
            h: H,
            full: H
        }
    ]);
    return done(g, {
        len: 5,
        width: 4
    });
}
export const isleLionsHeight = ()=>Math.max(...ISLE.lions.rocks.map((q)=>q[2])) + 0.2;
export function isleMoonwall(PAL, paper, seed = 1, q = {}) {
    const S = ISLE.gate, M = WALLS[S.v].moon, n = gardenWallSolid(PAL, paper, 21 + S.v, {}, S.v), base = opt(paper, seed, q), [w, h] = S.sign;
    for (const s of [
        1,
        -1
    ]){
        const m = plaque(PAL, base, 'isle:mw', S.text, w, h);
        m.position.set(M.x, M.y + M.r + 0.3, s * (WALLS[S.v].t / 2 + 0.07));
        if (s < 0) m.rotation.y = Math.PI;
        n.children[1].add(m);
    }
    const g = new THREE.Group();
    n.position.x = -M.x;
    g.add(n);
    g.userData = {
        ...n.userData,
        moonX: M.x
    };
    return g;
}
export const moonwallSolid = ()=>{
    const W = WALLS[ISLE.gate.v], gap = Math.sqrt(Math.max(0, W.moon.r ** 2 - (W.moon.y - 0.25) ** 2)) + 0.1;
    return [
        [
            -W.hw - W.moon.x,
            -gap
        ],
        [
            gap,
            W.hw - W.moon.x
        ]
    ];
};
export const isleHeights = {
    kaiwang: ()=>pavilionHeight(ISLE.kaiwang) + 1.2,
    tingting: ()=>pavilionHeight(ISLE.tingting),
    stele: ()=>pavilionHeight(ISLE.stele),
    wan: isleWanHeight,
    xin: ()=>ISLE.xin.base.h + ISLE.xin.h + 3.2,
    lions: isleLionsHeight,
    moonwall: ()=>wallHeight(ISLE.gate.v)
};
export const ISLE_MAKE = {
    kaiwang: isleKaiwang,
    tingting: isleTingting,
    stele: isleStele,
    wan: isleWan,
    xin: isleXin,
    lions: isleLions,
    moonwall: isleMoonwall
};
export function isleMoon(PAL, paper, seed = 1, { far = 1, ...q } = {}) {
    const S = ISLE.moon, base = opt(paper, seed, {
        ppu: 26,
        ...q
    }), g = new THREE.Group(), T = new THREE.Group(), gold = mix(PAL.lampLight, PAL.cream, 0.25), pale = mix(PAL.cream, PAL.lampLight, 0.22), dim = mix(PAL.lampLight, PAL.persimmon, 0.25);
    const flat = (key, pts, x, z, paint)=>{
        const m = cut(`isle:moon:${key}`, pts, {
            ...base,
            thickness: 0.03,
            folds: [],
            contact: false,
            back: false,
            keyline: false,
            edgeColor: gold,
            glowColor: PAL.lampLight,
            paint
        });
        m.rotation.x = -Math.PI / 2;
        m.position.set(x, S.y, z);
        T.add(m);
    };
    const lit = (P, k)=>P.glow((c)=>{
            c.globalAlpha = k;
            c.fillRect(P.box.x0, P.box.y0, P.box.w, P.box.h);
        });
    S.cuts.forEach(([a, b], i)=>{
        const N = 8, zr = S.r * S.zk, R = [], L = [], m = (a + b) / 2;
        for(let k = 0; k <= N; k++){
            const t = a + (b - a) * k / N, x = Math.max(0.03, S.r * Math.sqrt(Math.max(0, 1 - t * t)));
            R.push([
                x,
                -(t - m) * zr
            ]);
            L.unshift([
                -x,
                -(t - m) * zr
            ]);
        }
        const edge = (t, j)=>{
            const x = S.r * Math.sqrt(Math.max(0, 1 - t * t));
            return Array.from({
                length: 9
            }, (_, k)=>{
                const u = -x + 2 * x * (k + 1) / 10;
                return [
                    u,
                    -(t - m) * zr + S.wave[0] * Math.sin(u * S.wave[1] + j * 2.1 + 0.6)
                ];
            });
        }, up = i ? edge(a, i) : [], low = i < S.cuts.length - 1 ? edge(b, i + 1).reverse() : [];
        flat(`m${i}`, [
            ...up,
            ...R,
            ...low,
            ...L
        ], S.sway[i], S.at + m * zr, (P)=>{
            const c0 = mix(gold, PAL.persimmon, S.tone[i]);
            P.fill(c0);
            P.felt(0.16);
            P.layer((c)=>{
                c.beginPath();
                c.ellipse(0, m * zr, S.r * 0.88, zr * 0.88, 0, 0, 6.3);
                c.fill();
            }, mix(c0, pale, 0.45), {
                lip: 0,
                shadow: 0,
                depth: 0.1
            });
            P.layer((c)=>{
                c.beginPath();
                c.ellipse(0, m * zr, S.r * 0.66, zr * 0.66, 0, 0, 6.3);
                c.fill();
            }, mix(c0, pale, 0.9), {
                lip: 0,
                shadow: 0,
                depth: 0.1
            });
            lit(P, S.glow[0]);
        });
    });
    S.bits.forEach(([x, z, w, d], i)=>{
        const k = 1 - 0.17 * i;
        flat(`b${i}`, Array.from({
            length: 22
        }, (_, n)=>{
            const a = n * 2 * Math.PI / 22, s = Math.sin(a);
            return [
                w / 2 * Math.cos(a),
                d / 2 * Math.sign(s) * Math.abs(s) ** 1.4
            ];
        }), x, z, (P)=>{
            P.fill(mix(gold, dim, 0.3 * i));
            lit(P, S.glow[1] * k);
        });
    });
    T.scale.z = far;
    g.userData.disc = [
        S.r,
        S.at * far,
        S.r * S.zk * far
    ];
    const W = new THREE.Group();
    W.add(T);
    g.add(fuse(W));
    g.traverse((o)=>{
        if (o.isMesh) o.castShadow = false;
    });
    const F = g.children[0];
    g.userData.staged = true;
    g.userData.follow = (p)=>{
        const e = Math.max(0.02, Math.min(1, p));
        F.scale.set(e, 1, e);
        F.visible = p > 0.02;
    };
    g.userData.follow(1);
    g.userData.walk = {
        heightAt: ()=>null,
        halfSpan: 0,
        halfWidth: 0
    };
    return done(g, {
        len: 4,
        width: 10
    });
}
