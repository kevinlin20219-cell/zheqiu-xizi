import * as THREE from 'three';
export function createRipples(H, { RP, color, dark = color }) {
    const N = RP.max, S = 36, pos = [], idx = [];
    for(let i = 0; i <= S; i++)for (const v of [
        -0.5,
        0.5
    ])pos.push(i / S * 2 - 1, v, 0);
    for(let i = 0; i < S; i++){
        const a = i * 2;
        idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i)=>i % 3 === 1 ? 1 : 0), 3));
    geo.setIndex(idx);
    const arc = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3);
    arc.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aArc', arc);
    const mat = new THREE.MeshLambertMaterial({
        color,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2
    });
    mat.onBeforeCompile = (sh)=>{
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aArc;').replace('#include <begin_vertex>', 'float ra = position.x * aArc.z, rr = aArc.x + position.y * aArc.y * (1.0 - pow(abs(position.x), 4.0));\nvec3 transformed = vec3(cos(ra) * rr, 0.0, sin(ra) * rr);');
    };
    mat.customProgramCacheKey = ()=>'lake-ripple';
    const mesh = new THREE.InstancedMesh(geo, mat, N);
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    mesh.name = 'lakeRipples';
    H.scene.add(mesh);
    const live = [], _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _y = new THREE.Vector3(0, 1, 0);
    function emit(o) {
        if (live.length >= N) live.shift();
        live.push({
            yaw: 0,
            spread: RP.ring,
            vx: 0,
            vz: 0,
            dk: 1,
            ...o,
            t: 0
        });
    }
    const fade = (own, sec)=>{
        for (const q of live)if (q.own === own && !q.die) q.die = sec;
    };
    const low = ()=>Math.max(1, Math.min(RP.lowVee, RP.lowRef / Math.max(0.02, H.camera.matrixWorld.elements[9])));
    function update(dt) {
        const lk = RP.lowRef / Math.max(0.02, H.camera.matrixWorld.elements[9]), lw = Math.max(1, Math.min(RP.lowMax, lk)), lv = low();
        let n = 0;
        for(let i = live.length - 1; i >= 0; i--){
            const q = live[i];
            q.t += dt;
            q.x += q.vx * dt;
            q.z += q.vz * dt;
            if (q.die) q.dk -= dt / q.die;
            if (q.t >= q.dur || q.dk <= 0) live.splice(i, 1);
        }
        for (const q of live){
            const k = q.t / q.dur, e = 1 - (1 - k) * (1 - k);
            _m.compose(_p.set(q.x, RP.y, q.z), _q.setFromAxisAngle(_y, q.yaw), _s);
            mesh.setMatrixAt(n, _m);
            arc.setXYZ(n, q.r0 + (q.r1 - q.r0) * e, q.w * (q.flat ? lv : lw) * Math.min(1, k * 8) * (1 - RP.thin * k) * q.dk, q.spread * (0.4 + 0.6 * q.dk) * (k < 0.5 ? 1 : 1 - ((k - 0.5) / 0.5) ** 2));
            n++;
        }
        mesh.count = n;
        if (n) {
            mesh.instanceMatrix.needsUpdate = true;
            arc.needsUpdate = true;
        }
    }
    const c0 = new THREE.Color(color), c1 = new THREE.Color(dark);
    return {
        emit,
        fade,
        low,
        update,
        setNight: (k)=>mat.color.copy(c0).lerp(c1, k),
        reset: ()=>{
            live.length = 0;
            mesh.count = 0;
        },
        live,
        mesh
    };
}
