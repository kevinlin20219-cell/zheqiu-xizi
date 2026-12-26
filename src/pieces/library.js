import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { outline, paintTaihu, paintBamboo, chrysGeom, paintChrysBed } from './autumn.js';
import { tone } from './build3c.js';
import { withRim, shadeRim, cutOutline, willowGeom, paintWillow3, paintRoundTree, paintMound, REED_VARIANTS, paintReeds, paintLotusPod, paintDuck, paintBoulder, paintFern } from './papercut.js';
import { witheredLotusGeom, witheredLotusOutline, paintWitheredLotus } from './water.js';
import { taihuGeom, TAIHU_SHAPES, paintTaihuT, lotusGroupGeom, lotusGroupOutline, paintLotusGroup, leafPileGeom, printLeafPile, cattailCard } from './ground.js';
import { reedRef, chrysOnTuft, asterTuft, shrubTuft } from './refparts.js';
import { benchDecor, lampCard, signDecor } from './props3c.js';
import { build3c } from './build3c.js';
import { hexPavilion, hexPavilionHeight, lotusPond, koiPond, KOI_POND, willowCorridor, qianwangCi, qianwangHeight, yongjinGate, yongjinHeight, fountain, crowd, QY_PAV, LOTUS_POND, CORRIDOR, QIANWANG, YONGJIN, FOUNTAIN, CROWD } from './build3e3.js';
import { leifeng, santanRow, leifengHeight, LEIFENG, SANTAN, SANTAN_ROW, jingciHall, jingciHeight, bellTower, bellTowerHeight, pinghu, JINGCI, BELLTOWER, PINGHU } from './build3e.js';
import * as THREE from 'three';
import { ferryBoat, stopSign, FERRY, STOP_SIGN } from './ferry.js';
import { archBridge, slabBridge, ARCH3D, SLAB3D, zigBridge, zigRun, dock, stepsPiece, ZIG, DOCK, STEPS, quay, quayRun, QUAY, rental, RENTAL } from './build3d.js';
import { farVista, farVistaHeight, FAR } from './build3f.js';
import { ISLE_MAKE, isleHeights } from './isle.js';
import { ISLET_MAKE, isletHeights } from './islets.js';
import { HOUSES, lakeHouse, houseHeight, houseFoot } from './house.js';
import { gardenWallSolid, wallHeight, wallFoot } from './wall.js';
import { SEAT, benchSolid, benchHeight } from './bench.js';
import { treeGeom, treeOutline, paintTree, TREE_FORMS, CROWN, willowGeomLegacy, WILLOW_V6_FORM, WILLOW as WILLOW_OLD, bambooGeomT, bambooOutlineT, paintBambooT } from './trees.js';
import { willowGeom as willowTreeGeom, willowOutline, willowHoles, paintWillow, thinLeaf, willowInk, WILLOW } from './willow.js';
const { shade } = P2;
export function kinds(H, PAL, { gate3 = true, legacy = true, atlas = null, animals = null, c3 = false, c3Skip = [], c3Keep = {}, d3 = false } = {}) {
    const rP = P2.rng(57), r = ()=>rP(), CREAM = PAL.cream, RIM_OWN = 0.26, rim = (paint)=>withRim(paint, CREAM, {
            own: RIM_OWN
        });
    const K = {};
    const r2 = P2.rng(58), q = ()=>r2();
    if (legacy) {
        [
            [
                '#b5432f',
                '#8e2e1f',
                PAL.gamboge
            ],
            [
                PAL.persimmon,
                '#8e2e1f',
                PAL.marigold
            ],
            [
                '#a63a2a',
                PAL.gamboge,
                PAL.persimmon
            ]
        ].forEach(([base, a, b], i)=>{
            const pts = cutOutline.roundTree(r, {
                w: 6.0 * [
                    1,
                    0.9,
                    1.1
                ][i],
                h: 7.2 * [
                    1,
                    0.92,
                    1.08
                ][i]
            });
            K['maple' + i] = {
                pts,
                mat: H.printed(pts, rim(paintRoundTree(PAL, {
                    base,
                    leafA: a,
                    leafB: b,
                    leaf: 'maple',
                    n: 12
                })), {
                    cross: true,
                    res: 0.7
                }),
                cross: true
            };
        });
        [
            [
                '#d8a436',
                '#a5653a',
                '#efd9a0'
            ],
            [
                '#e3b23c',
                '#8e5a30',
                '#e8cf8e'
            ]
        ].forEach(([base, a, b], i)=>{
            const pts = cutOutline.roundTree(r, {
                w: 5.0 * [
                    1,
                    1.1
                ][i],
                h: 8.2 * [
                    1,
                    0.92
                ][i],
                crownY: 0.64,
                crownH: 0.38
            });
            K['ginkgo' + i] = {
                pts,
                mat: H.printed(pts, rim(paintRoundTree(PAL, {
                    base,
                    leafA: a,
                    leafB: b,
                    leaf: 'ginkgo',
                    crownY: 0.64,
                    crownH: 0.37,
                    n: 18
                })), {
                    cross: true,
                    res: 0.7
                }),
                cross: true
            };
        });
        for(let i = 0; i < 3; i++){
            const hh = 8.6 * [
                1,
                0.92,
                1.08
            ][i], geom = willowGeom(r, hh), pts = cutOutline.willow(r, {
                w: 7.0 * [
                    1,
                    0.9,
                    1.1
                ][i],
                h: hh,
                geom
            });
            K['willow' + i] = {
                pts,
                mat: H.printed(pts, rim(paintWillow3(PAL, geom)), {
                    cross: true,
                    res: 0.7
                }),
                cross: true
            };
        }
        [
            [
                PAL.evergreen,
                shade(PAL.evergreen, 0.28),
                '#a5653a'
            ],
            [
                shade(PAL.evergreen, 0.1),
                shade(PAL.moss, 0.1),
                shade(PAL.evergreen, -0.25)
            ]
        ].forEach(([base, a, b], i)=>{
            const pts = cutOutline.roundTree(r, {
                w: 6.6 + i * 0.6,
                h: 7.0 + i * 0.4
            });
            K['camphor' + i] = {
                pts,
                mat: H.printed(pts, rim(paintRoundTree(PAL, {
                    base,
                    leafA: a,
                    leafB: b,
                    n: 13
                })), {
                    cross: true,
                    res: 0.7
                }),
                cross: true
            };
        });
        [
            [
                '#b07a3a',
                '#8a5a28',
                '#d9a548'
            ]
        ].forEach(([base, a, b], i)=>{
            const pts = cutOutline.roundTree(r, {
                w: 6.4,
                h: 8.2
            });
            K['plane' + i] = {
                pts,
                mat: H.printed(pts, rim(paintRoundTree(PAL, {
                    base,
                    leafA: a,
                    leafB: b,
                    leaf: 'maple',
                    n: 12
                })), {
                    cross: true,
                    res: 0.7
                }),
                cross: true
            };
        });
        [
            [
                PAL.jade,
                PAL.persimmon,
                0
            ],
            [
                PAL.lacquer,
                PAL.marigold,
                1
            ],
            [
                PAL.moss,
                PAL.cream,
                2
            ]
        ].forEach(([bk, fr, st], i)=>{
            const pts = cutOutline.mound(r, {
                w: 5.8 + i * 0.6,
                h: 2.7 + i % 2 * 0.5,
                n: 3 + i
            });
            K['mound' + i] = {
                pts,
                mat: H.printed(pts, rim(paintMound(PAL, {
                    back: bk,
                    front: fr,
                    style: st
                })), {
                    res: 0.7
                })
            };
        });
        {
            const { pts, holes } = outline.taihuRock(r, {
                w: 2.3,
                h: 4.4
            });
            K.taihu = {
                pts,
                holes,
                mat: H.printed(pts, rim(paintTaihu(PAL, holes, 0)), {
                    holes,
                    res: 0.7
                })
            };
        }
        [
            [
                shade(PAL.evergreen, -0.08),
                shade(PAL.evergreen, 0.24),
                PAL.gamboge
            ],
            [
                PAL.evergreen,
                shade(PAL.moss, 0.12),
                '#e8b84a'
            ]
        ].forEach(([base, a, b], i)=>{
            const pts = cutOutline.roundTree(q, {
                w: 5.4 + i * 0.5,
                h: 6.4 + i * 0.4,
                crownY: 0.5,
                crownH: 0.5
            });
            K['osmanthus' + i] = {
                pts,
                mat: H.printed(pts, rim(paintRoundTree(PAL, {
                    base,
                    leafA: a,
                    leafB: b,
                    crownY: 0.5,
                    crownH: 0.5,
                    n: 16
                })), {
                    cross: true,
                    res: 0.7
                }),
                cross: true
            };
        });
        for(let i = 0; i < 2; i++){
            const hh = 6.2 - i * 0.8, b = outline.bamboo(q, {
                w: 3.2 + i * 0.6,
                h: hh
            });
            K['bamboo' + i] = {
                pts: b.pts,
                mat: H.printed(b.pts, rim(paintBamboo(PAL, b.culms, hh)), {
                    cross: true,
                    res: 0.7
                }),
                cross: true
            };
        }
    }
    if (gate3) {
        const r3 = P2.rng(59), q3 = ()=>r3(), thinRim = (paint)=>withRim(paint, CREAM, {
                width: 0.024,
                own: RIM_OWN
            });
        const crownW = (G)=>{
            const x = G.crowns.flat().map((p)=>p[0]);
            return Math.max(...x) - Math.min(...x);
        };
        const WIDE = new Set([
            'maple',
            'camphor'
        ]);
        const dim = (mats)=>{
            for (const m of mats)m.color.multiplyScalar(0.94);
            return mats;
        };
        for (const [sp, H0] of [
            [
                'maple',
                9.2
            ],
            [
                'ginkgo',
                8.4
            ],
            [
                'camphor',
                5.6
            ],
            [
                'plane',
                9.0
            ],
            [
                'osmanthus',
                6.0
            ]
        ])for(let v = 0; v < 4; v++){
            const k = [
                1,
                0.88,
                1.12,
                0.95
            ][v], tilt = (q3() - 0.5) * 0.09, wk1 = 0.92 + q3() * 0.16, G0 = treeGeom(q3, sp, H0 * k, {
                tilt,
                wk: wk1,
                fit: false
            });
            const wk2 = (WIDE.has(sp) ? 0.86 : 0.72) + q3() * 0.08, G20 = treeGeom(q3, sp, H0 * k * (WIDE.has(sp) ? 0.66 : 0.86), {
                tilt: -tilt * 0.5,
                wk: wk2,
                fit: false
            });
            void G0;
            void G20;
            const F = TREE_FORMS[sp][v], rf = P2.rng(5900 + v * 7 + [
                'maple',
                'ginkgo',
                'camphor',
                'plane',
                'osmanthus'
            ].indexOf(sp) * 31), qf = ()=>rf();
            const G = treeGeom(qf, sp, H0 * k, {
                tilt,
                wk: wk1 * (sp === 'maple' ? 0.92 : 1),
                form: F
            }), pts = treeOutline(G, sp + 'T' + v);
            const G2 = treeGeom(qf, sp, H0 * k * CROWN.secondH, {
                tilt: -tilt * 0.5,
                wk: 0.94,
                form: F && F.second ? {
                    ...F,
                    ...F.second
                } : F,
                minW: crownW(G) * CROWN.second
            }), pts2 = treeOutline(G2, sp + v + 'b');
            K[sp + 'T' + v] = {
                pts,
                mat: H.printed(pts, thinRim(paintTree(PAL, G, v)), {
                    cross: true,
                    res: 0.75
                }),
                cross: true,
                sun: CROWN.cross,
                second: {
                    pts: pts2,
                    materials: (WIDE.has(sp) ? dim : (m)=>m)(H.printed(pts2, thinRim(paintTree(PAL, G2, v)), {
                        cross: true,
                        res: 0.75
                    }))
                }
            };
        }
        for(let v = 0; v < 4; v++){
            const h0 = 8.3 * WILLOW_OLD.hk[v];
            willowGeomLegacy(q3, h0 * 0.86, {
                second: true,
                of: willowGeomLegacy(q3, h0, {
                    wk: WILLOW_OLD.wk[v],
                    form: WILLOW_V6_FORM[v]
                })
            });
            const hh = 8.3 * WILLOW.hk[v], G = willowTreeGeom(v, hh, v), G2 = willowTreeGeom(v, hh * WILLOW.k2, v, {
                second: true
            }), pts = willowOutline(G, 'willowT' + v), holes = willowHoles(G, pts), pts2 = willowOutline(G2, 'willowT' + v + 'b'), o = {
                cross: true,
                res: 0.7,
                edge: 0,
                edgeColor: willowInk(PAL)
            }, side = (m)=>{
                m[1].color.set(WILLOW.side);
                return thinLeaf(m);
            };
            K['willowT' + v] = {
                pts,
                holes,
                mat: side(H.printed(pts, paintWillow(PAL, G), {
                    ...o,
                    holes
                })),
                cross: true,
                sun: WILLOW.cross,
                second: {
                    pts: pts2,
                    holes: null,
                    scale: 1,
                    materials: side(H.printed(pts2, paintWillow(PAL, G2), o))
                }
            };
        }
        for(let v = 0; v < 4; v++){
            const hh = 11.6 * [
                1,
                0.94,
                1.07,
                0.97
            ][v], G = bambooGeomT(q3, hh), pts = bambooOutlineT(G, 'bambooT' + v);
            const G2 = bambooGeomT(q3, hh * 0.84), pts2 = bambooOutlineT(G2, 'bambooT' + v + 'b');
            K['bambooT' + v] = {
                pts,
                mat: H.printed(pts, thinRim(paintBambooT(PAL, G, v)), {
                    cross: true,
                    res: 0.7
                }),
                cross: true,
                sun: CROWN.cross,
                second: {
                    pts: pts2,
                    materials: H.printed(pts2, thinRim(paintBambooT(PAL, G2, v)), {
                        cross: true,
                        res: 0.7
                    }).map((m)=>(m.color.multiplyScalar(0.92), m))
                }
            };
        }
        if (gate3) for(let v = 0; v < 2; v++){
            const rf = P2.rng(7100 + v * 13), hh = 10.4 * [
                1,
                0.88
            ][v], O = {
                leaf: 0.6,
                more: 1.35,
                tiers: 1.7
            }, G = bambooGeomT(rf, hh, O), G2 = bambooGeomT(rf, hh * 0.84, O), pts = bambooOutlineT(G, 'bambooFineT' + v), pts2 = bambooOutlineT(G2, 'bambooFineT' + v + 'b');
            K['bambooFineT' + v] = {
                pts,
                mat: H.printed(pts, thinRim(paintBambooT(PAL, G, v)), {
                    cross: true,
                    res: 0.7,
                    seed: 7101 + v * 13
                }),
                cross: true,
                sun: CROWN.cross,
                second: {
                    pts: pts2,
                    materials: H.printed(pts2, thinRim(paintBambooT(PAL, G2, v)), {
                        cross: true,
                        res: 0.7,
                        seed: 7102 + v * 13
                    }).map((m)=>(m.color.multiplyScalar(0.92), m))
                }
            };
        }
        NEW_TREES.forEach(([sp, H0], si)=>{
            for(let v = 0; v < 4; v++){
                const rn = P2.rng(6100 + si * 17 + v), qn = ()=>rn(), k = [
                    1,
                    0.9,
                    1.1,
                    0.95
                ][v], tilt = (qn() - 0.5) * 0.08, F = TREE_FORMS[sp][v];
                const G = treeGeom(qn, sp, H0 * k, {
                    tilt,
                    wk: 0.94 + qn() * 0.12,
                    form: F
                }), pts = treeOutline(G, sp + 'T' + v);
                const G2 = treeGeom(qn, sp, H0 * k * CROWN.secondH, {
                    tilt: -tilt * 0.5,
                    wk: 0.94,
                    form: F && F.second ? {
                        ...F,
                        ...F.second
                    } : F,
                    minW: crownW(G) * CROWN.second
                }), pts2 = treeOutline(G2, sp + v + 'b');
                K[sp + 'T' + v] = {
                    pts,
                    mat: H.printed(pts, thinRim(paintTree(PAL, G, v)), {
                        cross: true,
                        res: 0.75
                    }),
                    cross: true,
                    sun: CROWN.cross,
                    second: {
                        pts: pts2,
                        materials: H.printed(pts2, thinRim(paintTree(PAL, G2, v)), {
                            cross: true,
                            res: 0.75
                        })
                    }
                };
            }
        });
    }
    if (legacy) {
        [
            [
                '#e2b33c',
                '#efcd62',
                '#9a6a24'
            ],
            [
                '#a8482c',
                '#cf7448',
                '#5e2e18'
            ],
            [
                '#8a2e3a',
                '#b4505a',
                '#4a1a20'
            ]
        ].forEach(([fl, inn, ht], i)=>{
            const geom = chrysGeom(q, 4.0 * [
                1,
                1.12,
                0.92
            ][i], 3.4 * [
                1,
                0.94,
                1.06
            ][i]), pts = outline.chrysBed(geom);
            K['chrys' + i] = {
                pts,
                mat: H.printed(pts, rim(paintChrysBed(PAL, geom, {
                    flower: fl,
                    inner: inn,
                    heart: ht
                })), {
                    res: 0.7
                })
            };
        });
        REED_VARIANTS.forEach((V, i)=>{
            const pts = cutOutline.reeds(q, {
                w: 3.0 * (V.wk || 1),
                h: 3.8 * (V.hk || 1),
                stems: V.stems
            });
            K['reed' + i] = {
                pts,
                mat: H.printed(pts, rim(paintReeds(PAL, V)), {
                    res: 0.7
                })
            };
        });
        {
            const pts = cutOutline.lotusPod(q);
            K.lotusPod = {
                pts,
                mat: H.printed(pts, rim(paintLotusPod(PAL)), {
                    res: 0.7
                })
            };
        }
        for(let i = 0; i < 2; i++){
            const G = witheredLotusGeom(q, 3.6 * [
                1,
                0.85
            ][i], {
                flip: i ? -1 : 1
            }), pts = witheredLotusOutline(G, 'witheredLotus' + i);
            K['wlotus' + i] = {
                pts,
                mat: H.printed(pts, rim(paintWitheredLotus(G)), {
                    res: 0.8
                })
            };
        }
        {
            const pts = cutOutline.duck(q);
            K.duck = {
                pts,
                mat: H.printed(pts, rim(paintDuck(PAL)), {
                    res: 0.8
                })
            };
        }
        {
            const pts = cutOutline.boulder(q, {
                w: 3.8,
                h: 2.2
            });
            K.boulder = {
                pts,
                mat: H.printed(pts, rim(paintBoulder(PAL)), {
                    res: 0.7
                })
            };
        }
        {
            const pts = cutOutline.fern(q, {
                w: 3.2,
                h: 3.0
            });
            K.fern = {
                pts,
                mat: H.printed(pts, rim(paintFern(PAL)), {
                    res: 0.7
                })
            };
        }
    }
    if (gate3) {
        const r4 = P2.rng(60), q4 = ()=>r4(), rim3 = (paint)=>withRim(paint, CREAM, {
                width: 0.03,
                own: RIM_OWN
            });
        const card = (pts, paint, res = 0.8, rimW = 0.03)=>({
                pts,
                mat: H.printed(pts, withRim(paint, CREAM, {
                    width: rimW,
                    own: RIM_OWN
                }), {
                    res
                })
            });
        const spr = (A, name, h, o = {})=>{
            const s = A.sprite(name, h, o);
            return card(s.pts, shadeRim(s.paint, {
                width: 5 * s.px,
                ring: tone(CREAM, 0.46)
            }));
        };
        const VAR = (names, hs)=>[
                0,
                1,
                2,
                3
            ].map((v)=>[
                    names[v % names.length],
                    hs[v],
                    v >= names.length
                ]);
        if (atlas) {
            [
                [
                    'bushes_0',
                    1.9,
                    false,
                    [
                        0.12,
                        1,
                        1.2
                    ]
                ],
                [
                    'bushes_3',
                    2.3,
                    false,
                    [
                        0.12,
                        1,
                        1.75
                    ]
                ],
                [
                    'bushes_6',
                    1.7,
                    true,
                    [
                        0.1,
                        1,
                        1.08
                    ]
                ],
                [
                    'bushes_2',
                    2.05,
                    false,
                    [
                        0.1,
                        1,
                        1.5
                    ]
                ]
            ].forEach(([n, h, m, st], v)=>{
                K['moundT' + v] = spr(atlas, n, h, {
                    mirror: m,
                    trace: true,
                    stretch: st
                });
            });
            [
                [
                    'bushes_1',
                    1.4,
                    false
                ],
                [
                    'bushes_4',
                    1.3,
                    false
                ],
                [
                    'bushes_4',
                    1.4,
                    true
                ],
                [
                    'bushes_1',
                    1.25,
                    true
                ]
            ].forEach(([n, h, m], v)=>{
                const C = chrysOnTuft(r4, atlas.sprite(n, h, {
                    mirror: m,
                    trace: true
                }), v);
                K['chrysT' + v] = card(C.pts, C.paint);
            });
            [
                [
                    'bushes_1',
                    1.15,
                    false,
                    null
                ],
                [
                    'bushes_4',
                    1.05,
                    false,
                    null
                ],
                [
                    'bushes_4',
                    1.35,
                    true,
                    [
                        0.35,
                        1,
                        1.7
                    ]
                ],
                [
                    'bushes_1',
                    1.3,
                    true,
                    [
                        0.3,
                        1,
                        1.6
                    ]
                ]
            ].forEach(([n, h, m, st], v)=>{
                K['grassT' + v] = spr(atlas, n, h, {
                    mirror: m,
                    trace: true,
                    stretch: st
                });
            });
            [
                [
                    'bushes_5',
                    1.25,
                    false,
                    null
                ],
                [
                    'bushes_7',
                    1.2,
                    false,
                    null
                ],
                [
                    'bushes_5',
                    1.45,
                    true,
                    [
                        0.3,
                        0.75,
                        1.5
                    ]
                ],
                [
                    'bushes_7',
                    1.4,
                    true,
                    [
                        0.3,
                        0.75,
                        1.5
                    ]
                ]
            ].forEach(([n, h, m, st], v)=>{
                K['bloomT' + v] = spr(atlas, n, h, {
                    mirror: m,
                    trace: true,
                    stretch: st
                });
            });
            [
                [
                    'stump_0',
                    0.75,
                    false
                ],
                [
                    'stump_1',
                    0.62,
                    false
                ],
                [
                    'stump_0',
                    0.65,
                    true
                ],
                [
                    'stump_1',
                    0.58,
                    true
                ]
            ].forEach(([n, h, m], v)=>{
                K['stumpT' + v] = spr(atlas, n, h, {
                    mirror: m,
                    trace: true
                });
            });
            [
                [
                    'mossy_log_0',
                    0.5,
                    false
                ],
                [
                    'mossy_log_0',
                    0.45,
                    true
                ]
            ].forEach(([n, h, m], v)=>{
                K['logT' + v] = spr(atlas, n, h, {
                    mirror: m,
                    trace: true
                });
            });
            [
                [
                    'mossy_boulder_1',
                    0.6,
                    false
                ],
                [
                    'mossy_boulder_0',
                    0.52,
                    true
                ]
            ].forEach(([n, h, m], v)=>{
                K['mrockT' + v] = spr(atlas, n, h, {
                    mirror: m,
                    trace: true
                });
            });
            for(let v = 0; v < 3; v++){
                const C = shrubTuft(v);
                K['moundT' + v] = card(C.pts, C.paint);
            }
            for(let v = 0; v < 4; v++){
                const C = asterTuft(v);
                K['daisyT' + v] = card(C.pts, C.paint);
            }
            [
                [
                    'cat_0',
                    1.0,
                    false
                ],
                [
                    'cat_0',
                    0.92,
                    true
                ]
            ].forEach(([n, h, m], v)=>{
                K['catT' + v] = spr(atlas, n, h, {
                    mirror: m,
                    trace: true
                });
            });
            VAR([
                'mountains_rocks_2',
                'mountains_rocks_3',
                'mountains_rocks_4',
                'mountains_rocks_5'
            ], [
                2.3,
                2.7,
                2.5,
                1.7
            ]).forEach(([n, h, m], v)=>{
                K['boulderT' + v] = spr(atlas, n, h, {
                    mirror: m,
                    trace: true,
                    filter: 'saturate(0.45) brightness(0.86)',
                    stretch: v === 1 ? [
                        0.1,
                        1,
                        1.7
                    ] : v === 3 ? [
                        0.1,
                        1,
                        0.6
                    ] : null
                });
            });
            [
                [
                    'mountains_rocks_3',
                    1.8,
                    true
                ],
                [
                    'mountains_rocks_5',
                    1.6,
                    true
                ],
                [
                    'mountains_rocks_2',
                    2.0,
                    true
                ],
                [
                    'mountains_rocks_4',
                    1.7,
                    true
                ]
            ].forEach(([n, h, m], v)=>{
                const S = atlas.sprite(n, h, {
                    mirror: m,
                    trace: true,
                    filter: 'saturate(0.4) brightness(0.8)'
                }), top = Math.max(...S.pts.map((p)=>p[1])), side = v % 2 ? 1 : -1;
                const cap = S.pts.filter(([x, y])=>y > top * 0.78 && x * side > -S.w * 0.05).filter((_, i)=>i % 3 === 0);
                const moss = (k)=>(g)=>cap.forEach(([x, y], i)=>{
                            g.beginPath();
                            g.ellipse(x, y - h * 0.05, h * 0.22 * k * (1 + i % 2 * 0.3), h * 0.15 * k, 0, 0, Math.PI * 2);
                            g.fill();
                        });
                K['mossRockT' + v] = card(S.pts, (P)=>{
                    S.paint(P);
                    P.layer(moss(1), '#6e8240', {
                        lip: 0.5,
                        shadow: 0.5,
                        depth: 0.45
                    });
                    P.layer(moss(0.55), '#8c9c4c', {
                        lip: 0.3,
                        shadow: 0.2,
                        depth: 0.3
                    });
                });
            });
            VAR([
                'fern_0',
                'fern_1'
            ], [
                2.5,
                2.2,
                2.6,
                2.3
            ]).forEach(([n, h, m], v)=>{
                K['fernT' + v] = spr(atlas, n, h, {
                    mirror: m,
                    trace: true,
                    stretch: m ? [
                        0.25,
                        1,
                        1.22
                    ] : null
                });
            });
            VAR([
                'mountains_rocks_6',
                'mountains_rocks_7'
            ], [
                4.4,
                4.1,
                4.8,
                4.2
            ]).forEach(([n, h, m], v)=>{
                K['cattailT' + v] = spr(atlas, n, h, {
                    mirror: m,
                    trace: true,
                    filter: 'saturate(0.55) brightness(0.8) contrast(1.08)'
                });
            });
        }
        for (const v of [
            1,
            2,
            3
        ]){
            const C = cattailCard(v);
            K['cattailT' + v] = card(C.pts, C.paint);
        }
        const DUCK_HEN = 'grayscale(0.55) sepia(1) saturate(0.85) brightness(1.06) contrast(0.92)';
        if (animals) [
            [
                1.75,
                false,
                ''
            ],
            [
                1.68,
                true,
                DUCK_HEN
            ],
            [
                1.9,
                false,
                ''
            ],
            [
                1.58,
                true,
                DUCK_HEN
            ]
        ].forEach(([h, m, fl], v)=>{
            const s = animals.animal('duck', 'float', h, {
                mirror: m,
                ...fl ? {
                    filter: fl
                } : {}
            });
            K['duckT' + v] = {
                pts: s.pts,
                mat: H.printed(s.pts, withRim(s.paint, CREAM, {
                    width: 0.03,
                    own: RIM_OWN
                }), {
                    res: 1,
                    cross: true
                }),
                solid: {
                    h: h * 0.86,
                    hen: !!fl,
                    seed: 880 + v
                }
            };
        });
        for(let v = 0; v < 4; v++){
            const k = [
                1,
                0.9,
                1.1,
                0.95
            ][v], f = v % 2 ? -1 : 1;
            {
                const R = reedRef(q4, v, f), B = reedRef(q4, v, -f, {
                    back: true
                }), Bc = card(B.pts, B.paint, 0.7);
                for (const m of Bc.mat)m.color.multiplyScalar(0.88);
                K['reedT' + v] = {
                    ...card(R.pts, R.paint),
                    back: {
                        pts: Bc.pts,
                        mat: Bc.mat,
                        dx: f * 0.5,
                        dz: 0.6
                    }
                };
            }
            {
                const hT = 4.4 * k * TAIHU_SHAPES[v].kh, G = taihuGeom(q4, hT, {
                    flip: f,
                    shape: v
                }), Gb = taihuGeom(q4, hT * (TAIHU_SHAPES[v].kh < 0.7 ? 0.5 : 0.8), {
                    flip: -f,
                    alt: true
                }), dimTo = (kk)=>(mats)=>{
                        for (const m of mats)m.color.multiplyScalar(kk);
                        return mats;
                    };
                K['taihuT' + v] = {
                    pts: G.pts,
                    holes: G.holes,
                    mat: H.printed(G.pts, rim3(paintTaihuT(PAL, G, v)), {
                        holes: G.holes,
                        res: 0.8
                    }),
                    back: {
                        pts: Gb.pts,
                        holes: Gb.holes,
                        mat: dimTo(0.88)(H.printed(Gb.pts, rim3(paintTaihuT(PAL, Gb, v)), {
                            holes: Gb.holes,
                            res: 0.7
                        })),
                        dx: -f * G.w * 0.14,
                        dz: 0.8
                    }
                };
            }
            {
                const G = lotusGroupGeom(q4, 3.4 * k, {
                    flip: f,
                    pods: 2,
                    v
                }), Gb = {
                    ...G,
                    ...G.back,
                    leaf: null,
                    float: null
                }, Cb = card(lotusGroupOutline(Gb, 'lotusPodT' + v + 'b'), paintLotusGroup(PAL, Gb), 0.7, 0.012);
                K['lotusPodT' + v] = {
                    ...card(lotusGroupOutline(G, 'lotusPodT' + v), paintLotusGroup(PAL, G), 0.8, 0.012),
                    back: {
                        pts: Cb.pts,
                        mat: Cb.mat,
                        dx: 0,
                        dz: 0.5
                    }
                };
            }
            {
                const G = lotusGroupGeom(q4, 3.4 * k, {
                    flip: f,
                    pods: 1,
                    v
                });
                K['wlotusT' + v] = card(lotusGroupOutline(G, 'wlotusT' + v), paintLotusGroup(PAL, G), 0.8, 0.012);
            }
        }
    }
    if (gate3) {
        const r5 = P2.rng(61);
        const q5 = ()=>r5();
        for(let v = 0; v < 4; v++){
            const G = leafPileGeom(q5, v);
            K['leafPileT' + v] = {
                print: (t, x, z, o)=>printLeafPile(t, x, z, G, PAL, o),
                d: G.d
            };
        }
    }
    const EDGE3C = {
        edgeWidth: 0,
        edgeColor: '#4a2e1c',
        keyline: true,
        ink: '#3a291c'
    };
    let seed3c = 900;
    const printed3c = (pts, paint, holes, ppu = 32, back = 'kraft')=>makeCard(pts, {
            paint,
            paper: H.paper,
            seed: seed3c++,
            thickness: 0.08,
            pxPerUnit: ppu,
            effects: 1,
            back,
            holes,
            ...EDGE3C
        }).material;
    if (c3 && atlas) {
        const SIGN = {
            stretch: [
                0.05,
                0.33,
                2
            ]
        };
        const C3 = {
            benchT: [
                [
                    'bench_0',
                    3.0,
                    false,
                    {}
                ],
                [
                    'bench_0',
                    2.8,
                    true,
                    {}
                ],
                [
                    'bench_0',
                    3.2,
                    false,
                    {}
                ],
                [
                    'bench_0',
                    2.9,
                    true,
                    {}
                ]
            ],
            guidepostT: [
                [
                    'guidepost_0',
                    5.0,
                    false,
                    SIGN
                ],
                [
                    'guidepost_1',
                    4.8,
                    false,
                    SIGN
                ],
                [
                    'guidepost_0',
                    5.3,
                    true,
                    SIGN
                ],
                [
                    'guidepost_1',
                    4.6,
                    true,
                    SIGN
                ]
            ]
        };
        const DECOR = {
            benchT: (name, v)=>benchDecor(v),
            guidepostT: (name, v)=>signDecor(name, v)
        };
        const HALO_PX = 3.2;
        for(let v = 0; v < 4; v++){
            const C = lampCard(v);
            K['lampPostT' + v] = {
                pts: C.pts,
                mat: printed3c(C.pts, withRim(shadeRim(C.paint, {}), CREAM, {
                    width: 0.03
                }), null, 40, 'mirror')
            };
        }
        for (const [key, list] of Object.entries(C3)){
            list.forEach(([name, h, mirror, o], v)=>{
                const S = atlas.sprite(name, h, {
                    mirror,
                    trace: true,
                    holes: 0.04,
                    decor: DECOR[key](name, v),
                    ...o
                });
                const paint = withRim(shadeRim(S.paint, {
                    holes: S.holes,
                    width: HALO_PX * S.px
                }), CREAM, {
                    width: 0.03
                });
                K[key + v] = {
                    pts: S.pts,
                    holes: S.holes,
                    mat: printed3c(S.pts, paint, S.holes)
                };
            });
        }
    }
    if (c3) {
        const C3P = {
            pavilion: 'pavilionT',
            stoneLantern: 'stoneLanternT',
            stele: 'steleT',
            paifang: 'paifangT',
            teahouse: 'teahouseT',
            gardenWall: 'gardenWallT',
            boat: 'boatT'
        };
        const card3 = (c)=>({
                pts: c.pts,
                holes: c.holes,
                mat: printed3c(c.pts, withRim(shadeRim(c.paint, {
                    holes: c.holes
                }), CREAM, {
                    width: 0.03
                }), c.holes, c.ppu)
            });
        for (const [kind, key] of Object.entries(C3P)){
            for(let v = 0; v < 4; v++){
                const B = build3c(PAL, kind, v);
                if (c3Skip.includes(kind) || c3Keep[kind] && !c3Keep[kind].includes(v)) {
                    seed3c += B.back ? 2 : 1;
                    continue;
                }
                K[key + v] = card3(B.front);
                if (!B.back) continue;
                const b = card3(B.back);
                for (const m of [].concat(b.mat)){
                    m.color.multiplyScalar(B.back.dim);
                    if (B.back.glow && m.emissive && m.map) {
                        m.emissiveMap = m.map;
                        m.emissive.set(B.back.glowColor);
                        m.emissiveIntensity = B.back.glow;
                        m.needsUpdate = true;
                    }
                }
                K[key + v].back = {
                    ...b,
                    dx: 0,
                    dz: B.back.dz,
                    glow: B.back.glow || 0
                };
            }
        }
    }
    if (d3) {
        ARCH3D.forEach((S, v)=>{
            K['archT' + v] = {
                node: (seed)=>archBridge(PAL, H.paper, v, seed),
                height: S.rise + 1.4,
                span: S.span
            };
        });
        ARCH3D.forEach((S, v)=>(S.prints || []).forEach((_, i)=>{
                K['archT' + v + 'p' + i] = {
                    node: (seed)=>archBridge(PAL, H.paper, v, seed, i),
                    height: S.rise + 1.4,
                    span: S.span
                };
            }));
        SLAB3D.forEach((S, v)=>{
            K['slabT' + v] = {
                node: (seed)=>slabBridge(PAL, H.paper, v, seed),
                height: S.rise + 1,
                span: S.span
            };
        });
        for (const v of [
            0,
            1
        ])K['zigT' + v] = {
            node: (seed)=>zigBridge(PAL, H.paper, v, seed),
            height: ZIG.h + ZIG.railH + 0.6,
            span: ZIG.len
        };
        K.zigRunT0 = {
            node: (seed)=>zigRun(PAL, H.paper, seed),
            height: ZIG.h + ZIG.railH + 0.6,
            span: ZIG.len * ZIG.run
        };
        K.dockT0 = {
            node: (seed)=>dock(PAL, H.paper, 0, seed),
            height: DOCK.boat.canopy[2] + 0.8,
            span: DOCK.len
        };
        K.ferryBoatT0 = {
            node: (seed)=>ferryBoat(PAL, H.paper, seed),
            height: FERRY.canopy.h * (1 + FERRY.canopy.sag) + FERRY.deck,
            span: FERRY.half.len * 2
        };
        K.stopSignT0 = {
            node: (seed)=>{
                const n = stopSign(PAL, H.paper, '花港码头', seed), q = new THREE.Group();
                n.rotation.y = -Math.PI / 2;
                q.add(n);
                q.userData = n.userData;
                return q;
            },
            height: STOP_SIGN.y + STOP_SIGN.step * 4 + STOP_SIGN.pad * 2 + STOP_SIGN.roof[1],
            span: STOP_SIGN.w
        };
        K.stepsT0 = {
            node: (seed)=>stepsPiece(PAL, H.paper, 0, seed),
            height: STEPS.nSolo * STEPS.rise + 0.4,
            span: STEPS.landing
        };
        K.quayRunT0 = {
            node: (seed)=>quayRun(PAL, H.paper, seed),
            height: QUAY.h + QUAY.pier[1] + 0.4,
            span: QUAY.len * 3
        };
        K.rentalT0 = {
            node: (seed)=>rental(PAL, H.paper, 0, seed),
            height: RENTAL.sign[0] + RENTAL.sign[2] + 0.3,
            span: RENTAL.n * RENTAL.gap + RENTAL.signOff
        };
        K.leifengT0 = {
            node: (seed)=>leifeng(PAL, H.paper, seed),
            height: leifengHeight(),
            span: 2 * LEIFENG.base.a
        };
        K.santanT0 = {
            node: (seed)=>santanRow(PAL, H.paper, seed),
            height: SANTAN.h,
            span: 2 * SANTAN_ROW
        };
        K.jingciT0 = {
            node: (seed)=>jingciHall(PAL, H.paper, seed),
            height: jingciHeight(),
            span: 2 * JINGCI.base.hw
        };
        K.belltowerT0 = {
            node: (seed)=>bellTower(PAL, H.paper, seed),
            height: bellTowerHeight(),
            span: 2 * BELLTOWER.base.hw
        };
        K.pinghuT0 = {
            node: (seed)=>pinghu(PAL, H.paper, seed, {}, build3c),
            height: PINGHU.h + 8.8,
            span: 2 * PINGHU.hw
        };
        K.hexPavilionT0 = {
            node: (seed)=>hexPavilion(PAL, H.paper, seed),
            height: hexPavilionHeight(),
            span: 2 * QY_PAV.roof.r
        };
        K.lotusPondT0 = {
            node: (seed)=>lotusPond(PAL, H.paper, seed),
            height: LOTUS_POND.stalk[1] + 1.4,
            span: LOTUS_POND.w
        };
        K.koiPondT0 = {
            node: (seed)=>koiPond(PAL, H.paper, seed),
            height: KOI_POND.rail.h + 0.6,
            span: KOI_POND.w
        };
        K.willowCorridorT0 = {
            node: (seed)=>willowCorridor(PAL, H.paper, seed),
            height: CORRIDOR.willow.h,
            span: 2 * (CORRIDOR.hl + CORRIDOR.willow.out + CORRIDOR.willow.r)
        };
        K.qianwangT0 = {
            node: (seed)=>qianwangCi(PAL, H.paper, seed, {}, build3c),
            height: qianwangHeight(),
            span: 2 * QIANWANG.base.hw
        };
        K.yongjinT0 = {
            node: (seed)=>yongjinGate(PAL, H.paper, seed),
            height: yongjinHeight(),
            span: 2 * YONGJIN.hw
        };
        K.farBaoshiT0 = {
            node: (seed)=>farVista(PAL, H.paper, 'baochu', seed),
            height: farVistaHeight('baochu'),
            span: FAR.catalog.width * FAR.catalog.scale
        };
        K.farXizhaoT0 = {
            node: (seed)=>farVista(PAL, H.paper, 'leifeng', seed),
            height: farVistaHeight('leifeng'),
            span: FAR.catalog.width * FAR.catalog.scale
        };
        for (const k of Object.keys(ISLE_MAKE))K[k + 'IsleT0'] = {
            node: (seed)=>ISLE_MAKE[k](PAL, H.paper, seed, {}),
            height: isleHeights[k](),
            span: ({
                lions: 9,
                moonwall: 15,
                wan: 16
            })[k] || 11
        };
        for (const k of Object.keys(ISLET_MAKE))K[k + 'IsletT0'] = {
            node: (seed)=>ISLET_MAKE[k](PAL, H.paper, seed, {}),
            height: isletHeights[k](),
            span: ({
                huxin: 13,
                yunshui: 13,
                paifang: 9,
                yiyun: 9
            })[k] || 7
        };
        HOUSES.forEach((S, v)=>{
            K['houseT' + v] = {
                node: (seed)=>lakeHouse(PAL, H.paper, seed, {}, v),
                height: houseHeight(v),
                span: 2 * houseFoot(v)[0]
            };
        });
        for (const v of [
            0,
            2,
            3
        ])K['wallT' + v] = {
            node: (seed)=>gardenWallSolid(PAL, H.paper, seed, {}, v),
            height: wallHeight(v),
            span: 2 * wallFoot(v)[0]
        };
        for(let v = 0; v < 4; v++)K['seatT' + v] = {
            node: (seed)=>benchSolid(PAL, H.paper, seed, {}, v),
            height: benchHeight(),
            span: 2 * SEAT.hw[v]
        };
        K.fountainT0 = {
            node: (seed)=>fountain(PAL, H.paper, seed),
            height: FOUNTAIN.mid.h,
            span: 2 * FOUNTAIN.r
        };
        K.crowdT0 = {
            node: (seed)=>crowd(PAL, H.paper, seed),
            height: 3.6,
            span: CROWD.span
        };
    }
    return K;
}
export const NEW_TREES = [
    [
        'tallow',
        6.6
    ],
    [
        'shan',
        10.4
    ],
    [
        'luan',
        7.4
    ],
    [
        'furong',
        3.5
    ],
    [
        'peach',
        5.2
    ]
];
export const LIBRARY = [
    {
        id: 'willow',
        turn: 24,
        name: '垂柳',
        group: '3a',
        type: '十字插片',
        gap: 9,
        variants: [
            'willowT0',
            'willowT1',
            'willowT2',
            'willowT3'
        ],
        h: [
            7,
            10
        ],
        status: '关卡3重做'
    },
    {
        id: 'maple',
        turn: 26,
        name: '红枫',
        group: '3a',
        type: '十字插片',
        gap: 9.5,
        variants: [
            'mapleT0',
            'mapleT1',
            'mapleT2',
            'mapleT3'
        ],
        h: [
            7.4,
            11
        ],
        status: '关卡3重做'
    },
    {
        id: 'ginkgo',
        name: '银杏',
        group: '3a',
        type: '十字插片',
        gap: 7.5,
        variants: [
            'ginkgoT0',
            'ginkgoT1',
            'ginkgoT2',
            'ginkgoT3'
        ],
        h: [
            7.0,
            10.2
        ],
        status: '关卡3重做'
    },
    {
        id: 'camphor',
        turn: 24,
        name: '樟树',
        group: '3a',
        type: '十字插片',
        gap: 10.5,
        variants: [
            'camphorT0',
            'camphorT1',
            'camphorT2',
            'camphorT3'
        ],
        h: [
            4.3,
            6.8
        ],
        status: '关卡3重做'
    },
    {
        id: 'plane',
        name: '悬铃木',
        group: '3a',
        type: '十字插片',
        gap: 8,
        variants: [
            'planeT0',
            'planeT1',
            'planeT2',
            'planeT3'
        ],
        h: [
            7.6,
            10.6
        ],
        status: '关卡3重做'
    },
    {
        id: 'osmanthus',
        name: '桂树',
        group: '3a',
        type: '十字插片',
        gap: 6.5,
        variants: [
            'osmanthusT0',
            'osmanthusT1',
            'osmanthusT2',
            'osmanthusT3'
        ],
        h: [
            5.0,
            7.2
        ],
        status: '关卡3重做'
    },
    {
        id: 'tallow',
        name: '乌桕',
        group: '3a',
        type: '十字插片',
        gap: 8.5,
        variants: [
            'tallowT0',
            'tallowT1',
            'tallowT2',
            'tallowT3'
        ],
        h: [
            5.4,
            7.8
        ],
        status: '出口第7轮'
    },
    {
        id: 'shan',
        name: '水杉',
        group: '3a',
        type: '十字插片',
        gap: 6,
        variants: [
            'shanT0',
            'shanT1',
            'shanT2',
            'shanT3'
        ],
        h: [
            8.6,
            12.2
        ],
        status: '出口第7轮'
    },
    {
        id: 'luan',
        name: '栾树',
        group: '3a',
        type: '十字插片',
        gap: 8.5,
        variants: [
            'luanT0',
            'luanT1',
            'luanT2',
            'luanT3'
        ],
        h: [
            6.0,
            8.8
        ],
        status: '出口第7轮'
    },
    {
        id: 'furong',
        name: '木芙蓉',
        group: '3a',
        type: '十字插片',
        gap: 5.5,
        variants: [
            'furongT0',
            'furongT1',
            'furongT2',
            'furongT3'
        ],
        h: [
            2.5,
            4.2
        ],
        status: '出口第7轮'
    },
    {
        id: 'peach',
        name: '桃',
        group: '3a',
        type: '十字插片',
        gap: 7,
        variants: [
            'peachT0',
            'peachT1',
            'peachT2',
            'peachT3'
        ],
        h: [
            3.6,
            6.2
        ],
        status: '按实景排树 12-25'
    },
    {
        id: 'bamboo',
        name: '竹',
        group: '3a',
        type: '十字插片',
        gap: 7,
        variants: [
            'bambooT0',
            'bambooT1',
            'bambooT2',
            'bambooT3'
        ],
        h: [
            9.8,
            12.8
        ],
        status: '关卡3重做'
    },
    {
        id: 'mound',
        name: '灌木丛',
        group: '3b',
        type: '单卡片（图集）',
        variants: [
            'moundT0',
            'moundT1',
            'moundT2',
            'moundT3'
        ],
        gap: 7.5,
        h: [
            1.6,
            2.4
        ],
        status: '关卡3·图集'
    },
    {
        id: 'taihu',
        name: '太湖石',
        group: '3b',
        type: '叠层卡片',
        variants: [
            'taihuT0',
            'taihuT1',
            'taihuT2',
            'taihuT3'
        ],
        gap: 5.5,
        h: [
            2.2,
            6.2
        ],
        status: '关卡3重做'
    },
    {
        id: 'chrys',
        name: '菊丛',
        group: '3b',
        type: '单卡片（图集草丛 + 程序菊头）',
        variants: [
            'chrysT0',
            'chrysT1',
            'chrysT2',
            'chrysT3'
        ],
        gap: 7,
        h: [
            2.0,
            3.2
        ],
        status: '关卡3·图集'
    },
    {
        id: 'reed',
        name: '芦苇',
        group: '3b',
        type: '扇形卡片',
        variants: [
            'reedT0',
            'reedT1',
            'reedT2',
            'reedT3'
        ],
        gap: 7,
        h: [
            4.6,
            7.2
        ],
        status: '关卡3重做'
    },
    {
        id: 'lotusPod',
        name: '莲蓬群',
        group: '3b',
        type: '单卡片',
        variants: [
            'lotusPodT0',
            'lotusPodT1',
            'lotusPodT2',
            'lotusPodT3'
        ],
        gap: 5,
        h: [
            2.6,
            4.2
        ],
        status: '关卡3重做',
        water: true
    },
    {
        id: 'wlotus',
        name: '残荷群',
        group: '3b',
        type: '单卡片',
        variants: [
            'wlotusT0',
            'wlotusT1',
            'wlotusT2',
            'wlotusT3'
        ],
        gap: 5.5,
        h: [
            2.6,
            4.2
        ],
        status: '关卡3重做',
        water: true
    },
    {
        id: 'duck',
        name: '野鸭',
        group: '3b',
        type: '单卡片（图集·浮水）',
        variants: [
            'duckT0',
            'duckT1',
            'duckT2',
            'duckT3'
        ],
        gap: 4.5,
        h: [
            1.2,
            2.1
        ],
        status: '关卡3·图集',
        water: true
    },
    {
        id: 'boulder',
        name: '岸石',
        group: '3b',
        type: '单卡片（图集）',
        variants: [
            'boulderT0',
            'boulderT1',
            'boulderT2',
            'boulderT3'
        ],
        gap: 6,
        h: [
            1.6,
            2.8
        ],
        status: '关卡3·图集'
    },
    {
        id: 'bloom',
        name: '花丛',
        group: '3b',
        type: '单卡片（图集）',
        variants: [
            'bloomT0',
            'bloomT1',
            'bloomT2',
            'bloomT3'
        ],
        gap: 4,
        h: [
            1.15,
            1.5
        ],
        status: '出口第3轮·图集'
    },
    {
        id: 'stump',
        name: '树桩',
        group: '3b',
        type: '单卡片（图集）',
        variants: [
            'stumpT0',
            'stumpT1',
            'stumpT2',
            'stumpT3'
        ],
        gap: 4,
        h: [
            0.55,
            0.78
        ],
        status: '出口第6轮·图集'
    },
    {
        id: 'log',
        name: '苔木',
        group: '3b',
        type: '单卡片（图集）',
        variants: [
            'logT0',
            'logT1'
        ],
        gap: 4,
        h: [
            0.42,
            0.53
        ],
        status: '出口第6轮·图集'
    },
    {
        id: 'mrock',
        name: '矮苔石',
        group: '3b',
        type: '单卡片（图集）',
        variants: [
            'mrockT0',
            'mrockT1'
        ],
        gap: 4,
        h: [
            0.5,
            0.63
        ],
        status: '出口第6轮·图集'
    },
    {
        id: 'daisy',
        name: '野菊',
        group: '3b',
        type: '单卡片（图集）',
        variants: [
            'daisyT0',
            'daisyT1',
            'daisyT2',
            'daisyT3'
        ],
        gap: 4,
        h: [
            0.9,
            1.4
        ],
        status: '出口第6轮·图集'
    },
    {
        id: 'cat',
        name: '湖边的猫',
        group: '3b',
        type: '单卡片（图集）',
        variants: [
            'catT0',
            'catT1'
        ],
        gap: 4,
        h: [
            0.88,
            1.04
        ],
        status: '出口第6轮·图集'
    },
    {
        id: 'fern',
        name: '蕨丛',
        group: '3b',
        type: '单卡片（图集）',
        variants: [
            'fernT0',
            'fernT1',
            'fernT2',
            'fernT3'
        ],
        gap: 5.5,
        h: [
            2.0,
            3.2
        ],
        status: '关卡3·图集'
    },
    {
        id: 'mossRock',
        name: '苔石',
        group: '3b',
        type: '单卡片（图集）',
        variants: [
            'mossRockT0',
            'mossRockT1',
            'mossRockT2',
            'mossRockT3'
        ],
        gap: 5,
        h: [
            1.4,
            2.4
        ],
        status: '关卡3·图集'
    },
    {
        id: 'leafPile',
        name: '落叶堆',
        group: '3b',
        type: '地面印花',
        print: true,
        variants: [
            'leafPileT0',
            'leafPileT1',
            'leafPileT2',
            'leafPileT3'
        ],
        gap: 6.5,
        d: [
            2.4,
            6.0
        ],
        status: '关卡3·通过（用户收下）'
    },
    {
        id: 'bench',
        name: '长椅',
        group: '3c1',
        type: '单卡片（图集·镂空）',
        variants: [
            'benchT0',
            'benchT1',
            'benchT2',
            'benchT3'
        ],
        gap: 7.5,
        h: [
            2.6,
            3.8
        ],
        status: '关卡3·图集'
    },
    {
        id: 'lampPost',
        name: '路灯',
        group: '3c1',
        type: '单卡片（程序画）',
        variants: [
            'lampPostT0',
            'lampPostT1',
            'lampPostT2',
            'lampPostT3'
        ],
        gap: 8,
        h: [
            6.0,
            7.4
        ],
        status: '关卡3·图集'
    },
    {
        id: 'guidepost',
        name: '路牌',
        group: '3c1',
        type: '单卡片（图集）',
        variants: [
            'guidepostT0',
            'guidepostT1',
            'guidepostT2',
            'guidepostT3'
        ],
        gap: 6.5,
        h: [
            4.4,
            5.6
        ],
        status: '关卡3·图集'
    },
    {
        id: 'pavilion',
        name: '亭子',
        group: '3c2',
        type: '单卡 + 后卡（程序画·柱间剪穿）',
        variants: [
            'pavilionT0',
            'pavilionT1',
            'pavilionT2',
            'pavilionT3'
        ],
        gap: 9,
        h: [
            6.0,
            7.4
        ],
        status: '关卡3·程序画'
    },
    {
        id: 'stoneLantern',
        name: '石灯笼',
        group: '3c2',
        type: '单卡片（程序画）',
        variants: [
            'stoneLanternT0',
            'stoneLanternT1',
            'stoneLanternT2',
            'stoneLanternT3'
        ],
        gap: 5.5,
        h: [
            4.4,
            5.6
        ],
        status: '关卡3·程序画'
    },
    {
        id: 'stele',
        name: '石碑',
        group: '3c2',
        type: '单卡片（程序画）',
        variants: [
            'steleT0',
            'steleT1',
            'steleT2',
            'steleT3'
        ],
        gap: 5.5,
        h: [
            4.0,
            5.2
        ],
        status: '关卡3·程序画'
    },
    {
        id: 'paifang',
        name: '牌坊',
        group: '3c2',
        type: '单卡片（程序画·门洞剪穿）',
        variants: [
            'paifangT0',
            'paifangT1',
            'paifangT2',
            'paifangT3'
        ],
        gap: 11,
        h: [
            7.0,
            8.8
        ],
        status: '关卡3·程序画'
    },
    {
        id: 'teahouse',
        name: '茶室',
        group: '3c2',
        type: '单卡片（程序画·门洞剪穿）',
        variants: [
            'teahouseT0',
            'teahouseT1',
            'teahouseT2',
            'teahouseT3'
        ],
        gap: 11.5,
        h: [
            6.2,
            7.4
        ],
        status: '关卡3·程序画'
    },
    {
        id: 'gardenWall',
        name: '粉墙漏窗',
        group: '3c2',
        type: '单卡片（程序画·漏窗剪穿）',
        variants: [
            'gardenWallT0',
            'gardenWallT1',
            'gardenWallT2',
            'gardenWallT3'
        ],
        gap: 11,
        h: [
            4.2,
            6.6
        ],
        status: '关卡3·程序画'
    },
    {
        id: 'archBridge',
        name: '石拱桥（苏堤桥 / 断桥）',
        group: '3d',
        type: '搭建（可走桥面 + 内倾侧板 + 焦墨衬底 + 拱洞暗衬）',
        variants: [
            'archT0',
            'archT1'
        ],
        gap: 20,
        w: 18,
        h: [
            4.6,
            6.6
        ],
        status: '关卡3·搭建',
        water: true
    },
    {
        id: 'sudiPrints',
        name: '苏堤桥印刷变体',
        group: '3d',
        type: '搭建（同形 3 套栏板印刷）',
        variants: [
            'archT0p0',
            'archT0p1',
            'archT0p2'
        ],
        gap: 20,
        w: 27,
        h: [
            4.6,
            6.6
        ],
        status: '关卡3·搭建',
        water: true
    },
    {
        id: 'xilingBridge',
        name: '石拱桥（西泠桥）',
        group: '3d',
        type: '搭建（长引坡）',
        variants: [
            'archT2'
        ],
        gap: 20,
        w: 72,
        h: [
            6.8,
            9.2
        ],
        status: '关卡3·搭建',
        water: true
    },
    {
        id: 'slabBridge',
        name: '平板桥（长桥）',
        group: '3d',
        type: '搭建（平桥面 + 石墩水口 + 两端引坡桥台）',
        variants: [
            'slabT0',
            'slabT1'
        ],
        gap: 22,
        w: 21,
        h: [
            2.4,
            3.8
        ],
        status: '关卡3·搭建',
        water: true
    },
    {
        id: 'zigBridge',
        name: '曲桥（曲院风荷）',
        group: '3d',
        type: '搭建（折线分段：低平石板 + 短墩 + 矮栏，拐角断栏）',
        variants: [
            'zigRunT0'
        ],
        gap: 15,
        w: 34,
        h: [
            1.2,
            2.4
        ],
        status: '关卡3·搭建',
        water: true
    },
    {
        id: 'dock',
        name: '码头（石埠头 + 手划船）',
        group: '3d',
        type: '搭建（墩托平台 + 下水石阶 + 系船桩 + 手划船）',
        variants: [
            'dockT0'
        ],
        gap: 14,
        w: 14,
        h: [
            1.6,
            2.9
        ],
        status: '关卡3·搭建',
        water: true
    },
    {
        id: 'ferryBoat',
        name: '环湖游船（摇橹船）',
        group: '3d',
        type: '搭建（折段船帮 + 舱板 + 拱篷 + 长凳 + 灯笼 + 船尾摇橹船夫）',
        variants: [
            'ferryBoatT0'
        ],
        gap: 14,
        w: 14,
        h: [
            4.8,
            6.0
        ],
        status: '第二批·搭建',
        water: true
    },
    {
        id: 'stopSign',
        name: '游船码头站牌',
        group: '3d',
        type: '搭建（折管立柱 + 双面竖牌 + 小雨檐）',
        variants: [
            'stopSignT0'
        ],
        gap: 8,
        w: 6,
        h: [
            5.0,
            6.4
        ],
        status: '第二批·搭建'
    },
    {
        id: 'steps',
        name: '台阶（石阶）',
        group: '3d',
        type: '搭建（踏面 + 立面 + 斜颊 + 落脚平台）',
        variants: [
            'stepsT0'
        ],
        gap: 10,
        w: 8,
        h: [
            1.0,
            1.9
        ],
        status: '关卡3·搭建'
    },
    {
        id: 'quay',
        name: '城市驳岸（条石岸墙 + 下水石阶）',
        group: '3d',
        type: '搭建（实心条石墙 + 压顶条石 + 接头石垛，折线分段）',
        variants: [
            'quayRunT0'
        ],
        gap: 15,
        w: 34,
        h: [
            0.8,
            1.6
        ],
        status: '关卡3·搭建',
        water: true
    },
    {
        id: 'rental',
        name: '租车点（车桩 + 公共自行车 + 站牌）',
        group: '3d',
        type: '盒子（车桩）+ 十字插片（自行车）+ 立牌',
        variants: [
            'rentalT0'
        ],
        gap: 10,
        w: 8,
        h: [
            3.8,
            4.8
        ],
        status: '关卡3·搭建'
    },
    {
        id: 'leifeng',
        name: '雷峰塔',
        group: '3e',
        type: '搭建（八角五层环形面片：塔身 + 出檐 + 攒尖顶 + 塔刹，白石台基）',
        variants: [
            'leifengT0'
        ],
        gap: 12,
        w: 14,
        h: [
            16,
            19.5
        ],
        close: {
            dist: 52,
            y: 8.5
        },
        status: '关卡3·地标'
    },
    {
        id: 'santan',
        name: '三潭（三座一组）',
        group: '3e',
        type: '搭建（石座 + 十面石球开 5 孔 + 檐顶 + 葫芦尖）',
        variants: [
            'santanT0'
        ],
        gap: 12,
        w: 24,
        h: [
            6.0,
            7.0
        ],
        doll: [
            -4.5,
            0
        ],
        status: '关卡3·地标',
        water: true,
        ownRipple: true
    },
    {
        id: 'jingci',
        name: '净慈寺大殿',
        group: '3e2',
        type: '搭建（石台基 + 黄墙殿身 + 重檐歇山顶）',
        variants: [
            'jingciT0'
        ],
        gap: 12,
        w: 20,
        h: [
            10.5,
            13
        ],
        close: {
            dist: 42,
            y: 5
        },
        status: '关卡3·地标'
    },
    {
        id: 'belltower',
        name: '净慈寺钟楼',
        group: '3e2',
        type: '搭建（方形两层：下层拱门 + 上层剪穿拱窗内挂立体铜钟 + 歇山顶）',
        variants: [
            'belltowerT0'
        ],
        gap: 12,
        w: 12,
        h: [
            10.4,
            13
        ],
        close: {
            dist: 38,
            y: 5.5
        },
        status: '关卡3·地标'
    },
    {
        id: 'pinghu',
        name: '平湖秋月',
        group: '3e2',
        type: '搭建（贴水石平台 + 三面矮石栏 + 程序亭 + 御碑 + 石灯）',
        variants: [
            'pinghuT0'
        ],
        gap: 12,
        w: 18,
        h: [
            8.0,
            10.0
        ],
        close: {
            dist: 40,
            y: 3.5
        },
        doll: [
            -9.5,
            -8
        ],
        status: '关卡3·地标',
        water: true,
        ownRipple: true
    },
    {
        id: 'hexPavilion',
        name: '曲院风荷·六角亭',
        group: '3e3',
        type: '搭建（石台 + 6 朱柱 + 剪穿挂落 + 美人靠 + 凹曲攒尖顶 + 翘角 + 宝顶）',
        variants: [
            'hexPavilionT0'
        ],
        gap: 12,
        w: 12,
        h: [
            9.0,
            10.2
        ],
        close: {
            dist: 34,
            y: 4
        },
        status: '关卡3·地标'
    },
    {
        id: 'lotusPond',
        name: '曲院风荷·荷塘',
        group: '3e3',
        type: '搭建（贴水印刷的残荷叶 + 细茎斜托的立叶 + 莲蓬）',
        variants: [
            'lotusPondT0'
        ],
        gap: 12,
        w: 18,
        h: [
            2.4,
            4.6
        ],
        close: {
            dist: 30,
            y: 1.5
        },
        status: '关卡3·地标',
        water: true,
        ownRipple: true
    },
    {
        id: 'koiPond',
        name: '花港观鱼·红鱼池',
        group: '3e3',
        type: '搭建（贴水印刷的湖石岸、池水、成群锦鲤 + 远侧一道矮石栏）',
        variants: [
            'koiPondT0'
        ],
        gap: 12,
        w: 12,
        h: [
            1.0,
            2.2
        ],
        close: {
            dist: 26,
            y: 1
        },
        status: '关卡3·出口修补',
        water: true,
        ownRipple: true
    },
    {
        id: 'willowCorridor',
        name: '柳浪闻莺·柳廊',
        group: '3e3',
        type: '搭建（石台 + 两排朱柱 + 弧形挂落 + 两坡瓦顶 + 红灯笼 + 两株十字插片垂柳，和湖里的垂柳同一套造型）',
        variants: [
            'willowCorridorT0'
        ],
        gap: 12,
        w: 16,
        h: [
            10.0,
            12.2
        ],
        close: {
            dist: 40,
            y: 4
        },
        status: '关卡3·地标'
    },
    {
        id: 'qianwang',
        name: '钱王祠',
        group: '3e3',
        type: '搭建（石台基 + 黄墙三间祠 + 单檐歇山顶）+ 牌坊卡 + 两根灯笼杆',
        variants: [
            'qianwangT0'
        ],
        gap: 12,
        w: 16,
        h: [
            7.6,
            9.4
        ],
        close: {
            dist: 52,
            y: 3
        },
        status: '关卡3·地标'
    },
    {
        id: 'yongjin',
        name: '涌金门',
        group: '3e3',
        type: '搭建（青砖城墙 + 轮廓垛口 + 剪穿拱门 + 石匾 + 城楼歇山顶）',
        variants: [
            'yongjinT0'
        ],
        gap: 14,
        w: 20,
        h: [
            13.6,
            15.4
        ],
        close: {
            dist: 62,
            y: 6
        },
        status: '关卡3·地标'
    },
    {
        id: 'fountain',
        name: '湖滨·音乐喷泉',
        group: '3e3',
        type: '搭建（贴水水池印刷 + 7 根十字直水柱（中间一根最高）+ 柱顶一把散开的圆水珠 + 两个方向落回水面的水带 + 柱根一圈泡沫）',
        variants: [
            'fountainT0'
        ],
        gap: 12,
        w: 12,
        h: [
            8.0,
            9.4
        ],
        close: {
            dist: 34,
            y: 3
        },
        status: '关卡3·地标',
        water: true,
        ownRipple: true
    },
    {
        id: 'crowd',
        name: '湖滨·人群',
        group: '3e3',
        type: '一人一张卡 + 折面发片（8 人，高矮、衣色、发色不一，举亮屏手机）',
        variants: [
            'crowdT0'
        ],
        gap: 12,
        w: 11,
        h: [
            3.4,
            4.4
        ],
        close: {
            dist: 26,
            y: 2
        },
        status: '关卡3·地标'
    },
    {
        id: 'farBaoshi',
        name: '远山·宝石山 + 保俶塔',
        group: '3f',
        type: '分层平片（三层山脊 + 峰顶砖塔平卡；样品册里缩到 0.3、山收窄）',
        variants: [
            'farBaoshiT0'
        ],
        gap: 30,
        w: 46,
        h: [
            18,
            26
        ],
        close: {
            dist: 60,
            y: 7
        },
        status: '关卡3·远山'
    },
    {
        id: 'farXizhao',
        name: '远山·夕照山 + 雷峰塔',
        group: '3f',
        type: '分层平片（三层山脊 + 山顶五层宽檐塔平卡；样品册里缩到 0.3、山收窄）',
        variants: [
            'farXizhaoT0'
        ],
        gap: 30,
        w: 46,
        h: [
            14,
            22
        ],
        close: {
            dist: 60,
            y: 7
        },
        status: '关卡3·远山'
    },
    {
        id: 'seat',
        name: '路边长椅（立体）',
        group: '3e3',
        type: '搭建（侧架 + 三条座板 + 带花板的靠背 + 扶手）',
        variants: [
            'seatT0',
            'seatT1',
            'seatT2',
            'seatT3'
        ],
        gap: 7.5,
        h: [
            2.4,
            3.2
        ],
        close: {
            dist: 30,
            y: 1.4
        },
        status: '用户 12-24 要求·待用户看'
    },
    {
        id: 'wall',
        name: '园林粉墙（立体）',
        group: '3e3',
        type: '搭建（石勒脚 + 厚墙身，漏窗 / 月洞门挖穿 + 两坡瓦墙帽 + 厚脊）',
        variants: [
            'wallT0',
            'wallT2',
            'wallT3'
        ],
        gap: 12,
        h: [
            4.0,
            6.0
        ],
        close: {
            dist: 46,
            y: 2.4
        },
        status: '用户 12-24 要求·待用户看'
    },
    {
        id: 'house',
        name: '湖边民居（立体）',
        group: '3e3',
        type: '搭建（石台基 + 四面粉墙 + 两坡瓦顶；马头墙、二层、侧屋；门窗关着，不可进）',
        variants: [
            'houseT2',
            'houseT3',
            'houseT4',
            'houseT5'
        ],
        gap: 11.5,
        w: 9,
        h: [
            6.0,
            10.5
        ],
        close: {
            dist: 58,
            y: 3
        },
        status: '出口第7轮·待用户看'
    },
    {
        id: 'tearoom',
        name: '湖边茶室（立体）',
        group: '3e3',
        type: '搭建（石台基 + 四面墙 + 歇山瓦顶；檐廊、茶楼、匾、茶旗；门窗关着，不可进）',
        variants: [
            'houseT0',
            'houseT1'
        ],
        gap: 13,
        w: 10,
        h: [
            7.0,
            13
        ],
        close: {
            dist: 52,
            y: 3
        },
        status: '出口第7轮·待用户看'
    },
    {
        id: 'shop',
        name: '沿路店家（立体）',
        group: '3e3',
        type: '搭建（石台基 + 两层楼 + 歇山瓦顶；副楼、敞廊、朱栏、大匾；门窗关着，不可进）',
        variants: [
            'houseT6',
            'houseT7'
        ],
        gap: 20,
        w: 19,
        h: [
            10,
            17
        ],
        close: {
            dist: 74,
            y: 5
        },
        status: '用户 12-24 要求·待用户看'
    },
    {
        id: 'shopTea',
        name: '沿路茶馆酒楼（立体）',
        group: '3e3',
        type: '搭建（湖畔居两家分店、闻莺馆、涌金楼）',
        variants: [
            'houseT8',
            'houseT9',
            'houseT10',
            'houseT11'
        ],
        gap: 17,
        w: 14,
        h: [
            7,
            15
        ],
        close: {
            dist: 92,
            y: 4
        },
        status: '用户 12-24 要求·待用户看'
    },
    {
        id: 'shopHotel',
        name: '湖滨饭店门面（立体）',
        group: '3e3',
        type: '搭建（大华饭店、湖滨28、华侨饭店）',
        variants: [
            'houseT12',
            'houseT13',
            'houseT14'
        ],
        gap: 20,
        w: 17,
        h: [
            8,
            15
        ],
        close: {
            dist: 92,
            y: 4
        },
        status: '用户 12-24 要求·待用户看'
    },
    {
        id: 'shopStall',
        name: '街边小铺（立体）',
        group: '3e3',
        type: '搭建（伞、扇、糕点、书画、茶叶；敞开的柜台 + 布篷 + 门口立体的货）',
        variants: [
            'houseT15',
            'houseT16',
            'houseT17',
            'houseT18',
            'houseT19'
        ],
        gap: 9,
        w: 7,
        h: [
            5,
            8.5
        ],
        close: {
            dist: 66,
            y: 3
        },
        status: '用户 12-24 要求·待用户看'
    },
    {
        id: 'islePavilion',
        name: '三潭印月·亭（开网亭、亭亭亭、御碑亭、我心相印亭）',
        group: '3e3',
        type: '搭建（石台 + 柱 + 挂落 + 凹曲攒尖顶；御碑亭里立碑）',
        variants: [
            'kaiwangIsleT0',
            'tingtingIsleT0',
            'steleIsleT0',
            'xinIsleT0'
        ],
        gap: 13,
        w: 11,
        h: [
            7.0,
            11.2
        ],
        close: {
            dist: 60,
            y: 4
        },
        status: '第三批·待用户看'
    },
    {
        id: 'isleWan',
        name: '三潭印月·万字亭',
        group: '3e3',
        type: '搭建（卍字形台基、柱和屋顶）',
        variants: [
            'wanIsleT0'
        ],
        gap: 18,
        w: 16,
        h: [
            7.5,
            10.2
        ],
        close: {
            dist: 52,
            y: 4
        },
        status: '第三批·待用户看'
    },
    {
        id: 'isleStones',
        name: '三潭印月·九狮石、竹径通幽月洞门',
        group: '3e3',
        type: '搭建（湖石叠片；粉墙黛瓦开月洞门）',
        variants: [
            'lionsIsleT0',
            'moonwallIsleT0'
        ],
        gap: 16,
        w: 14,
        h: [
            4.0,
            7.0
        ],
        close: {
            dist: 52,
            y: 2.6
        },
        status: '第三批·待用户看'
    },
    {
        id: 'isletHuxin',
        name: '湖心亭（重檐方亭、石牌坊、虫二碑）',
        group: '3e3',
        type: '搭建（方台基 + 一圈朱柱 + 四面格扇 + 下檐 + 歇山金瓦顶；四柱三间石牌坊；两面刻字的石碑）',
        variants: [
            'huxinIsletT0',
            'paifangIsletT0',
            'chongerIsletT0'
        ],
        gap: 14,
        w: 12,
        h: [
            3.4,
            11.6
        ],
        close: {
            dist: 64,
            y: 4
        },
        status: '第三批·待用户看'
    },
    {
        id: 'isletRuan',
        name: '阮公墩（忆芸亭、云水居、茅舍、题刻太湖石）',
        group: '3e3',
        type: '搭建（树皮圆笠顶六角亭；竹墙草顶的房子；题字大石和折面湖石）',
        variants: [
            'yiyunIsletT0',
            'yunshuiIsletT0',
            'maosheIsletT0',
            'huanbiIsletT0'
        ],
        gap: 13,
        w: 12,
        h: [
            3.0,
            8.0
        ],
        close: {
            dist: 64,
            y: 3.4
        },
        status: '第三批·待用户看'
    },
    {
        id: 'xianxian',
        name: '三潭印月·先贤祠（立体）',
        group: '3e3',
        type: '搭建（石台基 + 三间厅堂 + 前廊 + 歇山瓦顶；门窗关着，不可进）',
        variants: [
            'houseT20'
        ],
        gap: 16,
        w: 13,
        h: [
            7.0,
            10.2
        ],
        close: {
            dist: 58,
            y: 3.5
        },
        status: '第三批·待用户看'
    },
    {
        id: 'boat',
        name: '游船',
        group: '3c2',
        type: '单卡片（程序画·浮水）',
        variants: [
            'boatT0',
            'boatT1',
            'boatT2',
            'boatT3'
        ],
        gap: 9,
        h: [
            2.9,
            4.2
        ],
        status: '关卡3·程序画',
        water: true
    },
    {
        id: 'cattail',
        name: '香蒲',
        group: '3b',
        type: '单卡片（图集）',
        variants: [
            'cattailT0',
            'cattailT1',
            'cattailT2',
            'cattailT3'
        ],
        gap: 5.5,
        h: [
            3.6,
            5.2
        ],
        status: '关卡3·图集',
        water: true
    }
];
const ENTRY_OF = new Map();
for (const e of LIBRARY)for (const v of e.variants)ENTRY_OF.set(v, e);
export const entryOf = (k)=>ENTRY_OF.get(k) || null;
export function placeKind(H, K, k, { x, z, scale = 1, sway = 0, side = 1, extra = 0, nodes = null } = {}) {
    const Kd = K[k];
    if (!Kd || Kd.print) throw new Error(`placeKind：${k} 不是立卡件`);
    if (Kd.node) {
        const phi0 = Math.atan2(H.camera.position.x - x, H.camera.position.z - z);
        const main = H.popup(null, null, {
            node: Kd.node(Math.round(x * 13 + z * 7)),
            height: Kd.height,
            x,
            z,
            yaw: phi0 + Math.PI / 2 + extra,
            self: true,
            level: true
        });
        if (main.pivot.children[0]?.userData.glows) H.glowing(main.group);
        return {
            main,
            back: null
        };
    }
    const e = entryOf(k);
    const crossTurn = (Kd.sun ? Kd.sun.turn : (e && e.turn) ?? 26) * Math.PI / 180;
    const phi = Math.atan2(H.camera.position.x - x, H.camera.position.z - z);
    let sun = null;
    if (Kd.sun) {
        let key = null;
        H.scene.traverse((o)=>{
            if (o.isDirectionalLight && (!key || o.intensity > key.intensity)) key = o;
        });
        const d = key ? Math.atan2(key.position.x - key.target.position.x, key.position.z - key.target.position.z) - phi - extra : -1, sg = Math.sin(d) < 0 ? 1 : -1;
        side = -sg;
        sun = sg * Kd.sun.angle;
    }
    let back = null;
    if (Kd.back) {
        const B = Kd.back;
        const by = phi + (B.glow ? extra : 0);
        const cx = Math.cos(by);
        const sx = Math.sin(by);
        back = H.popup(B.pts, null, {
            x: x - (sx * B.dz - cx * B.dx) * scale,
            z: z - (cx * B.dz + sx * B.dx) * scale,
            scale,
            sway,
            materials: B.mat,
            holes: B.holes,
            yaw: phi + extra,
            ...nodes && nodes.b ? {
                node: nodes.b,
                sight: false
            } : {}
        });
    }
    const main = H.popup(Kd.pts, null, {
        x,
        z,
        scale,
        sway,
        cross: Kd.cross || false,
        materials: Kd.mat,
        holes: Kd.holes,
        second: Kd.second,
        ...sun != null ? {
            angle: sun
        } : {},
        yaw: phi + extra - (Kd.cross ? side * crossTurn : 0),
        ...nodes && nodes.m ? {
            node: nodes.m,
            sight: false
        } : {}
    });
    if (back && Kd.back.glow) back.rest = main.rest;
    if (sun != null) main.group.traverse((o)=>{
        if (o.userData.openTo) o.userData.openTo(sun);
    });
    return {
        main,
        back
    };
}
