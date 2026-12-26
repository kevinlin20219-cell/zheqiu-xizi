import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { mix, tone } from './build3c.js';
import { cut } from './build3e.js';
import { wrapPart } from './hero.js';
const N0 = {
    lip: 0,
    shadow: 0
}, FX = {
    lip: 0.25,
    shadow: 0.35
}, ell = (g, x, y, a, b)=>{
    g.beginPath();
    g.ellipse(x, y, a, b, 0, 0, 6.3);
    g.fill();
};
export const DUCK = {
    body: {
        x: -0.06,
        n: 14,
        rows: [
            [
                0,
                0.5,
                0.2
            ],
            [
                0.07,
                0.57,
                0.26
            ],
            [
                0.2,
                0.6,
                0.285
            ],
            [
                0.33,
                0.55,
                0.265
            ],
            [
                0.43,
                0.42,
                0.2
            ],
            [
                0.5,
                0.24,
                0.11
            ],
            [
                0.52,
                0,
                0
            ]
        ]
    },
    neck: {
        x: 0.3,
        n: 10,
        rows: [
            [
                0.28,
                0.17,
                0.15
            ],
            [
                0.46,
                0.13,
                0.12
            ],
            [
                0.6,
                0.12,
                0.11
            ]
        ]
    },
    head: {
        x: 0.33,
        n: 12,
        rows: [
            [
                0.55,
                0.11,
                0.1
            ],
            [
                0.62,
                0.17,
                0.145
            ],
            [
                0.74,
                0.2,
                0.17
            ],
            [
                0.86,
                0.175,
                0.15
            ],
            [
                0.94,
                0.1,
                0.085
            ],
            [
                0.965,
                0,
                0
            ]
        ]
    },
    bill: {
        x: 0.58,
        y: 0.685,
        n: 8,
        rows: [
            [
                0,
                0,
                0
            ],
            [
                0.004,
                0.13,
                0.075
            ],
            [
                0.03,
                0.12,
                0.08
            ],
            [
                0.06,
                0.075,
                0.055
            ],
            [
                0.075,
                0,
                0
            ]
        ]
    },
    wing: {
        y: 0.27,
        z: 0.262,
        tilt: 0.5,
        toe: 0.26,
        pts: [
            [
                0.3,
                0.02
            ],
            [
                0.2,
                0.13
            ],
            [
                0,
                0.17
            ],
            [
                -0.3,
                0.12
            ],
            [
                -0.62,
                0.05
            ],
            [
                -0.42,
                -0.05
            ],
            [
                -0.1,
                -0.12
            ],
            [
                0.16,
                -0.1
            ]
        ]
    },
    tail: {
        x: -0.52,
        y: 0.3,
        up: 0.45,
        pts: [
            [
                0.06,
                -0.15
            ],
            [
                0.06,
                0.15
            ],
            [
                -0.14,
                0.12
            ],
            [
                -0.3,
                0.03
            ],
            [
                -0.3,
                -0.03
            ],
            [
                -0.14,
                -0.12
            ]
        ]
    }
};
export const SPARROW = {
    body: {
        x: -0.06,
        y: 0.14,
        n: 12,
        rows: [
            [
                0,
                0.16,
                0.1
            ],
            [
                0.06,
                0.32,
                0.19
            ],
            [
                0.2,
                0.42,
                0.245
            ],
            [
                0.38,
                0.4,
                0.235
            ],
            [
                0.52,
                0.27,
                0.17
            ],
            [
                0.6,
                0.12,
                0.09
            ],
            [
                0.62,
                0,
                0
            ]
        ]
    },
    head: {
        n: 12,
        rows: [
            [
                -0.14,
                0.1,
                0.09
            ],
            [
                -0.06,
                0.19,
                0.17
            ],
            [
                0.08,
                0.215,
                0.195
            ],
            [
                0.2,
                0.17,
                0.155
            ],
            [
                0.28,
                0.08,
                0.075
            ],
            [
                0.3,
                0,
                0
            ]
        ]
    },
    bill: {
        x: 0.25,
        y: 0.03,
        n: 6,
        rows: [
            [
                0,
                0,
                0
            ],
            [
                0.005,
                0.1,
                0.045
            ],
            [
                0.05,
                0.075,
                0.05
            ],
            [
                0.09,
                0,
                0
            ]
        ]
    },
    tail: {
        x: -0.4,
        y: 0.42,
        up: 0.16,
        pts: [
            [
                0.04,
                -0.08
            ],
            [
                0.04,
                0.08
            ],
            [
                -0.44,
                0.1
            ],
            [
                -0.4,
                0
            ],
            [
                -0.44,
                -0.1
            ]
        ]
    }
};
const mul = (rows, h)=>rows.map((r)=>r.map((v)=>v * h)), pt = (p, h)=>p.map(([x, y])=>[
            x * h,
            y * h
        ]);
function joinHulls(G) {
    G.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(G.matrixWorld).invert(), M = new THREE.Matrix4(), pos = [], list = [];
    let mat = null;
    G.traverse((o)=>{
        if (o.isMesh && o.name === 'outline') list.push(o);
    });
    const v = new THREE.Vector3();
    for (const o of list){
        mat = o.material;
        M.multiplyMatrices(inv, o.matrixWorld);
        const p = o.geometry.attributes.position;
        for(let i = 0; i < p.count; i++){
            v.fromBufferAttribute(p, i).applyMatrix4(M);
            pos.push(v.x, v.y, v.z);
        }
        o.parent.remove(o);
    }
    if (!mat) return;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat);
    m.name = 'outline';
    m.castShadow = m.receiveShadow = false;
    G.add(m);
}
export function duckSolid(PAL, paper, { h, hen = false, seed = 1 }) {
    const H = {
        paper
    }, g = new THREE.Group(), ink = tone(PAL.ink, 1.1), ppu = 70, K = `duck:${hen ? 1 : 0}:${h}:`, B = DUCK;
    const tan = mix(PAL.ochre, PAL.stone, 0.45), chest = hen ? mix(tan, PAL.cream, 0.15) : mix(mix(PAL.cinnabar, PAL.ochre, 0.35), PAL.ink, 0.35), flank = hen ? mix(tan, PAL.cream, 0.42) : mix(PAL.cream, PAL.stone, 0.22), green = hen ? mix(tan, PAL.cream, 0.32) : mix(PAL.evergreen, PAL.waterDeep, 0.3), brown = hen ? mix(tan, PAL.ink, 0.22) : mix(mix(PAL.ochre, PAL.stone, 0.5), PAL.ink, 0.3), cream = tone(PAL.cream, 0.97), bill = hen ? mix(PAL.persimmon, PAL.ink, 0.25) : PAL.gamboge;
    const part = (key, q, paint, o = {})=>{
        const m = wrapPart(H, {
            n: q.n,
            e: 2,
            rows: mul(q.rows, h),
            ink,
            seed: seed + key.length,
            ppu,
            inkW: 0.012,
            core: 0,
            ridge: 0.06,
            alt: 0.06,
            name: key,
            key: K + key,
            paint,
            ...o
        });
        m.position.set((q.x || 0) * h, (q.y || 0) * h, 0);
        g.add(m);
        return m;
    };
    part('body', B.body, (P, L)=>{
        P.gradient(tone(flank, 0.86), tone(flank, 1.04), Math.PI / 2);
        P.felt(0.1);
        P.layer((c)=>{
            c.fillRect(L * 0.09, -h, L * 0.32, h * 3);
        }, chest, FX);
        P.layer((c)=>{
            c.fillRect(-L * 0.42, -h, L * 0.27, h * 3);
        }, tone(brown, 0.86), FX);
        P.layer((c)=>{
            c.fillRect(-L, h * 0.42, L * 2, h);
        }, brown, FX);
        P.draw((c)=>{
            c.strokeStyle = P2.rgba(tone(flank, 0.55), 0.5);
            c.lineWidth = 0.02;
            for (const s of [
                -1,
                0,
                1
            ])for(let i = -3; i < 4; i++){
                const x = s * L / 2 + i * L * 0.022;
                c.beginPath();
                c.arc(x, h * (0.12 + 0.07 * (i & 1)), 0.05 * h, 0.2, 2.9);
                c.stroke();
            }
        });
    });
    part('neck', B.neck, (P, L)=>{
        P.fill(green);
        P.felt(0.08);
        P.layer((c)=>c.fillRect(-L, -h, L * 2, h * 1.41), chest, FX);
        if (!hen) P.layer((c)=>c.fillRect(-L, h * 0.41, L * 2, h * 0.07), cream, FX);
    });
    part('head', B.head, (P, L)=>{
        P.gradient(tone(green, 1.1), tone(green, 0.86), Math.PI / 2);
        P.felt(0.08);
        if (hen) P.layer((c)=>c.fillRect(-L, h * 0.8, L * 2, h), brown, FX);
        P.layer((c)=>{
            for (const s of [
                -1,
                1
            ])ell(c, L / 4 + s * L * 0.135, h * 0.775, h * 0.042, h * 0.05);
        }, cream, N0);
        P.layer((c)=>{
            for (const s of [
                -1,
                1
            ])ell(c, L / 4 + s * L * 0.135, h * 0.775, h * 0.028, h * 0.036);
        }, ink, N0);
    });
    part('bill', B.bill, (P)=>{
        P.fill(bill);
    }, {
        ridge: 0,
        alt: 0
    });
    joinHulls(g);
    const base = {
        paper,
        thickness: 0.035,
        pxPerUnit: 80,
        seed: seed + 9,
        edgeWidth: 0.02,
        keyline: true,
        ink,
        folds: [],
        contact: false
    }, wp = pt(B.wing.pts, h);
    const paintWing = (P)=>{
        P.gradient(tone(brown, 1.0), tone(brown, 1.2), 0);
        P.felt(0.12);
        P.layer((c)=>{
            c.beginPath();
            c.moveTo(0.24 * h, 0.03 * h);
            c.quadraticCurveTo(0, 0.14 * h, -0.34 * h, 0.09 * h);
            c.lineTo(-0.3 * h, 0.03 * h);
            c.quadraticCurveTo(0, 0.05 * h, 0.2 * h, -0.05 * h);
            c.fill();
        }, hen ? mix(brown, PAL.cream, 0.35) : mix(PAL.stone, PAL.cream, 0.45), FX);
        P.layer((c)=>{
            c.beginPath();
            c.moveTo(-0.1 * h, 0.0);
            c.lineTo(-0.34 * h, 0.035 * h);
            c.lineTo(-0.36 * h, -0.02 * h);
            c.lineTo(-0.12 * h, -0.07 * h);
            c.fill();
        }, hen ? tone(brown, 0.75) : mix(PAL.waterDeep, PAL.ink, 0.15), FX);
    };
    for (const s of [
        1,
        -1
    ]){
        const w = cut(K + 'wing', wp, {
            ...base,
            paint: paintWing,
            back: 'mirror'
        });
        w.position.set(0, B.wing.y * h, s * B.wing.z * h);
        w.rotation.set(-s * B.wing.tilt, -s * B.wing.toe, 0, 'YXZ');
        g.add(w);
    }
    {
        const T = B.tail, hold = new THREE.Group(), t = cut(K + 'tail', pt(T.pts, h), {
            ...base,
            paint: (P)=>{
                P.fill(tone(brown, 0.85));
                P.felt(0.1);
                P.layer((c)=>{
                    c.fillRect(-0.3 * h, -h, 0.12 * h, h * 2);
                }, hen ? tone(brown, 1.2) : cream, FX);
            },
            back: 'mirror'
        });
        t.rotation.x = -Math.PI / 2;
        hold.add(t);
        hold.position.set(T.x * h, T.y * h, 0);
        hold.rotation.z = -T.up;
        g.add(hold);
    }
    g.traverse((o)=>{
        if (o.isMesh && o.name !== 'outline') o.castShadow = o.receiveShadow = true;
    });
    return g;
}
export function sparrowSolid(paper, s, C) {
    const H = {
        paper
    }, body = new THREE.Group(), head = new THREE.Group(), B = SPARROW, K = `spv:${s.toFixed(3)}:`, o = {
        ink: C.ink,
        ppu: 110,
        inkW: 0.008,
        core: 0,
        ridge: 0.05,
        alt: 0.05
    };
    const part = (G, key, q, seed, paint, more = {})=>{
        const m = wrapPart(H, {
            ...o,
            n: q.n,
            rows: mul(q.rows, s),
            seed,
            name: key,
            key: K + key,
            paint,
            ...more
        });
        m.position.set((q.x || 0) * s, (q.y || 0) * s, 0);
        G.add(m);
        return m;
    };
    part(body, 'body', B.body, 971, (P, L)=>{
        P.gradient(tone(C.belly, 0.9), C.belly, Math.PI / 2);
        P.felt(0.1);
        P.layer((c)=>{
            c.fillRect(-L, s * 0.34, L * 2, s);
        }, C.back, FX);
        P.layer((c)=>{
            c.fillRect(-L * 0.4, s * 0.16, L * 0.3, s);
        }, C.back, FX);
    });
    part(head, 'head', B.head, 972, (P, L)=>{
        P.fill(C.belly);
        P.felt(0.08);
        P.layer((c)=>{
            c.fillRect(-L, s * 0.1, L * 2, s);
            c.fillRect(-L * 0.42, -s, L * 0.34, s * 2);
        }, C.cap, FX);
        P.layer((c)=>{
            ell(c, L / 4, -s * 0.07, L * 0.07, s * 0.07);
            for (const k of [
                -1,
                1
            ]){
                ell(c, L / 4 + k * L * 0.2, 0.0, s * 0.045, s * 0.045);
                ell(c, L / 4 + k * L * 0.13, s * 0.075, s * 0.036, s * 0.036);
            }
        }, C.dark, N0);
    });
    part(head, 'bill', B.bill, 973, (P)=>{
        P.fill(C.dark);
    }, {
        ridge: 0,
        alt: 0
    });
    joinHulls(body);
    joinHulls(head);
    const T = B.tail, hold = new THREE.Group(), t = cut(K + 'tail', pt(T.pts, s), {
        paper,
        thickness: 0.03,
        pxPerUnit: 110,
        seed: 974,
        edgeWidth: 0.012,
        keyline: true,
        ink: C.ink,
        folds: [],
        back: 'mirror',
        contact: false,
        paint: (P)=>{
            P.fill(C.back);
            P.felt(0.1);
            P.layer((c)=>{
                c.fillRect(-0.5 * s, -s, 0.2 * s, s * 2);
            }, C.dark, FX);
        }
    });
    t.rotation.x = -Math.PI / 2;
    hold.add(t);
    hold.position.set(T.x * s, T.y * s, 0);
    hold.rotation.z = -T.up;
    body.add(hold);
    return {
        body,
        head
    };
}
