import * as THREE from 'three';
import { rng } from 'papercraft/lib/paperkit-2d.js';
import { mix, tone, ngon, latticeHoles } from './build3c.js';
import { cut, cardOpts, fuse, facet, telescope, paintTile, paintUnder, tpTile } from './build3e.js';
export const WALLS = {
    0: {
        hw: 4.1,
        y: 3.0,
        t: 0.62,
        step: {
            x: -0.5,
            up: 0.58
        },
        seg: 0,
        wins: [
            [
                -2.25,
                1.95,
                24,
                false
            ],
            [
                0.7,
                1.75,
                8,
                true
            ],
            [
                2.85,
                1.75,
                4,
                true
            ]
        ]
    },
    2: {
        hw: 4.5,
        y: 3.15,
        t: 0.62,
        wave: 0.76,
        seg: 18,
        wins: [
            [
                -2.0,
                2.0,
                8,
                true
            ],
            [
                2.0,
                2.0,
                6,
                false
            ]
        ]
    },
    3: {
        hw: 5.15,
        y: 4.45,
        t: 0.75,
        seg: 0,
        wins: [
            [
                3.2,
                2.55,
                4,
                true
            ]
        ],
        moon: {
            x: -0.93,
            y: 2.16,
            r: 2.06
        }
    }
};
const CAP = {
    out: 0.4,
    rise: 0.52,
    under: 0.1,
    over: 0.22
}, RIDGE = {
    t: 0.24,
    h: 0.26,
    curl: 0.42
}, FOOT = {
    h: 0.5,
    out: 0.09
}, WIN = {
    r: 0.8,
    frame: 0.17,
    pitch: 0.36,
    bar: 0.085,
    t: 0.12
}, PPU = 30;
const topOf = (S)=>(x)=>S.y + (S.step && x < S.step.x ? S.step.up : 0) + (S.wave ? S.wave * Math.cos(Math.PI * x / S.hw) : 0);
export const wallHeight = (v)=>{
    const S = WALLS[v];
    return S.y + (S.step ? S.step.up : 0) + (S.wave || 0) + CAP.rise + RIDGE.h;
};
export const wallFoot = (v)=>[
        WALLS[v].hw + CAP.over,
        WALLS[v].t / 2 + CAP.out
    ];
export const isSolidWall = (k)=>/^gardenWallT[023]$/.test(k);
const winPoly = ([x, y, n])=>ngon(x, y, n === 4 ? WIN.r * 1.08 : WIN.r, n, n === 8 ? Math.PI / 8 : 0);
function bodyPts(S, y0) {
    const top = topOf(S), n = S.wave ? 36 : 1, up = [], low = [
        [
            -S.hw,
            y0
        ]
    ];
    if (S.moon) {
        const M = S.moon, a = Math.asin((y0 - M.y) / M.r), N = 40, a0 = Math.PI - a, a1 = a;
        for(let i = 0; i <= N; i++){
            const u = a0 + (a1 - a0) * i / N;
            low.push([
                M.x + M.r * Math.cos(u),
                M.y + M.r * Math.sin(u)
            ]);
        }
    }
    low.push([
        S.hw,
        y0
    ]);
    if (S.step) up.push([
        S.hw,
        S.y
    ], [
        S.step.x,
        S.y
    ], [
        S.step.x,
        S.y + S.step.up
    ], [
        -S.hw,
        S.y + S.step.up
    ]);
    else for(let i = n; i >= 0; i--){
        const x = -S.hw + 2 * S.hw * i / n;
        up.push([
            x,
            top(x)
        ]);
    }
    return [
        ...low,
        ...up
    ];
}
const paintBody = (PAL, S, seed)=>(P)=>{
        const { box } = P, wall = PAL.whiteWall, r = rng(1201 + seed * 17), top = topOf(S), brick = tone(PAL.tile, 1.28);
        P.gradient(tone(wall, 0.92), tone(wall, 1.0), 90);
        P.felt(0.14);
        for (const [n, a, k] of [
            [
                5,
                0.42,
                0.94
            ],
            [
                4,
                0.26,
                0.88
            ]
        ])P.layer((g)=>{
            for(let i = 0; i < n; i++){
                const w = 0.35 + r() * 0.6, x = -S.hw + r() * (2 * S.hw - w);
                g.fillRect(x, top(x) - S.y * (a + r() * 0.18), w, S.y);
            }
        }, tone(wall, k), {
            lip: 0,
            shadow: 0,
            depth: 0.12
        });
        P.layer((g)=>{
            g.beginPath();
            g.moveTo(-S.hw - 1, box.y1 + 1);
            for(let i = 0; i <= 120; i++){
                const x = -S.hw - 0.1 + (2 * S.hw + 0.2) * i / 120;
                g.lineTo(x, top(x) - 0.3);
            }
            g.lineTo(S.hw + 1, box.y1 + 1);
            g.closePath();
            g.fill();
        }, tone(wall, 0.7), {
            lip: 0,
            shadow: 0
        });
        const ring = (g, pts)=>{
            pts.forEach(([x, y], i)=>i ? g.lineTo(x, y) : g.moveTo(x, y));
            g.closePath();
        };
        P.layer((g)=>{
            g.beginPath();
            for (const w of S.wins){
                const k = 1 + WIN.frame / WIN.r;
                ring(g, winPoly(w).map(([x, y])=>[
                        w[0] + (x - w[0]) * k,
                        w[1] + (y - w[1]) * k
                    ]));
            }
            if (S.moon) {
                g.moveTo(S.moon.x + S.moon.r + 0.24, S.moon.y);
                g.arc(S.moon.x, S.moon.y, S.moon.r + 0.24, 0, Math.PI * 2);
            }
            g.fill();
        }, brick, {
            lip: 0.8,
            shadow: 0.8,
            depth: 0.5
        });
    };
const plain = (c)=>(P)=>{
        P.fill(c);
        P.felt(0.1);
    };
export function gardenWallSolid(PAL, paper, seed = 1, q = {}, v = 2) {
    const S = WALLS[v], base = cardOpts(paper, seed, {
        ppu: PPU,
        effects: 0,
        ...q
    }), K = `gw${v}:${base.pxPerUnit}:`, KS = `gw:${base.pxPerUnit}:`, g = new THREE.Group(), top = topOf(S), tile = tpTile(PAL), y0 = FOOT.h - 0.02;
    const put = (T, key, pts, o, z = 0)=>{
        const m = cut(key, pts, {
            ...base,
            back: 'mirror',
            contact: false,
            ...o
        });
        m.position.z = z;
        T.add(m);
        return m;
    };
    const B = new THREE.Group(), stone = tone(mix(PAL.stone, PAL.tile, 0.45), 0.95), gapAt = S.moon ? Math.sqrt(S.moon.r ** 2 - (S.moon.y - FOOT.h / 2) ** 2) : 0;
    for (const [a, b] of S.moon ? [
        [
            -S.hw - FOOT.out,
            S.moon.x - gapAt
        ],
        [
            S.moon.x + gapAt,
            S.hw + FOOT.out
        ]
    ] : [
        [
            -S.hw - FOOT.out,
            S.hw + FOOT.out
        ]
    ])put(B, `${K}foot${a.toFixed(1)}`, [
        [
            a,
            0
        ],
        [
            b,
            0
        ],
        [
            b,
            FOOT.h
        ],
        [
            a,
            FOOT.h
        ]
    ], {
        thickness: S.t + 2 * FOOT.out,
        edgeColor: tone(stone, 0.92),
        folds: [
            'bottom'
        ],
        paint: (P)=>{
            P.fill(stone);
            P.felt(0.16);
            P.draw((c)=>{
                c.strokeStyle = tone(stone, 0.7);
                c.lineWidth = 0.035;
                for(let x = a + 0.9; x < b - 0.2; x += 1.1){
                    c.beginPath();
                    c.moveTo(x, 0);
                    c.lineTo(x, FOOT.h);
                    c.stroke();
                }
            });
        }
    });
    g.add(fuse(B));
    const W = new THREE.Group(), wins = S.wins.map(winPoly);
    put(W, `${K}body`, bodyPts(S, y0), {
        thickness: S.t,
        holes: wins,
        edgeColor: tone(PAL.whiteWall, 0.8),
        paint: paintBody(PAL, S, v)
    });
    const strip = (x0, y0_, x1, y1, w, c, key)=>{
        const len = Math.hypot(x1 - x0, y1 - y0_), G = new THREE.Group(), m = cut(`${KS}${key}${len.toFixed(2)}`, [
            [
                0,
                -w / 2
            ],
            [
                len,
                -w / 2
            ],
            [
                len,
                w / 2
            ],
            [
                0,
                w / 2
            ]
        ], {
            ...base,
            back: 'mirror',
            contact: false,
            thickness: 0.02,
            paint: plain(c)
        });
        m.rotation.x = -Math.PI / 2;
        G.position.set(x0, y0_, 0);
        G.rotation.z = Math.atan2(y1 - y0_, x1 - x0);
        G.add(m);
        W.add(G);
    };
    const wallEnd = tone(PAL.whiteWall, 0.9), brickIn = tone(PAL.tile, 1.28), ins = 0.012;
    for (const s of [
        -1,
        1
    ])strip(s * (S.hw + ins), y0, s * (S.hw + ins), top(s * S.hw), S.t, wallEnd, 'end');
    if (S.step) strip(S.step.x + ins, S.y, S.step.x + ins, S.y + S.step.up, S.t, wallEnd, 'stp');
    const ringIn = (pts, c, shut)=>pts.forEach((p, i)=>{
            const q = pts[(i + 1) % pts.length];
            if (i < pts.length - 1 || shut) strip(p[0], p[1], q[0], q[1], S.t - 0.02, c, 'in');
        });
    wins.forEach((p, i)=>ringIn(p.map(([x, y])=>[
                S.wins[i][0] + (x - S.wins[i][0]) * 0.985,
                S.wins[i][1] + (y - S.wins[i][1]) * 0.985
            ]), brickIn, true));
    if (S.moon) {
        const M = S.moon, r = M.r - ins, a = Math.asin(Math.max(-1, (0.05 - M.y) / r)), N = 36;
        ringIn(Array.from({
            length: N + 1
        }, (_, i)=>{
            const u = a + (Math.PI - 2 * a) * i / N;
            return [
                M.x + r * Math.cos(u),
                M.y + r * Math.sin(u)
            ];
        }), brickIn, false);
    }
    S.wins.forEach((w, i)=>put(W, `${K}lat${i}`, wins[i].map(([x, y])=>[
                w[0] + (x - w[0]) * 1.04,
                w[1] + (y - w[1]) * 1.04
            ]), {
            thickness: WIN.t,
            holes: latticeHoles(wins[i], w[0], w[1], {
                diag: w[3],
                pitch: WIN.pitch,
                bar: WIN.bar
            }),
            edgeColor: tone(tile, 0.75),
            paint: plain(tone(PAL.tile, 1.05))
        }));
    const zEave = S.t / 2 + CAP.out, runs = S.step ? [
        [
            -S.hw - CAP.over,
            S.step.x + CAP.over * 0.6,
            1
        ],
        [
            S.step.x,
            S.hw + CAP.over,
            1
        ]
    ] : [
        [
            -S.hw - CAP.over,
            S.hw + CAP.over,
            S.seg || 1
        ]
    ];
    runs.forEach(([a, b, n], ri)=>{
        const w = (b - a) / n, hAt = (x)=>S.step ? S.y + (ri ? 0 : S.step.up) : top(Math.max(-S.hw, Math.min(S.hw, x)));
        for(let i = 0; i < n; i++){
            const x0 = a + i * w, x1 = x0 + w, m = (hAt(x1) - hAt(x0)) / w, G = new THREE.Group(), xc = (x0 + x1) / 2;
            G.matrixAutoUpdate = false;
            G.matrix.set(1, 0, 0, xc, m, 1, 0, (hAt(x0) + hAt(x1)) / 2, 0, 0, 1, 0, 0, 0, 0, 1);
            for (const r of [
                0,
                Math.PI
            ])G.add(facet(r, w / 2 + 0.004, zEave, -CAP.under, w / 2 + 0.004, RIDGE.t * 0.3, CAP.rise, (pts)=>cut(`${KS}cap${w.toFixed(3)}`, pts, {
                    ...base,
                    paint: paintTile(PAL, 0, 2, w > 0.4),
                    back: paintUnder(PAL),
                    contact: false
                })));
            W.add(G);
        }
        for (const s of [
            0,
            1
        ]){
            const x = s ? b - 0.06 : a + 0.06, e = put(W, `${KS}gable${S.t}`, [
                [
                    -zEave + 0.08,
                    -CAP.under + 0.04
                ],
                [
                    zEave - 0.08,
                    -CAP.under + 0.04
                ],
                [
                    0.04,
                    CAP.rise
                ],
                [
                    -0.04,
                    CAP.rise
                ]
            ], {
                edgeColor: tone(tile, 0.7),
                paint: plain(tone(PAL.whiteWall, 0.82))
            });
            e.rotation.y = Math.PI / 2;
            e.position.set(x, hAt(x), 0);
        }
        const N = Math.max(1, n), up = [], lo = [], yR = (x)=>hAt(x) + CAP.rise - 0.08;
        for(let i = 0; i <= N; i++){
            const x = a + (b - a) * i / N;
            lo.push([
                x,
                yR(x)
            ]);
            up.push([
                x,
                yR(x) + RIDGE.h + 0.08
            ]);
        }
        const c = RIDGE.curl, ya = up[0][1], yb = up[N][1];
        up[0] = [
            a + 0.5,
            S.wave ? yR(a + 0.5) + RIDGE.h + 0.08 : ya
        ];
        up[N] = [
            b - 0.5,
            S.wave ? yR(b - 0.5) + RIDGE.h + 0.08 : yb
        ];
        const inner = up.filter(([x])=>x > a + 0.49 && x < b - 0.49);
        put(W, `${K}ridge${ri}`, [
            ...lo,
            [
                b + 0.2,
                yb - 0.05
            ],
            [
                b + 0.3,
                yb + c * 0.8
            ],
            [
                b + 0.12,
                yb + c
            ],
            [
                b - 0.02,
                yb + c * 0.35
            ],
            ...inner.reverse(),
            [
                a + 0.02,
                ya + c * 0.35
            ],
            [
                a - 0.12,
                ya + c
            ],
            [
                a - 0.3,
                ya + c * 0.8
            ],
            [
                a - 0.2,
                ya - 0.05
            ]
        ], {
            thickness: RIDGE.t,
            edgeColor: tone(tile, 1.1),
            paint: plain(tone(tile, 0.84))
        });
    });
    g.add(fuse(W));
    telescope(g, [
        {
            G: g.children[0],
            h: 0,
            full: FOOT.h
        },
        {
            G: g.children[1],
            h: wallHeight(v),
            full: wallHeight(v) + 0.5
        }
    ]);
    g.userData.foot = {
        len: 2 * wallFoot(v)[0],
        width: 2 * wallFoot(v)[1]
    };
    g.userData.stages = [
        {
            h: 0,
            full: FOOT.h
        },
        {
            h: wallHeight(v),
            full: wallHeight(v) + 0.5
        }
    ];
    return g;
}
