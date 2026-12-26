import * as THREE from 'three';
import { cut } from '../pieces/build3e.js';
import { tone, mix } from '../pieces/build3c.js';
const lerp = (a, b, t)=>a + (b - a) * t;
const pick = (r, v)=>Array.isArray(v) ? lerp(v[0], v[1], r()) : v;
const smooth = (u)=>{
    const t = Math.max(0, Math.min(1, u));
    return t * t * (3 - 2 * t);
};
const R = (x0, y0, x1, y1)=>[
        [
            x0,
            y0
        ],
        [
            x1,
            y0
        ],
        [
            x1,
            y1
        ],
        [
            x0,
            y1
        ]
    ];
const oval = (rx, ry, n = 24)=>Array.from({
        length: n
    }, (_, i)=>{
        const a = i / n * Math.PI * 2;
        return [
            Math.cos(a) * rx,
            Math.sin(a) * ry
        ];
    });
export function createEggs(H, { EG, PAL, L, layout, st, ambient, inWater, camAt, statics = ()=>[], padAt = ()=>9, seed = 77 }) {
    const _v = new THREE.Vector3();
    let rs = seed >>> 0 || 1;
    const r = ()=>(rs = rs * 1664525 + 1013904223 >>> 0) / 4294967296;
    const col = (k)=>PAL[k] || k;
    const beatS = (id)=>L.beats.find((b)=>b.id === id).s;
    const inWin = (e)=>{
        let d = st.s - beatS(e.at);
        if (d < -layout.length / 2) d += layout.length;
        if (d > layout.length / 2) d -= layout.length;
        return d >= e.window[0] && d <= e.window[1];
    };
    const camFwd = ()=>{
        const c = H.camera.position, t = H.target, fx = t.x - c.x, fz = t.z - c.z, l = Math.hypot(fx, fz) || 1;
        return [
            fx / l,
            fz / l
        ];
    };
    const glowOf = (o, v)=>{
        if (o.userData.setGlow) o.userData.setGlow(v);
        else for (const m of [].concat(o.material))if (m.emissive) m.emissiveIntensity = v;
    };
    const base = {
        paper: H.paper,
        thickness: 0.04,
        pxPerUnit: 48,
        effects: 0,
        seed: 880,
        edgeWidth: 0,
        keyline: true,
        ink: tone(col('ink'), 1.2),
        folds: [],
        back: 'mirror',
        contact: false
    };
    const stats = {
        moon: 0,
        moonUp: 0,
        santan: 0,
        magpie: 0,
        magpieUp: 0
    };
    const M = EG.moon, moonGlow = mix(col('cream'), col('gamboge'), M.glowTint), moon = new THREE.Group(), mPivot = new THREE.Group();
    moon.add(mPivot);
    moon.visible = false;
    H.scene.add(moon);
    const halos = [];
    {
        const cy = M.r + M.lift, pts = oval(M.r, M.r, 40).map(([x, y])=>[
                x,
                y + cy
            ]);
        const mc = mix(col(M.paper), col('gamboge'), M.tint), paint = (P)=>{
            P.fill(tone(mc, M.shade[0]));
            P.felt(0.22);
            const k = M.r / 2.2;
            for (const [off, rr, q] of M.discs)P.layer((g)=>{
                g.beginPath();
                g.arc(-M.r * off, cy + M.r * off, M.r * rr, 0, 6.3);
                g.fill();
            }, tone(mc, M.shade[q]), {
                lip: 0.1,
                shadow: 0.12,
                depth: 0.12
            });
            P.layer((g)=>{
                for (const [x, y, s] of [
                    [
                        -0.9,
                        0.6,
                        0.55
                    ],
                    [
                        0.7,
                        -0.4,
                        0.75
                    ],
                    [
                        0.2,
                        1.3,
                        0.35
                    ],
                    [
                        -0.3,
                        -1.2,
                        0.4
                    ],
                    [
                        1.3,
                        0.8,
                        0.3
                    ]
                ]){
                    g.beginPath();
                    g.arc(x * k, y * k + cy, s * k, 0, 6.3);
                    g.fill();
                }
            }, tone(mc, M.mare), {
                lip: 0.25,
                shadow: 0.2,
                depth: 0.2
            });
            P.layer((g)=>{
                g.fillRect(-0.08 * k, cy - 1.15 * k, 0.16 * k, 0.9 * k);
                for (const [x, y, s] of [
                    [
                        0,
                        0.15,
                        0.5
                    ],
                    [
                        -0.42,
                        -0.08,
                        0.36
                    ],
                    [
                        0.42,
                        -0.05,
                        0.38
                    ],
                    [
                        -0.22,
                        0.48,
                        0.34
                    ],
                    [
                        0.25,
                        0.5,
                        0.33
                    ]
                ]){
                    g.beginPath();
                    g.arc(x * k, cy + y * k, s * k, 0, 6.3);
                    g.fill();
                }
            }, tone(mc, M.osm), {
                lip: 0.3,
                shadow: 0.3,
                depth: 0.25
            });
            P.draw((g)=>{
                g.strokeStyle = tone(mc, 1.1);
                g.lineWidth = M.r * 0.05;
                g.beginPath();
                g.arc(0, cy, M.r * 0.95, 0.6, 2.6);
                g.stroke();
            });
            P.draw((g)=>{
                g.strokeStyle = tone(mc, M.edge[1]);
                g.lineWidth = M.r * M.edge[0];
                g.beginPath();
                g.arc(0, cy, M.r * (1 - M.edge[0] / 2), 0, 6.3);
                g.stroke();
            });
            P.glow((g)=>{
                for (const [off, rr, al] of [
                    [
                        0,
                        1 - M.edge[0] * 1.6,
                        0.45
                    ],
                    ...M.discs.map(([o, q], i)=>[
                            o,
                            q,
                            0.3 + 0.1 * i
                        ])
                ]){
                    g.globalAlpha = al;
                    g.beginPath();
                    g.arc(-M.r * off, cy + M.r * off, M.r * rr, 0, 6.3);
                    g.fill();
                }
            });
        };
        const disc = cut('eggMoon', pts, {
            ...base,
            paint,
            glowColor: moonGlow
        });
        mPivot.add(disc);
        disc.traverse((o)=>{
            if (o.isMesh) o.castShadow = false;
        });
        M.halo.r.forEach((k, i)=>{
            const cv = document.createElement('canvas'), N = 256, R = M.r * k;
            cv.width = cv.height = N;
            {
                const g = cv.getContext('2d'), y0 = N / 2 * (1 + Math.min(1, cy / R)), gr = g.createLinearGradient(0, y0 - N * M.halo.fade, 0, y0 - 2);
                gr.addColorStop(0, '#fff');
                gr.addColorStop(1, '#000');
                const rg = g.createRadialGradient(N / 2, N / 2, N / 2 / k * 0.8, N / 2, N / 2, N / 2);
                for(let q = 0; q <= 8; q++){
                    const t = q / 8, w = Math.round(255 * (1 - t) ** 2);
                    rg.addColorStop(t, `rgb(${w},${w},${w})`);
                }
                g.fillStyle = rg;
                g.fillRect(0, 0, N, N);
                g.globalCompositeOperation = 'multiply';
                g.fillStyle = gr;
                g.fillRect(0, 0, N, N);
            }
            const map = new THREE.CanvasTexture(cv);
            map.colorSpace = THREE.SRGBColorSpace;
            const h = new THREE.Mesh(new THREE.CircleGeometry(R, 48), new THREE.MeshBasicMaterial({
                map,
                color: moonGlow,
                transparent: true,
                opacity: 0,
                depthWrite: false,
                blending: THREE.AdditiveBlending,
                fog: false
            }));
            h.position.set(0, cy, -0.06 - 0.02 * i);
            h.userData.halo = M.halo.a[i];
            mPivot.add(h);
            halos.push(h);
        });
    }
    let mSeed = 7;
    const r2m = ()=>{
        mSeed = mSeed * 16807 % 2147483647;
        return mSeed / 2147483647;
    };
    const ripple = (hl, hh, bend)=>{
        const up = [], dn = [];
        for(let k = 0; k <= 10; k++){
            const t = k / 10, x = -hl + 2 * hl * t, w = Math.sin(Math.PI * t) ** 0.7 * hh, y = bend * hh * Math.sin(t * 5);
            up.push([
                x,
                y - w - 0.012
            ]);
            dn.unshift([
                x,
                y + w + 0.012
            ]);
        }
        return [
            ...up,
            ...dn
        ];
    };
    {
        const Q = M.cuts, cyc = M.r + M.lift;
        for(let i = 0; i < Q.n; i++){
            const u = i / (Q.n - 1), y = cyc + M.r * (Q.top - 1) * (1 - u) - M.r * 0.93 * u, half = Math.sqrt(Math.max(0.04, M.r * M.r - (y - cyc) * (y - cyc))) * lerp(Q.w[0], Q.w[1], u), hh = M.r * lerp(Q.h[0], Q.h[1], u), pts = ripple(half, hh, (r2m() - 0.5) * 0.8).map(([x, yy])=>[
                    x + (r2m() * 0 + (i % 2 ? 1 : -1) * 0.12 * M.r * (1 - u)),
                    yy + y
                ]);
            const w = cut('eggMoonCut' + i, pts, {
                ...base,
                paint: (P)=>{
                    P.fill(tone(col(Q.color), Q.shade));
                }
            });
            w.position.z = Q.z + 0.012 * i;
            w.traverse((o)=>{
                if (o.isMesh) o.castShadow = false;
            });
            mPivot.add(w);
        }
    }
    const bars = new THREE.Group();
    moon.add(bars);
    for(let i = 0; i < M.bars; i++){
        const u = i / (M.bars - 1), w = lerp(M.barW[0], M.barW[1], u), n = M.segs[i % 2], sw = (w - M.segGap * (n - 1)) / n, x0 = -w / 2 + (r() - 0.5) * M.jit[0] * (0.5 + i / M.bars), jz = (r() - 0.5) * M.jit[1];
        for(let j = 0; j < n; j++){
            const sl = sw * (0.45 + r() * 0.75), b = cut('eggMoonBar' + i + j, ripple(sl / 2, M.barH * (0.6 + r() * 0.5), r() - 0.5), {
                ...base,
                glowColor: moonGlow,
                paint: (P)=>{
                    P.fill(col(M.paper));
                    P.glow((g)=>{
                        g.globalAlpha = 0.9;
                        g.fillRect(-sl, -1, sl * 2, 2);
                    });
                }
            });
            const hg = new THREE.Group();
            b.rotation.x = -Math.PI / 2;
            b.position.z = M.barH;
            hg.add(b);
            hg.position.set(x0 + sw / 2 + j * (sw + M.segGap), 0.04, (i + 1 + i * i * M.barGrow) * M.barGap - M.barH + jz * (0.4 + u));
            hg.userData.i = i;
            bars.add(hg);
        }
    }
    let mState = 'off', mT = 0, mP = 0, mLap = -1, mLean = 0;
    function placeMoon() {
        const cam = camAt((beatS(M.at) + M.viewAt + layout.length) % layout.length);
        cam.updateMatrixWorld();
        const c = cam.position.clone(), v = c.clone();
        let best = null;
        for(let nx = M.screen[0][0]; nx <= M.screen[0][1] + 1e-6; nx += 0.1)for(let ny = M.screen[1][0]; ny <= M.screen[1][1] + 1e-6; ny += 0.1){
            v.set(nx, ny, 0.5).unproject(cam);
            const dy = v.y - c.y;
            if (dy > -1e-3) continue;
            const k = -c.y / dy, x = c.x + (v.x - c.x) * k, z = c.z + (v.z - c.z) * k;
            let ok = inWater(x, z);
            for(let q = 0; q < 12 && ok; q++){
                const a = q * Math.PI / 6;
                ok = inWater(x + Math.cos(a) * (M.r + M.shore), z + Math.sin(a) * (M.r + M.shore));
            }
            const stt = statics();
            if (ok) {
                const ux = c.x - x, uz = c.z - z, ul = Math.hypot(ux, uz) || 1;
                for (const [ox, oy] of [
                    [
                        0,
                        2 * M.r
                    ],
                    [
                        -M.r,
                        M.r
                    ],
                    [
                        M.r,
                        M.r
                    ],
                    [
                        0,
                        M.r
                    ]
                ]){
                    const px = x - uz / ul * ox, pz = z + ux / ul * ox, py = oy + M.lift;
                    for(let t = 0; ok; t += M.occStep / Math.hypot(c.x - px, c.z - pz)){
                        const yy = py + (c.y - py) * t;
                        if (yy > M.occH || t > 1) break;
                        const gx = px + (c.x - px) * t, gz = pz + (c.z - pz) * t;
                        ok = inWater(gx, gz) && !stt.some(([sx, sz, sr])=>Math.hypot(gx - sx, gz - sz) < sr + M.statPad);
                    }
                    if (!ok) break;
                }
            }
            const dd = Math.hypot(nx - M.aim[0], ny - M.aim[1]);
            if (ok && (!best || dd < best.dd)) best = {
                x,
                z,
                dd
            };
        }
        if (!best) return false;
        moon.position.set(best.x, 0, best.z);
        moon.rotation.y = Math.atan2(c.x - best.x, c.z - best.z);
        mLean = M.lean * Math.atan2(c.y - M.r, Math.hypot(c.x - best.x, c.z - best.z));
        moon.updateMatrixWorld(true);
        for (const b of bars.children){
            const wet = [
                -1,
                0,
                1
            ].every((u)=>{
                v.set(b.position.x + u * M.barW[1] / 4, 0, b.position.z);
                moon.localToWorld(v);
                return inWater(v.x, v.z) && padAt(v.x, v.z) > M.lap[0];
            });
            b.userData.dry = !wet;
            b.children.forEach((m)=>{
                m.visible = wet;
            });
        }
        return true;
    }
    let moonT = 0;
    function updateMoon(dt, night) {
        moonT += dt;
        const want = inWin(M) && night >= M.night;
        if (mState === 'off' && want && mLap !== st.lap && placeMoon()) {
            mState = 'rise';
            mT = 0;
            mLap = st.lap;
            moon.visible = true;
            stats.moon++;
        }
        if (mState === 'rise') {
            mT += dt;
            mP = smooth(mT / M.rise);
            if (!want) {
                mState = 'set';
                mT = 0;
            }
        } else if (mState === 'set') {
            mT += dt;
            mP = Math.min(mP, 1 - smooth(mT / M.set));
            if (mP <= 0.001) {
                mState = 'off';
                moon.visible = false;
            }
        }
        if (mState === 'off') {
            stats.moonUp = 0;
            return;
        }
        mPivot.rotation.x = -(1 - mP) * Math.PI / 2 - mP * mLean;
        const gl = M.glow * Math.min(1, night / Math.max(0.01, M.night)) * mP;
        mPivot.traverse((o)=>{
            if (o.isMesh && o.userData.halo == null) glowOf(o, gl);
        });
        for (const h of halos)h.material.opacity = h.userData.halo * mP * Math.min(1, night / Math.max(0.01, M.night));
        bars.children.forEach((hg, j)=>{
            const i = hg.userData.i, k = smooth((mP * M.bars - i * 0.6 - j % 3 * 0.15) / M.barFold);
            hg.rotation.x = -(1 - k) * Math.PI / 2;
            hg.visible = k > 0.001;
            {
                const q = j % 3;
                hg.userData.x0 ??= hg.position.x;
                hg.position.x = hg.userData.x0 + M.lap[0] * k * Math.sin(6.283 * (moonT / (M.lap[1] + q * 0.4) + q / 3 + i * 0.13));
            }
            glowOf(hg.children[0], gl * (1 - i / (M.bars + 2)));
        });
        stats.moonUp = +mP.toFixed(3);
    }
    const S = EG.santan, towers = [];
    const collect = (node)=>{
        const list = [];
        node.traverse((o)=>{
            const f = o.userData.setGlow;
            if (o.isMesh && f && !f.egg) {
                const w = (v)=>{
                    o.userData.glowBase = v;
                    f(v);
                };
                w.egg = true;
                o.userData.setGlow = w;
                list.push([
                    o,
                    f
                ]);
            }
        });
        return list;
    };
    function santanTower(node, x, z) {
        const list = collect(node);
        const gl = new THREE.Group();
        gl.visible = false;
        H.scene.add(gl);
        for(let i = 0; i < S.glints; i++){
            const sc = 1 - i * S.glintShrink, rx = S.glintSize[0] * sc, ry = S.glintSize[1] * sc;
            const m = cut('eggGlint' + i, oval(rx, ry, 18), {
                ...base,
                paint: (P)=>{
                    P.fill(col(S.paper));
                    P.felt(0.15);
                    P.layer((g)=>{
                        g.beginPath();
                        g.ellipse(0, 0, rx * 0.62, ry * 0.62, 0, 0, 6.3);
                        g.fill();
                    }, col(S.color), {
                        lip: 0.2,
                        shadow: 0.2
                    });
                    P.draw((g)=>{
                        g.strokeStyle = tone(col('waterDeep') || col('ink'), 1.1);
                        g.lineWidth = ry * 0.08;
                        for (const k of [
                            0.82,
                            0.95
                        ]){
                            g.beginPath();
                            g.ellipse(0, 0, rx * k, ry * k, 0, 0.3, 2.8);
                            g.stroke();
                        }
                    });
                    P.glow((g)=>{
                        g.globalAlpha = 0.9;
                        g.beginPath();
                        g.ellipse(0, 0, rx * 0.7, ry * 0.7, 0, 0, 6.3);
                        g.fill();
                    });
                }
            });
            const pv = new THREE.Group(), hg = new THREE.Group();
            m.rotation.x = -Math.PI / 2;
            m.position.z = ry;
            hg.add(m);
            pv.add(hg);
            gl.add(pv);
        }
        towers.push({
            list,
            gl,
            x,
            z,
            node,
            i: towers.length,
            k: 0
        });
    }
    let sT = 0;
    function updateSantan(dt) {
        const on = inWin(S);
        sT = on ? sT + dt : Math.max(0, sT - dt * 2);
        const c = H.camera.position, [fl, fr] = S.flicker;
        let any = 0;
        for (const T of towers){
            T.k = smooth((sT - T.i * S.stagger) / S.ramp);
            any = Math.max(any, T.k);
            if (!T.list.length) T.list = collect(T.node);
            const fl0 = 1 + fl * (Math.sin(sT * fr + T.i * 2.1) * 0.6 + Math.sin(sT * fr * 1.73 + T.i) * 0.4);
            for (const [o, f] of T.list){
                const b = o.userData.glowBase ?? 0;
                f(b + T.k * (S.dayGlow + Math.max(0, b - S.boostFrom) * (S.boost - 1)) * fl0);
            }
            T.gl.visible = T.k > 0.01;
            if (!T.gl.visible) continue;
            const b0 = T.list.length ? T.list[0][0].userData.glowBase ?? 0 : 0, dk = Math.max(0, Math.min(1, (b0 - S.boostFrom) / S.glintDark)), gk = S.glintDay + (1 - S.glintDay) * dk;
            const a0 = Math.atan2(c.x - T.x, c.z - T.z);
            T.gl.children.forEach((pv, j)=>{
                const d = S.glintR + j * S.glintStep, u = smooth((sT - T.i * S.stagger - S.ramp * 0.5 - j * S.glintFold * 0.4) / S.glintFold);
                const gx = T.x + Math.sin(a0) * d, gz = T.z + Math.cos(a0) * d;
                pv.position.set(gx, S.glintY, gz);
                pv.rotation.set(0, a0, 0);
                pv.children[0].rotation.x = -(1 - u) * Math.PI / 2;
                pv.visible = u > 0.001 && dk > S.glintFrom && inWater(gx, gz) && inWater(gx + Math.sin(a0) * S.glintSize[1], gz + Math.cos(a0) * S.glintSize[1]);
                glowOf(pv.children[0].children[0], 1.2 * fl0 * u * gk);
            });
        }
        stats.santan = +any.toFixed(3);
    }
    const O = EG.magpie, bird = new THREE.Group(), wings = [], tailG = new THREE.Group();
    bird.visible = false;
    bird.userData.flier = 'magpie';
    H.scene.add(bird);
    {
        const s = O.size, T = O.tail, B = tone(col(O.body), O.lift), K = col(O.dark), W = col(O.belly), Rd = col(O.bill);
        const body = [
            [
                0.82,
                0.16
            ],
            [
                0.62,
                0.23
            ],
            [
                0.52,
                0.31
            ],
            [
                0.38,
                0.34
            ],
            [
                0.24,
                0.3
            ],
            [
                0.05,
                0.23
            ],
            [
                -0.25,
                0.17
            ],
            [
                -0.5,
                0.11
            ],
            [
                -0.52,
                0.03
            ],
            [
                -0.22,
                -0.06
            ],
            [
                0.08,
                -0.12
            ],
            [
                0.3,
                -0.08
            ],
            [
                0.5,
                0.06
            ],
            [
                0.62,
                0.12
            ]
        ].map(([x, y])=>[
                x * s,
                y * s
            ]);
        const paint = (P)=>{
            P.gradient(tone(B, 0.88), tone(B, 1.08), Math.PI / 2);
            P.felt(0.15);
            P.layer((g)=>{
                g.beginPath();
                for (const [k, [x, y]] of [
                    [
                        0.62,
                        0.23
                    ],
                    [
                        0.52,
                        0.31
                    ],
                    [
                        0.38,
                        0.34
                    ],
                    [
                        0.24,
                        0.3
                    ],
                    [
                        0.12,
                        0.22
                    ],
                    [
                        0.12,
                        0.04
                    ],
                    [
                        0.3,
                        -0.08
                    ],
                    [
                        0.5,
                        0.06
                    ],
                    [
                        0.62,
                        0.12
                    ]
                ].entries())g[k ? 'lineTo' : 'moveTo'](x * s, y * s);
                g.closePath();
                g.fill();
            }, K, {
                lip: 0.2,
                shadow: 0.25
            });
            P.layer((g)=>{
                g.beginPath();
                for (const [k, [x, y]] of [
                    [
                        0.47,
                        0.325
                    ],
                    [
                        0.36,
                        0.345
                    ],
                    [
                        0.24,
                        0.3
                    ],
                    [
                        0.16,
                        0.25
                    ],
                    [
                        0.27,
                        0.26
                    ],
                    [
                        0.39,
                        0.29
                    ]
                ].entries())g[k ? 'lineTo' : 'moveTo'](x * s, y * s);
                g.closePath();
                g.fill();
            }, mix(W, B, 0.18), {
                lip: 0.15,
                shadow: 0.2
            });
            P.layer((g)=>{
                g.beginPath();
                g.ellipse(-0.14 * s, -0.04 * s, 0.3 * s, 0.07 * s, -0.06, 0, 6.3);
                g.fill();
            }, W, {
                lip: 0.15,
                shadow: 0.15
            });
            P.layer((g)=>{
                g.beginPath();
                g.moveTo(0.61 * s, 0.215 * s);
                g.lineTo(0.84 * s, 0.16 * s);
                g.lineTo(0.61 * s, 0.125 * s);
                g.closePath();
                g.fill();
            }, Rd, {
                lip: 0.15
            });
            P.layer((g)=>{
                g.beginPath();
                g.arc(0.5 * s, 0.245 * s, 0.022 * s, 0, 6.3);
                g.fill();
            }, col('cream'), {
                lip: 0,
                shadow: 0
            });
        };
        bird.add(cut('eggMagpie', body, {
            ...base,
            back: 'mirror',
            paint
        }));
        const L0 = T * s, sag = (x)=>O.tailSag * s * x * x, feather = (len, w0, w1)=>{
            const up = [], dn = [];
            for(let i = 0; i <= 12; i++){
                const t = i / 12, x = 0.05 - t * (len + 0.05), w = (w0 + (w1 - w0) * t) * s * (t > 0.9 ? 1 - ((t - 0.9) / 0.1) ** 2 * 0.75 : 1);
                up.push([
                    x * L0,
                    w - sag(x)
                ]);
                dn.push([
                    x * L0,
                    -w - sag(x)
                ]);
            }
            return [
                ...up,
                ...dn.reverse()
            ];
        };
        const tp = feather(1, O.tailW[0], O.tailW[1]);
        const paintTail = (P)=>{
            P.gradient(tone(B, 0.82), tone(B, 1.02), 0);
            P.felt(0.15);
            const band = (u0, u1, c)=>P.layer((g)=>{
                    g.fillRect(-u1 * L0, -1.2 * s, (u1 - u0) * L0, 1.6 * s);
                }, c, {
                    lip: 0.12,
                    shadow: 0.15
                });
            band(0.84, 0.92, K);
            band(0.92, 1.05, W);
            P.draw((g)=>{
                g.strokeStyle = tone(B, 0.7);
                g.lineWidth = 0.02 * s;
                g.beginPath();
                g.moveTo(0.02 * L0, 0);
                for(let i = 1; i <= 8; i++){
                    const x = -0.9 * i / 8;
                    g.lineTo(x * L0, -sag(x));
                }
                g.stroke();
            });
        };
        const side = (len, rot, z, k)=>{
            const pts = feather(len, O.tailW[0], O.tailW[1] * 0.9), c = cut(`eggMagpieTail${k}`, pts, {
                ...base,
                back: 'mirror',
                paint: (P)=>{
                    P.gradient(tone(B, 0.7), tone(B, 0.92), 0);
                    P.felt(0.15);
                    for (const [u0, u1, q] of [
                        [
                            len - 0.2,
                            len - 0.1,
                            K
                        ],
                        [
                            len - 0.1,
                            len + 0.05,
                            W
                        ]
                    ])P.layer((g)=>{
                        g.fillRect(-u1 * L0, -1.2 * s, (u1 - u0) * L0, 1.6 * s);
                    }, q, {
                        lip: 0.12,
                        shadow: 0.15
                    });
                }
            });
            c.rotation.z = rot;
            c.position.z = z;
            tailG.add(c);
        };
        side(0.72, 0.16, -0.04, 'A');
        side(0.55, 0.3, 0.04, 'B');
        tailG.position.set(-0.47 * s, 0.07 * s, 0);
        tailG.add(cut('eggMagpieTail', tp, {
            ...base,
            back: 'mirror',
            paint: paintTail
        }));
        bird.add(tailG);
        const wl = s * O.wingSpan, ch = s * O.wingChord, wp = [
            [
                0.45,
                0
            ],
            [
                0.5,
                0.3
            ],
            [
                0.4,
                0.62
            ],
            [
                0.18,
                0.9
            ],
            [
                -0.05,
                1.0
            ],
            [
                -0.12,
                0.9
            ],
            [
                -0.28,
                0.86
            ],
            [
                -0.24,
                0.76
            ],
            [
                -0.42,
                0.68
            ],
            [
                -0.36,
                0.58
            ],
            [
                -0.55,
                0.45
            ],
            [
                -0.5,
                0.2
            ],
            [
                -0.45,
                0
            ]
        ].map(([x, y])=>[
                x * ch,
                y * wl
            ]);
        const paintWing = (P)=>{
            P.gradient(tone(B, 0.86), tone(B, 1.04), 0);
            P.felt(0.15);
            P.layer((g)=>{
                g.beginPath();
                g.moveTo(0.36 * ch, 0.5 * wl);
                g.lineTo(0.18 * ch, 0.9 * wl);
                g.lineTo(-0.05 * ch, 1.0 * wl);
                g.lineTo(-0.55 * ch, 0.45 * wl);
                g.lineTo(-0.5 * ch, 0.2 * wl);
                g.lineTo(-0.3 * ch, 0.3 * wl);
                g.closePath();
                g.fill();
            }, tone(B, 0.68), {
                lip: 0.2,
                shadow: 0.25
            });
            P.layer((g)=>{
                for (const [x, y] of [
                    [
                        -0.5,
                        0.32
                    ],
                    [
                        -0.46,
                        0.5
                    ],
                    [
                        -0.36,
                        0.64
                    ],
                    [
                        -0.24,
                        0.78
                    ]
                ]){
                    g.beginPath();
                    g.moveTo(x * ch, y * wl);
                    g.lineTo((x - 0.07) * ch, (y + 0.05) * wl);
                    g.lineTo((x + 0.02) * ch, (y + 0.09) * wl);
                    g.closePath();
                    g.fill();
                }
            }, W, {
                lip: 0.1,
                shadow: 0.1
            });
            P.draw((g)=>{
                g.strokeStyle = tone(B, 0.55);
                g.lineWidth = 0.02;
                for (const t of [
                    0.55,
                    0.7,
                    0.85
                ]){
                    g.beginPath();
                    g.moveTo(0.3 * ch * (1 - t), wl * t);
                    g.lineTo(-0.45 * ch, wl * (t - 0.1));
                    g.stroke();
                }
            });
        };
        for (const sd of [
            1,
            -1
        ]){
            const hg = new THREE.Group();
            hg.position.set(0.1 * s, 0.24 * s, 0);
            const w = cut('eggMagpieWing', wp, {
                ...base,
                back: 'mirror',
                paint: paintWing
            });
            w.rotation.x = sd * Math.PI / 2;
            hg.add(w);
            bird.add(hg);
            wings.push([
                hg,
                sd
            ]);
        }
        bird.traverse((o)=>{
            if (o.isMesh) {
                o.castShadow = true;
                o.receiveShadow = false;
            }
        });
    }
    let fl = null, oWait = O.first;
    function launchBird() {
        const T = H.target, [fx, fz] = camFwd(), rx = -fz, rz = fx, sd = r() < 0.5 ? 1 : -1;
        let best = null;
        for(let k = 0; k < O.tries; k++){
            const a = pick(r, O.ahead), yy = pick(r, O.height);
            _v.set(T.x + fx * a, yy, T.z + fz * a).project(H.camera);
            const sc = Math.abs(_v.y - O.aimY);
            if (!best || sc < best.sc) best = {
                sc,
                a,
                yy
            };
        }
        const a = best.a, b = best.a + (r() - 0.5);
        fl = {
            A: [
                T.x - rx * O.reach * sd + fx * a,
                T.z - rz * O.reach * sd + fz * a
            ],
            B: [
                T.x + rx * O.reach * sd + fx * b,
                T.z + rz * O.reach * sd + fz * b
            ],
            y: best.yy,
            t: 0,
            T0: [
                T.x,
                T.z
            ],
            dur: pick(r, O.cross),
            sang: 0
        };
        stats.magpie++;
        bird.visible = true;
        ambient?.magpie?.();
    }
    function updateBird(dt, night) {
        const on = inWin(O) && night <= O.nightMax;
        if (!fl) {
            stats.magpieUp = 0;
            bird.visible = false;
            if (!on) {
                oWait = Math.min(oWait, O.first);
                return;
            }
            oWait -= dt;
            if (oWait <= 0) {
                oWait = pick(r, O.every);
                launchBird();
            }
            if (!fl) return;
        }
        fl.t += dt;
        const u = fl.t / fl.dur;
        if (u >= 1) {
            fl = null;
            bird.visible = false;
            return;
        }
        const x = lerp(fl.A[0], fl.B[0], u) + H.target.x - fl.T0[0], z = lerp(fl.A[1], fl.B[1], u) + H.target.z - fl.T0[1], dx = fl.B[0] - fl.A[0], dz = fl.B[1] - fl.A[1], ph = fl.t * 3.2;
        bird.position.set(x, fl.y + Math.sin(ph) * O.bob, z);
        const yaw = Math.atan2(-dz, dx), cp = H.camera.position, side = Math.sign(Math.sin(yaw) * (cp.x - x) + Math.cos(yaw) * (cp.z - z)) || 1;
        bird.rotation.order = 'YXZ';
        bird.rotation.set(-side * O.bank, yaw, Math.cos(ph) * 0.12);
        tailG.rotation.z = -Math.cos(ph - 0.9) * O.tailLag;
        const cyc = O.beats / O.flap + O.glideFor, tt = fl.t % cyc, on1 = tt < O.beats / O.flap, w01 = on1 ? Math.min(1, tt * O.flap * 2, (O.beats / O.flap - tt) * O.flap * 2) : 0;
        for (const [hg, sd] of wings){
            const a = tt * O.flap * Math.PI * 2 - (sd === side ? 0 : O.lag);
            hg.rotation.x = -sd * (O.glide + w01 * (O.amp * Math.sin(a + 0.35 * Math.sin(a))));
        }
        if (!fl.sang && u > 0.45) {
            fl.sang = 1;
            if (r() < 0.6) ambient?.magpie?.(0.8);
        }
        stats.magpieUp = 1;
    }
    function update(dt, night = 0) {
        stats.night = +night.toFixed(2);
        stats.win = inWin(M);
        updateMoon(dt, night);
        updateSantan(dt);
        updateBird(dt, night);
    }
    function reset() {
        mState = 'off';
        mP = 0;
        mLap = -1;
        moon.visible = false;
        sT = 0;
        fl = null;
        oWait = O.first;
        bird.visible = false;
        for (const T of towers)T.gl.visible = false;
    }
    return {
        update,
        reset,
        santanTower,
        stats,
        moon,
        bird,
        towers,
        launchBird
    };
}
