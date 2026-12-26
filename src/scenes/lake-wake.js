import * as THREE from 'three';
export function createWake(H, { B, y, color, dark = color, n, low, lowOut, inWater, padAt = ()=>9 }) {
    const N = B.samples, V = n * 2 * N * 2, pos = new Float32Array(V * 3), nor = new Float32Array(V * 3), idx = [];
    for(let i = 0; i < V; i++)nor[i * 3 + 1] = 1;
    for(let t = 0; t < n * 2; t++)for(let i = 0; i < N - 1; i++){
        const a = (t * N + i) * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    const geo = new THREE.BufferGeometry(), attr = new THREE.BufferAttribute(pos, 3);
    attr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', attr);
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setIndex(idx);
    const uPads = {
        value: Array.from({
            length: B.pads
        }, ()=>new THREE.Vector3(0, 0, -1))
    };
    const mat = new THREE.MeshLambertMaterial({
        color,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -3
    });
    mat.onBeforeCompile = (sh)=>{
        sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);').replace('#include <common>', `#include <common>\nvarying vec2 vWk; uniform vec3 uPads[${B.pads}];`).replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\nfor (int i = 0; i < ${B.pads}; i++) if (distance(vWk, uPads[i].xy) < uPads[i].z) discard;`);
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vWk;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWk = position.xz;');
        sh.uniforms.uPads = uPads;
    };
    mat.customProgramCacheKey = ()=>'lake-wake-' + B.pads;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.receiveShadow = mesh.castShadow = false;
    mesh.name = 'lakeWake';
    H.scene.add(mesh);
    const trails = Array.from({
        length: n
    }, ()=>({
            pts: [],
            x: null,
            z: null,
            run: 0,
            s: 0,
            hold: 0,
            cut: true
        }));
    const room = (p, sd)=>{
        let k = 0;
        for (const u of [
            0.25,
            0.5,
            0.75,
            1
        ]){
            const o = B.out * B.dur * u + 0.3;
            if (!inWater(p.x + p.nx * sd * o, p.z + p.nz * sd * o)) break;
            k = u;
        }
        return k;
    };
    function lay(i, x, z, dx, dz, L, v, on, straight = false) {
        const T = trails[i], d = T.x == null ? 0 : Math.hypot(x - T.x, z - T.z), was = T.on, jump = T.x == null || d > L * 0.5 || T.on && dx * T.dx + dz * T.dz < 0.2;
        T.L = L;
        T.dx = dx;
        T.dz = dz;
        T.x = x;
        T.z = z;
        T.on = on;
        if (!on) return;
        if (T.a && !T.cut) {
            const gx = x - T.a[0], gz = z - T.a[1], dot = dx * T.a[2] + dz * T.a[3], al = gx * dx + gz * dz, G = B.join;
            if (was) {
                if (dot < 0.2) T.cut = true;
            } else if (!T.pts.length || T.hold >= B.dur || T.s - (T.o || 0) < L * (B.at + G[0]) || dot < 0.9 || al < -L * G[1] || al > L * G[2] || Math.abs(gx * dz - gz * dx) > L * G[1]) T.cut = true;
            else {
                if (T.hold > 0.05) {
                    const c = strand(T);
                    if (T.link) T.pts.splice(T.first, 0, {
                        ...c[0]
                    });
                }
                T.s += Math.max(0, al) - d;
            }
        }
        T.a = [
            x,
            z,
            dx,
            dz
        ];
        T.hold = 0;
        if (jump) T.cut = true;
        else T.s += d;
        if (straight && !T.cut && T.pts.length) {
            let k = 0;
            while(k < T.pts.length - 1 && !T.pts[k].cut)k++;
            if (T.s - T.pts[k].s < L * B.at - 0.01) T.cut = true;
        }
        if (T.cut && T.head) {
            const s0 = T.head.s - L * B.at;
            while(T.pts.length && T.pts[0].s > s0 && !T.pts[0].cut)T.pts.shift();
        }
        if (T.cut && straight) {
            const b = L * B.at, q = {
                x: x - dx * b,
                z: z - dz * b,
                nx: dz,
                nz: -dx,
                u: 0,
                s: T.s - b,
                v: Math.min(1, Math.abs(v)),
                cut: true,
                o: T.s - b
            };
            T.o = q.o;
            q.k = [
                room(q, -1),
                room(q, 1)
            ];
            T.pts.unshift(q);
            T.cut = false;
            T.run = 0;
        }
        if (T.cut) T.o = T.s;
        const p = {
            x,
            z,
            nx: dz,
            nz: -dx,
            u: 0,
            s: T.s,
            v: Math.min(1, Math.abs(v)),
            o: T.o
        };
        T.head = p;
        if (T.cut || (T.run += d) >= L * B.every) {
            p.cut = !!T.cut;
            T.cut = false;
            T.run = 0;
            p.k = [
                room(p, -1),
                room(p, 1)
            ];
            T.pts.unshift(p);
            if (T.pts.length > N - 1) T.pts.pop();
        }
    }
    const ease = (u)=>{
        u = Math.max(0, Math.min(1, u));
        return u * u * (3 - 2 * u);
    };
    const offset = (T, p, s0)=>(T.L || 1) * (B.off0 + (B.off - B.off0) * ease((s0 - p.s) / ((T.L || 1) * B.vee))) + B.out * Math.max(0, Math.min(p.u, (s0 - p.s) * B.perS));
    const nrm = Array.from({
        length: N
    }, ()=>[
            0,
            0
        ]);
    function bend(list, L) {
        const m = list.length, S = B.span, ok = (a, b)=>{
            for(let k = a; k < b; k++)if (list[k].cut) return false;
            return true;
        };
        for(let q = 0; q < m; q++){
            let a = Math.max(0, q - S), b = Math.min(m - 1, q + S);
            while(a < q && !ok(a, q))a++;
            while(b > q && !ok(q, b))b--;
            const p = list[q], dx = list[a].x - list[b].x, dz = list[a].z - list[b].z, l = Math.hypot(dx, dz), g = Math.min(1, l / (L * B.every * S));
            let x = p.nx * (1 - g) + (l > 1e-4 ? dz / l : 0) * g, z = p.nz * (1 - g) - (l > 1e-4 ? dx / l : 0) * g;
            const n = Math.hypot(x, z) || 1;
            nrm[q][0] = x / n;
            nrm[q][1] = z / n;
        }
        for(let k = 0; k < 2; k++){
            let px = nrm[0][0], pz = nrm[0][1];
            for(let q = 1; q < m - 1; q++){
                const [cx, cz] = nrm[q], x = px + 2 * cx + nrm[q + 1][0], z = pz + 2 * cz + nrm[q + 1][1], n = Math.hypot(x, z) || 1;
                px = cx;
                pz = cz;
                nrm[q][0] = x / n;
                nrm[q][1] = z / n;
            }
        }
    }
    function strand(T) {
        T.link = false;
        if (!T.head || !T.pts.length) return T.pts;
        const need = (T.L || 1) * B.at;
        let q = T.head, k = 0;
        for(; k < T.pts.length; k++){
            const p = T.pts[k], d0 = T.head.s - q.s, d1 = T.head.s - p.s;
            if (d1 >= need) {
                const u = d1 - d0 > 1e-5 ? (need - d0) / (d1 - d0) : 1, m = (a, b)=>a + (b - a) * u, u0 = T.hold || 0;
                T.link = true;
                T.first = k;
                return [
                    {
                        x: m(q.x, p.x),
                        z: m(q.z, p.z),
                        nx: m(q.nx, p.nx),
                        nz: m(q.nz, p.nz),
                        u: u0,
                        s: m(q.s, p.s),
                        v: m(q.v, p.v),
                        k: p.k,
                        o: p.o,
                        cut: false
                    },
                    ...T.pts.slice(k)
                ];
            }
            if (p.cut) {
                k++;
                break;
            }
            q = p;
        }
        return T.pts.slice(k);
    }
    const taper = (f, e, L)=>{
        const all = (f + e) / L;
        if (all <= 0) return 0;
        const R = Math.min(B.grow, all * 0.4), u = Math.min(1, f / (L * R));
        return Math.sin(u * Math.PI / 2) * Math.min(1, e / (L * Math.min(B.tail, all - R))) ** B.thin * ease((all - B.least) / B.short);
    };
    function dense(list, L) {
        let all = 0;
        for(let q = 0; q < list.length - 1 && !list[q].cut; q++)all += list[q].s - list[q + 1].s;
        const R = Math.min(B.grow, all * 0.4 / L);
        for (const d of [
            0.12,
            0.35,
            0.7,
            1
        ]){
            const s = list[0] && list[0].s - L * R * d;
            for(let q = 0; q < list.length - 1; q++){
                const a = list[q], b = list[q + 1];
                if (a.cut || a.s < s) break;
                if (b.s < s - 1e-4 && a.s > s + 1e-4) {
                    const u = (a.s - s) / (a.s - b.s), m = (x, y)=>x + (y - x) * u;
                    list.splice(q + 1, 0, {
                        x: m(a.x, b.x),
                        z: m(a.z, b.z),
                        nx: m(a.nx, b.nx),
                        nz: m(a.nz, b.nz),
                        u: m(a.u, b.u),
                        s,
                        v: m(a.v, b.v),
                        k: b.k,
                        o: b.o,
                        cut: false
                    });
                    break;
                }
            }
        }
        if (list.length > N) list.length = N;
        return list;
    }
    function shrink(list) {
        let m = list.length - 1;
        while(m > 0 && !list[m - 1].cut && list[m - 1].u >= B.dur){
            list.pop();
            m--;
        }
        if (m < 1 || list[m].u <= B.dur || list[m - 1].cut) return list;
        const q = list[m], p = list[m - 1], w = (q.u - B.dur) / (q.u - p.u), g = (a, b)=>a + (b - a) * w;
        list[m] = {
            ...q,
            x: g(q.x, p.x),
            z: g(q.z, p.z),
            nx: g(q.nx, p.nx),
            nz: g(q.nz, p.nz),
            s: g(q.s, p.s),
            v: g(q.v, p.v),
            u: B.dur
        };
        return list;
    }
    let sx = 0, sz = 0;
    const sideF = new Float32Array(N + 1), offs = new Float32Array(N + 1);
    const runFront = new Float32Array(N + 1), runEnd = new Float32Array(N + 1), endS = new Float32Array(N + 1);
    const snip = (k)=>Math.max(0, (k - B.trim) / (1 - B.trim));
    const padSet = new Set();
    function setPads() {
        let k = 0;
        for (const p of padSet){
            if (k >= B.pads) break;
            uPads.value[k++].set(p[0], p[1], p[2]);
        }
        for(; k < B.pads; k++)uPads.value[k].z = -1;
    }
    function update(dt) {
        const lo = low(), lw = lo ** B.lowW, sl = 1 + (lo - 1) * B.lowSeg, lift = Math.min(1, (lo - 1) / 2), lx = 1 + (lo - 1) * lowOut;
        let any = false;
        padSet.clear();
        trails.forEach((T, i)=>{
            if (T.on === false) T.hold = (T.hold || 0) + dt;
            {
                const under = T.head ? T.head.s - (T.L || 1) * B.at + 1e-6 : -1e9;
                let own = !!T.head;
                for (const p of T.pts){
                    if (!own || p.s <= under) p.u += dt;
                    if (p.cut) own = false;
                }
            }
            {
                const old = (k)=>k >= 0 && T.pts[k].u >= B.dur;
                for(let k = T.pts.length - 1; old(k) && (k === 0 || T.pts[k - 1].cut || old(k - 1)); k--)T.pts.pop();
            }
            const cam = H.camera.position, L = T.L || 1, list = dense(shrink([
                ...strand(T)
            ]), L);
            if (list.length > 1) {
                any = true;
                bend(list, L);
            }
            for(let q = list.length - 1; q >= 0; q--)runEnd[q] = q === list.length - 1 || list[q].cut ? 0 : runEnd[q + 1] + list[q].s - list[q + 1].s;
            for(let q = list.length - 1; q >= 0; q--)endS[q] = q === list.length - 1 || list[q].cut ? list[q].s : endS[q + 1];
            for(let q = 0; q < list.length; q++)runFront[q] = q === 0 || list[q - 1].cut ? 0 : runFront[q - 1] + list[q - 1].s - list[q].s;
            for(let q = 0; q < list.length; q++)offs[q] = offset(T, list[q], list[0].s);
            for(let k = 0; k < B.even; k++){
                let a = offs[0];
                for(let q = 1; q < list.length - 1; q++){
                    const c = offs[q], d0 = list[q - 1].s - list[q].s, d1 = list[q].s - list[q + 1].s;
                    if (!list[q].cut && !list[q - 1].cut && d0 + d1 > 1e-4) offs[q] = (c + a + (offs[q + 1] - a) * d0 / (d0 + d1)) / 2;
                    a = c;
                }
            }
            for (const sd of [
                0,
                1
            ]){
                {
                    let d = 0;
                    for(let q = 0; q < list.length; q++){
                        const p = list[q], off = offs[q] * lx * (sd ? 1 : -1), x = p.x + nrm[q][0] * off, z = p.z + nrm[q][1] * off;
                        d = q === 0 || list[q - 1].cut ? 0 : d + Math.hypot(x - sx, z - sz);
                        sideF[q] = Math.min(runFront[q], d);
                        sx = x;
                        sz = z;
                    }
                }
                for(let q = 0; q < N; q++){
                    const at = Math.min(q, list.length - 1), p = list[at], [nx, nz] = nrm[Math.max(0, at)], o = ((i * 2 + sd) * N + q) * 6;
                    if (!p) {
                        pos.fill(0, o, o + 6);
                        continue;
                    }
                    const e = Math.min(1, p.u / B.dur), sg = sd ? 1 : -1, end = q >= list.length - 1 || p.cut || q > 0 && list[q - 1].cut;
                    const beat = B.neck + (1 - B.neck) * Math.abs(Math.sin(Math.PI * ((p.s - (p.o || 0)) / (L * B.seg * sl) + B.phase))) ** B.full, off = offs[at] * lx, x = p.x + nx * sg * off, z = p.z + nz * sg * off, w = end ? 0 : L * B.w * lw * snip(beat * Math.max(0, Math.min(1, (p.s - endS[at]) / Math.max(1e-3, list[0].s - endS[at]))) ** 0.7 * taper(sideF[at], runEnd[at], L) * Math.max(B.vMin, p.v) * (p.k[sd] >= Math.min(1, e + 0.15) ? 1 : Math.max(0, 1 - (e + 0.15 - p.k[sd]) * 6)));
                    if (w > 0) padAt.near && padAt.near(x, z, 0.4, padSet);
                    const h = w / 2, up = y + L * B.lift * lift * (w / (L * B.w * lw)), back = nx * (x - cam.x) + nz * (z - cam.z) > 0, a = back ? y : up, b = back ? up : y;
                    pos[o] = x - nx * h;
                    pos[o + 1] = a;
                    pos[o + 2] = z - nz * h;
                    pos[o + 3] = x + nx * h;
                    pos[o + 4] = b;
                    pos[o + 5] = z + nz * h;
                }
            }
        });
        mesh.visible = any;
        if (any) setPads();
        if (any) attr.needsUpdate = true;
    }
    const c0 = new THREE.Color(color), c1 = new THREE.Color(dark);
    const leave = (i)=>{
        trails[i].head = null;
        trails[i].a = null;
        trails[i].hold = 0;
        trails[i].cut = true;
        trails[i].link = false;
    };
    return {
        lay,
        leave,
        update,
        trails,
        mesh,
        pads: uPads.value,
        setNight: (k)=>mat.color.copy(c0).lerp(c1, k),
        reset: ()=>{
            for (const T of trails){
                T.pts.length = 0;
                T.x = null;
                T.head = null;
                T.run = T.s = T.hold = 0;
                T.a = null;
                T.cut = true;
            }
            mesh.visible = false;
        }
    };
}
