import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { drawn } from './papercut.js';
const { shade, fillLimb } = P2;
const poly = (g, pts)=>{
    g.beginPath();
    pts.forEach(([x, y], i)=>i ? g.lineTo(x, y) : g.moveTo(x, y));
    g.closePath();
};
export function witheredLotusGeom(r, h = 3.6, { flip = 1 } = {}) {
    const X = (x)=>x * flip, sw = h * 0.034;
    const A = [
        [
            X(-0.04 * h),
            0
        ],
        [
            X(-0.1 * h),
            0.42 * h
        ],
        [
            X(-0.12 * h),
            0.8 * h
        ],
        [
            X(-0.03 * h),
            0.92 * h
        ],
        [
            X(0.1 * h),
            0.86 * h
        ]
    ];
    const ax = 0.1 * h, ay = 0.84 * h, W = 0.36 * h, D = 0.44 * h;
    const side = (sgn)=>Array.from({
            length: 5
        }, (_, i)=>{
            const t = (i + 1) / 5;
            return [
                X(ax + sgn * W / 2 * Math.pow(t, 0.7)),
                ay - D * t
            ];
        });
    const hem = [], nT = 8;
    for(let i = 1; i < nT; i++){
        const u = i / nT, deep = i % 2 ? 0.08 * h * (0.7 + r() * 0.5) : 0.01 * h * r();
        hem.push([
            X(ax + W / 2 - u * W),
            ay - D + deep - 0.03 * h * Math.sin(u * Math.PI)
        ]);
    }
    const leafA = [
        [
            X(ax),
            ay + 0.015 * h
        ],
        ...side(1),
        ...hem,
        ...side(-1).reverse()
    ];
    const B = [
        [
            X(0.05 * h),
            0
        ],
        [
            X(0.12 * h),
            0.3 * h
        ],
        [
            X(0.17 * h),
            0.5 * h
        ]
    ];
    const bx = 0.17 * h, by = 0.5 * h;
    B.push([
        X(bx + 0.07 * h),
        by - 0.04 * h
    ]);
    const leafB = [
        [
            X(bx),
            by
        ],
        [
            X(bx + 0.08 * h),
            by + 0.05 * h
        ],
        [
            X(bx + 0.24 * h),
            by - 0.02 * h
        ],
        [
            X(bx + 0.3 * h),
            by - 0.16 * h
        ],
        [
            X(bx + 0.22 * h),
            by - 0.2 * h
        ],
        [
            X(bx + 0.25 * h),
            by - 0.27 * h
        ],
        [
            X(bx + 0.13 * h),
            by - 0.24 * h
        ],
        [
            X(bx + 0.06 * h),
            by - 0.12 * h
        ]
    ];
    const fold = [
        [
            X(bx + 0.03 * h),
            by + 0.01 * h
        ],
        [
            X(bx + 0.27 * h),
            by - 0.12 * h
        ]
    ];
    const C = [
        [
            X(-0.02 * h),
            0
        ],
        [
            X(-0.12 * h),
            0.3 * h
        ],
        [
            X(-0.26 * h),
            0.56 * h
        ],
        [
            X(-0.33 * h),
            0.62 * h
        ]
    ];
    const px = -0.36 * h, py = 0.58 * h, pr = 0.085 * h;
    const pod = [
        [
            X(px + 0.05 * h),
            py + 0.06 * h
        ],
        [
            X(px - pr * 1.1),
            py + 0.02 * h
        ],
        [
            X(px - pr * 0.9),
            py - 0.08 * h
        ],
        [
            X(px + 0.01 * h),
            py - 0.06 * h
        ]
    ];
    const top = {
        c: [
            X(px - pr * 1.0),
            py - 0.03 * h
        ],
        rx: pr * 0.36,
        ry: pr * 1.0
    };
    return {
        h,
        sw,
        A,
        B,
        C,
        leafA,
        hem,
        leafB,
        fold,
        pod,
        top,
        ax: X(ax),
        ay,
        flip
    };
}
const limbPath = (g, pts, w0, w1)=>{
    for(let i = 1; i < pts.length; i++){
        const t0 = (i - 1) / (pts.length - 1), t1 = i / (pts.length - 1);
        const [a, b] = [
            pts[i - 1],
            pts[i]
        ];
        fillLimb(g, a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, b[0], b[1], w0 + (w1 - w0) * t0, w0 + (w1 - w0) * t1);
        g.beginPath();
        g.arc(b[0], b[1], (w0 + (w1 - w0) * t1) / 2, 0, Math.PI * 2);
        g.fill();
    }
};
export function witheredLotusOutline(G, name = 'witheredLotus') {
    return drawn(witheredLotusDraw(G), {
        w: G.h * 1.3,
        h: G.h * 1.05,
        name
    });
}
export function witheredLotusDraw(G) {
    return (g)=>{
        limbPath(g, G.A, G.sw * 1.15, G.sw * 0.8);
        limbPath(g, G.B, G.sw * 1.1, G.sw * 0.85);
        limbPath(g, G.C, G.sw * 1.1, G.sw * 0.8);
        poly(g, G.leafA);
        g.fill();
        poly(g, G.leafB);
        g.fill();
        poly(g, G.pod);
        g.fill();
        g.beginPath();
        g.ellipse(G.top.c[0], G.top.c[1], G.top.rx, G.top.ry, 0, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.ellipse(0, 0, G.h * 0.09, G.h * 0.03, 0, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.ellipse(G.ax, G.ay, G.h * 0.035, G.h * 0.035, 0, 0, Math.PI * 2);
        g.fill();
    };
}
export function paintWitheredLotus(G) {
    return (P)=>{
        const h = G.h;
        P.fill('#6a5230');
        P.felt(0.2);
        P.layer((g)=>{
            limbPath(g, G.A, G.sw * 0.5, G.sw * 0.35);
            limbPath(g, G.C, G.sw * 0.45, G.sw * 0.3);
        }, '#87683a', {
            lip: 0.4
        });
        P.layer((g)=>{
            poly(g, G.leafA);
            g.fill();
            g.beginPath();
            g.ellipse(G.ax, G.ay, G.h * 0.035, G.h * 0.035, 0, 0, Math.PI * 2);
            g.fill();
        }, '#a5803a', {
            lip: 0.6,
            shadow: 0.6
        });
        P.draw((g)=>{
            g.strokeStyle = '#5e4626';
            g.lineWidth = h * 0.014;
            for (const [x, y] of G.hem.filter((_, i)=>i % 2 === 1)){
                g.beginPath();
                g.moveTo(G.ax, G.ay - 0.02 * h);
                g.lineTo(G.ax + (x - G.ax) * 0.9, G.ay + (y - G.ay) * 0.9);
                g.stroke();
            }
        });
        P.layer((g)=>{
            const n = G.leafA.length, k = 6 + Math.floor(G.hem.length / 2);
            poly(g, [
                [
                    G.ax,
                    G.ay - 0.02 * h
                ],
                ...G.leafA.slice(k)
            ]);
            g.fill();
        }, '#8e6c36', {
            lip: 0,
            shadow: 0.3
        });
        P.layer((g)=>{
            poly(g, G.leafB);
            g.fill();
        }, '#8a6a3a', {
            lip: 0.6,
            shadow: 0.5
        });
        P.layer((g)=>{
            const [a, b] = G.fold;
            poly(g, [
                a,
                b,
                ...G.leafB.slice(4, 7).reverse()
            ]);
            g.fill();
        }, '#5e4626', {
            lip: 0.3,
            shadow: 0.4
        });
        P.layer((g)=>{
            poly(g, G.pod);
            g.fill();
        }, '#6e5a34', {
            lip: 0.5
        });
        P.layer((g)=>{
            g.beginPath();
            g.ellipse(G.top.c[0], G.top.c[1], G.top.rx, G.top.ry, 0, 0, Math.PI * 2);
            g.fill();
        }, '#a89060', {
            lip: 0.4,
            shadow: 0.4
        });
        P.draw((g)=>{
            g.fillStyle = '#3a2c1c';
            for(let k = 0; k < 4; k++){
                const y = G.top.c[1] + (k - 1.5) * G.top.ry * 0.42;
                g.beginPath();
                g.ellipse(G.top.c[0], y, G.top.rx * 0.32, G.top.ry * 0.11, 0, 0, Math.PI * 2);
                g.fill();
            }
        });
        P.innerShade(shade('#6a5230', -0.6), {
            alpha: 0.18,
            blurPx: 6
        });
    };
}
