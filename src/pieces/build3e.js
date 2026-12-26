import * as THREE from 'three';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { rng } from 'papercraft/lib/paperkit-2d.js';
import { mix, tone } from './build3c.js';
import { stoneFace, stoneJoint, stoneWarm } from './build3d.js';
import { pavilionBody, PAVS } from './pavilion.js';
export const LEIFENG = {
    n: 8,
    tiers: 5,
    a0: 3.0,
    h0: 3.6,
    k: 0.86,
    eave: 0.72,
    drop: 0.4,
    rise: 0.12,
    lift: 0.5,
    liftPow: 4,
    roofH: 2.0,
    spire: 2.4,
    plat: {
        out: 0.32,
        h: 0.4
    },
    horn: {
        len: 0.66,
        up: 0.62
    },
    base: {
        a: 4.5,
        h: 1.2,
        rail: 0.6,
        railIn: 0.25
    }
};
const LF_PAINT = {
    col: 0.1,
    lintel: 0.12,
    dou: 0.06,
    door: [
        0.36,
        0.56
    ],
    win: [
        0.44,
        0.4
    ],
    ridges: 7,
    ridgeW: 0.09,
    dang: 9,
    edge: 0.12
};
export const SANTAN = {
    n: 10,
    tilt: 0.45,
    flat: 0.015,
    h: 6.5,
    ped: {
        r: 0.78,
        h: 1.45,
        lotus: 0.34,
        wet: 0.32
    },
    seat: {
        r: 1.32,
        under: 0.25,
        rim: 0.22
    },
    ball: {
        R: 1.55,
        squash: 0.84,
        lats: [
            -90,
            -62,
            -34,
            -8,
            26,
            54,
            90
        ],
        holeBand: 3,
        bandN: 10,
        phase: Math.PI / 10,
        sink: 0.12
    },
    neck: {
        r: 0.5,
        h: 0.2
    },
    cap: {
        r: 1.2,
        rim: 0.12,
        h: 0.36,
        under: 0.2
    },
    gourd: {
        h: 1.8,
        rows: 14,
        n: 12,
        bands: 12,
        b1: [
            0.26,
            0.56
        ],
        b2: [
            0.7,
            0.38
        ],
        waist: 0.15
    },
    hole: 0.8,
    holeRim: 0.07,
    thick: 0.03
};
const ST_WATER = {
    r0: 0.7,
    r1: 1.25,
    ripples: [
        1.75,
        2.4
    ],
    ring: 0.26,
    deep: 0.45,
    ripple: 1.1,
    ppu: 48
};
const PRINT = {
    ppu: 34,
    effects: 1,
    lakePpu: 26,
    lakePpu2: 20,
    lakePpu3: 15
};
const THICK = 0.08;
const EDGE3E = {
    edgeWidth: 0,
    edgeColor: '#4a2e1c',
    keyline: true,
    ink: '#3a291c'
};
const GLOW = {
    win: 1,
    door: 0.55,
    hole: 0.6,
    wall: 0.4
};
const lfTile = (PAL)=>mix(mix(PAL.tile, PAL.ochre, 0.38), PAL.pillar, 0.1);
const lfTileEdge = (PAL)=>tone(lfTile(PAL), 0.62);
const lfTileUnder = (PAL)=>tone(mix(lfTile(PAL), PAL.ink, 0.35), 0.8);
const lfWall = (PAL)=>tone(mix(mix(PAL.templeYellow, PAL.ochre, 0.4), PAL.stone, 0.45), 0.7);
const lfCol = (PAL)=>PAL.pillar;
const lfBeam = (PAL)=>mix(PAL.ink, PAL.pillar, 0.3);
const lfDark = (PAL)=>mix(PAL.ink, PAL.pillar, 0.25);
const lfPaper = (PAL)=>tone(mix(PAL.lampLight, PAL.ochre, 0.3), 0.7);
const lfLattice = (PAL)=>mix(PAL.ink, PAL.ochre, 0.3);
const lfGold = (PAL)=>PAL.gamboge;
const stTone = (PAL)=>stoneFace(PAL);
const D2R = Math.PI / 180;
const smooth01 = (a, b, x)=>{
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
};
const PRINTS = new Map();
export const PRINT_MISFIT = [], PRINT_W = new Map();
function cut(key, pts, opts) {
    const m = key && PRINTS.get(key);
    if (key && key.startsWith('hs:') && !key.includes('plain')) {
        const X = pts.map((p)=>p[0]), w = Math.max(...X) - Math.min(...X), w0 = PRINT_W.get(key);
        if (w0 == null) PRINT_W.set(key, w);
        else if (w > w0 * 1.06) PRINT_MISFIT.push([
            key,
            +w0.toFixed(2),
            +w.toFixed(2)
        ]);
    }
    if (m) return makeCard(pts, {
        ...opts,
        materials: m
    });
    const c = makeCard(pts, opts);
    if (key) PRINTS.set(key, c.material);
    return c;
}
const cardOpts = (paper, seed, q)=>({
        paper,
        thickness: THICK,
        ...EDGE3E,
        pxPerUnit: q.ppu || PRINT.ppu,
        effects: q.effects ?? PRINT.effects,
        seed
    });
function fuse(G) {
    G.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(G.matrixWorld).invert(), buckets = new Map();
    G.traverse((o)=>{
        if (o.isMesh && Array.isArray(o.material) && o.userData.card && !o.geometry.index) (buckets.get(o.material) || buckets.set(o.material, []).get(o.material)).push(o);
    });
    const M = new THREE.Matrix4(), N = new THREE.Matrix3(), v = new THREE.Vector3();
    for (const [mats, list] of buckets){
        if (list.length < 2) continue;
        const parts = new Map();
        for (const o of list){
            M.multiplyMatrices(inv, o.matrixWorld);
            N.getNormalMatrix(M);
            const p = o.geometry.attributes.position, n = o.geometry.attributes.normal, uv = o.geometry.attributes.uv;
            for (const gr of o.geometry.groups){
                const P = parts.get(gr.materialIndex) || parts.set(gr.materialIndex, {
                    pos: [],
                    nor: [],
                    uv: []
                }).get(gr.materialIndex);
                for(let i = gr.start; i < gr.start + gr.count; i++){
                    v.fromBufferAttribute(p, i).applyMatrix4(M);
                    P.pos.push(v.x, v.y, v.z);
                    v.fromBufferAttribute(n, i).applyMatrix3(N).normalize();
                    P.nor.push(v.x, v.y, v.z);
                    P.uv.push(uv.getX(i), uv.getY(i));
                }
            }
        }
        const pos = [], nor = [], uvs = [], geo = new THREE.BufferGeometry();
        let at = 0;
        for (const [mi, P] of [
            ...parts
        ].sort((a, b)=>a[0] - b[0])){
            geo.addGroup(at, P.pos.length / 3, mi);
            at += P.pos.length / 3;
            pos.push(...P.pos);
            nor.push(...P.nor);
            uvs.push(...P.uv);
        }
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        const m = new THREE.Mesh(geo, mats);
        m.castShadow = m.receiveShadow = true;
        m.userData.card = {
            ...list[0].userData.card,
            fused: list.length
        };
        const glows = list.map((o)=>o.userData.setGlow).filter(Boolean);
        if (glows.length) m.userData.setGlow = (x)=>{
            for (const fn of glows)fn(x);
        };
        for (const o of list)o.parent.remove(o);
        G.add(m);
    }
    return G;
}
const allFolds = ()=>true;
function ringFacets(n, ra, ya, rb, yb, make, { lift = 0, pow = 2, phase = 0 } = {}) {
    const half = Math.PI / n, ca = Math.cos(half), sa = Math.sin(half);
    const wa = ra * sa, wb = rb * sa, da = ra * ca, db = rb * ca;
    const dy = yb - ya, dz = db - da, L = Math.hypot(dy, dz), th = Math.atan2(dz, dy);
    const N = lift ? 8 : 1, low = [];
    for(let i = 0; i <= N; i++){
        const u = -1 + 2 * i / N;
        low.push([
            u * wa,
            lift * Math.abs(u) ** pow
        ]);
    }
    const pts = wb > 1e-4 ? [
        ...low,
        [
            wb,
            L
        ],
        [
            -wb,
            L
        ]
    ] : [
        ...low,
        [
            0,
            L
        ]
    ];
    const G = new THREE.Group();
    for(let k = 0; k < n; k++){
        const F = new THREE.Group();
        F.rotation.y = phase * D2R + k * 2 * Math.PI / n;
        const c = make(pts, k, {
            wa,
            wb,
            L
        });
        c.position.set(0, ya, da);
        c.rotation.x = th;
        F.add(c);
        G.add(F);
    }
    return G;
}
function paintLfWall(PAL, kind) {
    return (P)=>{
        const { box } = P, w = box.w, h = box.h, cx = (box.x0 + box.x1) / 2;
        P.fill(lfWall(PAL));
        P.felt(0.18);
        P.glow((g)=>{
            g.globalAlpha = GLOW.wall;
            g.fillRect(box.x0, box.y0, w, h);
        });
        const lin = h * LF_PAINT.lintel, dou = h * LF_PAINT.dou, col = w * LF_PAINT.col, top = box.y1 - lin - dou;
        if (kind === 'door') {
            const [dw, dh] = [
                w * LF_PAINT.door[0],
                h * LF_PAINT.door[1]
            ], y0 = box.y0 + 0.02;
            const arch = (g, e)=>{
                g.beginPath();
                g.moveTo(cx - dw / 2 - e, y0 - 1);
                g.lineTo(cx - dw / 2 - e, y0 + dh - dw / 2);
                g.arc(cx, y0 + dh - dw / 2, dw / 2 + e, Math.PI, 0, true);
                g.lineTo(cx + dw / 2 + e, y0 - 1);
                g.closePath();
                g.fill();
            };
            P.layer((g)=>arch(g, 0.14), lfBeam(PAL), {
                lip: 0.8,
                shadow: 0.8,
                depth: 0.6
            });
            P.layer((g)=>arch(g, 0), lfDark(PAL), {
                lip: 0,
                shadow: 0,
                depth: 0.2,
                shade: 0
            });
            P.glow((g)=>{
                g.globalAlpha = GLOW.door;
                arch(g, -0.08);
            });
        } else {
            const [ww, wh] = [
                w * LF_PAINT.win[0],
                h * LF_PAINT.win[1]
            ], y0 = box.y0 + (top - box.y0 - wh) * 0.5;
            P.layer((g)=>{
                g.fillRect(cx - ww / 2 - 0.13, y0 - 0.13, ww + 0.26, wh + 0.26);
            }, lfBeam(PAL), {
                lip: 0.8,
                shadow: 0.8,
                depth: 0.6
            });
            P.layer((g)=>{
                g.fillRect(cx - ww / 2, y0, ww, wh);
            }, lfPaper(PAL), {
                lip: 0,
                shadow: 0.5,
                depth: 0.3
            });
            P.glow((g)=>{
                g.globalAlpha = GLOW.win;
                g.fillRect(cx - ww / 2, y0, ww, wh);
            });
            P.draw((g)=>{
                g.strokeStyle = lfLattice(PAL);
                g.lineWidth = 0.075;
                for(let i = 1; i < 4; i++){
                    g.beginPath();
                    g.moveTo(cx - ww / 2 + ww * i / 4, y0);
                    g.lineTo(cx - ww / 2 + ww * i / 4, y0 + wh);
                    g.stroke();
                }
                for(let i = 1; i < 4; i++){
                    g.beginPath();
                    g.moveTo(cx - ww / 2, y0 + wh * i / 4);
                    g.lineTo(cx + ww / 2, y0 + wh * i / 4);
                    g.stroke();
                }
            });
        }
        P.layer((g)=>{
            g.fillRect(box.x0 - 1, box.y0 - 1, col + 1, h + 2);
            g.fillRect(box.x1 - col, box.y0 - 1, col + 1, h + 2);
        }, lfCol(PAL), {
            lip: 0.9,
            shadow: 0.9,
            depth: 0.7
        });
        P.layer((g)=>{
            g.fillRect(box.x0 - 1, top, w + 2, lin);
        }, lfBeam(PAL), {
            lip: 1,
            shadow: 1,
            depth: 0.8
        });
        P.layer((g)=>{
            const n = 6;
            for(let i = 0; i < n; i++)g.fillRect(box.x0 + w * (i + 0.22) / n, box.y1 - dou, w * 0.56 / n, dou + 1);
        }, tone(PAL.cream, 0.92), {
            lip: 0.6,
            shadow: 0.8,
            depth: 0.5
        });
    };
}
function paintLfTile(PAL) {
    return (P)=>{
        const { box } = P, c = lfTile(PAL), cx = (box.x0 + box.x1) / 2, lift = LEIFENG.lift;
        P.gradient(tone(c, 0.9), tone(c, 1.08), 90);
        P.layer((g)=>{
            const n = LF_PAINT.ridges;
            for(let i = 0; i < n; i++){
                const x = box.x0 + box.w * (i + 0.5) / n;
                g.fillRect(x - LF_PAINT.ridgeW / 2, box.y0 - 1, LF_PAINT.ridgeW, box.h + 2);
            }
        }, tone(c, 1.16), {
            lip: 0.6,
            shadow: 0.9,
            depth: 0.5
        });
        const lc = (u)=>lift * Math.abs(u) ** LEIFENG.liftPow, curve = (g, off)=>{
            const N = 16;
            for(let i = 0; i <= N; i++){
                const u = -1 + 2 * i / N;
                g.lineTo(cx + u * box.w / 2, box.y0 + lc(u) + off);
            }
        };
        P.layer((g)=>{
            g.beginPath();
            g.moveTo(box.x0 - 1, box.y0 - 1);
            curve(g, LF_PAINT.edge);
            g.lineTo(box.x1 + 1, box.y0 - 1);
            g.closePath();
            g.fill();
        }, lfTileEdge(PAL), {
            lip: 0.5,
            shadow: 0.8,
            depth: 0.5
        });
        P.layer((g)=>{
            const n = LF_PAINT.dang;
            for(let i = 0; i < n; i++){
                const u = -1 + 2 * (i + 0.5) / n, x = cx + u * box.w / 2;
                g.moveTo(x + 0.1, box.y0 + lc(u) + LF_PAINT.edge + 0.04);
                g.arc(x, box.y0 + lc(u) + LF_PAINT.edge + 0.04, 0.1, 0, Math.PI * 2);
            }
            g.fill();
        }, tone(c, 1.2), {
            lip: 0.6,
            shadow: 0.7,
            depth: 0.5
        });
    };
}
const paintLfUnder = (PAL)=>(P)=>{
        const { box } = P, c = lfTileUnder(PAL);
        P.fill(c);
        P.draw((g)=>{
            g.strokeStyle = tone(c, 0.7);
            g.lineWidth = 0.06;
            for(let i = 0; i < 9; i++){
                const x = box.x0 + box.w * (i + 0.5) / 9;
                g.beginPath();
                g.moveTo(x, box.y0);
                g.lineTo(x, box.y1);
                g.stroke();
            }
        });
    };
function paintLfBase(PAL) {
    return (P)=>{
        const { box } = P, c = stoneWarm(PAL);
        P.fill(stoneJoint(PAL));
        const rows = 3, hh = box.h / rows, r = rng(41);
        for(let j = 0; j < rows; j++)P.layer((g)=>{
            let x = box.x0 - r() * 1.2;
            while(x < box.x1){
                const l = 0.9 + r() * 0.8;
                g.fillRect(x + 0.03, box.y0 + j * hh + 0.03, l - 0.06, hh - 0.06);
                x += l;
            }
        }, tone(c, [
            0.94,
            1.02,
            0.98
        ][j]), {
            lip: 0.8,
            shadow: 0.7,
            depth: 0.5
        });
    };
}
function paintLfRail(PAL, posts = 2) {
    return (P)=>{
        const { box } = P, c = tone(stoneWarm(PAL), 1.06);
        P.fill(c);
        P.felt(0.15);
        P.draw((g)=>{
            g.strokeStyle = tone(c, 0.82);
            g.lineWidth = 0.04;
            g.strokeRect(box.x0 + 0.12, box.y0 + box.h * 0.2, box.w - 0.24, box.h * 0.5);
        });
        const pw = Math.min(0.2, box.w * 0.07), xs = Array.from({
            length: posts
        }, (_, i)=>box.x0 + box.w * (i + 0.5) / posts - pw / 2);
        P.layer((g)=>{
            for (const x of xs)g.fillRect(x, box.y0 - 1, pw, box.h + 1.12);
        }, tone(c, 0.74), {
            lip: 1,
            shadow: 1,
            depth: 0.8
        });
        P.layer((g)=>{
            for (const x of xs)g.fillRect(x - 0.03, box.y1 - 0.1, pw + 0.06, 0.2);
        }, tone(c, 1.12), {
            lip: 0.6,
            shadow: 0.6,
            depth: 0.4
        });
    };
}
const LF_RAIL = {
    posts: 3,
    pw: 0.2,
    panel: 1 / 1.3,
    cap: 0.13
};
const railXs = (w)=>Array.from({
        length: LF_RAIL.posts
    }, (_, i)=>-w + 2 * w * (i + 0.5) / LF_RAIL.posts);
function railPts(w, L) {
    const R = LF_RAIL, hp = L * R.panel, top = [
        [
            w,
            hp
        ]
    ];
    for (const x of railXs(w).reverse()){
        const hw = R.pw / 2;
        top.push([
            x + hw,
            hp
        ], [
            x + hw,
            L - R.cap
        ]);
        for(let i = 0; i <= 6; i++){
            const a = i / 6 * Math.PI;
            top.push([
                x + Math.cos(a) * (hw + 0.03),
                L - R.cap + Math.sin(a) * R.cap
            ]);
        }
        top.push([
            x - hw,
            L - R.cap
        ], [
            x - hw,
            hp
        ]);
    }
    return [
        [
            -w,
            0
        ],
        [
            w,
            0
        ],
        ...top,
        [
            -w,
            hp
        ]
    ];
}
function paintLfBaseRail(PAL, w, L) {
    return (P)=>{
        const { box } = P, c = tone(stoneWarm(PAL), 1.12), R = LF_RAIL, xs = railXs(w).map((x)=>box.x0 + (x + w)), hp = L * R.panel;
        P.fill(c);
        P.felt(0.15);
        P.draw((g)=>{
            g.strokeStyle = tone(c, 0.84);
            g.lineWidth = 0.04;
            g.strokeRect(box.x0 + 0.1, box.y0 + hp * 0.22, box.w - 0.2, hp * 0.52);
        });
        P.layer((g)=>{
            for (const x of xs)g.fillRect(x - R.pw / 2 - 0.05, box.y0 - 1, R.pw + 0.1, L + 2);
        }, tone(c, 0.58), {
            lip: 1,
            shadow: 1,
            depth: 0.9
        });
        P.layer((g)=>{
            for (const x of xs)g.fillRect(x - R.pw, box.y0 + L - R.cap * 1.2, 2 * R.pw, 1);
        }, tone(c, 1.08), {
            lip: 0.8,
            shadow: 0.5,
            depth: 0.4
        });
    };
}
function paintLfSpire(PAL) {
    return (P)=>{
        const { box } = P;
        const S = LF_SPIRE, H = box.h, c = lfGold(PAL);
        P.fill(tone(c, 0.55));
        P.layer((g)=>{
            g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, S.lotus[1] * H + 1.02);
        }, tone(c, 0.95), {
            lip: 0.6,
            shadow: 0.6,
            depth: 0.4
        });
        P.layer((g)=>{
            for (const t of S.rings)g.fillRect(box.x0 - 1, box.y0 + H * (t - S.ringH * 1.1), box.w + 2, H * S.ringH * 2.2);
        }, tone(c, 0.9), {
            lip: 0.8,
            shadow: 0.8,
            depth: 0.5
        });
        P.layer((g)=>{
            const py = box.y0 + H * S.pearl[0], pr = H * S.pearl[1] * 0.6;
            g.fillRect(box.x0 - 1, py - pr, box.w + 2, H);
        }, mix(c, PAL.cream, 0.45), {
            lip: 1,
            shadow: 0.6,
            depth: 0.4
        });
    };
}
const LF_SPIRE = {
    lotus: [
        0.8,
        0.14
    ],
    pole: 0.16,
    rings: [
        0.27,
        0.41,
        0.55,
        0.69
    ],
    ringW: [
        0.6,
        0.53,
        0.46,
        0.39
    ],
    ringH: 0.035,
    pearl: [
        0.86,
        0.17
    ]
};
function spirePts(H) {
    const S = LF_SPIRE, right = [
        [
            0.34,
            0
        ],
        [
            S.lotus[0],
            S.lotus[1] * H
        ],
        [
            S.pole,
            S.lotus[1] * H + 0.06
        ]
    ];
    for(let i = 0; i < S.rings.length; i++){
        const y = S.rings[i] * H, w = S.ringW[i];
        right.push([
            S.pole,
            y - S.ringH * H
        ], [
            w,
            y - S.ringH * H * 0.6
        ], [
            w,
            y + S.ringH * H * 0.6
        ], [
            S.pole,
            y + S.ringH * H
        ]);
    }
    const py = S.pearl[0] * H, pr = S.pearl[1] * H * 0.5;
    right.push([
        S.pole * 0.8,
        py - pr
    ]);
    for(let i = 1; i < 8; i++){
        const a = -Math.PI / 2 + i * Math.PI / 8;
        right.push([
            Math.cos(a) * pr * 1.15,
            py + Math.sin(a) * pr
        ]);
    }
    right.push([
        0.05,
        py + pr + 0.05
    ], [
        0,
        H
    ]);
    return [
        ...right,
        ...right.slice(0, -1).reverse().map(([x, y])=>[
                -x,
                y
            ])
    ];
}
const flatPoly = (n, r, phase = 0)=>Array.from({
        length: n
    }, (_, k)=>{
        const a = phase * D2R + Math.PI / n + k * 2 * Math.PI / n;
        return [
            Math.sin(a) * r,
            Math.cos(a) * r
        ];
    });
function hornPts(len, up) {
    return [
        [
            -0.8 * len,
            -0.16
        ],
        [
            0.2 * len,
            -0.14
        ],
        [
            0.6 * len,
            0.06 * up
        ],
        [
            0.86 * len,
            0.38 * up
        ],
        [
            len,
            0.78 * up
        ],
        [
            1.03 * len,
            0.96 * up
        ],
        [
            0.98 * len,
            up
        ],
        [
            0.86 * len,
            0.76 * up
        ],
        [
            0.62 * len,
            0.46 * up
        ],
        [
            0.3 * len,
            0.3 * up
        ],
        [
            -0.2 * len,
            0.24 * up
        ],
        [
            -0.8 * len,
            0.22 * up
        ]
    ];
}
function addHorns(T, PAL, base, K, n, rCorner, y, scaleE) {
    const H = LEIFENG.horn, pts = hornPts(H.len * scaleE, H.up * scaleE);
    for(let k = 0; k < n; k++){
        const F = new THREE.Group();
        F.rotation.y = Math.PI / n + k * 2 * Math.PI / n;
        const c = cut(`${K}horn`, pts, {
            ...base,
            paint: (P)=>{
                P.gradient(tone(lfTile(PAL), 0.92), tone(lfTile(PAL), 1.14), 90);
                P.layer((g)=>{
                    g.beginPath();
                    g.arc(P.box.x1 - 0.12, P.box.y1 - 0.14, 0.1, 0, Math.PI * 2);
                    g.fill();
                }, tone(lfTile(PAL), 1.25), {
                    lip: 0.6,
                    shadow: 0.6,
                    depth: 0.4
                });
            },
            back: 'mirror',
            contact: false
        });
        c.rotation.y = -Math.PI / 2;
        c.position.set(0, y, rCorner);
        F.add(c);
        T.add(F);
    }
}
export function leifengRadius() {
    const L = LEIFENG;
    return Math.max(L.base.a, L.a0 + L.eave + L.horn.len) / Math.cos(Math.PI / L.n);
}
const SIL = {
    out: 6.6,
    neck: 2.0,
    tip: 0.35,
    root: 0.55,
    up: 0.75,
    thick: 0.75,
    under: 0.55,
    spireK: 1.7,
    spireW: 0.7,
    ringW: 1.3,
    rings: 3
};
function silPts(S) {
    const right = [
        [
            S.base.a,
            0
        ],
        [
            S.base.a,
            S.base.h
        ]
    ];
    let y = S.base.h;
    for(let i = 0; i < S.tiers; i++){
        const s = S.k ** i, top = i === S.tiers - 1, e = y + (S.h0 - S.drop) * s;
        right.push([
            SIL.neck * s,
            y
        ], [
            SIL.neck * s,
            e - SIL.under * s
        ], [
            SIL.out * 0.86 * s,
            e + 0.1 * s
        ], [
            SIL.out * s,
            e + SIL.up * s
        ], [
            SIL.out * 0.97 * s,
            e + (SIL.up + SIL.thick) * s
        ], [
            SIL.neck * s * 1.15,
            e + (SIL.root + SIL.tip) * s
        ]);
        y += (S.h0 + (top ? S.roofH : S.rise)) * s;
    }
    const H = S.spire * SIL.spireK, w = SIL.spireW / 2;
    right.push([
        w,
        y - 0.2
    ]);
    for(let i = 0; i < SIL.rings; i++){
        const c = y + H * (0.22 + i * 0.24), rw = SIL.ringW * (1 - i * 0.2);
        right.push([
            w,
            c - 0.12
        ], [
            rw,
            c - 0.12
        ], [
            rw,
            c + 0.12
        ], [
            w,
            c + 0.12
        ]);
    }
    right.push([
        0,
        y + H
    ]);
    return [
        ...right,
        ...right.slice(0, -1).reverse().map(([x, yy])=>[
                -x,
                yy
            ])
    ];
}
export function leifeng(PAL, paper, seed = 1, q = {}) {
    const S = LEIFENG, n = S.n, sec = 1 / Math.cos(Math.PI / n), base = cardOpts(paper, seed, q), K = `lf:${base.pxPerUnit}:`;
    const g = new THREE.Group(), stages = [];
    const B = new THREE.Group();
    B.add(ringFacets(n, S.base.a * sec, 0, S.base.a * sec, S.base.h, (pts)=>cut(`${K}base`, pts, {
            ...base,
            paint: paintLfBase(PAL),
            back: 'kraft',
            folds: [
                'bottom'
            ]
        })));
    {
        const top = cut(`${K}deck`, flatPoly(n, S.base.a * sec), {
            ...base,
            paint: (P)=>{
                P.fill(tone(stoneWarm(PAL), 1.04));
                P.felt(0.2);
            },
            back: 'kraft',
            contact: false
        });
        top.rotation.x = -Math.PI / 2;
        top.position.y = S.base.h + 0.01;
        B.add(top);
    }
    {
        const ra = (S.base.a - S.base.railIn) * sec;
        B.add(ringFacets(n, ra, S.base.h, ra, S.base.h + S.base.rail, (pts, k, { wa, L })=>cut(`${K}rail`, railPts(wa - 0.05, L), {
                ...base,
                paint: paintLfBaseRail(PAL, wa - 0.05, L),
                back: 'mirror',
                folds: [
                    'bottom'
                ]
            })));
    }
    g.add(fuse(B));
    stages.push({
        G: B,
        h: S.base.h,
        full: S.base.h + S.base.rail
    });
    for(let i = 0; i < S.tiers; i++){
        const s = S.k ** i, T = new THREE.Group();
        T.scale.setScalar(s);
        const ra = S.a0 * sec, ro = (S.a0 + S.eave) * sec, top = i === S.tiers - 1;
        if (i) {
            const rp = (S.a0 + S.plat.out) * sec;
            T.add(ringFacets(n, rp, 0, rp, S.plat.h, (pts)=>cut(`${K}plat`, pts, {
                    ...base,
                    paint: paintLfRail(PAL, 2),
                    back: 'mirror',
                    folds: [
                        'bottom'
                    ],
                    contact: false
                })));
        }
        T.add(ringFacets(n, ra, 0, ra, S.h0, (pts, k)=>cut(`${K}wall${k % 2 ? 'win' : 'door'}`, pts, {
                ...base,
                seed: seed + k % 2,
                paint: paintLfWall(PAL, k % 2 ? 'win' : 'door'),
                back: 'kraft',
                folds: [
                    'bottom'
                ]
            })));
        const ri = top ? 0 : S.a0 * S.k * sec * 0.98, yi = top ? S.h0 + S.roofH : S.h0 + S.rise;
        T.add(ringFacets(n, ro, S.h0 - S.drop, ri, yi, (pts)=>cut(`${K}${top ? 'roof' : 'eave'}`, pts, {
                ...base,
                paint: paintLfTile(PAL),
                back: paintLfUnder(PAL),
                contact: false
            }), {
            lift: S.lift,
            pow: S.liftPow
        }));
        addHorns(T, PAL, base, K, n, ro - 0.3, S.h0 - S.drop + S.lift - 0.1, 1);
        if (top) for (const a of [
            0,
            Math.PI / 2
        ]){
            const c = cut(`${K}spire`, spirePts(S.spire), {
                ...base,
                paint: paintLfSpire(PAL),
                back: 'mirror',
                contact: false
            });
            c.rotation.y = a;
            c.scale.setScalar(1 / s);
            c.position.y = S.h0 + S.roofH - 0.25;
            T.add(c);
        }
        g.add(fuse(T));
        stages.push({
            G: T,
            h: S.h0 * s,
            full: (S.h0 + (top ? S.roofH + S.spire / s : S.rise)) * s
        });
    }
    const sil = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(silPts(S).map(([x, y])=>new THREE.Vector2(x, y)))), new THREE.MeshBasicMaterial({
        colorWrite: false,
        depthWrite: false,
        side: THREE.DoubleSide
    }));
    for (const st of stages.slice(1))st.G.traverse((o)=>{
        if (o.isMesh) o.castShadow = false;
    });
    sil.castShadow = true;
    sil.receiveShadow = false;
    sil.userData.noUnify = true;
    g.add(sil);
    g.userData.sil = sil;
    g.userData.follow = (p)=>{
        sil.scale.y = Math.max(0.001, smooth01(0.1, 1, p));
        sil.visible = p > 0.05;
        let acc = 0;
        stages.forEach((st, i)=>{
            const e = smooth01(0.08 + i * 0.13, 0.3 + i * 0.13, p);
            st.G.position.y = acc - st.full * (1 - e);
            acc = st.G.position.y + st.h;
            st.G.visible = e > 0.001;
        });
    };
    g.userData.follow(1);
    g.userData.glows = true;
    g.userData.walk = {
        heightAt: ()=>null,
        halfSpan: 0,
        halfWidth: 0
    };
    g.userData.foot = {
        len: 2 * S.base.a * sec,
        width: 2 * S.base.a * sec
    };
    return g;
}
function paintStone(PAL, k = 1) {
    return (P)=>{
        const c = tone(stTone(PAL), k);
        P.gradient(tone(c, 1.04), tone(c, 0.94), 90);
        P.felt(0.15);
    };
}
function paintPed(PAL) {
    return (P)=>{
        const { box } = P, c = tone(stTone(PAL), 0.92), S = SANTAN.ped;
        P.gradient(tone(c, 1.04), tone(c, 0.92), 90);
        P.felt(0.15);
        P.layer((g)=>{
            const n = 2;
            for(let i = 0; i < n; i++){
                const x0 = box.x0 + box.w * i / n, w = box.w / n, y0 = box.y1 - S.lotus;
                g.moveTo(x0, box.y1 + 1);
                g.lineTo(x0, y0 + 0.08);
                g.quadraticCurveTo(x0 + w * 0.5, y0 - 0.12, x0 + w, y0 + 0.08);
                g.lineTo(x0 + w, box.y1 + 1);
            }
            g.fill();
        }, tone(c, 1.16), {
            lip: 0.8,
            shadow: 0.9,
            depth: 0.6
        });
        P.layer((g)=>{
            g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, S.wet + 1);
        }, mix(tone(c, 0.52), PAL.waterDeep, 0.4), {
            lip: 0,
            shadow: 0.6,
            depth: 0.4
        });
    };
}
function paintBallBand(PAL, hole) {
    return (P)=>{
        const { box } = P, c = stTone(PAL), cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2;
        P.fill(tone(c, 0.96));
        P.layer((g)=>{
            g.fillRect(box.x0 - 1, box.y0 + 0.06, box.w + 2, box.h - 0.12);
        }, tone(c, 1.16), {
            lip: 0.9,
            shadow: 1,
            depth: 0.7
        });
        if (!hole) return;
        const R = SANTAN.hole / 2;
        P.layer((g)=>{
            g.beginPath();
            g.arc(cx, cy, R + SANTAN.holeRim, 0, Math.PI * 2);
            g.fill();
        }, tone(c, 1.2), {
            lip: 0.4,
            shadow: 0.5,
            depth: 0.4
        });
        P.layer((g)=>{
            g.beginPath();
            g.arc(cx, cy, R, 0, Math.PI * 2);
            g.fill();
        }, mix(mix(PAL.cream, PAL.lampLight, 0.25), PAL.ink, 0.42), {
            lip: 0,
            shadow: 0.6,
            depth: 0.25,
            shade: 0
        });
        P.layer((g)=>{
            g.beginPath();
            g.moveTo(cx, cy + R * 0.62);
            g.quadraticCurveTo(cx + R * 0.42, cy + R * 0.05, cx + R * 0.16, cy - R * 0.28);
            g.lineTo(cx - R * 0.16, cy - R * 0.28);
            g.quadraticCurveTo(cx - R * 0.42, cy + R * 0.05, cx, cy + R * 0.62);
            g.fill();
        }, mix(PAL.lampLight, PAL.cinnabar, 0.35), {
            lip: 0.2,
            shadow: 0.2
        });
        P.layer((g)=>{
            g.fillRect(cx - R * 0.08, cy - R * 0.62, R * 0.16, R * 0.36);
        }, tone(PAL.cinnabar, 0.8), {
            lip: 0.1,
            shadow: 0.2
        });
        P.glow((g)=>{
            g.globalAlpha = GLOW.hole;
            g.beginPath();
            g.arc(cx, cy, R * 0.9, 0, Math.PI * 2);
            g.fill();
        });
    };
}
function paintSeat(PAL) {
    return (P)=>{
        const { box } = P, c = stTone(PAL);
        P.fill(tone(c, 0.86));
        P.layer((g)=>{
            const n = 2;
            for(let i = 0; i < n; i++){
                const x0 = box.x0 + box.w * i / n, w = box.w / n;
                g.moveTo(x0 + 0.02, box.y0 - 1);
                g.lineTo(x0 + 0.02, box.y0 + box.h * 0.35);
                g.quadraticCurveTo(x0 + w * 0.5, box.y1 + 0.12, x0 + w - 0.02, box.y0 + box.h * 0.35);
                g.lineTo(x0 + w - 0.02, box.y0 - 1);
            }
            g.fill();
        }, tone(c, 1.12), {
            lip: 0.8,
            shadow: 0.9,
            depth: 0.6
        });
    };
}
const WTEX = new Map();
const LSKIN = new Map(), LSK = {
    w: 512,
    h: 128,
    spots: 260,
    streaks: 70,
    moss: 90,
    ring: 5
};
function latheSkin(color) {
    if (LSKIN.has(color)) return LSKIN.get(color);
    const cv = document.createElement('canvas'), { w, h } = LSK;
    cv.width = w;
    cv.height = h;
    const g = cv.getContext('2d'), r = rng(4127);
    g.fillStyle = color;
    g.fillRect(0, 0, w, h);
    for(let i = 0; i < LSK.spots; i++){
        g.globalAlpha = 0.1 + r() * 0.16;
        g.fillStyle = tone(color, r() < 0.55 ? 0.72 : 1.22);
        const s = 2 + r() * 11;
        g.beginPath();
        g.ellipse(r() * w, r() * h, s, s * (0.35 + r() * 0.4), r() * 3, 0, 6.3);
        g.fill();
    }
    for(let i = 0; i < LSK.streaks; i++){
        g.globalAlpha = 0.1 + r() * 0.14;
        g.fillStyle = tone(color, 0.62);
        g.fillRect(r() * w, r() * h * 0.5, 1 + r() * 2.5, h * (0.2 + r() * 0.5));
    }
    for(let i = 0; i < LSK.moss; i++){
        g.globalAlpha = 0.16 + r() * 0.2;
        g.fillStyle = '#6f7a4c';
        const s = 2 + r() * 7;
        g.beginPath();
        g.ellipse(r() * w, h - r() ** 2 * h * 0.35, s * 1.4, s * 0.6, 0, 0, 6.3);
        g.fill();
    }
    g.globalAlpha = 0.55;
    g.fillStyle = tone(color, 0.45);
    g.fillRect(0, 0, w, LSK.ring * 0.6);
    g.fillRect(0, h - LSK.ring, w, LSK.ring);
    g.globalAlpha = 0.5;
    g.fillStyle = tone(color, 1.35);
    g.fillRect(0, h - LSK.ring * 1.8, w, LSK.ring * 0.7);
    g.globalAlpha = 1;
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    LSKIN.set(color, t);
    return t;
}
function dropFlat(geo) {
    const P = geo.attributes.position, U = geo.attributes.uv, pos = [], uv = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    for(let i = 0; i < P.count; i += 3){
        a.fromBufferAttribute(P, i);
        b.fromBufferAttribute(P, i + 1);
        c.fromBufferAttribute(P, i + 2);
        if (b.sub(a).cross(c.sub(a)).length() < 1e-9) continue;
        for(let k = i; k < i + 3; k++){
            pos.push(P.getX(k), P.getY(k), P.getZ(k));
            uv.push(U.getX(k), U.getY(k));
        }
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    out.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    return out;
}
function latheMesh(pts, color, segs = 40, phase = 0) {
    let geo = new THREE.LatheGeometry(pts.map(([x, y])=>new THREE.Vector2(Math.max(x, 0), y)), segs, phase);
    if (segs < 40) {
        geo = dropFlat(geo.toNonIndexed());
        geo.computeVertexNormals();
    }
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({
        map: latheSkin(color)
    }));
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.card = true;
    return m;
}
function stWater(PAL) {
    const key = PAL.water;
    if (WTEX.has(key)) return WTEX.get(key);
    const W = ST_WATER, R = W.ripples[W.ripples.length - 1] + 0.2, ppu = W.ppu, cv = document.createElement('canvas');
    cv.width = cv.height = Math.ceil(2 * R * ppu);
    const g = cv.getContext('2d');
    g.translate(cv.width / 2, cv.height / 2);
    g.scale(ppu, ppu);
    const deep = tone(PAL.water, W.deep), gr = g.createRadialGradient(0, 0, W.r0, 0, 0, W.r1);
    gr.addColorStop(0, deep);
    gr.addColorStop(1, deep + '00');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(0, 0, W.r1, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = tone(PAL.water, W.ripple);
    g.lineWidth = W.ring;
    g.lineCap = 'round';
    const shadowC = tone(PAL.water, 0.82), stripC = tone(PAL.water, W.ripple);
    W.ripples.forEach((rr, i)=>{
        const segs = 3 - i;
        for(let j = 0; j < segs; j++){
            const a = 0.4 + i * 1.3 + j * 2 * Math.PI / segs, r = rr * (1 + 0.03 * j), e = a + 1.25 - 0.2 * i;
            g.lineWidth = W.ring * (1 - 0.2 * j);
            g.globalAlpha = 0.55;
            g.strokeStyle = shadowC;
            g.beginPath();
            g.arc(0.05, 0.07, r, a, e);
            g.stroke();
            g.globalAlpha = 0.95 - i * 0.2;
            g.strokeStyle = stripC;
            g.beginPath();
            g.arc(0, 0, r, a, e);
            g.stroke();
        }
    });
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.MeshLambertMaterial({
        map: tex,
        transparent: true,
        depthWrite: false
    });
    const out = {
        m,
        R
    };
    WTEX.set(key, out);
    return out;
}
export function santan(PAL, paper, seed = 1, q = {}) {
    const S = SANTAN, n = S.n, sec = 1 / Math.cos(Math.PI / n), K = `st:${q.ppu || PRINT.ppu}:`;
    const base = {
        ...cardOpts(paper, seed, q),
        keyline: false,
        thickness: S.thick,
        edgeColor: tone(stoneFace(PAL), 0.96)
    };
    const g = new THREE.Group(), stages = [];
    const op = (key, paint, extra = {})=>(pts)=>cut(`${K}${key}`, pts, {
                ...base,
                paint,
                back: 'mirror',
                contact: false,
                folds: allFolds,
                ...extra
            });
    const Pd = new THREE.Group(), yS = S.ped.h, sr = S.seat.r * sec;
    Pd.add(ringFacets(n, S.ped.r * sec, 0, S.ped.r * sec, yS, op('ped', paintPed(PAL), {
        back: 'kraft'
    })));
    Pd.add(ringFacets(n, S.ped.r * sec, yS - 0.02, sr, yS + S.seat.under, op('seatU', paintStone(PAL, 0.7))));
    Pd.add(ringFacets(n, sr, yS + S.seat.under, sr, yS + S.seat.under + S.seat.rim, op('seatE', paintSeat(PAL))));
    const yTop = yS + S.seat.under + S.seat.rim;
    Pd.add(ringFacets(n, sr, yTop, S.ball.R * 0.55 * sec, yTop + 0.1, op('seatT', paintStone(PAL, 1.12))));
    {
        const W = stWater(PAL), m = new THREE.Mesh(new THREE.PlaneGeometry(2 * W.R, 2 * W.R), W.m);
        m.rotation.x = -Math.PI / 2;
        m.position.y = 0.03;
        m.userData.flat = true;
        m.renderOrder = 1;
        m.receiveShadow = true;
        g.add(m);
        g.userData.wet = m;
        g.userData.staged = true;
    }
    g.add(fuse(Pd));
    const Bl = new THREE.Group(), R = S.ball.R, sq = S.ball.squash, lat = S.ball.lats, yB = yTop - S.ball.sink, hBall = 2 * R * sq;
    for(let j = 0; j < lat.length - 1; j++){
        const ra = Math.cos(lat[j] * D2R) * R * sec, ya = R * sq + Math.sin(lat[j] * D2R) * R * sq;
        const rb = Math.cos(lat[j + 1] * D2R) * R * sec, yb = R * sq + Math.sin(lat[j + 1] * D2R) * R * sq;
        const band = j === S.ball.holeBand, shade = 0.84 + 0.04 * j;
        if (!band) continue;
        {
            const nb = S.ball.bandN, sb = 1 / Math.cos(Math.PI / nb), k0 = 1 / sec * sb;
            Bl.add(ringFacets(nb, ra * k0, ya, rb * k0, yb, (pts, k)=>cut(`${K}bn${k % 2 === 0 ? 'h' + (q.idx ?? '') : ''}`, pts, {
                    ...base,
                    paint: paintBallBand(PAL, k % 2 === 0),
                    back: 'mirror',
                    contact: false,
                    folds: allFolds
                })));
        }
    }
    {
        const pts = [], lo = lat[S.ball.holeBand], hi = lat[S.ball.holeBand + 1], yAt = (d)=>R * sq + Math.sin(d * D2R) * R * sq, rAt = (d)=>Math.cos(d * D2R) * R * 1.005;
        const fk = 1 / Math.cos(Math.PI / S.ball.bandN);
        for (const d of lat)if (d < lo) pts.push([
            rAt(d) * fk,
            yAt(d)
        ]);
        pts.push([
            rAt(lo) * fk,
            yAt(lo)
        ]);
        Bl.add(latheMesh(pts, tone(stTone(PAL), 0.95), S.ball.bandN, S.ball.phase));
        const up = [];
        for (const d of [
            hi,
            (hi + 90) / 2
        ])up.push([
            rAt(d) * fk,
            yAt(d)
        ]);
        up.push([
            0,
            yAt(90)
        ]);
        Bl.add(latheMesh(up, tone(stTone(PAL), 1.02), S.ball.bandN, S.ball.phase));
    }
    g.add(fuse(Bl));
    const Cp = new THREE.Group(), cr = S.cap.r * sec, nr = S.neck.r * sec;
    Cp.add(ringFacets(n, nr, -0.25, nr, S.neck.h + 0.02, op('neck', paintStone(PAL, 0.62))));
    Cp.add(ringFacets(n, nr, S.neck.h, cr, S.neck.h + S.cap.under, op('capU', paintStone(PAL, 0.66))));
    const yR = S.neck.h + S.cap.under;
    Cp.add(ringFacets(n, cr, yR, cr, yR + S.cap.rim, op('capE', paintStone(PAL, 1.02))));
    Cp.add(ringFacets(n, cr, yR + S.cap.rim, 0.22 * sec, yR + S.cap.rim + S.cap.h, op('capT', paintStone(PAL, 1.12)), {
        lift: 0.05
    }));
    const G2 = S.gourd, yG = yR + S.cap.rim + S.cap.h - 0.06;
    const prof = (t)=>{
        const r = Math.max(G2.waist * (t < 0.95 ? 1 : 0.3), G2.b1[1] * Math.sqrt(Math.max(0, 1 - ((t - G2.b1[0]) / 0.27) ** 2)), G2.b2[1] * Math.sqrt(Math.max(0, 1 - ((t - G2.b2[0]) / 0.2) ** 2)));
        return t >= 1 ? 0 : t > 0.88 ? Math.min(r, 0.05 + (1 - t) * 0.6) : r;
    };
    {
        const pts = [];
        for(let i = 0; i <= G2.rows; i++){
            const t = i / G2.rows;
            pts.push([
                i === G2.rows ? 0 : Math.max(prof(t), 0.01),
                yG + t * G2.h
            ]);
        }
        Cp.add(latheMesh(pts, tone(stTone(PAL), 1.0), S.ball.bandN, S.ball.phase));
    }
    g.add(fuse(Cp));
    Cp.traverse((o)=>{
        if (o.isMesh) o.castShadow = false;
    });
    const yC = hBall - 0.08;
    stages.push({
        G: Pd,
        h: yB,
        full: yTop + 0.1
    }, {
        G: Bl,
        h: yC,
        full: hBall
    }, {
        G: Cp,
        h: 0,
        full: yG + G2.h
    });
    g.userData.follow = (p)=>{
        {
            const wk = smooth01(0.1, 0.42, p), wm = g.userData.wet;
            wm.visible = wk > 0.001;
            wm.scale.setScalar(Math.max(0.001, wk));
        }
        let acc = 0;
        stages.forEach((st, i)=>{
            const e = smooth01(0.1 + i * 0.22, 0.42 + i * 0.22, p);
            st.G.scale.y = Math.max(S.flat, e);
            st.G.position.y = acc + 0.02 * i;
            st.G.rotation.x = -S.tilt * Math.sin(Math.PI * e);
            acc += st.h * e;
        });
    };
    g.userData.follow(1);
    g.userData.glows = true;
    g.userData.walk = {
        heightAt: ()=>null,
        halfSpan: 0,
        halfWidth: 0
    };
    g.userData.foot = {
        len: 2 * S.cap.r,
        width: 2 * S.cap.r
    };
    return g;
}
export const LAKE_Q3E = {
    ppu: PRINT.lakePpu
};
export const LAKE_Q3E2 = {
    ppu: PRINT.lakePpu2
};
export const leifengHeight = ()=>{
    const S = LEIFENG;
    let h = S.base.h;
    for(let i = 0; i < S.tiers; i++)h += S.h0 * S.k ** i;
    return h + (S.roofH + S.spire - S.drop) * S.k ** (S.tiers - 1);
};
export const SANTAN_ROW = 9;
export function santanRow(PAL, paper, seed = 1, q = {}) {
    const g = new THREE.Group(), kids = [
        -1,
        0,
        1
    ].map((k)=>{
        const t = santan(PAL, paper, seed, q);
        t.position.z = k * SANTAN_ROW;
        g.add(t);
        return t;
    });
    g.userData.follow = (p)=>kids.forEach((t, k)=>t.userData.follow(Math.min(1, Math.max(0, p * 1.25 - k * 0.1))));
    g.userData.follow(1);
    g.userData.glows = true;
    g.userData.walk = {
        heightAt: ()=>null,
        halfSpan: 0,
        halfWidth: 0
    };
    g.userData.foot = {
        len: 2 * SANTAN_ROW + 2 * SANTAN.cap.r,
        width: 2 * SANTAN.cap.r
    };
    return g;
}
export const JINGCI = {
    base: {
        hw: 7.6,
        hd: 4.7,
        h: 0.8,
        stepW: 4.4,
        steps: 3,
        run: 0.42
    },
    hall: {
        hw: 6.3,
        hd: 3.5,
        h: 7.0
    },
    bays: 5,
    doorH: 0.6,
    eave: {
        out: 0.45,
        drop: 0.05,
        skirt: 0.6,
        inset: 1.1,
        lift: 0.35,
        pow: 4
    },
    upper: {
        h: 1.2
    },
    roof: {
        out: 0.45,
        drop: 0.2,
        inset: 0.35,
        hip: 0.35,
        gable: 1.9,
        over: 0.12,
        lift: 0.35,
        pow: 4,
        horn: 0.75
    },
    ridge: {
        h: 0.45,
        owl: 1.1,
        pearl: 0.22,
        pearlTone: 1.2,
        thick: 0.32
    },
    horn: [
        0.8,
        0.8
    ]
};
export const BELLTOWER = {
    base: {
        hw: 3.3,
        hd: 3.3,
        h: 0.6,
        stepW: 2.0,
        steps: 2,
        run: 0.4
    },
    low: {
        hw: 2.5,
        hd: 2.5,
        h: 3.6
    },
    eave: {
        out: 0.85,
        drop: 0.3,
        skirt: 0.6,
        inset: 0.7,
        lift: 0.35,
        pow: 4
    },
    upper: {
        h: 5.0
    },
    arch: [
        2.4,
        4.2,
        0.35
    ],
    roof: {
        out: 0.45,
        drop: 0.15,
        inset: 0.3,
        hip: 0.3,
        gable: 1.6,
        over: 0.32,
        lift: 0.3,
        pow: 4,
        horn: 0.75
    },
    ridge: {
        h: 0.38,
        owl: 0.85,
        pearl: 0.25,
        thick: 0.28
    },
    horn: [
        0.7,
        0.65
    ],
    bell: {
        r: 0.8,
        h: 1.55,
        gap: 0.25,
        knob: 0.3,
        beam: 0.26
    }
};
export const PINGHU = {
    hw: 6.4,
    hd: 3.2,
    h: 0.7,
    rail: {
        h: 1.0,
        in: 0.25,
        seg: 3.2
    },
    pav: {
        x: -1.9,
        z: -0.3,
        s: 0.92
    },
    stele: {
        v: 0,
        x: 4.9,
        z: -2.0,
        s: 0.82
    },
    lamps: [
        [
            5.3,
            2.2
        ]
    ],
    planters: [],
    planter: [
        0.75,
        0.45,
        0.5
    ],
    apron: 2.6,
    slab: 1.6,
    wline: 0.2,
    ripples: [
        0.4,
        1.0,
        1.75
    ],
    ripW: 0.3,
    ripTone: 0.92,
    bench: [
        -4.1,
        1.5,
        0.8,
        0.3,
        0.5
    ],
    table: [
        -2.2,
        2.1,
        0.5,
        0.62,
        0.24,
        0.38,
        0.85
    ],
    zhuang: {
        s: 1.35,
        base: [
            0.34,
            0.45
        ],
        shaft: [
            0.1,
            0.95
        ],
        lotus: [
            0.3,
            0.22
        ],
        box: [
            0.24,
            0.5
        ],
        roof: [
            0.31,
            0.42
        ],
        pearl: 0.08,
        dark: 0.7,
        warm: 0.34,
        roofTone: 0.78,
        roofLift: 0.2
    }
};
const OWL = {
    thick: 0.34,
    wrap: [
        0.85,
        0.4
    ],
    eye: [
        -0.3,
        0.4,
        0.05
    ],
    cross: [
        [
            0.02,
            0.6
        ],
        [
            -0.3,
            0.42
        ]
    ],
    prof: [
        [
            0,
            0
        ],
        [
            0.12,
            0.3
        ],
        [
            0.12,
            0.64
        ],
        [
            0.2,
            0.92
        ],
        [
            0.3,
            1.22
        ],
        [
            0.06,
            1.08
        ],
        [
            -0.08,
            0.98
        ],
        [
            -0.26,
            1.12
        ],
        [
            -0.52,
            1.14
        ],
        [
            -0.34,
            0.94
        ],
        [
            -0.22,
            0.74
        ],
        [
            -0.24,
            0.56
        ],
        [
            -0.4,
            0.42
        ],
        [
            -0.64,
            0.36
        ],
        [
            -0.8,
            0.2
        ],
        [
            -0.8,
            0
        ]
    ]
};
const TP = {
    sideWarm: 0.26,
    cols: 0.045,
    lintel: 0.12,
    dou: 0.07,
    ridges: 0.7,
    ridgeW: 0.16,
    lip: 0.5,
    dang: 0.7,
    edge: 0.14,
    hipW: 0.3
};
const tpTile = (PAL)=>tone(mix(PAL.tile, PAL.waterDeep, 0.2), 1.22);
const tpWall = (PAL)=>mix(mix(PAL.templeYellow, PAL.gamboge, 0.85), PAL.cream, 0.14);
const tpWood = (PAL)=>mix(PAL.ink, PAL.pillar, 0.35);
const tpBronze = (PAL)=>mix(mix(PAL.ink, PAL.ochre, 0.42), PAL.evergreen, 0.18);
function facet(rotY, wa, da, ya, wb, db, yb, make, { lift = 0, pow = 2 } = {}) {
    const dy = yb - ya, dz = db - da, L = Math.hypot(dy, dz), th = Math.atan2(dz, dy), N = lift ? 8 : 1, low = [];
    for(let i = 0; i <= N; i++){
        const u = -1 + 2 * i / N;
        low.push([
            u * wa,
            lift * Math.abs(u) ** pow
        ]);
    }
    const pts = wb > 1e-4 ? [
        ...low,
        [
            wb,
            L
        ],
        [
            -wb,
            L
        ]
    ] : [
        ...low,
        [
            0,
            L
        ]
    ];
    const F = new THREE.Group();
    F.rotation.y = rotY;
    const c = make(pts, {
        wa,
        wb,
        L
    });
    c.position.set(0, ya, da);
    c.rotation.x = th;
    F.add(c);
    return F;
}
function rectRing(ax, az, ya, bx, bz, yb, make, o) {
    const G = new THREE.Group();
    for(let k = 0; k < 4; k++){
        const s = k % 2;
        G.add(facet(k * Math.PI / 2, s ? az : ax, s ? ax : az, ya, s ? bz : bx, s ? bx : bz, yb, (pts, info)=>make(pts, k, s, info), o));
    }
    return G;
}
function paintTile(PAL, lift, pow, dang = true, warm = 0) {
    return (P)=>{
        const { box } = P, c = warm ? tone(mix(tpTile(PAL), PAL.ochre, warm), 1 + warm) : tpTile(PAL), cx = (box.x0 + box.x1) / 2;
        P.fill(tone(c, 0.8));
        const n = Math.max(3, Math.round(box.w / TP.ridges)), bw = box.w / n;
        P.layer((g)=>{
            for(let i = 0; i < n; i++)g.fillRect(box.x0 + i * bw + bw * 0.14, box.y0 - 1, bw * 0.72, box.h + 2);
        }, tone(c, 1.0), {
            lip: 0.3,
            shadow: 0.5,
            depth: 0.3
        });
        P.layer((g)=>{
            for(let i = 0; i <= n; i++)g.fillRect(box.x0 + i * bw - TP.ridgeW / 2, box.y0 - 1, TP.ridgeW, box.h + 2);
        }, tone(c, 1.5), {
            lip: 0.7,
            shadow: 0.9,
            depth: 0.6
        });
        const lc = (u)=>lift * Math.abs(u) ** pow, curve = (g, off)=>{
            const N = 16;
            for(let i = 0; i <= N; i++){
                const u = -1 + 2 * i / N;
                g.lineTo(cx + u * box.w / 2, box.y0 + lc(u) + off);
            }
        };
        P.layer((g)=>{
            g.beginPath();
            g.moveTo(box.x0 - 1, box.y0 - 1);
            curve(g, TP.edge);
            g.lineTo(box.x1 + 1, box.y0 - 1);
            g.closePath();
            g.fill();
        }, tone(c, 0.6), {
            lip: 0.5,
            shadow: 0.8,
            depth: 0.5
        });
        const lipW = bw * TP.lip, sag = 0.07, lips = (g, dy, th)=>{
            for(let i = 0; i < n; i++){
                const x0 = box.x0 + i * bw + (bw - lipW) / 2;
                for(let y = box.y0 + 0.45 + i % 2 * 0.3; y < box.y1 - 0.15; y += 0.6){
                    g.moveTo(x0, y + dy);
                    g.quadraticCurveTo(x0 + lipW / 2, y + dy - sag * 2, x0 + lipW, y + dy);
                    g.lineTo(x0 + lipW, y + dy + th);
                    g.quadraticCurveTo(x0 + lipW / 2, y + dy + th - sag * 2, x0, y + dy + th);
                    g.closePath();
                }
            }
        };
        P.draw((g)=>{
            g.fillStyle = tone(c, 0.55);
            g.beginPath();
            lips(g, -0.11, 0.12);
            g.fill();
        });
        P.layer((g)=>{
            lips(g, 0, 0.06);
            g.fill();
        }, tone(c, 1.12), {
            lip: 0.4,
            shadow: 0.6,
            depth: 0.4
        });
        if (dang) P.layer((g)=>{
            const n = Math.max(3, Math.round(box.w / TP.dang));
            for(let i = 0; i < n; i++){
                const u = -1 + 2 * (i + 0.5) / n, x = cx + u * box.w / 2, y = box.y0 + lc(u) + TP.edge + 0.04;
                g.moveTo(x + 0.11, y);
                g.arc(x, y, 0.11, 0, Math.PI);
            }
            g.fill();
        }, tone(c, 1.5), {
            lip: 0.6,
            shadow: 0.7,
            depth: 0.5
        });
    };
}
const paintUnder = (PAL)=>(P)=>{
        const { box } = P, c = tone(mix(tpTile(PAL), PAL.pillar, 0.3), 0.7);
        P.fill(c);
        P.draw((g)=>{
            g.strokeStyle = tone(c, 0.7);
            g.lineWidth = 0.06;
            const n = Math.max(4, Math.round(box.w / 0.5));
            for(let i = 0; i < n; i++){
                const x = box.x0 + box.w * (i + 0.5) / n;
                g.beginPath();
                g.moveTo(x, box.y0);
                g.lineTo(x, box.y1);
                g.stroke();
            }
        });
    };
function paintGable(PAL) {
    return (P)=>{
        const { box } = P, cx = (box.x0 + box.x1) / 2;
        P.fill(tone(tpWall(PAL), 0.96));
        P.layer((g)=>{
            g.beginPath();
            g.moveTo(box.x0 - 0.2, box.y0);
            g.lineTo(cx, box.y1 + 0.1);
            g.lineTo(box.x1 + 0.2, box.y0);
            g.lineTo(box.x1 - 0.42, box.y0);
            g.lineTo(cx, box.y1 - 0.36);
            g.lineTo(box.x0 + 0.42, box.y0);
            g.closePath();
            g.fill();
        }, lfCol(PAL), {
            lip: 0.7,
            shadow: 0.8,
            depth: 0.5
        });
        P.layer((g)=>{
            g.beginPath();
            g.moveTo(cx - 0.16, box.y1 - 0.4);
            g.lineTo(cx + 0.16, box.y1 - 0.4);
            g.lineTo(cx, box.y1 - 0.8);
            g.closePath();
            g.fill();
        }, tone(tpWood(PAL), 1.1), {
            lip: 0.5,
            shadow: 0.6,
            depth: 0.4
        });
    };
}
function ridgePts(L, R) {
    const h = R.h, right = [
        [
            L,
            0
        ],
        [
            L,
            h
        ]
    ];
    const pearl = [
        [
            0.5,
            h
        ],
        [
            0.42,
            h + 0.12
        ],
        [
            0,
            h + 0.14
        ]
    ];
    return [
        ...right,
        ...pearl,
        ...pearl.slice(0, -1).reverse().map(([x, y])=>[
                -x,
                y
            ]),
        ...right.slice().reverse().map(([x, y])=>[
                -x,
                y
            ])
    ];
}
const paintRidge = (PAL, R)=>(P)=>{
        const { box } = P, c = tpTile(PAL);
        P.fill(tone(c, 0.9));
        P.layer((g)=>{
            g.fillRect(box.x0 - 1, box.y0 + R.h * 0.5, box.w + 2, R.h * 0.34);
        }, tone(c, 1.5), {
            lip: 0.6,
            shadow: 0.6,
            depth: 0.4
        });
    };
const TP_HORN = {
    up: 0.72,
    vee: 0.1,
    top: [
        4,
        10
    ],
    topW: 0.16,
    prof: [
        [
            -0.8,
            -0.18
        ],
        [
            0.2,
            -0.16
        ],
        [
            0.62,
            0.04
        ],
        [
            0.88,
            0.36
        ],
        [
            1.02,
            0.76
        ],
        [
            1.03,
            0.94
        ],
        [
            0.96,
            1
        ],
        [
            0.84,
            0.74
        ],
        [
            0.6,
            0.46
        ],
        [
            0.3,
            0.32
        ],
        [
            -0.2,
            0.28
        ],
        [
            -0.8,
            0.26
        ]
    ]
};
function hornInto(F, PAL, base, K, r, y, [len, up0]) {
    const up = up0 * TP_HORN.up, pts = TP_HORN.prof.map(([x, yy])=>[
            x * len,
            yy < 0 ? yy : yy * up
        ]), c0 = tpTile(PAL);
    {
        const c = cut(`${K}horn${len}`, pts, {
            ...base,
            paint: (P)=>{
                P.gradient(tone(c0, 0.9), tone(c0, 1.2), 90);
            },
            back: 'mirror',
            contact: false
        });
        c.rotation.y = -Math.PI / 2;
        c.position.set(0, 0, -len);
        const c2 = c.clone();
        for (const [cc, sg] of [
            [
                c,
                1
            ],
            [
                c2,
                -1
            ]
        ]){
            const V = new THREE.Group();
            V.position.set(0, y, r - 0.3 + len);
            V.rotation.y = sg * TP_HORN.vee;
            V.add(cc);
            F.add(V);
        }
        for(let i = TP_HORN.top[0]; i < TP_HORN.top[1]; i++){
            const [xa, ya] = pts[i], [xb, yb] = pts[i + 1], sl = Math.hypot(xb - xa, yb - ya), w = TP_HORN.topW * len, W = new THREE.Group();
            const wc = cut(`${K}plain1.2`, [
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
                    sl
                ],
                [
                    -w,
                    sl
                ]
            ], {
                ...base,
                paint: (P)=>{
                    P.fill(tone(c0, 1.2));
                },
                back: 'mirror',
                contact: false
            });
            wc.rotation.x = Math.PI / 2;
            W.position.set(0, y + ya, r - 0.3 + xa);
            W.rotation.x = -Math.atan2(yb - ya, xb - xa);
            W.add(wc);
            F.add(W);
        }
    }
}
function cornerHorns(T, PAL, base, K, cx, cz, y, horn) {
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
            -1
        ],
        [
            -1,
            1
        ]
    ]){
        const F = new THREE.Group();
        F.rotation.y = Math.atan2(sx * cx, sz * cz);
        hornInto(F, PAL, base, K, Math.hypot(cx, cz), y, horn);
        T.add(F);
    }
}
function hipSkirt(T, PAL, base, K, ax, az, y, E, rise, horn) {
    T.add(rectRing(ax + E.out, az + E.out, y - E.drop, ax - E.inset, az - E.inset, y + rise, (pts, k, s)=>cut(`${K}sk${s}`, pts, {
            ...base,
            paint: paintTile(s && E.side ? {
                ...PAL,
                tile: tone(PAL.tile, E.side)
            } : PAL, E.lift, E.pow, true, s && !E.side ? TP.sideWarm : 0),
            back: paintUnder(PAL),
            contact: false
        }), {
        lift: E.lift,
        pow: E.pow
    }));
    cornerHorns(T, PAL, base, K, ax + E.out, az + E.out, y - E.drop + E.lift - 0.12, horn);
    const run = (E.out + E.inset) * Math.SQRT2, y0 = y + rise, yo = y - E.drop + E.lift;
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
            -1
        ],
        [
            -1,
            1
        ]
    ]){
        const F = new THREE.Group();
        F.position.set(sx * (ax - E.inset), 0, sz * (az - E.inset));
        F.rotation.y = Math.atan2(sx, sz);
        const c = cut(`${K}plain1.2`, [
            [
                0,
                y0 - 0.1
            ],
            [
                run * 0.5,
                (y0 + yo) / 2 - 0.16
            ],
            [
                run - 0.3,
                yo + 0.04
            ],
            [
                run - 0.3,
                yo + TP.hipW * 0.8
            ],
            [
                run * 0.5,
                (y0 + yo) / 2 + TP.hipW * 0.5 - 0.1
            ],
            [
                0,
                y0 + TP.hipW
            ]
        ], {
            ...base,
            paint: (P)=>{
                P.fill(tone(tpTile(PAL), 1.2));
            },
            back: 'mirror',
            contact: false
        });
        c.rotation.y = -Math.PI / 2;
        F.add(c);
        T.add(F);
    }
}
function hipGable(T, PAL, base, K, ax, az, y, R, ridge, horn) {
    hipSkirt(T, PAL, base, K, ax, az, y, R, R.hip, [
        horn[0] * (R.horn || 1),
        horn[1]
    ]);
    const gx = ax - R.inset, gz = az - R.inset, y1 = y + R.hip, y2 = y1 + R.gable;
    for (const k of [
        0,
        2
    ])T.add(facet(k * Math.PI / 2, gx + R.over, gz + 0.12, y1 - 0.1, gx + R.over, 0, y2, (pts)=>cut(`${K}slope`, pts, {
            ...base,
            paint: paintTile(PAL, 0, 2, false),
            back: paintUnder(PAL),
            contact: false
        })));
    for (const k of [
        1,
        3
    ])T.add(facet(k * Math.PI / 2, gz, gx, y1, 0, gx, y2 - 0.05, (pts)=>cut(`${K}gable`, pts, {
            ...base,
            paint: paintGable(PAL),
            back: 'kraft',
            contact: false
        })));
    const Lr = gx + R.over, t2 = ridge.thick / 2;
    for (const sg of [
        1,
        -1
    ]){
        const rc = cut(`${K}ridge`, ridgePts(Lr, ridge), {
            ...base,
            paint: paintRidge(PAL, ridge),
            back: 'mirror',
            contact: false
        });
        rc.position.set(0, y2 - 0.3, sg * t2);
        if (sg < 0) rc.rotation.y = Math.PI;
        T.add(rc);
    }
    {
        const o = ridge.owl, t = Math.max(t2 + 0.08, o * OWL.thick / 2), c0 = tpTile(PAL);
        const prof = OWL.prof.map(([x, y])=>[
                x * o,
                y * o
            ]), paintOwl = (P)=>{
            P.gradient(tone(c0, 0.8), tone(c0, 1.1), 90);
            P.layer((g)=>{
                g.beginPath();
                g.arc(OWL.eye[0] * o, OWL.eye[1] * o, OWL.eye[2] * o, 0, Math.PI * 2);
                g.fill();
            }, tone(c0, 1.5), {
                lip: 0.6,
                shadow: 0.6,
                depth: 0.4
            });
            P.layer((g)=>{
                g.fillRect(-o, 0, o * 1.4, o * 0.12);
            }, tone(c0, 0.62), {
                lip: 0.4,
                shadow: 0.5,
                depth: 0.3
            });
        };
        const cross = (hh)=>[
                [
                    -t,
                    0
                ],
                [
                    t,
                    0
                ],
                [
                    t,
                    hh * 0.82
                ],
                [
                    t * 0.5,
                    hh
                ],
                [
                    -t * 0.5,
                    hh
                ],
                [
                    -t,
                    hh * 0.82
                ]
            ];
        for (const sx of [
            1,
            -1
        ]){
            const O = new THREE.Group();
            O.position.set(sx * Lr, y2 - 0.3, 0);
            if (sx < 0) O.rotation.y = Math.PI;
            for (const sg of [
                1,
                -1
            ]){
                const pc = cut(`${K}owl`, prof, {
                    ...base,
                    paint: paintOwl,
                    back: 'mirror',
                    contact: false
                });
                pc.position.z = sg * t;
                O.add(pc);
            }
            for(let i = 0; i + 1 < prof.length; i++){
                const [xa, ya] = prof[i], [xb, yb] = prof[i + 1], len = Math.hypot(xb - xa, yb - ya), W = new THREE.Group(), lit = Math.round((OWL.wrap[0] + OWL.wrap[1] * Math.max(0, (xa - xb) / len)) * 5) / 5;
                const wc = cut(`${K}plain${lit}`, [
                    [
                        0,
                        -t
                    ],
                    [
                        len,
                        -t
                    ],
                    [
                        len,
                        t
                    ],
                    [
                        0,
                        t
                    ]
                ], {
                    ...base,
                    paint: (P)=>{
                        P.fill(tone(c0, lit));
                    },
                    back: 'mirror',
                    contact: false
                });
                wc.rotation.x = -Math.PI / 2;
                W.position.set(xa, ya, 0);
                W.rotation.z = Math.atan2(yb - ya, xb - xa);
                W.add(wc);
                O.add(W);
            }
            for (const [x, hh] of OWL.cross){
                const ow = cut(`${K}plain1`, cross(hh * o), {
                    ...base,
                    paint: (P)=>{
                        P.fill(tone(c0, 1));
                    },
                    back: 'mirror',
                    contact: false
                });
                ow.rotation.y = Math.PI / 2;
                ow.position.x = x * o;
                O.add(ow);
            }
            T.add(O);
        }
    }
    {
        const pr = ridge.pearl, yb = y2 - 0.3 + ridge.h + 0.1, prof = [];
        for(let i = 0; i <= 10; i++){
            const a = -Math.PI / 2 + i * Math.PI / 10;
            prof.push([
                Math.max(0.001, Math.cos(a) * pr),
                yb + pr + Math.sin(a) * pr * 1.1
            ]);
        }
        T.add(latheMesh(prof, ridge.pearlTone ? tone(mix(PAL.ochre, PAL.tile, 0.5), ridge.pearlTone) : PAL.gamboge));
    }
    {
        const cap = cut(`${K}ridgecap`, [
            [
                -Lr + 0.5,
                -t2
            ],
            [
                Lr - 0.5,
                -t2
            ],
            [
                Lr - 0.5,
                t2
            ],
            [
                -Lr + 0.5,
                t2
            ]
        ], {
            ...base,
            paint: (P)=>{
                P.fill(tone(tpTile(PAL), 1.35));
            },
            back: 'kraft',
            contact: false
        });
        cap.rotation.x = -Math.PI / 2;
        cap.position.y = y2 - 0.3 + ridge.h;
        T.add(cap);
    }
    for (const sx of [
        1,
        -1
    ])for (const sz of [
        1,
        -1
    ]){
        const run = gz + 0.12, len = Math.hypot(run, y2 - y1), c = cut(`${K}plain1.2`, [
            [
                0,
                0
            ],
            [
                len,
                0
            ],
            [
                len,
                TP.hipW
            ],
            [
                0,
                TP.hipW
            ]
        ], {
            ...base,
            paint: (P)=>{
                P.fill(tone(tpTile(PAL), 1.2));
            },
            back: 'mirror',
            contact: false
        });
        const F = new THREE.Group();
        F.position.set(sx * (gx + R.over - 0.06), y2 - 0.04, 0);
        F.rotation.y = sz > 0 ? -Math.PI / 2 : Math.PI / 2;
        c.rotation.z = -Math.atan2(y2 - y1, run);
        F.add(c);
        T.add(F);
    }
    return y2 - 0.3 + Math.max(ridge.owl, ridge.h + 0.1 + ridge.pearl * 2.1);
}
const glowCut = (g, lines)=>{
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.globalAlpha = 1;
    g.lineWidth = 0.08;
    for (const [x0, y0, x1, y1] of lines){
        g.beginPath();
        g.moveTo(x0, y0);
        g.lineTo(x1, y1);
        g.stroke();
    }
    g.restore();
};
function paintTpWall(PAL, kind, bays = 1, sign = '', opt = {}) {
    return (P)=>{
        const { box } = P, w = box.w, h = box.h, c = tpWall(PAL), lin = h * TP.lintel, dou = h * TP.dou, top = box.y1 - lin - dou, bw = w / bays, col = Math.max(0.2, w * TP.cols / Math.sqrt(bays));
        P.gradient(tone(c, 0.92), tone(c, 1.04), 90);
        P.felt(0.06);
        P.layer((g)=>{
            g.fillRect(box.x0 - 1, box.y0 - 1, w + 2, h * 0.14 + 1);
        }, tone(stoneWarm(PAL), 0.92), {
            lip: 0.6,
            shadow: 0.5,
            depth: 0.3
        });
        P.layer((g)=>{
            g.fillRect(box.x0 - 1, box.y0 + h * 0.14, w + 2, 0.09);
        }, tone(c, 0.72), {
            lip: 0.4,
            shadow: 0.4,
            depth: 0.3
        });
        const round = (cx, cy, r)=>{
            P.layer((g)=>{
                g.beginPath();
                g.arc(cx, cy, r + (opt.wan ? 0.24 : 0.12), 0, Math.PI * 2);
                g.fill();
            }, tpWood(PAL), {
                lip: 0.8,
                shadow: 0.8,
                depth: 0.6
            });
            P.layer((g)=>{
                g.beginPath();
                g.arc(cx, cy, r, 0, Math.PI * 2);
                g.fill();
            }, lfPaper(PAL), {
                lip: 0,
                shadow: 0.5,
                depth: 0.3
            });
            const ls = [];
            for (const d of [
                -0.4,
                0.4
            ])ls.push([
                cx + d * r,
                cy - r * 0.9,
                cx + d * r,
                cy + r * 0.9
            ], [
                cx - r * 0.9,
                cy + d * r,
                cx + r * 0.9,
                cy + d * r
            ]);
            if (opt.wan) {
                ls.length = 0;
                for (const [xa, ya, xb, yb] of [
                    [
                        -0.944,
                        0.33,
                        0.944,
                        0.33
                    ],
                    [
                        -0.944,
                        -0.33,
                        0.944,
                        -0.33
                    ],
                    [
                        -0.3,
                        0.33,
                        -0.3,
                        0.954
                    ],
                    [
                        0.3,
                        0.33,
                        0.3,
                        0.954
                    ],
                    [
                        0,
                        -0.33,
                        0,
                        0.33
                    ],
                    [
                        -0.62,
                        -0.33,
                        -0.62,
                        0.33
                    ],
                    [
                        0.62,
                        -0.33,
                        0.62,
                        0.33
                    ],
                    [
                        -0.3,
                        -0.33,
                        -0.3,
                        -0.954
                    ],
                    [
                        0.3,
                        -0.33,
                        0.3,
                        -0.954
                    ]
                ])ls.push([
                    cx + xa * r,
                    cy + ya * r,
                    cx + xb * r,
                    cy + yb * r
                ]);
            }
            P.glow((g)=>{
                g.globalAlpha = GLOW.win;
                g.beginPath();
                g.arc(cx, cy, r, 0, Math.PI * 2);
                g.fill();
                glowCut(g, ls);
            });
            P.draw((g)=>{
                g.strokeStyle = lfLattice(PAL);
                g.lineWidth = opt.wan ? 0.14 : 0.08;
                for (const [x0, y0, x1, y1] of ls){
                    g.beginPath();
                    g.moveTo(x0, y0);
                    g.lineTo(x1, y1);
                    g.stroke();
                }
            });
        };
        const door = (x0, dw, dh)=>{
            const y0 = box.y0 + h * 0.06;
            P.layer((g)=>{
                g.fillRect(x0 - 0.08, y0 - 0.5, dw + 0.16, dh + 0.58);
            }, tpWood(PAL), {
                lip: 0.7,
                shadow: 0.8,
                depth: 0.6
            });
            P.layer((g)=>{
                g.fillRect(x0, y0 + dh * 0.3, dw, dh * 0.7);
            }, lfPaper(PAL), {
                lip: 0,
                shadow: 0.5,
                depth: 0.3
            });
            const ls = [], nx = Math.max(3, Math.round(dw / 0.42));
            for(let i = 1; i < nx; i++)ls.push([
                x0 + dw * i / nx,
                y0,
                x0 + dw * i / nx,
                y0 + dh
            ]);
            for(let i = 1; i < 4; i++){
                const y = y0 + dh * 0.3 + dh * 0.7 * i / 4;
                ls.push([
                    x0,
                    y,
                    x0 + dw,
                    y
                ]);
            }
            P.glow((g)=>{
                g.globalAlpha = GLOW.win;
                g.fillRect(x0, y0 + dh * 0.3, dw, dh * 0.7);
                glowCut(g, ls);
            });
            P.layer((g)=>{
                g.fillRect(x0, y0, dw, dh * 0.3 - 0.06);
            }, tpWood(PAL), {
                lip: 0.4,
                shadow: 0.4,
                depth: 0.3
            });
            P.draw((g)=>{
                g.strokeStyle = lfLattice(PAL);
                g.lineWidth = 0.08;
                for (const [xa, ya, xb, yb] of ls){
                    g.beginPath();
                    g.moveTo(xa, ya);
                    g.lineTo(xb, yb);
                    g.stroke();
                }
            });
        };
        if (kind === 'front') for(let b = 0; b < bays; b++){
            const x0 = box.x0 + b * bw;
            if (b === 0 || b === bays - 1) round(x0 + bw / 2, box.y0 + (top - box.y0) * 0.56, Math.min(bw, top - box.y0) * 0.27);
            else door(x0 + col * 0.7, bw - col * 1.4, (top - box.y0) * JINGCI.doorH);
        }
        if (kind === 'side' || kind === 'back' || kind === 'plain') {
            const n = kind === 'back' ? 3 : kind === 'side' ? 2 : 1;
            P.layer((g)=>{
                for(let i = 0; i < n; i++)g.fillRect(box.x0 + w * (i + 0.1) / n, box.y0 + h * 0.2, w * 0.8 / n, top - box.y0 - h * 0.26);
            }, tone(c, 0.86), {
                lip: 0.6,
                shadow: 0.6,
                depth: 0.4
            });
        }
        if (kind === 'side') for (const u of [
            0.28,
            0.72
        ])round(box.x0 + w * u, box.y0 + (top - box.y0) * 0.56, Math.min(w, top - box.y0) * 0.17);
        if (kind === 'back') for (const u of [
            0.2,
            0.5,
            0.8
        ])round(box.x0 + w * u, box.y0 + (top - box.y0) * 0.56, Math.min(w / 3, top - box.y0) * 0.17);
        if (kind === 'low') {
            const cx = (box.x0 + box.x1) / 2, dw = w * 0.32, dh = h * 0.32, y0 = box.y0 + 0.02;
            const arch = (g, e)=>{
                g.beginPath();
                g.moveTo(cx - dw / 2 - e, y0 - 1);
                g.lineTo(cx - dw / 2 - e, y0 + dh - dw / 2);
                g.arc(cx, y0 + dh - dw / 2, dw / 2 + e, Math.PI, 0, true);
                g.lineTo(cx + dw / 2 + e, y0 - 1);
                g.closePath();
                g.fill();
            };
            P.layer((g)=>arch(g, 0.2), tone(stoneWarm(PAL), 1.05), {
                lip: 0.8,
                shadow: 0.8,
                depth: 0.6
            });
            P.layer((g)=>arch(g, 0), lfDark(PAL), {
                lip: 0,
                shadow: 0,
                depth: 0.2,
                shade: 0
            });
            P.glow((g)=>{
                g.globalAlpha = GLOW.door;
                arch(g, -0.08);
            });
        }
        P.layer((g)=>{
            for(let b = 0; b <= bays; b++){
                const x = b === 0 ? box.x0 - 1 : b === bays ? box.x1 - col : box.x0 + b * bw - col / 2;
                g.fillRect(x, box.y0 - 1, b === 0 || b === bays ? col + 1 : col, h + 2);
            }
        }, lfCol(PAL), {
            lip: 0.9,
            shadow: 0.9,
            depth: 0.7
        });
        P.layer((g)=>{
            g.fillRect(box.x0 - 1, top, w + 2, lin);
        }, mix(PAL.pillar, PAL.ink, 0.25), {
            lip: 1,
            shadow: 1,
            depth: 0.8
        });
        P.layer((g)=>{
            const n = Math.max(3, Math.round(w / 1.1));
            for(let i = 0; i < n; i++)g.fillRect(box.x0 + w * (i + 0.18) / n, top + lin * 0.22, w * 0.64 / n, lin * 0.56);
        }, mix(PAL.jade, PAL.ink, 0.2), {
            lip: 0.4,
            shadow: 0.3,
            depth: 0.2
        });
        P.layer((g)=>{
            const n = Math.max(3, Math.round(w / 1.1));
            for(let i = 0; i < n; i++)g.fillRect(box.x0 + w * (i + 0.44) / n, top + lin * 0.34, w * 0.12 / n, lin * 0.32);
        }, PAL.gamboge, {
            lip: 0.2,
            shadow: 0.2,
            depth: 0.2
        });
        P.layer((g)=>{
            const n = Math.max(4, Math.round(w / 0.75));
            for(let i = 0; i < n; i++)g.fillRect(box.x0 + w * (i + 0.22) / n, box.y1 - dou, w * 0.56 / n, dou + 1);
        }, tone(PAL.cream, 0.92), {
            lip: 0.6,
            shadow: 0.8,
            depth: 0.5
        });
        if (sign) {
            const cx = (box.x0 + box.x1) / 2, pw = 0.74 * sign.length + 0.3, ph = kind === 'low' ? 0.8 : 0.95, py = top - ph - (kind === 'low' ? 0.86 : 0.12);
            P.glow((g)=>{
                g.save();
                g.globalCompositeOperation = 'destination-out';
                g.globalAlpha = 1;
                g.fillRect(cx - pw / 2 - 0.05, py - 0.05, pw + 0.1, ph + 0.1);
                g.restore();
            });
            P.layer((g)=>{
                g.fillRect(cx - pw / 2, py, pw, ph);
            }, mix(PAL.ink, PAL.jade, 0.25), {
                lip: 1,
                shadow: 0.9,
                depth: 0.7
            });
            P.draw((g)=>{
                g.save();
                g.translate(cx, py + ph / 2);
                g.scale(1, -1);
                g.fillStyle = PAL.cream;
                g.font = '700 0.68px "PingFang SC", "Heiti SC", sans-serif';
                g.textAlign = 'center';
                g.textBaseline = 'middle';
                g.fillText(sign, 0, 0.02);
                g.restore();
            });
        }
    };
}
function paintUpperBand(PAL) {
    return (P)=>{
        const { box } = P, c = tpWall(PAL), n = Math.max(3, Math.round(box.w / 1.4));
        P.fill(tone(c, 0.92));
        P.felt(0.2);
        P.layer((g)=>{
            for(let i = 0; i < n; i++)g.fillRect(box.x0 + box.w * (i + 0.2) / n - 0.08, box.y0 + box.h * 0.3 - 0.08, box.w * 0.6 / n + 0.16, box.h * 0.4 + 0.16);
        }, tpWood(PAL), {
            lip: 0.6,
            shadow: 0.6,
            depth: 0.4
        });
        P.layer((g)=>{
            for(let i = 0; i < n; i++)g.fillRect(box.x0 + box.w * (i + 0.2) / n, box.y0 + box.h * 0.3, box.w * 0.6 / n, box.h * 0.4);
        }, tone(lfPaper(PAL), 0.85), {
            lip: 0,
            shadow: 0.5,
            depth: 0.3
        });
        P.glow((g)=>{
            g.globalAlpha = GLOW.win;
            for(let i = 0; i < n; i++)g.fillRect(box.x0 + box.w * (i + 0.2) / n, box.y0 + box.h * 0.3, box.w * 0.6 / n, box.h * 0.4);
        });
        P.layer((g)=>{
            g.fillRect(box.x0 - 1, box.y1 - box.h * 0.2, box.w + 2, 1);
        }, tpWood(PAL), {
            lip: 0.8,
            shadow: 0.8,
            depth: 0.6
        });
    };
}
const paintDeck = (PAL, slab = 1.2)=>(P)=>{
        const { box } = P, c = tone(stoneWarm(PAL), 1.04), r = rng(17);
        P.fill(stoneJoint(PAL));
        const rows = Math.max(2, Math.round(box.h / slab)), hh = box.h / rows;
        for(let j = 0; j < rows; j++)P.layer((g)=>{
            let x = box.x0 - r() * slab;
            while(x < box.x1){
                const l = slab * (0.9 + r() * 0.7);
                g.fillRect(x + 0.03, box.y0 + j * hh + 0.03, l - 0.06, hh - 0.06);
                x += l;
            }
        }, tone(c, 0.9 + 0.14 * r()), {
            lip: 0.5,
            shadow: 0.4,
            depth: 0.3
        });
        P.layer((g)=>{
            for(let j = 0; j < rows; j++)for(let x = box.x0 + r() * slab * 2; x < box.x1 - slab; x += slab * (2.5 + r() * 3))g.fillRect(x + 0.03, box.y0 + j * hh + 0.03, slab - 0.06, hh - 0.06);
        }, tone(c, 0.8), {
            lip: 0.4,
            shadow: 0.3,
            depth: 0.2
        });
    };
function stoneBase(B, PAL, base, K, S) {
    B.add(rectRing(S.hw, S.hd, 0, S.hw, S.hd, S.h, (pts, k, s)=>cut(`${K}base${s}`, pts, {
            ...base,
            paint: paintLfBase(PAL),
            back: 'kraft',
            folds: [
                'bottom'
            ]
        })));
    const deck = cut(`${K}deck`, [
        [
            -S.hw,
            -S.hd
        ],
        [
            S.hw,
            -S.hd
        ],
        [
            S.hw,
            S.hd
        ],
        [
            -S.hw,
            S.hd
        ]
    ], {
        ...base,
        paint: paintDeck(PAL),
        back: 'kraft',
        contact: false
    });
    deck.rotation.x = -Math.PI / 2;
    deck.position.y = S.h + 0.01;
    B.add(deck);
    if (!S.steps) return;
    const rise = S.h / (S.steps + 1), hw = S.stepW / 2;
    for(let i = 0; i < S.steps; i++){
        const z = S.hd + (S.steps - i) * S.run, y = (i + 1) * rise;
        B.add(facet(0, hw, z, y - rise, hw, z, y, (pts)=>cut(`${K}riser`, pts, {
                ...base,
                paint: (P)=>{
                    P.fill(tone(stoneWarm(PAL), 0.6));
                },
                back: 'kraft',
                contact: false
            })));
        const t = cut(`${K}tread`, [
            [
                -hw,
                0
            ],
            [
                hw,
                0
            ],
            [
                hw,
                S.run + 0.02
            ],
            [
                -hw,
                S.run + 0.02
            ]
        ], {
            ...base,
            paint: (P)=>{
                P.fill(tone(stoneWarm(PAL), 1.08));
                P.felt(0.15);
            },
            back: 'kraft',
            contact: false
        });
        t.rotation.x = -Math.PI / 2;
        t.position.set(0, y + 0.005, z);
        B.add(t);
    }
}
const FOLD = {
    wall: 0.82,
    cap: 0.7,
    lay: 0.02,
    flat: 0.03,
    back: 0.5,
    lift: 0.45
};
const foldUp = (t)=>{
    const u = Math.max(0, Math.min(1, t)) - 1;
    return 1 + (FOLD.back + 1) * u ** 3 + FOLD.back * u * u;
};
function telescope(g, stages, t0 = 0.02, dt = 0.33, len = 0.31) {
    const last = stages.length - 1, w0 = (st, i)=>st.win ? st.win[0] : t0 + i * dt, wl = (st)=>st.win ? st.win[1] - st.win[0] : len;
    g.userData.staged = true;
    g.userData.stageE = [];
    g.userData.follow = (p)=>{
        let acc = 0;
        stages.forEach((st, i)=>{
            const e = smooth01(w0(st, i), w0(st, i) + wl(st), p), over = i === last ? Math.max(0, p - 1) : 0;
            g.userData.stageE[i] = e;
            if (!i && stages.length > 1) {
                st.G.scale.y = Math.max(0.03, e);
                acc = st.h * e;
                return;
            }
            if (st.walls) {
                const q = Math.max(0, Math.min(1, (p - w0(st, i)) / wl(st))), w = foldUp(q / FOLD.wall), c = smooth01(FOLD.cap, 1, q), ang = (w - 1) * Math.PI / 2;
                st.walls.forEach((m, k)=>{
                    m.rotation.x = ang;
                    m.position.y = FOLD.lay * (k + 1) * Math.max(0, 1 - w);
                });
                st.G.position.y = acc;
                st.G.visible = true;
                const top = Math.max(FOLD.lay * 6, st.wallH * Math.sin(Math.max(0, Math.min(1, w)) * Math.PI / 2));
                const gap = FOLD.lift * Math.sin(Math.PI * Math.min(1, q * 1.25 + 0.2)) * (1 - c);
                st.cap.position.y = top + gap;
                st.cap.scale.y = Math.max(FOLD.flat, c);
                acc += top + gap + (st.h - st.wallH) * c;
                return;
            }
            if (st.fold) {
                st.G.position.y = acc;
                st.G.scale.y = Math.max(FOLD.flat, e) + over;
                st.G.visible = true;
                acc += st.h * e;
                return;
            }
            st.G.position.y = acc - st.full * (1 - e);
            acc = st.G.position.y + st.h;
            if (i === last) st.G.scale.y = 1 + over;
            st.G.visible = e > 0.001;
        });
    };
    g.userData.follow(1);
    g.userData.walk = {
        heightAt: ()=>null,
        halfSpan: 0,
        halfWidth: 0
    };
}
const faceCam = (g)=>{
    const R = new THREE.Group();
    R.rotation.y = -Math.PI / 2;
    g.add(R);
    return R;
};
export function jingciHall(PAL, paper, seed = 1, q = {}) {
    const S = JINGCI, base = cardOpts(paper, seed, q), K = `jc:${base.pxPerUnit}:`, g = new THREE.Group(), R = faceCam(g), stages = [];
    const B = new THREE.Group();
    stoneBase(B, PAL, base, K, S.base);
    R.add(fuse(B));
    stages.push({
        G: B,
        h: S.base.h,
        full: S.base.h
    });
    const Hl = new THREE.Group(), Cap = new THREE.Group(), { hw, hd, h } = S.hall;
    const ring = rectRing(hw, hd, 0, hw, hd, h, (pts, k, s)=>{
        const kind = s ? 'side' : k === 0 ? 'front' : 'back';
        return cut(`${K}wall${kind}`, pts, {
            ...base,
            paint: paintTpWall(PAL, kind, s ? 1 : S.bays, kind === 'front' ? '净慈禅寺' : ''),
            back: 'kraft',
            folds: [
                'bottom'
            ]
        });
    });
    Hl.add(ring, Cap);
    hipSkirt(Cap, PAL, base, K + 'e:', hw, hd, 0, S.eave, S.eave.skirt, S.horn);
    fuse(Cap);
    R.add(Hl);
    stages[0].win = [
        0.02,
        0.2
    ];
    stages.push({
        G: Hl,
        win: [
            0.17,
            0.76
        ],
        walls: ring.children.map((F)=>F.children[0]),
        cap: Cap,
        wallH: h,
        h: h + S.eave.skirt,
        full: h + S.eave.skirt
    });
    const U = new THREE.Group(), uw = hw - S.eave.inset, ud = hd - S.eave.inset;
    U.add(rectRing(uw, ud, -0.2, uw, ud, S.upper.h, (pts, k, s)=>cut(`${K}up${s}`, pts, {
            ...base,
            paint: paintUpperBand(PAL),
            back: 'kraft',
            contact: false
        })));
    const top = hipGable(U, PAL, base, K + 'r:', uw, ud, S.upper.h, S.roof, S.ridge, S.horn);
    R.add(fuse(U));
    stages.push({
        G: U,
        win: [
            0.72,
            1
        ],
        fold: true,
        h: top,
        full: top + 0.3
    });
    telescope(g, stages);
    g.userData.glows = true;
    g.userData.wallParts = {
        walls: stages[1].walls,
        wallH: h,
        cap: Cap,
        over: S.eave.over ?? S.eave.out ?? 0,
        roof: U
    };
    g.userData.foot = {
        len: 2 * S.base.hw,
        width: 2 * S.base.hd
    };
    return g;
}
export const jingciHeight = ()=>{
    const S = JINGCI;
    return S.base.h + S.hall.h + S.eave.skirt + S.upper.h + S.roof.hip + S.roof.gable - 0.3 + Math.max(S.ridge.owl, S.ridge.h + 0.1 + S.ridge.pearl * 2.1);
};
const BELLMAT = new Map();
function bellMat(PAL) {
    if (BELLMAT.has(PAL.ink)) return BELLMAT.get(PAL.ink);
    const c = tpBronze(PAL), cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 256;
    const g = cv.getContext('2d');
    g.fillStyle = tone(c, 1.5);
    g.fillRect(0, 0, 256, 256);
    const band = (v0, v1, col)=>{
        g.fillStyle = col;
        g.fillRect(0, 256 * (1 - v1), 256, 256 * (v1 - v0));
    };
    band(0, 0.16, tone(c, 0.8));
    band(0.16, 0.3, tone(c, 2.3));
    band(0.3, 0.34, tone(c, 0.9));
    band(0.5, 0.56, tone(c, 2.1));
    band(0.56, 0.59, tone(c, 0.9));
    band(0.74, 0.79, tone(c, 2.1));
    band(0.79, 0.82, tone(c, 0.9));
    band(0.88, 1, tone(c, 1.1));
    g.fillStyle = tone(c, 2.4);
    for(let i = 0; i < 16; i++){
        g.beginPath();
        g.arc((i + 0.5) * 16, 256 * (1 - 0.66), 4.5, 0, Math.PI * 2);
        g.fill();
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.MeshLambertMaterial({
        map: tex
    });
    BELLMAT.set(PAL.ink, m);
    return m;
}
export function bellTower(PAL, paper, seed = 1, q = {}) {
    const S = BELLTOWER, base = cardOpts(paper, seed, q), K = `bt:${base.pxPerUnit}:`, g = new THREE.Group(), R = faceCam(g), stages = [];
    const B = new THREE.Group();
    stoneBase(B, PAL, base, K, S.base);
    R.add(fuse(B));
    stages.push({
        G: B,
        h: S.base.h,
        full: S.base.h
    });
    const Lw = new THREE.Group(), { hw, hd, h } = S.low;
    Lw.add(rectRing(hw, hd, 0, hw, hd, h, (pts, k)=>cut(`${K}low${k === 0 ? 'door' : ''}`, pts, {
            ...base,
            paint: paintTpWall(PAL, k === 0 ? 'low' : 'plain', 1, k === 0 ? '钟楼' : ''),
            back: 'kraft',
            folds: [
                'bottom'
            ]
        })));
    hipSkirt(Lw, PAL, base, K + 'e:', hw, hd, h, S.eave, S.eave.skirt, S.horn);
    R.add(fuse(Lw));
    stages.push({
        G: Lw,
        h: h + S.eave.skirt,
        full: h + S.eave.skirt
    });
    const U = new THREE.Group(), uw = hw - S.eave.inset, [aw, ah, sill] = S.arch, uh = S.upper.h;
    const hole = [
        [
            -aw / 2,
            sill
        ],
        [
            aw / 2,
            sill
        ],
        [
            aw / 2,
            sill + ah - aw / 2
        ]
    ];
    for(let i = 1; i < 12; i++){
        const a = i / 12 * Math.PI;
        hole.push([
            Math.cos(a) * aw / 2,
            sill + ah - aw / 2 + Math.sin(a) * aw / 2
        ]);
    }
    hole.push([
        -aw / 2,
        sill + ah - aw / 2
    ]);
    U.add(rectRing(uw, uw, -0.2, uw, uw, uh, (pts)=>cut(`${K}up`, pts, {
            ...base,
            holes: [
                hole.map(([x, y])=>[
                        x,
                        y + 0.2
                    ])
            ],
            back: (P)=>{
                P.fill(tone(tpWall(PAL), 0.42));
            },
            contact: false,
            paint: (P)=>{
                const { box } = P, c = tpWall(PAL), cx = (box.x0 + box.x1) / 2, y0 = box.y0 + 0.2 + sill;
                P.gradient(tone(c, 0.9), tone(c, 1.05), 90);
                P.felt(0.2);
                P.layer((g2)=>{
                    g2.beginPath();
                    g2.moveTo(cx - aw / 2 - 0.2, y0 - 0.16);
                    g2.lineTo(cx - aw / 2 - 0.2, y0 + ah - aw / 2);
                    g2.arc(cx, y0 + ah - aw / 2, aw / 2 + 0.2, Math.PI, 0, true);
                    g2.lineTo(cx + aw / 2 + 0.2, y0 - 0.16);
                    g2.closePath();
                    g2.fill();
                }, lfCol(PAL), {
                    lip: 0.9,
                    shadow: 0.9,
                    depth: 0.7
                });
                P.layer((g2)=>{
                    g2.fillRect(box.x0 - 1, box.y0 - 1, 0.3 + 1, box.h + 2);
                    g2.fillRect(box.x1 - 0.3, box.y0 - 1, 1.3, box.h + 2);
                }, lfCol(PAL), {
                    lip: 0.9,
                    shadow: 0.9,
                    depth: 0.7
                });
                P.layer((g2)=>{
                    g2.fillRect(box.x0 - 1, box.y1 - 0.5, box.w + 2, 0.24);
                }, tpWood(PAL), {
                    lip: 1,
                    shadow: 1,
                    depth: 0.8
                });
                P.layer((g2)=>{
                    const n = 6;
                    for(let i = 0; i < n; i++)g2.fillRect(box.x0 + box.w * (i + 0.22) / n, box.y1 - 0.24, box.w * 0.56 / n, 1);
                }, tone(PAL.cream, 0.92), {
                    lip: 0.6,
                    shadow: 0.8,
                    depth: 0.5
                });
            }
        })));
    {
        const fl = cut(`${K}floor`, [
            [
                -uw,
                -uw
            ],
            [
                uw,
                -uw
            ],
            [
                uw,
                uw
            ],
            [
                -uw,
                uw
            ]
        ], {
            ...base,
            contact: false,
            back: 'kraft',
            paint: (P)=>{
                P.fill(tone(tpWood(PAL), 0.8));
                P.glow((g2)=>{
                    g2.globalAlpha = 0.22;
                    g2.fillRect(P.box.x0, P.box.y0, P.box.w, P.box.h);
                });
            }
        });
        fl.rotation.x = -Math.PI / 2;
        fl.position.y = sill - 0.05;
        U.add(fl);
    }
    {
        const b = S.bell, y0 = sill + b.gap, yT = y0 + b.h, prof = [
            [
                b.r * 0.84,
                0
            ],
            [
                b.r,
                0
            ],
            [
                b.r * 0.9,
                0.12
            ],
            [
                b.r * 0.78,
                0.38
            ],
            [
                b.r * 0.72,
                0.7
            ],
            [
                b.r * 0.6,
                0.9
            ],
            [
                b.r * 0.34,
                0.985
            ],
            [
                0,
                1
            ]
        ].map(([r, t])=>[
                r,
                y0 + t * b.h
            ]);
        const bell = latheMesh(prof, '#ffffff');
        bell.material = bellMat(PAL);
        U.add(bell);
        for (const a of [
            0,
            Math.PI / 2
        ]){
            const kn = cut(`${K}knob`, [
                [
                    -0.3,
                    0
                ],
                [
                    0.3,
                    0
                ],
                [
                    0.34,
                    b.knob * 0.55
                ],
                [
                    0.16,
                    b.knob
                ],
                [
                    -0.16,
                    b.knob
                ],
                [
                    -0.34,
                    b.knob * 0.55
                ]
            ], {
                ...base,
                paint: (P)=>{
                    P.fill(tone(tpBronze(PAL), 0.8));
                },
                back: 'mirror',
                contact: false
            });
            kn.rotation.y = a;
            kn.position.y = yT - 0.04;
            U.add(kn);
        }
        for (const a of [
            0,
            Math.PI / 2
        ]){
            const bm = cut(`${K}beam`, [
                [
                    -uw,
                    0
                ],
                [
                    uw,
                    0
                ],
                [
                    uw,
                    b.beam
                ],
                [
                    -uw,
                    b.beam
                ]
            ], {
                ...base,
                paint: (P)=>{
                    P.fill(tone(tpWood(PAL), 1.2));
                },
                back: 'mirror',
                contact: false
            });
            bm.rotation.y = a;
            bm.position.y = yT + b.knob - 0.06;
            U.add(bm);
        }
        const ceil = cut(`${K}ceil`, [
            [
                -uw,
                -uw
            ],
            [
                uw,
                -uw
            ],
            [
                uw,
                uw
            ],
            [
                -uw,
                uw
            ]
        ], {
            ...base,
            paint: (P)=>{
                P.fill(tone(tpWood(PAL), 0.9));
            },
            back: 'kraft',
            contact: false
        });
        ceil.rotation.x = Math.PI / 2;
        ceil.position.y = uh - 0.5;
        U.add(ceil);
    }
    const top = hipGable(U, PAL, base, K + 'r:', uw, uw, uh, S.roof, S.ridge, S.horn);
    R.add(fuse(U));
    stages.push({
        G: U,
        h: top,
        full: top + 0.3
    });
    telescope(g, stages);
    g.userData.glows = true;
    g.userData.foot = {
        len: 2 * S.base.hw,
        width: 2 * S.base.hd
    };
    return g;
}
export const bellTowerHeight = ()=>{
    const S = BELLTOWER;
    return S.base.h + S.low.h + S.eave.skirt + S.upper.h + S.roof.hip + S.roof.gable - 0.3 + Math.max(S.ridge.owl, S.ridge.h + 0.1 + S.ridge.pearl * 2.1);
};
const PH_W = new Map();
function pinghuWater(PAL, S) {
    if (PH_W.has(PAL.water)) return PH_W.get(PAL.water);
    const a = S.apron, W = 2 * (S.hw + a), D = 2 * (S.hd + a), ppu = 20, cv = document.createElement('canvas');
    cv.width = Math.ceil(W * ppu);
    cv.height = Math.ceil(D * ppu);
    const g = cv.getContext('2d');
    g.scale(ppu, ppu);
    const deep = tone(PAL.water, 0.45);
    g.globalAlpha = 0.95;
    g.fillStyle = tone(PAL.water, 0.45);
    g.fillRect(a - S.wline, a - S.wline, W - 2 * a + 2 * S.wline, D - 2 * a + 2 * S.wline);
    const arc = (x0, y0, x1, y1, bx, by)=>{
        const mx = (x0 + x1) / 2 + bx, my = (y0 + y1) / 2 + by;
        g.lineCap = 'round';
        g.lineWidth = S.ripW;
        const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, w = S.ripW * 0.5;
        const moon = (ox, oy)=>{
            g.beginPath();
            g.moveTo(x0 + ox, y0 + oy);
            g.quadraticCurveTo(mx + nx * w + ox, my + ny * w + oy, x1 + ox, y1 + oy);
            g.quadraticCurveTo(mx - nx * w + ox, my - ny * w + oy, x0 + ox, y0 + oy);
            g.fill();
        };
        g.globalAlpha = 0.5;
        g.fillStyle = tone(PAL.water, 0.8);
        moon(0.05, 0.1);
        g.globalAlpha = 0.85;
        g.fillStyle = tone(PAL.water, S.ripTone);
        moon(0, 0);
    };
    const r = rng(23), cxw = W / 2;
    S.ripples.forEach((d, i)=>{
        const dd = d + r() * 0.3, l = 4.2 - i * 0.8 + r(), x = cxw + (i - 1) * 3.4 + (r() - 0.5) * 2;
        arc(x - l / 2, D - a + dd, x + l / 2, D - a + dd, 0, 0.3);
        const ly = 1.0 + r() * 0.6, y = a + (D - 2 * a) * (0.3 + 0.3 * i);
        if (i === 1) {
            arc(a - dd, y, a - dd, y + ly, -0.28, 0);
            arc(W - a + dd, y + 0.6, W - a + dd, y + ly + 0.4, 0.28, 0);
        }
    });
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.MeshLambertMaterial({
        map: tex,
        transparent: true,
        depthWrite: false
    });
    PH_W.set(PAL.water, {
        m,
        W,
        D
    });
    return PH_W.get(PAL.water);
}
function stoneZhuang(PAL, base, K) {
    const Z = PINGHU.zhuang, n = 6, sec = 1 / Math.cos(Math.PI / n), G = new THREE.Group(), st = (k)=>(P)=>{
            P.fill(tone(stoneWarm(PAL), k * Z.dark));
            P.felt(0.15);
        };
    const ring = (key, ra, ya, rb, yb, paint, o)=>G.add(ringFacets(n, ra * sec, ya, rb * sec, yb, (pts, k)=>cut(`${K}zh${key}${key === 'box' ? k % 2 : ''}`, pts, {
                ...base,
                keyline: false,
                paint: typeof paint === 'function' && key === 'box' ? paint(k % 2) : paint,
                back: 'mirror',
                contact: false,
                folds: allFolds,
                glowColor: mix(PAL.lampLight, PAL.persimmon, Z.warm)
            }), o));
    const B0 = Z.base[0], bh = Z.base[1];
    let y = 0;
    ring('b0', B0, y, B0, y + bh * 0.28, st(0.8));
    ring('b1', B0, y + bh * 0.28, B0 * 0.62, y + bh * 0.4, st(1.05));
    ring('b2', B0 * 0.62, y + bh * 0.4, B0 * 0.62, y + bh * 0.68, st(0.7));
    ring('b3', B0 * 0.62, y + bh * 0.68, B0 * 0.92, y + bh * 0.8, st(0.6));
    ring('b4', B0 * 0.92, y + bh * 0.8, B0 * 0.92, y + bh, st(0.95));
    y += bh;
    ring('sh', Z.shaft[0], y - 0.05, Z.shaft[0], y + Z.shaft[1], st(0.78));
    y += Z.shaft[1];
    ring('lo', Z.shaft[0], y, Z.lotus[0], y + Z.lotus[1], (P)=>{
        st(0.66)(P);
        const { box } = P;
        P.layer((g2)=>{
            for(let i = 0; i < 2; i++){
                const cx = box.x0 + box.w * (i + 0.5) / 2;
                g2.moveTo(cx - box.w * 0.2, box.y0);
                g2.quadraticCurveTo(cx - box.w * 0.24, box.y1, cx, box.y1 + 0.02);
                g2.quadraticCurveTo(cx + box.w * 0.24, box.y1, cx + box.w * 0.2, box.y0);
            }
            g2.fill();
        }, tone(stoneWarm(PAL), 0.95 * Z.dark), {
            lip: 0.6,
            shadow: 0.6,
            depth: 0.4
        });
    });
    y += Z.lotus[1];
    ring('lt', Z.lotus[0], y, Z.box[0], y + 0.03, st(1.1));
    ring('box', Z.box[0], y, Z.box[0], y + Z.box[1], (odd)=>(P)=>{
            st(0.9)(P);
            if (odd) return;
            const { box } = P, x0 = box.x0 + box.w * 0.2, y0 = box.y0 + box.h * 0.16, w = box.w * 0.6, h = box.h * 0.68;
            P.layer((g2)=>{
                g2.fillRect(x0, y0, w, h);
            }, mix(lfPaper(PAL), PAL.persimmon, Z.warm), {
                lip: 0.3,
                shadow: 0.5,
                depth: 0.3
            });
            P.glow((g2)=>{
                g2.globalAlpha = 1;
                g2.fillRect(x0, y0, w, h);
            });
        });
    y += Z.box[1];
    ring('ru', Z.box[0], y - 0.02, Z.roof[0], y + 0.05, st(0.5));
    ring('rf', Z.roof[0], y + 0.05, 0.04, y + Z.roof[1], (P)=>{
        P.fill(tone(tpTile(PAL), Z.roofTone));
        P.felt(0.1);
        P.draw((g2)=>{
            g2.strokeStyle = tone(tpTile(PAL), Z.roofTone * 1.5);
            g2.lineWidth = 0.035;
            g2.beginPath();
            g2.moveTo(P.box.x0, P.box.y0 + 0.02);
            g2.lineTo(P.box.x1, P.box.y0 + 0.02);
            g2.stroke();
        });
    }, {
        lift: Z.roofLift,
        pow: 3
    });
    y += Z.roof[1];
    const pr = Z.pearl, prof = [];
    for(let i = 0; i <= 8; i++){
        const a = -Math.PI / 2 + i * Math.PI / 8;
        prof.push([
            Math.max(0.001, Math.cos(a) * pr),
            y + pr * 0.7 + Math.sin(a) * pr
        ]);
    }
    G.add(latheMesh(prof, tone(tpTile(PAL), 0.9)));
    fuse(G);
    G.scale.setScalar(Z.s);
    return G;
}
export function pinghu(PAL, paper, seed = 1, q = {}, build3c = null) {
    const S = PINGHU, base = cardOpts(paper, seed, q), K = `ph:${base.pxPerUnit}:`, g = new THREE.Group(), R = faceCam(g), stages = [];
    const T = new THREE.Group(), { hw, hd, h } = S;
    T.add(rectRing(hw, hd, 0, hw, hd, h, (pts, k, s)=>cut(`${K}wall${s}`, pts, {
            ...base,
            back: 'kraft',
            folds: [
                'bottom'
            ],
            paint: (P)=>{
                paintLfBase(PAL)(P);
                P.layer((g2)=>{
                    g2.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, 0.22 + 1);
                }, mix(stoneWarm(PAL), PAL.waterDeep, 0.6), {
                    lip: 0,
                    shadow: 0.3,
                    depth: 0.2
                });
            }
        })));
    const deck = cut(`${K}deck`, [
        [
            -hw,
            -hd
        ],
        [
            hw,
            -hd
        ],
        [
            hw,
            hd
        ],
        [
            -hw,
            hd
        ]
    ], {
        ...base,
        paint: paintDeck(PAL, S.slab),
        back: 'kraft',
        contact: false
    });
    deck.rotation.x = -Math.PI / 2;
    deck.position.y = h + 0.01;
    T.add(deck);
    {
        const r = S.rail, hs = r.seg / 2, rail = (rot, off, at)=>{
            const F = facet(rot, hs - 0.04, off, h, hs - 0.04, off, h + r.h, ()=>cut(`${K}rail`, railPts(hs - 0.04, r.h), {
                    ...base,
                    paint: paintLfBaseRail(PAL, hs - 0.04, r.h),
                    back: 'mirror',
                    folds: [
                        'bottom'
                    ]
                }));
            F.children[0].position.x = at;
            T.add(F);
        };
        const nf = Math.round(2 * hw / r.seg), ns = Math.round(2 * hd / r.seg);
        for(let i = 0; i < nf; i++)rail(0, hd - r.in, -hw + (i + 0.5) * (2 * hw) / nf);
        for(let i = 0; i < ns; i++){
            rail(Math.PI / 2, hw - r.in, -hd + (i + 0.5) * (2 * hd) / ns);
            rail(-Math.PI / 2, hw - r.in, -hd + (i + 0.5) * (2 * hd) / ns);
        }
    }
    {
        const W = pinghuWater(PAL, S), m = new THREE.Mesh(new THREE.PlaneGeometry(W.W, W.D), W.m);
        m.rotation.x = -Math.PI / 2;
        m.position.y = 0.03;
        m.userData.flat = true;
        m.renderOrder = 1;
        m.receiveShadow = true;
        R.add(m);
        g.userData.waterMesh = m;
    }
    R.add(fuse(T));
    stages.push({
        G: T,
        h,
        full: h + S.rail.h
    });
    const Up = new THREE.Group();
    const stand = (kind, v, x, z, s)=>{
        if (!build3c) return;
        const B = build3c(kind === 'pavilion' ? {
            ...PAL,
            tile: PAL.tileLight
        } : PAL, kind, v), G2 = new THREE.Group();
        G2.position.set(x, 0, z);
        G2.scale.setScalar(s);
        G2.rotation.y = q.cam || 0;
        const mk = (c, dz, dim)=>{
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
            m.position.z = -dz;
            if (dz && B.back.glow) {
                for (const mm of [].concat(m.material))if (mm.emissive && mm.map && !mm.userData.lit) {
                    mm.emissiveMap = mm.map;
                    mm.emissive.set(B.back.glowColor);
                    mm.emissiveIntensity = B.back.glow;
                    mm.userData.lit = true;
                    mm.needsUpdate = true;
                }
            }
            if (dim && !m.userData.dimmed) {
                for (const mm of [].concat(m.material))if (!mm.userData.dim) {
                    mm.color.multiplyScalar(dim);
                    mm.userData.dim = true;
                }
            }
            G2.add(m);
        };
        mk(B.front, 0);
        if (B.back) mk(B.back, B.back.dz, B.back.dim);
        Up.add(G2);
    };
    {
        const N = new THREE.Group(), V = PAVS.pinghu;
        N.name = 'pinghuPavilion';
        N.add(...pavilionBody({
            ...PAL,
            tile: PAL.tileLight
        }, base, V));
        N.children[1].position.y = V.base.h;
        N.position.set(S.pav.x, 0, S.pav.z);
        N.rotation.y = Math.round((q.cam || 0) / (Math.PI / 2)) * Math.PI / 2;
        N.scale.setScalar(S.pav.s);
        Up.add(N);
    }
    stand('stele', S.stele.v, S.stele.x, S.stele.z, S.stele.s);
    for (const [x, z] of S.lamps){
        const L = stoneZhuang(PAL, base, K);
        L.position.set(x, 0, z);
        Up.add(L);
    }
    for (const [x, z] of S.planters){
        const [pw, pd, ph] = S.planter, Pg = new THREE.Group();
        Pg.position.set(x, 0, z);
        Pg.add(rectRing(pw, pd, 0, pw, pd, ph, (pts, k, s2)=>cut(`${K}pl${s2}`, pts, {
                ...base,
                paint: paintStone(PAL, 0.9),
                back: 'kraft',
                folds: [
                    'bottom'
                ]
            })));
        const top = cut(`${K}pltop`, [
            [
                -pw,
                -pd
            ],
            [
                pw,
                -pd
            ],
            [
                pw,
                pd
            ],
            [
                -pw,
                pd
            ]
        ], {
            ...base,
            contact: false,
            back: 'kraft',
            paint: (P)=>{
                P.fill(tone(PAL.evergreen, 0.9));
                const rr = rng(5);
                P.layer((g2)=>{
                    for(let i = 0; i < 14; i++){
                        const cx = P.box.x0 + 0.15 + rr() * (P.box.w - 0.3), cy = P.box.y0 + 0.12 + rr() * (P.box.h - 0.24);
                        g2.moveTo(cx + 0.13, cy);
                        g2.arc(cx, cy, 0.13, 0, Math.PI * 2);
                    }
                    g2.fill();
                }, PAL.gamboge, {
                    lip: 0.6,
                    shadow: 0.6,
                    depth: 0.4
                });
            }
        });
        top.rotation.x = -Math.PI / 2;
        top.position.y = ph + 0.01;
        Pg.add(top);
        const mum = (dim, sd)=>(P)=>{
                const { box } = P, rr = rng(sd), heads = [];
                P.fill(tone(PAL.evergreen, 0.85 * dim));
                for(let i = 0; i < 7; i++)heads.push([
                    box.x0 + 0.2 + (i + 0.5) / 7 * (box.w - 0.4) + (rr() - 0.5) * 0.1,
                    box.y0 + box.h * (0.42 + i % 2 * 0.24 + rr() * 0.1),
                    0.17 + rr() * 0.04,
                    i % 5 < 3
                ]);
                for (const yel of [
                    false,
                    true
                ])P.layer((g2)=>{
                    for (const [cx, cy, r0, y2] of heads)if (y2 === yel) {
                        g2.moveTo(cx + r0, cy);
                        g2.arc(cx, cy, r0, 0, Math.PI * 2);
                    }
                    g2.fill();
                }, tone(yel ? PAL.gamboge : PAL.marigold, dim), {
                    lip: 0.7,
                    shadow: 0.8,
                    depth: 0.5
                });
                P.draw((g2)=>{
                    g2.lineWidth = 0.025;
                    for (const [cx, cy, r0, yel] of heads){
                        g2.strokeStyle = tone(yel ? PAL.ochre : PAL.persimmon, 0.9 * dim);
                        g2.beginPath();
                        for(let k2 = 0; k2 < 10; k2++){
                            const a3 = k2 * Math.PI / 5;
                            g2.moveTo(cx + Math.cos(a3) * r0 * 0.3, cy + Math.sin(a3) * r0 * 0.3);
                            g2.lineTo(cx + Math.cos(a3) * r0 * 0.92, cy + Math.sin(a3) * r0 * 0.92);
                        }
                        g2.stroke();
                        g2.fillStyle = tone(PAL.ochre, 0.7 * dim);
                        g2.beginPath();
                        g2.arc(cx, cy, r0 * 0.25, 0, Math.PI * 2);
                        g2.fill();
                    }
                });
            };
        const mumPts = [];
        for(let i = 0; i <= 12; i++){
            const u = -1 + i / 6;
            mumPts.push([
                -u * (pw + 0.08),
                0.5 + 0.28 * Math.cos(u * 1.3) + 0.06 * Math.cos(u * 9)
            ]);
        }
        mumPts.unshift([
            -pw - 0.08,
            0
        ], [
            pw + 0.08,
            0
        ]);
        [
            [
                pd * 0.5,
                1,
                11
            ],
            [
                0,
                0.86,
                12
            ],
            [
                -pd * 0.5,
                0.74,
                13
            ]
        ].forEach(([dz, dim, sd], i2)=>{
            const fl = cut(`${K}mum${i2}`, mumPts.map(([mx, my])=>[
                    mx * (1 - 0.08 * i2),
                    my * (1 + 0.16 * i2)
                ]), {
                ...base,
                contact: false,
                back: 'mirror',
                paint: mum(dim, sd)
            });
            fl.position.set(0, ph, dz);
            fl.rotation.y = q.cam || 0;
            Pg.add(fl);
        });
        Up.add(Pg);
    }
    {
        const [bx, bz, bw2, bd2, bh2] = S.bench, Bn = new THREE.Group();
        Bn.position.set(bx, 0, bz);
        for (const lx of [
            -0.62,
            0.62
        ]){
            const Lg = new THREE.Group();
            Lg.position.x = lx * bw2;
            Lg.add(rectRing(bw2 * 0.16, bd2 * 0.8, 0, bw2 * 0.16, bd2 * 0.8, bh2 * 0.75, (pts, k, s2)=>cut(`${K}bn${s2}`, pts, {
                    ...base,
                    paint: paintStone(PAL, 0.7),
                    back: 'kraft',
                    folds: [
                        'bottom'
                    ]
                })));
            Bn.add(Lg);
        }
        Bn.add(rectRing(bw2, bd2, bh2 * 0.75, bw2, bd2, bh2, (pts, k, s2)=>cut(`${K}bs${s2}`, pts, {
                ...base,
                paint: paintStone(PAL, 1.0),
                back: 'kraft',
                contact: false
            })));
        const bt = cut(`${K}bntop`, [
            [
                -bw2,
                -bd2
            ],
            [
                bw2,
                -bd2
            ],
            [
                bw2,
                bd2
            ],
            [
                -bw2,
                bd2
            ]
        ], {
            ...base,
            contact: false,
            back: 'kraft',
            paint: paintStone(PAL, 1.08)
        });
        bt.rotation.x = -Math.PI / 2;
        bt.position.y = bh2 + 0.01;
        Bn.add(bt);
        Up.add(Bn);
    }
    {
        const [tx, tz, tr, th, sr, sh, sd] = S.table, Tb = new THREE.Group(), c1 = tone(stoneWarm(PAL), 0.9);
        Tb.position.set(tx, 0, tz);
        Tb.add(latheMesh([
            [
                tr * 0.45,
                0
            ],
            [
                tr * 0.3,
                th * 0.15
            ],
            [
                tr * 0.3,
                th * 0.8
            ],
            [
                tr,
                th * 0.82
            ],
            [
                tr,
                th
            ],
            [
                0.001,
                th
            ]
        ], c1));
        for (const sg of [
            1,
            -1
        ]){
            const st2 = latheMesh([
                [
                    sr * 0.75,
                    0
                ],
                [
                    sr,
                    sh * 0.3
                ],
                [
                    sr,
                    sh * 0.7
                ],
                [
                    sr * 0.75,
                    sh
                ],
                [
                    0.001,
                    sh
                ]
            ], tone(c1, 0.85));
            st2.position.x = sg * sd;
            Tb.add(st2);
        }
        Up.add(Tb);
    }
    R.add(Up);
    stages.push({
        G: Up,
        h: 0,
        full: 8
    });
    telescope(g, stages, 0.08, 0.3);
    g.userData.glows = true;
    {
        const f0 = g.userData.follow, wm = g.userData.waterMesh;
        g.userData.follow = (p)=>{
            f0(p);
            if (wm) wm.visible = p > 0.3;
        };
        g.userData.follow(1);
    }
    g.userData.foot = {
        len: 2 * hw,
        width: 2 * hd
    };
    return g;
}
export { cut, cardOpts, fuse, allFolds, ringFacets, facet, rectRing, flatPoly, latheMesh, telescope, faceCam, hornInto, hipSkirt, hipGable, stoneBase, paintTile, paintUnder, paintGable, paintTpWall, paintDeck, paintLfBase, paintStone, glowCut, tpTile, tpWall, tpWood, lfPaper, lfLattice, lfDark, lfCol, GLOW, PRINT };
