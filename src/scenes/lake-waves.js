import * as THREE from 'three';
export function createWaves(H, { W, light, dark, swell, nightLight, nightDark, nightSwell, inWater, onPad = ()=>false, yawAt }) {
    const S = 14, pos = [], idx = [];
    for(let i = 0; i <= S; i++)for (const v of [
        -0.5,
        0.5
    ])pos.push(i / S * 2 - 1, v, 0);
    for(let i = 0; i < S; i++){
        const a = i * 2;
        idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
    const geo = new THREE.InstancedBufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i)=>i % 3 === 1 ? 1 : 0), 3));
    geo.setIndex(idx);
    const A = new THREE.InstancedBufferAttribute(new Float32Array(W.max * 4), 4), B = new THREE.InstancedBufferAttribute(new Float32Array(W.max * 4), 4);
    for (const [n, a] of [
        [
            'aA',
            A
        ],
        [
            'aB',
            B
        ]
    ]){
        a.setUsage(THREE.DynamicDrawUsage);
        geo.setAttribute(n, a);
    }
    geo.instanceCount = 0;
    const U = {
        uT: {
            value: 0
        },
        uC: {
            value: new THREE.Vector3()
        },
        uLow: {
            value: 1
        },
        uAll: {
            value: 1
        },
        uLite: {
            value: new THREE.Color(light)
        },
        uDark: {
            value: new THREE.Color(dark)
        },
        uSwell: {
            value: new THREE.Color(swell)
        },
        uBoat: {
            value: Array.from({
                length: W.lane.max
            }, ()=>new THREE.Vector4(0, 0, 0, 0))
        },
        uBoatL: {
            value: new Array(W.lane.max).fill(0)
        }
    };
    const mat = new THREE.MeshLambertMaterial({
        color: '#ffffff',
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
        side: THREE.DoubleSide
    }), f = (v)=>Number(v).toFixed(4);
    mat.onBeforeCompile = (sh)=>{
        Object.assign(sh.uniforms, U);
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aA, aB; uniform float uT, uLow, uAll; uniform vec3 uC, uLite, uDark, uSwell; uniform vec4 uBoat[' + W.lane.max + ']; uniform float uBoatL[' + W.lane.max + ']; varying vec3 vWave;').replace('#include <begin_vertex>', `float big = step(1.5, aB.z), sd = aB.z * (1.0 - big), cyc = fract(uT / mix(${f(W.period)}, ${f(W.swell.period)}, big) + aA.w), open = smoothstep(0.0, ${f(W.openBy)}, cyc) * (1.0 - smoothstep(${f(W.closeFrom)}, 1.0, cyc));
float ed = uAll * (1.0 - smoothstep(${f(W.radius * 0.8)}, ${f(W.radius)}, distance(aA.xy, uC.xz))), px = position.x, hl = aB.x * 0.5 * (0.3 + 0.7 * open);
vec2 rt = vec2(cos(aA.z), sin(aA.z)), up = vec2(sin(aA.z), -cos(aA.z));
float go = (0.5 - cyc) * mix(${f(W.travel)}, ${f(W.swell.travel)}, big) - sd * ${f(W.gap)}, side = sin(uT * ${f(W.swayHz * 6.2832)} + aB.w * 6.2832) * ${f(W.sway)}, sag = mix(${f(W.sag)}, ${f(W.swell.sag)}, big) * aB.x * (1.0 - px * px) * (0.35 + 0.65 * aB.w) * (0.8 + 0.2 * sin(uT * 1.3 + aB.w * 9.0));
vec2 wp = aA.xy + rt * (px * hl + side) + up * (go + sag + position.y * aB.y * uLow * open * ed * (1.0 - pow(abs(px), 3.0)));
float cut = 0.0;
for (int i = 0; i < ${W.lane.max}; i++) { float L = uBoatL[i]; if (L > 0.0) { vec2 q = wp - uBoat[i].xy, d = uBoat[i].zw; float al = dot(q, d) / L, ac = abs(dot(q, vec2(-d.y, d.x))) / L, in0 = smoothstep(${f(-W.lane.back - 0.3)}, ${f(-W.lane.back)}, al) * (1.0 - smoothstep(${f(W.lane.front)}, ${f(W.lane.front + 0.15)}, al)) * (1.0 - smoothstep(${f(W.lane.side)}, ${f(W.lane.side + 0.12)}, ac / (0.5 + 0.5 * uLow) - max(0.0, -al) * ${f(W.lane.flare)})); cut = max(cut, in0); } }   // 船道：船身和船后这一段的浪收掉，尾迹才看得清（E377）
wp = mix(wp, aA.xy + rt * (px * hl + side) + up * (go + sag), cut);
vec3 transformed = vec3(wp.x, ${f(W.y)} - aB.z * 0.005, wp.y); vWave = big > 0.5 ? uSwell : mix(uLite, uDark, sd);`);
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWave;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= vWave;');
    };
    mat.customProgramCacheKey = ()=>'lake-waves';
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    mesh.name = 'lakeWaves';
    H.scene.add(mesh);
    const h = (i, j, k)=>{
        let v = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 2147483647 - 1640531527) | 0;
        v = Math.imul(v ^ v >>> 13, 1274126177);
        return ((v ^ v >>> 16) >>> 0) / 4294967296;
    };
    const cells = new Map(), key = (i, j)=>(i + 32768) * 65536 + (j + 32768);
    let at = null, t = 0, turn = -1;
    const overPad = (x, z, rx, rz, ux, uz, e, g, sag)=>{
        for (const a of [
            -1,
            -0.5,
            0,
            0.5,
            1
        ])for (const b of [
            -1,
            0,
            1
        ]){
            const o = b * g + sag * (1 - a * a) * 0.7;
            if (onPad(x + rx * a * e + ux * o, z + rz * a * e + uz * o)) return true;
        }
        return false;
    };
    function cellWaves(i, j) {
        const k0 = key(i, j);
        let c = cells.get(k0);
        if (c !== undefined) return c;
        c = null;
        const g0 = i / W.calm[0], g1 = j / W.calm[0], a0 = Math.floor(g0), b0 = Math.floor(g1), sm = (v)=>v * v * (3 - 2 * v), fx = sm(g0 - a0), fz = sm(g1 - b0), n0 = (h(a0, b0, 30) * (1 - fx) + h(a0 + 1, b0, 30) * fx) * (1 - fz) + (h(a0, b0 + 1, 30) * (1 - fx) + h(a0 + 1, b0 + 1, 30) * fx) * fz;
        if (h(i, j, 1) < W.p * (W.calm[1] + (1 - W.calm[1]) * Math.min(1, n0 * 1.6))) {
            const x = (i + h(i, j, 2)) * W.cell, z = (j + h(i, j, 3)) * W.cell;
            if (inWater(x, z)) {
                const yw = yawAt(x, z) + (h(i, j, 4) - 0.5) * W.yawJit, rx = Math.cos(yw), rz = Math.sin(yw), ux = Math.sin(yw), uz = -Math.cos(yw), n = 1 + (h(i, j, 5) < W.twin ? 1 : 0);
                for(let q = 0; q < n; q++){
                    const len = W.len[0] + (W.len[1] - W.len[0]) * h(i, j, 6 + q) ** 1.6, wd = W.width[0] + (W.width[1] - W.width[0]) * h(i, j, 8 + q), o = q ? W.twinGap : 0, sx = q ? (h(i, j, 10) - 0.5) * len * 0.6 : 0, bx = x + rx * sx - ux * o, bz = z + rz * sx - uz * o;
                    const e = len / 2 + W.sway + W.clear, g = W.travel / 2 + W.gap + W.clear;
                    let ok = true;
                    for (const a of [
                        -e,
                        0,
                        e
                    ])for (const b of [
                        -g,
                        0,
                        g + W.sag * len
                    ])if (!inWater(bx + rx * a + ux * b, bz + rz * a + uz * b)) ok = false;
                    if (ok && !overPad(bx, bz, rx, rz, ux, uz, len / 2 + W.sway, W.travel / 2, W.sag * len)) (c ||= []).push(bx, bz, yw, (((bx * ux + bz * uz) / W.wave + (h(i, j, 12) - 0.5) * W.phaseJit) % 1 + 1) % 1, len, wd, h(i, j, 13));
                }
            }
        }
        if (i % 2 === 0 && j % 2 === 0 && h(i, j, 20) < W.swell.p) {
            const Q = W.swell, x = (i + 2 * h(i, j, 21)) * W.cell, z = (j + 2 * h(i, j, 22)) * W.cell;
            if (inWater(x, z)) {
                const yw = yawAt(x, z) + (h(i, j, 23) - 0.5) * W.yawJit, rx = Math.cos(yw), rz = Math.sin(yw), ux = Math.sin(yw), uz = -Math.cos(yw), len = Q.len[0] + (Q.len[1] - Q.len[0]) * h(i, j, 24), wd = Q.width[0] + (Q.width[1] - Q.width[0]) * h(i, j, 25), e = len / 2 + W.sway + W.clear, g = Q.travel / 2 + wd / 2 + W.clear;
                let ok = true;
                for (const a of [
                    -e,
                    -e / 2,
                    0,
                    e / 2,
                    e
                ])for (const b of [
                    -g,
                    0,
                    g + Q.sag * len
                ])if (!inWater(x + rx * a + ux * b, z + rz * a + uz * b)) ok = false;
                if (ok && !overPad(x, z, rx, rz, ux, uz, len / 2 + W.sway, Q.travel / 2, Q.sag * len)) (c ||= []).push(x, z, yw, (((x * ux + z * uz) / Q.wave + (h(i, j, 26) - 0.5) * W.phaseJit) % 1 + 1) % 1, len, wd, 2 + h(i, j, 27));
            }
        }
        cells.set(k0, c);
        return c;
    }
    function fill(x, z) {
        const R = Math.ceil(W.radius / W.cell), ci = Math.floor(x / W.cell), cj = Math.floor(z / W.cell);
        let n = 0;
        if (cells.size > W.cache) for (const k of cells.keys()){
            const i = Math.floor(k / 65536) - 32768, j = k % 65536 - 32768;
            if (Math.hypot(i - ci, j - cj) > R * 1.6) cells.delete(k);
        }
        for(let i = ci - R; i <= ci + R; i++)for(let j = cj - R; j <= cj + R; j++){
            if ((i - ci) ** 2 + (j - cj) ** 2 > R * R) continue;
            const c = cellWaves(i, j);
            if (!c) continue;
            for(let q = 0; q < c.length; q += 7)for (const d of c[q + 6] >= 2 ? [
                2
            ] : [
                1,
                0
            ]){
                if (n >= W.max) break;
                A.setXYZW(n, c[q], c[q + 1], c[q + 2], c[q + 3]);
                B.setXYZW(n, c[q + 4], c[q + 5], d, c[q + 6]);
                n++;
            }
        }
        geo.instanceCount = n;
        A.needsUpdate = B.needsUpdate = true;
    }
    function update(dt) {
        t += dt;
        const p = H.hero.group.position;
        U.uT.value = t;
        U.uC.value.copy(p);
        U.uLow.value = Math.max(1, Math.min(W.lowMax, W.lowRef / Math.max(0.02, H.camera.matrixWorld.elements[9])));
        if (turn >= 0) {
            turn += dt;
            const a = W.turn[0], k = Math.min(1, turn < a ? 1 - turn / a : (turn - a) / W.turn[1]);
            if (turn >= a && turn - dt < a) {
                cells.clear();
                at = null;
            }
            U.uAll.value = Math.max(0, k);
            if (turn >= a + W.turn[1]) {
                turn = -1;
                U.uAll.value = 1;
            }
        }
        if (!at || Math.hypot(at[0] - p.x, at[1] - p.z) > W.cell) {
            at = [
                p.x,
                p.z
            ];
            fill(p.x, p.z);
        }
    }
    const L0 = new THREE.Color(light), L1 = new THREE.Color(nightLight), D0 = new THREE.Color(dark), D1 = new THREE.Color(nightDark), S0 = new THREE.Color(swell), S1 = new THREE.Color(nightSwell);
    const lanes = (list)=>{
        for(let i = 0; i < W.lane.max; i++){
            const q = list[i];
            if (q) U.uBoat.value[i].set(q[0], q[1], q[2], q[3]);
            U.uBoatL.value[i] = q ? q[4] : 0;
        }
    };
    const retake = ()=>{
        if (turn < 0) turn = 0;
    };
    return {
        update,
        lanes,
        mesh,
        retake,
        reset: ()=>{
            t = 0;
            at = null;
            turn = -1;
            U.uAll.value = 1;
            cells.clear();
        },
        setNight: (k)=>{
            U.uLite.value.copy(L0).lerp(L1, k);
            U.uDark.value.copy(D0).lerp(D1, k);
            U.uSwell.value.copy(S0).lerp(S1, k);
        },
        count: ()=>geo.instanceCount,
        list: ()=>Array.from({
                length: geo.instanceCount
            }, (_, i)=>[
                    A.getX(i),
                    A.getY(i),
                    A.getZ(i),
                    A.getW(i),
                    B.getX(i),
                    B.getY(i),
                    B.getZ(i)
                ])
    };
}
