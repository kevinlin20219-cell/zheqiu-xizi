import * as THREE from 'three';
import { cut, cardOpts, fuse, rectRing, telescope, paintTile, paintUnder } from './build3e.js';
import { tone } from './build3c.js';
import { pavilionBody, PAVS } from './pavilion.js';
export const PAIFANG_SPAN = {
    depth: 0.8,
    plinthOut: 0.16,
    roof: {
        rise: 0.45,
        sink: 0.12,
        lip: 0.06,
        cap: 0.13
    }
};
const paintFlat = (col, seam)=>(P)=>{
        P.fill(col);
        P.felt(0.12);
        P.layer((g)=>{
            g.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, 1.06);
            g.fillRect(P.box.x0 - 1, P.box.y0 + P.box.h - 0.06, P.box.w + 2, 1);
        }, tone(col, seam), {
            lip: 0,
            shadow: 0.3,
            depth: 0.3
        });
    };
export function spanPaifang(PAL, paper, seed = 1, q = {}, B) {
    const S = PAIFANG_SPAN, base = cardOpts(paper, seed, q), K = `pfs:${q.v}:${base.pxPerUnit}:`, g = new THREE.Group(), d = S.depth / 2, k = B.k, sp = B.span;
    const G = new THREE.Group();
    const face = (z, rot)=>{
        const c = B.front, m = cut(`${K}face`, c.pts, {
            ...base,
            pxPerUnit: c.ppu || base.pxPerUnit,
            holes: c.holes,
            paint: c.paint,
            back: 'kraft',
            folds: [
                'bottom'
            ]
        });
        m.position.z = z;
        m.rotation.y = rot;
        G.add(m);
    };
    face(d, 0);
    face(-d, Math.PI);
    sp.cols.forEach((x0, i)=>{
        const x = x0 * k, hw = sp.cw / 2 * k, top = sp.colTop[i] * k, ph = sp.plinthH * k, pw = sp.plinth * k;
        const C = new THREE.Group();
        C.position.x = x;
        C.add(rectRing(hw, d - 0.02, ph * 0.9, hw, d - 0.02, top, (pts, kk, s)=>cut(`${K}col${s}`, pts, {
                ...base,
                paint: paintFlat(sp.col, -0.22),
                back: 'kraft',
                folds: [
                    'bottom'
                ]
            })));
        C.add(rectRing(pw, d + S.plinthOut, 0, pw * 0.92, d + S.plinthOut - 0.04, ph, (pts, kk, s)=>cut(`${K}pl${s}`, pts, {
                ...base,
                paint: paintFlat(sp.stone, -0.18),
                back: 'kraft',
                folds: [
                    'bottom'
                ]
            })));
        const capPts = [
            [
                -pw * 0.92,
                -(d + S.plinthOut - 0.04)
            ],
            [
                pw * 0.92,
                -(d + S.plinthOut - 0.04)
            ],
            [
                pw * 0.92,
                d + S.plinthOut - 0.04
            ],
            [
                -pw * 0.92,
                d + S.plinthOut - 0.04
            ]
        ];
        const cap = cut(`${K}plcap`, capPts, {
            ...base,
            paint: paintFlat(tone(sp.stone, 1.08), -0.1),
            back: 'kraft',
            contact: false
        });
        cap.rotation.x = -Math.PI / 2;
        cap.position.y = ph + 0.01;
        C.add(cap);
        G.add(C);
    });
    const RF = S.roof;
    for (const [cx, hw, y] of sp.roofs){
        const run = d + RF.lip, up = RF.rise + RF.sink, L = Math.hypot(run, up), w = hw * k, y0 = y * k - RF.sink;
        for (const s of [
            1,
            -1
        ]){
            const F = new THREE.Group(), c = cut(`${K}roof`, [
                [
                    -w,
                    0
                ],
                [
                    w,
                    0
                ],
                [
                    w,
                    L
                ],
                [
                    -w,
                    L
                ]
            ], {
                ...base,
                paint: paintTile(PAL, 0, 1, false),
                back: paintUnder(PAL),
                contact: false
            });
            c.rotation.x = -(Math.PI / 2 - Math.atan2(up, run));
            c.position.set(cx * k, y0, run);
            F.add(c);
            if (s < 0) F.rotation.y = Math.PI;
            if (s < 0) c.position.x = -cx * k;
            G.add(F);
        }
        const t = cut(`${K}ridge`, [
            [
                -w - 0.1,
                -RF.cap
            ],
            [
                w + 0.1,
                -RF.cap
            ],
            [
                w + 0.1,
                RF.cap
            ],
            [
                -w - 0.1,
                RF.cap
            ]
        ], {
            ...base,
            paint: paintFlat(tone(PAL.tile, 1.5), -0.3),
            back: 'mirror',
            contact: false
        });
        t.rotation.x = -Math.PI / 2;
        t.position.set(cx * k, y * k + RF.rise + 0.03, 0);
        G.add(t);
    }
    g.add(fuse(G));
    const h = B.front.pts.reduce((m, p)=>Math.max(m, p[1]), 0);
    telescope(g, [
        {
            G: g.children[0],
            h: 0,
            full: h
        }
    ], 0.08, 0.3);
    g.userData.foot = {
        len: Math.abs(sp.cols[0] * k) * 2 + 1.2,
        width: S.depth + 2 * S.plinthOut
    };
    g.userData.clearHalf = (Math.abs(sp.cols[1]) - sp.cw / 2) * k;
    return g;
}
export const spanPaifangHeight = (B)=>B.front.pts.reduce((m, p)=>Math.max(m, p[1]), 0);
export const KIOSKS = [
    {
        full: 8,
        items: [
            [
                'pavilion3d',
                'duanqiao',
                0.4,
                -1.0,
                1.0
            ],
            [
                'stele',
                4,
                4.7,
                1.9,
                1.05
            ]
        ]
    },
    {
        full: 8,
        items: [
            [
                'pavilion3d',
                'fanghe',
                0.6,
                -1.0,
                1.08
            ],
            [
                'plum',
                0,
                -4.9,
                0.3,
                1.1
            ],
            [
                'crane',
                0,
                3.7,
                3.1,
                1.4
            ],
            [
                'crane',
                0,
                7.0,
                -0.9,
                1.2,
                -1
            ]
        ]
    }
];
export function cardGroup(PAL, paper, seed = 1, q = {}, build3c, gi = 0) {
    const S = KIOSKS[gi], base = cardOpts(paper, seed, q), K = `kq${gi}:${base.pxPerUnit}:`, g = new THREE.Group(), G = new THREE.Group();
    S.items.forEach(([kind, v, x, z, sc, flip = 1], n)=>{
        if (kind === 'pavilion3d') {
            const N = new THREE.Group();
            N.add(...pavilionBody(PAL, base, PAVS[v]));
            N.children[1].position.y = PAVS[v].base.h;
            N.position.set(x, 0, z);
            N.rotation.y = PAVS[v].turn;
            N.scale.setScalar(sc);
            G.add(N);
            return;
        }
        const B = build3c(PAL, kind, v);
        for (const [c, dz, dim] of [
            [
                B.front,
                0,
                1
            ],
            ...B.back ? [
                [
                    B.back,
                    B.back.dz,
                    B.back.dim
                ]
            ] : []
        ]){
            const m = cut(`${K}${kind}${v}${dz ? 'b' : ''}`, c.pts, {
                ...base,
                pxPerUnit: c.ppu || base.pxPerUnit,
                holes: c.holes,
                paint: c.paint,
                back: 'mirror',
                folds: [
                    'bottom'
                ]
            });
            m.position.set(x, 0, z - dz * sc);
            m.scale.setScalar(sc);
            if (flip < 0) m.rotation.y = Math.PI;
            if (dim !== 1) {
                for (const mm of [].concat(m.material))if (!mm.userData.dim) {
                    mm.color.multiplyScalar(dim);
                    mm.userData.dim = true;
                }
            }
            G.add(m);
        }
    });
    g.add(fuse(G));
    telescope(g, [
        {
            G: g.children[0],
            h: 0,
            full: S.full
        }
    ], 0.08, 0.3);
    return g;
}
export const steleKiosk = (PAL, paper, seed, q, build3c)=>cardGroup(PAL, paper, seed, q, build3c, 0);
