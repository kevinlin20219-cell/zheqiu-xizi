import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { drawn } from './papercut.js';
import { innerHoles } from './atlas.js';
const { shade, mix, fillLimb, fillLeaf, limbPoint } = P2;
const BACK = 0, MID = 1, FRONT = 2;
const FORMS = [
    {
        trunk: {
            root: 0.015,
            fork: 0.66,
            bend: -0.02,
            w: [
                0.082,
                0.036
            ]
        },
        wind: 0.012,
        limbs: [
            {
                from: 0.4,
                up: [
                    -0.1,
                    0.62
                ],
                over: [
                    -0.26,
                    0.86
                ],
                tip: [
                    -0.42,
                    0.66
                ],
                w: 0.034,
                hang: [
                    -0.14,
                    -0.43,
                    6,
                    0.34,
                    0.1
                ]
            },
            {
                from: 0.45,
                up: [
                    0.1,
                    0.64
                ],
                over: [
                    0.26,
                    0.83
                ],
                tip: [
                    0.42,
                    0.62
                ],
                w: 0.034,
                hang: [
                    0.15,
                    0.42,
                    6,
                    0.34,
                    0.13
                ]
            },
            {
                up: [
                    0.01,
                    0.92
                ],
                over: [
                    -0.07,
                    1.14
                ],
                tip: [
                    -0.24,
                    0.9
                ],
                w: 0.028,
                hang: [
                    -0.05,
                    -0.24,
                    5,
                    0.56,
                    0.36
                ]
            },
            {
                from: 0.58,
                up: [
                    0.05,
                    0.8
                ],
                over: [
                    0.13,
                    0.99
                ],
                tip: [
                    0.28,
                    0.78
                ],
                w: 0.026,
                hang: [
                    0.07,
                    0.28,
                    5,
                    0.54,
                    0.38
                ],
                patch: [
                    [
                        0.212,
                        0.875,
                        -1.5,
                        0.12
                    ],
                    [
                        0.243,
                        0.85,
                        -1.68,
                        0.12
                    ]
                ]
            }
        ],
        limbs2: [
            {
                from: 0.66,
                up: [
                    -0.05,
                    0.84
                ],
                over: [
                    -0.2,
                    0.98
                ],
                tip: [
                    -0.36,
                    0.76
                ],
                w: 0.028,
                hang: [
                    -0.12,
                    -0.36,
                    5,
                    0.42,
                    0.2
                ]
            },
            {
                from: 0.62,
                up: [
                    0.05,
                    0.8
                ],
                over: [
                    0.2,
                    0.96
                ],
                tip: [
                    0.36,
                    0.74
                ],
                w: 0.028,
                hang: [
                    0.12,
                    0.36,
                    5,
                    0.44,
                    0.18
                ]
            }
        ]
    },
    {
        trunk: {
            root: -0.02,
            fork: 0.44,
            bend: 0.04,
            w: [
                0.135,
                0.075
            ]
        },
        wind: -0.01,
        limbs: [
            {
                from: 0.29,
                up: [
                    -0.102,
                    0.56
                ],
                over: [
                    -0.251,
                    0.86
                ],
                tip: [
                    -0.4,
                    0.6
                ],
                w: 0.048,
                hang: [
                    -0.14,
                    -0.4,
                    6,
                    0.28,
                    0.09
                ],
                rag: [
                    0.1,
                    0.0,
                    0.42,
                    0.04,
                    0.36,
                    0.1
                ]
            },
            {
                from: 0.36,
                up: [
                    0.102,
                    0.72
                ],
                over: [
                    0.205,
                    1.1
                ],
                tip: [
                    0.391,
                    0.78
                ],
                w: 0.048,
                hang: [
                    0.112,
                    0.391,
                    6,
                    0.4,
                    0.1
                ]
            },
            {
                up: [
                    -0.009,
                    0.74
                ],
                over: [
                    -0.074,
                    0.98
                ],
                tip: [
                    -0.195,
                    0.78
                ],
                w: 0.036,
                hang: [
                    -0.019,
                    -0.195,
                    4,
                    0.42,
                    0.46
                ]
            }
        ],
        limbs2: [
            {
                from: 0.56,
                up: [
                    -0.047,
                    0.78
                ],
                over: [
                    -0.186,
                    0.94
                ],
                tip: [
                    -0.335,
                    0.68
                ],
                w: 0.034,
                hang: [
                    -0.112,
                    -0.335,
                    5,
                    0.38,
                    0.14
                ]
            },
            {
                from: 0.6,
                up: [
                    0.047,
                    0.82
                ],
                over: [
                    0.186,
                    1.0
                ],
                tip: [
                    0.326,
                    0.76
                ],
                w: 0.034,
                hang: [
                    0.112,
                    0.326,
                    5,
                    0.4,
                    0.2
                ]
            }
        ]
    },
    {
        trunk: {
            root: -0.025,
            fork: 0.68,
            bend: 0.025,
            w: [
                0.068,
                0.034
            ]
        },
        wind: 0.01,
        limbs: [
            {
                from: 0.42,
                up: [
                    -0.08,
                    0.64
                ],
                over: [
                    -0.17,
                    0.86
                ],
                tip: [
                    -0.3,
                    0.66
                ],
                w: 0.028,
                hang: [
                    -0.1,
                    -0.3,
                    5,
                    0.26,
                    0.12
                ]
            },
            {
                from: 0.5,
                up: [
                    0.07,
                    0.68
                ],
                over: [
                    0.16,
                    0.9
                ],
                tip: [
                    0.29,
                    0.7
                ],
                w: 0.028,
                hang: [
                    0.13,
                    0.3,
                    4,
                    0.4,
                    0.17
                ]
            },
            {
                up: [
                    0.0,
                    0.92
                ],
                over: [
                    -0.05,
                    1.15
                ],
                tip: [
                    -0.19,
                    0.94
                ],
                w: 0.024,
                hang: [
                    -0.035,
                    -0.19,
                    4,
                    0.6,
                    0.36
                ]
            },
            {
                up: [
                    0.01,
                    0.9
                ],
                over: [
                    0.07,
                    1.06
                ],
                tip: [
                    0.19,
                    0.88
                ],
                w: 0.022,
                hang: [
                    0.055,
                    0.19,
                    3,
                    0.64,
                    0.46
                ]
            }
        ],
        limbs2: [
            {
                from: 0.72,
                up: [
                    -0.04,
                    0.9
                ],
                over: [
                    -0.15,
                    1.02
                ],
                tip: [
                    -0.29,
                    0.8
                ],
                w: 0.024,
                hang: [
                    -0.09,
                    -0.29,
                    5,
                    0.48,
                    0.28
                ]
            },
            {
                from: 0.66,
                up: [
                    0.04,
                    0.82
                ],
                over: [
                    0.15,
                    0.96
                ],
                tip: [
                    0.29,
                    0.74
                ],
                w: 0.024,
                hang: [
                    0.09,
                    0.29,
                    5,
                    0.42,
                    0.18
                ]
            }
        ]
    },
    {
        trunk: {
            root: -0.07,
            fork: 0.54,
            bend: -0.005,
            w: [
                0.092,
                0.046
            ]
        },
        wind: 0.05,
        limbs: [
            {
                from: 0.45,
                up: [
                    -0.08,
                    0.66
                ],
                over: [
                    -0.18,
                    0.88
                ],
                tip: [
                    -0.33,
                    0.7
                ],
                w: 0.034,
                hang: [
                    -0.12,
                    -0.33,
                    5,
                    0.36,
                    0.22
                ]
            },
            {
                from: 0.38,
                up: [
                    0.12,
                    0.6
                ],
                over: [
                    0.3,
                    0.86
                ],
                tip: [
                    0.47,
                    0.62
                ],
                w: 0.04,
                hang: [
                    0.17,
                    0.47,
                    6,
                    0.3,
                    0.12
                ]
            },
            {
                up: [
                    0.0,
                    0.8
                ],
                over: [
                    -0.04,
                    1.05
                ],
                tip: [
                    -0.17,
                    0.88
                ],
                w: 0.03,
                hang: [
                    -0.045,
                    -0.17,
                    3,
                    0.58,
                    0.44
                ]
            },
            {
                up: [
                    0.05,
                    0.82
                ],
                over: [
                    0.14,
                    1.08
                ],
                tip: [
                    0.3,
                    0.84
                ],
                w: 0.032,
                hang: [
                    0.09,
                    0.29,
                    4,
                    0.52,
                    0.34
                ]
            }
        ],
        limbs2: [
            {
                from: 0.66,
                up: [
                    -0.05,
                    0.84
                ],
                over: [
                    -0.17,
                    0.96
                ],
                tip: [
                    -0.33,
                    0.76
                ],
                w: 0.028,
                hang: [
                    -0.11,
                    -0.33,
                    5,
                    0.44,
                    0.26
                ]
            },
            {
                from: 0.62,
                up: [
                    0.05,
                    0.8
                ],
                over: [
                    0.2,
                    0.98
                ],
                tip: [
                    0.38,
                    0.72
                ],
                w: 0.03,
                hang: [
                    0.13,
                    0.38,
                    5,
                    0.42,
                    0.16
                ]
            }
        ]
    }
];
export const WILLOW = {
    forms: FORMS,
    hk: [
        1,
        0.94,
        1.12,
        1.0
    ],
    k2: 0.92,
    cross: {
        turn: -8,
        angle: 25
    },
    side: '#7a7250',
    sideLit: 0.42,
    trunkSide: [
        [
            0.5,
            0.36,
            0.34
        ],
        1.16,
        0.17,
        [
            0.86,
            0.62,
            0.7
        ],
        3.4,
        4.2
    ],
    thin: 0.76,
    rim: [
        0.01,
        0.018
    ],
    dark: 0.55,
    strand: 0.018,
    leaf: [
        0.082,
        0.15,
        0.034,
        0.24,
        0.6
    ],
    ragged: [
        0.0,
        0.22,
        0.08,
        0.3,
        0.04,
        0.16,
        0.26
    ],
    gapJit: 0.36,
    arch: 0.012,
    dim2: -0.1,
    cover: [
        0.36,
        0.086,
        0.12
    ],
    trunk2: [
        0.66,
        0.6
    ],
    hole: [
        0.05,
        0.009,
        1.5
    ]
};
const droop = (a, m = WILLOW.leaf[4])=>{
    const d = a + Math.PI / 2;
    return Math.max(-m, Math.min(m, Math.atan2(Math.sin(d), Math.cos(d)))) - Math.PI / 2;
};
const bez = ([a, b, c, d], s)=>{
    const m = 1 - s, k = [
        m * m * m,
        3 * m * m * s,
        3 * m * s * s,
        s * s * s
    ], j = [
        3 * m * m,
        6 * m * s,
        3 * s * s
    ];
    return [
        0,
        1
    ].map((i)=>a[i] * k[0] + b[i] * k[1] + c[i] * k[2] + d[i] * k[3]).concat([
        0,
        1
    ].map((i)=>(b[i] - a[i]) * j[0] + (c[i] - b[i]) * j[1] + (d[i] - c[i]) * j[2]));
};
const trunkAt = (T, y)=>{
    const u = y / T.fork, m = 1 - u;
    return [
        m * m * T.root + 2 * m * u * (T.root / 2 + T.bend),
        y
    ];
};
export function willowGeom(seed, h, v, { second = false } = {}) {
    const F = WILLOW.forms[v], T = F.trunk, r = P2.rng(6400 + seed * 13 + (second ? 7 : 0)), S = (p)=>[
            p[0] * h,
            p[1] * h
        ], strands = [];
    let bi = 0;
    const limbs = (second ? F.limbs2 : F.limbs).map((L)=>{
        const C = [
            second ? [
                0,
                L.from
            ] : trunkAt(T, L.from ?? T.fork),
            L.up,
            L.over,
            L.tip
        ], [xIn, xOut, n, eIn, eOut] = L.hang, out = Math.sign(xOut - xIn), rot = Math.floor(r() * 7), gold = Math.floor(r() * n), b = bi++;
        const onLimb = (x)=>{
            let best = null;
            for(let i = 20; i <= 100; i++){
                const q = bez(C, i / 100), d = Math.abs(q[0] - x);
                if (!best || d < best[0]) best = [
                    d,
                    q
                ];
            }
            return best[1];
        };
        for(let j = 0; j < n; j++){
            const f = Math.max(0, Math.min(1, (j + (j > 0 && j < n - 1 ? (r() - 0.5) * 2 * WILLOW.gapJit : 0)) / (n - 1))), [x0, y0] = onLimb(xIn + (xOut - xIn) * f);
            const e0 = eIn + (eOut - eIn) * f, yE = e0 + (y0 - e0) * (L.rag ? L.rag[j] : WILLOW.ragged[(j + rot) % 7]) * (0.85 + 0.3 * r()), dx = out * 0.012 * (0.4 + f), x3 = x0 + dx + F.wind * (y0 - yE) + (r() - 0.5) * 0.012;
            const p = [
                [
                    x0,
                    y0
                ],
                [
                    x0 + dx * 0.6,
                    y0 + WILLOW.arch * (0.5 + f)
                ],
                [
                    x0 + dx,
                    y0 - (y0 - yE) * 0.4
                ],
                [
                    x3,
                    yE
                ]
            ].map(S);
            let len = 0;
            for(let i = 0, q = bez(p, 0); i < 12; i++){
                const n1 = bez(p, (i + 1) / 12);
                len += Math.hypot(n1[0] - q[0], n1[1] - q[1]);
                q = n1;
            }
            const nl = Math.max(3, Math.round(len / (h * WILLOW.leaf[2]))), leaves = [], g0 = 0.5 + 0.2 * r(), tipGold = (j + b) % 3 === 0;
            for(let k = 0; k < nl; k++){
                const t = 0.88 * (k + 0.35) / nl, [x, y, tx, ty] = bez(p, t), sd = (k + j) % 2 ? 1 : -1;
                leaves.push({
                    x,
                    y,
                    a: droop(Math.atan2(ty, tx) + sd * (WILLOW.leaf[3] + (r() - 0.5) * 0.12)),
                    L: h * WILLOW.leaf[0] * (1 - 0.15 * t) * (0.9 + r() * 0.2),
                    k: k + j,
                    gold: j === gold && Math.abs(t - g0) < 0.09 || tipGold && t > 0.74
                });
            }
            {
                const [x, y, tx, ty] = bez(p, 0.9);
                leaves.push({
                    x,
                    y,
                    a: Math.atan2(ty, tx),
                    L: h * WILLOW.leaf[0] * 0.9,
                    k: nl + j,
                    gold: tipGold
                });
            }
            strands.push({
                p,
                layer: j === n - 1 ? FRONT : [
                    MID,
                    FRONT,
                    MID,
                    BACK
                ][(j + b) % 4],
                leaves,
                f: j / n,
                w: h * WILLOW.strand
            });
        }
        for(let t = 0.36; t < 0.99; t += 0.062 * (0.6 + 0.8 * r())){
            r();
            r();
            r();
        }
        const rc = P2.rng(8800 + seed * 13 + b * 31 + (second ? 7 : 0)), cover = [];
        for(let t = WILLOW.cover[0], k = 0; t < 0.99; t += WILLOW.cover[1] * (0.7 + 0.6 * rc()), k++){
            const [x, y, tx, ty] = bez(C, t), skip = rc() < WILLOW.cover[2], tl = Math.hypot(tx, ty) || 1, up = k % 3 === 1 && ty < 0.1 * tl, flat = Math.max(0, 1 + 2.5 * ty / tl), off = up ? L.w * 0.3 * (1 - flat) : 0, nx = -ty / tl * out * off, ny = tx / tl * out * off, j1 = rc(), j2 = rc(), j3 = rc();
            if (skip && !up) continue;
            cover.push({
                x: (x + nx) * h,
                y: (y + 0.004 + ny) * h,
                a: up ? Math.atan2(ty, tx) - out * (0.1 + 0.16 * j1 + 0.4 * flat) : droop(Math.atan2(ty, tx) - out * ((k % 2 ? 0.05 : 0.45) + (j1 - 0.5) * 0.7), 0.3 + 0.55 * j3),
                L: h * WILLOW.leaf[0] * (up ? 0.95 : 1.36) * (0.78 + 0.44 * j2),
                k: k + b,
                dark: !up && k % 4 === 2,
                gold: false
            });
        }
        for (const [x, y, a, l] of L.patch || [])cover.push({
            x: x * h,
            y: y * h,
            a,
            L: l * h,
            k: cover.length,
            gold: false
        });
        return {
            p: C.map(S),
            w: h * L.w,
            cover
        };
    });
    {
        const r2 = P2.rng(7700 + seed * 13 + (second ? 7 : 0));
        for (const st of strands)st.leaves.forEach((l, i)=>{
            const q = r2();
            l.dark = i < st.leaves.length * 0.5 && q < WILLOW.dark * (st.f < 0.6 ? 1 : 0.35);
        });
    }
    const k2 = second ? WILLOW.trunk2 : [
        1,
        1
    ], trunk = [
        T.root * k2[1] * h,
        0,
        (T.root / 2 + T.bend) * k2[1] * h,
        T.fork * 0.5 * h,
        0,
        T.fork * h,
        T.w[0] * k2[0] * h,
        T.w[1] * (second ? 0.8 : 1) * h
    ];
    let half = 0;
    for (const st of strands)for (const q of st.p)half = Math.max(half, Math.abs(q[0]));
    return {
        h,
        v,
        second,
        strands,
        limbs,
        trunk,
        stem: second ? [
            Math.min(...F.limbs2.map((L)=>L.from)) * h,
            Math.max(...F.limbs2.map((L)=>L.from)) * h
        ] : null,
        half
    };
}
const band = (g, p, w0, taper, s1 = 1)=>{
    const L = [], R = [], N = 18;
    for(let i = 0; i <= N; i++){
        const s = s1 * i / N, [x, y, tx, ty] = bez(p, s), d = Math.hypot(tx, ty) || 1, w = w0 * (1 - (1 - taper) * s) / 2;
        L.push([
            x - ty / d * w,
            y + tx / d * w
        ]);
        R.push([
            x + ty / d * w,
            y - tx / d * w
        ]);
    }
    g.beginPath();
    L.concat(R.reverse()).forEach(([x, y], i)=>i ? g.lineTo(x, y) : g.moveTo(x, y));
    g.closePath();
    g.fill();
};
const strandBand = (g, st, k = 1)=>band(g, st.p, st.w * k, 0.42, 0.93);
const leafFill = (g, l, k = 1)=>fillLeaf(g, l.x, l.y, l.L * k, l.a, WILLOW.leaf[1] * k);
function trunkFill(g, G, k = 1) {
    if (G.stem) {
        const [y0, y1] = G.stem, w = G.h * 0.045 * k;
        fillLimb(g, 0, y0 - G.h * 0.09, 0, (y0 + y1) / 2, 0, y1 + G.h * 0.02, w * 0.25, w);
    }
    const [x0, y0, cx, cy, x1, y1, w0, w1] = G.trunk, X = (o)=>x0 + o * w0 * k, y = (q)=>G.h * q;
    fillLimb(g, x0, y0, cx, cy, x1, y1, w0 * k, w1 * k);
    g.beginPath();
    g.moveTo(X(-0.74), 0);
    g.quadraticCurveTo(X(-0.8), y(0.028), X(-0.6), y(0.036));
    g.quadraticCurveTo(X(-0.46), y(0.046), x0 + (cx - x0) * 0.3 - w0 * 0.44 * k, y(0.1));
    g.lineTo(x0 + (cx - x0) * 0.3 + w0 * 0.44 * k, y(0.1));
    g.quadraticCurveTo(X(0.46), y(0.034), X(0.56), y(0.026));
    g.quadraticCurveTo(X(0.72), y(0.02), X(0.68), 0);
    g.closePath();
    g.fill();
}
const limbsFill = (g, G, k = 1)=>{
    for (const L of G.limbs)band(g, L.p, L.w * k, 0.35);
};
const cutDraw = (G, k = 1)=>(g)=>{
        trunkFill(g, G);
        limbsFill(g, G);
        for (const L of G.limbs)for (const l of L.cover)leafFill(g, l, k);
        for (const st of G.strands){
            strandBand(g, st, k * k);
            for (const l of st.leaves)leafFill(g, l, k);
        }
    };
export function willowOutline(G, name) {
    return drawn(cutDraw(G), {
        w: G.half * 2.3 + G.h * 0.15,
        h: G.h * 1.08,
        name
    });
}
export function willowHoles(G, pts) {
    const inside = ([x, y])=>{
        let c = false;
        for(let i = 0, j = pts.length - 1; i < pts.length; j = i++){
            const [xa, ya] = pts[i], [xb, yb] = pts[j];
            if (ya > y !== yb > y && x < (xb - xa) * (y - ya) / (yb - ya) + xa) c = !c;
        }
        return c;
    };
    const wide = (h)=>{
        let A = 0, q = 0;
        h.forEach(([x, y], i)=>{
            const [x1, y1] = h[(i + 1) % h.length];
            A += x * y1 - x1 * y;
            q += Math.hypot(x1 - x, y1 - y);
        });
        const X = h.map((e)=>e[0]), Y = h.map((e)=>e[1]);
        return Math.abs(A) / q >= WILLOW.hole[1] * G.half * 2 && Math.max(...Y) - Math.min(...Y) >= WILLOW.hole[2] * (Math.max(...X) - Math.min(...X));
    };
    return (innerHoles(cutDraw(G, 1.18), G.half * 2.3 + G.h * 0.15, G.h * 1.08 * 1.1, WILLOW.hole[0], P2) || []).filter((h)=>h.every(inside) && wide(h));
}
export const willowInk = (PAL)=>mix(shade(mix(PAL.willow, PAL.moss, 0.35), -0.5), PAL.ink, 0.22);
export function paintWillow(PAL, G) {
    const dim = G.second ? WILLOW.dim2 : 0, base = shade(mix(PAL.willow, PAL.moss, [
        0.3,
        0.5,
        0.15,
        0.4
    ][G.v]), 0.14 + dim), gold = shade(mix(PAL.gamboge, PAL.willow, 0.15), 0.04 + dim * 0.7);
    const tone = {
        deep: shade(mix(base, PAL.evergreen, 0.62), -0.1),
        [BACK]: [
            shade(mix(base, PAL.evergreen, 0.4), -0.2),
            shade(mix(base, PAL.evergreen, 0.4), -0.08),
            shade(mix(base, PAL.evergreen, 0.3), 0.02)
        ],
        [MID]: [
            shade(base, -0.24),
            shade(base, -0.08),
            shade(mix(base, PAL.gamboge, 0.12), 0.14)
        ],
        [FRONT]: [
            shade(base, -0.12),
            shade(mix(base, PAL.gamboge, 0.06), 0.06),
            shade(mix(base, PAL.gamboge, 0.22), 0.36)
        ]
    };
    const bark = shade(mix(PAL.ochre, PAL.tile, 0.66), 0.1), FL = {
        depth: 0.55,
        shade: 0
    };
    return (P)=>{
        P.fill(tone[BACK][0]);
        for (const m of [
            0,
            1
        ])P.layer((g)=>{
            const d = G.h * 0.05;
            for(let i = -Math.ceil(G.half / d); i <= G.half / d; i++)for(let y = G.h * 1.0, k = 0; y > G.h * 0.1; y -= G.h * 0.045, k++)if ((k + i + 99) % 2 === m) fillLeaf(g, i * d, y, G.h * 0.085, -Math.PI / 2 + (m ? 0.2 : -0.2), 0.17);
        }, tone[m ? MID : BACK][1], {
            depth: 0.55,
            shade: 0,
            lip: 0.2,
            shadow: 0.5
        });
        const curtain = (c)=>{
            const S = G.strands.filter((s)=>s.layer === c), all = S.flatMap((s)=>s.leaves), T = tone[c];
            P.layer((g)=>S.forEach((s)=>strandBand(g, s, 0.95)), T[0], {
                ...FL,
                lip: 0,
                shadow: c === BACK ? 0 : c === FRONT ? 1.1 : 0.8
            });
            P.layer((g)=>all.forEach((l)=>{
                    if (!l.gold && l.dark) leafFill(g, l, 0.94);
                }), tone.deep, {
                ...FL,
                lip: 0.3,
                shadow: 0.5
            });
            for (const m of [
                0,
                1
            ])P.layer((g)=>all.forEach((l)=>{
                    if (!l.gold && !l.dark && l.k % 2 === m) leafFill(g, l, 0.94);
                }), T[m + 1], {
                ...FL,
                lip: 0.35,
                shadow: 0.5
            });
            P.layer((g)=>all.forEach((l)=>{
                    if (l.gold) leafFill(g, l, 0.94);
                }), gold, {
                ...FL,
                lip: 0.4,
                shadow: 0.5
            });
        };
        curtain(BACK);
        P.layer((g)=>{
            limbsFill(g, G, 0.92);
            trunkFill(g, G, 0.94);
        }, bark, {
            ...FL,
            lip: 0.4,
            shadow: 0.7
        });
        if (G.trunk) P.draw((g)=>{
            const [x0, y0, cx, cy, x1, y1, w0, w1] = G.trunk, R = P2.rng(910 + G.v * 17), at = (t)=>{
                const [x, y] = limbPoint(x0, y0, cx, cy, x1, y1, t);
                return [
                    x,
                    y,
                    w0 + (w1 - w0) * t
                ];
            };
            const plate = (o, a, b, w, c)=>{
                g.fillStyle = c;
                g.beginPath();
                const L = [], Q = [];
                for(let i = 0; i <= 8; i++){
                    const u = i / 8, [x, y, W] = at(a + (b - a) * u), k = W * w * Math.sin(Math.PI * (0.08 + 0.84 * u)) / 2, d = W * 0.025 * Math.sin(i * 2.3 + o * 9);
                    L.push([
                        x + o * W - k + d,
                        y
                    ]);
                    Q.push([
                        x + o * W + k + d,
                        y
                    ]);
                }
                L.concat(Q.reverse()).forEach(([x, y], i)=>i ? g.lineTo(x, y) : g.moveTo(x, y));
                g.closePath();
                g.fill();
            };
            for (const [o, a, w, c] of [
                [
                    -0.33,
                    0.06,
                    0.24,
                    0.16
                ],
                [
                    -0.1,
                    0.2,
                    0.26,
                    0.09
                ],
                [
                    0.32,
                    0.1,
                    0.26,
                    -0.2
                ],
                [
                    0.14,
                    0.46,
                    0.24,
                    0.1
                ],
                [
                    -0.28,
                    0.5,
                    0.24,
                    0.2
                ],
                [
                    -0.34,
                    0.28,
                    0.26,
                    0.24
                ],
                [
                    0.3,
                    0.56,
                    0.22,
                    -0.18
                ]
            ]){
                const q = (R() - 0.5) * 0.12;
                plate(o, Math.max(0.03, a + q), a + q + 0.3 + 0.1 * R(), w, shade(bark, c));
            }
            for (const o of [
                -0.21,
                0.02,
                0.21,
                -0.38,
                0.4,
                0.1
            ]){
                const a = 0.04 + 0.5 * R();
                plate(o, a, a + 0.22 + 0.2 * R(), 0.06 + 0.025 * R(), shade(bark, -0.42));
            }
            plate(-0.36, 0.0, 0.2, 0.2, mix(bark, PAL.moss, 0.6));
            plate(-0.24, 0.0, 0.12, 0.14, mix(bark, PAL.moss, 0.45));
            const K = G.second ? null : [
                [
                    0.5,
                    0.15,
                    2.0,
                    0.2
                ],
                [
                    0.4,
                    0.13,
                    2.1,
                    -0.35
                ],
                null,
                [
                    0.62,
                    0.13,
                    2.2,
                    0.15
                ]
            ][G.v];
            if (K) {
                const [x, y, W] = at(K[0]);
                for (const [q, c] of [
                    [
                        1,
                        -0.27
                    ],
                    [
                        0.55,
                        0.04
                    ]
                ]){
                    g.fillStyle = shade(bark, c);
                    g.beginPath();
                    g.ellipse(x - W * 0.2, y, W * K[1] * q, W * K[1] * q * K[2], K[3], 0, Math.PI * 2);
                    g.fill();
                }
            }
        });
        curtain(MID);
        P.layer((g)=>G.limbs.forEach((L)=>L.cover.forEach((l)=>{
                    if (l.dark) leafFill(g, l, 0.94);
                })), tone.deep, {
            ...FL,
            lip: 0.3,
            shadow: 0.5
        });
        for (const m of [
            0,
            1
        ])P.layer((g)=>G.limbs.forEach((L)=>L.cover.forEach((l)=>{
                    if (!l.dark && l.k % 2 === m) leafFill(g, l, 0.94);
                })), tone[m ? FRONT : MID][m ? 1 : 2], {
            ...FL,
            lip: 0.35,
            shadow: 0.6
        });
        curtain(FRONT);
        P.rim({
            width: WILLOW.rim[0],
            darkWidth: WILLOW.rim[1],
            dark: willowInk(PAL),
            skip: (xa, ya, xb, yb)=>Math.max(ya, yb) < 0.01
        });
    };
}
export function thinLeaf(mats) {
    const from = 'mix( uPaperLeak, vec3( 1.0 ), gPaperShadow )';
    const nl = 'float front = saturate( ( nl + uPaperWrap ) / ( 1.0 + uPaperWrap ) );';
    mats.forEach((m, i)=>{
        if (!m || m.userData.thin) return;
        const old = m.onBeforeCompile, sideM = i === 1;
        m.userData.thin = true;
        m.onBeforeCompile = (sh, r)=>{
            old.call(m, sh, r);
            if (!sh.fragmentShader.includes(from) || !sh.fragmentShader.includes(nl)) throw new Error('thinLeaf：纸材质的着色器变了，找不到影子那一行');
            sh.fragmentShader = sh.fragmentShader.replace(from, `mix( uPaperLeak, vec3( 1.0 ), max( gPaperShadow, ${WILLOW.thin.toFixed(2)} ) )`);
            if (sideM) {
                sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWillowP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWillowP = position;');
                sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWillowP;').replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb *= mix( mix( vec3( ${WILLOW.trunkSide[0].map((c)=>c.toFixed(2)).join(', ')} ), vec3( ${WILLOW.trunkSide[3].map((c)=>c.toFixed(2)).join(', ')} ), smoothstep( ${WILLOW.trunkSide[4].toFixed(2)}, ${WILLOW.trunkSide[5].toFixed(2)}, vWillowP.y ) ), vec3( 1.0 ), smoothstep( -0.05, 0.05, length( vWillowP.xz ) - ( ${WILLOW.trunkSide[1].toFixed(2)} - ${WILLOW.trunkSide[2].toFixed(2)} * vWillowP.y ) ) );`).replace(nl, nl + ` front = max( front, ${WILLOW.sideLit.toFixed(2)} );`);
                if (!sh.fragmentShader.includes('vWillowP.xz') || !sh.vertexShader.includes('vWillowP = position')) throw new Error('thinLeaf：找不到树干侧边要改的那一行');
            }
        };
        m.customProgramCacheKey = ()=>sideM ? 'papercraft-paper-thinleaf-side' : 'papercraft-paper-thinleaf';
    });
    return mats;
}
