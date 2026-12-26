import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { paperMaterial } from 'papercraft/lib/paperkit-3d.js';
const D = P2.draw2, TAU = Math.PI * 2, CORE = '#efe0c2';
const S = {
    dressY: 0.74,
    headY: 1.88,
    headZ: 0.02,
    under: {
        n: 16,
        e: 2.2,
        pleat: 0.05,
        rows: [
            [
                0.2,
                0.515,
                0.42
            ],
            [
                0.5,
                0.39,
                0.315
            ]
        ]
    },
    dress: {
        n: 16,
        e: 2.2,
        pleat: 0.055,
        hem: 0.065,
        rows: [
            [
                0.29,
                0.535,
                0.435
            ],
            [
                0.36,
                0.505,
                0.41
            ],
            [
                0.56,
                0.39,
                0.315
            ],
            [
                0.62,
                0.37,
                0.3
            ],
            [
                0.98,
                0.34,
                0.27
            ],
            [
                1.12,
                0.27,
                0.22
            ],
            [
                1.18,
                0.14,
                0.13
            ]
        ]
    },
    collar: {
        y: 1.0,
        n: 16,
        e: 2.2,
        rows: [
            [
                0,
                0.37,
                0.31
            ],
            [
                0.08,
                0.29,
                0.245
            ],
            [
                0.15,
                0.17,
                0.15
            ]
        ],
        dip: 0.05,
        waves: 8
    },
    head: {
        n: 14,
        e: 2.7,
        rows: [
            [
                0,
                0.27,
                0.24
            ],
            [
                0.05,
                0.4,
                0.36
            ],
            [
                0.17,
                0.485,
                0.44
            ],
            [
                0.4,
                0.5,
                0.455
            ],
            [
                0.6,
                0.475,
                0.43
            ],
            [
                0.76,
                0.37,
                0.34
            ],
            [
                0.85,
                0.2,
                0.18
            ],
            [
                0.88,
                0,
                0
            ]
        ]
    },
    hair: {
        n: 12,
        rows: [
            [
                -0.11,
                0.455,
                0.42
            ],
            [
                0.1,
                0.49,
                0.45
            ],
            [
                0.36,
                0.505,
                0.46
            ],
            [
                0.64,
                0.45,
                0.41
            ],
            [
                0.84,
                0.23,
                0.21
            ],
            [
                0.875,
                0,
                0
            ]
        ],
        k: 1.06,
        up: 0.03,
        fringe: 0.585,
        wave: 0.06,
        waves: 4.5,
        back: -0.07,
        look: 0.1,
        cap: {
            a: 0.58,
            b: 0.545,
            c: 0.53,
            y: 0.4,
            e: 2.5,
            front: 27,
            back: 172,
            side: 80,
            ns: 6,
            cuts: [
                27,
                74,
                111,
                144,
                172
            ],
            step: 0.05,
            fold: 0.52,
            ridge: 0.022,
            zig: [
                8,
                -4,
                5,
                -8,
                4,
                -3,
                0
            ]
        }
    },
    lockAt: [
        [
            0.78,
            0.55
        ],
        [
            0.98,
            0.2
        ],
        [
            1.16,
            0.12
        ],
        [
            1.42,
            -0.07
        ]
    ],
    tail: {
        x: 0.585,
        y: 0.45,
        z: -0.15,
        tilt: 0.66,
        back: 0.24,
        n: 8,
        e: 2,
        rows: [
            [
                -0.65,
                0.03,
                0.03
            ],
            [
                -0.54,
                0.1,
                0.095
            ],
            [
                -0.4,
                0.19,
                0.18
            ],
            [
                -0.22,
                0.21,
                0.195
            ],
            [
                -0.07,
                0.12,
                0.11
            ],
            [
                0.02,
                0.05,
                0.05
            ],
            [
                0.03,
                0,
                0
            ]
        ],
        tie: [
            [
                -0.12,
                0,
                0
            ],
            [
                -0.11,
                0.12,
                0.115
            ],
            [
                -0.055,
                0.155,
                0.15
            ],
            [
                0,
                0.12,
                0.115
            ],
            [
                0.01,
                0,
                0
            ]
        ]
    },
    bow: {
        y: 0.03,
        z: 0.31,
        tilt: 0.2,
        n: 6,
        e: 2,
        wing: [
            [
                0,
                0.03,
                0.03
            ],
            [
                0.04,
                0.045,
                0.04
            ],
            [
                0.15,
                0.09,
                0.05
            ],
            [
                0.175,
                0.07,
                0.04
            ],
            [
                0.18,
                0,
                0
            ]
        ],
        knot: [
            [
                -0.045,
                0,
                0
            ],
            [
                -0.035,
                0.042,
                0.045
            ],
            [
                0.035,
                0.042,
                0.045
            ],
            [
                0.045,
                0,
                0
            ]
        ]
    },
    arm: {
        x: 0.36,
        y: 1.03,
        z: 0,
        out: 0.34,
        n: 8,
        e: 2,
        rows: [
            [
                -0.56,
                0.115,
                0.115
            ],
            [
                -0.48,
                0.11,
                0.11
            ],
            [
                -0.2,
                0.135,
                0.135
            ],
            [
                -0.04,
                0.12,
                0.12
            ],
            [
                0.03,
                0.05,
                0.05
            ],
            [
                0.04,
                0,
                0
            ]
        ],
        hand: [
            [
                -0.75,
                0,
                0
            ],
            [
                -0.735,
                0.06,
                0.07
            ],
            [
                -0.65,
                0.095,
                0.11
            ],
            [
                -0.54,
                0.065,
                0.065
            ]
        ]
    },
    leg: {
        x: 0.18,
        y: 1.0,
        n: 8,
        e: 2.4,
        knee: 0.44,
        thigh: [
            [
                -0.45,
                0.086,
                0.09
            ],
            [
                -0.36,
                0.1,
                0.105
            ],
            [
                0,
                0.115,
                0.12
            ]
        ],
        shin: [
            [
                -0.42,
                0.088,
                0.092
            ],
            [
                -0.06,
                0.106,
                0.11
            ],
            [
                0.01,
                0.08,
                0.084
            ]
        ],
        shoe: [
            [
                0,
                0.135,
                0.2
            ],
            [
                0.05,
                0.14,
                0.205
            ],
            [
                0.13,
                0.12,
                0.16
            ],
            [
                0.17,
                0.1,
                0.11
            ],
            [
                0.175,
                0,
                0
            ]
        ],
        shoeZ: 0.05,
        ankle: 0.1,
        bend: 0.66
    },
    sit: {
        hip: 1.5,
        knee: 1.5,
        lift: 0.02,
        lean: 0.03,
        arm: 0.72,
        armIn: 0.05,
        dress: [
            1.06,
            0.72,
            1.24
        ]
    },
    pack: {
        y: 1.2,
        z: -0.455,
        tilt: 0.1,
        n: 12,
        e: 5,
        rows: [
            [
                0,
                0.225,
                0.12
            ],
            [
                0.04,
                0.262,
                0.145
            ],
            [
                0.46,
                0.262,
                0.145
            ],
            [
                0.545,
                0.21,
                0.1
            ],
            [
                0.55,
                0,
                0
            ]
        ],
        flap: {
            n: 12,
            e: 5,
            rows: [
                [
                    0.2,
                    0.29,
                    0.172
                ],
                [
                    0.47,
                    0.284,
                    0.166
                ],
                [
                    0.565,
                    0.225,
                    0.115
                ],
                [
                    0.57,
                    0,
                    0
                ]
            ]
        },
        pocket: {
            y: 0.03,
            z: -0.15,
            rows: [
                [
                    0,
                    0.15,
                    0.05
                ],
                [
                    0.025,
                    0.178,
                    0.072
                ],
                [
                    0.14,
                    0.178,
                    0.072
                ],
                [
                    0.165,
                    0.15,
                    0.05
                ],
                [
                    0.17,
                    0,
                    0
                ]
            ]
        },
        handle: {
            w: 0.085,
            path: [
                [
                    -0.09,
                    0.55,
                    0
                ],
                [
                    -0.075,
                    0.605,
                    0
                ],
                [
                    0,
                    0.63,
                    0
                ],
                [
                    0.075,
                    0.605,
                    0
                ],
                [
                    0.09,
                    0.55,
                    0
                ]
            ]
        },
        strap: {
            x: 0.225,
            w: 0.085,
            gap: 0.016,
            ys: [
                0.56,
                0.7,
                0.84,
                0.98,
                1.06,
                1.13
            ],
            over: [
                [
                    1.19,
                    0.02
                ],
                [
                    1.17,
                    -0.12
                ],
                [
                    1.08,
                    -0.26
                ],
                [
                    0.96,
                    -0.34
                ]
            ]
        }
    }
};
const at = (rows, y)=>{
    if (y <= rows[0][0]) return rows[0];
    for(let i = 1; i < rows.length; i++)if (y <= rows[i][0]) {
        const a = rows[i - 1], b = rows[i], t = (y - a[0]) / (b[0] - a[0]);
        return [
            y,
            a[1] + (b[1] - a[1]) * t,
            a[2] + (b[2] - a[2]) * t
        ];
    }
    return rows[rows.length - 1];
};
function fade(m, sat) {
    const base = m.onBeforeCompile, key = m.customProgramCacheKey(), F = (v)=>`{ float l = dot(${v}, vec3(0.3, 0.59, 0.11)); ${v} = mix(vec3(l), ${v}, uHeroSat) * mix(vec3(1.1, 0.96, 0.7), vec3(1.0), uHeroSat); }`;
    m.onBeforeCompile = (sh, r)=>{
        base(sh, r);
        sh.uniforms.uHeroSat = sat;
        sh.uniforms.uHeroLit = sat.lit;
        sh.fragmentShader = 'uniform float uHeroSat, uHeroLit;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' + F('diffuseColor.rgb') + '\ndiffuseColor.rgb *= uHeroLit;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + F('totalEmissiveRadiance'));
    };
    m.customProgramCacheKey = ()=>key + '|heroSat';
}
const HULL = 0.01, hullMats = new Map();
function normals(geo) {
    geo.computeVertexNormals();
    const a = geo.attributes.normal.array;
    for(let i = 0; i < a.length; i += 3)if (Math.hypot(a[i], a[i + 1], a[i + 2]) < 1e-6) a[i + 1] = 1;
}
function hull(H, m, pos, ink) {
    let hullMat = hullMats.get(ink);
    if (!hullMat) hullMats.set(ink, hullMat = paperMaterial({
        color: ink,
        normalMap: H.paper.normalMap,
        normalScale: 0,
        side: THREE.BackSide
    }));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
    normals(geo);
    const o = new THREE.Mesh(geo, hullMat);
    o.name = 'outline';
    o.castShadow = false;
    o.receiveShadow = false;
    m.add(o);
}
const CACHE = new Map();
export function wrapPart(H, q) {
    const c = CACHE.get(q.key);
    if (c) {
        const m = c.clone();
        m.name = q.name || c.name;
        return m;
    }
    const m = wrap(H, q);
    CACHE.set(q.key, m);
    return m.clone();
}
function wrap(H, { n, e = 2, rows, pleat = 0, lo = null, mid = 0, sub = 1, seed = 1, ppu = 96, paint, sat = null, alt = 0.07, ridge = 0.12, core = 0.036, tooth = 0.2, ink = '#3a291c', inkW = 0.035, line: outline = true, shade = true, name = '' }) {
    const y0 = rows[0][0], y1 = rows[rows.length - 1][0], ref = rows.reduce((a, b)=>b[1] > a[1] ? b : a), pw = (v)=>Math.sign(v) * Math.abs(v) ** (2 / e);
    const cor = Array.from({
        length: n + 1
    }, (_, i)=>{
        const a = -Math.PI + (i % n + (n % 2 ? 0 : 0.5)) * TAU / n;
        return [
            pw(Math.sin(a)),
            pw(Math.cos(a)),
            i % 2 ? 1 : -1
        ];
    });
    const col = [];
    let u = 0;
    for(let i = 0; i < n; i++)for(let j = 0; j < sub; j++){
        const t = j / sub, a = cor[i], b = cor[i + 1];
        col.push([
            a[0] + (b[0] - a[0]) * t,
            a[1] + (b[1] - a[1]) * t,
            a[2] + (b[2] - a[2]) * t
        ]);
    }
    col.push(cor[n]);
    col.forEach((c, i)=>{
        if (i) u += Math.hypot((c[0] - col[i - 1][0]) * ref[1], (c[1] - col[i - 1][1]) * ref[2]);
        c.u = u;
        c.th = Math.atan2(c[0] * ref[1], c[1] * ref[2]);
    });
    const L = u, im = col.findIndex((c)=>c.th >= 0 && Math.abs(c.th) < 1.6), c1 = col[im], c0 = col[im - 1], uv0 = c0.u + (c1.u - c0.u) * (-c0.th / (c1.th - c0.th || 1)), ys = rows.map((r)=>r[0]), pos = [], uv = [], nY = ys.length;
    const vert = (c, k)=>{
        const low = lo ? lo(c.th) : y0, y = Math.max(ys[k], low), r = at(rows, y), w = 1 + pleat * c[2] * Math.max(0, 1 - (y - y0) / ((y1 - y0) * 0.5));
        return [
            c[0] * r[1] * w,
            y,
            c[1] * r[2] * w,
            c.u - uv0,
            y
        ];
    };
    const tri = (a, b, c)=>{
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
        if (Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) < 1e-7) return;
        for (const p of [
            a,
            b,
            c
        ]){
            pos.push(p[0], p[1], p[2]);
            uv.push(p[3], p[4]);
        }
    };
    for(let i = 0; i < col.length - 1; i++)for(let k = 0; k < nY - 1; k++){
        const a = vert(col[i], k), b = vert(col[i + 1], k), c = vert(col[i + 1], k + 1), d = vert(col[i], k + 1);
        tri(a, b, c);
        tri(a, c, d);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    normals(geo);
    const big = [];
    if (outline) {
        const hv = (c, k)=>{
            const q = vert(c, k), l = Math.hypot(c[0], c[1]) || 1, end = k === 0 ? -HULL : k === nY - 1 ? HULL : 0;
            return [
                q[0] + c[0] / l * HULL,
                q[1] + end,
                q[2] + c[1] / l * HULL
            ];
        };
        for(let i = 0; i < col.length - 1; i++)for(let k = 0; k < nY - 1; k++){
            const a = hv(col[i], k), b = hv(col[i + 1], k), c = hv(col[i + 1], k + 1), d = hv(col[i], k + 1);
            for (const t of [
                a,
                b,
                c,
                a,
                c,
                d
            ])big.push(...t);
        }
    }
    const box = [
        [
            -L / 2,
            y0
        ],
        [
            L / 2,
            y0
        ],
        [
            L / 2,
            y1
        ],
        [
            -L / 2,
            y1
        ]
    ];
    const pr = P2.printCard(box, {
        pxPerUnit: ppu,
        sheet: H.paper.sheet,
        seed,
        tooth,
        bleed: ink,
        paint: (P)=>{
            paint(P, L);
            P.draw((g)=>{
                const line = (c, w, f)=>{
                    g.strokeStyle = c;
                    g.lineWidth = w;
                    for (const o of [
                        0,
                        -L,
                        L
                    ]){
                        g.beginPath();
                        f(o);
                        g.stroke();
                    }
                }, cut = (d)=>(o)=>col.forEach((c, i)=>{
                            const y = (lo ? lo(c.th) : y0) + d;
                            if (i) g.lineTo(c.u - uv0 + o, y);
                            else g.moveTo(c.u - uv0 + o, y);
                        });
                g.lineJoin = 'round';
                const faces = col.filter((c, i)=>i % sub === 0);
                if (alt) faces.slice(0, -1).forEach((c, i)=>{
                    if (i % 2) return;
                    g.fillStyle = `rgba(40,16,8,${alt})`;
                    const w = faces[i + 1].u - c.u;
                    for (const o of [
                        0,
                        -L,
                        L
                    ])g.fillRect(c.u - uv0 + o, y0 - 1, w, y1 - y0 + 2);
                });
                if (ridge) for (const c of faces){
                    line(`rgba(255,236,208,${ridge})`, 0.02, (o)=>{
                        g.moveTo(c.u - uv0 + o, y0);
                        g.lineTo(c.u - uv0 + o, y1);
                    });
                    line(`rgba(40,16,8,${ridge * 0.6})`, 0.01, (o)=>{
                        g.moveTo(c.u - uv0 + o + 0.015, y0);
                        g.lineTo(c.u - uv0 + o + 0.015, y1);
                    });
                }
                if (inkW > 0) line(ink, inkW * 2 + core, cut(0));
                if (core > 0 && inkW > 0) line(CORE, core, cut(0));
            });
        }
    });
    const tex = new THREE.CanvasTexture(pr.canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.anisotropy = H.paper.map.anisotropy;
    tex.repeat.set(1 / pr.box.w, 1 / pr.box.h);
    tex.offset.set(-pr.box.x0 / pr.box.w, -pr.box.y0 / pr.box.h);
    const mat = paperMaterial({
        map: tex,
        normalMap: H.paper.normalMap,
        normalScale: 0.6,
        side: lo ? THREE.DoubleSide : THREE.FrontSide
    });
    if (sat) fade(mat, sat);
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = shade;
    m.receiveShadow = true;
    m.name = name;
    if (mid) m.rotation.y = mid;
    if (outline) hull(H, m, big, ink);
    return m;
}
function sheet(H, { grid, us, vs, paint, ppu = 96, ink, seed = 1, out = null, shade = true, name = '' }) {
    const pos = [], uv = [], e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), V = (p)=>new THREE.Vector3(...p);
    for(let i = 0; i < us.length - 1; i++)for(let j = 0; j < vs.length - 1; j++){
        const q = [
            [
                i,
                j
            ],
            [
                i + 1,
                j
            ],
            [
                i + 1,
                j + 1
            ],
            [
                i,
                j + 1
            ]
        ].map(([a, b])=>[
                V(grid[a][b]),
                us[a],
                vs[b]
            ]);
        e1.subVectors(q[2][0], q[0][0]);
        e2.subVectors(q[3][0], q[1][0]);
        const flip = out && e1.cross(e2).dot(out(q[0][0])) < 0;
        for (const k of flip ? [
            0,
            2,
            1,
            0,
            3,
            2
        ] : [
            0,
            1,
            2,
            0,
            2,
            3
        ]){
            pos.push(q[k][0].x, q[k][0].y, q[k][0].z);
            uv.push(q[k][1], q[k][2]);
        }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    normals(geo);
    const [u0, u1, v0, v1] = [
        us[0],
        us[us.length - 1],
        vs[0],
        vs[vs.length - 1]
    ], pr = P2.printCard([
        [
            u0,
            v0
        ],
        [
            u1,
            v0
        ],
        [
            u1,
            v1
        ],
        [
            u0,
            v1
        ]
    ], {
        pxPerUnit: ppu,
        sheet: H.paper.sheet,
        seed,
        tooth: 0.2,
        bleed: ink,
        paint
    });
    const tex = new THREE.CanvasTexture(pr.canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = H.paper.map.anisotropy;
    tex.repeat.set(1 / pr.box.w, 1 / pr.box.h);
    tex.offset.set(-pr.box.x0 / pr.box.w, -pr.box.y0 / pr.box.h);
    const m = new THREE.Mesh(geo, paperMaterial({
        map: tex,
        normalMap: H.paper.normalMap,
        normalScale: 0.6,
        side: THREE.DoubleSide
    }));
    m.castShadow = shade;
    m.receiveShadow = true;
    m.name = name;
    m.userData.pos = pos;
    return m;
}
function ribbon(H, { path, w, across = [
    1,
    0,
    0
], color, ink, seed = 1, name = '' }) {
    let v = 0;
    const us = path.map((p, i)=>i ? v += Math.hypot(...p.map((c, k)=>c - path[i - 1][k])) : 0);
    return sheet(H, {
        grid: path.map((p)=>[
                -1,
                1
            ].map((q)=>p.map((c, k)=>c + across[k] * q * w / 2))),
        us,
        vs: [
            -w / 2,
            w / 2
        ],
        ppu: 128,
        ink,
        seed,
        shade: false,
        name,
        paint: (P)=>{
            P.fill(color);
            P.felt(0.1);
            P.draw((g)=>{
                g.fillStyle = ink;
                for (const q of [
                    -w / 2,
                    w / 2 - 0.014
                ])g.fillRect(-1, q, v + 2, 0.014);
            });
        }
    });
}
export function touristDoll(H, PAL) {
    const g = new H.THREE.Group(), body = new H.THREE.Group();
    g.add(body);
    const hc = (k)=>{
        const v = PAL && PAL['hero' + k];
        if (!v) throw new Error(`palette.json 缺 hero${k}（小人配色，4e U-12）`);
        return v;
    };
    const pink = hc('Jacket'), pinkSide = hc('JacketSide'), rose = hc('Scarf'), tights = hc('Trousers'), shoe = hc('Shoe'), skin = hc('Skin'), hair = hc('Hair'), pack = hc('Pack'), dark = hc('Bangs'), white = hc('White'), ink = hc('Cuff'), sh = P2.shade;
    const EDGE = Object.fromEntries([
        [
            'dress',
            pink
        ],
        [
            'sleeve',
            pink
        ],
        [
            'petticoat',
            pack
        ],
        [
            'collar',
            pack
        ],
        [
            'thigh',
            skin
        ],
        [
            'sock',
            skin
        ],
        [
            'hand',
            skin
        ],
        [
            'face',
            skin
        ],
        [
            'hair',
            hair
        ],
        [
            'pigtail',
            hair
        ],
        [
            'pack',
            pack
        ],
        [
            'bow',
            rose
        ],
        [
            'shoe',
            shoe
        ]
    ].map(([k, c])=>[
            k,
            '#' + new THREE.Color(sh(c, -0.55)).lerp(new THREE.Color(ink), 0.45).getHexString()
        ]));
    const sat = {
        value: 1,
        lit: {
            value: 1
        }
    }, folds = [], put = (o, q0, { x = 0, y = 0, z = 0, parent = body } = {})=>{
        const q = {
            ...q0,
            ink: EDGE[(q0.name || '').split(' ')[0]] || q0.ink
        }, m = wrap(H, q);
        m.position.set(x, y, z);
        parent.add(m);
        folds.push(m);
        return m;
    };
    const F = {
        lip: 0.25,
        shadow: 0.4
    }, N0 = {
        lip: 0,
        shadow: 0
    };
    const DS = S.dress;
    const under = put(0, {
        ...S.under,
        seed: 800,
        name: 'petticoat',
        inkW: 0.014,
        sat,
        ink,
        ridge: 0,
        paint: (P)=>{
            P.fill(white);
            P.felt(0.06);
            P.draw((c)=>{
                c.fillStyle = P2.rgba(ink, 0.3);
                c.fillRect(-9, 0.32, 18, 1);
            });
        }
    }, {
        y: S.dressY
    });
    const dress = put(0, {
        ...DS,
        sub: 6,
        lo: (t)=>DS.rows[0][0] + DS.hem * (1 - Math.abs(Math.sin(t * DS.n / 2 + Math.PI / 2)) ** 0.7),
        seed: 801,
        name: 'dress',
        inkW: 0.012,
        core: 0.022,
        sat,
        ink,
        paint: (P, L)=>{
            P.fill(sh(pink, 0.03));
            P.felt(0.04);
            const w = L / DS.n;
            P.draw((c)=>{
                c.fillStyle = P2.rgba(sh(pinkSide, -0.12), 0.35);
                for(let i = 0; i < DS.n; i += 2)c.fillRect(-L / 2 + i * w, 0, w, 0.56);
                c.fillStyle = P2.rgba(sh(pinkSide, -0.45), 0.5);
                c.fillRect(-L, 0.522, L * 2, 0.03);
            });
            P.layer((c)=>c.fillRect(-L / 2 - 1, 0.55, L + 2, 0.09), rose, {
                lip: 0.25,
                shadow: 0
            });
            P.layer((c)=>{
                D.ell(c, 0, 0.86, 0.035, 0.035);
                D.ell(c, 0, 0.74, 0.035, 0.035);
            }, white, {
                lip: 0.2,
                shadow: 0.3
            });
            P.layer((c)=>{
                D.ell(c, 0, 0.595, 0.06, 0.055);
            }, '#e8c46a', {
                lip: 0.2,
                shadow: 0.3
            });
        }
    }, {
        y: S.dressY
    });
    const CO = S.collar, neckY = S.dressY + CO.y;
    put(0, {
        ...CO,
        sub: 4,
        seed: 803,
        name: 'collar',
        ink,
        inkW: 0.014,
        lo: (t)=>CO.dip * (0.5 - 0.5 * Math.cos(t * CO.waves)),
        paint: (P)=>{
            P.fill(white);
            P.felt(0.1);
        }
    }, {
        y: neckY
    });
    const BW = S.bow, knot = new H.THREE.Group();
    knot.position.set(0, neckY + BW.y - 0.1, BW.z);
    body.add(knot);
    for (const q of [
        -1,
        1
    ]){
        const w = put(0, {
            n: BW.n,
            e: BW.e,
            rows: BW.wing,
            seed: 805 + q,
            name: `bow ${q}`,
            sat,
            ink,
            inkW: 0,
            shade: false,
            paint: (P, L)=>{
                P.gradient(sh(rose, 0.16), sh(rose, -0.08), 0.5);
                P.felt(0.1);
                P.draw((c)=>{
                    c.fillStyle = P2.rgba(sh(rose, -0.4), 0.45);
                    c.fillRect(-L / 2, 0, L, 0.05);
                });
            }
        }, {
            parent: knot
        });
        w.rotation.z = -q * (Math.PI / 2 - BW.tilt);
    }
    put(0, {
        n: BW.n,
        e: BW.e,
        rows: BW.knot,
        seed: 808,
        name: 'bow knot',
        sat,
        ink,
        inkW: 0,
        shade: false,
        paint: (P)=>{
            P.fill(sh(rose, -0.12));
            P.felt(0.1);
        }
    }, {
        parent: knot,
        z: 0.03
    });
    const LG = S.leg, shins = [], feet = [], legs = [
        -LG.x,
        LG.x
    ].map((x, i)=>{
        const hip = new H.THREE.Group(), kn = new H.THREE.Group(), an = new H.THREE.Group();
        hip.position.set(x, LG.y, 0);
        kn.position.y = -LG.knee;
        an.position.y = -(LG.y - LG.knee - LG.ankle);
        body.add(hip);
        hip.add(kn);
        kn.add(an);
        shins.push(kn);
        feet.push(an);
        put(0, {
            n: LG.n,
            e: LG.e,
            rows: LG.thigh,
            seed: 810 + i,
            name: `thigh ${i}`,
            ink,
            inkW: 0,
            paint: (P)=>{
                P.gradient(sh(skin, -0.02), sh(skin, -0.08), 0.5);
                P.felt(0.05);
            }
        }, {
            parent: hip
        });
        put(0, {
            n: LG.n,
            e: LG.e,
            rows: LG.shin,
            seed: 812 + i,
            name: `sock ${i}`,
            ink,
            inkW: 0,
            paint: (P, L)=>{
                P.fill(sh(skin, -0.06));
                P.felt(0.05);
                const w = L / LG.n;
                P.layer((c)=>{
                    for(let k = 0; k < LG.n; k++)D.ell(c, -L / 2 + (k + 0.5) * w, -0.13, w * 0.52, 0.045);
                    c.fillRect(-L, -1, L * 2, 0.87);
                }, white, F);
                P.draw((c)=>{
                    c.fillStyle = rose;
                    c.fillRect(-L, -0.2, L * 2, 0.03);
                });
            }
        }, {
            parent: kn
        });
        put(0, {
            n: 10,
            e: 2.4,
            rows: LG.shoe,
            seed: 814 + i,
            name: `shoe ${i}`,
            sat,
            ink,
            inkW: 0.03,
            core: 0,
            ridge: 0,
            paint: (P, L)=>{
                P.fill(shoe);
                P.felt(0.1);
                P.layer((c)=>c.fillRect(-L / 2 - 1, -1, L + 2, 1.05), CORE, {
                    lip: 0.2,
                    shadow: 0.2
                });
                P.layer((c)=>c.fillRect(-0.3, 0.1, 0.6, 0.035), white, {
                    lip: 0.2,
                    shadow: 0.2
                });
            }
        }, {
            parent: an,
            y: -LG.ankle,
            z: LG.shoeZ
        });
        return hip;
    });
    const pose = (i, hip, knee, lean = 0)=>{
        legs[i].rotation.x = hip;
        shins[i].rotation.x = knee;
        feet[i].rotation.x = -(hip + knee) * (lean ? 1 : 0.5) - lean;
    };
    const HD = S.head, HR = S.hair, hd = new H.THREE.Group();
    hd.position.set(0, S.headY, S.headZ);
    hd.rotation.x = -HR.look;
    hd.name = 'head';
    body.add(hd);
    put(0, {
        ...HD,
        seed: 861,
        name: 'face',
        ink,
        inkW: 0,
        alt: 0,
        ridge: 0,
        ppu: 128,
        paint: (P)=>{
            P.fill(skin);
            P.felt(0.08);
            P.layer((c)=>{
                for (const s of [
                    -1,
                    1
                ])D.ell(c, s * 0.305, 0.215, 0.08, 0.048);
            }, '#f2a3a0', N0);
            P.layer((c)=>{
                for (const s of [
                    -1,
                    1
                ]){
                    D.ell(c, s * 0.176, 0.315, 0.068, 0.095);
                    c.lineCap = 'round';
                    c.lineWidth = 0.02;
                    c.strokeStyle = dark;
                    for (const [y0, x1, y1] of [
                        [
                            0.34,
                            0.274,
                            0.362
                        ],
                        [
                            0.305,
                            0.277,
                            0.305
                        ]
                    ]){
                        c.beginPath();
                        c.moveTo(s * 0.231, y0);
                        c.lineTo(s * x1, y1);
                        c.stroke();
                    }
                }
            }, dark, N0);
            P.layer((c)=>{
                for (const s of [
                    -1,
                    1
                ]){
                    D.ell(c, s * 0.176 - 0.02, 0.35, 0.03, 0.036);
                    D.ell(c, s * 0.176 + 0.022, 0.275, 0.014, 0.017);
                }
            }, '#fff8ec', N0);
            P.layer((c)=>{
                c.beginPath();
                c.moveTo(-0.085, 0.25);
                c.quadraticCurveTo(0, 0.085, 0.085, 0.25);
                c.quadraticCurveTo(0, 0.19, -0.085, 0.25);
                c.fill();
            }, '#cf4a62', N0);
        }
    }, {
        parent: hd
    });
    const lo = (t)=>{
        const a = Math.abs(t);
        const K = S.lockAt;
        if (a < K[0][0]) return HR.fringe - HR.wave * Math.abs(Math.sin(t * HR.waves + 0.5));
        for(let i = 1; i < K.length; i++)if (a < K[i][0]) return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * (a - K[i - 1][0]) / (K[i][0] - K[i - 1][0]);
        return HR.back;
    };
    put(0, {
        n: HR.n,
        e: HD.e,
        sub: 8,
        lo,
        seed: 863,
        name: 'hair',
        ink,
        inkW: 0.014,
        core: 0,
        tooth: 0.12,
        alt: 0.1,
        ridge: 0,
        rows: HR.rows.map(([y, a, b])=>[
                y + HR.up,
                a * HR.k,
                b * HR.k
            ]),
        paint: (P, L)=>{
            P.fill(sh(hair, 0.04));
            const w = L / HR.n;
            P.layer((c)=>{
                for(let i = -1; i <= HR.n; i++){
                    const u = -L / 2 + (i + 0.5) * w;
                    c.beginPath();
                    c.moveTo(u - 0.028, -0.2);
                    c.lineTo(u + 0.006, 0.5);
                    c.lineTo(u + 0.034, -0.2);
                    c.closePath();
                    c.fill();
                }
            }, sh(hair, -0.13), N0);
        }
    }, {
        parent: hd
    });
    {
        const CP = HR.cap, DEG = Math.PI / 180, big = [], N = CP.cuts.length - 1, EH = EDGE.hair;
        const pt = (f, t, up = 0)=>{
            const d = [
                Math.sin(t),
                Math.cos(t) * Math.sin(f),
                Math.cos(t) * Math.cos(f)
            ], k = (Math.abs(d[0] / CP.a) ** CP.e + Math.abs(d[1] / CP.b) ** CP.e + Math.abs(d[2] / CP.c) ** CP.e) ** (-1 / CP.e) + up;
            return [
                d[0] * k,
                CP.y + d[1] * k,
                d[2] * k
            ];
        };
        const rows = [];
        for(let i = 0; i < N; i++){
            const a = CP.cuts[i], b = CP.cuts[i + 1];
            rows.push([
                a * DEG,
                0
            ], [
                (a + (b - a) * CP.fold) * DEG,
                CP.step * CP.fold + CP.ridge
            ], [
                b * DEG,
                CP.step
            ]);
        }
        const ts = Array.from({
            length: CP.ns + 1
        }, (_, j)=>CP.side * DEG * j / CP.ns), lift = (j)=>0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, 0.12 + 0.88 * j / CP.ns)), P0 = (i, j, more = 0)=>pt(rows[i][0] + (i ? 0 : CP.zig[Math.abs(j)] * DEG), Math.sign(j) * ts[Math.abs(j)], rows[i][1] * lift(Math.abs(j)) + more);
        const us = [
            0
        ];
        for(let i = 1; i < rows.length; i++)us.push(us[i - 1] + (i % 3 ? (rows[i][0] - rows[i - 1][0]) * CP.c : CP.step));
        const vs = ts.map((t)=>t * CP.a), W = vs[vs.length - 1], U = us[us.length - 1];
        for (const q of [
            -1,
            1
        ]){
            const m = sheet(H, {
                grid: rows.map((_, i)=>ts.map((t, j)=>{
                        const v = P0(i, j);
                        return [
                            v[0] * q,
                            v[1],
                            v[2]
                        ];
                    })),
                us,
                vs,
                seed: 866 + q,
                ink: EH,
                name: `hair panel ${q}`,
                out: (p)=>new THREE.Vector3(p.x, p.y - CP.y, p.z),
                paint: (P)=>{
                    P.fill(sh(hair, 0.06));
                    P.draw((c)=>{
                        for(let i = 0; i < N; i++)for(let j = 0; j < CP.ns; j++)for (const h of [
                            0,
                            1
                        ]){
                            const d = (h ? 0.13 : 0) + (j % 2 ? 0.015 : 0) + (i % 2 ? 0.04 : 0);
                            c.fillStyle = d ? `rgba(40,16,8,${d})` : 'rgba(255,214,170,0.06)';
                            c.fillRect(us[i * 3 + h], vs[j], us[i * 3 + h + 1] - us[i * 3 + h], vs[j + 1] - vs[j]);
                        }
                        for(let i = 0; i < N; i++){
                            const u = us[i * 3 + 1];
                            c.fillStyle = P2.rgba(sh(hair, 0.3), 0.16);
                            c.fillRect(u - 0.012, 0, 0.012, W);
                            c.fillStyle = P2.rgba(EH, 0.22);
                            c.fillRect(u, 0, 0.008, W);
                        }
                    });
                    P.draw((c)=>{
                        for(let i = 0; i < N; i++){
                            const u0 = us[i * 3], u1 = us[i * 3 + 2], ue = us[i * 3 + 3] ?? U;
                            c.fillStyle = sh(hair, 0.17);
                            c.fillRect(u1 - 0.016, -0.1, ue - u1 + 0.02, W + 0.2);
                            c.fillStyle = EH;
                            c.fillRect(u1 - 0.026, -0.1, 0.01, W + 0.2);
                            if (i) {
                                c.fillStyle = 'rgba(30,10,4,0.42)';
                                c.fillRect(u0, -0.1, 0.05, W + 0.2);
                            }
                        }
                        c.fillStyle = sh(hair, 0.17);
                        c.beginPath();
                        c.moveTo(-0.1, -0.1);
                        c.lineTo(-0.1, 0.016);
                        c.lineTo(U * 0.2, 0.014);
                        c.lineTo(U * 0.72, 0);
                        c.lineTo(U * 0.72, -0.1);
                        c.closePath();
                        c.fill();
                        c.fillStyle = EH;
                        c.fillRect(-0.1, -0.1, 0.114, W + 0.2);
                        c.fillStyle = P2.rgba(sh(hair, 0.42), 0.28);
                        c.fillRect(0.014, 0, 0.014, W);
                    });
                }
            });
            hd.add(m);
            folds.push(m);
        }
        for(let i = 0; i < rows.length - 1; i++)for(let j = -CP.ns; j < CP.ns; j++){
            const a = P0(i, j, HULL), b = P0(i, j + 1, HULL), c = P0(i + 1, j + 1, HULL), d = P0(i + 1, j, HULL);
            for (const t of [
                a,
                b,
                c,
                a,
                c,
                d
            ])big.push(...t);
        }
        const o = new H.THREE.Group();
        hd.add(o);
        hull(H, o, big, EH);
    }
    const TL = S.tail, tails = [];
    for (const s of [
        -1,
        1
    ]){
        const t = new H.THREE.Group();
        t.position.set(s * TL.x, TL.y, TL.z);
        t.rotation.set(TL.back, 0, s * TL.tilt);
        hd.add(t);
        put(0, {
            n: TL.n,
            e: TL.e,
            sub: 4,
            rows: TL.rows,
            lo: (a)=>-0.65 + 0.07 * Math.abs(Math.sin(a * 1.5)),
            seed: 880 + s,
            name: `pigtail ${s}`,
            ink,
            inkW: 0.014,
            core: 0,
            tooth: 0.12,
            alt: 0.12,
            ridge: 0,
            paint: (P, L)=>{
                P.fill(sh(hair, 0.06));
                P.layer((c)=>{
                    for(let i = 0; i < TL.n; i++){
                        const u = -L / 2 + (i + 0.5) * L / TL.n;
                        P2.fillLimb(c, u, -0.6, u + 0.02, -0.34, u, -0.1, 0.012, 0.024);
                    }
                }, sh(hair, -0.13), N0);
            }
        }, {
            parent: t
        });
        tails.push(t);
        put(0, {
            n: 8,
            e: 2,
            rows: TL.tie,
            seed: 884 + s,
            name: `bow tie ${s}`,
            sat,
            ink,
            inkW: 0,
            paint: (P)=>{
                P.gradient(sh(rose, 0.14), sh(rose, -0.1), 0.5);
                P.felt(0.1);
            }
        }, {
            parent: t
        });
    }
    const AR = S.arm, arms = [
        -1,
        1
    ].map((s, i)=>{
        const p = new H.THREE.Group();
        p.position.set(s * AR.x, S.dressY + AR.y, AR.z);
        p.rotation.z = s * AR.out;
        body.add(p);
        put(0, {
            n: AR.n,
            e: AR.e,
            rows: AR.rows,
            seed: 830 + i,
            name: `sleeve ${i}`,
            sat,
            ink,
            inkW: 0.02,
            paint: (P, L)=>{
                P.fill(sh(pink, 0.03));
                P.felt(0.04);
                P.layer((c)=>c.fillRect(-L / 2 - 1, -2, L + 2, 1.53), white, F);
            }
        }, {
            parent: p
        });
        put(0, {
            n: AR.n,
            e: AR.e,
            rows: AR.hand,
            seed: 834 + i,
            name: `hand ${i}`,
            ink,
            inkW: 0,
            shade: false,
            paint: (P)=>{
                P.fill(sh(skin, -0.05));
                P.felt(0.08);
            }
        }, {
            parent: p
        });
        return p;
    });
    const PK = S.pack, bag = new H.THREE.Group();
    bag.position.set(0, PK.y, PK.z);
    bag.rotation.x = PK.tilt;
    body.add(bag);
    put(0, {
        n: PK.n,
        e: PK.e,
        rows: PK.rows,
        mid: Math.PI,
        seed: 850,
        name: 'pack',
        ink,
        inkW: 0.012,
        core: 0,
        alt: 0.1,
        ridge: 0,
        paint: (P, L)=>{
            P.fill(sh(pack, -0.16));
            P.felt(0.05);
            P.layer((c)=>{
                for (const u of [
                    -0.115,
                    0.115
                ])c.fillRect(u - 0.03, 0.1, 0.06, 0.4);
            }, CORE, F);
            P.draw((c)=>{
                c.fillStyle = P2.rgba(ink, 0.35);
                c.fillRect(-L, 0.165, L * 2, 0.6);
            });
        }
    }, {
        parent: bag
    });
    put(0, {
        ...PK.flap,
        mid: Math.PI,
        sub: 3,
        lo: (t)=>PK.flap.rows[0][0] + 0.05 * Math.min(1, Math.abs(Math.abs(t) - Math.PI) / 1.2) ** 3 * 0 + (Math.abs(t) > 1.5 ? 0.12 : 0),
        seed: 851,
        name: 'pack flap',
        ink,
        inkW: 0.012,
        core: 0.026,
        alt: 0.08,
        ridge: 0,
        paint: (P, L)=>{
            P.fill(sh(pack, 0.2));
            P.felt(0.05);
            P.layer((c)=>{
                for (const u of [
                    -0.115,
                    0.115
                ])c.fillRect(u - 0.03, 0.1, 0.06, 0.2);
            }, CORE, F);
            P.layer((c)=>{
                for (const u of [
                    -0.115,
                    0.115
                ]){
                    c.beginPath();
                    c.roundRect(u - 0.045, 0.225, 0.09, 0.07, 0.015);
                    c.fill();
                }
            }, '#e0b04e', F);
        }
    }, {
        parent: bag
    });
    put(0, {
        n: 10,
        e: 5,
        rows: PK.pocket.rows,
        mid: Math.PI,
        seed: 852,
        name: 'pack pocket',
        ink,
        inkW: 0.01,
        core: 0,
        alt: 0.1,
        ridge: 0,
        paint: (P, L)=>{
            P.fill(sh(pack, 0.06));
            P.felt(0.05);
            P.layer((c)=>c.fillRect(-L, 0.112, L * 2, 0.024), CORE, {
                lip: 0.2,
                shadow: 0.3
            });
        }
    }, {
        parent: bag,
        y: PK.pocket.y,
        z: PK.pocket.z
    });
    const strip = (q, parent)=>{
        const m = ribbon(H, {
            ink,
            ...q
        });
        parent.add(m);
        return m;
    };
    strip({
        path: PK.handle.path,
        w: PK.handle.w,
        across: [
            0,
            0,
            1
        ],
        color: sh(pack, -0.1),
        seed: 853,
        name: 'pack handle'
    }, bag);
    const ST = PK.strap, skinZ = (x, y)=>Math.max(...[
            [
                DS,
                0
            ],
            [
                CO,
                CO.y
            ]
        ].map(([Q, y0])=>{
            if (y < Q.rows[0][0] + y0 || y > Q.rows[Q.rows.length - 1][0] + y0) return 0;
            const w = at(Q.rows, y - y0), k = 1 - (x / w[1]) ** Q.e;
            return k > 0 ? w[2] * k ** (1 / Q.e) : 0;
        }));
    for (const q of [
        -1,
        1
    ])strip({
        path: [
            ...ST.ys.map((y)=>[
                    y,
                    skinZ(ST.x, y) + ST.gap
                ]),
            ...ST.over
        ].map(([y, z])=>[
                q * ST.x,
                S.dressY + y,
                z
            ]),
        w: ST.w,
        color: sh(pack, -0.22),
        seed: 855 + q,
        name: `pack strap ${q}`
    }, body);
    for(let i = 0; i < 9; i++){
        const rx = 0.78 - i * 0.06, a = 0.075;
        const blob = new H.THREE.Mesh(new H.THREE.CircleGeometry(rx, 32), new H.THREE.MeshBasicMaterial({
            color: '#5a3214',
            transparent: true,
            opacity: a,
            depthWrite: false
        }));
        blob.rotation.x = -Math.PI / 2;
        blob.scale.set(1, 0.62, 1);
        blob.position.set(0, 0.03, -0.05);
        blob.name = 'contact shadow';
        blob.renderOrder = 999;
        g.add(blob);
    }
    const legLen = S.leg.y * 1.3, stepLen = 1.2, R = stepLen / (2 * legLen);
    const leg = (ph, gait)=>{
        const u = ph / Math.PI % 2, A = gait * R;
        if (u >= 1) return A * (3 - 2 * u);
        const e = u * u * (3 - 2 * u);
        return A * (2 * e - 1);
    };
    g.userData.follow = (p)=>folds.forEach((m)=>{
            m.scale.z = 0.06 + 0.94 * Math.min(1, Math.max(0, p));
        });
    let bk = 0, BQ = null, wLast = 0, wEff = 0;
    g.userData.setBrisk = (k, Q)=>{
        bk = k;
        BQ = Q;
    };
    g.userData.stride = (walked, gait)=>{
        const big = BQ ? 1 + (BQ.stride - 1) * bk : 1, swing = BQ ? 1 + (BQ.arms - 1) * bk : 1;
        wEff += (walked - wLast) / big;
        wLast = walked;
        const ph = wEff / stepLen * Math.PI, l0 = leg(ph, gait) * big, l1 = leg(ph + Math.PI, gait) * big;
        const kn = (p)=>{
            const u = (p / Math.PI % 2 + 2) % 2;
            return u < 1 ? Math.sin(Math.PI * u) * LG.bend * gait : 0.06 * gait;
        };
        pose(0, -l0 - kn(ph) * 0.35, kn(ph));
        pose(1, -l1 - kn(ph + Math.PI) * 0.35, kn(ph + Math.PI));
        arms[0].rotation.x = l0 / big * swing;
        arms[1].rotation.x = l1 / big * swing;
        if (BQ) body.rotation.x = BQ.lean * bk * gait;
        body.position.y = Math.abs(Math.sin(ph)) * 0.06 * gait;
        body.rotation.z = Math.sin(ph) * 0.04 * gait;
        const lag = Math.sin(ph * 2 - 0.9) * gait, sway = Math.sin(ph - 0.7) * gait;
        tails.forEach((t, i)=>{
            t.rotation.x = TL.back + lag * 0.17 + 0.05 * gait;
            t.rotation.z = (i ? 1 : -1) * (TL.tilt + lag * 0.07) - sway * 0.1;
        });
        bag.rotation.z = -sway * 0.05;
        bag.position.y = PK.y - lag * 0.012;
        dress.rotation.z = under.rotation.z = -sway * 0.05;
        hd.rotation.z = -sway * 0.035;
    };
    let ride = null;
    const grab = ()=>{
        const { bk, RD } = ride, hb = bk.getObjectByName('handlebar');
        bk.updateMatrix();
        body.updateMatrix();
        const inv = body.matrix.clone().invert(), down = new THREE.Vector3(0, -1, 0), len = -AR.rows[0][0] + 0.13;
        arms.forEach((a, i)=>{
            const q = i ? 1 : -1, t = new THREE.Vector3(hb.position.x, hb.position.y, 0).applyMatrix4(bk.matrix);
            t.x = q * RD.grip;
            t.applyMatrix4(inv).sub(a.position);
            a.scale.y = Math.min(RD.reach, Math.max(0.9, t.length() / len));
            a.quaternion.setFromUnitVectors(down, t.normalize());
        });
    };
    g.userData.mountBike = (bk, RD)=>{
        bk.visible = false;
        g.add(bk);
        const hb = bk.getObjectByName('handlebar');
        hb.rotation.y = Math.PI / 2;
        hb.scale.x = RD.bar;
        hb.position.y -= RD.barLow;
        hb.position.x += 0.04;
        bk.traverse((o)=>{
            if (o.isMesh && Array.isArray(o.material)) o.material = o.material.map((m)=>{
                const c = m.clone();
                if (m.map !== H.paper.map) {
                    if (Math.abs(o.position.z - 0.012) < 0.001) c.color.multiply(new THREE.Color(RD.frame));
                    if (c.emissive && c.map) {
                        c.emissive.set('#ffffff');
                        c.emissiveMap = c.map;
                        c.emissiveIntensity = RD.fill;
                    }
                    return c;
                }
                c.color.set(Math.abs(Math.abs(o.position.x) - 0.62) < 0.01 || Math.abs(Math.abs(o.parent.position.x) - 0.62) < 0.01 ? '#5a4230' : sh(pack, -0.12));
                return c;
            });
        });
        {
            const sm = new THREE.MeshBasicMaterial({
                color: '#33241a',
                transparent: true,
                opacity: 0.42,
                depthWrite: false,
                polygonOffset: true,
                polygonOffsetFactor: -4,
                polygonOffsetUnits: -4
            }), sg = new THREE.CircleGeometry(1, 20);
            for (const x of [
                -0.62,
                0.62
            ]){
                const o = new THREE.Mesh(sg, sm);
                o.rotation.x = -Math.PI / 2;
                o.scale.set(0.24, 0.075 / bk.scale.z * bk.scale.x, 1);
                o.position.set(x, 0.03, 0);
                o.name = 'wheel contact';
                bk.add(o);
            }
        }
        const crank = bk.getObjectByName('crank');
        for (const [i, c] of crank.children.entries())c.position.z = (i ? -1 : 1) * LG.x / bk.scale.z;
        put(0, {
            n: 4,
            e: 40,
            rows: [
                [
                    0,
                    0.18,
                    0.175
                ],
                [
                    0.3,
                    0.215,
                    0.2
                ]
            ],
            lo: ()=>0,
            seed: 858,
            name: 'basket',
            ink,
            inkW: 0.02,
            ridge: 0,
            line: false,
            paint: (P, L)=>{
                P.fill('#8a5f34');
                P.felt(0.14);
                P.layer((c)=>{
                    for(let x = -L / 2; x < L / 2; x += 0.085)c.fillRect(x, -0.1, 0.04, 0.5);
                }, '#b98a4e', F);
                P.layer((c)=>{
                    for (const y of [
                        0.07,
                        0.15
                    ])c.fillRect(-L, y, L * 2, 0.025);
                    c.fillRect(-L, 0.25, L * 2, 0.06);
                }, '#cfa566', F);
            }
        }, {
            parent: bk,
            x: 0.74,
            y: 0.8
        }).rotation.y = Math.PI / 2;
        put(0, {
            n: 8,
            e: 2.6,
            rows: [
                [
                    0.2,
                    0.19,
                    0.17
                ],
                [
                    0.31,
                    0.185,
                    0.165
                ],
                [
                    0.37,
                    0.11,
                    0.1
                ],
                [
                    0.378,
                    0,
                    0
                ]
            ],
            seed: 859,
            name: 'osmanthus',
            ink,
            inkW: 0,
            alt: 0.08,
            ridge: 0,
            paint: (P, L)=>{
                P.fill('#c98f2e');
                P.layer((c)=>{
                    for(let k = 0; k < 12; k++)D.ell(c, -L / 2 + (k + 0.5) * L / 12, 0.27 + k % 3 * 0.045, 0.05, 0.022);
                }, '#5d6f3c', N0);
                P.layer((c)=>{
                    for(let k = 0; k < 14; k++)D.ell(c, -L / 2 + (k + 0.2) * L / 14, 0.3 + k * 2 % 3 * 0.032, 0.036, 0.03);
                }, '#efbe4e', {
                    lip: 0.2,
                    shadow: 0.3
                });
            }
        }, {
            parent: bk,
            x: 0.74,
            y: 0.8
        }).rotation.y = Math.PI / 2;
        put(0, {
            n: 8,
            e: 2.3,
            rows: [
                [
                    0,
                    0.08,
                    0.1
                ],
                [
                    0.05,
                    0.13,
                    0.145
                ],
                [
                    0.1,
                    0.11,
                    0.125
                ],
                [
                    0.12,
                    0,
                    0
                ]
            ],
            seed: 856,
            name: 'saddle',
            ink,
            inkW: 0,
            core: 0,
            paint: (P)=>{
                P.fill('#5d3f2a');
                P.felt(0.05);
            }
        }, {
            parent: bk,
            x: -0.235,
            y: 0.985
        }).rotation.y = Math.PI / 2;
        {
            const hw = hb.scale.x * 0.245 * bk.scale.x / bk.scale.z;
            for (const o of hb.children)o.visible = false;
            if (hb.isMesh) hb.material = [].concat(hb.material).map((m)=>{
                const c = m.clone();
                c.visible = false;
                return c;
            });
            const bar = put(0, {
                n: 6,
                e: 2,
                rows: [
                    [
                        -hw,
                        0.034,
                        0.045
                    ],
                    [
                        hw,
                        0.034,
                        0.045
                    ]
                ],
                seed: 857,
                name: 'bar',
                ink,
                inkW: 0,
                alt: 0.16,
                ridge: 0.3,
                line: false,
                paint: (P)=>{
                    P.fill('#6b4a30');
                    P.felt(0.05);
                    P.layer((c)=>{
                        c.fillRect(-1, hw - 0.2, 2, 1);
                        c.fillRect(-1, -1 - hw + 0.2, 2, 1);
                    }, CORE, {
                        lip: 0.2,
                        shadow: 0.2
                    });
                }
            }, {
                parent: bk,
                x: hb.position.x,
                y: hb.position.y
            });
            bar.rotation.x = Math.PI / 2;
        }
        ride = {
            bk,
            RD,
            crank,
            on: false,
            wheels: bk.children.filter((o)=>Math.abs(Math.abs(o.position.x) - 0.62) < 0.01)
        };
    };
    g.userData.setRiding = (on)=>{
        if (!ride) return;
        ride.on = on;
        ride.bk.visible = on;
        if (!on) {
            body.position.set(0, 0, 0);
            body.rotation.x = 0;
            dress.scale.x = under.scale.x = 1;
            for (const [i, a] of arms.entries()){
                a.rotation.set(0, 0, (i ? 1 : -1) * AR.out);
                a.scale.y = 1;
            }
            for (const i of [
                0,
                1
            ])pose(i, 0, 0);
            hd.rotation.x = -HR.look;
            g.rotation.x = 0;
        }
    };
    g.userData.riding = ()=>!!(ride && ride.on);
    const walkStride = g.userData.stride;
    g.userData.stride = (walked, gait)=>{
        if (!ride || !ride.on) return walkStride(walked, gait);
        const R = ride.RD;
        walkStride(walked, 0);
        body.position.set(0, R.lift, R.back);
        body.rotation.x = R.lean;
        hd.rotation.x = -HR.look - R.lean * 0.6;
        dress.scale.x = under.scale.x = R.skirt;
        const wv = Math.sin(walked * 0.9);
        grab();
        tails.forEach((t, i)=>{
            t.rotation.x = 0.5 + wv * 0.07;
        });
        const { bk, crank } = ride, cr = -walked / R.crank * Math.PI * 2, l1 = LG.knee, l2 = LG.y - LG.knee, cs = Math.cos(R.lean), sn1 = Math.sin(R.lean);
        crank.children.forEach((arm, i)=>{
            const a = cr + i * Math.PI;
            arm.rotation.z = a;
            arm.children[1].rotation.z = -a;
            const px = crank.position.x - Math.sin(a) * R.crankR, py = crank.position.y + Math.cos(a) * R.crankR + 0.03;
            const wy = py * bk.scale.y - R.lift, wz = bk.position.z + px * bk.scale.x - R.back, ty = wy * cs + wz * sn1 - LG.y, tz = -wy * sn1 + wz * cs, d = Math.min(l1 + l2 - 0.01, Math.hypot(ty, tz)), b0 = Math.atan2(tz, -ty), k = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), b1 = b0 + k, b2 = Math.atan2(d * Math.sin(b0) - l1 * Math.sin(b1), d * Math.cos(b0) - l1 * Math.cos(b1));
            pose(i, -b1, b1 - b2, R.lean);
        });
        for (const w of ride.wheels)w.rotation.z = -walked / R.wheelR;
    };
    let sit = null;
    const SIT = S.sit, sitStride = g.userData.stride;
    g.userData.setSitting = (on)=>{
        sit = on ? {
            t: 0
        } : null;
        if (on) return;
        body.position.set(0, 0, 0);
        body.rotation.set(0, 0, 0);
        dress.scale.set(1, 1, 1);
        under.scale.set(1, 1, 1);
        for (const [i, a] of arms.entries()){
            a.rotation.set(0, 0, (i ? 1 : -1) * AR.out);
            a.scale.y = 1;
        }
        for (const i of [
            0,
            1
        ])pose(i, 0, 0);
        hd.rotation.x = -HR.look;
        hd.rotation.y = 0;
    };
    g.userData.sitting = ()=>!!sit;
    g.userData.stride = (walked, gait)=>{
        if (!sit) return sitStride(walked, gait);
        body.position.set(0, -LG.knee + SIT.lift, 0);
        body.rotation.x = SIT.lean;
        for (const i of [
            0,
            1
        ]){
            pose(i, -SIT.hip - SIT.lean, SIT.knee + SIT.lift * 0.3);
            feet[i].rotation.x = 0;
        }
        dress.scale.set(SIT.dress[0], SIT.dress[1], SIT.dress[2]);
        under.scale.set(SIT.dress[0], SIT.dress[1], SIT.dress[2]);
        for (const [i, a] of arms.entries()){
            a.rotation.set(-SIT.arm, 0, (i ? -1 : 1) * SIT.armIn);
        }
    };
    g.userData.pitch = (a)=>{
        g.rotation.x = a;
    };
    g.userData.setSat = (v)=>{
        sat.value = v;
    };
    g.userData.setLit = (v)=>{
        sat.lit.value = v;
    };
    g.userData.twist = (a)=>{
        body.rotation.y = a;
    };
    return g;
}
