import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { trace } from './traceCache.js';
import * as EX from 'papercraft/examples/countryside.js';
const { fillLimb } = P2;
const TAU = Math.PI * 2;
const mound = (r, w, h, lobes = 7, depth = 0.18)=>P2.shape.mound(r, {
        w,
        h,
        lobes,
        depth
    });
const tuft = (r, w, h, n)=>P2.shape.mound(r, {
        w,
        h,
        lobes: n,
        depth: 0.42
    });
const ell = (g, x, y, a, b, t = 0)=>{
    g.beginPath();
    g.ellipse(x, y, Math.abs(a), Math.abs(b), t, 0, TAU);
    g.fill();
};
const polyFill = (g, pts)=>{
    g.beginPath();
    pts.forEach(([x, y], i)=>i ? g.lineTo(x, y) : g.moveTo(x, y));
    g.closePath();
    g.fill();
};
const plumeCurve = (x1, top, side, h, k = 1)=>{
    const L = h * 0.3 * k, P0 = [
        x1,
        top
    ], C = [
        x1 + side * L * 0.42,
        top + L * 0.55
    ], P1 = [
        x1 + side * L * 0.95,
        top + L * 0.28
    ];
    return (t)=>{
        const u = 1 - t;
        return [
            u * u * P0[0] + 2 * u * t * C[0] + t * t * P1[0],
            u * u * P0[1] + 2 * u * t * C[1] + t * t * P1[1],
            2 * u * (C[0] - P0[0]) + 2 * t * (P1[0] - C[0]),
            2 * u * (C[1] - P0[1]) + 2 * t * (P1[1] - C[1])
        ];
    };
};
function plumePath(g, x1, top, side, h, k = 1) {
    const B = plumeCurve(x1, top, side, h, k), L = h * 0.3 * k, N = 56, Lp = [], Rp = [];
    for(let i = 0; i <= N; i++){
        const t = i / N, [x, y, dx, dy] = B(t), l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
        const wd = L * (0.012 + 0.2 * (t < 0.4 ? Math.sin(t / 0.4 * Math.PI * 0.5) : Math.pow(1 - (t - 0.4) / 0.6, 1.2)));
        const tooth = i > 3 && i < N - 2 && i % 2 === 1, outerSgn = side > 0 ? -1 : 1, tl = 1 + 0.25 * (i * 7 % 3) / 2;
        const wa = wd * (tooth ? (outerSgn > 0 ? 1.7 : 1.35) * tl : 0.85), wb = wd * (tooth ? (outerSgn < 0 ? 1.7 : 1.35) * tl : 0.85);
        Lp.push([
            x + nx * wa,
            y + ny * wa
        ]);
        Rp.push([
            x - nx * wb,
            y - ny * wb
        ]);
    }
    polyFill(g, [
        ...Lp,
        ...Rp.reverse()
    ]);
    const [tx, ty, dx, dy] = B(1), l = Math.hypot(dx, dy);
    for (const da of [
        -0.45,
        0,
        0.45
    ]){
        const c = Math.cos(da), s2 = Math.sin(da), ux = (dx * c - dy * s2) / l, uy = (dx * s2 + dy * c) / l;
        fillLimb(g, tx, ty, tx + ux * L * 0.05, ty + uy * L * 0.05, tx + ux * L * 0.1, ty + uy * L * 0.1, h * 0.006, h * 0.003);
    }
}
const plumeStripes = (g, x1, top, side, h, odd)=>{
    const B = plumeCurve(x1, top, side, h), L = h * 0.3;
    for (const off of odd ? [
        -0.55,
        0.15
    ] : [
        -0.15,
        0.55
    ]){
        const pts = [];
        for(let i = 2; i <= 26; i++){
            const t = i / 30, [x, y, dx, dy] = B(t), l = Math.hypot(dx, dy), wd = L * 0.18 * (t < 0.4 ? Math.sin(t / 0.4 * Math.PI * 0.5) : Math.pow(1 - (t - 0.4) / 0.6, 1.2));
            pts.push([
                x - dy / l * wd * off,
                y + dx / l * wd * off
            ]);
        }
        for(let i = 0; i < pts.length - 1; i++)fillLimb(g, pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2, pts[i + 1][0], pts[i + 1][1], L * 0.03, L * 0.03);
    }
};
const REED_V = [
    {
        h: 6.4,
        f: [
            [
                -0.07,
                -0.17,
                0.7,
                -1
            ],
            [
                0,
                0.03,
                0.88,
                1
            ],
            [
                0.07,
                0.2,
                0.6,
                1
            ]
        ],
        b: [
            [
                -0.03,
                -0.06,
                0.8,
                -1
            ],
            [
                0.05,
                0.13,
                0.68,
                1
            ]
        ]
    },
    {
        h: 5.4,
        f: [
            [
                -0.05,
                0.0,
                0.88,
                1
            ],
            [
                0.03,
                0.14,
                0.72,
                1
            ],
            [
                0.09,
                0.27,
                0.52,
                1
            ]
        ],
        b: [
            [
                -0.05,
                -0.15,
                0.6,
                -1
            ],
            [
                0.06,
                0.1,
                0.82,
                1
            ]
        ]
    },
    {
        h: 6.8,
        f: [
            [
                -0.05,
                -0.12,
                0.8,
                -1
            ],
            [
                0.04,
                0.12,
                0.88,
                1
            ]
        ],
        b: [
            [
                0,
                0.02,
                0.66,
                1
            ],
            [
                -0.06,
                -0.2,
                0.54,
                -1
            ]
        ]
    },
    {
        h: 4.8,
        f: [
            [
                -0.1,
                -0.26,
                0.62,
                -1
            ],
            [
                -0.03,
                -0.07,
                0.86,
                -1
            ],
            [
                0.05,
                0.1,
                0.76,
                1
            ],
            [
                0.1,
                0.28,
                0.56,
                1
            ]
        ],
        b: [
            [
                0,
                0.03,
                0.7,
                1
            ],
            [
                -0.06,
                -0.17,
                0.74,
                -1
            ]
        ]
    }
];
const REED_K = {
    stem: 0.02,
    plume: 0.34,
    strands: 13,
    strand: 0.31,
    fat: 0.12,
    blade: 0.019
};
export function reedRef(r, v = 0, flip = 1, { back = false } = {}) {
    const V = REED_V[v % 4], h = V.h * (0.96 + r() * 0.08), K = REED_K, sw = h * K.stem, L = h * K.plume;
    const stems = (back ? V.b : V.f).map(([a, b, t, s])=>[
            a * h * flip,
            b * h * flip,
            t * h * (0.97 + r() * 0.06),
            s * flip
        ]);
    const axis = ([, x, y, s])=>(t)=>[
                x + s * L * (0.3 * t + 0.42 * t * t),
                y + L * (0.95 * t - 0.72 * t * t)
            ];
    const strands = stems.map((S)=>{
        const B = axis(S), out = [];
        for(let i = 0; i < K.strands; i++){
            const t = 0.04 + 0.96 * i / (K.strands - 1), [x, y] = B(t), l = L * K.strand * (0.3 + 0.7 * Math.sin(Math.PI * (0.14 + 0.82 * t))) * (0.85 + r() * 0.3), a = -Math.PI / 2 + S[3] * (1.05 - 0.55 * t + (r() - 0.5) * 0.16);
            out.push([
                x,
                y,
                x + Math.cos(a) * l * 0.55,
                y + Math.sin(a) * l * 0.38,
                x + Math.cos(a) * l * 0.95,
                y + Math.sin(a) * l,
                i
            ]);
        }
        return out;
    });
    const n = back ? 3 : 7, blades = Array.from({
        length: n
    }, (_, i)=>{
        const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, s = u < 0 ? -1 : 1, k = Math.abs(u), up = h * (0.52 - 0.2 * k + (r() - 0.5) * 0.12), x1 = u * h * 0.33 + (r() - 0.5) * h * 0.04;
        return [
            u * h * 0.09,
            0,
            u * h * 0.13,
            up * 1.1,
            x1 + s * h * 0.05 * k,
            up * (1 - 0.42 * k)
        ];
    });
    const bezier = ([x0, y0, cx, cy, x1, y1], t)=>[
            (1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t * t * x1,
            (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t * t * y1
        ];
    const ribbon = (g, B, wd, from = 0)=>{
        const a = [], b = [], N = 12;
        for(let i = 0; i <= N; i++){
            const t = from + (1 - from) * i / N, [x, y] = bezier(B, t), [p, q] = bezier(B, Math.min(1, t + 0.02)), [m, o] = bezier(B, Math.max(0, t - 0.02)), dl = Math.hypot(p - m, q - o) || 1, w = wd * (t < 0.3 ? 0.75 + t * 0.8 : 1 - ((t - 0.3) / 0.7) ** 2.2) + h * 0.003;
            a.push([
                x - (q - o) / dl * w,
                y + (p - m) / dl * w
            ]);
            b.push([
                x + (q - o) / dl * w,
                y - (p - m) / dl * w
            ]);
        }
        polyFill(g, [
            ...a,
            ...b.reverse()
        ]);
    };
    const dStems = (g)=>stems.forEach(([x0, x1, top])=>fillLimb(g, x0, 0, x0 * 0.6 + x1 * 0.4, top * 0.55, x1, top, sw, sw * 0.8));
    const dBlades = (sel)=>(g)=>blades.forEach((B, i)=>{
                if (sel(i)) ribbon(g, B, h * K.blade);
            });
    const dAxis = (g)=>stems.forEach((S)=>{
            const B = axis(S), a = B(0.5), b = B(1);
            fillLimb(g, S[1], S[2], a[0], a[1], b[0], b[1], sw * 0.9, sw * 0.5);
        }), dCrest = (g)=>stems.forEach((S)=>{
            const B = axis(S);
            for(let i = 0; i < 16; i++){
                const [x, y] = B(i / 15);
                ell(g, x, y, L * K.fat * (0.62 - 0.3 * i / 15), L * K.fat * (0.62 - 0.3 * i / 15));
            }
        });
    const dStr = (sel, k = 1)=>(g)=>strands.forEach((T)=>T.forEach(([x0, y0, cx, cy, x1, y1, i])=>{
                    if (sel(i)) fillLimb(g, x0, y0, cx, cy, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, L * K.fat * k, L * K.fat * 0.45 * k);
                }));
    const all = ()=>true, foot = (g)=>polyFill(g, [
            [
                -h * 0.1,
                0
            ],
            [
                h * 0.1,
                0
            ],
            [
                h * 0.085,
                h * 0.035
            ],
            [
                -h * 0.085,
                h * 0.035
            ]
        ]);
    const pts = trace((g)=>{
        foot(g);
        dBlades(all)(g);
        dStems(g);
        dAxis(g);
        dCrest(g);
        dStr(all)(g);
    }, {
        w: h * 1.7,
        h: h * 1.2,
        name: 'reedRef' + v + (back ? 'b' : '')
    }).pts;
    const lf = [
        [
            '#8d8a52',
            '#a89a58',
            '#c0a860'
        ],
        [
            '#97905a',
            '#b09c5c',
            '#c8b06a'
        ],
        [
            '#868a54',
            '#9f965a',
            '#b8a562'
        ],
        [
            '#9a8c50',
            '#b39a58',
            '#caae64'
        ]
    ][v % 4], soft = {
        lip: 0.3,
        shadow: 0.3,
        depth: 0.3
    };
    const paint = (P)=>{
        P.fill(lf[0]);
        P.felt(0.1);
        P.layer(dBlades((i)=>i % 2 === 0), lf[1], soft);
        P.layer(dBlades((i)=>i % 2 === 1), lf[2], soft);
        P.layer(dStems, '#b08f52', soft);
        P.layer((g)=>{
            dCrest(g);
            dStr(all)(g);
        }, '#a98f74', {
            lip: 0.3,
            shadow: 0.35,
            depth: 0.35
        });
        P.layer(dStr((i)=>i % 2 === 0, 0.92), '#cdb99c', soft);
        P.layer(dStr((i)=>i % 3 === 1, 0.8), '#e4d6bd', soft);
        P.layer(dAxis, '#96795a', soft);
    };
    return {
        pts,
        paint
    };
}
const CHRYS = [
    [
        '#e0a830',
        '#f0c860',
        '#a8641e'
    ],
    [
        '#c8502a',
        '#e07a48',
        '#7a2e18'
    ],
    [
        '#efe6d2',
        '#fff6e4',
        '#c8a050'
    ],
    [
        '#d88a2a',
        '#f0b050',
        '#8a4a1a'
    ],
    [
        '#8e3a4e',
        '#b8627a',
        '#e0b050'
    ]
];
const CHRYS_FORM = [
    {
        R: 0.155,
        c: [
            0
        ],
        at: [
            [
                -0.27,
                1.02,
                0.9
            ],
            [
                0.25,
                1.1,
                0.95
            ],
            [
                -0.01,
                1.42,
                1.1
            ]
        ]
    },
    {
        R: 0.078,
        c: [
            2
        ],
        at: [
            [
                -0.38,
                0.92,
                1
            ],
            [
                -0.25,
                1.18,
                1.1
            ],
            [
                -0.11,
                0.98,
                0.95
            ],
            [
                0.02,
                1.3,
                1.15
            ],
            [
                0.14,
                1.02,
                1
            ],
            [
                0.27,
                1.2,
                1.1
            ],
            [
                0.39,
                0.95,
                0.95
            ]
        ]
    },
    {
        R: 0.12,
        c: [
            1,
            3
        ],
        at: [
            [
                -0.33,
                1.3,
                1
            ],
            [
                -0.1,
                1.02,
                0.95
            ],
            [
                0.12,
                1.24,
                1.05
            ],
            [
                0.33,
                0.98,
                0.9
            ]
        ]
    },
    {
        R: 0.1,
        c: [
            4
        ],
        at: [
            [
                -0.24,
                1.18,
                0.95
            ],
            [
                -0.05,
                1.62,
                1.1
            ],
            [
                0.13,
                1.3,
                1
            ],
            [
                0.27,
                0.98,
                0.9
            ],
            [
                -0.36,
                0.9,
                0.85
            ]
        ]
    }
];
const ASTER = {
    n: [
        2,
        3,
        1,
        3
    ],
    h: [
        1.3,
        1.25,
        1.4,
        1.1
    ],
    w: [
        1.5,
        1.95,
        1.1,
        2.2
    ],
    petal: [
        '#cdbfe0',
        '#efe4c8',
        '#b9a6d6',
        '#e9d7dc'
    ],
    eye: '#d99a2b',
    leaf: [
        '#4f6a35',
        '#718c43'
    ]
};
export function asterTuft(v = 0) {
    const q = P2.rng(7600 + v), h = ASTER.h[v], W = ASTER.w[v], n = ASTER.n[v];
    const heads = Array.from({
        length: n
    }, (_, i)=>{
        const u = n > 1 ? i / (n - 1) * 2 - 1 : 0;
        return {
            x: u * W * 0.31,
            y: h * (0.6 + (i + v) % 2 * 0.14 + q() * 0.04),
            R: h * (0.27 + q() * 0.03),
            rot: q() * TAU
        };
    });
    const blade = Array.from({
        length: 8
    }, (_, i)=>{
        const u = i / 7 * 2 - 1;
        return [
            u * W * 0.2,
            u * W * 0.52,
            h * (0.3 + 0.22 * (1 - Math.abs(u)) + q() * 0.12)
        ];
    });
    const blades = (k)=>(g)=>blade.forEach(([x0, x1, y], i)=>{
                if (i % 2 === k || k < 0) fillLimb(g, x0, 0, (x0 + x1) / 2, y * 0.6, x1, y, h * 0.24, h * 0.09);
            });
    const stems = (g)=>heads.forEach((d)=>fillLimb(g, d.x * 0.5, 0, d.x * 0.8, d.y * 0.5, d.x, d.y, h * 0.12, h * 0.1));
    const petals = (g, d)=>{
        for(let j = 0; j < 9; j++){
            const a = d.rot + j / 9 * TAU;
            ell(g, d.x + Math.cos(a) * d.R * 0.6, d.y + Math.sin(a) * d.R * 0.6, d.R * 0.44, d.R * 0.27, a);
        }
        ell(g, d.x, d.y, d.R * 0.78, d.R * 0.78);
    };
    const base = (g)=>g.fillRect(-W * 0.24, 0, W * 0.48, h * 0.14);
    const pts = trace((g)=>{
        base(g);
        blades(-1)(g);
        stems(g);
        heads.forEach((d)=>petals(g, d));
    }, {
        w: W * 1.3,
        h: h * 1.3,
        name: 'aster' + v
    }).pts;
    const paint = (P)=>{
        P.fill(ASTER.leaf[0]);
        P.layer(blades(1), ASTER.leaf[1], {
            lip: 0.35,
            shadow: 0.4,
            depth: 0.3
        });
        P.layer(stems, ASTER.leaf[1], {
            lip: 0.3,
            shadow: 0.3,
            depth: 0.2
        });
        for (const d of heads){
            P.layer((g)=>petals(g, d), ASTER.petal[v], {
                lip: 0.35,
                shadow: 0.5,
                depth: 0.35
            });
            P.layer((g)=>ell(g, d.x, d.y, d.R * 0.36, d.R * 0.36), ASTER.eye, {
                lip: 0.4,
                shadow: 0.4,
                depth: 0.25
            });
        }
    };
    return {
        pts,
        paint
    };
}
export function chrysOnTuft(r, base, v = 0) {
    const n0 = 4 + v % 2;
    for(let i = 0; i < n0 * 4; i++)r();
    const F = CHRYS_FORM[v % 4], q = P2.rng(7300 + v), n = F.at.length, bh = base.h, W = base.w, heads = F.at.map(([x, y, k], i)=>({
            x: x * W,
            y: bh * (y + (q() - 0.5) * 0.08),
            x0: x * W * 0.7,
            R: W * F.R * k * (0.94 + q() * 0.12),
            c: CHRYS[F.c[i % F.c.length]],
            rot: q() * TAU
        }));
    const stems = (g)=>heads.forEach((hd)=>fillLimb(g, hd.x0, bh * 0.4, (hd.x0 + hd.x) / 2, (bh * 0.4 + hd.y) / 2, hd.x, hd.y - hd.R * 0.5, W * 0.034, W * 0.028));
    const ring = (g, hd, k, m, len)=>{
        for(let j = 0; j < m; j++){
            const a = hd.rot + j / m * TAU;
            ell(g, hd.x + Math.cos(a) * hd.R * k * 0.62, hd.y + Math.sin(a) * hd.R * k * 0.62, hd.R * k * len, hd.R * k * 0.27, a);
        }
    };
    const outer = (g, hd)=>{
        ring(g, hd, 1, 18, 0.4);
        ell(g, hd.x, hd.y, hd.R * 0.8, hd.R * 0.8);
    };
    const draw = (g)=>{
        polyFill(g, base.pts);
        stems(g);
        heads.forEach((hd)=>outer(g, hd));
    };
    const pts = trace(draw, {
        w: W * 1.2,
        h: bh * 1.9,
        name: 'chrysTuft' + v
    }).pts;
    const paint = (P)=>{
        P.fill('#4e6a34');
        base.paint(P);
        P.layer(stems, '#5e7a3a', {
            lip: 0.4,
            shadow: 0.5,
            depth: 0.4
        });
        for (const hd of heads){
            P.layer((g)=>outer(g, hd), hd.c[0], {
                lip: 0.5,
                shadow: 0.6,
                depth: 0.45
            });
            P.layer((g)=>ring(g, {
                    ...hd,
                    rot: hd.rot + 0.17
                }, 0.62, 16, 0.42), hd.c[1], {
                lip: 0.35,
                shadow: 0.3,
                depth: 0.35
            });
            P.layer((g)=>ell(g, hd.x, hd.y, hd.R * 0.2, hd.R * 0.2), hd.c[2], {
                lip: 0.3,
                shadow: 0.4,
                depth: 0.3
            });
        }
    };
    return {
        pts,
        paint
    };
}
const SHRUB = {
    h: [
        2.28,
        1.85,
        2.1
    ],
    w: [
        3.3,
        3.1,
        3.9
    ],
    twig: '#6b4a30',
    leaf: [
        [
            '#56692f',
            '#7f9142',
            '#a85a36'
        ],
        [
            '#46602f',
            '#64803c',
            '#8a9d4c'
        ],
        [
            '#4c6330',
            '#6d8439',
            '#96a14a'
        ]
    ],
    berry: [
        '#b3352a',
        null,
        '#dd7a2a'
    ],
    berryHi: [
        '#dc6a4c',
        null,
        '#f2b25c'
    ]
};
export function shrubTuft(v = 0) {
    const q = P2.rng(7800 + v), H = SHRUB.h[v], W = SHRUB.w[v], C = SHRUB.leaf[v], twigs = [], leaves = [], berries = [];
    const leaf = (x, y, a, L, k)=>leaves.push([
            x + Math.cos(a) * L * 0.5,
            y + Math.sin(a) * L * 0.5,
            L * 0.58,
            L * 0.27,
            a,
            k
        ]);
    if (v === 1) {
        for (const u of [
            -0.16,
            0.02,
            0.19
        ])twigs.push([
            u * W * 0.5,
            0,
            u * W * 0.75,
            H * 0.2,
            u * W * 1.2,
            H * 0.42,
            0.075
        ]);
        const cy = H * 0.62, rx = W * 0.4, ry = H * 0.33;
        for(let ring = 0; ring < 4; ring++){
            const n = [
                13,
                10,
                6,
                3
            ][ring], k = [
                1,
                0.74,
                0.46,
                0.16
            ][ring];
            for(let i = 0; i < n; i++){
                const a = (i + ring * 0.5 + q() * 0.3) / n * TAU, x = Math.cos(a) * rx * k, y = cy + Math.sin(a) * ry * k;
                leaf(x, y, a + (q() - 0.5) * 0.5, H * 0.26, y > cy + ry * 0.2 && x < rx * 0.4 ? 2 : y > cy - ry * 0.35 ? 1 : 0);
            }
        }
    } else {
        const n = v ? 6 : 5;
        for(let i = 0; i < n; i++){
            const u = i / (n - 1) * 2 - 1, x1 = u * W * (v ? 0.4 : 0.34), y1 = H * ((v ? 0.62 : 0.78) - Math.abs(u) * (v ? 0.18 : 0.16) + q() * 0.08), xm = u * W * (v ? 0.24 : 0.1), ym = y1 * (v ? 0.75 : 0.5);
            twigs.push([
                u * W * 0.07,
                0,
                xm,
                ym,
                x1,
                y1,
                v ? 0.07 : 0.055
            ]);
            const at = (t)=>[
                    (1 - t) ** 2 * u * W * 0.07 + 2 * (1 - t) * t * xm + t * t * x1,
                    2 * (1 - t) * t * ym + t * t * y1
                ];
            for(let j = 0; j < (v ? 4 : 3); j++){
                const t = (v ? 0.42 : 0.5) + j * (v ? 0.17 : 0.2), [x, y] = at(Math.min(1, t));
                for (const s of [
                    1,
                    -1
                ]){
                    const a = Math.PI / 2 - u * 0.5 + s * (0.85 + q() * 0.35), L = H * (v ? 0.21 : 0.24) * (1.1 - t * 0.3);
                    if (v) leaf(x, y, a, L, (j + i) % 3);
                    else {
                        leaf(x, y, a, L, j > 3 ? 2 : (j + i) % 2);
                    }
                }
            }
            leaf(x1, y1, Math.PI / 2 - u * 0.6, H * 0.22, 2);
            if (v) for (const t of [
                0.55,
                0.9
            ]){
                const [x, y] = at(t);
                for(let k = 0; k < 5; k++)berries.push([
                    x + (q() - 0.5) * H * 0.2,
                    y + H * 0.02 + (q() - 0.5) * H * 0.13,
                    H * 0.06
                ]);
            }
            else if (i % 2 === 0) for(let k = 0; k < 7; k++){
                const t = k / 6;
                berries.push([
                    x1 + u * H * 0.05 + (q() - 0.5) * H * 0.13 * (1 - t * 0.6),
                    y1 + H * (0.16 - t * 0.3),
                    H * 0.055
                ]);
            }
        }
    }
    const drawTwigs = (g)=>{
        twigs.forEach(([x0, y0, xm, ym, x1, y1, w])=>fillLimb(g, x0, y0, xm, ym, x1, y1, w * H * 0.8, w * H * 0.6));
        g.fillRect(-W * 0.1, 0, W * 0.2, H * 0.05);
    };
    const drawLeaves = (k)=>(g)=>leaves.forEach((l)=>{
                if (k < 0 || l[5] === k) ell(g, l[0], l[1], l[2], l[3], l[4]);
            });
    const drawBerries = (s)=>(g)=>berries.forEach(([x, y, r])=>ell(g, x - r * (1 - s) * 0.5, y + r * (1 - s) * 0.5, r * s, r * s));
    const core = (g)=>{
        if (v === 1) ell(g, 0, H * 0.62, W * 0.4, H * 0.33);
    };
    const pts = trace((g)=>{
        drawTwigs(g);
        core(g);
        drawLeaves(-1)(g);
        drawBerries(1)(g);
    }, {
        w: W * 1.25,
        h: H * 1.25,
        name: 'shrub' + v
    }).pts;
    const paint = (P)=>{
        P.fill(v === 1 ? '#3b5128' : C[0]);
        P.felt(0.15);
        P.layer(drawTwigs, SHRUB.twig, {
            lip: 0.35,
            shadow: 0.4,
            depth: 0.3
        });
        for (const k of [
            0,
            1,
            2
        ])P.layer(drawLeaves(k), C[k], {
            lip: 0.4,
            shadow: 0.55,
            depth: 0.35
        });
        P.draw((g)=>{
            g.strokeStyle = 'rgba(40,34,20,0.35)';
            g.lineWidth = H * 0.011;
            for (const [x, y, a, , t] of leaves){
                g.beginPath();
                g.moveTo(x - Math.cos(t) * a * 0.8, y - Math.sin(t) * a * 0.8);
                g.lineTo(x + Math.cos(t) * a * 0.7, y + Math.sin(t) * a * 0.7);
                g.stroke();
            }
        });
        if (berries.length) {
            P.layer(drawBerries(1), SHRUB.berry[v], {
                lip: 0.4,
                shadow: 0.5,
                depth: 0.35
            });
            P.layer(drawBerries(0.4), SHRUB.berryHi[v], {
                lip: 0,
                shadow: 0
            });
        }
    };
    return {
        pts,
        paint
    };
}
