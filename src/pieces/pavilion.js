import * as THREE from 'three';
import { rng } from 'papercraft/lib/paperkit-2d.js';
import { mix, tone, glyphs } from './build3c.js';
import { cut, ringFacets, facet, flatPoly, latheMesh, hornInto, paintUnder, paintDeck, paintLfBase, tpTile, tpWood } from './build3e.js';
const SQ_PAV = {
    n: 4,
    open: 2,
    base: {
        r: 3.3,
        h: 0.5
    },
    col: {
        r: 2.75,
        rad: 0.17,
        h: 4.3
    },
    beam: 1.25,
    seat: [
        0.72,
        0.16
    ],
    roof: {
        r: 4.0,
        drop: 0.3,
        rings: [
            [
                0.72,
                0.28
            ],
            [
                0.38,
                1.15
            ]
        ],
        h: 2.7,
        lift: 0.55,
        pow: 2.8,
        tip: 0.16,
        ridge: 0.24,
        ridgeW: 0.09,
        fascia: 0.2,
        rows: 0.36
    },
    horn: [
        0.38,
        0.72
    ],
    beamDrop: 0.55,
    finial: {
        r: 0.32,
        h: 1.0
    },
    plaque: [
        0.95,
        0.62,
        0.12
    ]
};
export const PAVS = {
    fanghe: {
        ...SQ_PAV,
        id: 'fh',
        turn: 0.4,
        text: '放鶴亭'
    },
    duanqiao: {
        ...SQ_PAV,
        id: 'dq',
        turn: -0.38,
        col: {
            ...SQ_PAV.col,
            h: 4.6
        },
        text: '斷橋殘雪'
    },
    pinghu: {
        ...SQ_PAV,
        id: 'ph',
        turn: 0,
        base: {
            r: 3.3,
            h: 0.22
        },
        text: '平湖秋月'
    }
};
export const rowTile = (PAL, rows, k, lift, pow, eave)=>(P)=>{
        const { box } = P, c = tpTile(PAL), cx = (box.x0 + box.x1) / 2, n = Math.ceil(box.w / 2 / rows) + 1, r = rng(17 + k);
        P.gradient(tone(c, 0.78), tone(c, 0.95), 90);
        P.layer((g2)=>{
            for(let i = -n; i <= n; i++)g2.fillRect(cx + i * rows - 0.06, box.y0 - 1, 0.12, box.h + 2);
        }, tone(c, 1.45), {
            lip: 0.6,
            shadow: 0.8,
            depth: 0.5
        });
        P.draw((g2)=>{
            for(let i = -n; i < n; i++)for(let y = box.y0 + (i + n) * 37 % 5 * 0.07; y < box.y1; y += 0.34 + r() * 0.12){
                if (r() < 0.25) continue;
                g2.fillStyle = r() < 0.2 ? tone(c, 1.2) : tone(c, 0.6);
                g2.fillRect(cx + i * rows + 0.09, y, rows - 0.18, 0.04);
            }
        });
        if (eave) P.layer((g2)=>{
            for(let i = -n; i <= n; i++){
                const x = cx + i * rows, u = (x - cx) / (box.w / 2);
                if (Math.abs(u) > 1) continue;
                g2.beginPath();
                g2.arc(x, box.y0 + lift * Math.abs(u) ** pow + 0.11, 0.1, 0, 6.3);
                g2.fill();
            }
        }, tone(c, 1.7), {
            lip: 0.5,
            shadow: 0.6,
            depth: 0.4
        });
    };
export const flatCard = (key, pts, opts, y, down = false)=>{
    const c = cut(key, pts, {
        ...opts,
        contact: false
    });
    c.rotation.x = down ? Math.PI / 2 : -Math.PI / 2;
    c.position.y = y;
    return c;
};
export const column = (PAL, rad, h, x, z)=>{
    const m = latheMesh([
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
            0.2
        ],
        [
            rad,
            h
        ]
    ], PAL.pillar);
    m.position.set(x, 0, z);
    return m;
};
export function pavilionBody(PAL, base, S) {
    const n = S.n, half = Math.PI / n, K = `hp${S.id || ''}:${base.pxPerUnit}:`;
    const B = new THREE.Group();
    B.add(ringFacets(n, S.base.r, 0, S.base.r, S.base.h, (pts)=>cut(`${K}base`, pts, {
            ...base,
            paint: paintLfBase(PAL),
            back: 'kraft',
            folds: [
                'bottom'
            ]
        })));
    B.add(flatCard(`${K}deck`, flatPoly(n, S.base.r, n % 2 ? 180 : 0), {
        ...base,
        paint: paintDeck(PAL, 0.9),
        back: 'kraft'
    }, S.base.h + 0.01));
    const U = new THREE.Group(), C = S.col, wa = C.r * Math.sin(half), da = C.r * Math.cos(half), [sh, so] = S.seat;
    for(let k = 0; k < n; k++){
        const a = half + k * 2 * Math.PI / n;
        U.add(column(PAL, C.rad, C.h, Math.sin(a) * C.r, Math.cos(a) * C.r));
    }
    for(let k = 0; k < n; k++){
        if (k % (S.open || 3) === 0) continue;
        U.add(facet(k * 2 * Math.PI / n, wa - C.rad, da, 0, wa - C.rad + so * 0.4, da + so, sh, (pts)=>cut(`${K}seat`, pts, {
                ...base,
                back: 'mirror',
                folds: [
                    'bottom'
                ],
                paint: (P)=>{
                    const { box } = P;
                    P.fill(tone(tpWood(PAL), 0.8));
                    P.layer((g2)=>{
                        g2.fillRect(box.x0 - 1, box.y1 - 0.18, box.w + 2, 1);
                        g2.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, 0.2 + 1);
                    }, PAL.pillar, {
                        lip: 0.7,
                        shadow: 0.7,
                        depth: 0.5
                    });
                    P.layer((g2)=>{
                        const m = Math.round(box.w / 0.3);
                        for(let i = 0; i < m; i++)g2.fillRect(box.x0 + box.w * (i + 0.3) / m, box.y0 + 0.2, box.w * 0.4 / m, box.h - 0.38);
                    }, tone(PAL.pillar, 1.2), {
                        lip: 0.5,
                        shadow: 0.6,
                        depth: 0.4
                    });
                }
            })));
    }
    {
        const bh = S.beam, m = 3, holes = [];
        for(let i = 0; i < m; i++){
            const x0 = -wa + 0.24 + i * (2 * wa - 0.48) / m + 0.07, x1 = -wa + 0.24 + (i + 1) * (2 * wa - 0.48) / m - 0.07;
            holes.push([
                [
                    x0,
                    0.1
                ],
                [
                    x1,
                    0.1
                ],
                [
                    x1,
                    bh * 0.3
                ],
                [
                    x0,
                    bh * 0.3
                ]
            ]);
        }
        U.add(ringFacets(n, C.r, C.h - bh - S.beamDrop, C.r, C.h - S.beamDrop, (pts)=>cut(`${K}beam`, pts, {
                ...base,
                holes,
                back: 'mirror',
                contact: false,
                paint: (P)=>{
                    const { box } = P;
                    P.fill(PAL.pillar);
                    P.layer((g2)=>{
                        g2.fillRect(box.x0 - 1, box.y0 + bh * 0.38, box.w + 2, bh * 0.52);
                    }, mix(PAL.jade, PAL.water, 0.25), {
                        lip: 0.7,
                        shadow: 0.7,
                        depth: 0.5
                    });
                    P.layer((g2)=>{
                        const k2 = 3;
                        for(let i = 0; i < k2; i++)g2.fillRect(box.x0 + box.w * (i + 0.14) / k2, box.y0 + bh * 0.45, box.w * 0.72 / k2, bh * 0.38);
                    }, mix(PAL.jade, PAL.ink, 0.45), {
                        lip: 0.5,
                        shadow: 0.5,
                        depth: 0.3
                    });
                    P.layer((g2)=>{
                        const k2 = 3;
                        for(let i = 0; i < k2; i++)g2.fillRect(box.x0 + box.w * (i + 0.24) / k2, box.y0 + bh * 0.52, box.w * 0.52 / k2, bh * 0.24);
                    }, PAL.cream, {
                        lip: 0.4,
                        shadow: 0.4,
                        depth: 0.3
                    });
                    P.layer((g2)=>{
                        const k2 = 3;
                        for(let i = 0; i < k2; i++)g2.fillRect(box.x0 + box.w * (i + 0.38) / k2, box.y0 + bh * 0.58, box.w * 0.24 / k2, bh * 0.12);
                    }, PAL.gamboge, {
                        lip: 0.4,
                        shadow: 0.4,
                        depth: 0.3
                    });
                    P.layer((g2)=>{
                        g2.fillRect(box.x0 - 1, box.y1 - bh * 0.1, box.w + 2, 1);
                    }, tpWood(PAL), {
                        lip: 0.6,
                        shadow: 0.6,
                        depth: 0.4
                    });
                }
            })));
    }
    const Rf = S.roof, y0 = C.h - 0.05, ye = y0 - Rf.drop, yt = y0 + Rf.h, prof = [
        [
            Rf.r,
            ye
        ],
        ...Rf.rings.map(([k, hh])=>[
                Rf.r * k,
                y0 + hh
            ]),
        [
            Rf.tip,
            yt
        ]
    ];
    const pavTile = (k)=>rowTile(PAL, Rf.rows, k, k ? 0 : Rf.lift, Rf.pow, !k);
    prof.slice(0, -1).forEach(([ra, ya], k)=>{
        const [rb, yb] = prof[k + 1];
        U.add(ringFacets(n, ra, ya, rb, yb, (pts)=>cut(`${K}roof${k}`, pts, {
                ...base,
                paint: pavTile(k),
                back: paintUnder(PAL),
                contact: false
            }), k ? {} : {
            lift: Rf.lift,
            pow: Rf.pow
        }));
    });
    {
        const fa = Rf.fascia, rr = Rf.r + 0.02, wf = rr * Math.sin(half), lo = [], hi = [], N = 10;
        for(let i = 0; i <= N; i++){
            const u = -1 + 2 * i / N, yy = Rf.lift * Math.abs(u) ** Rf.pow;
            lo.push([
                u * wf,
                yy
            ]);
            hi.push([
                u * wf,
                yy + fa
            ]);
        }
        U.add(ringFacets(n, rr, ye - fa + 0.03, rr, ye + 0.03, ()=>cut(`${K}fascia`, [
                ...lo,
                ...hi.reverse()
            ], {
                ...base,
                contact: false,
                back: 'mirror',
                paint: (P)=>{
                    P.fill(tone(tpTile(PAL), 1.75));
                    P.layer((g2)=>{
                        g2.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, 0.07 + 1);
                    }, tone(tpTile(PAL), 0.7), {
                        lip: 0.3,
                        shadow: 0.3,
                        depth: 0.2
                    });
                }
            })));
    }
    for(let k = 0; k < n; k++){
        const F = new THREE.Group();
        F.rotation.y = half + k * 2 * Math.PI / n;
        hornInto(F, PAL, base, K, Rf.r, ye + Rf.lift - 0.14, S.horn);
        U.add(F);
        const cp = [
            [
                Rf.r - 0.12,
                ye + Rf.lift
            ],
            ...prof.slice(1)
        ], rp = [
            ...cp.slice().reverse().map(([x, y])=>[
                    x,
                    y - 0.14
                ]),
            ...cp.map(([x, y], i2)=>[
                    x,
                    y + Rf.ridge * (i2 ? 1 : 0.85)
                ])
        ];
        const F2 = new THREE.Group(), rw = Rf.ridgeW;
        F2.rotation.y = F.rotation.y - Math.PI / 2;
        for (const dz of [
            rw,
            -rw
        ]){
            const rc = cut(`${K}plainR`, rp, {
                ...base,
                keyline: false,
                paint: (P)=>{
                    P.fill(tone(tpTile(PAL), 0.72));
                },
                back: 'mirror',
                contact: false
            });
            rc.position.z = dz;
            F2.add(rc);
        }
        for(let i2 = 0; i2 < cp.length - 1; i2++){
            const [xa, ya] = [
                cp[i2][0],
                cp[i2][1] + Rf.ridge * (i2 ? 1 : 0.85)
            ], [xb, yb] = [
                cp[i2 + 1][0],
                cp[i2 + 1][1] + Rf.ridge
            ], len = Math.hypot(xb - xa, yb - ya), Wp = new THREE.Group(), tc = cut(`${K}plainT`, [
                [
                    0,
                    -rw
                ],
                [
                    len,
                    -rw
                ],
                [
                    len,
                    rw
                ],
                [
                    0,
                    rw
                ]
            ], {
                ...base,
                keyline: false,
                paint: (P)=>{
                    P.fill(tone(tpTile(PAL), 0.86));
                },
                back: 'mirror',
                contact: false
            });
            tc.rotation.x = -Math.PI / 2;
            Wp.position.set(xa, ya, 0);
            Wp.rotation.z = Math.atan2(yb - ya, xb - xa);
            Wp.add(tc);
            F2.add(Wp);
        }
        U.add(F2);
    }
    {
        const f = S.finial, yb = yt - 0.1, c0 = tone(tpTile(PAL), 1.25);
        U.add(latheMesh([
            [
                f.r * 0.7,
                yb
            ],
            [
                f.r * 0.74,
                yb + f.h * 0.08
            ],
            [
                f.r * 0.45,
                yb + f.h * 0.14
            ],
            [
                f.r * 0.82,
                yb + f.h * 0.24
            ],
            [
                f.r,
                yb + f.h * 0.38
            ],
            [
                f.r * 0.82,
                yb + f.h * 0.52
            ],
            [
                f.r * 0.4,
                yb + f.h * 0.6
            ],
            [
                f.r * 0.64,
                yb + f.h * 0.7
            ],
            [
                f.r * 0.56,
                yb + f.h * 0.82
            ],
            [
                f.r * 0.14,
                yb + f.h * 0.92
            ],
            [
                0.001,
                yb + f.h
            ]
        ], c0));
        U.add(latheMesh([
            [
                f.r * 0.44,
                yb + f.h * 0.55
            ],
            [
                f.r * 0.56,
                yb + f.h * 0.6
            ],
            [
                f.r * 0.44,
                yb + f.h * 0.65
            ]
        ], mix(PAL.gamboge, PAL.ochre, 0.3)));
    }
    if (S.plaque) {
        const [w2, ph, out] = S.plaque, y = C.h - S.beamDrop - ph * 0.62, m = cut(`${K}plaque`, [
            [
                -w2,
                -ph / 2
            ],
            [
                w2,
                -ph / 2
            ],
            [
                w2,
                ph / 2
            ],
            [
                -w2,
                ph / 2
            ]
        ], {
            ...base,
            pxPerUnit: base.pxPerUnit * 2,
            contact: false,
            back: 'kraft',
            paint: (P)=>{
                P.fill(tone(PAL.gamboge, 0.72));
                P.layer((g2)=>{
                    g2.fillRect(-w2 + 0.09, -ph / 2 + 0.09, 2 * w2 - 0.18, ph - 0.18);
                }, tone(PAL.ink, 1.1), {
                    lip: 0.4,
                    shadow: 0.5,
                    depth: 0.3
                });
                P.draw((g2)=>glyphs(g2, rng(7), {
                        x0: -w2 + 0.14,
                        x1: w2 - 0.14,
                        y0: -ph / 2 + 0.1,
                        y1: ph / 2 - 0.1,
                        cell: Math.min(ph - 0.2, (2 * w2 - 0.28) / S.text.length),
                        color: PAL.gamboge,
                        alpha: 1,
                        horizontal: true,
                        text: S.text
                    }));
            }
        });
        m.position.set(0, y, da + C.rad + out);
        U.add(m);
    }
    return [
        B,
        U
    ];
}
export const pavilionHeight = (S)=>S.base.h + S.col.h + S.roof.h + S.finial.h - 0.15;
