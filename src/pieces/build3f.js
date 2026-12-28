import * as THREE from 'three';
import { rng, rgba, shade } from 'papercraft/lib/paperkit-2d.js';
import { mix, tone } from './build3c.js';
import { cut, cardOpts, faceCam } from './build3e.js';
export const FAR = {
    hillClear: 0.1,
    layers: [
        {
            d: -3,
            w: 440,
            level: 5.5,
            relief: 5,
            swells: 5,
            dia: [
                11.5,
                12
            ],
            rows: 5,
            gap: 0.9,
            sink: 0.3,
            ink: 0.2,
            face: 0.1,
            rib: 26,
            reach: 0.4,
            lean: 0.3,
            lip: 0.2,
            leaf: 16,
            res: 0.34
        }
    ],
    sails: [
        {
            d: 26,
            w: 870,
            level: 25,
            relief: 15,
            peaks: 9,
            face: 0.24,
            fall: 0,
            lip: 0.8,
            bump: [
                1.6,
                12
            ],
            dip: [
                [
                    0.3,
                    30
                ],
                [
                    0.3,
                    30
                ]
            ],
            res: 0.21
        },
        {
            d: 50,
            w: 970,
            level: 40,
            relief: 24,
            peaks: 8,
            face: 0.24,
            fall: 0,
            lip: 1,
            bump: [
                1.9,
                14
            ],
            dip: [
                [
                    0.42,
                    36
                ],
                [
                    0.5,
                    34
                ]
            ],
            res: 0.2
        },
        {
            d: 76,
            w: 1080,
            level: 62,
            relief: 34,
            peaks: 7,
            face: 0.24,
            fall: 0,
            lip: 1.2,
            bump: [
                2.2,
                16
            ],
            dip: [
                [
                    0,
                    40
                ],
                [
                    0.58,
                    46
                ]
            ],
            res: 0.14
        },
        {
            d: 102,
            w: 1190,
            level: 92,
            relief: 44,
            peaks: 6,
            face: 0.15,
            fall: 0,
            lip: 1.4,
            bump: [
                2.6,
                18
            ],
            dip: null,
            res: 0.11
        },
        {
            d: 130,
            w: 1300,
            level: 205,
            relief: 30,
            peaks: 5,
            face: 0,
            fall: 0,
            lip: 1.6,
            bump: [
                3,
                20
            ],
            dip: null,
            res: 0.1
        }
    ],
    peak: {
        west: {
            h: 13,
            slope: 7,
            pow: 1.4,
            shoulder: null
        },
        east: {
            h: 8,
            slope: 9,
            pow: 1.4,
            shoulder: null
        },
        baochu: {
            h: 31,
            slope: 1.45,
            pow: 1.1,
            shoulder: [
                0.5,
                58,
                13,
                26
            ]
        },
        leifeng: {
            h: 31,
            slope: 3.3,
            pow: 1.6,
            shoulder: null
        }
    },
    foot: 0.8,
    dip: [
        0.66,
        130
    ],
    seat: 0.8,
    mist: [
        4.8,
        38
    ],
    mistSeg: [
        -46,
        -4,
        -22,
        -12,
        -40,
        -6,
        -28,
        -2,
        -34
    ],
    mistTone: [
        0.22,
        0.6
    ],
    mistW: 74,
    mistStep: 44,
    top: [
        0.3,
        0.62
    ],
    mid: {
        w: 60,
        bank: 1,
        r: [
            1.4,
            3.1
        ],
        gap: 2.6,
        bush: 0.3,
        res: 0.9,
        at: {
            west: [
                [
                    -150,
                    -78
                ],
                [
                    -144,
                    12
                ],
                [
                    -152,
                    74
                ]
            ],
            east: [
                [
                    -150,
                    -90
                ],
                [
                    -146,
                    40
                ]
            ],
            leifeng: [
                [
                    -146,
                    -62
                ],
                [
                    -152,
                    4
                ],
                [
                    -144,
                    66
                ]
            ],
            baochu: [
                [
                    -156,
                    -70
                ],
                [
                    -162,
                    -6
                ],
                [
                    -154,
                    58
                ]
            ]
        }
    },
    bank: {
        mix: 0.35,
        tone: -0.12,
        bush: [
            3.4,
            1.5
        ],
        reed: [
            0.8,
            3.4,
            0.28
        ]
    },
    riseStep: 0.12,
    sailTone: [
        -0.16,
        0.22,
        [
            0,
            0.14,
            0.36,
            0.62,
            1
        ]
    ],
    sailWarm: [
        0.1,
        0.05,
        0,
        0,
        0
    ],
    sailEdge: 0.02,
    lights: {
        y: [
            3.6,
            4.8
        ],
        s: [
            0.85,
            1.25
        ],
        step: [
            17,
            38
        ],
        clear: 26,
        lit: 0.75
    },
    lee: {
        tilt: 0.6,
        depth: 0.9
    },
    cast: {
        cam: [
            [
                -328,
                0,
                9.5
            ],
            [
                -368,
                0,
                11.8
            ]
        ],
        bands: []
    },
    sailPx: [
        8192,
        8192,
        6144,
        4096,
        4096
    ],
    sailTooth: 0.12,
    relief: {
        by: [
            1,
            0.9,
            0.75,
            0.6,
            0.5
        ],
        treesOn: 5,
        facet: {
            dark: 0.15,
            mid: 0.09,
            lit: 0.12,
            cap: 0.3,
            foot: 0.55,
            wave: 0.5,
            wide: 1.1,
            spur: 0.5,
            zig: [
                0,
                0.16,
                -0.05,
                0.14,
                -0.02,
                0.1,
                0
            ],
            fade: 0.92
        },
        trees: {
            tiers: 2,
            tier: 0.55,
            sunk: 0.45,
            clear: 26,
            slope: [
                1.5,
                1.5,
                0.17
            ],
            rows: 3,
            gap: 30,
            n: [
                1,
                7
            ],
            grove: [
                9,
                0.46,
                0.1
            ],
            vary: [
                0.6,
                1.4
            ],
            step: 0.6,
            lean: 0.8,
            dia: 8,
            shrink: 0.93,
            top: 1.5,
            drop: 2.1,
            cone: 0.22,
            hue: 0.62,
            air: 0.72,
            edge: 0.4
        },
        rim: [
            [
                1.05,
                0.8
            ],
            [
                0.45,
                0.25
            ]
        ],
        rimMin: 7,
        rimW: 0.75
    },
    birds: {
        sail: [
            3,
            1
        ],
        span: [
            1,
            0.68
        ],
        catalog: 0.36,
        at: [
            [
                -150,
                0.35,
                15
            ],
            [
                -126,
                0.6,
                12
            ],
            [
                -104,
                0.25,
                14
            ],
            [
                -82,
                0.5,
                11
            ],
            [
                128,
                0.4,
                13
            ]
        ]
    },
    rock: [
        [
            -14.5,
            10,
            3.6
        ],
        [
            -8,
            6,
            5.6
        ],
        [
            -1,
            11.5,
            4
        ],
        [
            54,
            4.5,
            5
        ],
        [
            61,
            8,
            3.2
        ]
    ],
    rockFeet: 0.3,
    mix: [
        0.25,
        0.21,
        0.19,
        0.17,
        0.11,
        0.04,
        0.03
    ],
    tower: 0.6,
    catalog: {
        taper: [
            0.24,
            0.8
        ],
        scale: 0.3,
        width: 124,
        sails: {
            widths: [
                136,
                148,
                160,
                172,
                184
            ],
            lv: [
                0.9,
                0.72,
                0.58,
                0.46,
                0.3
            ],
            gaps: [
                3,
                5,
                7,
                9,
                11
            ],
            peaks: [
                [
                    [
                        -0.29,
                        1,
                        0.21
                    ],
                    [
                        0.02,
                        0.45,
                        0.3
                    ],
                    [
                        0.31,
                        0.9,
                        0.19
                    ]
                ],
                [
                    [
                        -0.35,
                        0.75,
                        0.15
                    ],
                    [
                        -0.14,
                        0.95,
                        0.24
                    ],
                    [
                        0.22,
                        0.86,
                        0.27
                    ]
                ],
                [
                    [
                        -0.26,
                        0.9,
                        0.24
                    ],
                    [
                        0.1,
                        0.6,
                        0.26
                    ],
                    [
                        0.32,
                        0.95,
                        0.18
                    ]
                ],
                [
                    [
                        -0.36,
                        0.6,
                        0.14
                    ],
                    [
                        -0.17,
                        0.92,
                        0.26
                    ],
                    [
                        0.21,
                        0.84,
                        0.29
                    ]
                ],
                [
                    [
                        -0.22,
                        0.82,
                        0.28
                    ],
                    [
                        0.17,
                        0.94,
                        0.28
                    ],
                    [
                        0.35,
                        0.62,
                        0.15
                    ]
                ]
            ]
        }
    }
};
export const BAOCHU_FAR = {
    h: 41,
    body: 6.5,
    top: 0.68,
    tiers: 7,
    eave: [
        1.0,
        0.85
    ],
    base: [
        1.45,
        1.4
    ],
    spire: [
        0.2,
        0.5,
        6,
        1.5
    ]
};
export const LEIFENG_FAR = {
    tiers: 5,
    w: 11,
    k: 0.88,
    th: 5.6,
    eave: [
        2.9,
        1.3,
        2.3
    ],
    base: [
        1.12,
        3.4,
        0.8,
        0.45
    ],
    roof: 3.4,
    spire: [
        5.6,
        0.5,
        4,
        1.7
    ]
};
export const leifengFarH = ()=>LEIFENG_FAR.base[1] + LEIFENG_FAR.tiers * LEIFENG_FAR.th + LEIFENG_FAR.roof + LEIFENG_FAR.spire[0];
const lift = (id)=>FAR.peak[id].h - FAR.seat + FAR.layers[0].dia[ID(id)] * 0.1;
export const farTowerTop = (id)=>lift(id) + (id === 'baochu' ? BAOCHU_FAR.h : leifengFarH());
const noise1 = (seed)=>{
    const r = rng(seed), t = Array.from({
        length: 64
    }, ()=>r());
    return (x)=>{
        const i = Math.floor(x), f = x - i, a = t[(i % 64 + 64) % 64], b = t[((i + 1) % 64 + 64) % 64], s = f * f * (3 - 2 * f);
        return a + (b - a) * s;
    };
};
const ID = (id)=>id === 'baochu' ? 0 : 1;
export const SIDES = {
    baochu: {
        bear: [
            318,
            48
        ],
        high: [
            0.62,
            0.5,
            0.42,
            0.36,
            1
        ],
        seed: 0
    },
    leifeng: {
        bear: [
            132,
            222
        ],
        high: [
            0.85,
            0.78,
            0.68,
            0.6,
            1
        ],
        seed: 1
    },
    west: {
        bear: [
            222,
            318
        ],
        high: [
            1.05,
            1.05,
            1.05,
            1.02,
            1
        ],
        seed: 2
    },
    east: {
        bear: [
            48,
            132
        ],
        high: [
            1,
            1,
            1,
            0,
            1
        ],
        seed: 3,
        city: [
            [
                13,
                25,
                9,
                17
            ],
            [
                21,
                42,
                10,
                18
            ],
            [
                32,
                66,
                11,
                20
            ]
        ]
    }
};
export const sideAt = (bear, keep = null, hold = 0)=>{
    const b = (bear % 360 + 360) % 360, inS = ([p, q], h)=>(b - p + h + 360) % 360 <= (q - p + 360) % 360 + 2 * h;
    if (keep && inS(SIDES[keep].bear, hold)) return keep;
    return Object.keys(SIDES).find((k)=>inS(SIDES[k].bear, 0));
};
const SD = (id)=>SIDES[id].seed;
const taper = (x, w, o)=>{
    if (!o || !o.w) return 1;
    const t = Math.max(0, Math.min(1, (w / 2 - Math.abs(x)) / (w * FAR.catalog.taper[0])));
    return (1 - (1 - t) ** 2) ** FAR.catalog.taper[1];
};
const cone = (x, W, pow, flat = 0)=>Math.max(0, Math.min(1, (W + flat / 2 - Math.abs(x)) / W)) ** pow;
export function ridgeGeom(id, k, o = {}) {
    const Lr = FAR.layers[k], w = o.w || Lr.w, lv = o.lv || 1, sd = 31 + k * 7 + SD(id) * 100, n1 = noise1(sd), n2 = noise1(sd + 26), pk = FAR.peak[id], dia = Lr.dia[ID(id)] * (o.w ? Math.max(0.5, lv) : 1);
    const base = (x)=>{
        const u = x / Lr.w + 0.5;
        let y = lv * (Lr.level + Lr.relief * ((n1(u * Lr.swells) - 0.5) * 1.7 + (n2(u * Lr.swells * 3.3) - 0.5) * 0.45));
        if (k === 1) y *= 1 - FAR.dip[0] * Math.exp(-((x / FAR.dip[1]) ** 2));
        if (k === 0) {
            const f0 = Lr.level * FAR.foot, hp = pk.h - f0;
            y = Math.max(y, f0 + hp * cone(x, hp * pk.slope, pk.pow));
            if (pk.shoulder) {
                const [f, ox, W, flat] = pk.shoulder;
                y = Math.max(y, f0 + (pk.h * f - f0) * cone(x - ox, W, 1, flat));
            }
        }
        return y * taper(x, w, o);
    };
    const r = rng(sd + 500), crowns = [];
    for(let x = -w / 2 - dia; x < w / 2 + dia;){
        const rad = dia / 2 * (0.7 + r() * 0.6);
        x += rad * (0.75 + r() * 0.35);
        if (k === 0 && Math.abs(x) < (pk.h - Lr.level * FAR.foot) * pk.slope * FAR.top[0]) {
            const q = rad * FAR.top[1];
            crowns.push([
                x - rad + q,
                base(x - rad + q) - q * Lr.sink,
                q
            ]);
            x += q * (0.75 + r() * 0.35) - (rad - q);
            continue;
        }
        crowns.push([
            x,
            base(x) - rad * Lr.sink,
            rad
        ]);
        x += rad * (0.75 + r() * 0.35);
    }
    const rk = rng(sd + 640), trees = k ? null : crowns.map(([x, y, rad], i)=>{
        const kind = Math.abs(x) < 9 ? 'round' : farKind(rk()), dia = rad * 2 * (Math.abs(x) < 9 ? 1 : 0.8 + rk() * 0.35), T = {
            kind,
            dia,
            seed: sd + 1700 + i,
            x,
            y: y - rad * 0.95,
            q: rk()
        };
        T.pts = farPoly(kind, dia, T.seed);
        return T;
    });
    const line = (x)=>{
        let y = base(x);
        if (trees) {
            for (const T of trees)if (Math.abs(x - T.x) < T.dia) y = Math.max(y, T.y + polyTop(T.pts, x - T.x));
            return Math.max(0, y * (o.w ? Math.min(1, taper(x, w, o) * 1.6) : 1));
        }
        for (const [cx, cy, cr] of crowns){
            const dx = x - cx;
            if (Math.abs(dx) < cr) y = Math.max(y, cy + Math.sqrt(cr * cr - dx * dx));
        }
        return y;
    };
    const rr = rng(sd + 77), ribs = [], st = dia / 3;
    let last = -1e9;
    for(let x = -w / 2; x < w / 2; x += st){
        const y = base(x);
        if (y >= base(x - st) && y > base(x + st) && x - last > Lr.rib * 0.45) {
            ribs.push([
                x,
                Lr.rib * (0.45 + rr() * 0.25)
            ]);
            last = x;
        }
    }
    return {
        id,
        k,
        w,
        lv,
        dia,
        base,
        crowns,
        trees,
        line,
        step: dia / (k ? 7 : 16),
        ribs
    };
}
const ridgePts = (G)=>{
    const pts = [
        [
            -G.w / 2,
            0
        ]
    ], N = Math.ceil(G.w / G.step);
    for(let i = 0; i <= N; i++){
        const x = -G.w / 2 + i / N * G.w;
        pts.push([
            x,
            G.line(x)
        ]);
    }
    pts.push([
        G.w / 2,
        0
    ]);
    return pts;
};
export const ridgeOutline = (id, k, o)=>ridgePts(ridgeGeom(id, k, o));
const layerBase = (PAL, k)=>[
        mix(PAL.evergreen, PAL.ink, 0.3),
        shade(mix(mix(PAL.waterDeep, PAL.evergreen, 0.15), PAL.stone, 0.15), 0.2),
        shade(mix(mix(PAL.water, PAL.waterDeep, 0.3), PAL.stone, 0.3), 0.46)
    ][k];
const nearTones = (PAL)=>[
        mix(PAL.evergreen, PAL.ink, 0.3),
        mix(mix(PAL.moss, PAL.evergreen, 0.4), PAL.ink, 0.18),
        mix(PAL.evergreen, PAL.ink, 0.18),
        mix(PAL.gamboge, PAL.templeYellow, 0.4),
        mix(PAL.persimmon, PAL.gamboge, 0.15),
        mix(PAL.cinnabar, PAL.persimmon, 0.3),
        mix(PAL.ochre, PAL.gamboge, 0.3)
    ];
const rockTone = (PAL)=>mix(mix(PAL.ochre, PAL.pillar, 0.42), PAL.stone, 0.3);
const ell = (g, x, y, a, b, rot)=>{
    g.beginPath();
    g.ellipse(x, y, a, b, rot, 0, Math.PI * 2);
    g.fill();
};
const FT = {
    round: [
        0.95,
        1.2
    ],
    ginkgo: [
        0.72,
        1.5
    ],
    cone: [
        0.62,
        1.85
    ],
    willow: [
        1.15,
        1.2
    ],
    wide: [
        1.45,
        1.05
    ],
    bush: [
        1.2,
        0.7
    ]
};
const FKINDS = [
    [
        'round',
        0.26
    ],
    [
        'wide',
        0.2
    ],
    [
        'cone',
        0.2
    ],
    [
        'ginkgo',
        0.17
    ],
    [
        'willow',
        0.17
    ]
];
const farKind = (q)=>{
    for (const [k, p] of FKINDS){
        if (q < p) return k;
        q -= p;
    }
    return 'round';
};
const farHue = (PAL, kind, q, own)=>kind === 'cone' ? [
        PAL.shanBase,
        mix(PAL.shanBase, PAL.shanDark, 0.4),
        mix(PAL.evergreen, PAL.moss, 0.3)
    ][Math.floor(q * 3)] : kind === 'ginkgo' ? [
        PAL.gamboge,
        mix(PAL.gamboge, PAL.ochre, 0.35)
    ][Math.floor(q * 2)] : kind === 'willow' ? mix(PAL.moss, PAL.gamboge, 0.25 + q * 0.25) : own;
function farPoly(kind, dia, seed) {
    const r = rng(seed), [kw, kh] = FT[kind], w = dia * kw, h = dia * kh, a = w / 2, pts = [];
    if (kind === 'cone') {
        const n = 5, L = [];
        for(let i = 0; i < n; i++){
            const t = i / n, y = h * (0.16 + 0.84 * t), b = a * (1 - t) ** 0.9 * (0.9 + r() * 0.2);
            L.push([
                b,
                y
            ], [
                b * 0.55,
                y + h * 0.13
            ]);
        }
        return [
            ...L,
            [
                0,
                h
            ],
            ...L.slice().reverse().map(([x, y])=>[
                    -x * (0.9 + r() * 0.15),
                    y
                ])
        ];
    }
    if (kind === 'willow') {
        const n = 7;
        for(let i = 0; i <= 14; i++){
            const t = Math.PI * i / 14;
            pts.push([
                Math.cos(t) * a,
                h * 0.62 + Math.sin(t) * h * 0.38
            ]);
        }
        for(let i = 0; i < n; i++){
            const x0 = -a + w * i / n, dx = w / n;
            pts.push([
                x0 + dx * 0.15,
                h * (0.14 + r() * 0.2)
            ], [
                x0 + dx * 0.6,
                h * (0.1 + r() * 0.16)
            ], [
                x0 + dx * 0.95,
                h * 0.42
            ]);
        }
        return pts;
    }
    const [cy, b, n, d] = {
        round: [
            0.6,
            0.4,
            7,
            0.14
        ],
        ginkgo: [
            0.6,
            0.4,
            9,
            0.1
        ],
        wide: [
            0.62,
            0.38,
            9,
            0.16
        ],
        bush: [
            0.42,
            0.58,
            6,
            0.16
        ]
    }[kind], ph = r() * 6, jit = Array.from({
        length: n
    }, ()=>1 + (r() - 0.5) * 0.22);
    for(let i = 0; i < n * 6; i++){
        const t = i / (n * 6) * Math.PI * 2, k = Math.floor(i / 6), u = i % 6 / 6, R = jit[k] * (1 - d / 2 + d * Math.sin(u * Math.PI));
        let y = h * cy + Math.sin(t + ph) * h * b * R;
        if (kind === 'wide' && y < h * 0.42) y = h * 0.42 + (y - h * 0.42) * 0.35;
        pts.push([
            Math.cos(t + ph) * a * R,
            Math.min(y, h)
        ]);
    }
    return pts;
}
const polyTop = (pts, x)=>{
    let y = -1e9;
    for(let i = 0, j = pts.length - 1; i < pts.length; j = i++){
        const [x1, y1] = pts[j], [x2, y2] = pts[i];
        if (x1 <= x !== x2 <= x) y = Math.max(y, y1 + (x - x1) / (x2 - x1) * (y2 - y1));
    }
    return y;
};
function farTree(g, PAL, T, c, edge, air = 1) {
    const sh0 = shade;
    {
        const shade = (q, k)=>sh0(q, k * air);
        const pts = farPoly(T.kind, T.dia, T.seed), r = rng(T.seed + 9), [kw, kh] = FT[T.kind], w = T.dia * kw, h = T.dia * kh, path = ()=>{
            g.beginPath();
            pts.forEach(([x, y], i)=>i ? g.lineTo(x, y) : g.moveTo(x, y));
            g.closePath();
        };
        g.save();
        g.translate(T.x, T.y);
        g.lineJoin = g.lineCap = 'round';
        if (T.kind !== 'bush') {
            g.strokeStyle = mix(c, mix(PAL.pillar, PAL.ink, 0.55), air);
            g.lineWidth = T.dia * 0.07;
            g.beginPath();
            g.moveTo(0, -h * 0.03);
            g.lineTo(T.dia * 0.02, h * 0.5);
            g.stroke();
        }
        g.fillStyle = shade(c, -0.2);
        path();
        g.fill();
        g.save();
        path();
        g.clip();
        if (T.kind === 'willow') {
            for(let i = 0; i < 44; i++){
                const x = (r() - 0.5) * w, t = r();
                g.strokeStyle = shade(c, [
                    -0.2,
                    -0.04,
                    0.1
                ][Math.floor(r() * 3)]);
                g.lineWidth = T.dia * 0.022;
                g.beginPath();
                g.moveTo(x * 0.55, h * (0.98 - 0.25 * Math.abs(x / w)));
                g.quadraticCurveTo(x * 0.95, h * 0.75, x, h * (0.1 + t * 0.35));
                g.stroke();
            }
        } else if (T.kind === 'cone') {
            for(let i = 4; i >= 0; i--){
                const t = i / 5, y = h * (0.16 + 0.84 * t), b = w / 2 * (1 - t);
                g.fillStyle = shade(c, i % 2 ? 0.12 : -0.04);
                g.beginPath();
                g.moveTo(-b * 1.1, y);
                g.quadraticCurveTo(-b * 0.3, y + h * 0.1, -b * 0.05, y + h * 0.2);
                g.lineTo(b * 0.5, y + h * 0.02);
                g.closePath();
                g.fill();
                g.strokeStyle = shade(c, -0.42);
                g.lineWidth = T.dia * 0.03;
                g.beginPath();
                g.moveTo(-b * 1.1, y - 0.02 * h);
                g.lineTo(0, y + h * 0.05);
                g.lineTo(b * 1.1, y - 0.02 * h);
                g.stroke();
            }
        } else {
            g.fillStyle = shade(c, 0.1);
            g.save();
            g.translate(-w * 0.09, h * 0.09);
            g.scale(0.82, 0.86);
            path();
            g.fill();
            g.restore();
            g.fillStyle = shade(c, -0.36);
            g.beginPath();
            g.moveTo(-w * 0.6, 0);
            g.lineTo(w * 0.6, 0);
            g.lineTo(w * 0.6, h * 0.3);
            g.quadraticCurveTo(0, h * 0.02, -w * 0.6, h * 0.16);
            g.closePath();
            g.fill();
            if (T.kind !== 'bush') {
                g.strokeStyle = shade(c, -0.42);
                g.lineWidth = T.dia * 0.035;
                g.beginPath();
                for (const [u, v] of [
                    [
                        -0.24,
                        0.72
                    ],
                    [
                        0.22,
                        0.66
                    ],
                    [
                        0.02,
                        0.86
                    ]
                ]){
                    g.moveTo(0, h * 0.12);
                    g.quadraticCurveTo(u * w * 0.3, h * 0.45, u * w, h * v);
                }
                g.stroke();
            }
            const n = T.kind === 'bush' ? 10 : 18;
            for(let i = 0; i < n; i++){
                const x = (r() - 0.5) * w, y = h * (0.2 + r() * 0.8), lit = -x / w + (y / h - 0.6) > 0;
                g.fillStyle = shade(c, lit ? [
                    0.26,
                    0.18,
                    -0.16
                ][i % 3] : [
                    -0.34,
                    -0.28,
                    0.04
                ][i % 3]);
                ell(g, x, y, T.dia * 0.12, T.dia * 0.055, r() * 3);
            }
        }
        g.restore();
        if (edge) {
            g.strokeStyle = rgba(PAL.ink, edge);
            g.lineWidth = T.dia * 0.04;
            path();
            g.stroke();
        }
        g.restore();
    }
}
function farHouse(g, P, PAL, x, y, s, on, flip) {
    const w = 5.2 * s, h = 2.9 * s;
    g.fillStyle = mix(PAL.cream, PAL.stone, 0.22);
    g.fillRect(x - w / 2, y, w, h);
    g.fillStyle = rgba(PAL.ink, 0.22);
    g.fillRect(flip > 0 ? x + w * 0.2 : x - w / 2, y, w * 0.3, h);
    g.fillStyle = mix(PAL.tile, PAL.ink, 0.25);
    g.beginPath();
    g.moveTo(x - w * 0.62, y + h * 0.94);
    g.lineTo(x - w * 0.42, y + h * 1.72);
    g.lineTo(x + w * 0.42, y + h * 1.72);
    g.lineTo(x + w * 0.62, y + h * 0.94);
    g.closePath();
    g.fill();
    g.strokeStyle = shade(PAL.tile, 0.3);
    g.lineWidth = 0.14 * s;
    for(let k = -3; k <= 3; k++){
        g.beginPath();
        g.moveTo(x + k * w * 0.16, y + h);
        g.lineTo(x + k * w * 0.115, y + h * 1.66);
        g.stroke();
    }
    for (const q of [
        -0.24,
        0.16
    ]){
        const a = [
            x + q * w - 0.5 * s,
            y + h * 0.28,
            1.05 * s,
            1.25 * s
        ];
        g.fillStyle = shade(PAL.pillar, -0.3);
        g.fillRect(a[0] - 0.18 * s, a[1] - 0.18 * s, a[2] + 0.36 * s, a[3] + 0.36 * s);
        g.fillStyle = PAL.lampLight;
        g.fillRect(...a);
        if (on) P.glow((gg)=>gg.fillRect(...a));
        g.fillStyle = shade(PAL.pillar, -0.3);
        g.fillRect(a[0] + a[2] / 2 - 0.07 * s, a[1], 0.14 * s, a[3]);
    }
}
function crown(g, PAL, r, x, y, rad, c, ink, edge, leaves, twig = true) {
    const dk = shade(c, -ink), lt = shade(c, ink * 0.75);
    g.fillStyle = dk;
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fill();
    if (edge) {
        g.strokeStyle = rgba(PAL.ink, edge);
        g.lineWidth = rad * 0.1;
        g.stroke();
    }
    g.fillStyle = lt;
    g.beginPath();
    g.arc(x - rad * 0.2, y + rad * 0.2, rad * 0.78, 0, Math.PI * 2);
    g.fill();
    for(let i = 0; i < leaves; i++){
        const a = r() * Math.PI * 2, q = rad * (0.2 + 0.68 * Math.sqrt(r())), lx = x + Math.cos(a) * q, ly = y + Math.sin(a) * q, lit = (lx - (x - rad * 0.2)) ** 2 + (ly - (y + rad * 0.2)) ** 2 < (rad * 0.7) ** 2;
        g.fillStyle = lit ? shade(c, -ink * 0.8) : shade(c, ink * 0.7);
        ell(g, lx, ly, rad * 0.22, rad * 0.1, a);
    }
    if (!twig) return;
    g.strokeStyle = rgba(PAL.ink, edge);
    g.lineWidth = rad * 0.1;
    g.beginPath();
    g.moveTo(x + rad * 0.04, y - rad * 1.22);
    g.lineTo(x, y - rad * 0.9);
    g.stroke();
}
function rocks(g, PAL, G, r) {
    const rock = rockTone(PAL), Lr = FAR.layers[0];
    for (const [x, dy, s] of FAR.rock){
        const cy = G.base(x) - dy, j = ()=>(r() - 0.5) * s * 0.26, b = cy - s * 0.55, mx = x + s * 0.15, my = cy + s * 0.1;
        const P0 = [
            [
                x - s,
                b
            ],
            [
                x - s * 0.88 + j(),
                cy + s * 0.25 + j()
            ],
            [
                x - s * 0.35 + j(),
                cy + s * 0.8 + j()
            ],
            [
                x + s * 0.5 + j(),
                cy + s * 0.5 + j()
            ],
            [
                x + s * 1.02 + j(),
                cy - s * 0.05 + j()
            ],
            [
                x + s * 0.9,
                b
            ]
        ];
        const poly = (Q)=>{
            g.beginPath();
            Q.forEach(([px, py], i)=>i ? g.lineTo(px, py) : g.moveTo(px, py));
            g.closePath();
        };
        poly(P0);
        g.fillStyle = shade(rock, -0.24);
        g.fill();
        g.save();
        g.clip();
        poly([
            P0[1],
            P0[2],
            P0[3],
            [
                mx + s * 0.2,
                my - s * 0.12
            ],
            [
                x - s * 0.55,
                cy - s * 0.1
            ]
        ]);
        g.fillStyle = shade(rock, 0.24);
        g.fill();
        g.restore();
        poly(P0);
        g.strokeStyle = rgba(PAL.ink, 0.6);
        g.lineWidth = s * 0.08;
        g.lineJoin = 'round';
        g.stroke();
        for (const u of [
            0.85
        ]){
            const rad = Lr.dia[0] * 0.27 * (0.8 + r() * 0.4);
            crown(g, PAL, r, x + u * s, cy - s * (1.25 - FAR.rockFeet) - rad * 0.3, rad, [
                mix(PAL.evergreen, PAL.ink, 0.3),
                mix(PAL.evergreen, PAL.ink, 0.18)
            ][Math.floor(r() * 2)], Lr.ink, 0.3, 6);
        }
    }
}
export function paintRidge(PAL, id, k, o) {
    const G = ridgeGeom(id, k, o), Lr = FAR.layers[k], base = layerBase(PAL, k), r = rng(900 + k + ID(id) * 50), tones = k === 0 ? nearTones(PAL) : [
        base,
        shade(base, -0.04),
        shade(base, 0.035)
    ], edge = [
        0.42,
        0.16,
        0.08
    ][k];
    const pick = ()=>{
        if (k) return tones[Math.floor(r() * tones.length)];
        let q = r(), i = 0;
        while(i < FAR.mix.length - 1 && q > FAR.mix[i])q -= FAR.mix[i++];
        return tones[i];
    };
    return (P)=>{
        P.fill(base);
        P.draw((g)=>{
            g.fillStyle = shade(base, -Lr.face);
            for (const [x0, ws] of G.ribs){
                const y0 = G.base(x0), y1 = G.base(x0 + ws), ye = y0 * Lr.reach;
                g.beginPath();
                g.moveTo(x0, y0 + G.dia);
                g.lineTo(x0 + ws, y1 + G.dia);
                g.lineTo(x0 + ws * 0.75 + (y0 - ye) * Lr.lean, ye);
                g.closePath();
                g.fill();
            }
            const rowsOf = [];
            for(let row = Lr.rows - 1; row >= 1; row--)for(let x = -G.w / 2 + row % 2 * G.dia * 0.45; x <= G.w / 2; x += G.dia * Lr.gap){
                const rad = G.dia / 2 * (0.7 + r() * 0.6), xx = x + (r() - 0.5) * G.dia * 0.3 * Lr.gap, yy = G.base(xx) - rad * Lr.sink - row * G.dia * 0.66 * Math.sqrt(Lr.gap);
                if (yy > rad * 0.4) rowsOf.push([
                    row,
                    xx,
                    yy,
                    rad,
                    pick()
                ]);
            }
            if (G.trees) for (const T of G.trees){
                const c = pick();
                farTree(g, PAL, T, farHue(PAL, T.kind, T.q, Math.abs(T.x) < G.dia * 1.1 ? tones[1] : c), edge);
            }
            else for (const [x, y, rad] of G.crowns){
                const c = pick();
                crown(g, PAL, r, x, y, rad, k === 0 && Math.abs(x) < G.dia * 1.1 ? tones[1] : c, Lr.ink, edge, Lr.leaf, k === 0);
            }
            if (k === 0 && id === 'baochu') {
                rowsOf.sort((p, q)=>p[0] - q[0]);
                for (const [, x, y, rad, c] of rowsOf){
                    if (k) {
                        crown(g, PAL, r, x, y, rad, c, Lr.ink, edge, Lr.leaf, false);
                        continue;
                    }
                    const q = r(), kind = farKind(q);
                    farTree(g, PAL, {
                        kind,
                        dia: rad * 1.8,
                        seed: 3000 + Math.floor(q * 1e5),
                        x,
                        y: y - rad * 0.95
                    }, farHue(PAL, kind, r(), c), edge);
                }
                rocks(g, PAL, G, rng(77));
            } else {
                rowsOf.sort((p, q)=>p[0] - q[0]);
                for (const [, x, y, rad, c] of rowsOf){
                    if (k) {
                        crown(g, PAL, r, x, y, rad, c, Lr.ink, edge, Lr.leaf, false);
                        continue;
                    }
                    const q = r(), kind = farKind(q);
                    farTree(g, PAL, {
                        kind,
                        dia: rad * 1.8,
                        seed: 3000 + Math.floor(q * 1e5),
                        x,
                        y: y - rad * 0.95
                    }, farHue(PAL, kind, r(), c), edge);
                }
            }
            if (k === 0 && FAR.lights && !o?.w) {
                const F = FAR.lights, rl = rng(4100 + ID(id));
                for(let x = -G.w / 2 + F.step[0]; x < G.w / 2 - F.step[0]; x += F.step[0] + rl() * (F.step[1] - F.step[0])){
                    if (Math.abs(x) < F.clear) continue;
                    farHouse(g, P, PAL, x, F.y[0] + rl() * (F.y[1] - F.y[0]), F.s[0] + rl() * (F.s[1] - F.s[0]), rl() < F.lit, rl() - 0.5);
                }
            }
            const pts = ridgePts(G);
            g.strokeStyle = rgba(PAL.cream, k === 0 ? 0.5 : 0.7);
            g.lineWidth = Lr.lip * 2;
            g.lineJoin = 'round';
            g.beginPath();
            const Q = pts.slice(1, -1);
            for(let i = 1; i < Q.length; i++)if (Q[i][1] >= Q[i - 1][1] - 0.02 * G.step) {
                g.moveTo(Q[i - 1][0], Q[i - 1][1]);
                g.lineTo(Q[i][0], Q[i][1]);
            }
            g.stroke();
        });
    };
}
export function sailGeom(id, i, o = {}) {
    const S = FAR.sails[i], w = o.w || S.w, lv = o.lv || 1, r = rng(700 + i * 13 + SD(id) * 91), n1 = noise1(710 + i * 7 + SD(id) * 31), peaks = [], hi = o.w ? 1 : SIDES[id].high[i];
    for(let j = 0; j < S.peaks; j++){
        const hp = S.relief * (0.42 + r() * 0.58);
        peaks.push([
            (-0.5 + (j + 0.5 + (r() - 0.5) * 0.6) / S.peaks) * S.w,
            hp,
            hp * (1.5 + r() * 0.9),
            hp * (2 + r() * 1.3)
        ]);
    }
    if (o.w) {
        const A = FAR.catalog.sails.peaks[i], full = S.level + S.relief, n2 = noise1(760 + i * 11 + ID(id) * 31), K = A.map(([u, h, hw])=>[
                u * w,
                h * full * 0.55,
                hw * w,
                hw * w,
                h
            ]);
        const body = (x)=>{
            let y = 0;
            for (const [xp, , hw, , h] of K)y = Math.max(y, h * (0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, Math.abs(x - xp) / hw))) ** 0.8);
            return Math.max(0, lv * full * (y + 0.07 * (n2((x / w + 0.5) * 9) - 0.5) * Math.min(1, y * 3)));
        };
        return {
            S,
            w,
            lv,
            peaks: K,
            body,
            line: (x)=>{
                const y = body(x);
                return y + Math.min(1, y / (lv * full) * 5) * lv * S.bump[0] * Math.abs(Math.sin(x / S.bump[1] * Math.PI * 2 + i)) ** 0.7;
            },
            step: S.bump[1] / 12
        };
    }
    const body = (x)=>{
        let y = 0;
        for (const [xp, hp, wl, wr] of peaks){
            const t = x < xp ? (xp - x) / wl : (x - xp) / wr;
            const q = Math.sqrt(t * t + 0.012);
            if (q < 1) y = Math.max(y, hp * (1 - q) ** 1.25);
        }
        const dp = SD(id) < 2 && S.dip && S.dip[ID(id)], sad = dp ? 1 - dp[0] * Math.exp(-((x / dp[1]) ** 2)) : 1;
        return lv * hi * sad * (S.level + y + S.relief * (0.2 * (n1((x / S.w + 0.5) * 11) - 0.5) + 0.1 * (n1((x / S.w + 0.5) * 29 + 7) - 0.5)));
    };
    const line = (x)=>body(x) + lv * S.bump[0] * Math.abs(Math.sin(x / S.bump[1] * Math.PI + i)) ** 0.7;
    return {
        S,
        w,
        lv,
        peaks,
        body,
        line,
        step: S.bump[1] / 6
    };
}
const sailPts = (G)=>{
    const pts = [
        [
            -G.w / 2,
            0
        ]
    ], N = Math.ceil(G.w / G.step);
    for(let k = 0; k <= N; k++){
        const x = -G.w / 2 + k / N * G.w;
        pts.push([
            x,
            G.line(x)
        ]);
    }
    pts.push([
        G.w / 2,
        0
    ]);
    return pts;
};
export const sailOutline = (id, i, o)=>sailPts(sailGeom(id, i, o));
const sailBase = (PAL, i)=>mix(mix(shade(mix(mix(PAL.waterDeep, PAL.evergreen, 0.15), PAL.stone, 0.15), FAR.sailTone[0]), shade(layerBase(PAL, 2), FAR.sailTone[1]), FAR.sailTone[2][i]), PAL.ochre, FAR.sailWarm[i]);
export const farTreeFeet = [];
export const farCastCam = (id)=>FAR.cast.cam[ID(id)];
function castLine(id, i, ridge = id) {
    const [dc, lc, hc] = FAR.cast.cam[ID(id)], F = i ? sailGeom(id, i - 1) : ridgeGeom(ridge, 0), t = (FAR.sails[i].d - dc) / ((i ? FAR.sails[i - 1].d : FAR.layers[0].d) - dc);
    return (x)=>hc + (F.line(lc + (x - lc) / t) - hc) * t;
}
const bareFeet = (id)=>{
    const lo = [
        'west',
        'east'
    ].map((q)=>castLine(id, 0, q));
    return (t)=>t.y - Math.min(...lo.map((f)=>f(t.x))) > FAR.hillClear * t.dia;
};
const farHang = {};
export const farTreeOnHill = (id)=>farHang[id] ?? -1;
export function paintSail(PAL, id, i, o) {
    const G = sailGeom(id, i, o), S = G.S, c = sailBase(PAL, i), top = G.lv * (S.level + S.relief);
    return (P)=>{
        P.fill(c);
        P.draw((g)=>{
            const RL = FAR.relief, by = RL.by[i], F = RL.facet, T = RL.trees;
            const dark = shade(c, -F.dark * by), mid = shade(c, -F.mid * by), lit = shade(c, F.lit * by);
            const n2 = noise1(2300 + i * 19 + ID(id) * 41), wob = (x, f)=>n2((x / S.w + 0.5) * f) - 0.5, curve = (col, top, bot)=>{
                g.fillStyle = col;
                g.beginPath();
                let k = 0;
                for(let x = -G.w / 2; x <= G.w / 2; x += G.step * 2)k++ ? g.lineTo(x, top(x)) : g.moveTo(x, top(x));
                for(let x = G.w / 2; x >= -G.w / 2; x -= G.step * 2)g.lineTo(x, bot(x));
                g.closePath();
                g.fill();
            };
            const H1 = G.lv * S.relief;
            curve(lit, (x)=>G.line(x) + 2, (x)=>G.body(x) - H1 * (F.cap + F.wave * wob(x, 23)));
            curve(mid, (x)=>G.body(x) * F.foot + H1 * F.wave * wob(x, 17), ()=>-1);
            for (const [xp, hp, wl, wr] of G.peaks){
                const x1 = xp + wr * F.wide, dx = x1 - xp, y0 = G.line(xp) + 2, yb = G.body(xp) * 0.12, up = [], dn = [];
                for(let k = 0; k <= 48; k++){
                    const x = xp + dx * k / 48;
                    up.push([
                        x,
                        G.line(x) + 2
                    ]);
                }
                for(let k = 0; k <= 24; k++){
                    const t = k / 24;
                    const zq = t * (F.zig.length - 1), zi = Math.min(F.zig.length - 2, Math.floor(zq)), zz = F.zig[zi] + (F.zig[zi + 1] - F.zig[zi]) * (zq - zi);
                    dn.push([
                        xp + dx * (F.spur * t + zz * (0.7 + wob(xp, 90))),
                        y0 + (yb - y0) * t
                    ]);
                }
                const R = Math.min(dx, (y0 - yb) * 1.1) * F.fade, gr = g.createRadialGradient(xp, y0, 0, xp, y0, R);
                gr.addColorStop(0, rgba(dark, 1));
                gr.addColorStop(0.35, rgba(dark, 0.8));
                gr.addColorStop(1, rgba(dark, 0));
                g.fillStyle = gr;
                g.beginPath();
                [
                    ...dn.reverse(),
                    ...up,
                    [
                        x1,
                        yb
                    ]
                ].forEach(([x, y], k)=>k ? g.lineTo(x, y) : g.moveTo(x, y));
                g.closePath();
                g.fill();
            }
            if (i < RL.treesOn && (o && o.w || SIDES[id].high[i + 1])) {
                const r3 = rng(2600 + i * 29 + ID(id) * 67), hues = [
                    PAL.evergreen,
                    PAL.persimmon,
                    PAL.moss,
                    PAL.evergreen,
                    PAL.ochre
                ], L = [], ground = [], CF = o && o.w ? null : castLine(id, i), HL = CF && !i && (id === 'baochu' || id === 'leifeng') ? bareFeet(id) : null;
                for(let row = 0; row < T.rows; row++)for(let x = -G.w / 2 + r3() * T.gap; x < G.w / 2; x += T.gap * (0.7 + r3() * 0.8)){
                    const gv = n2((x / S.w + 0.5) * T.grove[0] + row * 3.7);
                    if (gv < T.grove[1] + T.grove[2] * i * 0.5) continue;
                    const n = Math.max(1, Math.round((T.n[0] + r3() * (T.n[1] - T.n[0])) * Math.min(1, 0.4 + (gv - T.grove[1]) * 4))), D = T.dia * T.shrink ** i * (T.vary[0] + r3() * (T.vary[1] - T.vary[0])), yb = CF ? CF(x) + D * (row * T.tier - T.sunk) : G.body(x) - D * T.top - row * D * T.drop * (0.8 + r3() * 0.6), half = n * D * T.step * 0.5 + D * 0.5, gy = CF ? (tx)=>yb + CF(tx) - CF(x) - ((tx - x) / half) ** 2 * D * T.sunk : (tx)=>yb + (G.body(tx) - G.body(x)) * T.lean - ((tx - x) / half) ** 2 * D * 0.3;
                    if (CF && (row >= T.tiers || G.body(x) - CF(x) < D * (1.3 + row * T.tier)) || yb < D * 0.4 || Math.abs(x) < T.clear + half) continue;
                    if (!CF) {
                        const hw = half * T.slope[0], N = 24, foot = (tx)=>Math.min(gy(tx), G.body(tx) - D * 0.7) + D * 0.1, g2 = g.createLinearGradient(0, yb, 0, yb - D * T.slope[1]);
                        g2.addColorStop(0, rgba(shade(c, -T.slope[2] * T.air ** i), 0.95));
                        g2.addColorStop(1, rgba(shade(c, -T.slope[2] * T.air ** i), 0));
                        ground.push(()=>{
                            g.fillStyle = g2;
                            g.beginPath();
                            for(let k = 0; k <= N; k++){
                                const tx = x - hw + 2 * hw * k / N;
                                k ? g.lineTo(tx, foot(tx)) : g.moveTo(tx, foot(tx));
                            }
                            for(let k = N; k >= 0; k--){
                                const q = -1 + 2 * k / N, tx = x + hw * q;
                                g.lineTo(tx, foot(tx) - D * T.slope[1] * Math.sqrt(1 - q * q));
                            }
                            g.closePath();
                            g.fill();
                        });
                    }
                    for(let q = 0; q < n; q++){
                        const u = q - (n - 1) / 2, dia = D * (0.65 + r3() * 0.6), tx = x + u * D * T.step;
                        L.push({
                            row,
                            kind: r3() < T.cone ? 'cone' : 'round',
                            dia,
                            seed: 8000 + i * 400 + L.length,
                            x: tx,
                            y: Math.min(gy(tx), G.body(tx) - dia * 1.2) - dia * 0.2,
                            c: mix(c, hues[Math.floor(r3() * hues.length)], T.hue * T.air ** i),
                            z: 1
                        });
                        if (CF) {
                            const e = L[L.length - 1];
                            farTreeFeet.push({
                                id,
                                i,
                                x: +tx.toFixed(1),
                                over: +((e.y - CF(tx)) / dia).toFixed(3),
                                sunk: +((CF(x) - yb) / D).toFixed(3)
                            });
                        }
                    }
                    for(let q = 0; q <= n; q++){
                        const tx = x + (q - n / 2) * D * T.step, dia = D * (0.55 + r3() * 0.3);
                        L.push({
                            row,
                            kind: 'bush',
                            dia,
                            seed: 9000 + i * 400 + L.length,
                            x: tx,
                            y: Math.min(gy(tx), G.body(tx) - dia) - D * 0.24,
                            c: mix(c, [
                                PAL.evergreen,
                                PAL.moss
                            ][q % 2], T.hue * 0.8 * T.air ** i),
                            z: 0
                        });
                    }
                }
                if (HL) {
                    const n = L.length;
                    for(let q = n - 1; q >= 0; q--)if (HL(L[q])) L.splice(q, 1);
                    farHang[id] = L.filter(HL).length;
                }
                ground.forEach((f)=>f());
                L.sort((p, q)=>p.row - q.row || q.z - p.z || q.y - p.y);
                for (const t of L)if (t.y > 0) farTree(g, PAL, t, t.c, T.edge * T.air ** i, T.air ** i);
            }
            const CL = o && o.w ? null : castLine(id, i), CS = FAR.catalog.sails, front = !CL && i ? sailGeom(id, i - 1, {
                w: CS.widths[i - 1],
                lv: CS.lv[i - 1]
            }) : null;
            if (CL) {
                g.lineJoin = 'round';
                g.lineCap = 'round';
                for (const [lw, al] of FAR.cast.bands){
                    g.strokeStyle = rgba(PAL.ink, al);
                    g.lineWidth = lw;
                    g.beginPath();
                    for(let x = -G.w / 2, k = 0; x <= G.w / 2; x += G.step * 2, k++){
                        const y = CL(x);
                        if (k) g.lineTo(x, y);
                        else g.moveTo(x, y);
                    }
                    g.stroke();
                }
            }
            const bs = FAR.birds;
            if (i === bs.sail[ID(id)]) for (const [bx, f, sp] of bs.at){
                const x0 = bx * (CL ? 1 : o.w / S.w * 1.6), w2 = sp / 2 * (CL ? bs.span[ID(id)] : bs.catalog), lo = CL ? CL(x0) : front ? front.line(x0) + w2 * 0.4 : 0.7 * S.level * G.lv, hi = G.line(x0), y = Math.max(lo + w2 * 0.5, lo + w2 * 0.5 + (hi - lo - w2 * 1.6) * f);
                g.save();
                g.translate(x0, y);
                g.scale(w2, w2);
                g.rotate(0.12);
                for (const m of [
                    -1,
                    1
                ]){
                    g.fillStyle = shade(PAL.cream, 0.5);
                    g.beginPath();
                    g.moveTo(0, -0.1);
                    g.quadraticCurveTo(m * 0.35, 0.55, m, 0.32 + (m > 0 ? 0.1 : 0));
                    g.quadraticCurveTo(m * 0.6, 0.22, m * 0.5, 0.12);
                    g.quadraticCurveTo(m * 0.25, 0.12, 0, -0.18);
                    g.closePath();
                    g.fill();
                    g.fillStyle = mix(PAL.ink, PAL.stone, 0.35);
                    g.beginPath();
                    g.moveTo(m, 0.32 + (m > 0 ? 0.1 : 0));
                    g.lineTo(m * 0.72, 0.46);
                    g.lineTo(m * 0.66, 0.24);
                    g.closePath();
                    g.fill();
                }
                g.fillStyle = shade(PAL.cream, 0.6);
                g.beginPath();
                g.ellipse(0.02, -0.1, 0.34, 0.09, 0, 0, 6.3);
                g.fill();
                g.strokeStyle = shade(PAL.cream, 0.4);
                g.lineWidth = 0.06;
                g.beginPath();
                g.moveTo(-0.28, -0.08);
                g.lineTo(-0.52, -0.02);
                g.stroke();
                g.fillStyle = mix(PAL.ochre, PAL.ink, 0.4);
                g.beginPath();
                g.moveTo(-0.5, 0.02);
                g.lineTo(-0.7, -0.05);
                g.lineTo(-0.5, -0.06);
                g.fill();
                g.fillRect(0.32, -0.13, 0.32, 0.035);
                g.restore();
            }
            const Q = sailPts(G).slice(1, -1);
            g.lineJoin = g.lineCap = 'round';
            for (const lit of [
                false,
                true
            ]){
                const [kw, al] = RL.rim[lit ? 0 : 1];
                g.fillStyle = rgba(PAL.cream, al);
                let run = [];
                const flush = ()=>{
                    const n = run.length;
                    if (n >= RL.rimMin) {
                        g.beginPath();
                        run.forEach(([x, y], k)=>k ? g.lineTo(x, y + 1) : g.moveTo(x, y + 1));
                        for(let k = n - 1; k >= 0; k--)g.lineTo(run[k][0], run[k][1] - S.lip * kw * RL.rimW * Math.sin(Math.PI * (k + 0.5) / n) ** 0.8);
                        g.closePath();
                        g.fill();
                    }
                    run = [];
                };
                for(let k = 1; k < Q.length; k++){
                    if (G.body(Q[k][0]) >= G.body(Q[k - 1][0]) === lit) {
                        if (!run.length) run.push(Q[k - 1]);
                        run.push(Q[k]);
                    } else flush();
                }
                flush();
            }
        });
    };
}
const mistLine = (x)=>{
    const [h, lobe] = FAR.mist;
    return h * (0.42 + 0.58 * Math.abs(Math.sin(x / lobe * Math.PI + 0.7)) ** 0.7 + 0.08 * Math.sin(x / 9.7));
};
const mistY = (x, w, ox)=>mistLine(x + ox) * Math.min(1, Math.sqrt(Math.max(0, 1 - Math.abs(2 * x / w) ** 2.6)));
export function mistOutline(w = FAR.mistW, ox = 0) {
    const pts = [], N = Math.ceil(w / 2);
    for(let i = 0; i <= N; i++){
        const x = -w / 2 + i / N * w;
        pts.push([
            x,
            mistY(x, w, ox)
        ]);
    }
    return pts;
}
export const paintMist = (PAL, w = FAR.mistW, ox = 0)=>(P)=>{
        const B = FAR.bank, c = shade(mix(PAL.moss, PAL.ochre, B.mix), B.tone), R = rng(977 + ox);
        P.fill(c);
        P.draw((g)=>{
            for(let x = -w / 2; x < w / 2; x += B.bush[0] * (0.6 + R() * 0.8)){
                const y = mistY(x, w, ox), r = B.bush[1] * (0.6 + R() * 0.7);
                g.fillStyle = rgba(shade(R() < 0.25 ? PAL.persimmon : R() < 0.5 ? PAL.ochre : PAL.evergreen, B.tone * 0.5), 0.85);
                g.beginPath();
                g.ellipse(x, y * (0.35 + R() * 0.35), r * 1.25, r, 0, 0, 6.3);
                g.fill();
            }
            g.lineCap = 'round';
            for(let x = -w / 2; x < w / 2; x += B.reed[0] * (0.5 + R())){
                const y = mistY(x, w, ox), h = Math.min(y * 0.9, B.reed[1] * (0.6 + R() * 0.6));
                g.strokeStyle = rgba(R() < 0.5 ? shade(c, 0.28) : shade(c, -0.3), 0.8);
                g.lineWidth = B.reed[2];
                g.beginPath();
                g.moveTo(x, y * 0.12);
                g.quadraticCurveTo(x + 0.2, h * 0.6, x + (R() - 0.3) * 1.4, h);
                g.stroke();
            }
            g.strokeStyle = rgba(shade(c, 0.35), 0.7);
            g.lineWidth = 0.35;
            g.beginPath();
            for(let x = -w / 2; x <= w / 2; x += 2)x > -w / 2 ? g.lineTo(x, mistY(x, w, ox)) : g.moveTo(x, mistY(x, w, ox));
            g.stroke();
        });
    };
const midTrees = (ox)=>{
    const M = FAR.mid, R = rng(431 + ox), T = [];
    let last = '';
    for(let x = -M.w / 2 + M.r[1]; x < M.w / 2 - M.r[1]; x += M.gap * (0.55 + R() * 1.1)){
        const e = Math.min(1, (M.w / 2 - Math.abs(x)) / (M.w * 0.22));
        let kind = R() < M.bush || e < 0.45 ? 'bush' : farKind(R());
        if (kind === last) kind = 'bush';
        last = kind;
        const dia = (M.r[0] + R() * (M.r[1] - M.r[0])) * 2 * (0.5 + 0.5 * e), t = {
            kind,
            dia,
            seed: 5200 + ox * 31 + T.length,
            x,
            y: M.bank * 0.7,
            q: R(),
            c: R()
        };
        t.pts = farPoly(kind, dia, t.seed);
        T.push(t);
    }
    return T;
};
export function midOutline(ox = 0) {
    const M = FAR.mid, T = midTrees(ox), pts = [
        [
            -M.w / 2,
            0
        ],
        [
            M.w / 2,
            0
        ]
    ], N = 420;
    for(let i = N; i >= 0; i--){
        const x = -M.w / 2 + i / N * M.w;
        let y = M.bank * Math.min(1, (M.w / 2 - Math.abs(x)) / 3 + 0.15);
        for (const t of T)if (Math.abs(x - t.x) < t.dia) y = Math.max(y, t.y + polyTop(t.pts, x - t.x));
        pts.push([
            x,
            y
        ]);
    }
    return pts;
}
export const paintMid = (PAL, ox = 0)=>(P)=>{
        const M = FAR.mid, R = rng(77 + ox), base = shade(mix(PAL.moss, PAL.ochre, 0.4), -0.1), cols = [
            PAL.evergreen,
            PAL.moss,
            PAL.gamboge,
            PAL.persimmon,
            PAL.moss,
            PAL.cinnabar
        ];
        P.fill(shade(PAL.evergreen, -0.3));
        P.draw((g)=>{
            const T = midTrees(ox);
            for (const t of [
                ...T.filter((q)=>q.kind !== 'bush'),
                ...T.filter((q)=>q.kind === 'bush')
            ])farTree(g, PAL, t, farHue(PAL, t.kind, t.q, cols[Math.floor(t.c * cols.length)]), 0.5);
            g.fillStyle = base;
            g.fillRect(-M.w / 2, -1, M.w, 1 + M.bank);
            g.strokeStyle = rgba(shade(base, 0.4), 0.8);
            g.lineWidth = 0.16;
            for(let x = -M.w / 2; x < M.w / 2; x += 0.7 + R()){
                g.beginPath();
                g.moveTo(x, 0.1);
                g.lineTo(x + R() - 0.5, M.bank * (0.7 + R() * 0.5));
                g.stroke();
            }
        });
    };
function cityGeom(i) {
    const S = FAR.sails[i], [lo, hi, wa, wb] = SIDES.east.city[i], r = rng(5200 + i * 37), n = noise1(5300 + i * 11), B = [];
    let x = -S.w / 2;
    while(x < S.w / 2){
        const w = wa + r() * (wb - wa), tall = n((x / S.w + 0.5) * 13), h = lo + (hi - lo) * Math.min(1, Math.max(0, tall * 0.8 + r() * 0.35 - 0.08)), q = r();
        B.push({
            x,
            w,
            h,
            kind: h > lo + (hi - lo) * 0.62 ? q < 0.45 ? 'step' : q < 0.7 ? 'spire' : 'slant' : q < 0.7 ? 'flat' : 'step',
            q: r()
        });
        x += w + (r() < 0.22 ? 1.5 + r() * 4 : 0);
    }
    return {
        S,
        i,
        B,
        base: lo * 0.55
    };
}
const cityTop = ({ x, w, h, kind })=>kind === 'step' ? [
        [
            x,
            h * 0.84
        ],
        [
            x + w * 0.2,
            h * 0.84
        ],
        [
            x + w * 0.2,
            h
        ],
        [
            x + w * 0.8,
            h
        ],
        [
            x + w * 0.8,
            h * 0.84
        ],
        [
            x + w,
            h * 0.84
        ]
    ] : kind === 'slant' ? [
        [
            x,
            h * 0.88
        ],
        [
            x + w,
            h
        ]
    ] : kind === 'spire' ? [
        [
            x,
            h * 0.9
        ],
        [
            x + w * 0.42,
            h * 0.95
        ],
        [
            x + w * 0.47,
            h * 1.12
        ],
        [
            x + w * 0.53,
            h * 1.12
        ],
        [
            x + w * 0.58,
            h * 0.95
        ],
        [
            x + w,
            h * 0.9
        ]
    ] : [
        [
            x,
            h
        ],
        [
            x + w,
            h
        ]
    ];
export function cityOutline(i) {
    const { S, B, base } = cityGeom(i), pts = [
        [
            -S.w / 2,
            0
        ]
    ];
    for (const b of B){
        pts.push([
            b.x,
            base
        ], ...cityTop(b), [
            b.x + b.w,
            base
        ]);
    }
    const e = Math.max(S.w / 2, B[B.length - 1].x + B[B.length - 1].w);
    pts.push([
        e + 0.1,
        base
    ], [
        e + 0.1,
        0
    ]);
    return pts.filter((p, k)=>!k || Math.hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1]) > 1e-3);
}
export const paintCity = (PAL, i)=>(P)=>{
        const { S, B } = cityGeom(i), far = i / 2, sky = mix(PAL.stone, PAL.cream, 0.45), cols = [
            PAL.whiteWall,
            PAL.stone,
            mix(PAL.ochre, PAL.cream, 0.5),
            mix(PAL.tile, PAL.stone, 0.5),
            mix(PAL.waterDeep, PAL.stone, 0.4)
        ].map((c)=>mix(shade(c, -0.12), sky, 0.18 + far * 0.42)), r = rng(5600 + i * 7);
        P.fill(cols[1]);
        const wins = [], glow = [];
        P.draw((g)=>{
            for (const b of B){
                const c = cols[Math.floor(b.q * cols.length)], T = cityTop(b);
                g.fillStyle = c;
                g.beginPath();
                g.moveTo(b.x, -1);
                for (const [x, y] of T)g.lineTo(x, y);
                g.lineTo(b.x + b.w, -1);
                g.closePath();
                g.fill();
                g.save();
                g.clip();
                g.fillStyle = shade(c, -0.13);
                g.fillRect(b.x + b.w * 0.72, -1, b.w, b.h * 1.3);
                const st = 2.6, sw = 1.9;
                for(let y = 3; y < b.h * 0.82 - 1.5; y += st)for(let x = b.x + 1.1; x < b.x + b.w - 1.6; x += sw){
                    const k = r();
                    g.fillStyle = shade(c, k < 0.5 ? -0.24 : -0.32);
                    g.fillRect(x, y, 0.95, 1.35);
                    if (k > 0.66) glow.push([
                        x,
                        y
                    ]);
                }
                g.restore();
                g.strokeStyle = rgba(PAL.cream, 0.75 - far * 0.3);
                g.lineWidth = 0.5;
                g.beginPath();
                T.forEach(([x, y], k)=>k ? g.lineTo(x, y - 0.25) : g.moveTo(x, y - 0.25));
                g.stroke();
                g.strokeStyle = rgba(PAL.ink, 0.28 - far * 0.12);
                g.lineWidth = 0.35;
                g.beginPath();
                g.moveTo(b.x + b.w, 0);
                g.lineTo(b.x + b.w, T[T.length - 1][1]);
                g.stroke();
            }
        });
        P.glow((g)=>{
            g.globalAlpha = 0.85 - far * 0.35;
            g.fillStyle = mix(PAL.gamboge, PAL.cream, 0.35);
            for (const [x, y] of glow)g.fillRect(x, y, 0.95, 1.35);
        });
    };
const sym = (L)=>[
        ...L,
        ...L.slice().reverse().map(([x, y])=>[
                -x,
                y
            ])
    ];
const faces = (g, PAL, w, y0, y1)=>{
    g.fillStyle = rgba(PAL.cream, 0.18);
    g.fillRect(-w / 2, y0, w * 0.26, y1 - y0);
    g.fillStyle = rgba(PAL.ink, 0.24);
    g.fillRect(w * 0.2, y0, w * 0.3, y1 - y0);
};
const rings = (L, y0, sh, sw, n, rw, a = 0.16, b = 0.6)=>{
    for(let i = 0; i < n; i++){
        const ya = y0 + sh * (a + i * (b - a) / n), q = rw * (1 - i * 0.1) / 2, t = sh * (b - a) / n;
        L.push([
            -sw / 2,
            ya
        ], [
            -q,
            ya + t * 0.15
        ], [
            -q,
            ya + t * 0.55
        ], [
            -sw / 2,
            ya + t * 0.7
        ]);
    }
};
const bc = ()=>{
    const B = BAOCHU_FAR, sh = B.h * B.spire[0], bh = B.h - sh - B.base[1], w0 = bh / B.body;
    return {
        sh,
        bh,
        w0,
        th: bh / B.tiers,
        wAt: (t)=>w0 * (1 + (B.top - 1) * (t / B.tiers))
    };
};
export function baochuFarOutline() {
    const B = BAOCHU_FAR, y0 = lift('baochu'), { sh, w0, th, wAt } = bc(), bw = w0 * B.base[0], L = [
        [
            -w0 * 0.4,
            0
        ],
        [
            -w0 * 0.4,
            y0
        ],
        [
            -bw / 2,
            y0
        ],
        [
            -bw / 2,
            y0 + B.base[1]
        ]
    ];
    for(let t = 0; t < B.tiers; t++){
        const ya = y0 + B.base[1] + t * th, yb = ya + th, wa = wAt(t) / 2, wb = wAt(t + 0.8) / 2, eo = B.eave[0] * (1 - 0.5 * t / B.tiers);
        L.push([
            -wa,
            ya
        ], [
            -wb,
            yb - B.eave[1]
        ], [
            -wb - eo,
            yb - B.eave[1] * 0.5
        ], [
            -wb - eo,
            yb
        ]);
    }
    const yt = y0 + B.h - sh, [, sw, n, rw] = B.spire;
    L.push([
        -wAt(B.tiers) * 0.42,
        yt
    ], [
        -sw * 1.3,
        yt + sh * 0.1
    ], [
        -sw / 2,
        yt + sh * 0.13
    ]);
    rings(L, yt, sh, sw, n, rw, 0.18, 0.74);
    L.push([
        -sw / 2,
        yt + sh * 0.8
    ], [
        -sw * 0.95,
        yt + sh * 0.86
    ], [
        -sw * 0.5,
        yt + sh * 0.93
    ], [
        0,
        yt + sh
    ]);
    return sym(L);
}
export function paintBaochuFar(PAL) {
    const B = BAOCHU_FAR, y0 = lift('baochu'), { sh, w0, th, wAt } = bc(), brick = mix(mix(PAL.stone, PAL.ochre, 0.45), PAL.cream, 0.3), line = mix(PAL.stone, PAL.cream, 0.7), iron = mix(PAL.ink, PAL.tile, 0.4);
    return (P)=>{
        P.fill(brick);
        P.draw((g)=>{
            faces(g, PAL, w0 + 1, y0, y0 + B.h - sh);
            g.fillStyle = layerBase(PAL, 0);
            g.fillRect(-w0, 0, w0 * 2, y0);
            g.fillStyle = mix(PAL.stone, PAL.ochre, 0.25);
            g.fillRect(-w0 * B.base[0] / 2, y0, w0 * B.base[0], B.base[1]);
            for(let t = 0; t < B.tiers; t++){
                const ya = y0 + B.base[1] + t * th, yb = ya + th, w = wAt(t);
                g.fillStyle = rgba(line, 0.8);
                g.fillRect(-w / 2 - B.eave[0], yb - B.eave[1], w + 2 * B.eave[0], B.eave[1] * 0.45);
                g.fillStyle = rgba(PAL.ink, 0.72);
                g.fillRect(-w / 2 - B.eave[0], yb - B.eave[1] * 0.62, w + 2 * B.eave[0], 0.2);
                g.fillRect(-w / 2, yb - B.eave[1] - 0.5, w, 0.5);
                g.fillStyle = rgba(PAL.ink, 0.62);
                const nw = w * 0.24, nh = th * 0.42, yn = ya + th * 0.18;
                g.beginPath();
                g.moveTo(-nw / 2, yn);
                g.lineTo(-nw / 2, yn + nh * 0.7);
                g.quadraticCurveTo(0, yn + nh * 1.2, nw / 2, yn + nh * 0.7);
                g.lineTo(nw / 2, yn);
                g.closePath();
                g.fill();
            }
            g.fillStyle = iron;
            g.fillRect(-B.spire[3], y0 + B.h - sh, B.spire[3] * 2, sh);
        });
        P.glow((g)=>{
            const ya = y0, yb = y0 + B.h - sh, gr = g.createLinearGradient(0, ya, 0, yb);
            gr.addColorStop(0, 'rgba(255,255,255,0.95)');
            gr.addColorStop(0.35, 'rgba(255,255,255,0.5)');
            gr.addColorStop(1, 'rgba(255,255,255,0.14)');
            g.fillStyle = gr;
            g.fillRect(-w0 * 0.75, ya, w0 * 0.98, yb - ya);
            g.globalAlpha = 0.35;
            g.fillRect(w0 * 0.23, ya, w0 * 0.6, yb - ya);
            g.globalAlpha = 1;
            g.globalCompositeOperation = 'destination-out';
            for(let t = 0; t < B.tiers; t++){
                const y1 = y0 + B.base[1] + (t + 1) * th;
                g.fillRect(-w0, y1 - B.eave[1] - 0.5, w0 * 2, 0.7 + B.eave[1] * 0.5);
            }
            g.globalCompositeOperation = 'source-over';
        });
    };
}
const lfW = (t)=>LEIFENG_FAR.w * LEIFENG_FAR.k ** t;
export function leifengFarOutline() {
    const F = LEIFENG_FAR, y0 = lift('leifeng'), [eo, et, eu] = F.eave, bw = (F.w + 2 * eo) * F.base[0], L = [
        [
            -F.w * 0.35,
            0
        ],
        [
            -F.w * 0.35,
            y0
        ],
        [
            -bw / 2,
            y0
        ],
        [
            -bw / 2,
            y0 + F.base[1] * F.base[3]
        ],
        [
            -bw / 2 * F.base[2],
            y0 + F.base[1] * F.base[3]
        ],
        [
            -bw / 2 * F.base[2],
            y0 + F.base[1]
        ]
    ];
    for(let t = 0; t < F.tiers; t++){
        const ya = y0 + F.base[1] + t * F.th, yb = ya + F.th - et, w = lfW(t) / 2, wn = t + 1 < F.tiers ? lfW(t + 1) / 2 : w * 0.45;
        L.push([
            -w,
            ya
        ], [
            -w,
            yb
        ], [
            -w - eo * 0.6,
            yb - 0.05
        ], [
            -w - eo,
            yb + eu
        ], [
            -w - eo * 0.72,
            yb + eu * 0.5 + et * 0.4
        ], [
            -w - eo * 0.3,
            yb + et * 0.85
        ], [
            -wn,
            yb + et + 0.25
        ]);
    }
    const yt = y0 + F.base[1] + F.tiers * F.th, [sh, sw, n, rw] = F.spire, ys = yt + F.roof;
    L.push([
        -sw * 1.6,
        ys
    ], [
        -sw / 2,
        ys + sh * 0.1
    ]);
    rings(L, ys, sh, sw, n, rw, 0.14, 0.68);
    L.push([
        -sw / 2,
        ys + sh * 0.74
    ], [
        -sw * 1.05,
        ys + sh * 0.82
    ], [
        -sw * 0.6,
        ys + sh * 0.92
    ], [
        0,
        ys + sh
    ]);
    return sym(L);
}
export function paintLeifengFar(PAL) {
    const F = LEIFENG_FAR, y0 = lift('leifeng'), [eo, et, eu] = F.eave, wall = tone(mix(mix(PAL.templeYellow, PAL.ochre, 0.25), PAL.stone, 0.55), 0.84), tile = tone(mix(mix(mix(PAL.tile, PAL.ochre, 0.45), PAL.pillar, 0.12), PAL.stone, 0.25), 0.76), frame = mix(PAL.ink, PAL.ochre, 0.3);
    return (P)=>{
        P.fill(wall);
        P.draw((g)=>{
            const yt = y0 + F.base[1] + F.tiers * F.th, bw = (F.w + 2 * eo) * F.base[0];
            faces(g, PAL, F.w, y0 + F.base[1], yt);
            g.fillStyle = layerBase(PAL, 0);
            g.fillRect(-F.w, 0, F.w * 2, y0);
            for(let t = 0; t < F.tiers; t++){
                const ya = y0 + F.base[1] + t * F.th, yb = ya + F.th - et, w = lfW(t), hb = F.th - et;
                g.fillStyle = mix(PAL.pillar, PAL.ink, 0.2);
                for (const u of [
                    -0.5,
                    -0.2,
                    0.2,
                    0.5
                ])g.fillRect(u * w - (u > 0.4 ? 0.36 : u < -0.4 ? 0 : 0.18), ya, 0.36, hb);
                for (const u of [
                    -0.36,
                    0,
                    0.36
                ]){
                    const ww = w * (u ? 0.085 : 0.11), wh = hb * 0.42, x = u * w, yw = ya + hb * 0.2, arch = (k)=>{
                        g.beginPath();
                        g.moveTo(x - ww / 2 * k, yw - (k - 1) * 0.3);
                        g.lineTo(x - ww / 2 * k, yw + wh * 0.7);
                        g.quadraticCurveTo(x, yw + wh * (1.15 + (k - 1) * 0.5), x + ww / 2 * k, yw + wh * 0.7);
                        g.lineTo(x + ww / 2 * k, yw - (k - 1) * 0.3);
                        g.closePath();
                        g.fill();
                    };
                    g.fillStyle = frame;
                    arch(1.45);
                    g.fillStyle = mix(PAL.lampLight, PAL.stone, 0.35);
                    arch(1);
                }
                g.fillStyle = rgba(PAL.cream, 0.5);
                g.fillRect(-w / 2, ya, w, hb * 0.09);
                g.fillStyle = rgba(PAL.ink, 0.42);
                g.fillRect(-w / 2, yb - hb * 0.13, w, hb * 0.13);
                g.fillStyle = tile;
                g.fillRect(-w / 2 - eo - 0.5, yb - 0.15, w + 2 * eo + 1, et + eu + 0.6);
                g.fillStyle = PAL.gamboge;
                g.fillRect(-w / 2 - eo * 0.8, yb - 0.1, w + eo * 1.6, 0.3);
            }
            g.fillStyle = mix(PAL.stone, PAL.cream, 0.4);
            g.fillRect(-bw / 2, y0, bw, F.base[1]);
            g.fillStyle = rgba(PAL.ink, 0.3);
            g.fillRect(-bw / 2, y0 + F.base[1] * F.base[3] - 0.25, bw, 0.25);
            g.fillStyle = rgba(PAL.ink, 0.16);
            for(let u = -0.46; u <= 0.47; u += 0.115)g.fillRect(u * bw, y0 + F.base[1] * F.base[3], 0.3, F.base[1] * (1 - F.base[3]));
            g.fillStyle = tile;
            g.fillRect(-F.w, yt, F.w * 2, F.roof);
            g.fillStyle = PAL.gamboge;
            g.fillRect(-F.w, yt + F.roof, F.w * 2, F.spire[0] + 1);
        });
    };
}
export const farTower = (PAL, id)=>id === 'baochu' ? {
        pts: baochuFarOutline(),
        paint: paintBaochuFar(PAL)
    } : {
        pts: leifengFarOutline(),
        paint: paintLeifengFar(PAL)
    };
export function farVista(PAL, paper, id, seed = 1, q = {}) {
    const G0 = new THREE.Group(), G = faceCam(G0), C = FAR.catalog, o = {
        ...cardOpts(paper, seed, {
            ppu: 10,
            ...q
        }),
        folds: [
            'bottom'
        ]
    }, T = farTower(PAL, id);
    const CS = C.sails;
    for(let i = FAR.sails.length - 1; i >= 0; i--){
        const oo = {
            w: CS.widths[i],
            lv: CS.lv[i]
        }, c = cut(null, sailOutline(id, i, oo), {
            ...o,
            paint: paintSail(PAL, id, i, oo)
        });
        c.position.z = -CS.gaps[i];
        G.add(c);
    }
    {
        const oo = {
            w: C.width,
            lv: 1
        }, c = cut(null, ridgeOutline(id, 0, oo), {
            ...o,
            paint: paintRidge(PAL, id, 0, oo)
        });
        G.add(c);
    }
    const t = cut(null, T.pts, {
        ...o,
        paint: T.paint
    });
    t.position.z = -1;
    G.add(t);
    const m = cut(null, mistOutline(C.width * 0.9), {
        ...o,
        paint: paintMist(PAL, C.width * 0.9)
    });
    m.position.z = 1.5;
    G.add(m);
    G.scale.setScalar(C.scale);
    G0.userData.foot = {
        len: C.width * C.scale,
        width: 4
    };
    return G0;
}
export const farVistaHeight = (id)=>Math.max(farTowerTop(id), ...FAR.sails.map((S, i)=>(S.level + S.relief) * FAR.catalog.sails.lv[i])) * FAR.catalog.scale;
