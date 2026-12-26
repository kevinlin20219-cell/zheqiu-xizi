import * as THREE from 'three';
import { rng } from 'papercraft/lib/paperkit-2d.js';
import { mix, tone, glyphs } from './build3c.js';
import { cut, fuse, facet, rectRing, ringFacets, flatPoly, stoneBase, latheMesh, telescope, hipSkirt, hipGable, paintLfBase, paintDeck, tpTile, tpWood, lfPaper, lfLattice, glowCut, GLOW } from './build3e.js';
import { opt, rect, plain, stoneC, posts, beamPaint, plaque, done } from './isle.js';
export const ISLET = {
    huxin: {
        base: {
            hw: 5.3,
            hd: 5.3,
            h: 0.75,
            stepW: 3.2,
            steps: 2,
            run: 0.45
        },
        ring: 4.5,
        cols: 4,
        rad: 0.19,
        h: 4.3,
        core: 3.3,
        eave: {
            out: 1.15,
            drop: 0.3,
            inset: 1.35,
            lift: 0.5,
            pow: 4
        },
        skirt: 1.15,
        drum: [
            3.15,
            1.6
        ],
        roof: {
            out: 1.05,
            drop: 0.25,
            inset: 0.45,
            hip: 0.6,
            gable: 2.0,
            over: 0.25,
            lift: 0.52,
            pow: 4,
            horn: 0.85
        },
        glaze: 0.68,
        text: '湖心亭'
    },
    paifang: {
        cols: [
            1.55,
            3.3
        ],
        half: 0.23,
        plinth: [
            0.42,
            0.62,
            0.95
        ],
        tall: [
            5.0,
            3.75
        ],
        mid: [
            3.7,
            0.4,
            4.75,
            0.34
        ],
        side: [
            2.75,
            0.34,
            3.45,
            0.28
        ],
        cap: {
            out: 0.55,
            rise: 0.62
        },
        text: '湖心亭'
    },
    chonger: {
        foot: [
            2.5,
            0.5,
            1.3
        ],
        slab: [
            1.8,
            3.1,
            0.44
        ],
        round: 0.32,
        text: '虫二'
    },
    yiyun: {
        n: 6,
        base: {
            r: 3.1,
            h: 0.4
        },
        col: {
            r: 2.5,
            rad: 0.17,
            h: 4.0
        },
        hat: [
            [
                3.95,
                -0.45
            ],
            [
                2.55,
                0.75
            ],
            [
                1.2,
                1.75
            ],
            [
                0.06,
                2.5
            ]
        ],
        sides: 12,
        text: '憶芸亭'
    },
    yunshui: {
        base: {
            hw: 5.5,
            hd: 3.4,
            h: 0.4,
            stepW: 2.6,
            steps: 1,
            run: 0.4
        },
        hall: {
            hw: 4.4,
            hd: 1.9,
            h: 4.1
        },
        bays: 5,
        back: 0.55,
        porch: 1.25,
        roof: {
            out: 0.95,
            drop: 0.45,
            rise: 2.5,
            ridge: 3.0
        },
        text: '雲水居'
    },
    maoshe: {
        base: {
            hw: 2.8,
            hd: 2.4,
            h: 0.25
        },
        hall: {
            hw: 2.2,
            hd: 1.7,
            h: 3.9
        },
        bays: 2,
        back: 0,
        porch: 0,
        roof: {
            out: 0.75,
            drop: 0.4,
            rise: 1.9,
            ridge: 1.1
        }
    },
    huanbi: {
        face: [
            [
                -2.0,
                0
            ],
            [
                2.05,
                0
            ],
            [
                2.25,
                0.9
            ],
            [
                1.95,
                1.75
            ],
            [
                1.35,
                2.55
            ],
            [
                0.45,
                2.75
            ],
            [
                -0.5,
                2.5
            ],
            [
                -1.4,
                2.65
            ],
            [
                -2.05,
                1.85
            ],
            [
                -2.25,
                0.8
            ]
        ],
        t: 0.95,
        rocks: [
            [
                -2.5,
                0.3,
                0.85,
                1.7
            ],
            [
                2.5,
                -0.1,
                0.95,
                2.1
            ],
            [
                0.9,
                -1.1,
                1.0,
                3.3
            ],
            [
                -1.0,
                -1.1,
                0.9,
                2.9
            ],
            [
                1.5,
                1.05,
                0.5,
                0.8
            ]
        ],
        text: '阮墩環碧'
    }
};
const RIDGE = {
    h: 0.36,
    owl: 0.7,
    pearl: 0.17,
    thick: 0.26,
    pearlTone: 0.75
}, HORN = [
    0.68,
    0.7
];
const straw = (PAL)=>mix(mix(PAL.ochre, PAL.gamboge, 0.5), PAL.stone, 0.52), bark = (PAL)=>mix(PAL.ochre, PAL.tile, 0.55), cane = (PAL)=>mix(PAL.moss, PAL.gamboge, 0.5);
function lattices(P, PAL, x0, x1, y0, y1, n, { skirt = 0.28, wood, lit = 1 } = {}) {
    const bw = (x1 - x0) / n, h = y1 - y0, yb = y0 + h * skirt, ls = [];
    for(let i = 0; i < n; i++){
        const a = x0 + i * bw + 0.09, w = bw - 0.18;
        P.layer((g)=>g.fillRect(a, y0, w, h), wood, {
            lip: 0.6,
            shadow: 0.8,
            depth: 0.5
        });
        const b = a + 0.1, v = w - 0.2;
        P.layer((g)=>g.fillRect(b, yb, v, y1 - yb - 0.1), lfPaper(PAL), {
            lip: 0,
            shadow: 0.4,
            depth: 0.2
        });
        for(let k = 1; k < 3; k++)ls.push([
            b + v * k / 3,
            yb,
            b + v * k / 3,
            y1 - 0.1
        ]);
        const m = Math.max(2, Math.round((y1 - yb) / 0.55));
        for(let k = 1; k < m; k++)ls.push([
            b,
            yb + (y1 - 0.1 - yb) * k / m,
            b + v,
            yb + (y1 - 0.1 - yb) * k / m
        ]);
        if (skirt) P.layer((g)=>g.fillRect(b, y0 + 0.1, v, h * skirt - 0.2), tone(wood, 1.35), {
            lip: 0.4,
            shadow: 0.4,
            depth: 0.2
        });
    }
    P.glow((g)=>{
        g.globalAlpha = GLOW.win * lit;
        for(let i = 0; i < n; i++)g.fillRect(x0 + i * bw + 0.19, yb, bw - 0.38, y1 - yb - 0.1);
        glowCut(g, ls);
    });
    P.draw((g)=>{
        g.strokeStyle = lfLattice(PAL);
        g.lineWidth = 0.06;
        for (const [a, b, c, d] of ls){
            g.beginPath();
            g.moveTo(a, b);
            g.lineTo(c, d);
            g.stroke();
        }
    });
}
const thatch = (c, rows, seed)=>(P)=>{
        const { box } = P, r = rng(seed), h = box.h / rows;
        P.fill(tone(c, 0.72));
        for(let k = 0; k < rows; k++)P.layer((g)=>{
            const y = box.y0 + k * h, n = Math.ceil(box.w / 0.34);
            g.beginPath();
            g.moveTo(box.x0 - 1, box.y1 + 1);
            g.lineTo(box.x0 - 1, y);
            for(let i = 0; i <= n; i++){
                const x = box.x0 + i * 0.34;
                g.lineTo(x, y + r() * 0.2);
                g.lineTo(x + 0.17, y + 0.12 + r() * 0.24);
            }
            g.lineTo(box.x1 + 1, box.y1 + 1);
            g.closePath();
            g.fill();
        }, tone(c, [
            0.9,
            1.08,
            0.98
        ][k % 3]), {
            lip: 0.9,
            shadow: 1.2,
            depth: 1.0
        });
        P.draw((g)=>{
            for(let i = 0; i < box.w * box.h * 9; i++){
                const x = box.x0 + r() * box.w, y = box.y0 + r() * box.h;
                g.strokeStyle = tone(c, r() < 0.5 ? 0.7 : 1.22);
                g.globalAlpha = 0.55;
                g.lineWidth = 0.035;
                g.beginPath();
                g.moveTo(x, y);
                g.lineTo(x + (r() - 0.5) * 0.08, y + 0.25 + r() * 0.4);
                g.stroke();
            }
            g.globalAlpha = 1;
        });
    };
const caneWall = (PAL, bays, kind)=>(P)=>{
        const { box } = P, c = cane(PAL), r = rng(71 + bays), n = Math.round(box.w / 0.3), w = box.w / n;
        P.fill(tone(c, 0.6));
        P.layer((g)=>{
            for(let i = 0; i < n; i++)g.fillRect(box.x0 + i * w + 0.03, box.y0 - 1, w - 0.06, box.h + 2);
        }, tone(c, 1.0), {
            lip: 0.6,
            shadow: 0.6,
            depth: 0.4
        });
        P.draw((g)=>{
            g.fillStyle = tone(c, 0.7);
            for(let i = 0; i < n; i++)for(let y = box.y0 + r() * 0.9; y < box.y1; y += 0.85 + r() * 0.3)g.fillRect(box.x0 + i * w + 0.03, y, w - 0.06, 0.06);
        });
        P.layer((g)=>g.fillRect(box.x0 - 1, box.y1 - 0.32, box.w + 2, 1.5), tone(bark(PAL), 0.9), {
            lip: 0.6,
            shadow: 0.7,
            depth: 0.4
        });
        const bw = box.w / bays, wood = tpWood(PAL);
        for(let i = 0; i < bays; i++){
            const x = box.x0 + bw * i, door = kind === 'front' && i === Math.floor((bays - 1) / 2);
            if (kind === 'side' && i) continue;
            if (door) lattices(P, PAL, x + 0.18, x + bw - 0.18, box.y0 + 0.02, box.y0 + 3.4, bw > 1.9 ? 2 : 1, {
                wood,
                skirt: 0.35,
                lit: 1
            });
            else lattices(P, PAL, x + bw * 0.16, x + bw * 0.84, box.y0 + box.h * 0.36, box.y0 + box.h * 0.8, 1, {
                wood,
                skirt: 0,
                lit: [
                    0.85,
                    0.6,
                    1
                ][i % 3]
            });
        }
    };
const stoneSide = (m, c)=>{
    const a = m.material;
    if (!a[1].userData.stoneSide) {
        a[1] = a[1].clone();
        a[1].color.set(c);
        a[1].userData.stoneSide = true;
    }
    return m;
};
function twin(T, key, pts0, t, o, at) {
    const even = pts0.every(([x, y])=>pts0.some(([a, b])=>Math.abs(a + x) < 0.01 && Math.abs(b - y) < 0.01));
    for (const s of [
        1,
        -1
    ]){
        const flip = s < 0 && !even, pts = flip ? pts0.map(([x, y])=>[
                -x,
                y
            ]).reverse() : pts0, m = stoneSide(cut(flip ? key + ':b' : key, pts, {
            ...o,
            thickness: t / 2,
            contact: false,
            folds: [],
            back: 'kraft'
        }), o.edgeColor), G = new THREE.Group();
        m.position.z = t / 4;
        G.add(m);
        if (s < 0) G.rotation.y = Math.PI;
        G.position.set(...at);
        T.add(G);
    }
}
const carve = (PAL, text, { x0, x1, y0, y1, size, color, vertical = false })=>(g)=>{
        g.fillStyle = color;
        g.font = `700 ${size}px "Kaiti SC", "STKaiti", serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        const n = text.length;
        [
            ...text
        ].forEach((ch, i)=>{
            g.save();
            const u = (i + 0.5) / n;
            g.translate(vertical ? (x0 + x1) / 2 : x0 + (x1 - x0) * u, vertical ? y1 - (y1 - y0) * u : (y0 + y1) / 2);
            g.scale(1, -1);
            g.fillText(ch, 0, 0);
            g.restore();
        });
    };
export function isletHuxin(PAL, paper, seed = 1, q = {}) {
    const S = ISLET.huxin, base = opt(paper, seed, q), K = `islet:hx:${base.pxPerUnit}:`, g = new THREE.Group(), B = new THREE.Group(), M = new THREE.Group(), U = new THREE.Group(), gold = tone(mix(PAL.gamboge, PAL.ochre, 0.34), S.glaze), GP = {
        ...PAL,
        tile: gold,
        waterDeep: gold
    }, wood = tone(PAL.pillar, 0.82);
    stoneBase(B, PAL, base, `${K}b:`, S.base);
    const at = [], r = S.ring, n = S.cols - 1;
    for(let k = 0; k < 4; k++)for(let i = 0; i < n; i++){
        const u = -r + 2 * r * i / n;
        at.push([
            [
                u,
                r
            ],
            [
                r,
                -u
            ],
            [
                -u,
                -r
            ],
            [
                -r,
                u
            ]
        ][k]);
    }
    posts(M, PAL, S.rad, S.h, at);
    M.add(rectRing(S.core, S.core, 0, S.core, S.core, S.h, (pts)=>cut(`${K}core`, pts, {
            ...base,
            back: 'kraft',
            folds: [
                'bottom'
            ],
            paint: (P)=>{
                P.fill(tone(PAL.pillar, 0.78));
                P.felt(0.12);
                lattices(P, PAL, P.box.x0 + 0.12, P.box.x1 - 0.12, 0.12, S.h - 0.75, 6, {
                    wood
                });
                P.layer((g2)=>g2.fillRect(P.box.x0 - 1, S.h - 0.5, P.box.w + 2, 0.26), mix(PAL.jade, PAL.water, 0.25), {
                    lip: 0.4,
                    shadow: 0.4,
                    depth: 0.3
                });
            }
        })));
    M.add(rectRing(r, r, S.h - 0.75, r, r, S.h, (pts)=>cut(`${K}bm`, pts, {
            ...base,
            contact: false,
            back: 'mirror',
            paint: beamPaint(PAL)
        })));
    hipSkirt(M, GP, base, `${K}e:`, r, r, S.h, S.eave, S.skirt, HORN);
    {
        const e = r + S.eave.out - 0.3, y = S.h - S.eave.drop + S.eave.lift - 0.3;
        for (const [sx, sz] of [
            [
                1,
                1
            ],
            [
                1,
                -1
            ],
            [
                -1,
                1
            ],
            [
                -1,
                -1
            ]
        ]){
            const b = latheMesh([
                [
                    0.02,
                    0.34
                ],
                [
                    0.1,
                    0.26
                ],
                [
                    0.13,
                    0.06
                ],
                [
                    0.18,
                    0
                ],
                [
                    0.001,
                    0.02
                ]
            ], tone(PAL.gamboge, 0.9), 10);
            b.position.set(sx * e, y - 0.3, sz * e);
            M.add(b);
        }
    }
    const [dw, dh] = S.drum;
    U.add(rectRing(dw, dw, -0.15, dw, dw, dh, (pts)=>cut(`${K}drum`, pts, {
            ...base,
            back: 'kraft',
            contact: false,
            paint: (P)=>{
                P.fill(tone(PAL.pillar, 0.82));
                lattices(P, PAL, P.box.x0 + 0.1, P.box.x1 - 0.1, 0.35, P.box.y1 - 0.3, 6, {
                    wood,
                    skirt: 0,
                    lit: 0.8
                });
            }
        })));
    const top = hipGable(U, GP, base, `${K}r:`, dw, dw, dh, S.roof, RIDGE, HORN), pl = plaque(PAL, base, K, S.text, 2.7, 0.92);
    pl.position.set(0, 0.42, dw + 0.1);
    pl.rotation.x = 0.1;
    U.add(pl);
    for (const G of [
        B,
        M,
        U
    ])g.add(fuse(G));
    const hm = S.h + S.skirt;
    telescope(g, [
        {
            G: B,
            h: S.base.h,
            full: S.base.h
        },
        {
            G: M,
            h: hm,
            full: hm + 0.2
        },
        {
            G: U,
            h: top,
            full: top + 0.3
        }
    ]);
    return done(g, {
        len: 2 * S.base.hw,
        width: 2 * S.base.hd
    });
}
function stoneCap(T, PAL, base, K, hw, y, C) {
    for (const a of [
        0,
        Math.PI
    ])T.add(facet(a, hw + 0.3, C.out, y, hw + 0.05, 0.05, y + C.rise, (pts)=>cut(`${K}cap${hw}`, pts, {
            ...base,
            contact: false,
            back: 'mirror',
            paint: (P)=>{
                const c = tone(mix(PAL.stone, PAL.tile, 0.45), 1.02);
                P.fill(tone(c, 0.82));
                P.layer((g)=>{
                    for(let x = P.box.x0; x < P.box.x1; x += 0.3)g.fillRect(x, P.box.y0 - 1, 0.13, P.box.h + 2);
                }, tone(c, 1.25), {
                    lip: 0.5,
                    shadow: 0.6,
                    depth: 0.4
                });
            }
        }), {
        lift: 0.16,
        pow: 4
    }));
    for (const s of [
        1,
        -1
    ]){
        const e = cut(`${K}end`, [
            [
                -C.out,
                0
            ],
            [
                C.out,
                0
            ],
            [
                0,
                C.rise
            ]
        ], {
            ...base,
            thickness: 0.1,
            contact: false,
            folds: [],
            back: 'mirror',
            paint: plain(tone(PAL.stone, 0.86))
        });
        e.rotation.y = Math.PI / 2;
        e.position.set(s * (hw + 0.12), y, 0);
        T.add(e);
    }
    const rg = cut(`${K}rg${hw}`, [
        [
            -hw - 0.2,
            0
        ],
        [
            hw + 0.2,
            0
        ],
        [
            hw + 0.42,
            0.42
        ],
        [
            hw + 0.05,
            0.24
        ],
        [
            -hw - 0.05,
            0.24
        ],
        [
            -hw - 0.42,
            0.42
        ]
    ], {
        ...base,
        thickness: 0.2,
        contact: false,
        folds: [],
        back: 'mirror',
        edgeColor: tone(PAL.stone, 1.05),
        paint: plain(tone(mix(PAL.stone, PAL.tile, 0.4), 0.92))
    });
    rg.position.y = y + C.rise - 0.08;
    T.add(rg);
}
export function isletPaifang(PAL, paper, seed = 1, q = {}) {
    const S = ISLET.paifang, base = opt(paper, seed, q), K = `islet:pf:${base.pxPerUnit}:`, g = new THREE.Group(), T = new THREE.Group(), c = stoneC(PAL), [ci, co] = S.cols, [pw, pd, ph] = S.plinth, h = S.half, ts = (k)=>plain(tone(c, k));
    const slab = (key, w, hh, t, x, y, k)=>{
        const m = stoneSide(cut(`${K}${key}`, rect(w, hh), {
            ...base,
            thickness: t,
            contact: false,
            folds: [],
            back: 'mirror',
            edgeColor: tone(c, 0.94),
            paint: ts(k)
        }), tone(c, 0.94));
        m.position.set(x, y, 0);
        T.add(m);
    };
    for (const x of [
        -co,
        -ci,
        ci,
        co
    ]){
        const H = Math.abs(x) === ci ? S.tall[0] : S.tall[1], C = new THREE.Group();
        C.position.x = x;
        C.add(rectRing(h, h, 0, h, h, H, (pts)=>cut(`${K}col${H}`, pts, {
                ...base,
                contact: false,
                back: 'kraft',
                folds: [
                    'bottom'
                ],
                paint: (P)=>{
                    P.gradient(tone(c, 0.82), tone(c, 1.02), 90);
                    P.felt(0.2);
                }
            })));
        for (const s of [
            1,
            -1
        ]){
            const m = stoneSide(cut(`${K}pl`, [
                [
                    -pd,
                    0
                ],
                [
                    pd,
                    0
                ],
                [
                    pd * 0.86,
                    ph * 0.62
                ],
                [
                    pd * 0.4,
                    ph
                ],
                [
                    -pd * 0.4,
                    ph
                ],
                [
                    -pd * 0.86,
                    ph * 0.62
                ]
            ], {
                ...base,
                thickness: 0.16,
                contact: false,
                folds: [
                    'bottom'
                ],
                back: 'mirror',
                edgeColor: tone(c, 1.0),
                paint: ts(0.9)
            }), tone(c, 0.92));
            m.rotation.y = Math.PI / 2;
            m.position.x = s * (pw - 0.1);
            C.add(m);
        }
        T.add(C);
    }
    const [my, mh, uy, uh] = S.mid, [sy, sh, vy, vh] = S.side, sw = co - ci, sx = (co + ci) / 2;
    slab('mb', 2 * ci + 0.2, mh, 0.42, 0, my, 0.95);
    slab('mu', 2 * ci + 0.7, uh, 0.46, 0, uy, 1.02);
    for (const s of [
        1,
        -1
    ]){
        slab('sb', sw + 0.1, sh, 0.36, s * sx, sy, 0.93);
        slab('su', sw + 0.35, vh, 0.4, s * sx, vy, 1.0);
        slab('sp', sw - 0.3, vy - sy - sh, 0.16, s * sx, sy + sh, 0.8);
    }
    const w = 2 * ci - 0.3, bh = uy - my - mh;
    twin(T, `${K}board`, rect(w, bh), 0.24, {
        ...base,
        pxPerUnit: 40,
        edgeColor: tone(c, 0.9),
        paint: (P)=>{
            P.fill(tone(c, 1.12));
            P.felt(0.2);
            P.draw((g2)=>{
                g2.strokeStyle = tone(c, 0.66);
                g2.lineWidth = 0.05;
                g2.strokeRect(-w / 2 + 0.08, 0.07, w - 0.16, bh - 0.14);
            });
            P.draw(carve(PAL, S.text, {
                x0: -w / 2 + 0.2,
                x1: w / 2 - 0.2,
                y0: 0,
                y1: bh,
                size: 0.56,
                color: PAL.ink
            }));
        }
    }, [
        0,
        my + mh,
        0
    ]);
    stoneCap(T, PAL, base, K, ci + 0.35, uy + uh, S.cap);
    for (const s of [
        1,
        -1
    ]){
        const E = new THREE.Group();
        stoneCap(E, PAL, base, K, sw / 2 + 0.05, vy + vh, {
            out: S.cap.out * 0.85,
            rise: S.cap.rise * 0.8
        });
        E.position.x = s * (sx + 0.1);
        T.add(E);
    }
    g.add(fuse(T));
    const H = islet.paifang();
    telescope(g, [
        {
            G: T,
            h: H,
            full: H
        }
    ], 0.06, 0.3, 0.9);
    return done(g, {
        len: 2 * co + 1,
        width: 2 * pd
    });
}
export function isletChonger(PAL, paper, seed = 1, q = {}) {
    const S = ISLET.chonger, base = opt(paper, seed, q), g = new THREE.Group(), T = new THREE.Group(), c = tone(mix(PAL.stone, PAL.page, 0.4), 1.0), [fw, fh, ft] = S.foot, [w, h, t] = S.slab, R = S.round;
    T.add(rectRing(fw / 2, ft / 2, 0, fw / 2 - 0.08, ft / 2 - 0.08, fh, (pts, k, s)=>cut(`islet:cf${s}`, pts, {
            ...base,
            contact: false,
            back: 'kraft',
            folds: [
                'bottom'
            ],
            paint: plain(tone(PAL.stone, 0.9))
        })));
    {
        const m = cut('islet:cft', [
            [
                -fw / 2 + 0.08,
                -ft / 2 + 0.08
            ],
            [
                fw / 2 - 0.08,
                -ft / 2 + 0.08
            ],
            [
                fw / 2 - 0.08,
                ft / 2 - 0.08
            ],
            [
                -fw / 2 + 0.08,
                ft / 2 - 0.08
            ]
        ], {
            ...base,
            contact: false,
            back: 'kraft',
            paint: plain(tone(PAL.stone, 1.04))
        });
        m.rotation.x = -Math.PI / 2;
        m.position.y = fh;
        T.add(m);
    }
    twin(T, 'islet:chonger', [
        [
            -w / 2,
            0
        ],
        [
            w / 2,
            0
        ],
        [
            w / 2,
            h - R
        ],
        [
            w / 2 - R,
            h
        ],
        [
            -w / 2 + R,
            h
        ],
        [
            -w / 2,
            h - R
        ]
    ], t, {
        ...base,
        pxPerUnit: 40,
        edgeColor: tone(c, 0.86),
        paint: (P)=>{
            P.fill(c);
            P.felt(0.22);
            P.layer((g2)=>g2.fillRect(-w / 2 + 0.16, 0.18, w - 0.32, h - 0.5), tone(c, 0.9), {
                lip: 0.4,
                shadow: 0.4,
                depth: 0.3
            });
            P.draw(carve(PAL, S.text, {
                x0: -w / 2,
                x1: w / 2,
                y0: 0.25,
                y1: h - 0.35,
                size: 1.16,
                color: PAL.cinnabar,
                vertical: true
            }));
        }
    }, [
        0,
        fh,
        0
    ]);
    g.add(fuse(T));
    telescope(g, [
        {
            G: T,
            h: fh + h,
            full: fh + h
        }
    ], 0.06, 0.3, 0.9);
    return done(g, {
        len: fw,
        width: ft
    });
}
export function isletYiyun(PAL, paper, seed = 1, q = {}) {
    const S = ISLET.yiyun, base = opt(paper, seed, q), K = `islet:yy:${base.pxPerUnit}:`, g = new THREE.Group(), B = new THREE.Group(), U = new THREE.Group(), n = S.n, C = S.col, bk = bark(PAL), pal = {
        ...PAL,
        pillar: tone(bk, 1.15)
    }, half = Math.PI / n;
    B.add(ringFacets(n, S.base.r, 0, S.base.r, S.base.h, (pts)=>cut(`${K}b`, pts, {
            ...base,
            paint: paintLfBase(PAL),
            back: 'kraft',
            folds: [
                'bottom'
            ]
        })));
    {
        const d = cut(`${K}d`, flatPoly(n, S.base.r), {
            ...base,
            contact: false,
            paint: paintDeck(PAL, 0.9),
            back: 'kraft'
        });
        d.rotation.x = -Math.PI / 2;
        d.position.y = S.base.h + 0.01;
        B.add(d);
    }
    posts(U, pal, C.rad, C.h, Array.from({
        length: n
    }, (_, k)=>{
        const a = half + k * 2 * Math.PI / n;
        return [
            Math.sin(a) * C.r,
            Math.cos(a) * C.r
        ];
    }));
    U.add(ringFacets(n, C.r, C.h - 0.85, C.r, C.h - 0.4, (pts)=>cut(`${K}bm`, pts, {
            ...base,
            contact: false,
            back: 'mirror',
            paint: plain(tone(bk, 0.95))
        })));
    for(let k = 1; k < n; k++){
        if (k === 3) continue;
        U.add(ringFacetOne(k, n, C.r, 0.62, (pts)=>cut(`${K}seat`, pts, {
                ...base,
                contact: false,
                back: 'mirror',
                paint: plain(tone(bk, 1.05))
            })));
    }
    S.hat.slice(0, -1).forEach(([ra, ya], k)=>{
        const [rb, yb] = S.hat[k + 1];
        U.add(ringFacets(S.sides, ra, C.h + ya, rb, C.h + yb, (pts)=>cut(`${K}hat${k}`, pts, {
                ...base,
                contact: false,
                back: 'kraft',
                paint: thatch(mix(bk, PAL.ochre, 0.22), k ? 2 : 3, 31 + k)
            })));
    });
    U.add(ringFacets(S.sides, S.hat[0][0] - 0.12, C.h + S.hat[0][1] - 0.2, S.hat[0][0], C.h + S.hat[0][1] + 0.04, (pts)=>cut(`${K}rim`, pts, {
            ...base,
            contact: false,
            back: 'mirror',
            paint: plain(tone(bk, 0.8))
        })));
    const yt = C.h + S.hat[S.hat.length - 1][1];
    U.add(latheMesh([
        [
            0.34,
            yt - 0.28
        ],
        [
            0.3,
            yt
        ],
        [
            0.12,
            yt + 0.12
        ],
        [
            0.16,
            yt + 0.34
        ],
        [
            0.001,
            yt + 0.5
        ]
    ], tone(bk, 0.9), 12));
    const pl = plaque(PAL, base, K, S.text, 1.9, 0.66);
    pl.position.set(0, C.h - 1.35, C.r * Math.cos(half) + 0.22);
    U.add(pl);
    g.add(fuse(B));
    g.add(fuse(U));
    const H = yt + 0.5;
    telescope(g, [
        {
            G: B,
            h: S.base.h,
            full: S.base.h
        },
        {
            G: U,
            h: H,
            full: H
        }
    ]);
    return done(g, {
        len: 2 * S.base.r,
        width: 2 * S.base.r
    });
}
const ringFacetOne = (k, n, r, h, make)=>{
    const a = Math.PI / n;
    return facet(k * 2 * Math.PI / n, r * Math.sin(a) - 0.15, r * Math.cos(a), 0, r * Math.sin(a) - 0.15, r * Math.cos(a), h, make);
};
function caneHouse(PAL, paper, seed, q, id) {
    const S = ISLET[id], base = opt(paper, seed, q), K = `islet:${id}:${base.pxPerUnit}:`, g = new THREE.Group(), B = new THREE.Group(), U = new THREE.Group(), { hw, hd, h } = S.hall, R = S.roof, z0 = -S.back, st = straw(PAL), pal = {
        ...PAL,
        pillar: tone(cane(PAL), 0.78)
    };
    stoneBase(B, PAL, base, `${K}b:`, S.base);
    const W = new THREE.Group();
    W.position.z = z0;
    U.add(W);
    W.add(rectRing(hw, hd, 0, hw, hd, h, (pts, k, s)=>cut(`${K}w${s ? 's' : k ? 'b' : 'f'}`, pts, {
            ...base,
            back: 'kraft',
            folds: [
                'bottom'
            ],
            paint: caneWall(PAL, s ? 1 : S.bays, s ? 'side' : k ? 'back' : 'front')
        })));
    const zf = z0 + hd + S.porch, zc = (zf + z0 - hd) / 2, rd = (zf - (z0 - hd)) / 2;
    if (S.porch) {
        posts(U, pal, 0.15, h - 0.2, Array.from({
            length: S.bays + 1
        }, (_, i)=>[
                -hw + 0.15 + i * 2 * (hw - 0.15) / S.bays,
                zf
            ]));
        const bm = cut(`${K}bm`, rect(2 * hw + 0.3, 0.34, h - 0.55), {
            ...base,
            thickness: 0.16,
            contact: false,
            folds: [],
            back: 'mirror',
            edgeColor: tone(cane(PAL), 0.9),
            paint: plain(tone(cane(PAL), 0.86))
        });
        bm.position.z = zf;
        U.add(bm);
    }
    const X = hw + R.out, Z = rd + R.out, y0 = h - R.drop, y1 = h + R.rise, F = new THREE.Group();
    F.position.z = zc;
    U.add(F);
    for(let k = 0; k < 4; k++){
        const s = k % 2;
        F.add(facet(k * Math.PI / 2, s ? Z : X, s ? X : Z, y0, s ? 0.14 : R.ridge, s ? R.ridge : 0.14, y1, (pts)=>cut(`${K}roof${s}`, pts, {
                ...base,
                contact: false,
                back: 'kraft',
                paint: thatch(st, 5, 57 + s)
            })));
    }
    F.add(rectRing(X - 0.12, Z - 0.12, y0 - 0.24, X, Z, y0 + 0.05, (pts, k, s)=>cut(`${K}rim${s}`, pts, {
            ...base,
            contact: false,
            back: 'mirror',
            paint: plain(tone(st, 0.74))
        })));
    const rl = latheMesh([
        [
            0.001,
            -R.ridge - 0.5
        ],
        [
            0.26,
            -R.ridge - 0.42
        ],
        [
            0.3,
            0
        ],
        [
            0.26,
            R.ridge + 0.42
        ],
        [
            0.001,
            R.ridge + 0.5
        ]
    ], tone(bark(PAL), 1.1), 10);
    rl.rotation.z = Math.PI / 2;
    rl.position.y = y1 + 0.06;
    F.add(rl);
    const m = Math.max(2, Math.round(R.ridge));
    for(let i = 0; i <= m; i++)for (const s of [
        1,
        -1
    ]){
        const p = latheMesh([
            [
                0.06,
                -0.62
            ],
            [
                0.06,
                0.62
            ]
        ], cane(PAL), 6);
        p.position.set(-R.ridge + 2 * R.ridge * i / m, y1 + 0.1, 0);
        p.rotation.x = s * 0.7;
        F.add(p);
    }
    if (S.text) {
        const pl = plaque(PAL, base, K, S.text, 2.5, 0.82);
        pl.position.set(0, h - 1.38, zf + 0.2);
        U.add(pl);
    }
    g.add(fuse(B));
    g.add(fuse(U));
    const H = y1 + 0.6;
    telescope(g, [
        {
            G: B,
            h: S.base.h,
            full: S.base.h
        },
        {
            G: U,
            h: H,
            full: H
        }
    ]);
    return done(g, {
        len: 2 * S.base.hw,
        width: 2 * S.base.hd
    });
}
export const isletYunshui = (PAL, paper, seed = 1, q = {})=>caneHouse(PAL, paper, seed, q, 'yunshui');
export const isletMaoshe = (PAL, paper, seed = 1, q = {})=>caneHouse(PAL, paper, seed, q, 'maoshe');
export function isletHuanbi(PAL, paper, seed = 1, q = {}) {
    const S = ISLET.huanbi, base = opt(paper, seed, q), g = new THREE.Group(), T = new THREE.Group(), r = rng(613 + seed), c = tone(mix(PAL.stone, PAL.tile, 0.16), 1.04);
    twin(T, 'islet:huanbi', S.face, S.t, {
        ...base,
        pxPerUnit: 40,
        edgeColor: tone(c, 0.8),
        paint: (P)=>{
            P.gradient(tone(c, 0.84), tone(c, 1.06), 90);
            P.felt(0.24);
            P.layer((g2)=>{
                for (const [x, y, a] of [
                    [
                        -1.7,
                        0.4,
                        0.3
                    ],
                    [
                        1.6,
                        0.5,
                        0.26
                    ],
                    [
                        -1.2,
                        2.15,
                        0.2
                    ],
                    [
                        1.1,
                        2.2,
                        0.2
                    ]
                ]){
                    g2.beginPath();
                    g2.ellipse(x, y, a, a * 0.7, 0.4, 0, 7);
                    g2.fill();
                }
            }, tone(c, 0.62), {
                lip: 0.4,
                shadow: 0.5,
                depth: 0.4
            });
            P.draw(carve(PAL, S.text, {
                x0: -1.65,
                x1: 1.65,
                y0: 0.85,
                y1: 1.85,
                size: 0.8,
                color: PAL.cinnabar
            }));
        }
    }, [
        0,
        0,
        0
    ]);
    for (const [x, z, rad, h] of S.rocks){
        const k = ()=>0.84 + r() * 0.3, m = latheMesh([
            [
                rad * 1.05,
                -0.1
            ],
            [
                rad * k(),
                h * 0.18
            ],
            [
                rad * 0.74 * k(),
                h * 0.4
            ],
            [
                rad * 0.92 * k(),
                h * 0.6
            ],
            [
                rad * 0.55 * k(),
                h * 0.82
            ],
            [
                0.001,
                h
            ]
        ], tone(mix(PAL.stone, PAL.tile, 0.14 + r() * 0.26), 0.88 + r() * 0.2), 5 + Math.floor(r() * 3), r() * 6.28);
        m.position.set(x, 0, z);
        m.rotation.set((r() - 0.5) * 0.16, r() * 3, (r() - 0.5) * 0.2);
        T.add(m);
    }
    g.add(fuse(T));
    telescope(g, [
        {
            G: T,
            h: 3.4,
            full: 3.4
        }
    ], 0.06, 0.3, 0.9);
    return done(g, {
        len: 6,
        width: 3.4
    });
}
const islet = {
    paifang: ()=>ISLET.paifang.mid[2] + ISLET.paifang.mid[3] + ISLET.paifang.cap.rise + 0.35
};
const caneH = (S)=>S.base.h + S.hall.h + S.roof.rise + 0.6;
export const isletHeights = {
    huxin: ()=>{
        const S = ISLET.huxin;
        return S.base.h + S.h + S.skirt + S.drum[1] + S.roof.hip + S.roof.gable + 0.7;
    },
    paifang: islet.paifang,
    chonger: ()=>ISLET.chonger.foot[1] + ISLET.chonger.slab[1],
    yiyun: ()=>ISLET.yiyun.base.h + ISLET.yiyun.col.h + ISLET.yiyun.hat.at(-1)[1] + 0.5,
    yunshui: ()=>caneH(ISLET.yunshui),
    maoshe: ()=>caneH(ISLET.maoshe),
    huanbi: ()=>3.4
};
export const ISLET_MAKE = {
    huxin: isletHuxin,
    paifang: isletPaifang,
    chonger: isletChonger,
    yiyun: isletYiyun,
    yunshui: isletYunshui,
    maoshe: isletMaoshe,
    huanbi: isletHuanbi
};
