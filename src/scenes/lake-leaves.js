import * as THREE from 'three';
import { clipHalf } from 'papercraft/lib/paperkit-3d.js';
import { SHAPES } from '../core/leaf-shapes.js';
const rngOf = (seed)=>{
    let a = seed >>> 0;
    return ()=>{
        a = a + 0x6d2b79f5 >>> 0;
        let t = Math.imul(a ^ a >>> 15, 1 | a);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
};
const lerp = (a, b, t)=>a + (b - a) * t;
const pick = (r, v)=>Array.isArray(v) ? lerp(v[0], v[1], r()) : v;
function veinTexture(kind) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 128, 0, 0);
    gr.addColorStop(0, '#d8d4cc');
    gr.addColorStop(1, '#fbf8f2');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    g.strokeStyle = 'rgba(70,45,25,0.55)';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(64, 128);
    g.lineTo(64, 6);
    g.stroke();
    g.lineWidth = 1.6;
    g.strokeStyle = 'rgba(70,45,25,0.35)';
    if (kind === 'ginkgo') for(let i = -4; i <= 4; i++){
        g.beginPath();
        g.moveTo(64, 128);
        g.lineTo(64 + i * 15, 10);
        g.stroke();
    }
    else if (kind === 'willow' || kind === 'oval') for(let i = 1; i < 7; i++){
        const y = 120 - i * 16;
        g.beginPath();
        g.moveTo(64, y);
        g.lineTo(50, y - 10);
        g.moveTo(64, y);
        g.lineTo(78, y - 10);
        g.stroke();
    }
    else for (const a of [
        -60,
        -30,
        30,
        60
    ]){
        g.beginPath();
        g.moveTo(64, 80);
        g.lineTo(64 + Math.sin(a * Math.PI / 180) * 60, 80 - Math.cos(a * Math.PI / 180) * 60);
        g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.offset.set(0.5, 0.5);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
}
export function createLeaves(H, { LF, PAL, C, trees, inWater, onWater = ()=>{}, signs = ()=>[], seed = 77 }) {
    const P = LF.leaves, Hh = C.heroHeight, r = rngOf(seed), fold = P.fold * Math.PI / 180, tilt = P.tilt * Math.PI / 180, face = P.face * Math.PI / 180;
    const faces = [];
    const sp = Object.entries(P.species).map(([name, S])=>{
        const pts = SHAPES[S.shape](), map = veinTexture(S.shape), edge = new THREE.MeshLambertMaterial({
            color: PAL.ink
        });
        const face = new THREE.MeshLambertMaterial({
            map,
            side: THREE.DoubleSide,
            vertexColors: true,
            emissive: 0xffffff,
            emissiveIntensity: P.glow[0]
        });
        faces.push(face);
        face.onBeforeCompile = (sh)=>{
            sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= diffuseColor.rgb;');
        };
        face.customProgramCacheKey = ()=>'lake-leaf';
        const half = (side)=>{
            const g = new THREE.ExtrudeGeometry(new THREE.Shape(clipHalf(pts, side).map(([x, y])=>new THREE.Vector2(x, y))), {
                depth: P.thick,
                bevelEnabled: false
            });
            g.translate(0, 0, -P.thick / 2);
            const nz = g.attributes.normal, cl = new Float32Array(nz.count * 3);
            for(let i = 0; i < nz.count; i++)cl.fill(nz.getZ(i) < -0.5 ? P.flutter.back : 1, i * 3, i * 3 + 3);
            g.setAttribute('color', new THREE.BufferAttribute(cl, 3));
            return g;
        };
        const meshes = [
            1,
            -1
        ].map((side)=>{
            const m = new THREE.InstancedMesh(half(side), [
                face,
                edge
            ], P.perSpecies);
            m.castShadow = true;
            m.frustumCulled = false;
            m.count = 0;
            H.scene.add(m);
            return m;
        });
        return {
            name,
            S,
            re: new RegExp(S.match),
            meshes,
            cols: S.colors.map((c)=>{
                if (!PAL[c]) throw new Error(`落叶颜色 ${c} 不在配色表里`);
                return PAL[c];
            })
        };
    });
    const N = P.perSpecies, L = [];
    const cycle = P.idle[1] + P.land[1] + P.fade + 3;
    for (const s of sp)for(let i = 0; i < N; i++)L.push({
        s,
        i,
        state: 'idle',
        t: cycle * r(),
        x: 0,
        y: 0,
        z: 0
    });
    const _m = new THREE.Matrix4(), _t = new THREE.Matrix4(), _q = new THREE.Quaternion(), _qf = new THREE.Quaternion(), _ax = new THREE.Vector3(), _dir = new THREE.Vector3(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _h = [
        new THREE.Matrix4(),
        new THREE.Matrix4()
    ], _c = new THREE.Color();
    _h[0].makeRotationY(-fold);
    _h[1].makeRotationY(fold);
    const e0 = new THREE.Vector3(), _yy = new THREE.Vector3(0, 1, 0);
    let pool = [], poolT = 0, night = 0;
    const W = LF.wind, wl = Math.hypot(W[0], W[1]) || 1, wx = W[0] / wl, wz = W[1] / wl;
    const stats = {
        air: 0,
        landed: 0,
        sharp: 0
    }, _v = new THREE.Vector3();
    let gustT = 0;
    function spawn(f) {
        const cand = pool.filter((t)=>f.s.re.test(t[2]));
        if (!cand.length) return false;
        const T = H.target;
        cand.sort((a, b)=>Math.hypot(a[0] - T.x, a[1] - T.z) - Math.hypot(b[0] - T.x, b[1] - T.z));
        const [tx, tz, , cy] = r() < P.focusShare ? cand[Math.floor(r() * Math.min(P.focusTrees, cand.length))] : cand[Math.floor(r() * cand.length)], a = r() * 6.28, rr = r() * P.crown;
        Object.assign(f, {
            state: 'fall',
            x: tx + Math.cos(a) * rr,
            z: tz + Math.sin(a) * rr,
            y: cy * lerp(0.75, 1, r()),
            vy: pick(r, P.fall) * Hh,
            fl: undefined,
            side: 0,
            ph: r() * 6.28,
            yaw: r() * 6.28,
            spin: (r() - 0.5) * 1.6,
            wob: r() * 6.28,
            size: pick(r, P.size) * Hh,
            t: 0,
            wet: false
        });
        f.col = f.s.cols[Math.floor(r() * f.s.cols.length)];
        return true;
    }
    const foldUp = (f)=>Math.abs(f.side || 0) % 2 ? Math.sin(fold) * 0.5 * f.size : 0;
    function rest(f, up, gy, foot) {
        const q = f.size * 0.5, a = gy(f.x + q, f.z) - gy(f.x - q, f.z), b = gy(f.x, f.z + q) - gy(f.x, f.z - q), c = gy(f.x, f.z);
        f.tl = null;
        if (Math.hypot(a, b) > 0.02 && Math.abs(a) < 2 * q && Math.abs(b) < 2 * q && Math.abs(gy(f.x + q, f.z) + gy(f.x - q, f.z) - 2 * c) < 0.08 && Math.abs(gy(f.x, f.z + q) + gy(f.x, f.z - q) - 2 * c) < 0.08) {
            f.tl = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-a / (2 * q), 1, -b / (2 * q)).normalize());
            f.y = c + up;
        } else f.y = foot(f.x, f.z, q) + up;
    }
    function update(dt) {
        if ((poolT -= dt) <= 0) {
            poolT = P.poolEvery;
            pool = trees();
        }
        const cam = H.camera.position, hq = H.hero.group.position, camD = Math.hypot(hq.x - cam.x, hq.y - cam.y, hq.z - cam.z), gy = (x, z)=>{
            const s = H.walk._top(x, z);
            return s ? s.y : 0;
        }, foot = (x, z, q)=>Math.max(gy(x, z), gy(x + q, z), gy(x - q, z), gy(x, z + q), gy(x, z - q));
        const keep = signs();
        const counts = new Map(sp.map((s)=>[
                s,
                0
            ]));
        stats.air = 0;
        stats.landed = 0;
        const live = Math.round(N * lerp(P.day, P.night, night)), G = P.gust, want = Math.round(lerp(G.min, G.minNight, night));
        if ((gustT -= dt) <= 0 && stats.sharp < want) {
            const f = L.find((q)=>q.state === 'idle' && pool.some((t)=>q.s.re.test(t[2])));
            if (f && spawn(f)) {
                const e = H.camera.matrixWorld.elements, a = (r() * 2 - 1) * G.side * Hh, b = (r() * 2 - 1) * G.deep * Hh, n = Math.hypot(e[0], e[2]) || 1, T = H.target;
                f.x = T.x + (e[0] * a - e[2] * b) / n;
                f.z = T.z + (e[2] * a + e[0] * b) / n;
                f.y = gy(f.x, f.z) + pick(r, G.from) * Hh;
                gustT = pick(r, G.every);
            }
        }
        stats.sharp = 0;
        for (const f of L){
            if (f.state === 'idle') {
                if (f.i < live && (f.t -= dt) <= 0) {
                    if (!spawn(f)) f.t = 1 + r();
                }
                continue;
            }
            f.t += dt;
            let k = 1;
            if (f.state === 'fall') {
                const FT = P.flutter, w0 = f.fl ?? (f.fl = f.ph), w1 = f.fl += dt * 6.283 * FT.hz, mid = Math.abs(Math.cos(w1));
                f.y -= f.vy * lerp(0.55, FT.fast, mid) * dt;
                f.ph += dt * 1.3;
                f.yaw += f.spin * dt;
                f.wob += dt * 1.7;
                {
                    const A = P.clearHead;
                    let hit = false;
                    for(let q = -1; q < keep.length && !hit; q++){
                        const K = keep[q], R = q < 0 ? A.r * Hh : K[2] + A.sign * Hh, hy = (q < 0 ? hq.y + A.y * Hh : A.signY * Hh) - cam.y, hx = (q < 0 ? hq.x : K[0]) - cam.x, hz = (q < 0 ? hq.z : K[1]) - cam.z, hl = Math.hypot(hx, hy, hz) || 1, lx = f.x - cam.x, ly = f.y - cam.y, lz = f.z - cam.z, tt = (lx * hx + ly * hy + lz * hz) / hl, rx = lx - hx / hl * tt, ry = ly - hy / hl * tt, rz = lz - hz / hl * tt, d = Math.hypot(rx, ry, rz);
                        if (d < R && tt > 0) {
                            hit = true;
                            const e = H.camera.matrixWorld.elements, sd = f.sd ??= Math.sign(rx * e[0] + rz * e[2]) || 1, v = A.speed * Hh * (1 - d / R) * dt * sd;
                            f.x += e[0] * v;
                            f.z += e[2] * v;
                        }
                    }
                    if (!hit) f.sd = undefined;
                }
                const sw = (Math.sin(w1) - Math.sin(w0)) * FT.swing * Hh, e = H.camera.matrixWorld.elements, en = Math.hypot(e[0], e[2]) || 1;
                f.x += wx * P.drift * Hh * dt + e[0] / en * sw;
                f.z += wz * P.drift * Hh * dt + e[2] / en * sw;
                {
                    const g0 = gy(f.x, f.z), ED = P.offEdge;
                    if (f.y - g0 < ED.from * Hh) {
                        const w0 = inWater(f.x, f.z) && g0 < 0.05;
                        let ex = 0, ez = 0;
                        for(let q = 0; q < 8; q++){
                            const a = q * Math.PI / 4, cx = Math.cos(a), cz = Math.sin(a), px = f.x + cx * ED.r, pz = f.z + cz * ED.r, gq = gy(px, pz);
                            if (Math.abs(gq - g0) > ED.step || (inWater(px, pz) && gq < 0.05) !== w0) {
                                ex -= cx;
                                ez -= cz;
                            }
                        }
                        const el = Math.hypot(ex, ez);
                        if (el > 0.3) {
                            f.x += ex / el * ED.speed * dt;
                            f.z += ez / el * ED.speed * dt;
                        }
                    }
                }
                const g = gy(f.x, f.z), wet0 = inWater(f.x, f.z) && g < 0.05, up = (wet0 ? 0.02 : P.landUp) + foldUp(f);
                if (f.y <= g + up || g > 0.05 && f.y <= foot(f.x, f.z, f.size * 0.5) + up) {
                    rest(f, up, gy, foot);
                    f.state = 'land';
                    f.t = 0;
                    f.wet = wet0;
                    f.sl = r() < P.settle.share ? pick(r, P.settle.slide) * f.size * (r() < 0.5 ? -1 : 1) : 0;
                    if (f.wet) {
                        f.y += P.wetUp;
                        onWater(f.x, f.z);
                    }
                    f.landFor = pick(r, P.land);
                }
                stats.air++;
                _v.set(f.x, f.y, f.z).project(H.camera);
                if (Math.abs(_v.x) < G.band[0] && _v.y > G.band[1] && _v.y < G.band[2]) stats.sharp++;
            } else if (f.state === 'land') {
                if (f.t < P.settle.dur && !f.wet && f.sl) {
                    const e = H.camera.matrixWorld.elements, en = Math.hypot(e[0], e[2]) || 1, u0 = Math.max(0, f.t - dt) / P.settle.dur, u1 = f.t / P.settle.dur, v = f.sl * ((1 - u0) ** 2 - (1 - u1) ** 2), nx = f.x + e[0] / en * v, nz = f.z + e[2] / en * v;
                    if (!f.tl && !inWater(nx, nz) && Math.abs(foot(nx, nz, f.size * 0.5) - gy(f.x, f.z)) < 0.05) {
                        f.x = nx;
                        f.z = nz;
                    }
                }
                if (f.wet) {
                    const wd = P.waterDrift * Math.max(0, Math.min(1, (f.t - P.waterHold) / P.waterHold));
                    f.yaw += f.spin * 0.25 * dt;
                    const nx = f.x + wx * wd * dt, nz = f.z + wz * wd * dt, sx = Math.sign(wx) * f.size * 0.5, sz = Math.sign(wz) * f.size * 0.5;
                    if (inWater(nx + sx, nz + sz) && gy(nx + sx, nz + sz) < 0.05) {
                        f.x = nx;
                        f.z = nz;
                    }
                }
                if (f.t > f.landFor) {
                    _v.set(f.x, f.y, f.z).project(H.camera);
                    const seen = _v.z < 1 && Math.abs(_v.x) < 1.05 && Math.abs(_v.y) < 1.05;
                    if (!seen || f.t > P.keepMax) {
                        f.state = 'fade';
                        f.t = 0;
                    } else if (!f.wet && f.t > f.landFor * 1.6) {
                        f.state = 'blow';
                        f.t = 0;
                        f.hop = r() * 6.28;
                        const e = H.camera.matrixWorld.elements, n = Math.hypot(e[0], e[2]) || 1;
                        f.bd = [
                            e[0] / n * (wx * e[0] + wz * e[2] < 0 ? -1 : 1),
                            e[2] / n * (wx * e[0] + wz * e[2] < 0 ? -1 : 1)
                        ];
                    }
                }
                stats.landed++;
            } else if (f.state === 'blow') {
                const v = P.blow.speed * Math.min(1, f.t / P.blow.ease);
                f.x += f.bd[0] * v * dt;
                f.z += f.bd[1] * v * dt;
                f.hop += dt * P.blow.hz * 6.283;
                f.yaw += dt * P.blow.spin;
                f.tl = null;
                f.y = foot(f.x, f.z, f.size * 0.5) + P.landUp + foldUp(f) + Math.abs(Math.sin(f.hop)) * P.blow.hop * Math.min(1, f.t / P.blow.ease);
                if (inWater(f.x, f.z)) {
                    f.tl = null;
                    f.state = 'land';
                    f.wet = true;
                    f.t = 0;
                    f.y = P.wetUp + 0.03 + foldUp(f);
                    onWater(f.x, f.z);
                    f.landFor = pick(r, P.land);
                } else {
                    _v.set(f.x, f.y, f.z).project(H.camera);
                    if (Math.abs(_v.x) > 1.08 || Math.abs(_v.y) > 1.1 || f.t > 12) {
                        f.state = 'idle';
                        f.t = pick(r, P.idle);
                        continue;
                    }
                }
            } else if (f.state === 'fade') {
                k = Math.max(0, 1 - f.t / P.fade);
                if (k <= 0) {
                    f.state = 'idle';
                    f.t = pick(r, P.idle);
                    continue;
                }
            }
            const dc = Math.hypot(f.x - cam.x, f.y - cam.y, f.z - cam.z);
            k *= Math.min(1, Math.max(0, (dc - P.nearCam * Hh) / Hh));
            if (k > 0 && f.state === 'fall' && dc < camD) {
                _v.set(f.x, f.y, f.z);
                k *= Math.min(1, Math.max(0, (P.nearBlur[1] - H.post.cocPx(_v) * 1080 / H.post.H) / (P.nearBlur[1] - P.nearBlur[0])));
            }
            const air = f.state === 'fall', sk = f.state === 'land' && f.t < P.settle.dur ? (1 - f.t / P.settle.dur) ** P.settle.decay * P.settle.tilt * 0.01745 * Math.cos(f.t / P.settle.dur * 6.283 * P.settle.beats) : 0, pitch = air ? Math.sin(f.wob) * tilt : sk, roll = air ? Math.sin(f.wob * 0.77 + 1.3) * tilt * 0.8 : sk * 0.7;
            _e.set(-Math.PI / 2 + pitch, f.yaw, roll, 'YXZ');
            _q.setFromEuler(_e);
            _p.set(f.x, f.y + (sk ? Math.abs(Math.sin(sk)) * f.size * 0.5 : 0), f.z);
            if (air) {
                _dir.copy(cam).sub(_p).normalize();
                const lean = Math.max(0, Math.acos(_dir.y) - face) * Math.min(1, (f.y - gy(f.x, f.z)) / (P.flatten * Hh));
                if (lean > 0) {
                    _ax.set(_dir.z, 0, -_dir.x).normalize();
                    _q.premultiply(_qf.setFromAxisAngle(_ax, lean));
                }
                const FT = P.flutter, near = Math.min(1, (f.y - gy(f.x, f.z)) / (P.flatten * Hh)), hs = (f.fl - Math.PI / 2) / Math.PI, n0 = Math.floor(hs + 0.5), d = Math.max(-1, Math.min(1, (hs - n0) / (FT.flip / 2))), fl = (n0 - 0.5 + 0.5 * d * (1.5 - 0.5 * d * d)) * Math.PI;
                e0.setFromMatrixColumn(H.camera.matrixWorld, 2);
                _q.premultiply(_qf.setFromAxisAngle(e0, -Math.cos(f.fl) * FT.roll * 0.01745 * near));
                _q.multiply(_qf.setFromAxisAngle(_yy, lerp(Math.round(fl / Math.PI) * Math.PI, fl, near)));
                f.side = Math.round(fl / Math.PI);
            } else {
                if (f.side) _q.multiply(_qf.setFromAxisAngle(_yy, f.side * Math.PI));
                if (f.tl && f.state !== 'blow') _q.premultiply(f.tl);
            }
            _s.setScalar(Math.max(1e-4, f.size * k));
            _m.compose(_p, _q, _s);
            const n = counts.get(f.s);
            counts.set(f.s, n + 1);
            _c.set(f.col);
            f.s.meshes.forEach((m, j)=>{
                m.setMatrixAt(n, _t.multiplyMatrices(_m, _h[j]));
                m.setColorAt(n, _c);
            });
        }
        for (const s of sp)for (const m of s.meshes){
            m.count = counts.get(s);
            m.instanceMatrix.needsUpdate = true;
            if (m.instanceColor) m.instanceColor.needsUpdate = true;
        }
    }
    function reset() {
        for (const f of L){
            f.state = 'idle';
            f.t = cycle * r();
        }
        poolT = 0;
    }
    return {
        update,
        reset,
        setNight: (k)=>{
            night = k;
            for (const m of faces)m.emissiveIntensity = lerp(P.glow[0], P.glow[1], k);
        },
        stats,
        leaves: L
    };
}
