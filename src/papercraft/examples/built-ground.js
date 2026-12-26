import * as THREE from 'three';
import { makeCard, platform, boxFold } from '../lib/paperkit-3d.js';
import { shape as P2shape, shade, rng } from '../lib/paperkit-2d.js';
import { paintWall, paintHouse, paintRoof } from './countryside.js';
const neutral = (c)=>(P)=>{
        P.gradient(shade(c, 0.1), shade(c, -0.12), 0.5);
        P.felt(1);
        P.innerShade(shade(c, -0.6), {
            alpha: 0.25,
            blurPx: 10
        });
    };
const banded = (c, n, vertical = false)=>(P)=>{
        const { box } = P;
        neutral(c)(P);
        P.layer((g)=>{
            for(let i = 0; i < n; i++){
                g.fillStyle = i % 2 ? shade(c, -0.07) : shade(c, 0.05);
                const f0 = i / n, f1 = (i + 1) / n;
                if (vertical) g.fillRect(box.x0 + box.w * f0 + box.w * 0.008, box.y0 - 1, box.w * (f1 - f0) - box.w * 0.016, box.h + 2);
                else g.fillRect(box.x0 - 1, box.y0 + box.h * f0 + box.h * 0.008, box.w + 2, box.h * (f1 - f0) - box.h * 0.016);
            }
        }, c, {
            lip: 0.7,
            depth: 0.75
        });
    };
const sideNeutral = (c, deckH)=>(P)=>{
        const { box, U } = P;
        neutral(c)(P);
        P.layer((g)=>{
            g.beginPath();
            for(let i = 0; i <= 48; i++){
                const x = box.x0 + box.w * i / 48;
                (i ? g.lineTo : g.moveTo).call(g, x, deckH(x) + U * 0.07);
            }
            g.lineTo(box.x1 + 1, box.y1 + 1);
            g.lineTo(box.x0 - 1, box.y1 + 1);
            g.closePath();
            g.fill();
        }, shade(c, 0.08), {
            rim: 0.9,
            lip: 0.8
        });
    };
export function boxHouse({ colors, windows = 2, wallH = 3, paints = {}, chimney = true, ...opts } = {}) {
    const g = boxFold({
        ...opts,
        wallH,
        paints: {
            front: paints.front || paintHouse(colors, {
                wallH,
                windows
            }),
            gable: paints.gable || paintWall(colors, {
                windows: 1,
                wallH
            }),
            roof: paints.roof || paintRoof(colors)
        }
    });
    if (chimney) {
        const w = opts.w ?? 4, roofH = opts.roofH ?? 1.8, cw = w * 0.13, chH = roofH * 0.62, print = opts.print || {};
        const ch = makeCard(P2shape.rect(cw, chH), {
            paper: opts.paper,
            thickness: opts.thickness ?? 0.08,
            edgeWidth: opts.edgeWidth ?? 0.06,
            back: 'kraft',
            seed: (opts.seed ?? 1) + 11,
            folds: [
                'bottom'
            ],
            pxPerUnit: print.pxPerUnit ?? 64,
            effects: print.effects ?? 1,
            paint: paints.chimney || ((P)=>{
                P.gradient(colors.chimney || '#b0603e', '#8a4a30', 0.5);
                P.marks('brick', {
                    color: '#4a2214',
                    alpha: 0.5,
                    size: 0.12
                });
                P.draw((gg)=>{
                    gg.fillStyle = '#5a3020';
                    gg.fillRect(P.box.x0 - 1, P.box.y1 - P.box.h * 0.12, P.box.w + 2, P.box.h * 0.12 + 1);
                });
            })
        });
        ch.position.set(-w * 0.24, -roofH * 0.18, 0);
        g.userData.ridge.add(ch);
        g.userData.chimneyTop = {
            object: ch,
            offset: [
                0,
                chH * 1.02,
                0
            ]
        };
    }
    return g;
}
const smooth01 = (a, b, x)=>{
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
};
const EDGE = 0.12;
export function bridge({ span = 10, width = 3, rampAngle = 26, crownAngle = 8, rampShare = 0.55, railH = 1.1, lean = 18, arch = 0.6, posts = true, double = true, sides = 'full', style = 'stone', colors = {}, paper, paints = {}, seed = 1, thickness = 0.08, edgeWidth = 0.06, rimLight, print = {} } = {}) {
    const g = new THREE.Group(), hs = span / 2, hw = width / 2, D2R = Math.PI / 180;
    const A1 = rampAngle * D2R, A2 = crownAngle * D2R;
    const L1 = rampShare * hs / Math.cos(A1), z1 = hs - L1 * Math.cos(A1), h1 = L1 * Math.sin(A1), L2 = z1 / Math.cos(A2) + thickness;
    const deckH = (u)=>{
        u = Math.abs(u);
        return u >= hs ? 0 : u >= z1 ? (hs - u) * Math.tan(A1) : h1 + (z1 - u) * Math.tan(A2);
    };
    const base = {
        paper,
        thickness,
        edgeWidth,
        ...rimLight ? {
            rimLight
        } : {},
        pxPerUnit: print.pxPerUnit ?? 64,
        effects: print.effects ?? 1
    };
    const wood = colors.wood || '#a8683a';
    const deckPaint = (n)=>paints.deck || banded(wood, n);
    const ramps = [];
    for (const s of [
        1,
        -1
    ]){
        const F = new THREE.Group();
        F.position.set(0, 0.012, s * hs);
        F.rotation.y = s > 0 ? 0 : Math.PI;
        const rp = new THREE.Group();
        F.add(rp);
        rp.add(makeCard(P2shape.rect(width, L1), {
            ...base,
            seed: seed + (s > 0 ? 1 : 2),
            paint: deckPaint(Math.max(3, Math.round(L1 / 0.6))),
            folds: [
                'bottom',
                'top'
            ],
            back: 'kraft'
        }));
        const cp = new THREE.Group();
        cp.position.set(0, L1, thickness * 0.6);
        rp.add(cp);
        cp.add(makeCard(P2shape.rect(width, L2), {
            ...base,
            seed: seed + (s > 0 ? 3 : 4),
            paint: deckPaint(Math.max(2, Math.round(L2 / 0.6))),
            folds: [
                'bottom'
            ],
            back: 'kraft'
        }));
        g.add(F);
        ramps.push({
            rp,
            cp
        });
    }
    const sideOutline = (top)=>{
        const ext = hs * 1.06;
        if (sides === 'parapet') {
            const pts = [];
            for(let i = 0; i <= 24; i++){
                const x = -ext + 2 * ext * i / 24;
                pts.push([
                    x,
                    Math.max(0, deckH(x) - 0.35)
                ]);
            }
            for(let i = 0; i <= 24; i++){
                const x = ext - 2 * ext * i / 24;
                pts.push([
                    x,
                    deckH(x) + top * (Math.abs(x) > hs ? 0.85 : 1)
                ]);
            }
            return {
                pts,
                aw: 0.01,
                ah: 0.01
            };
        }
        const pts = [
            [
                -ext,
                0
            ],
            [
                -hs * arch,
                0
            ]
        ];
        const aw = hs * arch, ah = Math.max(0.1, deckH(0) * 0.72);
        for(let i = 1; i < 16; i++){
            const a = Math.PI - Math.PI * i / 16;
            pts.push([
                Math.cos(a) * aw,
                Math.sin(a) * ah
            ]);
        }
        pts.push([
            aw,
            0
        ], [
            ext,
            0
        ]);
        for(let i = 0; i <= 24; i++){
            const x = ext - 2 * ext * i / 24;
            pts.push([
                x,
                deckH(x) + top * (Math.abs(x) > hs ? 0.85 : 1)
            ]);
        }
        return {
            pts,
            aw,
            ah
        };
    };
    const sideCards = [];
    for (const sg of [
        1,
        -1
    ]){
        for (const outer of double ? [
            false,
            true
        ] : [
            false
        ]){
            const F = new THREE.Group();
            F.position.set(sg * (hw + 0.1 + (outer ? 0.28 : 0)), 0, 0);
            F.rotation.y = sg > 0 ? -Math.PI / 2 : Math.PI / 2;
            const pv = new THREE.Group();
            F.add(pv);
            const { pts, aw, ah } = sideOutline(outer ? railH * 0.62 : railH);
            const sideOf = (dh, archSpec)=>(typeof paints.side === 'function' && paints.side.length >= 2 ? paints.side(dh, archSpec) : paints.side) || sideNeutral(style === 'wood' ? wood : colors.stone || '#c2ab8a', dh);
            const paint = sideOf(deckH, {
                w: aw * 2,
                h: ah
            });
            const card = makeCard(pts, {
                ...base,
                seed: seed + 10 + (sg > 0 ? 0 : 5) + (outer ? 2 : 0),
                paint,
                back: 'mirror',
                folds: [
                    'bottom'
                ]
            });
            if (outer) for (const m of card.material)m.color.multiplyScalar(0.8);
            pv.add(card);
            if (posts && !outer) for (const ex of [
                -hs * 1.06,
                hs * 1.06
            ]){
                const ph = railH * 1.25, post = makeCard(P2shape.rect(0.5, ph), {
                    ...base,
                    seed: seed + 30,
                    paint: sideOf(()=>-1, null),
                    folds: [
                        'bottom'
                    ]
                });
                const pg = new THREE.Group();
                pg.position.set(ex, 0, -0.25);
                pg.rotation.y = ex > 0 ? Math.PI / 2 : -Math.PI / 2;
                pg.add(post);
                pv.add(pg);
            }
            g.add(F);
            sideCards.push({
                pv,
                outer
            });
        }
    }
    g.userData.follow = (p)=>{
        const kr = smooth01(0, 0.6, p), ks = smooth01(0.35, 1, p);
        for (const { rp, cp } of ramps){
            rp.rotation.x = -Math.PI / 2 + A1 * kr;
            cp.rotation.x = -(A1 - A2) * kr;
        }
        for (const { pv } of sideCards)pv.rotation.x = -Math.PI / 2 + 0.01 + (Math.PI / 2 - 0.01 - lean * D2R) * ks;
    };
    g.userData.follow(1);
    g.userData.walk = {
        heightAt: (x, z)=>Math.abs(x) <= hw - 0.12 && Math.abs(z) <= hs + EDGE ? deckH(z) + thickness : null,
        halfSpan: hs,
        halfWidth: hw,
        deckH
    };
    return g;
}
export function terrace({ w = 8, d = 6, h = 2, colors = {}, paper, paints = {}, seed = 1, thickness = 0.08, edgeWidth = 0.06, deckPts = null, facePts = null, rimLight, cheeks = true, relief = 2, gap = null, print = {} } = {}) {
    const facePaint = paints.face || neutral(colors.stone || '#b7a386');
    const g = platform({
        w,
        d,
        h,
        paper,
        seed,
        thickness,
        edgeWidth,
        deckPts,
        facePts,
        rimLight,
        print,
        paints: {
            face: facePaint,
            deck: paints.deck || neutral(colors.grass || '#a9a86a'),
            support: paints.back || facePaint
        }
    });
    const base = {
        paper,
        thickness,
        edgeWidth,
        back: 'kraft',
        ...rimLight ? {
            rimLight
        } : {},
        pxPerUnit: print.pxPerUnit ?? 64,
        effects: print.effects ?? 1
    };
    const cks = [];
    if (cheeks) for (const side of [
        1,
        -1
    ]){
        const pts = P2shape.rect(d, h).map(([x, y])=>[
                (x + d / 2) * side,
                y
            ]), ordered = side > 0 ? pts : pts.slice().reverse();
        const m = makeCard(ordered, {
            ...base,
            seed: seed + (side > 0 ? 7 : 8),
            paint: paints.side || facePaint,
            folds: (x0, y0, x1, y1)=>Math.abs(x0) < 1e-6 && Math.abs(x1) < 1e-6 || Math.abs(y0) < 1e-6 && Math.abs(y1) < 1e-6
        });
        const pv = new THREE.Group();
        pv.position.set(side * w / 2, 0, -thickness);
        pv.add(m);
        g.add(pv);
        cks.push([
            pv,
            side
        ]);
    }
    const reliefD = 0.24 * relief + 0.12, rr = rng(seed + 97), reliefH = (k)=>h * (0.8 - 0.24 * (k - 1));
    for(let k = 1; k <= relief; k++){
        const rh = reliefH(k), segs = gap ? [
            [
                -w / 2,
                gap[0]
            ],
            [
                gap[1],
                w / 2
            ]
        ] : [
            [
                -w / 2,
                w / 2
            ]
        ];
        for (const [a, b] of segs){
            if (b - a < 0.6) continue;
            const pts = [
                [
                    a,
                    0
                ],
                [
                    b,
                    0
                ]
            ];
            for(let i = 0; i <= 18; i++){
                const x = b - (b - a) * i / 18, edge = i === 0 || i === 18;
                pts.push([
                    x,
                    rh * (edge ? 0.86 : 0.9 + rr() * 0.1)
                ]);
            }
            const shadeK = 0.1 * k, facePrint = paints.relief || facePaint;
            const m = makeCard(pts, {
                ...base,
                seed: seed + 40 + k,
                paint: (P)=>{
                    facePrint(P);
                    P.draw((gg)=>{
                        gg.fillStyle = `rgba(40,20,8,${shadeK})`;
                        gg.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, P.box.h + 2);
                    });
                },
                folds: [
                    'bottom'
                ]
            });
            m.position.z = 0.24 * k;
            g.add(m);
        }
    }
    const pf = g.userData.follow;
    g.userData.follow = (p)=>{
        pf(p);
        const k = smooth01(0.1, 0.7, p ?? 1);
        for (const [pv, side] of cks)pv.rotation.y = side * (Math.PI - Math.PI / 2 * k);
    };
    g.userData.follow(1);
    g.userData.walk = {
        frame: g.userData.deck,
        heightAt: (x, z)=>{
            if (Math.abs(x) <= w / 2 + EDGE && z <= EDGE && z >= -d - EDGE) return 0;
            if (relief && Math.abs(x) <= w / 2 && z > EDGE && z <= reliefD && !(gap && x > gap[0] && x < gap[1])) return 50;
            return null;
        },
        w,
        d,
        h
    };
    return g;
}
export function stairs({ steps = 4, rise = 0.45, run = 1.1, w = 2.6, colors = {}, paper, paints = {}, seed = 1, thickness = 0.06, edgeWidth = 0.05, rimLight, risers = true, print = {} } = {}) {
    const g = new THREE.Group(), wood = colors.wood || '#a8683a';
    const base = {
        paper,
        thickness,
        edgeWidth,
        ...rimLight ? {
            rimLight
        } : {},
        pxPerUnit: print.pxPerUnit ?? 64,
        effects: print.effects ?? 1
    };
    const L = steps * run, H = steps * rise;
    const stringerPts = [
        [
            0,
            0
        ],
        [
            0,
            rise
        ]
    ];
    for(let k = 0; k < steps; k++){
        stringerPts.push([
            (k + 1) * run,
            (k + 1) * rise
        ]);
        if (k < steps - 1) stringerPts.push([
            (k + 1) * run,
            (k + 2) * rise
        ]);
    }
    stringerPts.push([
        L,
        0
    ]);
    for (const side of [
        -1,
        1
    ]){
        const m = makeCard(side > 0 ? stringerPts : stringerPts.map(([x, y])=>[
                -x,
                y
            ]).reverse(), {
            ...base,
            seed: seed + (side > 0 ? 1 : 2),
            paint: paints.stringer || banded(shade(wood, -0.08), 2, true),
            folds: [
                'bottom'
            ]
        });
        m.rotation.y = side * Math.PI / 2;
        m.position.x = side * (w / 2 + thickness / 2);
        g.add(m);
    }
    for(let k = 0; k < steps; k++){
        const t = makeCard(P2shape.rect(w + 0.08, run + 0.12), {
            ...base,
            seed: seed + 10 + k,
            paint: paints.tread || banded(wood, Math.max(3, Math.round(w / 0.4)), true),
            folds: []
        });
        t.rotation.x = -Math.PI / 2;
        t.position.set(0, (k + 1) * rise, -k * run + 0.1);
        g.add(t);
        if (risers) {
            const rr = makeCard(P2shape.rect(w - 0.04, rise), {
                ...base,
                seed: seed + 30 + k,
                paint: paints.riser || neutral(shade(wood, -0.18)),
                folds: [
                    'bottom'
                ]
            });
            rr.position.set(0, k * rise, -k * run - 0.02);
            g.add(rr);
        }
    }
    g.userData.walk = {
        heightAt: (x, z)=>{
            if (Math.abs(x) > w / 2 - 0.1 || z > EDGE || z < -L - EDGE) return null;
            const k = Math.max(0, Math.min(steps - 1, Math.floor(-z / run)));
            return (k + 1) * rise + thickness / 2;
        },
        steps,
        rise,
        run,
        w
    };
    return g;
}
export function ramp({ h = 2, run = 4, w = 3, colors = {}, paper, paints = {}, seed = 1, thickness = 0.08, edgeWidth = 0.06, rimLight, print = {} } = {}) {
    const g = new THREE.Group(), a = Math.atan2(h, run), L = Math.hypot(h, run) + thickness * 2;
    const base = {
        paper,
        thickness,
        edgeWidth,
        ...rimLight ? {
            rimLight
        } : {},
        pxPerUnit: print.pxPerUnit ?? 64,
        effects: print.effects ?? 1
    };
    const dp = new THREE.Group();
    dp.position.y = 0.012;
    g.add(dp);
    dp.add(makeCard(P2shape.rect(w, L), {
        ...base,
        seed,
        paint: paints.deck || banded(colors.wood || '#a8683a', Math.max(3, Math.round(L / 0.6))),
        folds: [
            'bottom'
        ],
        back: 'kraft'
    }));
    const cks = [];
    for (const side of [
        1,
        -1
    ]){
        const tri = [
            [
                0,
                0
            ],
            [
                run,
                0
            ],
            [
                run,
                h
            ]
        ].map(([x, y])=>[
                x * side,
                y
            ]), ordered = side > 0 ? tri : tri.slice().reverse();
        const F = new THREE.Group();
        F.position.set(side * (w / 2 - thickness), 0, 0);
        F.rotation.y = Math.PI / 2;
        const pv = new THREE.Group();
        F.add(pv);
        pv.add(makeCard(ordered.map(([x, y])=>[
                x * side,
                y
            ]), {
            ...base,
            seed: seed + (side > 0 ? 3 : 4),
            paint: paints.side || neutral(colors.earth || '#b07a4a'),
            folds: [
                'bottom'
            ],
            back: 'mirror'
        }));
        g.add(F);
        cks.push([
            pv,
            side
        ]);
    }
    g.userData.follow = (p)=>{
        const k = smooth01(0, 0.7, p), kc = smooth01(0.3, 1, p);
        dp.rotation.x = -Math.PI / 2 + a * k;
        for (const [pv, side] of cks)pv.rotation.x = side * (Math.PI / 2 - 0.01) * (1 - kc);
    };
    g.userData.follow(1);
    g.userData.walk = {
        heightAt: (x, z)=>Math.abs(x) <= w / 2 - 0.1 && z <= 0 && z >= -run - EDGE ? h * Math.min(1, -z / run) + thickness : null,
        h,
        run,
        w
    };
    return g;
}
