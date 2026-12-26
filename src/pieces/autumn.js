import { drawn } from './papercut.js';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
const { shade, mix, rgba, fillLimb, draw2: D } = P2;
export function mapleLeaf(g, x, y, L, a) {
    g.save();
    g.translate(x, y);
    g.rotate(a - Math.PI / 2);
    const lobes = [
        [
            0,
            1
        ],
        [
            0.62,
            0.62
        ],
        [
            0.95,
            0.05
        ],
        [
            -0.95,
            0.05
        ],
        [
            -0.62,
            0.62
        ]
    ];
    g.beginPath();
    const R = L * 0.5;
    for (const [ux, uy] of lobes){
        const ang = Math.atan2(uy, ux), len = R * (uy > 0.9 ? 1 : uy > 0.5 ? 0.86 : 0.6), w = len * 0.42;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        g.moveTo(0, 0);
        g.quadraticCurveTo(ca * len * 0.5 - sa * w, sa * len * 0.5 + ca * w, ca * len, sa * len);
        g.quadraticCurveTo(ca * len * 0.5 + sa * w, sa * len * 0.5 - ca * w, 0, 0);
    }
    g.fill();
    g.beginPath();
    g.arc(0, 0, R * 0.28, 0, Math.PI * 2);
    g.fill();
    g.restore();
}
export function ginkgoLeaf(g, x, y, L, a) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    const R = L, half = 0.62;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(Math.cos(-half) * R * 0.32, Math.sin(-half) * R * 0.32);
    g.arc(0, 0, R, -half, -0.07);
    g.lineTo(R * 0.72, 0);
    g.arc(0, 0, R, 0.07, half);
    g.closePath();
    g.fill();
    g.fillRect(-R * 0.35, -R * 0.045, R * 0.38, R * 0.09);
    g.restore();
}
function willowLeaf(g, x, y, L, a) {
    P2.fillLeaf(g, x, y, L, a, 0.22);
}
function scatter(r, { cx, cy, rx, ry, n, minD, avoid = ()=>false }) {
    const out = [];
    for(let guard = 0; out.length < n && guard < 1500; guard++){
        const a = r() * Math.PI * 2, k = Math.sqrt(r()) * 0.9, x = cx + Math.cos(a) * rx * k, y = cy + Math.sin(a) * ry * k;
        if (avoid(x, y)) continue;
        if (out.some(([qx, qy])=>Math.hypot(qx - x, qy - y) < minD)) continue;
        out.push([
            x,
            y
        ]);
    }
    return out;
}
const WILLOW_STRANDS = [
    [
        -0.4,
        0.44,
        -1
    ],
    [
        -0.3,
        0.58,
        -1
    ],
    [
        -0.2,
        0.5,
        -1
    ],
    [
        -0.1,
        0.62,
        -1
    ],
    [
        0,
        0.54,
        1
    ],
    [
        0.1,
        0.64,
        1
    ],
    [
        0.2,
        0.5,
        1
    ],
    [
        0.3,
        0.58,
        1
    ],
    [
        0.4,
        0.42,
        1
    ]
];
const STRAND_W = 0.11;
function strand(g, x, top, len, bend, w) {
    P2.fillLimb(g, x, top, x + bend * len * 0.02, top - len * 0.55, x + bend * len * 0.07, top - len, w, w * 0.6);
}
export const outline = {
    maple (r, { w = 7.0, h = 8.4 } = {}) {
        return drawn((g)=>{
            D.rect(g, -0.38, 0, 0.76, h * 0.5);
            const cy = h * 0.62;
            D.ell(g, 0, cy, w * 0.26, h * 0.17);
            MAPLE_LOBES.forEach(([a, k])=>P2.fillLeaf(g, Math.cos(a) * w * 0.06, cy + Math.sin(a) * w * 0.06, k * h * 0.4, a + (r() - 0.5) * 0.08, 0.56));
        }, {
            w,
            h,
            name: 'maple'
        });
    },
    ginkgo (r, { w = 6.4, h = 9.2 } = {}) {
        return drawn((g)=>{
            D.rect(g, -0.32, 0, 0.64, h * 0.42);
            ginkgoFan(g, 0, h * 0.3, h * 0.7, w);
        }, {
            w,
            h,
            name: 'ginkgo'
        });
    },
    willow (r, { w = 7.4, h = 8.4 } = {}) {
        return drawn((g)=>{
            g.beginPath();
            g.moveTo(-0.45, 0);
            g.lineTo(0.35, 0);
            g.lineTo(0.6, h * 0.7);
            g.lineTo(-0.15, h * 0.7);
            g.closePath();
            g.fill();
            D.ell(g, 0.1, h * 0.84, w * 0.48, h * 0.15);
            for (const [u, len, bend] of WILLOW_STRANDS)strand(g, u * w + 0.1, h * 0.86, len * h, bend, w * STRAND_W);
        }, {
            w: w * 1.1,
            h,
            name: 'willow'
        });
    },
    taihuRock (r, { w = 2.4, h = 4.4 } = {}) {
        const base = [
            [
                -0.3,
                0
            ],
            [
                0.3,
                0
            ],
            [
                0.36,
                0.18
            ],
            [
                0.27,
                0.36
            ],
            [
                0.48,
                0.55
            ],
            [
                0.41,
                0.72
            ],
            [
                0.52,
                0.86
            ],
            [
                0.3,
                1.0
            ],
            [
                0.05,
                0.92
            ],
            [
                -0.2,
                1.0
            ],
            [
                -0.5,
                0.84
            ],
            [
                -0.4,
                0.62
            ],
            [
                -0.47,
                0.44
            ],
            [
                -0.28,
                0.25
            ]
        ];
        const flip = r() < 0.5 ? -1 : 1;
        const pts = base.map(([u, v], i)=>[
                flip * (u * w + (i > 1 ? (r() - 0.5) * w * 0.06 : 0)),
                v * h + (i > 1 ? (r() - 0.5) * h * 0.03 : 0)
            ]);
        if (flip < 0) pts.reverse();
        const hole = (cx, cy, d)=>Array.from({
                length: 16
            }, (_, k)=>{
                const a = k / 16 * Math.PI * 2, q = 0.85 + 0.25 * r(), rr = d * w / 2;
                return [
                    flip * (cx * w + Math.cos(a) * rr * q * 1.1),
                    cy * h + Math.sin(a) * rr * q * 0.85
                ];
            });
        return {
            pts,
            holes: [
                hole(0.06, 0.72, 0.3),
                hole(-0.2, 0.47, 0.15),
                hole(0.14, 0.25, 0.08)
            ],
            flip
        };
    },
    bamboo (r, { w = 3.2, h = 6.2 } = {}) {
        const culms = [];
        for(let i = 0; i < 6; i++){
            const t = (i + 0.5) / 6 - 0.5;
            culms.push([
                t * w * 0.5,
                h * (0.7 + r() * 0.28),
                t * 0.25 + (r() - 0.5) * 0.12
            ]);
        }
        const pts = drawn((g)=>{
            for (const [x, top, lean] of culms){
                const ex = x + Math.sin(lean) * top;
                g.beginPath();
                g.moveTo(x - 0.13, 0);
                g.lineTo(ex - 0.1, top);
                g.lineTo(ex + 0.1, top);
                g.lineTo(x + 0.13, 0);
                g.closePath();
                g.fill();
                for(let k = 0; k < 9; k++){
                    const tt = 0.42 + k * 0.065, cx = x + (ex - x) * tt, cy = top * tt;
                    P2.fillLeaf(g, cx, cy, h / 5.5, (k % 2 ? -0.45 : Math.PI + 0.45) + lean + (r() - 0.5) * 0.3, 0.32);
                }
            }
        }, {
            w: w * 1.3,
            h: h * 1.05,
            name: 'bamboo'
        });
        return {
            pts,
            culms
        };
    },
    bench (r, { w = 2.4, h = 1.05 } = {}) {
        return drawn((g)=>{
            g.fillRect(-w / 2, h - 0.42, w, 0.42);
            for (const s of [
                -1,
                1
            ])g.fillRect(s * w * 0.32 - 0.26, 0, 0.52, h - 0.4);
        }, {
            w,
            h,
            name: 'bench'
        });
    },
    fence (r, { w = 4.2, h = 1.5 } = {}) {
        return drawn((g)=>{
            const n = 11;
            for(let i = 0; i < n; i++){
                const x = -w / 2 + (i + 0.5) * w / n, top = h * (0.86 + 0.14 * (i * 7 % 3) / 2);
                g.beginPath();
                g.moveTo(x - 0.08, 0);
                g.lineTo(x - 0.08, top - 0.12);
                g.lineTo(x + 0.08, top);
                g.lineTo(x + 0.08, 0);
                g.closePath();
                g.fill();
            }
            g.fillRect(-w / 2, h * 0.28, w, 0.14);
            g.fillRect(-w / 2, h * 0.62, w, 0.14);
        }, {
            w,
            h,
            name: 'fence'
        });
    },
    signpost (r, { h = 2.7 } = {}) {
        return drawn((g)=>{
            g.fillRect(-0.14, 0, 0.28, h);
            g.beginPath();
            g.moveTo(-0.25, h * 0.74);
            g.lineTo(1.25, h * 0.74);
            g.lineTo(1.55, h * 0.81);
            g.lineTo(1.25, h * 0.88);
            g.lineTo(-0.25, h * 0.88);
            g.closePath();
            g.fill();
            g.beginPath();
            g.moveTo(0.25, h * 0.55);
            g.lineTo(-1.0, h * 0.55);
            g.lineTo(-1.28, h * 0.61);
            g.lineTo(-1.0, h * 0.67);
            g.lineTo(0.25, h * 0.67);
            g.closePath();
            g.fill();
            g.beginPath();
            g.moveTo(-0.2, h);
            g.lineTo(0, h * 1.05);
            g.lineTo(0.2, h);
            g.closePath();
            g.fill();
        }, {
            w: 3.4,
            h: h * 1.06,
            name: 'signpost'
        });
    },
    cat (r, { h = 1.05 } = {}) {
        return drawn((g)=>{
            const D = P2.draw2;
            D.ell(g, 0, h * 0.3, h * 0.36, h * 0.3);
            g.fillRect(-h * 0.3, 0, h * 0.6, h * 0.3);
            D.ell(g, h * 0.1, h * 0.72, h * 0.22, h * 0.2);
            for (const sx of [
                -1,
                1
            ]){
                g.beginPath();
                g.moveTo(h * 0.1 + sx * h * 0.2, h * 0.78);
                g.lineTo(h * 0.1 + sx * h * 0.17, h * 1.0);
                g.lineTo(h * 0.1 + sx * h * 0.03, h * 0.88);
                g.closePath();
                g.fill();
            }
            P2.fillLimb(g, h * 0.3, h * 0.08, h * 0.62, h * 0.05, h * 0.5, h * 0.28, h * 0.11, h * 0.08);
        }, {
            w: h * 1.4,
            h: h * 1.02,
            name: 'cat'
        });
    },
    boat (r, { w = 4.4, h = 1.9 } = {}) {
        return drawn((g)=>{
            g.beginPath();
            g.moveTo(-w / 2, h * 0.5);
            g.quadraticCurveTo(-w * 0.3, -h * 0.05, 0, 0);
            g.quadraticCurveTo(w * 0.3, -h * 0.05, w / 2, h * 0.5);
            g.lineTo(w * 0.38, h * 0.42);
            g.lineTo(-w * 0.38, h * 0.42);
            g.closePath();
            g.fill();
            g.beginPath();
            g.moveTo(-w * 0.2, h * 0.4);
            g.quadraticCurveTo(-w * 0.2, h * 0.98, 0.05 * w, h * 0.98);
            g.quadraticCurveTo(w * 0.22, h * 0.98, w * 0.22, h * 0.4);
            g.closePath();
            g.fill();
            P2.fillLimb(g, w * 0.3, h * 0.2, w * 0.36, h * 0.5, w * 0.42, h * 0.85, 0.1, 0.08);
        }, {
            w,
            h,
            name: 'boat'
        });
    },
    umbrella (r, { h = 2.6, w = 2.4 } = {}) {
        return drawn((g)=>{
            g.fillRect(-0.06, 0, 0.12, h * 0.8);
            g.beginPath();
            g.moveTo(-w / 2, h * 0.72);
            g.quadraticCurveTo(-w * 0.4, h * 0.98, 0, h);
            g.quadraticCurveTo(w * 0.4, h * 0.98, w / 2, h * 0.72);
            for(let i = 8; i >= 0; i--)g.lineTo(-w / 2 + i / 8 * w, h * (i % 2 ? 0.7 : 0.74));
            g.closePath();
            g.fill();
        }, {
            w,
            h: h * 1.02,
            name: 'umbrella'
        });
    },
    stele (r, { w = 2.6, h = 2.2 } = {}) {
        return drawn((g)=>{
            g.beginPath();
            [
                [
                    -w / 2,
                    0
                ],
                [
                    w / 2,
                    0
                ],
                [
                    w * 0.46,
                    h * 0.5
                ],
                [
                    w * 0.3,
                    h * 0.92
                ],
                [
                    -w * 0.05,
                    h
                ],
                [
                    -w * 0.38,
                    h * 0.82
                ],
                [
                    -w * 0.5,
                    h * 0.4
                ]
            ].forEach(([x, y], i)=>i ? g.lineTo(x, y) : g.moveTo(x, y));
            g.closePath();
            g.fill();
        }, {
            w,
            h,
            name: 'stele'
        });
    },
    pagoda (r, { w = 5.2, h = 15 } = {}) {
        const tiers = [];
        let y = h * 0.06;
        for(let i = 0; i < 5; i++){
            const bw = w * (0.62 - i * 0.07), bh = h * (0.15 - i * 0.008), ew = bw * 1.45, eh = h * 0.035;
            tiers.push({
                y,
                bw,
                bh,
                ew,
                eh
            });
            y += bh + eh;
        }
        const pts = drawn((g)=>{
            g.fillRect(-w * 0.42, 0, w * 0.84, h * 0.06);
            for (const { y, bw, bh, ew, eh } of tiers){
                g.fillRect(-bw / 2, y, bw, bh + 0.02);
                g.beginPath();
                g.moveTo(-ew / 2, y + bh + eh * 0.9);
                g.lineTo(-ew * 0.43, y + bh - eh * 0.2);
                g.lineTo(ew * 0.43, y + bh - eh * 0.2);
                g.lineTo(ew / 2, y + bh + eh * 0.9);
                g.lineTo(bw * 0.3, y + bh + eh);
                g.lineTo(-bw * 0.3, y + bh + eh);
                g.closePath();
                g.fill();
            }
            const top = tiers[4].y + tiers[4].bh + tiers[4].eh;
            g.beginPath();
            g.moveTo(-w * 0.08, top);
            g.lineTo(0, h * 0.99);
            g.lineTo(w * 0.08, top);
            g.closePath();
            g.fill();
        }, {
            w: w * 1.0,
            h,
            name: 'pagoda'
        });
        return {
            pts,
            tiers
        };
    },
    chrysBed (geom) {
        const { w, h, domeH, tips, fl, buds } = geom;
        return drawn((g)=>{
            g.fillRect(-w / 2, 0, w, h * 0.2);
            for (const [cx, k] of [
                [
                    -0.27,
                    0.8
                ],
                [
                    0,
                    0.95
                ],
                [
                    0.27,
                    0.82
                ]
            ])D.ell(g, cx * w, 0, w * 0.27, domeH * k);
            for (const [x, y, L, a] of tips)P2.fillLeaf(g, x, y, L, a, 0.42);
            const [hx, hy, hR] = fl[3];
            D.ell(g, hx, hy, hR * 1.25, hR * 1.25);
            for (const [x, y, R] of buds)D.ell(g, x, y, R * 1.1, R * 1.3);
        }, {
            w: w * 1.4,
            h: h * 1.2,
            name: 'chrysBed'
        });
    },
    moonWall (r, { w = 6.0, h = 4.9 } = {}) {
        const hM = h * 0.76, hE = hM + 0.6, cap = 0.3, x0 = -w / 2, e = 0.95;
        const pts = [
            [
                x0,
                0
            ],
            [
                -x0,
                0
            ],
            [
                -x0,
                hE
            ],
            [
                -x0 + 0.2,
                hE + 0.02
            ],
            [
                -x0 + 0.34,
                hE + cap + 0.12
            ],
            [
                -x0 - e,
                hE + cap
            ],
            [
                -x0 - e,
                hM + cap
            ],
            [
                x0 + e,
                hM + cap
            ],
            [
                x0 + e,
                hE + cap
            ],
            [
                x0 - 0.34,
                hE + cap + 0.12
            ],
            [
                x0 - 0.2,
                hE + 0.02
            ],
            [
                x0,
                hE
            ]
        ];
        const R = hM * 0.175, cy = hM * 0.5, bar = 2 * R * 0.04, Ri = R - bar * 0.6, cx = -w * 0.175;
        const circ = Array.from({
            length: 36
        }, (_, k)=>[
                cx + Math.cos(k / 36 * Math.PI * 2) * Ri,
                cy + Math.sin(k / 36 * Math.PI * 2) * Ri
            ]);
        const holes = [], ice = [
            circ
        ], rr = P2.rng(311);
        const half = (c, th, off)=>{
            const d = [
                Math.cos(th),
                Math.sin(th)
            ], n = [
                -d[1],
                d[0]
            ], L = R * 4, at = (a, b)=>[
                    c[0] + n[0] * a + d[0] * b,
                    c[1] + n[1] * a + d[1] * b
                ];
            return [
                at(off, -L),
                at(off, L),
                at(off + L, L),
                at(off + L, -L)
            ];
        };
        const cen = (p)=>p.reduce((a, [x, y])=>[
                    a[0] + x / p.length,
                    a[1] + y / p.length
                ], [
                0,
                0
            ]);
        for(let k = 0; k < 6; k++){
            ice.sort((a, b)=>polyArea(b) - polyArea(a));
            const big = ice.shift(), c0 = cen(big), sz = Math.sqrt(polyArea(big)), c = [
                c0[0] + (rr() - 0.5) * sz * 0.3,
                c0[1] + (rr() - 0.5) * sz * 0.3
            ], th = rr() * Math.PI;
            for (const t of [
                th,
                th + Math.PI
            ]){
                const cell = clipConvex(big, half(c, t, bar / 2));
                if (cell.length >= 3) ice.push(cell);
            }
        }
        const fanCells = [];
        const ro = R * 2.2, ri = R * 0.55, fx = w * 0.175, fy = cy - (ri * 0.83 + ro) / 2, a0 = Math.PI * 0.31, a1 = Math.PI * 0.69, ribs = 6;
        const arcPt = (rr2, a)=>[
                fx + Math.cos(a) * rr2,
                fy + Math.sin(a) * rr2
            ];
        for(let k = 0; k < ribs; k++){
            const b0 = a0 + (a1 - a0) * k / ribs, b1 = a0 + (a1 - a0) * (k + 1) / ribs, rm = (ri + ro) / 2;
            for (const [r0, r1] of [
                [
                    ri + bar * 0.6,
                    rm - bar / 2
                ],
                [
                    rm + bar / 2,
                    ro - bar * 0.6
                ]
            ]){
                const da0 = bar / 2 / r0, da1 = bar / 2 / r1, cell = [];
                for(let t = 0; t <= 4; t++)cell.push(arcPt(r1, b0 + da1 + (b1 - b0 - 2 * da1) * t / 4));
                for(let t = 4; t >= 0; t--)cell.push(arcPt(r0, b0 + da0 + (b1 - b0 - 2 * da0) * t / 4));
                fanCells.push(cell);
            }
        }
        return {
            pts,
            holes,
            ice,
            fanCells,
            hM,
            hE,
            cap,
            window: [
                cx,
                cy,
                R
            ],
            fan: {
                fx,
                fy,
                ro,
                ri,
                a0,
                a1
            },
            w,
            h,
            e
        };
    }
};
const MAPLE_LOBES = [
    [
        Math.PI / 2,
        1
    ],
    [
        Math.PI / 2 + 0.75,
        0.9
    ],
    [
        Math.PI / 2 - 0.75,
        0.9
    ],
    [
        Math.PI / 2 + 1.5,
        0.78
    ],
    [
        Math.PI / 2 - 1.5,
        0.78
    ],
    [
        Math.PI / 2 + 2.25,
        0.52
    ],
    [
        Math.PI / 2 - 2.25,
        0.52
    ]
];
const FAN_HALF = 0.74;
function ginkgoFan(g, x, y, R, w, inset = 1) {
    const half = Math.min(FAN_HALF, Math.asin(Math.min(0.98, w / 2 / R))), n = 7, R1 = R * inset;
    g.beginPath();
    g.moveTo(x, y + R1 * 0.08);
    for(let i = 0; i <= n; i++){
        const a = Math.PI / 2 + half - 2 * half * i / n;
        const notch = Math.abs(i - n / 2) < 0.6 ? 0.86 : 1;
        const px = x + Math.cos(a) * R1 * notch, py = y + Math.sin(a) * R1 * notch;
        if (i === 0) g.lineTo(px, py);
        else {
            const am = a + half / n, cx = x + Math.cos(am) * R1 * 1.08, cy = y + Math.sin(am) * R1 * 1.08;
            g.quadraticCurveTo(cx, cy, px, py);
        }
    }
    g.closePath();
    g.fill();
}
function trunkLayer(P, bark, { cx, base, splitY, crown, n = 5, spread = 2.0, T }) {
    const { r } = P, tips = [];
    P.layer((g)=>{
        const sx = cx + (r() - 0.5) * T * 0.2;
        fillLimb(g, cx, base, cx, (base + splitY) / 2, sx, splitY, T, T * 0.55);
        for(let i = 0; i < n; i++){
            const t = n === 1 ? 0 : i / (n - 1) - 0.5, a = t * spread + (r() - 0.5) * 0.2;
            const len = 0.7 + r() * 0.15, ex = sx + Math.sin(a) * crown.rx * len, ey = splitY + Math.cos(a) * (crown.top - splitY) * len;
            fillLimb(g, sx, splitY, sx + (ex - sx) * 0.3, splitY + (ey - splitY) * 0.7, ex, ey, T * 0.34, T * 0.1);
            tips.push([
                ex,
                ey,
                Math.atan2(ey - splitY, ex - sx)
            ]);
        }
    }, bark, {
        lip: 0.8
    });
    return tips;
}
export function paintMaple(PAL) {
    const red = PAL.cinnabar, gold = PAL.gamboge, green = PAL.evergreen, bark = shade(PAL.ochre, -0.45);
    return (P)=>{
        const { box, r } = P, cx = (box.x0 + box.x1) / 2, cy0 = box.y0 + box.h * 0.32;
        const crown = {
            cx,
            cy: (cy0 + box.y1) / 2,
            rx: box.w * 0.46,
            ry: (box.y1 - cy0) / 2,
            top: box.y1 - box.h * 0.06
        };
        P.gradient(shade(red, 0.12), shade(red, -0.14), 0.6);
        P.felt(0.25);
        P.layer((g)=>{
            D.ell(g, cx - crown.rx * 0.15, crown.cy - crown.ry * 0.4, crown.rx * 0.7, crown.ry * 0.42);
        }, shade(red, -0.24), {
            rim: 0.5,
            lip: 0.4
        });
        P.layer((g)=>{
            D.ell(g, cx - crown.rx * 0.25, crown.cy + crown.ry * 0.35, crown.rx * 0.5, crown.ry * 0.36);
        }, shade(red, 0.12), {
            rim: 0.6,
            lip: 0.6
        });
        const T = box.w * 0.11;
        const tips = trunkLayer(P, bark, {
            cx,
            base: box.y0 - box.h * 0.02,
            splitY: cy0 + crown.ry * 0.2,
            crown,
            n: 5,
            T
        });
        const L = box.w / 5.5;
        const pts = [
            ...tips.map(([x, y])=>[
                    x,
                    y
                ]),
            ...scatter(r, {
                cx,
                cy: crown.cy,
                rx: crown.rx * 0.92,
                ry: crown.ry * 0.9,
                n: 14,
                minD: L * 0.9,
                avoid: (x, y)=>Math.abs(x - cx) < T * 0.6 && y < cy0 + crown.ry * 0.4
            })
        ].slice(0, 15);
        const tones = [
            shade(red, 0.26),
            gold,
            shade(red, -0.36)
        ];
        P.layer((g)=>pts.forEach(([x, y], i)=>{
                g.fillStyle = tones[i % 10 < 5 ? 0 : i % 10 < 8 ? 1 : 2];
                mapleLeaf(g, x, y, L * (0.9 + r() * 0.2), Math.PI / 2 + (r() - 0.5) * 1.2);
            }), tones[0], {
            lip: 0.8,
            depth: 1
        });
        P.layer((g)=>{
            for(let i = 0; i < 3; i++){
                const [x, y] = pts[(i * 5 + 2) % pts.length];
                mapleLeaf(g, x + L * 0.45, y - L * 0.35, L * 0.6, Math.PI / 2 + (r() - 0.5));
            }
        }, green, {
            lip: 0.7,
            depth: 0.8
        });
        P.draw((g)=>{
            g.strokeStyle = rgba(shade(red, -0.55), 0.55);
            g.lineWidth = L * 0.05;
            g.lineCap = 'round';
            pts.forEach(([x, y])=>{
                g.beginPath();
                g.moveTo(x, y);
                g.lineTo(x, y + L * 0.38);
                g.stroke();
            });
        });
        P.innerShade(shade(red, -0.6), {
            alpha: 0.28,
            blurPx: 10
        });
    };
}
export function paintGinkgo(PAL) {
    const gold = mix(PAL.gamboge, '#f2a51a', 0.35), ochre = PAL.ochre, red = PAL.cinnabar, bark = shade(PAL.ochre, -0.5);
    return (P)=>{
        const { box, r } = P, cx = (box.x0 + box.x1) / 2, w = box.w, fy = box.y0 + box.h * 0.3, R = box.h * 0.7;
        P.gradient(shade(gold, 0.08), shade(gold, -0.16), 0.6);
        P.felt(0.25);
        P.layer((g)=>ginkgoFan(g, cx, fy, R, w * 0.8, 0.74), shade(gold, 0.16), {
            rim: 0.7,
            lip: 0.6
        });
        P.layer((g)=>{
            for(let k = -3; k <= 3; k++){
                const a = Math.PI / 2 + k * 0.2;
                P2.fillLimb(g, cx, fy, cx + Math.cos(a) * R * 0.4, fy + Math.sin(a) * R * 0.4, cx + Math.cos(a) * R * 0.8, fy + Math.sin(a) * R * 0.8, w * 0.04, w * 0.015);
            }
            g.fillRect(cx - w * 0.05, box.y0 - 1, w * 0.1, box.h * 0.36);
        }, bark, {
            lip: 0.7
        });
        const L = w / 5.2, pts = [];
        for(let i = 0; i < 12; i++){
            const a = Math.PI / 2 + (i % 4 - 1.5) * 0.36 + (r() - 0.5) * 0.12, d = R * (0.45 + Math.floor(i / 4) * 0.17);
            pts.push([
                cx + Math.cos(a) * d,
                fy + Math.sin(a) * d,
                a
            ]);
        }
        P.layer((g)=>pts.forEach(([x, y, a], i)=>{
                g.fillStyle = i % 5 === 4 ? red : i % 2 ? ochre : shade(gold, 0.32);
                ginkgoLeaf(g, x, y, L * 0.8, a + (r() - 0.5) * 0.5);
            }), ochre, {
            lip: 0.8,
            depth: 1
        });
        P.draw((g)=>{
            g.strokeStyle = rgba(shade(ochre, -0.5), 0.55);
            g.lineWidth = L * 0.04;
            pts.forEach(([x, y, a])=>{
                for (const da of [
                    -0.3,
                    0,
                    0.3
                ]){
                    g.beginPath();
                    g.moveTo(x, y);
                    g.lineTo(x + Math.cos(a + da) * L * 0.6, y + Math.sin(a + da) * L * 0.6);
                    g.stroke();
                }
            });
        });
        P.innerShade(shade(gold, -0.62), {
            alpha: 0.28,
            blurPx: 10
        });
    };
}
export function paintWillow(PAL) {
    const c = PAL.willow, green = PAL.evergreen, pale = mix(PAL.willow, PAL.gamboge, 0.45), bark = shade(PAL.ochre, -0.55);
    return (P)=>{
        const { box, r } = P, w = box.w / 1.1, x0 = (box.x0 + box.x1) / 2 - 0.1 + 0.1;
        P.gradient(shade(c, 0.1), shade(c, -0.16), 0.6);
        P.felt(0.25);
        P.layer((g)=>{
            g.beginPath();
            g.moveTo(x0 - 0.45, box.y0 - 1);
            g.lineTo(x0 + 0.35, box.y0 - 1);
            g.lineTo(x0 + 0.6, box.y0 + box.h * 0.72);
            g.lineTo(x0 - 0.15, box.y0 + box.h * 0.72);
            g.closePath();
            g.fill();
        }, bark, {
            lip: 0.8
        });
        const top = box.y0 + box.h * 0.86, sw = w * STRAND_W, L = w / 6, leaves = [];
        WILLOW_STRANDS.forEach(([u, len, bend], i)=>{
            const x = x0 + u * w, ll = len * box.h;
            P.layer((g)=>strand(g, x, top, ll, bend, sw), i % 2 ? shade(c, -0.18) : shade(c, 0.06), {
                lip: 0.6,
                shade: 0.8,
                depth: 0.9
            });
            for(let k = 0; k < 2; k++)leaves.push([
                x + bend * ll * (0.05 + k * 0.05),
                top - ll * (0.45 + k * 0.3)
            ]);
        });
        P.layer((g)=>{
            g.beginPath();
            g.ellipse(x0, box.y0 + box.h * 0.86, w * 0.42, box.h * 0.1, 0, 0, Math.PI * 2);
            g.fill();
        }, shade(c, 0.14), {
            lip: 0.7
        });
        for(let k = 0; k < 4; k++)leaves.push([
            x0 + (k - 1.5) * L * 1.1,
            box.y0 + box.h * 0.87
        ]);
        P.layer((g)=>leaves.forEach(([x, y], i)=>{
                g.fillStyle = i % 3 === 2 ? shade(green, -0.1) : shade(pale, 0.15);
                willowLeaf(g, x, y, L * 1.5, -Math.PI / 2 + (r() - 0.5) * 0.3);
            }), pale, {
            lip: 0.6,
            depth: 0.75
        });
        P.innerShade(shade(c, -0.62), {
            alpha: 0.3,
            blurPx: 10
        });
    };
}
export function osmanthus(r, PAL, { w = 5.2, h = 2.6 } = {}) {
    const c = PAL.evergreen, gold = PAL.gamboge;
    const back = P2.shape.mound(r, {
        w,
        h,
        lobes: 6,
        depth: 0.14
    });
    const front = P2.shape.mound(r, {
        w: w * 0.78,
        h: h * 0.66,
        lobes: 5,
        depth: 0.12
    });
    const paint = (base, flowers)=>(P)=>{
            const { box, r: rr } = P, cx = (box.x0 + box.x1) / 2, L = box.w / 7;
            P.gradient(shade(base, 0.12), shade(base, -0.14), 0.4);
            P.felt(0.25);
            const pts = scatter(rr, {
                cx,
                cy: box.y0 + box.h * 0.5,
                rx: box.w * 0.46,
                ry: box.h * 0.42,
                n: 14,
                minD: L * 0.8
            });
            P.layer((g)=>pts.forEach(([x, y], i)=>{
                    g.fillStyle = i % 3 ? shade(base, 0.2) : shade(base, -0.22);
                    P2.fillLeaf(g, x, y, L * 0.9, Math.PI / 2 + (rr() - 0.5) * 1.8, 0.4);
                }), shade(base, 0.2), {
                lip: 0.6,
                depth: 0.75
            });
            if (flowers) P.layer((g)=>{
                for(let k = 0; k < flowers; k++){
                    const [x, y] = pts[k * 5 % pts.length];
                    P2.motif.berries(g, x + L * 0.3, y - L * 0.2, L * 0.2, gold, rr);
                }
            }, gold, {
                lip: 0.7,
                depth: 0.6
            });
            P.innerShade(shade(base, -0.6), {
                alpha: 0.3,
                blurPx: 8
            });
        };
    return [
        {
            pts: back,
            paint: paint(shade(c, -0.06), 5),
            d: 0
        },
        {
            pts: front,
            paint: paint(shade(c, 0.1), 4),
            d: 0.6
        }
    ];
}
export function houseSkin(PAL, { door = true } = {}) {
    const wall = shade(mix(PAL.whiteWall, PAL.cream, 0.35), 0.0), tile = '#4f535a', pillar = '#5a3a2a', doorWood = '#4a3426', ink = PAL.ink, plinth = shade(mix(PAL.tile, PAL.stone, 0.35), -0.08);
    const wallBase = (P)=>{
        const { box } = P;
        P.gradient(shade(wall, 0.04), shade(wall, -0.07), 0.5);
        P.felt(0.25);
        P.layer((g)=>g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.15 + 1), '#6f6a62', {
            lip: 0.6
        });
        P.draw((g)=>{
            const y0 = box.y0 + box.h * 0.15, y1 = box.y0 + box.h * 0.4, gr = g.createLinearGradient(0, y0, 0, y1);
            gr.addColorStop(0, 'rgba(205,189,156,0.4)');
            gr.addColorStop(1, 'rgba(205,189,156,0)');
            g.fillStyle = gr;
            g.beginPath();
            g.moveTo(box.x0 - 1, y0);
            for(let i = 0; i <= 12; i++){
                const x = box.x0 + box.w * i / 12;
                g.lineTo(x, y1 - box.h * (0.05 + 0.06 * Math.abs(Math.sin(i * 1.7))));
            }
            g.lineTo(box.x1 + 1, y0);
            g.closePath();
            g.fill();
        });
        P.layer((g)=>g.fillRect(box.x0 - 1, box.y1 - box.h * 0.07, box.w + 2, box.h * 0.07 + 1), shade(tile, 0.1), {
            lip: 0.5
        });
        P.layer((g)=>g.fillRect(box.x0 - 1, box.y1 - box.h * 0.14, box.w + 2, box.h * 0.07), '#a8503a', {
            lip: 0.5
        });
        P.draw((g)=>{
            g.fillStyle = '#c9bca0';
            g.fillRect(box.x0 - 1, box.y1 - box.h * 0.2, box.w + 2, box.h * 0.06);
            g.fillStyle = '#d4c6a8';
            for (const [u, L] of [
                [
                    0.23,
                    0.18
                ],
                [
                    0.57,
                    0.24
                ],
                [
                    0.81,
                    0.15
                ]
            ])g.fillRect(box.x0 + box.w * u, box.y1 - box.h * (0.2 + L), box.w * 0.012, box.h * L);
        });
    };
    const lattice = (P, x, y, w, h)=>{
        P.layer((g)=>g.fillRect(x - w * 0.1, y - h * 0.1, w * 1.2, h * 1.2), pillar, {
            lip: 0.7
        });
        P.layer((g)=>g.fillRect(x, y, w, h), PAL.page, {
            lip: 0.3,
            shade: 0.6
        });
        P.draw((g)=>{
            g.strokeStyle = ink;
            g.lineWidth = Math.min(w, h) * 0.07;
            g.lineJoin = 'miter';
            const R = (u0, v0, u1, v1)=>g.strokeRect(x + u0 * w, y + v0 * h, (u1 - u0) * w, (v1 - v0) * h), L = (u0, v0, u1, v1)=>{
                g.beginPath();
                g.moveTo(x + u0 * w, y + v0 * h);
                g.lineTo(x + u1 * w, y + v1 * h);
                g.stroke();
            };
            R(0.18, 0.16, 0.82, 0.84);
            R(0.36, 0.38, 0.64, 0.62);
            L(0.3, 0, 0.3, 0.16);
            L(0.7, 0.84, 0.7, 1);
            L(0, 0.62, 0.18, 0.62);
            L(0.82, 0.38, 1, 0.38);
            L(0.5, 0.16, 0.5, 0.38);
            L(0.5, 0.62, 0.5, 0.84);
            L(0.18, 0.5, 0.36, 0.5);
            L(0.64, 0.5, 0.82, 0.5);
        });
        P.glow((g)=>g.fillRect(x, y, w, h));
    };
    return {
        front: (P)=>{
            const { box } = P, W = box.w, Hh = box.h;
            wallBase(P);
            P.layer((g)=>g.fillRect(box.x0 - 1, box.y0 + Hh * 0.15 - Hh * 0.015, W + 2, Hh * 0.018), '#a39c90', {
                lip: 0.3,
                shadow: 0.3
            });
            P.draw((g)=>{
                g.fillStyle = '#56524b';
                for(let xx = box.x0 + W * 0.07; xx < box.x1; xx += W * 0.085)g.fillRect(xx, box.y0, W * 0.006, Hh * 0.135);
                g.fillRect(box.x0, box.y0 + Hh * 0.07, W, Hh * 0.006);
            });
            if (door) {
                const dw = W * 0.2, dh = Hh * 0.56, dx = box.x0 + W * 0.44 - dw / 2, dy = box.y0 + Hh * 0.13;
                P.layer((g)=>g.fillRect(dx - dw * 0.1, dy, dw * 1.2, dh + dw * 0.1), '#7c3526', {
                    lip: 0.6
                });
                P.layer((g)=>g.fillRect(dx, dy, dw, dh), '#5a3a26', {
                    lip: 0.4,
                    shade: 0.5
                });
                P.layer((g)=>{
                    for (const s2 of [
                        0,
                        1
                    ]){
                        g.fillRect(dx + dw * (0.08 + s2 * 0.5), dy + dh * 0.55, dw * 0.34, dh * 0.3);
                        g.fillRect(dx + dw * (0.08 + s2 * 0.5), dy + dh * 0.12, dw * 0.34, dh * 0.3);
                    }
                }, '#6e4a30', {
                    lip: 0.5,
                    shadow: 0.4
                });
                P.draw((g)=>{
                    g.fillStyle = '#2a1a10';
                    g.fillRect(dx + dw * 0.485, dy, dw * 0.03, dh);
                    g.fillStyle = PAL.gamboge;
                    for (const s2 of [
                        -1,
                        1
                    ]){
                        g.beginPath();
                        g.arc(dx + dw / 2 + s2 * dw * 0.1, dy + dh * 0.5, dw * 0.04, 0, Math.PI * 2);
                        g.fill();
                    }
                });
                const cw = dw * 0.2, ch = dh * 0.8;
                for (const cx of [
                    dx - dw * 0.1 - cw * 1.35,
                    dx + dw * 1.1 + cw * 0.35
                ]){
                    P.layer((g)=>g.fillRect(cx, dy + dh * 0.12, cw, ch), '#b5432f', {
                        lip: 0.6
                    });
                    P.draw((g)=>{
                        g.fillStyle = '#2a1a10';
                        for(let k = 0; k < 4; k++)g.fillRect(cx + cw * 0.275, dy + dh * 0.12 + ch * (0.1 + k * 0.22), cw * 0.45, cw * 0.45);
                    });
                }
                P.layer((g)=>g.fillRect(dx - dw * 0.05, dy + dh + dw * 0.02, dw * 1.1, dw * 0.22), '#b5432f', {
                    lip: 0.6
                });
                P.draw((g)=>{
                    g.fillStyle = '#2a1a10';
                    for(let k = 0; k < 4; k++)g.fillRect(dx + dw * (0.12 + k * 0.22), dy + dh + dw * 0.08, dw * 0.1, dw * 0.1);
                });
                {
                    const lx = box.x0 + W * 0.18, ly = box.y0 + Hh * 0.7, lr = dw * 0.175;
                    P.draw((g)=>{
                        g.fillStyle = '#2a1a10';
                        g.fillRect(lx - lr * 0.06, ly + lr * 1.1, lr * 0.12, box.y1 - ly - lr * 1.1);
                    });
                    P.layer((g)=>D.ell(g, lx, ly, lr, lr * 1.15), '#b5432f', {
                        lip: 0.6,
                        shadow: 0.5
                    });
                    P.layer((g)=>{
                        g.fillRect(lx - lr * 0.5, ly + lr * 1.05, lr, lr * 0.22);
                        g.fillRect(lx - lr * 0.5, ly - lr * 1.27, lr, lr * 0.22);
                        g.fillRect(lx - lr * 0.07, ly - lr * 1.75, lr * 0.14, lr * 0.5);
                    }, PAL.gamboge, {
                        lip: 0.4,
                        shadow: 0.3
                    });
                    P.draw((g)=>{
                        g.strokeStyle = '#8a3020';
                        g.lineWidth = lr * 0.08;
                        for (const k of [
                            -0.5,
                            0,
                            0.5
                        ]){
                            g.beginPath();
                            g.ellipse(lx, ly, lr * Math.abs(k) + 0.001, lr * 1.12, 0, 0, Math.PI * 2);
                            g.stroke();
                        }
                    });
                }
            }
            for (const c of [
                0.66,
                0.85
            ])lattice(P, box.x0 + W * c - W * 0.07, box.y0 + Hh * 0.42, W * 0.14, Hh * 0.26);
            P.layer((g)=>{
                for (const x of [
                    box.x0 - 1,
                    box.x1 - W * 0.05
                ])g.fillRect(x, box.y0 + Hh * 0.16, W * 0.05 + 1, Hh * 0.77);
            }, pillar, {
                lip: 0.7
            });
            P.draw((g)=>{
                const y1 = box.y1 - Hh * 0.07, gr = g.createLinearGradient(0, y1, 0, y1 - 0.35);
                gr.addColorStop(0, rgba('#8a7058', 0.4));
                gr.addColorStop(0.7, rgba('#8a7058', 0.4));
                gr.addColorStop(1, rgba('#8a7058', 0));
                g.fillStyle = gr;
                g.fillRect(box.x0, y1 - 0.35, W, 0.35);
            });
        },
        gable: (P)=>{
            const { box } = P;
            wallBase(P);
            P.layer((g)=>g.fillRect(box.x0 - 1, box.y0 + box.h * 0.16, box.w + 2, box.h), rgba('#fff8ea', 0.22), {
                lip: 0,
                shadow: 0
            });
            lattice(P, box.x0 + box.w * 0.38, box.y0 + box.h * 0.46, box.w * 0.24, box.h * 0.14);
            {
                const cx = box.x0 + box.w * 0.5, cy = box.y0 + box.h * 0.8, rr = box.w * 0.07;
                P.layer((g)=>D.ell(g, cx, cy, rr * 1.25, rr * 1.25), '#9a9890', {
                    lip: 0.5
                });
                P.layer((g)=>D.ell(g, cx, cy, rr, rr), '#3d3630', {
                    lip: 0,
                    shadow: 0
                });
                P.layer((g)=>{
                    g.fillRect(cx - rr, cy - rr * 0.09, rr * 2, rr * 0.18);
                    g.fillRect(cx - rr * 0.09, cy - rr, rr * 0.18, rr * 2);
                    g.beginPath();
                    g.arc(cx, cy, rr * 0.45, 0, Math.PI * 2);
                    g.arc(cx, cy, rr * 0.3, 0, Math.PI * 2, true);
                    g.fill();
                }, '#4b4f53', {
                    lip: 0.5,
                    shadow: 0.4
                });
            }
        },
        roof: (P)=>{
            const { box } = P, n = 14, tw = box.w / n, tileLen = tw * 1.15, rows = Math.max(3, Math.round(box.h / tileLen)), rh = box.h * 0.9 / rows;
            P.fill('#4b4f53');
            P.felt(0.15);
            P.draw((g)=>{
                g.fillStyle = '#3d4045';
                for(let i = 0; i <= n; i++)g.fillRect(box.x0 + i * tw - tw * 0.07, box.y0, tw * 0.14, box.h);
                for(let k = 1; k <= rows; k++)g.fillRect(box.x0, box.y0 + box.h * 0.1 + rh * k - rh * 0.2, box.w, rh * 0.2);
            });
            P.layer((g)=>{
                for(let k = 1; k <= rows; k++){
                    const yy = box.y0 + box.h * 0.1 + rh * k;
                    for(let i = 0; i < n; i++){
                        g.beginPath();
                        g.arc(box.x0 + (i + 0.5) * tw, yy - rh * 0.2, tw * 0.36, Math.PI, 0, true);
                        g.fill();
                    }
                }
            }, '#7a7f84', {
                lip: 0.5,
                shadow: 0.4
            });
            P.layer((g)=>g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.1 + 1), '#3a3f45', {
                lip: 0.4
            });
            P.layer((g)=>{
                for(let i = 0; i < n; i++)D.ell(g, box.x0 + (i + 0.5) * tw, box.y0 + box.h * 0.06, tw * 0.3, tw * 0.3);
            }, '#585c61', {
                lip: 0.6,
                shadow: 0.5
            });
            P.draw((g)=>{
                g.strokeStyle = '#f2e9d4';
                g.lineWidth = tw * 0.06;
                for(let i = 0; i < n; i++){
                    g.beginPath();
                    g.arc(box.x0 + (i + 0.5) * tw, box.y0 + box.h * 0.06, tw * 0.22, 0, Math.PI * 2);
                    g.stroke();
                }
            });
            P.layer((g)=>g.fillRect(box.x0 - 1, box.y1 - box.h * 0.035, box.w + 2, box.h * 0.035 + 1), '#f2e9d4', {
                lip: 0.3,
                shadow: 0.4
            });
        }
    };
}
export function paintTaihu(PAL, holes = [], tone = 0) {
    const c = shade('#9aa0a4', tone), lit = '#c3c8cb', dark = '#7d848a', moss = PAL.evergreen;
    const ctr = (hole)=>hole.reduce(([a, b], [x, y])=>[
                a + x / hole.length,
                b + y / hole.length
            ], [
            0,
            0
        ]);
    return (P)=>{
        const { box, r } = P, W = box.w, H = box.h, X = (u)=>box.x0 + W * u, Y = (v)=>box.y0 + H * v;
        P.fill(c);
        P.felt(0.2);
        P.layer((g)=>{
            g.beginPath();
            g.moveTo(X(-0.1), Y(0.55));
            g.lineTo(X(0.42), Y(0.68));
            g.lineTo(X(0.58), Y(1.1));
            g.lineTo(X(-0.1), Y(1.1));
            g.closePath();
            g.fill();
            g.beginPath();
            g.moveTo(X(-0.1), Y(0.22));
            g.lineTo(X(0.3), Y(0.3));
            g.lineTo(X(0.22), Y(0.46));
            g.lineTo(X(-0.1), Y(0.44));
            g.closePath();
            g.fill();
        }, lit, {
            lip: 0.6
        });
        P.layer((g)=>{
            g.beginPath();
            g.moveTo(X(1.1), Y(0.62));
            g.lineTo(X(0.66), Y(0.5));
            g.lineTo(X(0.72), Y(0.2));
            g.lineTo(X(0.55), Y(-0.1));
            g.lineTo(X(1.1), Y(-0.1));
            g.closePath();
            g.fill();
        }, dark, {
            lip: 0.4
        });
        P.layer((g)=>{
            for (const hole of holes){
                const [cx, cy] = ctr(hole);
                g.beginPath();
                hole.forEach(([x, y], i)=>{
                    const X2 = cx + (x - cx) * 1.25, Y2 = cy + (y - cy) * 1.3;
                    i ? g.lineTo(X2, Y2) : g.moveTo(X2, Y2);
                });
                g.closePath();
                g.fill();
            }
        }, '#4a4f55', {
            lip: 0,
            shadow: 0.5
        });
        P.draw((g)=>{
            g.strokeStyle = dark;
            g.lineCap = 'round';
            g.lineWidth = W * 0.035;
            for(let k = 0; k < 4; k++){
                const x = X(0.15 + r() * 0.35), y = Y(0.15 + k * 0.2), a = (30 + r() * 20) * Math.PI / 180, L = W * (0.25 + r() * 0.12);
                g.beginPath();
                g.moveTo(x, y);
                g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L);
                g.stroke();
            }
        });
        P.draw((g)=>{
            g.strokeStyle = '#d9dde0';
            g.lineCap = 'round';
            g.lineWidth = W * 0.025;
            for (const hole of holes){
                const [cx, cy] = ctr(hole), rx = Math.max(...hole.map(([x])=>Math.abs(x - cx))), ry = Math.max(...hole.map(([, y])=>Math.abs(y - cy)));
                g.beginPath();
                g.ellipse(cx, cy, rx * 1.28, ry * 1.32, 0, Math.PI * 0.25, Math.PI * 0.75);
                g.stroke();
            }
        });
        P.layer((g)=>{
            for(let k = 0; k < 6; k++)P2.fillLeaf(g, X(0.1 + k * 0.16), box.y0 - H * 0.02, H * (0.12 + r() * 0.05), Math.PI / 2 + (k - 2.5) * 0.28, 0.32);
        }, moss, {
            lip: 0.7
        });
        P.innerShade(shade(c, -0.6), {
            alpha: 0.18,
            blurPx: 8
        });
    };
}
function clipConvex(poly, clip) {
    let out = poly;
    for(let i = 0; i < clip.length && out.length; i++){
        const a = clip[i], b = clip[(i + 1) % clip.length], inside = (p)=>(b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= 0, inp = out;
        out = [];
        for(let k = 0; k < inp.length; k++){
            const p = inp[k], q = inp[(k + 1) % inp.length], ip = inside(p), iq = inside(q);
            if (ip) out.push(p);
            if (ip !== iq) {
                const x1 = p[0], y1 = p[1], x2 = q[0], y2 = q[1], x3 = a[0], y3 = a[1], x4 = b[0], y4 = b[1], den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4), t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den;
                out.push([
                    x1 + t * (x2 - x1),
                    y1 + t * (y2 - y1)
                ]);
            }
        }
    }
    return out;
}
function polyArea(p) {
    let A = 0;
    for(let i = 0; i < p.length; i++){
        const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length];
        A += x1 * y2 - x2 * y1;
    }
    return Math.abs(A) / 2;
}
export function paintMoonWall(PAL, wall) {
    const { w, hM, hE, cap, e, window: [cx, cy, R] } = wall, x0 = -w / 2;
    return (P)=>{
        const { r } = P;
        P.fill('#ece2cb');
        P.felt(0.2);
        P.draw((g)=>{
            const y1 = hM * 0.37, gr = g.createLinearGradient(0, hM * 0.12, 0, y1);
            gr.addColorStop(0, 'rgba(217,203,176,0.85)');
            gr.addColorStop(1, 'rgba(217,203,176,0)');
            g.fillStyle = gr;
            g.beginPath();
            g.moveTo(x0 - 1, 0);
            for(let i = 0; i <= 14; i++)g.lineTo(x0 + w * i / 14, y1 - hM * (0.04 + 0.07 * r()));
            g.lineTo(-x0 + 1, 0);
            g.closePath();
            g.fill();
        });
        P.layer((g)=>g.fillRect(x0 - 1, -0.1, w + 2, hM * 0.12 + 0.1), '#8f8a7e', {
            lip: 0.5
        });
        const F = wall.fan, fanPath = (g, k)=>{
            g.beginPath();
            g.arc(F.fx, F.fy, F.ro + k, F.a0 - k * 0.12, F.a1 + k * 0.12);
            g.arc(F.fx, F.fy, Math.max(0.05, F.ri - k), F.a1 + k * 0.12, F.a0 - k * 0.12, true);
            g.closePath();
        };
        const cells = (g, list)=>{
            for (const c of list){
                g.moveTo(c[0][0], c[0][1]);
                for (const [x, y] of c.slice(1))g.lineTo(x, y);
                g.closePath();
            }
        };
        P.layer((g)=>{
            D.ell(g, cx, cy, R, R);
            fanPath(g, 0);
            g.fill();
        }, '#3d3630', {
            lip: 0,
            shadow: 0
        });
        P.layer((g)=>{
            g.beginPath();
            g.arc(cx, cy, R, 0, Math.PI * 2);
            g.closePath();
            cells(g, wall.ice);
            g.fill('evenodd');
        }, '#4b4f53', {
            lip: 0.6,
            shadow: 0.6
        });
        P.layer((g)=>{
            fanPath(g, 0);
            cells(g, wall.fanCells);
            g.fill('evenodd');
        }, '#4b4f53', {
            lip: 0.6,
            shadow: 0.6
        });
        P.layer((g)=>{
            g.lineWidth = R * 0.2;
            g.strokeStyle = g.fillStyle;
            g.beginPath();
            g.arc(cx, cy, R * 1.1, 0, Math.PI * 2);
            g.stroke();
            fanPath(g, R * 0.1);
            g.lineWidth = R * 0.2;
            g.stroke();
        }, '#9a9890', {
            lip: 0.6
        });
        P.layer((g)=>{
            g.fillRect(x0 - 1, hE - 0.05, e + 1.4, 3);
            g.fillRect(-x0 - e - 0.4, hE - 0.05, e + 1.4, 3);
            g.fillRect(x0 + e - 0.2, hM - 0.05, w - 2 * e + 0.4, 3);
        }, '#4b4f53', {
            lip: 0.6
        });
        P.layer((g)=>{
            const tile = (a, b, y)=>{
                for(let x = a + 0.12; x < b - 0.05; x += 0.3)D.ell(g, x, y + 0.05, 0.11, 0.11);
            };
            tile(x0, x0 + e, hE);
            tile(-x0 - e, -x0, hE);
            tile(x0 + e, -x0 - e, hM);
        }, '#6a6e72', {
            lip: 0.5
        });
        P.layer((g)=>{
            g.fillRect(x0 - 1, hE + cap - 0.09, e + 1.4, 0.09);
            g.fillRect(-x0 - e - 0.4, hE + cap - 0.09, e + 1.4, 0.09);
            g.fillRect(x0 + e, hM + cap - 0.09, w - 2 * e, 0.09);
        }, '#7a7e82', {
            lip: 0.4
        });
        P.innerShade('#5a5650', {
            alpha: 0.12,
            blurPx: 8
        });
    };
}
export function eaveOutline(w, { depth = 0.62, lift = 0.5 } = {}) {
    const e = w / 2 + 0.3, pts = [];
    for(let i = 0; i <= 16; i++){
        const t = i / 16, x = -e + 2 * e * t, k = Math.abs(2 * t - 1);
        pts.push([
            x,
            lift * Math.pow(k, 4)
        ]);
    }
    pts.push([
        e - 0.05,
        depth + lift * 0.9
    ], [
        -e + 0.05,
        depth + lift * 0.9
    ]);
    return pts.reverse();
}
export function paintEaveTiles({ w, depth = 0.62, lift = 0.5 }) {
    const e = w / 2 + 0.3, yb = (x)=>lift * Math.pow(Math.min(1, Math.abs(x) / e), 4);
    return (P)=>{
        const { box } = P, n = Math.max(10, Math.round(2 * e / 0.46)), tw = 2 * e / n, xs = Array.from({
            length: n
        }, (_, i)=>-e + (i + 0.5) * tw);
        P.fill('#4b4f53');
        P.felt(0.15);
        P.draw((g)=>{
            g.fillStyle = '#3d4045';
            for(let i = 0; i <= n; i++)g.fillRect(-e + i * tw - tw * 0.07, box.y0 - 1, tw * 0.14, box.h + 2);
            for (const x of xs)g.fillRect(x - tw / 2, yb(x) + depth * 0.62, tw, depth * 0.12);
        });
        P.layer((g)=>{
            for (const x of xs){
                g.beginPath();
                g.arc(x, yb(x) + depth * 0.74, tw * 0.36, Math.PI, 0, true);
                g.fill();
            }
        }, '#7a7f84', {
            lip: 0.5,
            shadow: 0.4
        });
        P.layer((g)=>{
            g.beginPath();
            g.moveTo(-e - 1, -1);
            for(let i = 0; i <= 32; i++){
                const x = -e + 2 * e * i / 32;
                g.lineTo(x, yb(x) + depth * 0.2);
            }
            g.lineTo(e + 1, -1);
            g.closePath();
            g.fill();
        }, shade('#4b4f53', -0.15), {
            lip: 0.3
        });
        P.layer((g)=>{
            for (const x of xs)D.ell(g, x, yb(x) + depth * 0.2, tw * 0.3, tw * 0.3);
        }, '#585c61', {
            lip: 0.6,
            shadow: 0.5
        });
        P.draw((g)=>{
            g.strokeStyle = '#f2e9d4';
            g.lineWidth = tw * 0.06;
            for (const x of xs){
                g.beginPath();
                g.arc(x, yb(x) + depth * 0.2, tw * 0.22, 0, Math.PI * 2);
                g.stroke();
            }
        });
    };
}
export function paintEave(PAL) {
    const tile = PAL.tile;
    return (P)=>{
        const { box, r } = P, n = Math.max(8, Math.round(box.w / 0.5)), tw = box.w / n;
        P.fill(shade(tile, -0.08));
        P.felt(0.25);
        P.layer((g)=>{
            for(let i = 0; i < n; i++){
                g.fillStyle = i % 2 ? shade(tile, 0.12) : shade(tile, -0.02);
                g.fillRect(box.x0 + i * tw + tw * 0.14, box.y0 + box.h * 0.25, tw * 0.72, box.h);
                g.beginPath();
                g.arc(box.x0 + (i + 0.5) * tw, box.y0 + box.h * 0.28, tw * 0.36, 0, Math.PI * 2);
                g.fill();
            }
        }, tile, {
            lip: 0.7,
            shade: 0.6,
            depth: 0.8
        });
    };
}
const hhSteps = (d, wallH, roofH)=>{
    const e = d / 2 + 0.35, ridge = wallH + roofH;
    return [
        [
            e,
            e - 0.7,
            ridge - 0.4
        ],
        [
            e - 0.7,
            e - 1.4,
            ridge
        ],
        [
            e - 1.4,
            0,
            ridge + 0.4
        ]
    ];
};
const HH_CAP = 0.26, HH_OUT = 0.15;
export function horseHeadWall(d, wallH, roofH) {
    const steps = hhSteps(d, wallH, roofH), right = [
        [
            steps[0][0],
            0
        ]
    ];
    for (const [xo, xi, y] of steps)right.push([
        xo,
        y
    ], [
        xo + HH_OUT,
        y
    ], [
        xo + HH_OUT,
        y + HH_CAP
    ], [
        xi,
        y + HH_CAP
    ]);
    right.pop();
    const top = steps[2][2] + HH_CAP;
    return [
        ...right,
        [
            0,
            top
        ],
        ...right.slice().reverse().map(([x, y])=>[
                -x,
                y
            ])
    ].filter((p, i, a)=>i === 0 || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1]);
}
export function paintHorseHeadWall(PAL, wallH, roofH, d = 4.6) {
    const wall = PAL.whiteWall, plinth = mix(PAL.tile, PAL.stone, 0.35), steps = hhSteps(d, wallH, roofH);
    return (P)=>{
        const { box } = P;
        const warm = mix(wall, '#f6dcb4', 0.4);
        P.gradient(shade(warm, 0.12), shade(warm, 0.0), 0.5);
        P.felt(0.25);
        P.layer((g)=>g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, wallH * 0.13 + 1), plinth, {
            lip: 0.6
        });
        P.layer((g)=>{
            for (const [xo, xi, y] of steps)for (const sd of [
                -1,
                1
            ]){
                const a = sd * xi, b = sd * (xo + HH_OUT + 0.05);
                g.fillRect(Math.min(a, b) - (xi ? 0 : 0.02), y - 0.04, Math.abs(b - a) + 0.02, HH_CAP + 0.12);
            }
        }, '#3a3f45', {
            lip: 0.4
        });
        P.layer((g)=>{
            for (const [xo, xi, y] of steps)for (const sd of [
                -1,
                1
            ])for(let x = xi + 0.12; x < xo + HH_OUT - 0.02; x += 0.26)D.ell(g, sd * x, y + 0.05, 0.1, 0.1);
        }, '#6a6e72', {
            lip: 0.5
        });
        P.layer((g)=>{
            for (const [xo, xi, y] of steps)for (const sd of [
                -1,
                1
            ]){
                const a = sd * xi, b = sd * (xo + HH_OUT);
                g.fillRect(Math.min(a, b), y + HH_CAP - 0.08, Math.abs(b - a), 0.08);
            }
        }, '#7a7e82', {
            lip: 0.4
        });
        P.glow((g)=>{
            g.fillStyle = '#8c8c8c';
            g.fillRect(box.x0, wallH * 0.13, box.w, wallH * 0.87 + roofH * 0.2);
        });
        const cy = wallH * 0.62, rad = Math.min(box.w * 0.12, wallH * 0.14);
        P.layer((g)=>{
            g.beginPath();
            g.arc(0, cy, rad * 1.25, 0, Math.PI * 2);
            g.fill();
        }, PAL.stone, {
            lip: 0.7
        });
        P.layer((g)=>{
            g.beginPath();
            g.arc(0, cy, rad, 0, Math.PI * 2);
            g.fill();
        }, PAL.page, {
            lip: 0.3,
            shade: 0.7
        });
        P.draw((g)=>{
            g.strokeStyle = PAL.ink;
            g.lineWidth = rad * 0.14;
            g.beginPath();
            g.arc(0, cy, rad * 0.55, 0, Math.PI * 2);
            g.stroke();
            for(let k = 0; k < 4; k++){
                const a = k * Math.PI / 4;
                g.beginPath();
                g.moveTo(Math.cos(a) * rad, cy + Math.sin(a) * rad);
                g.lineTo(-Math.cos(a) * rad, cy - Math.sin(a) * rad);
                g.stroke();
            }
        });
        P.glow((g)=>{
            g.beginPath();
            g.arc(0, cy, rad, 0, Math.PI * 2);
            g.fill();
        });
    };
}
export function chrysGeom(r, w = 4.0, h = 3.4) {
    const tips = [], k = 8, domeH = h * 0.74;
    for(let i = 0; i < k; i++){
        const u = (i + 0.5) / k, x = (u - 0.5) * w * 0.86, y = domeH * Math.sqrt(Math.max(0.05, 1 - ((u - 0.5) * 1.72) ** 2));
        tips.push([
            x * 0.94,
            y * 0.9 - h * 0.06,
            h * (0.36 + r() * 0.08),
            Math.PI / 2 + Math.max(-1, Math.min(1, Math.atan2(y / domeH ** 2, x / (w * 0.43) ** 2) - Math.PI / 2)) + (r() - 0.5) * 0.25
        ]);
    }
    const fl = [], n = 7, R0 = w / 12;
    for(let i = 0; i < n; i++){
        const u = (i + 0.5) / n, top = domeH * Math.sqrt(Math.max(0.1, 1 - ((u - 0.5) * 1.8) ** 2));
        fl.push([
            (u - 0.5) * w * 0.78 + (r() - 0.5) * w * 0.04,
            top * (0.36 + i * 3 % 4 * 0.14) + (r() - 0.5) * h * 0.24 * 0.5,
            R0 * (0.8 + r() * 0.4),
            i % 3 === 1
        ]);
    }
    const hero = fl[3];
    hero[3] = false;
    hero[2] = R0 * 1.15;
    hero[1] = domeH + h * 0.05 - hero[2] * 1.3 + hero[2] * 2 * 0.2;
    const buds = [
        -0.62,
        0.55,
        0.85
    ].slice(0, 2 + Math.floor(r() * 2)).map((t)=>{
        const a = Math.PI / 2 - t * 1.2;
        return [
            Math.cos(a) * w * 0.47,
            Math.sin(a) * domeH * 1.02,
            R0 * 0.4
        ];
    });
    return {
        w,
        h,
        domeH,
        tips,
        fl,
        buds
    };
}
export function paintChrysBed(PAL, geom, { flower = '#e2b33c', inner = '#efcd62', heart = '#9a6a24' } = {}) {
    const L1 = '#33452a', L2 = '#4f6a38', L3 = '#5d6b3a', VEIN = '#8a8a50', mid = mix(flower, inner, 0.5), { w, h, domeH, tips, fl, buds } = geom;
    return (P)=>{
        const { r } = P;
        P.fill(L1);
        P.felt(0.12);
        P.layer((g)=>{
            D.ell(g, 0, 0, w * 0.44, domeH * 0.8);
            for (const [x, y, L, a] of tips)P2.fillLeaf(g, x, y, L * 0.94, a, 0.4);
        }, L2, {
            lip: 0.6,
            depth: 0.8
        });
        const petals = (hs, odd, col)=>P.layer((g)=>{
                g.lineCap = 'round';
                g.strokeStyle = g.fillStyle;
                hs.forEach(([x, y, R])=>{
                    g.lineWidth = R * 0.2;
                    for(let k = odd; k < 20; k += 2){
                        const a = k / 20 * Math.PI * 2 + (r() - 0.5) * 0.2, l = R * (1.05 + (r() - 0.5) * 0.4);
                        g.beginPath();
                        g.moveTo(x + Math.cos(a) * R * 0.3, y + Math.sin(a) * R * 0.3);
                        g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
                        g.stroke();
                    }
                });
            }, col, {
                lip: 0.5,
                depth: 0.8
            });
        const flowers = (hs)=>{
            petals(hs, 0, shade(flower, -0.12));
            petals(hs, 1, flower);
            P.layer((g)=>hs.forEach(([x, y, R])=>{
                    for(let k = 0; k < 10; k++){
                        const a = k / 10 * Math.PI * 2;
                        D.ell(g, x + Math.cos(a) * R * 0.42, y + Math.sin(a) * R * 0.42, R * 0.22, R * 0.22);
                    }
                }), mid, {
                lip: 0.5
            });
            P.layer((g)=>hs.forEach(([x, y, R])=>{
                    for(let k = 0; k < 7; k++){
                        const a = (k + 0.5) / 7 * Math.PI * 2;
                        D.ell(g, x + Math.cos(a) * R * 0.22, y + Math.sin(a) * R * 0.22, R * 0.16, R * 0.16);
                    }
                }), inner, {
                lip: 0.5
            });
            P.layer((g)=>hs.forEach(([x, y, R])=>D.ell(g, x, y, R * 0.13, R * 0.13)), heart, {
                lip: 0.3
            });
        };
        P.layer((g)=>buds.forEach(([x, y, R])=>D.ell(g, x, y, R, R * 1.2)), flower, {
            lip: 0.6
        });
        P.layer((g)=>buds.forEach(([x, y, R])=>P2.fillLeaf(g, x, y - R * 1.3, R * 1.4, Math.PI / 2, 0.6)), L2, {
            lip: 0.4
        });
        flowers(fl.filter((f)=>f[3]));
        P.layer((g)=>{
            D.ell(g, 0, 0, w * 0.46, domeH * 0.42);
        }, shade(L2, 0.05), {
            lip: 0.6,
            depth: 0.8
        });
        flowers(fl.filter((f)=>!f[3]));
        const vis = fl.filter((f)=>!f[3]), leaves = [];
        for(let i = 0; i < 6; i++)leaves.push([
            (i / 5 - 0.5) * w * 0.8 + (r() - 0.5) * w * 0.05,
            h * (0.03 + i % 2 * 0.08),
            w / 6 * (0.75 + r() * 0.5),
            Math.PI / 2 + (i / 5 - 0.5) * 0.9 + (r() - 0.5) * 0.7
        ]);
        for (const j of [
            0,
            1
        ]){
            const [x, y, R] = vis[(j * 3 + 1) % vis.length];
            leaves.push([
                x + (j ? R : -R) * 0.4,
                y - R * 1.5,
                w / 6 * 0.8,
                Math.PI / 2 + (j ? -0.35 : 0.35)
            ]);
        }
        P.layer((g)=>leaves.forEach(([x, y, L, a])=>P2.fillLeaf(g, x, y, L, a, 0.42)), L3, {
            lip: 0.6,
            shadow: 0.45
        });
        P.draw((g)=>{
            g.strokeStyle = VEIN;
            g.lineCap = 'round';
            g.lineWidth = w * 0.018;
            leaves.forEach(([x, y, L, a])=>{
                g.beginPath();
                g.moveTo(x, y);
                g.lineTo(x + Math.cos(a) * L * 0.8, y + Math.sin(a) * L * 0.8);
                g.stroke();
            });
        });
        P.innerShade(shade(L1, -0.5), {
            alpha: 0.18,
            blurPx: 8
        });
    };
}
export function paintBamboo(PAL, culms, h) {
    return (P)=>{
        const { r } = P;
        P.fill('#5a7444');
        P.felt(0.15);
        P.layer((g)=>{
            for (const [x, top, lean] of culms){
                const ex = x + Math.sin(lean) * top;
                g.beginPath();
                g.moveTo(x - 0.11, 0);
                g.lineTo(ex - 0.08, top);
                g.lineTo(ex + 0.08, top);
                g.lineTo(x + 0.11, 0);
                g.closePath();
                g.fill();
            }
        }, '#8fa25a', {
            lip: 0.6
        });
        P.draw((g)=>{
            g.strokeStyle = '#4f6a3a';
            g.lineWidth = 0.05;
            for (const [x, top, lean] of culms){
                const ex = x + Math.sin(lean) * top;
                for(let k = 1; k < 8; k++){
                    const t = k / 8;
                    g.beginPath();
                    g.moveTo(x + (ex - x) * t - 0.09, top * t);
                    g.lineTo(x + (ex - x) * t + 0.09, top * t);
                    g.stroke();
                }
            }
        });
        for (const [col, odd] of [
            [
                '#4f6a3a',
                0
            ],
            [
                '#7d9650',
                1
            ]
        ])P.layer((g)=>{
            for (const [x, top, lean] of culms){
                const ex = x + Math.sin(lean) * top;
                for(let k = odd; k < 9; k += 2){
                    const tt = 0.42 + k * 0.065, cx = x + (ex - x) * tt, cy = top * tt;
                    P2.fillLeaf(g, cx, cy, h / 6.2, (k % 2 ? -0.45 : Math.PI + 0.45) + lean, 0.28);
                }
            }
        }, col, {
            lip: 0.6,
            depth: 0.8
        });
        P.layer((g)=>{
            const [x, top, lean] = culms[2];
            const ex = x + Math.sin(lean) * top;
            P2.fillLeaf(g, x + (ex - x) * 0.6, top * 0.6, h / 7.6, 0.3, 0.24);
            P2.fillLeaf(g, x + (ex - x) * 0.85, top * 0.85, h / 7.6, Math.PI - 0.4, 0.24);
        }, '#c9a23e', {
            lip: 0.6
        });
        P.innerShade('#2f4a2c', {
            alpha: 0.15,
            blurPx: 8
        });
    };
}
export function paintBench() {
    return (P)=>{
        const { box } = P;
        P.fill('#9a6a3e');
        P.felt(0.15);
        P.layer((g)=>g.fillRect(box.x0 - 1, box.y1 - 0.42, box.w + 2, 0.13), '#cf9a5c', {
            lip: 0.6
        });
        P.draw((g)=>{
            g.strokeStyle = '#6e4626';
            g.lineWidth = 0.035;
            for (const y of [
                0.2,
                0.3
            ]){
                g.beginPath();
                g.moveTo(box.x0 + 0.15, box.y1 - y);
                g.bezierCurveTo(box.x0 + box.w * 0.3, box.y1 - y - 0.03, box.x0 + box.w * 0.6, box.y1 - y + 0.03, box.x1 - 0.15, box.y1 - y);
                g.stroke();
            }
        });
        P.layer((g)=>{
            for (const s of [
                -1,
                1
            ])g.fillRect(s * box.w * 0.32 + (s < 0 ? -0.26 : 0.02), box.y0 - 1, 0.24, box.h * 0.62 + 1);
        }, '#6e4626', {
            lip: 0.3
        });
        P.innerShade('#3a2414', {
            alpha: 0.15,
            blurPx: 6
        });
    };
}
export function paintFence() {
    return (P)=>{
        const { box } = P;
        P.fill('#c2a565');
        P.felt(0.15);
        P.layer((g)=>{
            g.fillRect(box.x0 - 1, box.h * 0.28, box.w + 2, 0.14);
            g.fillRect(box.x0 - 1, box.h * 0.62, box.w + 2, 0.14);
        }, '#8a6a3a', {
            lip: 0.5
        });
        P.draw((g)=>{
            g.strokeStyle = '#8a6a3a';
            g.lineWidth = 0.04;
            for(let x = box.x0 + 0.2; x < box.x1; x += box.w / 11)for (const y of [
                0.45,
                0.95
            ]){
                g.beginPath();
                g.moveTo(x - 0.06, y * box.h);
                g.lineTo(x + 0.06, y * box.h);
                g.stroke();
            }
        });
        P.innerShade('#5a4422', {
            alpha: 0.15,
            blurPx: 6
        });
    };
}
export function paintStele() {
    return (P)=>{
        const { box, r } = P, w = box.w, h = box.h;
        P.fill('#9a9890');
        P.felt(0.18);
        P.layer((g)=>{
            g.beginPath();
            g.moveTo(box.x0, h * 0.4);
            g.lineTo(-w * 0.05, h * 1.01);
            g.lineTo(w * 0.1, h * 0.6);
            g.lineTo(box.x0, h * 0.2);
            g.closePath();
            g.fill();
        }, '#bcb9ae', {
            lip: 0.6
        });
        P.layer((g)=>{
            g.beginPath();
            g.moveTo(box.x1, 0);
            g.lineTo(box.x1, h * 0.5);
            g.lineTo(w * 0.22, h * 0.3);
            g.lineTo(w * 0.1, 0);
            g.closePath();
            g.fill();
        }, '#76746c', {
            lip: 0.3
        });
        P.draw((g)=>{
            g.fillStyle = '#a8322a';
            for(let c = 0; c < 2; c++)for(let k = 0; k < 3; k++){
                const x = -w * 0.08 + c * w * 0.18, y = h * (0.7 - k * 0.17);
                g.fillRect(x - w * 0.06, y - h * 0.06, w * 0.12, h * 0.025);
                g.fillRect(x - w * 0.012, y - h * 0.08, w * 0.024, h * 0.13);
                g.fillRect(x - w * 0.05, y + h * 0.02, w * 0.1, h * 0.022);
            }
        });
        P.innerShade('#3a372f', {
            alpha: 0.15,
            blurPx: 6
        });
    };
}
export function paintPagoda(PAL, tiers) {
    return (P)=>{
        const { box } = P;
        P.fill('#b8803e');
        P.felt(0.15);
        P.layer((g)=>g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, 0.92), '#8f8c80', {
            lip: 0.5
        });
        P.layer((g)=>{
            for (const { y, bw, bh } of tiers)g.fillRect(-bw / 2, y, bw * 0.35, bh);
        }, '#cf9a52', {
            lip: 0.4,
            shadow: 0
        });
        P.layer((g)=>{
            for (const { y, bw, bh } of tiers)for (const s of [
                -1,
                1
            ])g.fillRect(s * bw * 0.46 - bw * 0.04, y, bw * 0.08, bh);
        }, '#8a3a26', {
            lip: 0.5
        });
        P.layer((g)=>{
            for (const { y, bw, bh } of tiers)for (const s of [
                -1,
                1
            ]){
                const x = s * bw * 0.18, ww = bw * 0.14;
                g.fillRect(x - ww / 2, y, ww, bh * 0.55);
                D.ell(g, x, y + bh * 0.55, ww / 2, ww / 2);
            }
        }, '#5a3422', {
            lip: 0.3,
            shade: 0.7
        });
        P.layer((g)=>{
            for (const { y, bh, ew, eh } of tiers){
                g.beginPath();
                g.moveTo(-ew / 2, y + bh + eh * 0.9);
                g.lineTo(-ew * 0.43, y + bh - eh * 0.2);
                g.lineTo(ew * 0.43, y + bh - eh * 0.2);
                g.lineTo(ew / 2, y + bh + eh * 0.9);
                g.lineTo(0, y + bh + eh * 1.05);
                g.closePath();
                g.fill();
            }
            const t = tiers[4], top = t.y + t.bh + t.eh;
            g.beginPath();
            g.moveTo(-box.w * 0.08, top);
            g.lineTo(0, box.y1);
            g.lineTo(box.w * 0.08, top);
            g.closePath();
            g.fill();
        }, '#4b4f53', {
            lip: 0.6,
            depth: 0.8
        });
        P.layer((g)=>{
            for (const { y, bw, bh } of tiers)g.fillRect(-bw / 2, y + bh - 0.22, bw, 0.22);
        }, '#6e4a2a', {
            lip: 0,
            shadow: 0
        });
        P.innerShade('#3a2a1a', {
            alpha: 0.15,
            blurPx: 8
        });
    };
}
export function pagodaSkin() {
    const wallFor = (tier, front, lit = false)=>(P)=>{
            const { box } = P, w = box.w, h = box.h;
            P.fill('#e2b066');
            P.felt(0.1);
            P.layer((g)=>g.fillRect(box.x0 - 1, box.y0 - 1, w + 2, h * 0.1 + 1), '#d9b98a', {
                lip: 0.4
            });
            P.layer((g)=>{
                g.fillRect(box.x0 - 1, box.y0, w * 0.1 + 1, h + 1);
                g.fillRect(box.x1 - w * 0.1, box.y0, w * 0.1 + 1, h + 1);
            }, '#a83c28', {
                lip: 0.4
            });
            if (tier === 0 && front) P.layer((g)=>{
                const ww = w * 0.46, x = box.x0 + w / 2, y0 = box.y0 + h * 0.1, hh = h * 0.5 - ww / 2;
                g.fillRect(x - ww / 2, y0, ww, hh);
                D.ell(g, x, y0 + hh, ww / 2, ww / 2);
            }, '#6b4a2a', {
                lip: 0.3,
                shade: 0.7
            });
            else {
                const k = Math.pow(0.9, tier), ww = w * 0.3 * k, hh = h * 0.32 * k, x = box.x0 + w / 2, y0 = box.y0 + h * 0.3;
                P.layer((g)=>g.fillRect(x - ww / 2 - w * 0.04, y0 - w * 0.04, ww + w * 0.08, hh + w * 0.08), '#7a4a2a', {
                    lip: 0.4
                });
                P.layer((g)=>g.fillRect(x - ww / 2, y0, ww, hh), lit ? '#f0b45a' : '#6b4a2a', {
                    lip: 0.2,
                    shade: 0.6
                });
                P.layer((g)=>g.fillRect(x - w * 0.012, y0, w * 0.024, hh), lit ? '#a8703a' : '#4e3420', {
                    lip: 0,
                    shadow: 0.2
                });
                if (lit) P.glow((g)=>g.fillRect(x - ww / 2, y0, ww, hh));
            }
            P.layer((g)=>g.fillRect(box.x0 - 1, box.y1 - h * 0.3, w + 2, h * 0.3 + 1), '#b8843a', {
                lip: 0.5
            });
        };
    const wall = wallFor(1, false);
    const roofFor = (tier, dk = 0)=>(P)=>{
            const { box } = P, h = box.h;
            P.fill(shade('#6e4a2c', (tier - 2) * 0.05 - dk));
            P.felt(0.1);
            P.layer((g)=>{
                for(let y = box.y0 + h * 0.08; y < box.y1; y += h * 0.16)g.fillRect(box.x0 - 1, y, box.w + 2, h * 0.07);
            }, shade('#4e2e1a', (tier - 2) * 0.05 - dk), {
                lip: 0,
                shadow: 0.3
            });
            P.layer((g)=>{
                for(let y = box.y0 + h * 0.15; y < box.y1; y += h * 0.16)g.fillRect(box.x0 - 1, y, box.w + 2, h * 0.035);
            }, '#9a6a3a', {
                lip: 0.3,
                shadow: 0.2
            });
        };
    const railing = (P)=>{
        const { box } = P, w = box.w, h = box.h, see = '#b8884a';
        P.fill('#c9b48c');
        P.felt(0.08);
        P.layer((g)=>g.fillRect(box.x0 - 1, box.y1 - h * 0.17, w + 2, h * 0.17 + 1), see, {
            lip: 0,
            shadow: 0
        });
        P.layer((g)=>{
            for (const [a, b] of [
                [
                    0.08,
                    0.46
                ],
                [
                    0.54,
                    0.92
                ]
            ])g.fillRect(box.x0 + w * a, box.y0 + h * 0.24, w * (b - a), h * 0.38);
        }, see, {
            lip: 0,
            shadow: 0.3
        });
        P.layer((g)=>{
            g.fillRect(box.x0 - 1, box.y0 - 1, w + 2, h * 0.2 + 1);
            g.fillRect(box.x0 - 1, box.y1 - h * 0.34, w + 2, h * 0.17);
        }, '#ece2cb', {
            lip: 0.4,
            shadow: 0.3
        });
        P.layer((g)=>{
            for (const u of [
                0.02,
                0.5,
                0.98
            ])g.fillRect(box.x0 + w * u - w * 0.06, box.y0, w * 0.12, h);
        }, '#b5432f', {
            lip: 0.5,
            shadow: 0.4
        });
    };
    const roof = (P)=>{
        const { box } = P, h = box.h;
        P.fill('#6e3f26');
        P.felt(0.1);
        P.layer((g)=>{
            for(let y = box.y0 + h * 0.08; y < box.y1; y += h * 0.16)g.fillRect(box.x0 - 1, y, box.w + 2, h * 0.07);
        }, '#4e2a18', {
            lip: 0,
            shadow: 0.3
        });
        P.layer((g)=>{
            for(let y = box.y0 + h * 0.15; y < box.y1; y += h * 0.16)g.fillRect(box.x0 - 1, y, box.w + 2, h * 0.035);
        }, '#a5653a', {
            lip: 0,
            shadow: 0
        });
    };
    const fascia = (P)=>{
        const { box } = P, w = box.w, h = box.h;
        P.fill('#d8a436');
        P.felt(0.08);
        P.layer((g)=>g.fillRect(box.x0 - 1, box.y0 + h * 0.2, w + 2, h * 0.6), '#b5432f', {
            lip: 0.4,
            shadow: 0.3
        });
        P.layer((g)=>{
            g.fillRect(box.x0 - 1, box.y0 + h * 0.2, w + 2, h * 0.05);
            g.fillRect(box.x0 - 1, box.y0 + h * 0.75, w + 2, h * 0.05);
        }, '#8a2e22', {
            lip: 0,
            shadow: 0
        });
    };
    const base = (P)=>{
        const { box } = P, h = box.h;
        P.fill('#b0aa99');
        P.felt(0.12);
        P.layer((g)=>{
            for (const t of [
                0.36,
                0.7
            ])g.fillRect(box.x0 - 1, box.y0 + h * t, box.w + 2, h * 0.07);
            for(let i = 0; i < 4; i++){
                const o = i % 2 ? 0.12 : 0;
                g.fillRect(box.x0 + (i / 4 + o) * box.w, box.y0 + h * (i % 2 ? 0.36 : 0), box.w * 0.03, h * 0.36);
            }
        }, '#8f897a', {
            lip: 0,
            shadow: 0.2
        });
        P.layer((g)=>g.fillRect(box.x0 - 1, box.y1 - h * 0.12, box.w + 2, h * 0.12 + 1), '#c9c2b2', {
            lip: 0.4
        });
    };
    const lid = (P)=>{
        P.fill('#8f8c80');
    };
    const waist = (P)=>{
        const { box } = P;
        P.fill('#8a8880');
        P.layer((g)=>{
            for(let i = 0; i < 3; i++)g.fillRect(box.x0 + box.w * (0.12 + i * 0.3) - 0.04, box.y0 + box.h * 0.2 - 0.04, box.w * 0.18 + 0.08, box.h * 0.6 + 0.08);
        }, '#3a3830', {
            lip: 0
        });
        P.layer((g)=>{
            for(let i = 0; i < 3; i++)g.fillRect(box.x0 + box.w * (0.12 + i * 0.3), box.y0 + box.h * 0.2, box.w * 0.18, box.h * 0.6);
        }, '#aba89e', {
            lip: 0.4
        });
    };
    const spire = (P)=>{
        const { box } = P;
        P.fill('#6a5a3a');
        P.layer((g)=>{
            for(let k = 1; k < 8; k++)g.fillRect(box.x0 - 1, box.y0 + k * box.h / 9, box.w + 2, box.h * 0.045);
        }, '#d8b050', {
            lip: 0.3,
            shadow: 0.2
        });
    };
    return {
        wall,
        wallFor,
        roof,
        roofFor,
        railing,
        fascia,
        base,
        lid,
        spire,
        waist
    };
}
export function paintSignpost() {
    return (P)=>{
        const { box } = P, h = box.h / 1.06;
        P.fill('#a8784a');
        P.felt(0.15);
        P.layer((g)=>{
            g.fillRect(-1.05, h * 0.56, 1.28, h * 0.1);
            g.fillRect(-0.22, h * 0.75, 1.45, h * 0.12);
        }, '#ead2a0', {
            lip: 0.6
        });
        P.draw((g)=>{
            g.fillStyle = '#4a3020';
            for(let k = 0; k < 4; k++){
                g.fillRect(-0.05 + k * 0.28, h * 0.79, 0.16, 0.05);
                g.fillRect(-0.02 + k * 0.28, h * 0.77, 0.04, 0.1);
            }
            for(let k = 0; k < 3; k++){
                g.fillRect(-0.85 + k * 0.3, h * 0.6, 0.16, 0.04);
                g.fillRect(-0.82 + k * 0.3, h * 0.58, 0.04, 0.08);
            }
        });
        P.layer((g)=>{
            g.fillRect(-0.14, 0, 0.12, h);
        }, '#7c5634', {
            lip: 0.3
        });
        P.layer((g)=>{
            g.beginPath();
            g.moveTo(-0.2, h);
            g.lineTo(0, h * 1.05);
            g.lineTo(0.2, h);
            g.closePath();
            g.fill();
        }, '#a8322a', {
            lip: 0.5
        });
        P.innerShade('#4a3020', {
            alpha: 0.15,
            blurPx: 6
        });
    };
}
export function paintCat() {
    return (P)=>{
        const { box } = P, h = box.h / 1.02, D = P2.draw2;
        P.fill('#d48a3a');
        P.felt(0.18);
        P.layer((g)=>{
            D.ell(g, h * 0.02, h * 0.36, h * 0.13, h * 0.2);
            D.ell(g, h * 0.1, h * 0.66, h * 0.1, h * 0.07);
        }, '#f2e6cc', {
            lip: 0.5
        });
        P.draw((g)=>{
            g.fillStyle = '#a65a24';
            for(let k = 0; k < 4; k++)g.fillRect(-h * 0.33 + k * h * 0.1, h * (0.2 + k % 2 * 0.08), h * 0.05, h * 0.22);
            g.fillRect(h * 0.02, h * 0.86, h * 0.04, h * 0.08);
            g.fillRect(h * 0.14, h * 0.86, h * 0.04, h * 0.08);
            g.fillStyle = '#2a1e14';
            D.ell(g, h * 0.03, h * 0.75, h * 0.025, h * 0.035);
            D.ell(g, h * 0.17, h * 0.75, h * 0.025, h * 0.035);
            D.ell(g, h * 0.1, h * 0.68, h * 0.02, h * 0.015);
        });
        P.innerShade('#6a3a18', {
            alpha: 0.16,
            blurPx: 6
        });
    };
}
export function paintBoat() {
    return (P)=>{
        const { box } = P, w = box.w, h = box.h;
        P.fill('#6a4a30');
        P.felt(0.15);
        P.layer((g)=>{
            g.fillRect(-w * 0.5, h * 0.36, w, h * 0.07);
        }, '#a07548', {
            lip: 0.6
        });
        P.layer((g)=>{
            g.fillRect(-w * 0.5, h * 0.3, w, h * 0.035);
        }, '#a5653a', {
            lip: 0.5
        });
        const hood = (g)=>{
            g.beginPath();
            g.moveTo(-w * 0.2, h * 0.42);
            g.quadraticCurveTo(-w * 0.2, h * 0.98, 0.05 * w, h * 0.98);
            g.quadraticCurveTo(w * 0.22, h * 0.98, w * 0.22, h * 0.42);
            g.closePath();
        };
        P.draw((g)=>{
            g.fillStyle = '#7a6048';
            for (const y of [
                0.17,
                0.235
            ])g.fillRect(-w * 0.5, h * y, w, h * 0.42 * 0.04);
        });
        P.layer((g)=>{
            for (const sx of [
                -1,
                1
            ])g.fillRect(sx > 0 ? w * 0.36 : -w * 0.5 - 0.01, 0, w * 0.14 + 0.01, h * 0.55);
        }, '#b5432f', {
            lip: 0.5,
            shadow: 0.4
        });
        P.layer((g)=>{
            hood(g);
            g.fill();
        }, '#2e2620', {
            lip: 0.4
        });
        P.layer((g)=>{
            g.save();
            hood(g);
            g.clip();
            for(let k = 0; k < 7; k++)g.fillRect(-w * 0.22, h * (0.46 + k * 0.075), w * 0.46, h * 0.035);
            g.restore();
        }, '#5a4a38', {
            lip: 0.3,
            shadow: 0.3
        });
        P.draw((g)=>{
            g.save();
            hood(g);
            g.clip();
            g.strokeStyle = '#4a3c2e';
            g.lineWidth = 0.03;
            for(let k = -8; k < 12; k++){
                const x = -w * 0.2 + k * w * 0.035;
                g.beginPath();
                g.moveTo(x, h * 0.42);
                g.lineTo(x + h * 0.56, h * 0.98);
                g.stroke();
            }
            g.restore();
        });
        P.layer((g)=>g.fillRect(-w * 0.5, box.y0 - 1, w, h * 0.12 + 1), '#2e2a26', {
            lip: 0
        });
        P.layer((g)=>P2.fillLimb(g, w * 0.3, h * 0.2, w * 0.36, h * 0.5, w * 0.42, h * 0.85, 0.08, 0.06), '#c89a5e', {
            lip: 0.5
        });
        P.innerShade('#2a1e14', {
            alpha: 0.18,
            blurPx: 6
        });
    };
}
export function paintUmbrella() {
    return (P)=>{
        const { box } = P, w = box.w, h = box.h / 1.02;
        P.fill('#b8402e');
        P.felt(0.15);
        P.layer((g)=>g.fillRect(-0.06, 0, 0.12, h * 0.72), '#c8a060', {
            lip: 0.4
        });
        P.layer((g)=>{
            g.beginPath();
            g.moveTo(-w / 2, h * 0.72);
            g.lineTo(w / 2, h * 0.72);
            g.lineTo(w / 2, h * 0.78);
            g.lineTo(-w / 2, h * 0.78);
            g.closePath();
            g.fill();
        }, '#7e2a20', {
            lip: 0.3
        });
        P.draw((g)=>{
            g.strokeStyle = '#e8c890';
            g.lineWidth = 0.05;
            for(let i = 0; i <= 8; i++){
                g.beginPath();
                g.moveTo(0, h);
                g.lineTo(-w / 2 + i / 8 * w, h * 0.73);
                g.stroke();
            }
            g.fillStyle = '#e8c890';
            P2.draw2.ell(g, 0, h * 0.88, w * 0.09, h * 0.035);
        });
        P.innerShade('#4a1a12', {
            alpha: 0.15,
            blurPx: 6
        });
    };
}
export function taihuShape(rng, { W = 2.3, H = 6.0, variant = 0, small = false } = {}) {
    const J = (v, a = 0.08)=>v * (1 + (rng() - 0.5) * 2 * a), lerpK = (ks, t)=>{
        for(let i = 1; i < ks.length; i++)if (t <= ks[i][0]) {
            const [t0, v0] = ks[i - 1], [t1, v1] = ks[i], u = (t - t0) / (t1 - t0), s = u * u * (3 - 2 * u);
            return v0 + (v1 - v0) * s;
        }
        return ks[ks.length - 1][1];
    };
    const V = small ? 's' : variant % 2 ? 'b' : 'a';
    const half = {
        s: [
            [
                0,
                0.34
            ],
            [
                0.16,
                0.45
            ],
            [
                0.36,
                0.5
            ],
            [
                0.62,
                0.47
            ],
            [
                0.85,
                0.36
            ],
            [
                1,
                0.16
            ]
        ],
        a: [
            [
                0,
                0.31
            ],
            [
                0.2,
                J(0.43)
            ],
            [
                0.42,
                J(0.25)
            ],
            [
                0.6,
                J(0.42)
            ],
            [
                0.82,
                J(0.5)
            ],
            [
                0.95,
                0.43
            ],
            [
                1,
                0.2
            ]
        ],
        b: [
            [
                0,
                0.33
            ],
            [
                0.18,
                J(0.4)
            ],
            [
                0.4,
                J(0.25)
            ],
            [
                0.58,
                J(0.44)
            ],
            [
                0.78,
                J(0.5)
            ],
            [
                0.93,
                0.42
            ],
            [
                1,
                0.2
            ]
        ]
    }[V];
    const sgn = V === 'b' ? -1 : 1, axisK = small ? [
        [
            0,
            0
        ],
        [
            1,
            0.05
        ]
    ] : [
        [
            0,
            0
        ],
        [
            0.42,
            -0.08 * sgn
        ],
        [
            1,
            J(0.15) * sgn
        ]
    ];
    const c = (t)=>lerpK(axisK, t) * W, hw = (t)=>lerpK(half, t) * W;
    const bump = (t, m, s)=>Math.exp(-(((t - m) / s) ** 2));
    const biteL = (t)=>1 - (small ? 0.08 * bump(t, 0.35, 0.1) : 0.2 * bump(t, 0.3 + variant * 0.03, 0.06) + 0.18 * bump(t, 0.7, 0.05) + 0.14 * bump(t, 0.9, 0.035));
    const biteR = (t)=>1 - (small ? 0.1 * bump(t, 0.5, 0.1) : 0.16 * bump(t, 0.56 - variant * 0.03, 0.05) + 0.5 * bump(t, V === 'b' ? 0.7 : 0.4, 0.022) + 0.12 * bump(t, 0.16, 0.05));
    const N = 30, R = [], L = [];
    for(let i = 0; i <= N; i++){
        const t = i / N * 0.97, y = t * H;
        R.push([
            c(t) + hw(t) * biteR(t),
            y
        ]);
        L.push([
            c(t) - hw(t) * biteL(t),
            y
        ]);
    }
    const top = [];
    const xr = R[N][0], xl = L[N][0];
    for(let k = 1; k < 12; k++){
        const u = k / 12, x = xr + (xl - xr) * u, curl = small ? 0.06 * H * Math.sin(Math.PI * u * 2) ** 2 : 0.045 * H * (bump(u, 0.22, 0.09) + bump(u, 0.7, 0.1)) + 0.02 * H * Math.sin(Math.PI * u);
        top.push([
            x,
            0.97 * H + curl
        ]);
    }
    const pts = [
        ...R,
        ...top,
        ...L.reverse()
    ];
    const holeAt = (u, t, d, deg)=>{
        const a = deg * Math.PI / 180, rx = d * W / 2 * 1.28, ry = d * W / 2 / 1.28, cx = c(t) + u * W * sgn, cy = t * H;
        return {
            cx,
            cy,
            d,
            pts: Array.from({
                length: 18
            }, (_, k)=>{
                const q = k / 18 * Math.PI * 2, tear = 1 + 0.18 * Math.cos(q);
                return [
                    cx + Math.cos(a * sgn) * Math.cos(q) * rx * tear - Math.sin(a * sgn) * Math.sin(q) * ry,
                    cy + Math.sin(a * sgn) * Math.cos(q) * rx * tear + Math.cos(a * sgn) * Math.sin(q) * ry
                ];
            })
        };
    };
    const spec = {
        s: [
            [
                -0.16,
                0.66,
                0.25,
                20
            ],
            [
                0.24,
                0.4,
                0.095,
                -30
            ],
            [
                -0.02,
                0.2,
                0.08,
                35
            ]
        ],
        a: [
            [
                0.08,
                0.8,
                0.25,
                35
            ],
            [
                -0.15,
                0.56,
                0.095,
                -30
            ],
            [
                0.1,
                0.34,
                0.085,
                40
            ]
        ],
        b: [
            [
                -0.17,
                0.74,
                0.25,
                -25
            ],
            [
                0.07,
                0.46,
                0.095,
                -35
            ],
            [
                0.09,
                0.24,
                0.09,
                40
            ]
        ]
    }[V];
    const holes = spec.map(([u, t, d, deg])=>holeAt(u, t, d, deg)).filter((h)=>h.pts.every(([x, y])=>taihuInside(pts, x, y, W * 0.035)));
    return {
        pts,
        holes,
        c,
        H,
        W,
        sgn
    };
}
export function taihuInside(poly, x, y, margin = 0) {
    let inside = false;
    for(let i = 0, j = poly.length - 1; i < poly.length; j = i++){
        const [xi, yi] = poly[i], [xj, yj] = poly[j];
        if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    if (!inside || !margin) return inside;
    for(let i = 0, j = poly.length - 1; i < poly.length; j = i++){
        const [ax, ay] = poly[j], [bx, by] = poly[i], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L2));
        if (Math.hypot(ax + dx * t - x, ay + dy * t - y) < margin) return false;
    }
    return true;
}
export function taihuLayer(S, { kx = 1, ky = 1, y0 = 0, holeK = 1, minD = 0 } = {}) {
    const tf = ([x, y])=>{
        const t = Math.max(0, Math.min(1, y / S.H)), cx = S.c(t);
        return [
            cx + (x - cx) * kx,
            y0 + y * ky
        ];
    };
    const pts = S.pts.map(tf), holes = [];
    for (const h of S.holes){
        if (h.d < minD) continue;
        let k = holeK;
        for(; k >= 0.6; k -= 0.06){
            const hp = h.pts.map(([x, y])=>[
                    h.cx + (x - h.cx) * k,
                    h.cy + (y - h.cy) * k
                ]);
            if (hp.every(([x, y])=>taihuInside(pts, x, y, S.W * 0.03))) {
                holes.push(hp);
                break;
            }
        }
    }
    return {
        pts,
        holes
    };
}
export function paintTaihuMid(S) {
    return (P)=>{
        const { W, H } = S, band = (t0, t1, a, b)=>(g)=>{
                g.beginPath();
                for(let i = 0; i <= 16; i++){
                    const t = t0 + (t1 - t0) * i / 16;
                    g.lineTo(S.c(t) + a(t) * W, t * H);
                }
                for(let i = 16; i >= 0; i--){
                    const t = t0 + (t1 - t0) * i / 16;
                    g.lineTo(S.c(t) + b(t) * W, t * H);
                }
                g.closePath();
                g.fill();
            };
        P.fill('#8a8478');
        P.felt(0.1);
        P.layer(band(-0.02, 1.05, (t)=>0.1 + 0.08 * Math.sin(t * 9), ()=>0.8), '#6f6a60', {
            lip: 0.2,
            shadow: 0.35
        });
        P.layer(band(0.5, 1.05, ()=>-0.8, (t)=>-0.02 - 0.08 * Math.sin(t * 7)), '#b0aa99', {
            lip: 0.6,
            shadow: 0.4
        });
        P.layer(band(0.62, 1.05, (t)=>-0.02 - 0.08 * Math.sin(t * 7), (t)=>0.1 + 0.08 * Math.sin(t * 9)), '#9d9788', {
            lip: 0.5,
            shadow: 0.35
        });
        P.layer((g)=>{
            for (const [t, u, rx, ry] of [
                [
                    0.3,
                    -0.24,
                    0.16,
                    0.07
                ]
            ])D.ell(g, S.c(t) + u * W * S.sgn, t * H, rx * W, ry * H);
        }, '#5e5a52', {
            lip: 0.2,
            shadow: 0.4
        });
        P.draw((g)=>{
            g.lineCap = 'round';
            for(let k = 0; k < (S.H < S.W * 1.2 ? 0 : 4); k++){
                const off = (-0.26 + k * 0.17) * W, t0 = 0.1 + k % 3 * 0.06, t1 = 0.6 + k % 2 * 0.3, tm = (t0 + t1) / 2;
                const path = (dx)=>{
                    g.beginPath();
                    g.moveTo(S.c(t0) + off + dx, t0 * H);
                    g.quadraticCurveTo(S.c(tm) + off * 1.25 + dx, tm * H, S.c(t1) + off * 0.8 + dx, t1 * H);
                    g.stroke();
                };
                g.strokeStyle = '#6f6a60';
                g.lineWidth = W * 0.05;
                path(0);
                g.strokeStyle = '#c9c1ad';
                g.lineWidth = W * 0.02;
                path(W * 0.04);
            }
        });
        P.draw((g)=>{
            g.lineCap = 'round';
            for (const h of S.holes){
                const rx = h.d * W * 0.75, ry = h.d * W * 0.55;
                g.strokeStyle = '#5a4e44';
                g.lineWidth = h.d * W * 0.12;
                g.beginPath();
                g.ellipse(h.cx, h.cy, rx * 0.9, ry * 0.9, 0, -Math.PI * 0.45, Math.PI * 0.05);
                g.stroke();
                g.strokeStyle = '#3d3a35';
                g.lineWidth = h.d * W * 0.14;
                g.beginPath();
                g.ellipse(h.cx, h.cy, rx * 0.95, ry * 0.95, 0, Math.PI * 1.1, Math.PI * 1.9);
                g.stroke();
            }
        });
        const moss = (S.H > S.W ? [
            [
                0.2,
                0.2
            ],
            [
                0.3,
                0.26
            ]
        ] : [
            [
                0.88,
                -0.24 * S.sgn
            ],
            [
                0.7,
                -0.34 * S.sgn
            ]
        ]).map(([t, u])=>[
                S.c(t) + u * W,
                t * H
            ]);
        const lobes = (g, x, y)=>{
            for (const [dx, dy, r] of [
                [
                    0,
                    0,
                    0.09
                ],
                [
                    0.12,
                    0.04,
                    0.06
                ],
                [
                    -0.07,
                    0.1,
                    0.05
                ],
                [
                    0.08,
                    -0.08,
                    0.03
                ]
            ]){
                g.moveTo(x + dx * W + r * W, y + dy * W);
                g.arc(x + dx * W, y + dy * W, r * W, 0, Math.PI * 2);
            }
        };
        P.layer((g)=>{
            g.beginPath();
            for (const [x, y] of moss)lobes(g, x, y);
            g.fill();
        }, '#8f9a4e', {
            lip: 0.8,
            shadow: 0.45
        });
        P.draw((g)=>{
            g.beginPath();
            for (const [x, y] of moss)lobes(g, x, y);
            g.strokeStyle = '#4a4030';
            g.lineWidth = W * 0.012;
            g.stroke();
            g.fillStyle = '#b0b868';
            for (const [x, y] of moss)D.ell(g, x + 0.02 * W, y + 0.03 * W, W * 0.03, W * 0.015);
        });
        const leaves = S.sgn < 0 ? [
            [
                S.c(0.8) + 0.26 * W,
                0.8 * H,
                W * 0.42,
                0.6
            ]
        ] : [
            [
                S.c(0.97) + 0.14 * W,
                0.97 * H,
                W * 0.42,
                0.15
            ]
        ];
        P.layer((g)=>{
            for (const [x, y, L, a] of leaves)P2.fillLeaf(g, x, y, L * 1.15, a, 0.35);
        }, '#b5432f', {
            lip: 0.7,
            shadow: 0.5
        });
        P.draw((g)=>{
            g.strokeStyle = '#5a2014';
            g.lineWidth = W * 0.012;
            for (const [x, y, L, a] of leaves){
                g.fillStyle = 'rgba(0,0,0,0)';
                P2.fillLeaf(g, x, y, L * 1.15, a, 0.35);
                g.stroke();
            }
            g.strokeStyle = '#e07a5c';
            for (const [x, y, L, a] of leaves){
                g.lineWidth = L * 1.15 * 0.35 * 0.1;
                g.beginPath();
                g.moveTo(x, y);
                g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L);
                g.stroke();
            }
        });
    };
}
export function paintTaihuFront(S) {
    return (P)=>{
        const { W, H } = S;
        P.fill('#a8a292');
        P.felt(0.1);
        P.layer((g)=>{
            g.beginPath();
            for(let i = 0; i <= 20; i++){
                const t = i / 20 * 1.05;
                g.lineTo(S.c(t) + (0.1 + 0.05 * Math.sin(t * 13)) * W, t * H);
            }
            g.lineTo(S.c(1) + W, H * 1.1);
            g.lineTo(S.c(0) + W, -0.1);
            g.closePath();
            g.fill();
        }, '#878173', {
            lip: 0.2,
            shadow: 0.3
        });
        P.layer((g)=>{
            g.beginPath();
            for(let i = 0; i <= 20; i++){
                const t = 0.2 + i / 20 * 0.75;
                g.lineTo(S.c(t) - 0.26 * W, t * H);
            }
            for(let i = 20; i >= 0; i--){
                const t = 0.2 + i / 20 * 0.75;
                g.lineTo(S.c(t) - 0.12 * W, t * H);
            }
            g.closePath();
            g.fill();
        }, '#c9c2b2', {
            lip: 0.4,
            shadow: 0.2
        });
    };
}
function ridgeCard(w, prof, lobes, seed) {
    const rr = P2.rng(seed), ws = Array.from({
        length: lobes
    }, ()=>0.65 + rr() * 0.7), tot = ws.reduce((a, b)=>a + b, 0), top = [];
    let a = 0;
    for (const lw of ws){
        const b = a + lw / tot;
        for(let k = 0; k < 8; k++){
            const s = k / 8, t = a + (b - a) * s, x = (t - 0.5) * w, e = Math.abs(2 * t - 1), tp = e > 0.5 ? Math.cos((e - 0.5) / 0.5 * Math.PI / 2) : 1;
            top.push([
                x,
                Math.max(0.15, (prof(x) + (b - a) * w * 0.3 * Math.pow(Math.sin(Math.PI * s), 0.7)) * tp)
            ]);
        }
        a = b;
    }
    top.push([
        w / 2 - 0.05,
        0.12
    ]);
    top[0] = [
        -w / 2 + 0.05,
        0.12
    ];
    return [
        [
            -w / 2,
            0
        ],
        [
            w / 2,
            0
        ],
        ...top.reverse()
    ];
}
export function xizhaoHill({ Hp, R, base }) {
    const shadeK = (c, k)=>shade(c, k);
    const paint = (lift, seed, mix = [
        0.4,
        0.3,
        0.2,
        0.1
    ], wk = 8)=>(P)=>{
            const { box } = P, rr = P2.rng(seed), cx = (box.x0 + box.x1) / 2, L = Math.min(box.w / wk, box.h / 2.4);
            const C4 = [
                '#5f6b45',
                '#a5653a',
                '#d8a436',
                '#b5432f'
            ].map((c)=>shadeK(c, lift)), pick = ()=>{
                let u = rr(), i = 0;
                while(i < 3 && u > mix[i])u -= mix[i++];
                return C4[i];
            };
            P.gradient(shadeK('#6b7048', lift + 0.04), shadeK('#565c3c', lift - 0.04), 0.45);
            P.felt(0.1);
            const pts = scatter(rr, {
                cx,
                cy: box.y0 + box.h * 0.5,
                rx: box.w * 0.48,
                ry: box.h * 0.42,
                n: 34,
                minD: L * 0.62
            }).map(([x, y])=>[
                    x + (rr() - 0.5) * 0.7 * L,
                    y + (rr() - 0.5) * 0.7 * L,
                    pick(),
                    0.6 + rr() * 0.8
                ]).sort((p, q)=>q[1] - p[1]);
            const crown = (g, x, y, r)=>{
                g.beginPath();
                g.arc(x, y, r * 0.62, 0, Math.PI * 2);
                g.arc(x - r * 0.42, y - r * 0.18, r * 0.46, 0, Math.PI * 2);
                g.arc(x + r * 0.44, y - r * 0.12, r * 0.5, 0, Math.PI * 2);
                g.arc(x - r * 0.12, y + r * 0.5, r * 0.3, 0, Math.PI * 2);
                g.arc(x + r * 0.3, y + r * 0.38, r * 0.26, 0, Math.PI * 2);
                g.fill();
            };
            const vein = (c)=>c === C4[1] || c === C4[3] ? shade('#b5432f', lift) : shade('#d8a436', lift);
            P.layer((g)=>pts.forEach(([x, y, c, k])=>{
                    g.fillStyle = shade(c, -0.16);
                    crown(g, x, y, L * 0.5 * k);
                }), '#4a4a30', {
                lip: 0,
                shadow: 0.35
            });
            P.layer((g)=>pts.forEach(([x, y, c, k])=>{
                    g.fillStyle = c;
                    crown(g, x - L * 0.04 * k, y + L * 0.04 * k, L * 0.42 * k);
                }), '#7a6a3a', {
                lip: 0.5,
                shadow: 0
            });
            P.layer((g)=>pts.forEach(([x, y, c, k], i)=>{
                    if (rr() < 0.3) return;
                    g.fillStyle = vein(c);
                    const n = 3 + Math.floor(rr() * 3);
                    for(let j = 0; j < n; j++){
                        const a = (rr() - 0.5) * 1.05, ox = (rr() - 0.5) * 0.7, oy = 0.1 + rr() * 0.45;
                        P2.fillLeaf(g, x + ox * L * k, y + oy * L * k, L * 0.2 * k, Math.PI / 2 + a + (ox < 0 ? 0.5 : -0.5), 0.38);
                    }
                }), '#d8a436', {
                lip: 0,
                shadow: 0
            });
            P.innerShade(shade('#565c3c', -0.5), {
                alpha: 0.15,
                blurPx: 8
            });
        };
    const G = (x, c, s)=>Math.exp(-(((x - c) / s) ** 2));
    const wB = 5.5 * R, backP = (x)=>{
        const e = 0.25 * Hp, t = Math.abs(x) / (wB / 2), taper = t > 0.8 ? 1 - (t - 0.8) * 2 : 1;
        return Math.max(e, e + (0.55 * Hp - e) * G(x, 2.6, 2.6), e + (0.42 * Hp - e) * G(x, -3.4, 2.0)) * taper;
    };
    const wF = 3.4 * R, frontP = (x)=>{
        const ax = Math.abs(x), c = 0.6 * R;
        if (ax < c) return 1.8;
        const t = Math.min(1, (ax - c) / (0.5 * R)), hi = 1.8 + 1.2 * t * t * (3 - 2 * t);
        return ax > wF / 2 - 0.6 * R ? hi * (0.55 + 0.45 * (wF / 2 - ax) / (0.6 * R)) : hi;
    };
    const wing = (w, h)=>(x)=>{
            const t = Math.abs(x) / (w / 2);
            return h * (1 - 0.55 * t * t);
        };
    const crownShape = (w, h, lobes, flame)=>{
        const L = [], Rt = [];
        for(let i = 0; i <= 40; i++){
            const t = i / 40, hw = w / 2 * Math.pow(Math.sin(Math.PI * Math.min(1, t * (flame ? 1 : 1.04))), flame ? 0.75 : 0.55) * (flame ? 1 - 0.3 * t : 1) * (1 + (flame ? 0.16 : 0.08) * Math.abs(Math.sin(lobes * Math.PI * t)));
            L.push([
                -hw,
                t * h
            ]);
            Rt.push([
                hw,
                t * h
            ]);
        }
        return [
            ...Rt,
            ...L.reverse()
        ].filter((p, i, a)=>i === 0 || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-3);
    };
    const tree = (w, h, mix, seed, flame)=>({
            pts: crownShape(w, h, flame ? 6 : 4, flame),
            paint: paint(0.08, seed + 1, mix, 3),
            trunk: [
                [
                    -w * 0.06,
                    0
                ],
                [
                    w * 0.06,
                    0
                ],
                [
                    w * 0.05,
                    1.3
                ],
                [
                    -w * 0.05,
                    1.3
                ]
            ]
        });
    const crownOn = (T, x, prof, h)=>({
            ...T,
            x,
            y: prof(x) + 0.5,
            ty: prof(x) - 0.55
        });
    const wL = 1.9 * R, wR = 3 * R;
    return [
        {
            pts: ridgeCard(wB, backP, 8, 4221),
            paint: paint(0, 4211),
            d: -2.6,
            dx: 0
        },
        {
            pts: ridgeCard(wL, wing(wL, 0.26 * Hp), 5, 4222),
            paint: paint(0.12, 4212, [
                0.3,
                0.35,
                0.3,
                0.05
            ]),
            d: -0.4,
            dx: -(base + wL / 2 - 0.6 * R),
            trees: [
                crownOn(tree(2.4, 3.2, [
                    0,
                    0.2,
                    0,
                    0.8
                ], 4231, true), -0.3 * wL, wing(wL, 0.26 * Hp), 3.2)
            ]
        },
        {
            pts: ridgeCard(wR, wing(wR, 0.3 * Hp), 6, 4223),
            paint: paint(0.12, 4213, [
                0.35,
                0.3,
                0.25,
                0.1
            ]),
            d: -0.3,
            dx: base + wR / 2 - 0.3 * R,
            trees: [
                crownOn(tree(2.6, 2.9, [
                    0.75,
                    0,
                    0.25,
                    0
                ], 4233, false), 0.05 * wR, wing(wR, 0.3 * Hp), 2.9),
                crownOn(tree(2.2, 3.0, [
                    0,
                    0.35,
                    0.1,
                    0.55
                ], 4235, true), 0.34 * wR, wing(wR, 0.3 * Hp), 3.0)
            ]
        },
        {
            pts: ridgeCard(wF, frontP, 9, 4224),
            paint: paint(0.24, 4214, [
                0.45,
                0.15,
                0.3,
                0.1
            ], 6),
            d: 2.7,
            dx: 0
        }
    ];
}
