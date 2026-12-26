import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { mapleLeaf, ginkgoLeaf } from './autumn.js';
import { drawn } from './papercut.js';
const { rgba, shade } = P2;
const INK = '#2a1a12';
const SHADOW = '#3a2414';
const CREAM = '#f3e2bc';
const LAYER = {
    lip: 1,
    shade: 1.1,
    shadow: 1.2,
    depth: 0.8
};
const SIGN = {
    guidepost_0: {
        top: [
            [
                0.12,
                0.64
            ],
            [
                0.88,
                0.64
            ],
            [
                0.99,
                0.74
            ],
            [
                0.88,
                0.84
            ],
            [
                0.12,
                0.84
            ]
        ],
        bot: [
            [
                0.88,
                0.37
            ],
            [
                0.10,
                0.37
            ],
            [
                0.0,
                0.475
            ],
            [
                0.10,
                0.58
            ],
            [
                0.88,
                0.58
            ]
        ],
        post: [
            0.41,
            0.61
        ]
    },
    guidepost_1: {
        top: [
            [
                0.13,
                0.66
            ],
            [
                0.88,
                0.66
            ],
            [
                0.99,
                0.76
            ],
            [
                0.88,
                0.86
            ],
            [
                0.13,
                0.86
            ]
        ],
        bot: [
            [
                0.87,
                0.37
            ],
            [
                0.10,
                0.37
            ],
            [
                0.0,
                0.485
            ],
            [
                0.10,
                0.60
            ],
            [
                0.87,
                0.60
            ]
        ],
        post: [
            0.38,
            0.60
        ]
    }
};
const SIGN_TONE = [
    null,
    'hue-rotate(70deg) saturate(0.5) brightness(0.82)',
    'hue-rotate(-18deg) saturate(1.25) brightness(0.7)',
    'sepia(0.5) saturate(0.5) brightness(0.78)'
];
const SIGN_INK = [
    INK,
    INK,
    '#f1dfb4',
    INK
];
const STROKE = {
    cols: 2,
    rows: 3,
    w: 0.05,
    h: 0.035,
    gap: 0.016
};
const GRAIN = {
    lines: [
        0.32,
        0.66
    ],
    alpha: 0.22,
    width: 0.012
};
const DROP = 0.05;
const BENCH = {
    back: [
        [
            0.05,
            0.64
        ],
        [
            0.95,
            0.64
        ],
        [
            0.95,
            0.97
        ],
        [
            0.05,
            0.97
        ]
    ],
    seat: [
        [
            0.0,
            0.35
        ],
        [
            1.0,
            0.35
        ],
        [
            1.0,
            0.53
        ],
        [
            0.0,
            0.53
        ]
    ],
    panel: [
        0.21,
        0.69,
        0.79,
        0.93
    ],
    seatShadow: [
        0.03,
        0.47,
        0.97,
        0.53
    ]
};
export const BENCH_VAR = [
    {
        motif: 'ginkgo',
        body: null,
        panel: '#7e4424'
    },
    {
        motif: 'maple',
        body: null,
        panel: '#e4c592'
    },
    {
        motif: 'meander',
        body: 'sepia(0.3) saturate(0.8) brightness(0.86)',
        panel: '#b4683a'
    },
    {
        motif: 'plain',
        body: 'sepia(0.6) hue-rotate(-22deg) saturate(1.5) brightness(0.5)',
        panel: '#6a2e1c'
    }
];
const MAPLE_SIZE = [
    1.3,
    0.8
];
const GINKGO_GOLD = '#d9a63a';
const MAPLE_RED = '#b5432f';
const MEANDER = {
    color: '#5a3018',
    width: 0.018
};
const LAMP = {
    H: [
        6.7,
        7.0,
        6.4,
        7.2
    ],
    steps: [
        [
            0.088,
            0,
            0.042
        ],
        [
            0.062,
            0.042,
            0.125
        ]
    ],
    post: [
        0.036,
        0.027
    ],
    knob: 0.034,
    arm: {
        y: 0.86,
        up: [
            0.945,
            0.985
        ],
        x: 0.27,
        w: 0.016,
        drop: [
            0.92,
            0.9
        ]
    },
    cord: [
        0.012,
        0.075
    ],
    lantern: {
        hw: 0.085,
        h: 0.17,
        cap: 0.115,
        capH: 0.045,
        foot: 0.055,
        tassel: 0.06
    },
    iron: [
        '#7b877e',
        '#7f887c',
        '#76837f',
        '#80877a'
    ],
    frame: [
        '#7a3a26',
        '#6a4028',
        '#803c24',
        '#72382a'
    ],
    paper: [
        '#f0cd86',
        '#f2d190',
        '#eec67c',
        '#efca88'
    ],
    ribs: [
        3,
        4,
        4,
        3
    ]
};
const pathUV = (g, T, poly)=>{
    g.beginPath();
    poly.forEach(([u, v], i)=>i ? g.lineTo(T.X(u), T.Y(v)) : g.moveTo(T.X(u), T.Y(v)));
    g.closePath();
};
const vRange = (poly)=>[
        Math.min(...poly.map((p)=>p[1])),
        Math.max(...poly.map((p)=>p[1]))
    ];
const uRange = (poly)=>[
        Math.min(...poly.map((p)=>p[0])),
        Math.max(...poly.map((p)=>p[0]))
    ];
const rectUV = (g, T, u0, v0, u1, v1)=>{
    const x0 = Math.min(T.X(u0), T.X(u1));
    const x1 = Math.max(T.X(u0), T.X(u1));
    g.fillRect(x0, T.Y(v0), x1 - x0, T.Y(v1) - T.Y(v0));
};
export function signDecor(name, v) {
    const S = SIGN[name];
    return (P, T)=>{
        const { g } = P;
        for (const poly of [
            S.bot,
            S.top
        ]){
            const [v0] = vRange(poly);
            const grd = g.createLinearGradient(0, T.Y(v0), 0, T.Y(v0 - DROP));
            grd.addColorStop(0, rgba(SHADOW, 0.5));
            grd.addColorStop(1, rgba(SHADOW, 0));
            g.fillStyle = grd;
            rectUV(g, T, S.post[0], v0 - DROP, S.post[1], v0);
            T.layer(poly, SIGN_TONE[v] || 'saturate(0.86) brightness(0.97)', LAYER);
        }
        for (const poly of [
            S.top,
            S.bot
        ]){
            const [v0, v1] = vRange(poly);
            const [u0, u1] = uRange(poly);
            const bh = v1 - v0;
            g.save();
            pathUV(g, T, poly);
            g.clip();
            g.fillStyle = rgba(CREAM, 0.28);
            rectUV(g, T, u0, v1 - bh * 0.14, u1, v1);
            g.strokeStyle = rgba(INK, GRAIN.alpha);
            g.lineWidth = GRAIN.width * T.h;
            for (const k of GRAIN.lines){
                g.beginPath();
                for(let i = 0; i <= 12; i++){
                    const u = u0 + (u1 - u0) * (i / 12);
                    const y = T.Y(v0 + bh * k) + Math.sin(i * 1.3 + k * 9) * bh * 0.04 * T.h;
                    i ? g.lineTo(T.X(u), y) : g.moveTo(T.X(u), y);
                }
                g.stroke();
            }
            g.restore();
            g.fillStyle = SIGN_INK[v];
            const tip = poly[2][0] < 0.5 ? 0.12 : 0;
            for(let c = 0; c < STROKE.cols; c++){
                for(let r = 0; r < STROKE.rows; r++){
                    const uc = 0.2 + tip + c * (STROKE.w + STROKE.gap * 2);
                    const vc = v1 - bh * 0.24 - r * (STROKE.h + STROKE.gap);
                    const wide = (r + c + v) % 3 === 0 ? 1 : 0.55;
                    rectUV(g, T, uc, vc - STROKE.h * 0.5, uc + STROKE.w * wide, vc);
                }
            }
        }
    };
}
function motif(g, T, kind) {
    const [u0, v0, u1, v1] = BENCH.panel;
    const cx = T.X((u0 + u1) / 2);
    const cy = T.Y((v0 + v1) / 2);
    const ph = T.Y(v1) - T.Y(v0);
    if (kind === 'ginkgo') {
        g.fillStyle = GINKGO_GOLD;
        for (const k of [
            -1,
            0,
            1
        ])ginkgoLeaf(g, cx + k * ph * 0.95, cy - ph * 0.28, ph * 0.62, -Math.PI / 2 + k * 0.35 + Math.PI);
    } else if (kind === 'maple') {
        g.fillStyle = MAPLE_RED;
        mapleLeaf(g, cx, cy, ph * MAPLE_SIZE[0], Math.PI / 2);
        mapleLeaf(g, cx - ph * 1.25, cy - ph * 0.05, ph * MAPLE_SIZE[1], Math.PI / 2 + 0.4);
        mapleLeaf(g, cx + ph * 1.25, cy - ph * 0.05, ph * MAPLE_SIZE[1], Math.PI / 2 - 0.4);
    } else if (kind === 'meander') {
        g.fillStyle = MEANDER.color;
        const t = MEANDER.width * T.h;
        const unit = ph * 0.5;
        const x0 = Math.min(T.X(u0), T.X(u1)) + ph * 0.25;
        const x1 = Math.max(T.X(u0), T.X(u1)) - ph * 0.25;
        const yb = cy - unit * 0.5;
        for(let x = x0; x + unit <= x1; x += unit){
            g.fillRect(x, yb, unit, t);
            g.fillRect(x + unit - t, yb, t, unit);
            g.fillRect(x + unit * 0.3, yb + unit - t, unit * 0.7, t);
            g.fillRect(x + unit * 0.3, yb + unit * 0.35, t, unit * 0.65);
            g.fillRect(x + unit * 0.3, yb + unit * 0.35, unit * 0.4, t);
        }
    }
}
export function benchMotif(g, pw, ph, yc, kind) {
    const [u0, v0, u1, v1] = BENCH.panel, W = pw / (u1 - u0), h = ph / (v1 - v0);
    motif(g, {
        X: (u)=>(u - (u0 + u1) / 2) * W,
        Y: (v)=>yc + (v - (v0 + v1) / 2) * h,
        h
    }, kind);
}
export function benchDecor(v) {
    const V = BENCH_VAR[v];
    return (P, T)=>{
        const { g } = P;
        if (V.body) T.redraw([
            [
                0,
                0
            ],
            [
                1,
                0
            ],
            [
                1,
                1
            ],
            [
                0,
                1
            ]
        ], V.body);
        const f = V.body || 'saturate(0.86) brightness(0.97)';
        T.layer(BENCH.back, f, LAYER);
        T.layer(BENCH.seat, f, LAYER);
        const [su0, sv0, su1, sv1] = BENCH.seatShadow;
        const grd = g.createLinearGradient(0, T.Y(sv1), 0, T.Y(sv0));
        grd.addColorStop(0, rgba(SHADOW, 0.45));
        grd.addColorStop(1, rgba(SHADOW, 0));
        g.fillStyle = grd;
        rectUV(g, T, su0, sv0, su1, sv1);
        const [u0, v0, u1, v1] = BENCH.panel;
        P.layer((mg)=>rectUV(mg, T, u0, v0, u1, v1), V.panel, {
            lip: 0.8,
            shade: 1,
            shadow: 0.9,
            depth: 0.6
        });
        if (V.motif !== 'plain') P.layer((mg)=>motif(mg, T, V.motif), '#000', {
            lip: 0.6,
            shade: 0.8,
            shadow: 0.8,
            depth: 0.5
        });
        else {
            g.fillStyle = rgba(INK, 0.35);
            for (const k of [
                0.38,
                0.62
            ])rectUV(g, T, u0 + 0.03, v0 + (v1 - v0) * k, u1 - 0.03, v0 + (v1 - v0) * k + 0.012);
        }
    };
}
const lampY = (H)=>{
    const A = LAMP.arm, top = H * A.drop[1] - H * LAMP.cord[1];
    return {
        top,
        bot: top - H * LAMP.lantern.h,
        x: H * A.x
    };
};
const lampParts = (H)=>{
    const A = LAMP.arm, L = LAMP.lantern, Y = lampY(H), pf = (g, pts)=>{
        g.beginPath();
        pts.forEach(([x, y], i)=>i ? g.lineTo(x, y) : g.moveTo(x, y));
        g.closePath();
        g.fill();
    };
    return {
        base: (g)=>{
            for (const [w, a, b] of LAMP.steps)g.fillRect(-w * H, a * H, 2 * w * H, (b - a) * H);
        },
        post: (g)=>{
            const [a, b] = LAMP.post;
            pf(g, [
                [
                    -a * H,
                    0.12 * H
                ],
                [
                    a * H,
                    0.12 * H
                ],
                [
                    b * H,
                    0.95 * H
                ],
                [
                    -b * H,
                    0.95 * H
                ]
            ]);
            g.beginPath();
            g.arc(0, 0.955 * H, LAMP.knob * H, 0, Math.PI * 2);
            g.fill();
            g.fillRect(-0.042 * H, 0.915 * H, 0.084 * H, 0.014 * H);
        },
        arm: (g)=>{
            g.lineCap = 'round';
            g.lineWidth = A.w * 2 * H;
            g.beginPath();
            g.moveTo(0, A.y * H);
            g.bezierCurveTo(0.06 * H, A.up[1] * H, Y.x - 0.05 * H, A.up[1] * H, Y.x, A.drop[0] * H);
            g.stroke();
            g.lineWidth = A.w * 1.3 * H;
            g.beginPath();
            g.arc(Y.x - 0.018 * H, A.drop[1] * H + 0.012 * H, 0.024 * H, Math.PI * 0.35, -Math.PI * 0.75, true);
            g.stroke();
            g.beginPath();
            g.moveTo(0, (A.y - 0.09) * H);
            g.quadraticCurveTo(0.07 * H, (A.y - 0.03) * H, 0.075 * H, (A.up[0] - 0.012) * H);
            g.stroke();
        },
        cord: (g)=>{
            g.fillRect(Y.x - LAMP.cord[0] * H / 2, Y.top - 0.01 * H, LAMP.cord[0] * H, A.drop[1] * H - Y.top + 0.02 * H);
            g.fillRect(Y.x - 0.009 * H, Y.bot - (0.02 + L.tassel) * H, 0.018 * H, (L.tassel + 0.03) * H);
        },
        cap: (g)=>{
            pf(g, [
                [
                    Y.x - L.cap * H,
                    Y.top - L.capH * H
                ],
                [
                    Y.x + L.cap * H,
                    Y.top - L.capH * H
                ],
                [
                    Y.x + 0.045 * H,
                    Y.top + 0.008 * H
                ],
                [
                    Y.x - 0.045 * H,
                    Y.top + 0.008 * H
                ]
            ]);
            pf(g, [
                [
                    Y.x - L.foot * H,
                    Y.bot - 0.012 * H
                ],
                [
                    Y.x + L.foot * H,
                    Y.bot - 0.012 * H
                ],
                [
                    Y.x + (L.hw - 0.008) * H,
                    Y.bot + 0.018 * H
                ],
                [
                    Y.x - (L.hw - 0.008) * H,
                    Y.bot + 0.018 * H
                ]
            ]);
        },
        body: (g, k = 1)=>pf(g, [
                [
                    Y.x - L.hw * k * H,
                    Y.top - L.capH * H
                ],
                [
                    Y.x + L.hw * k * H,
                    Y.top - L.capH * H
                ],
                [
                    Y.x + (L.hw - 0.012) * k * H,
                    Y.bot + 0.012 * H
                ],
                [
                    Y.x - (L.hw - 0.012) * k * H,
                    Y.bot + 0.012 * H
                ]
            ])
    };
};
export function lampCard(v) {
    const H = LAMP.H[v], Q = lampParts(H), Y = lampY(H), n = LAMP.ribs[v], L = LAMP.lantern, S = {
        lip: 0.5,
        shadow: 0.6
    };
    return {
        pts: drawn((g)=>{
            Q.base(g);
            Q.post(g);
            Q.arm(g);
            Q.cord(g);
            Q.cap(g);
            Q.body(g);
        }, {
            w: H * 0.86,
            h: H * 1.02,
            name: 'lampPostT' + v
        }),
        paint: (P)=>{
            P.fill(LAMP.iron[v]);
            P.felt(0.2);
            P.layer(Q.arm, LAMP.iron[v], S);
            P.layer(Q.post, LAMP.iron[v], S);
            P.layer(Q.base, shade(LAMP.iron[v], -0.12), S);
            P.layer((g)=>{
                const [w, a, b] = LAMP.steps[1];
                g.fillRect(-w * H, a * H, 2 * w * H, (b - a) * H);
            }, shade(LAMP.iron[v], 0.06), S);
            P.layer((g)=>{
                const w = LAMP.post;
                g.beginPath();
                g.moveTo(-w[0] * H * 0.92, LAMP.steps[1][2] * H);
                g.lineTo(-w[0] * H * 0.45, LAMP.steps[1][2] * H);
                g.lineTo(-w[1] * H * 0.45, LAMP.arm.y * H);
                g.lineTo(-w[1] * H * 0.92, LAMP.arm.y * H);
                g.closePath();
                g.fill();
                for (const y of [
                    0.3,
                    0.62
                ])g.fillRect(-w[0] * H, y * H, 2 * w[0] * H, 0.012 * H);
            }, shade(LAMP.iron[v], 0.28), {
                lip: 0,
                shadow: 0.15
            });
            P.layer(Q.cord, LAMP.frame[v], {
                lip: 0.2,
                shadow: 0.2
            });
            P.layer(Q.body, LAMP.frame[v], S);
            P.layer((g)=>{
                const w = L.hw * 0.82 * H, y0 = Y.bot + 0.03 * H, y1 = Y.top - (L.capH + 0.012) * H, q = 2 * w / n;
                for(let i = 0; i < n; i++)g.fillRect(Y.x - w + q * i + q * 0.09, y0, q * 0.82, y1 - y0);
            }, LAMP.paper[v], {
                lip: 0.3,
                shadow: 0.4
            });
            P.layer(Q.cap, shade(LAMP.frame[v], -0.1), S);
        }
    };
}
