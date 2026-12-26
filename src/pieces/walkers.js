import * as THREE from 'three';
import { mix, tone } from './build3c.js';
import { cut, cardOpts } from './build3e.js';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { wrapPart } from './hero.js';
const D = P2.draw2;
const R = (x0, y0, x1, y1)=>[
        [
            x0,
            y0
        ],
        [
            x1,
            y0
        ],
        [
            x1,
            y1
        ],
        [
            x0,
            y1
        ]
    ], N0 = {
    lip: 0,
    shadow: 0
}, FX = {
    lip: 0.25,
    shadow: 0.4
};
export const PUPPETS = [
    {
        id: 'elder',
        accent: (P)=>P.cinnabar,
        coat: (P)=>mix(P.waterDeep, P.cream, 0.16),
        pants: (P)=>mix(P.stone, P.ochre, 0.3),
        hair: (P)=>tone(P.stone, 0.82),
        prop: 'cane',
        long: false,
        hat: 'cap',
        beard: true,
        cut: 'short'
    },
    {
        id: 'camera',
        accent: (P)=>P.gamboge,
        coat: (P)=>mix(P.persimmon, P.cream, 0.22),
        pants: (P)=>mix(P.waterDeep, P.stone, 0.4),
        hair: (P)=>mix(P.ink, P.ochre, 0.15),
        prop: 'camera',
        long: false,
        hat: 'straw',
        cut: 'short',
        pack: true
    },
    {
        id: 'umbrella',
        accent: (P)=>P.cream,
        coat: (P)=>mix(P.jade, P.cream, 0.3),
        pants: (P)=>mix(P.tile, P.stone, 0.3),
        hair: (P)=>mix(P.ink, P.ochre, 0.1),
        prop: 'umbrella',
        long: true,
        hat: false,
        cut: 'bun'
    },
    {
        id: 'bag',
        accent: (P)=>P.jade,
        coat: (P)=>mix(P.gamboge, P.ochre, 0.45),
        pants: (P)=>mix(P.waterDeep, P.ink, 0.35),
        hair: (P)=>mix(P.ochre, P.ink, 0.5),
        prop: 'bag',
        long: true,
        hat: false,
        cut: 'bob'
    },
    {
        id: 'parent',
        accent: (P)=>P.marigold,
        coat: (P)=>mix(P.cream, P.ochre, 0.18),
        pants: (P)=>mix(P.ink, P.stone, 0.35),
        hair: (P)=>mix(P.ink, P.ochre, 0.2),
        prop: 'flag',
        long: false,
        hat: false,
        cut: 'short',
        kid: {
            id: 'kid',
            accent: (P)=>P.cinnabar,
            coat: (P)=>P.marigold,
            pants: (P)=>mix(P.jade, P.ink, 0.25),
            hair: (P)=>mix(P.ink, P.ochre, 0.2),
            prop: null,
            long: false,
            hat: 'bobble',
            cut: 'short',
            pack: true
        }
    }
];
export const EXTRA_WEAR = {
    id: 'umbrellaC',
    coat: (P)=>mix(P.waterDeep, P.cream, 0.55),
    accent: (P)=>P.cinnabar,
    shade: (P)=>mix(P.jade, P.waterDeep, 0.35)
};
export const BOATMAN = {
    id: 'boatman',
    accent: (P)=>P.cream,
    coat: (P)=>mix(P.waterDeep, P.cream, 0.12),
    pants: (P)=>mix(P.ink, P.stone, 0.4),
    hair: (P)=>mix(P.ink, P.ochre, 0.2),
    prop: null,
    long: false,
    hat: 'straw',
    cut: 'short'
};
const M = {
    tall: 2.9,
    hip: 1.02,
    knee: 0.46,
    ankle: 0.1,
    legX: 0.165,
    shoulder: 1.74,
    armX: 0.33,
    armOut: 0.16,
    headY: 1.86,
    thigh: [
        [
            -0.48,
            0.115,
            0.12
        ],
        [
            -0.3,
            0.13,
            0.14
        ],
        [
            0.02,
            0.15,
            0.165
        ]
    ],
    shin: [
        [
            -0.45,
            0.125,
            0.135
        ],
        [
            -0.1,
            0.118,
            0.125
        ],
        [
            0.01,
            0.1,
            0.105
        ]
    ],
    shoe: [
        [
            0,
            0.115,
            0.19
        ],
        [
            0.05,
            0.12,
            0.195
        ],
        [
            0.12,
            0.1,
            0.13
        ],
        [
            0.15,
            0.08,
            0.09
        ],
        [
            0.155,
            0,
            0
        ]
    ],
    coat: [
        [
            -0.12,
            0.38,
            0.3
        ],
        [
            0.05,
            0.365,
            0.285
        ],
        [
            0.4,
            0.33,
            0.255
        ],
        [
            0.74,
            0.32,
            0.245
        ],
        [
            0.86,
            0.24,
            0.19
        ],
        [
            0.92,
            0.12,
            0.11
        ]
    ],
    long: [
        [
            -0.34,
            0.48,
            0.385
        ],
        [
            -0.25,
            0.455,
            0.365
        ],
        [
            0.18,
            0.34,
            0.265
        ],
        [
            0.4,
            0.315,
            0.245
        ],
        [
            0.74,
            0.31,
            0.24
        ],
        [
            0.86,
            0.23,
            0.185
        ],
        [
            0.92,
            0.12,
            0.11
        ]
    ],
    arm: [
        [
            -0.8,
            0,
            0
        ],
        [
            -0.785,
            0.055,
            0.065
        ],
        [
            -0.7,
            0.085,
            0.1
        ],
        [
            -0.6,
            0.06,
            0.065
        ],
        [
            -0.59,
            0.115,
            0.12
        ],
        [
            -0.25,
            0.125,
            0.13
        ],
        [
            -0.03,
            0.115,
            0.115
        ],
        [
            0.04,
            0.05,
            0.05
        ],
        [
            0.05,
            0,
            0
        ]
    ],
    head: [
        [
            0,
            0.2,
            0.18
        ],
        [
            0.05,
            0.3,
            0.275
        ],
        [
            0.16,
            0.365,
            0.335
        ],
        [
            0.36,
            0.38,
            0.35
        ],
        [
            0.54,
            0.355,
            0.33
        ],
        [
            0.68,
            0.26,
            0.24
        ],
        [
            0.755,
            0.13,
            0.12
        ],
        [
            0.775,
            0,
            0
        ]
    ],
    scarf: [
        [
            0,
            0.17,
            0.16
        ],
        [
            0.03,
            0.235,
            0.215
        ],
        [
            0.13,
            0.225,
            0.205
        ],
        [
            0.17,
            0.16,
            0.15
        ]
    ],
    hats: {
        straw: [
            [
                0.5,
                0,
                0
            ],
            [
                0.505,
                0.6,
                0.57
            ],
            [
                0.535,
                0.585,
                0.555
            ],
            [
                0.56,
                0.41,
                0.385
            ],
            [
                0.74,
                0.345,
                0.325
            ],
            [
                0.82,
                0.24,
                0.225
            ],
            [
                0.83,
                0,
                0
            ]
        ],
        cap: [
            [
                0.49,
                0.41,
                0.385
            ],
            [
                0.58,
                0.43,
                0.41
            ],
            [
                0.68,
                0.4,
                0.38
            ],
            [
                0.8,
                0.22,
                0.21
            ],
            [
                0.81,
                0,
                0
            ]
        ],
        bobble: [
            [
                0.44,
                0.41,
                0.385
            ],
            [
                0.55,
                0.415,
                0.39
            ],
            [
                0.72,
                0.31,
                0.29
            ],
            [
                0.84,
                0.1,
                0.1
            ],
            [
                0.845,
                0,
                0
            ]
        ]
    },
    hairTo: {
        short: [
            0.5,
            0.36,
            0.14
        ],
        bob: [
            0.47,
            0.06,
            -0.02
        ],
        bun: [
            0.5,
            0.3,
            0.1
        ]
    }
};
export const PARASOL = {
    y: 1.13,
    back: 0.21,
    r: 0.27,
    side: 0.46,
    tilt: 0.2,
    stick: 0.036,
    grip: 0.24,
    arm: -2.5,
    turn: 2.4
};
export function puppet(PAL, paper, v = 0, h = 3.3, seed = 1, q = {}, spec = null) {
    const S = spec || PUPPETS[v % PUPPETS.length], T = 0.05, base = {
        ...cardOpts(paper, seed, q),
        folds: [],
        thickness: T
    }, K = `pup:${base.pxPerUnit}:${S.id}:${h}:`, k = h / M.tall, H = {
        paper
    }, ppu = Math.max(48, (q.ppu || 48) * k * 1.4), ink = tone(PAL.ink, 1.25);
    const coat = S.coat(PAL), pants = S.pants(PAL), hair = S.hair(PAL), accent = S.accent(PAL), G = q.gait || {}, skin = mix(PAL.cream, PAL.persimmon, 0.2), shoe = mix(PAL.ink, PAL.ochre, 0.25), cream = tone(PAL.cream, 0.97);
    const g = new THREE.Group(), body = new THREE.Group(), m0 = new THREE.Group();
    g.add(body);
    m0.scale.setScalar(k);
    body.add(m0);
    const put = (key, o, { x = 0, y = 0, z = 0, parent = m0 } = {})=>{
        const m = wrapPart(H, {
            ink,
            seed: seed + key.length * 7,
            ppu,
            inkW: 0.016,
            core: 0.02,
            ridge: 0.08,
            alt: 0.09,
            name: key,
            key: (o.own || K) + key,
            ...o
        });
        m.position.set(x, y, z);
        parent.add(m);
        return m;
    };
    const plain = (c, more = null)=>(P, L)=>{
            P.gradient(tone(c, 1.08), tone(c, 0.9), 0.5);
            P.felt(0.05);
            if (more) more(P, L);
        };
    const legs = [], shins = [], feet = [], PK2 = `pupleg:${pants}:`;
    for (const sd of [
        -1,
        1
    ]){
        const hip = new THREE.Group(), kn = new THREE.Group(), an = new THREE.Group();
        hip.position.set(sd * M.legX, M.hip, 0);
        kn.position.y = -M.knee;
        an.position.y = -(M.hip - M.knee - M.ankle);
        m0.add(hip);
        hip.add(kn);
        kn.add(an);
        legs.push(hip);
        shins.push(kn);
        feet.push(an);
        put('thigh', {
            own: PK2,
            n: 8,
            e: 2.4,
            rows: M.thigh,
            inkW: 0,
            paint: plain(pants)
        }, {
            parent: hip
        });
        put('shin', {
            own: PK2,
            n: 8,
            e: 2.4,
            rows: M.shin,
            paint: plain(pants, (P, L)=>P.layer((c)=>c.fillRect(-L, -1, L * 2, 0.62), tone(pants, 1.28), FX))
        }, {
            parent: kn
        });
        put('shoe', {
            own: 'pupshoe:',
            n: 8,
            e: 2.4,
            rows: M.shoe,
            ridge: 0,
            paint: (P, L)=>{
                P.fill(shoe);
                P.layer((c)=>c.fillRect(-L, -1, L * 2, 1.04), cream, FX);
            }
        }, {
            parent: an,
            y: -M.ankle,
            z: 0.045
        });
    }
    const CR = S.long ? M.long : M.coat, lo0 = CR[0][0];
    const torso = put('coat', {
        n: 12,
        e: 2.3,
        pleat: S.long ? 0.05 : 0,
        rows: CR,
        inkW: 0.02,
        core: 0.026,
        paint: plain(coat, (P, L)=>{
            P.layer((c)=>c.fillRect(-L, -2, L * 2, 2 + lo0 + 0.1), tone(coat, 0.78), FX);
            P.layer((c)=>{
                c.fillRect(-0.02, lo0, 0.04, 2);
                if (!S.long) for (const x of [
                    -0.23,
                    0.13
                ])c.fillRect(x, 0.06, 0.1, 0.13);
            }, tone(coat, 0.68), FX);
            if (S.long) P.layer((c)=>c.fillRect(-L, 0.24, L * 2, 0.09), accent, FX);
            P.layer((c)=>{
                for (const y of S.long ? [
                    0.62,
                    0.46
                ] : [
                    0.62,
                    0.42,
                    0.22
                ])D.ell(c, 0.055, y, 0.028, 0.028);
            }, cream, FX);
            if (S.pack) P.layer((c)=>{
                for (const x of [
                    -0.2,
                    0.2
                ])c.fillRect(x - 0.035, 0.1, 0.07, 0.8);
            }, tone(accent, 0.75), FX);
        })
    }, {
        y: M.hip
    });
    put('scarf', {
        n: 10,
        e: 2.2,
        rows: M.scarf,
        paint: (P, L)=>{
            P.fill(accent);
            P.felt(0.05);
            P.draw((c)=>{
                c.fillStyle = P2.rgba(tone(accent, 0.6), 0.6);
                for(let i = 0; i < 6; i++)c.fillRect(-L / 2 + (i + 0.3) * L / 6, -1, 0.03, 2);
            });
        }
    }, {
        y: M.hip + 0.76
    });
    if (!S.pack && !S.long) {
        const t = put('scarfT', {
            n: 4,
            e: 6,
            rows: [
                [
                    -0.34,
                    0.075,
                    0.025
                ],
                [
                    0,
                    0.06,
                    0.03
                ]
            ],
            paint: (P, L)=>{
                P.fill(accent);
                P.layer((c)=>c.fillRect(-L, -0.3, L * 2, 0.05), cream, FX);
            }
        }, {
            x: 0.1,
            y: M.hip + 0.8,
            z: 0.235
        });
        t.rotation.x = 0.06;
    }
    if (S.pack) put('pack', {
        n: 10,
        e: 5,
        rows: [
            [
                0,
                0.2,
                0.09
            ],
            [
                0.04,
                0.23,
                0.12
            ],
            [
                0.4,
                0.23,
                0.12
            ],
            [
                0.48,
                0.17,
                0.08
            ],
            [
                0.485,
                0,
                0
            ]
        ],
        mid: Math.PI,
        paint: (P, L)=>{
            const c0 = tone(accent, 0.82);
            P.fill(c0);
            P.felt(0.05);
            P.layer((c)=>c.fillRect(-L, 0.24, L * 2, 1), tone(accent, 1.02), FX);
            P.layer((c)=>{
                D.ell(c, 0, 0.24, 0.035, 0.035);
            }, cream, FX);
        }
    }, {
        y: M.hip + 0.28,
        z: -0.34
    });
    const arms = [
        -1,
        1
    ].map((sd)=>{
        const sh = new THREE.Group();
        sh.position.set(sd * M.armX, M.shoulder, 0);
        sh.rotation.z = sd * M.armOut;
        m0.add(sh);
        put('arm', {
            n: 8,
            e: 2.2,
            rows: M.arm,
            inkW: 0,
            paint: plain(coat, (P, L)=>{
                P.layer((c)=>c.fillRect(-L, -2, L * 2, 1.47), tone(coat, 0.72), FX);
                P.layer((c)=>c.fillRect(-L, -2, L * 2, 1.405), skin, FX);
            })
        }, {
            parent: sh
        });
        return sh;
    });
    const hd = new THREE.Group();
    hd.position.set(0, M.headY, 0.02);
    hd.rotation.x = -0.1;
    m0.add(hd);
    put('face', {
        own: `pupface:${h}:${S.beard ? 'b' : ''}`,
        n: 12,
        e: 2.5,
        rows: M.head,
        inkW: 0,
        alt: 0,
        ridge: 0,
        paint: (P)=>{
            P.fill(skin);
            P.felt(0.04);
            P.layer((c)=>{
                for (const x of [
                    -1,
                    1
                ])D.ell(c, x * 0.225, 0.2, 0.06, 0.036);
            }, mix(skin, PAL.cinnabar, 0.4), N0);
            P.layer((c)=>{
                for (const x of [
                    -1,
                    1
                ])D.ell(c, x * 0.13, 0.29, 0.034, 0.05);
                if (!S.beard) {
                    c.lineWidth = 0.02;
                    c.lineCap = 'round';
                    c.strokeStyle = tone(PAL.ink, 1.2);
                    c.beginPath();
                    c.moveTo(-0.055, 0.16);
                    c.quadraticCurveTo(0, 0.115, 0.055, 0.16);
                    c.stroke();
                }
            }, tone(PAL.ink, 1.2), N0);
            if (S.beard) P.layer((c)=>{
                for (const x of [
                    -1,
                    1
                ]){
                    P2.fillLimb(c, x * 0.01, 0.185, x * 0.08, 0.17, x * 0.15, 0.12, 0.03, 0.008);
                    P2.fillLimb(c, x * 0.08, 0.37, x * 0.13, 0.385, x * 0.19, 0.36, 0.014, 0.008);
                }
            }, tone(PAL.cream, 0.98), N0);
        }
    }, {
        parent: hd
    });
    {
        const [hf, hs, hb] = M.hairTo[S.cut || 'short'], lo = (t)=>{
            const a = Math.abs(t);
            return a < 0.85 ? hf - 0.05 * Math.abs(Math.sin(t * 4 + 0.4)) : a < 1.35 ? hs : hb;
        };
        put('hair', {
            n: 12,
            e: 2.5,
            sub: 3,
            lo,
            rows: [
                [
                    -0.03,
                    0.385,
                    0.35
                ],
                ...M.head.slice(1).map(([y, a, b])=>[
                        y + 0.03,
                        a * 1.06,
                        b * 1.06
                    ])
            ],
            core: 0,
            ridge: 0,
            alt: 0.1,
            paint: (P, L)=>{
                P.fill(hair);
                P.layer((c)=>{
                    for(let i = 0; i < 12; i++){
                        const u = -L / 2 + (i + 0.5) * L / 12;
                        c.beginPath();
                        c.moveTo(u - 0.026, -0.2);
                        c.lineTo(u + 0.004, 0.56);
                        c.lineTo(u + 0.03, -0.2);
                        c.closePath();
                        c.fill();
                    }
                }, tone(hair, 0.8), N0);
            }
        }, {
            parent: hd
        });
        if (S.cut === 'bun') put('bun', {
            n: 8,
            e: 2,
            rows: [
                [
                    0,
                    0.06,
                    0.06
                ],
                [
                    0.04,
                    0.13,
                    0.125
                ],
                [
                    0.14,
                    0.135,
                    0.13
                ],
                [
                    0.2,
                    0.06,
                    0.06
                ],
                [
                    0.205,
                    0,
                    0
                ]
            ],
            core: 0,
            paint: (P, L)=>{
                P.fill(tone(hair, 1.05));
                P.layer((c)=>c.fillRect(-L, -1, L * 2, 1.045), PAL.cinnabar, FX);
            }
        }, {
            parent: hd,
            y: 0.66,
            z: -0.12
        });
    }
    if (S.hat) {
        const HC = {
            straw: mix(PAL.ochre, PAL.cream, 0.45),
            cap: tone(coat, 0.8),
            bobble: accent
        }[S.hat], HB = {
            straw: accent,
            cap: tone(coat, 0.55),
            bobble: cream
        }[S.hat], y0 = {
            straw: [
                0.56,
                0.62
            ],
            cap: [
                0,
                0.54
            ],
            bobble: [
                0,
                0.53
            ]
        }[S.hat];
        put('hat', {
            n: 12,
            e: 2.1,
            rows: M.hats[S.hat],
            core: S.hat === 'straw' ? 0 : 0.02,
            inkW: S.hat === 'straw' ? 0 : 0.016,
            paint: (P, L)=>{
                P.fill(HC);
                P.felt(0.05);
                if (S.hat === 'straw') P.draw((c)=>{
                    c.fillStyle = P2.rgba(tone(HC, 0.6), 0.5);
                    for(let y = 0.5; y < 0.84; y += 0.035)c.fillRect(-L, y, L * 2, 0.009);
                });
                P.layer((c)=>c.fillRect(-L, y0[0], L * 2, y0[1] - y0[0]), HB, FX);
            }
        }, {
            parent: hd
        });
        if (S.hat === 'bobble') put('pom', {
            n: 6,
            e: 2,
            rows: [
                [
                    0,
                    0,
                    0
                ],
                [
                    0.02,
                    0.07,
                    0.07
                ],
                [
                    0.1,
                    0.07,
                    0.07
                ],
                [
                    0.12,
                    0,
                    0
                ]
            ],
            inkW: 0,
            paint: (P)=>{
                P.fill(cream);
            }
        }, {
            parent: hd,
            y: 0.82
        });
        if (S.hat === 'cap') {
            const b = put('brim', {
                n: 8,
                e: 2.4,
                rows: [
                    [
                        0,
                        0.24,
                        0.13
                    ],
                    [
                        0.03,
                        0.24,
                        0.13
                    ],
                    [
                        0.035,
                        0,
                        0
                    ]
                ],
                inkW: 0,
                paint: (P)=>{
                    P.fill(tone(coat, 0.6));
                }
            }, {
                parent: hd,
                y: 0.5,
                z: 0.34
            });
            b.rotation.x = 0.16;
        }
    }
    const inHand = (sh)=>{
        const o = new THREE.Group();
        o.position.y = -0.74;
        o.scale.setScalar(1 / k);
        sh.add(o);
        return o;
    };
    let caneOf = null, parasol = null;
    const sh1 = S.prop && S.prop !== 'umbrella' ? inHand(arms[1]) : null, handY = (M.shoulder - 0.74) * k;
    if (S.prop === 'umbrella') {
        const cloth = S.shade ? S.shade(PAL) : PAL.lacquer, rim = S.shade ? PAL.lacquer : PAL.gamboge, ur = h * PARASOL.r, slope = 22 * Math.PI / 180, sl = ur / Math.cos(slope), ch = 2 * ur * Math.sin(Math.PI / 8), tri = [
            [
                0,
                0
            ],
            [
                ch / 2,
                -sl
            ],
            [
                -ch / 2,
                -sl
            ]
        ];
        const facet = (P)=>{
            P.gradient(tone(cloth, 0.82), tone(cloth, 1.12), 0);
            P.felt(0.2);
            P.layer((gg)=>{
                gg.beginPath();
                gg.moveTo(ch / 2 * 0.86, -sl * 0.86);
                gg.lineTo(ch / 2, -sl);
                gg.lineTo(-ch / 2, -sl);
                gg.lineTo(-ch / 2 * 0.86, -sl * 0.86);
                gg.closePath();
                gg.fill();
            }, rim, {
                lip: 0.3,
                shadow: 0.3
            });
            P.draw((gg)=>{
                gg.strokeStyle = tone(cloth, 0.5);
                gg.lineWidth = 0.035;
                gg.beginPath();
                gg.moveTo(0, 0);
                gg.lineTo(ch / 2, -sl);
                gg.moveTo(0, 0);
                gg.lineTo(-ch / 2, -sl);
                gg.stroke();
            });
        };
        const ug = new THREE.Group();
        ug.name = 'prop';
        body.add(ug);
        for(let i = 0; i < 8; i++){
            const a = new THREE.Group();
            a.rotation.y = i * Math.PI / 4 + Math.PI / 8;
            const m = cut(K + 'umbF', tri, {
                ...base,
                thickness: 0.03,
                paint: facet,
                back: 'mirror'
            });
            m.rotation.x = slope - Math.PI / 2;
            a.add(m);
            ug.add(a);
        }
        const PS = PARASOL, len = h * 0.6, stick = cut(K + 'umbS', R(-PS.stick * h / 2, 0, PS.stick * h / 2, len), {
            ...base,
            paint: (P)=>P.fill(mix(PAL.ochre, PAL.ink, 0.6)),
            back: 'mirror'
        }), hand = new THREE.Vector3(0, -0.74, 0).applyEuler(new THREE.Euler(PS.arm, 0, M.armOut)).add(new THREE.Vector3(M.armX, M.shoulder, 0)).multiplyScalar(k), dir = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
        let az = null;
        parasol = (a, dt)=>{
            if (az == null || dt == null) az = a;
            else {
                const d = Math.atan2(Math.sin(a - az), Math.cos(a - az));
                az += Math.max(-PS.turn * dt, Math.min(PS.turn * dt, d));
            }
            const bx = -Math.sin(az), bz = -Math.cos(az);
            ug.position.set(PS.side * k + bx * PS.back * h, PS.y * h, bz * PS.back * h);
            dir.set(bx * Math.sin(PS.tilt), Math.cos(PS.tilt), bz * Math.sin(PS.tilt));
            ug.quaternion.setFromUnitVectors(up, dir);
            dir.copy(ug.position).sub(hand).normalize();
            stick.position.copy(hand).addScaledVector(dir, -PS.grip * k);
            stick.quaternion.setFromUnitVectors(up, dir);
            stick.scale.y = ug.position.distanceTo(stick.position) / len;
        };
        parasol(0);
        body.add(stick);
    } else if (S.prop === 'camera') {
        const cam = cut(K + 'cam', [
            [
                -0.15,
                -0.1
            ],
            [
                0.15,
                -0.1
            ],
            [
                0.15,
                0.1
            ],
            [
                0.06,
                0.1
            ],
            [
                0.04,
                0.14
            ],
            [
                -0.06,
                0.14
            ],
            [
                -0.08,
                0.1
            ],
            [
                -0.15,
                0.1
            ]
        ], {
            ...base,
            paint: (P)=>{
                P.fill(mix(PAL.ink, PAL.tile, 0.35));
                P.layer((gg)=>{
                    gg.beginPath();
                    gg.arc(0.02, 0, 0.06, 0, 6.3);
                    gg.fill();
                }, PAL.tileLight, {
                    lip: 0.4
                });
            },
            back: 'mirror'
        });
        cam.position.set(-0.1, 0, 0.12);
        sh1.add(cam);
    } else if (S.prop === 'bag') {
        const bag = cut(K + 'bag', [
            [
                -0.18,
                0
            ],
            [
                0.18,
                0
            ],
            [
                0.2,
                0.38
            ],
            [
                0.08,
                0.38
            ],
            [
                0.06,
                0.46
            ],
            [
                -0.06,
                0.46
            ],
            [
                -0.08,
                0.38
            ],
            [
                -0.2,
                0.38
            ]
        ], {
            ...base,
            paint: (P)=>{
                P.fill(tone(PAL.cream, 0.94));
                P.felt(0.2);
                P.layer((gg)=>gg.fillRect(-0.2, 0.12, 0.4, 0.09), PAL.marigold, {
                    lip: 0.3
                });
            },
            back: 'mirror'
        });
        bag.position.set(0, -0.46, 0.05);
        sh1.add(bag);
    } else if (S.prop === 'cane') {
        const ch = handY, cane = cut(K + 'cane', [
            [
                -0.03,
                -ch
            ],
            [
                0.03,
                -ch
            ],
            [
                0.03,
                0
            ],
            [
                0.13,
                0.06
            ],
            [
                0.11,
                0.11
            ],
            [
                -0.03,
                0.04
            ]
        ], {
            ...base,
            paint: (P)=>P.fill(mix(PAL.ochre, PAL.ink, 0.35)),
            back: 'mirror'
        });
        cane.rotation.z = -M.armOut;
        cane.position.set(0, 0, 0.14);
        cane.rotation.order = 'ZXY';
        sh1.add(cane);
        caneOf = cane;
    } else if (S.prop === 'flag') {
        const fl = cut(K + 'flag', [
            [
                -0.022,
                -0.1
            ],
            [
                0.022,
                -0.1
            ],
            [
                0.022,
                0.75
            ],
            [
                0.38,
                0.68
            ],
            [
                0.38,
                0.44
            ],
            [
                0.022,
                0.5
            ],
            [
                0.022,
                0.9
            ],
            [
                -0.022,
                0.9
            ]
        ], {
            ...base,
            paint: (P)=>{
                P.fill(PAL.ochre);
                P.layer((gg)=>gg.fillRect(0.022, 0.4, 0.4, 0.4), PAL.gamboge, {
                    lip: 0.3
                });
            },
            back: 'mirror'
        });
        fl.position.set(0, 0, 0.12);
        sh1.add(fl);
    }
    const legLen = M.hip * k, Ra = G.leg ?? 0.4, stepLen = 2 * legLen * Math.sin(Ra), armK = (G.arm ?? 0.26) / Ra;
    const leg = (ph, gait)=>{
        const u = ph / Math.PI % 2, A = gait * Ra;
        if (u >= 1) return A * (3 - 2 * u);
        const e = u * u * (3 - 2 * u);
        return A * (2 * e - 1);
    };
    const hold = S.prop === 'umbrella' ? PARASOL.arm : 0;
    let lastW = 0, ph = 0;
    const stride = (walked, gait, pose = 0)=>{
        const d = walked - lastW;
        lastW = walked;
        if (d > 0 && d < 3) ph += d / (2 * legLen * Math.sin(Math.max(0.08, gait) * Ra)) * Math.PI;
        const l0 = leg(ph, gait), l1 = leg(ph + Math.PI, gait);
        const kn = (p)=>{
            const u = (p / Math.PI % 2 + 2) % 2;
            return u < 1 ? Math.sin(Math.PI * u) * (G.bend ?? 0.8) * gait : 0.05 * gait;
        };
        [
            [
                l0,
                kn(ph)
            ],
            [
                l1,
                kn(ph + Math.PI)
            ]
        ].forEach(([l, b], i)=>{
            legs[i].rotation.x = -l - b * 0.35;
            shins[i].rotation.x = b;
            feet[i].rotation.x = (l + b * 0.35 - b) * 0.5;
        });
        arms[0].rotation.x = l0 * armK;
        arms[1].rotation.x = pose === 1 ? -1.35 : hold || (caneOf ? -0.1 + l1 * Math.min(1, armK) * 0.7 : l1 * armK);
        if (caneOf) {
            const th = arms[1].rotation.x, ch = (M.shoulder - 0.74) * k, tip = legLen * Math.sin(l0) * 0.8 + 0.1 * k + 0.14, hand = 0.14 - 0.74 * k * Math.sin(th);
            caneOf.rotation.x = -Math.asin(Math.max(-0.7, Math.min(0.7, (tip - hand) / ch))) - th;
            caneOf.position.y = kn(ph) * 0.12 * k;
        }
        body.position.y = Math.abs(Math.sin(ph)) * h * 0.015 * gait;
        body.rotation.z = Math.sin(ph) * 0.026 * gait;
        body.rotation.x = S.id === 'elder' ? 0.12 : 0;
    };
    stride(0, 0);
    const out = {
        group: g,
        h,
        stride,
        stepLen,
        arms,
        cane: caneOf,
        parasol
    };
    if (S.kid) {
        const kid = puppet(PAL, paper, v, +(h * 0.62).toFixed(2), seed + 7, q, S.kid);
        kid.group.position.set(-h * 0.4, 0, h * 0.2);
        g.add(kid.group);
        out.kid = kid.group;
        out.stride = (w, gt, pose)=>{
            stride(w, gt, pose);
            kid.stride(w, gt, 0);
        };
    }
    return out;
}
export const CROWD_WEAR = {
    0: {
        id: 'elderB',
        coat: (P)=>mix(P.ochre, P.stone, 0.35),
        accent: (P)=>P.jade,
        hat: false
    },
    1: {
        id: 'cameraB',
        coat: (P)=>mix(P.jade, P.waterDeep, 0.45),
        accent: (P)=>P.cream,
        hat: 'cap'
    },
    2: {
        id: 'umbrellaB',
        coat: (P)=>mix(P.cinnabar, P.cream, 0.45),
        accent: (P)=>P.gamboge,
        shade: (P)=>mix(P.gamboge, P.ochre, 0.3)
    },
    3: {
        id: 'bagB',
        coat: (P)=>mix(P.waterDeep, P.cream, 0.45),
        accent: (P)=>P.marigold
    }
};
export const CROWD_PUPPETS = {
    people: [
        [
            -1,
            2.75,
            0.35,
            2,
            0.2
        ],
        [
            -1,
            0.45,
            0.35,
            3,
            -0.2
        ],
        [
            1,
            0.1,
            0.35,
            0,
            0
        ],
        [
            0,
            0.6,
            0.3,
            1,
            -0.1
        ]
    ],
    height: [
        3.1,
        3.4
    ],
    idle: {
        per: [
            2.8,
            0.55
        ],
        move: 0.7,
        turn: 0.42,
        lean: 0.05,
        lower: 0.55
    }
};
export function puppetCrowd(PAL, paper, q = {}) {
    const g = new THREE.Group(), C = CROWD_PUPPETS, kids = [];
    const [H0, H1] = q.height || C.height;
    const at = q.at || C.people.map(([k, z, x, v, a])=>[
            -x,
            0,
            k * 6 + z,
            v,
            Math.PI / 2 + a
        ]);
    at.forEach(([x, y, z, v, ry])=>{
        const h = +(H0 + (H1 - H0) * (v * 2 % 3) / 2).toFixed(2), P = puppet(PAL, paper, v, h, 320 + v, {
            ...q
        }, {
            ...PUPPETS[v],
            ...CROWD_WEAR[v]
        });
        P.stride(0, 0, v === 1 ? 1 : 0);
        P.group.position.set(x, y, z);
        P.group.rotation.y = ry;
        g.add(P.group);
        kids.push([
            P,
            ry,
            v,
            P.arms[1].rotation.x
        ]);
    });
    const step = (t, per, off)=>{
        const u = ((t + off) / per % 2 + 2) % 2, e = Math.min(1, u % 1 * per / C.idle.move), sm = e * e * (3 - 2 * e);
        return u < 1 ? sm : 1 - sm;
    };
    g.userData.dance = (t)=>{
        kids.forEach(([P, ry, v, a0], i)=>{
            const k = step(t, C.idle.per[0] + i * C.idle.per[1], i * 1.9);
            P.group.rotation.y = ry + (k - 0.5) * C.idle.turn * (i % 2 ? 1 : -1);
            P.group.rotation.z = (k - 0.5) * C.idle.lean;
            if (v === 1) P.arms[1].rotation.x = a0 * (1 - C.idle.lower * step(t, 4.6, 2));
        });
    };
    return g;
}
