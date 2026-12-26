import * as THREE from 'three';
const KEY = 'papercraft-paper', uni = new WeakMap(), why = {};
export const CARD_LIGHT = {
    uEdgeDim: {
        value: 1
    },
    uSideLift: {
        value: 0
    },
    uRimNight: {
        value: 0
    }
};
export const unifyStats = ()=>({
        ...why
    });
const no = (k)=>{
    why[k] = (why[k] || 0) + 1;
    return null;
};
const plain = (m)=>m && m.isMeshLambertMaterial && !m.transparent && m.opacity === 1 && !m.vertexColors && !m.alphaTest && m.side === THREE.FrontSide && m.depthWrite && !m.polygonOffset;
const sameT = (a, b)=>a === b || !!a && !!b && a.source === b.source && a.repeat.equals(b.repeat) && a.offset.equals(b.offset);
export function unifyMats(ms) {
    if (!Array.isArray(ms) || ms.length < 2 || ms.length > 3) return null;
    const [f, s, b0] = ms, b = b0 || f, had = uni.get(f);
    if (had) return had.s === s && had.b === b ? f : no('同一正面配了不同的侧边 / 背面');
    if (!plain(f) || !plain(s) || !plain(b)) return no('半透明 / 双面等');
    for (const m of [
        f,
        s,
        b
    ])if (m.customProgramCacheKey() !== KEY) return no('专用着色器');
    if (!f.map || !b.map || !f.normalMap || f.normalMap !== b.normalMap || s.normalMap && s.normalMap !== f.normalMap) return no('贴图不全');
    if (!f.normalScale.equals(b.normalScale)) return no('背面纹理深浅不同');
    if (s.emissiveMap && s.emissiveMap !== s.map) return no('侧边单独发光贴图');
    const backFront = b === f || !!b.emissiveMap && !!f.emissiveMap && sameT(b.emissiveMap, f.emissiveMap), backOwn = !backFront && !!b.emissiveMap && sameT(b.emissiveMap, b.map);
    if (b.emissiveMap && !backFront && !backOwn) return no('背面单独发光');
    const backMap = backFront, own = (two)=>backOwn ? ` * ${two ? 'smpB' : 'smpF'}.rgb` : '';
    const twoMaps = !sameT(f.map, b.map), U = {
        uEdgeC: {
            value: s.color
        },
        uEdgeN: {
            value: s.normalMap ? s.normalScale.x / (f.normalScale.x || 1) : 0
        },
        uBackC: {
            value: b.color
        },
        uBackSame: {
            value: b === f ? 1 : 0
        },
        uBackE: {
            value: b.emissive
        },
        uBackI: {
            get value () {
                return b.emissiveIntensity;
            }
        },
        uEdgeE: {
            value: s.emissive
        },
        uEdgeI: {
            get value () {
                return s.emissiveIntensity;
            }
        },
        uEdgeMap: {
            value: s.map
        },
        uEdgeT: {
            value: new THREE.Matrix3()
        },
        uBackMap: {
            value: b.map
        },
        uBackT: {
            value: new THREE.Matrix3()
        }
    };
    const base = f.onBeforeCompile, edgeMap = !!s.map, mx = (t, M)=>{
        t.updateMatrix();
        M.copy(t.matrix);
    };
    f.onBeforeCompile = function(sh, r) {
        base.call(this, sh, r);
        if (edgeMap) mx(s.map, U.uEdgeT.value);
        if (twoMaps) mx(b.map, U.uBackT.value);
        Object.assign(sh.uniforms, U, CARD_LIGHT);
        const pars = `varying float vFace;\n${edgeMap ? 'varying vec2 vEdgeUv;\n' : ''}${twoMaps ? 'varying vec2 vBackUv;\n' : ''}`;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute float aFace;\n${pars}${edgeMap ? 'uniform mat3 uEdgeT;\n' : ''}${twoMaps ? 'uniform mat3 uBackT;\n' : ''}`).replace('#include <uv_vertex>', `#include <uv_vertex>\nvFace = aFace;\n${edgeMap ? 'vEdgeUv = (uEdgeT * vec3(uv, 1.0)).xy;\n' : ''}${twoMaps ? 'vBackUv = (uBackT * vec3(uv, 1.0)).xy;\n' : ''}`);
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${pars}uniform vec3 uEdgeC, uBackC; uniform float uEdgeN, uBackSame, uBackI, uEdgeI; uniform vec3 uBackE, uEdgeE; uniform float uEdgeDim, uSideLift, uRimNight;\n${edgeMap ? 'uniform sampler2D uEdgeMap;\n' : ''}${twoMaps ? 'uniform sampler2D uBackMap;\n' : ''}`).replace('#include <map_fragment>', `bool isEdge = vFace > 0.5 && vFace < 1.5, isBack = vFace > 1.5;
        vec4 smpF = texture2D(map, vMapUv);${edgeMap ? ' vec4 smpE = texture2D(uEdgeMap, vEdgeUv);' : ''}${twoMaps ? ' vec4 smpB = texture2D(uBackMap, vBackUv);' : ''}
        if (isEdge) diffuseColor.rgb = uEdgeC${edgeMap ? ' * smpE.rgb' : ''} * uEdgeDim;
        else if (isBack) diffuseColor.rgb = (uBackSame > 0.5 ? diffuse : uBackC) * ${twoMaps ? 'smpB' : 'smpF'}.rgb;
        else { diffuseColor.rgb *= smpF.rgb;
          if (uRimNight > 0.0) { vec3 av = texture2D(map, vMapUv, 3.0).rgb; float ex = dot(smpF.rgb - av, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb *= 1.0 - uRimNight * smoothstep(0.1, 0.4, ex); } }   /* 出口第 31 轮（E261）：比周围亮一大截的细条 = 印的浅边，夜里压暗（大片白墙和周围一样亮，不受影响） */`).replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;', 'mapN.xy *= normalScale * (vFace > 0.5 && vFace < 1.5 ? uEdgeN : 1.0);')).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (isEdge) totalEmissiveRadiance = uEdgeE * uEdgeI' + (s.emissiveMap ? ' * smpE.rgb' : '') + ';\n#ifdef USE_EMISSIVEMAP\nelse if (isBack && uBackSame < 0.5) totalEmissiveRadiance = uBackE * uBackI' + (backMap ? ' * emissiveColor.rgb' : own(twoMaps)) + ';\n#else\nelse if (isBack && uBackSame < 0.5) totalEmissiveRadiance = uBackE * uBackI' + own(twoMaps) + ';\n#endif\nif (!isEdge) totalEmissiveRadiance += diffuseColor.rgb * uSideLift * (1.0 - abs(dot(normal, normalize(vViewPosition))));');
    };
    f.customProgramCacheKey = ()=>`${KEY}-uni${edgeMap ? 'E' : ''}${twoMaps ? 'B' : ''}${s.emissiveMap ? 'L' : ''}${backMap ? '' : backOwn ? 'O' : 'N'}`;
    f.needsUpdate = true;
    uni.set(f, {
        s,
        b
    });
    why['合并'] = (why['合并'] || 0) + 1;
    return f;
}
const tagged = new WeakMap();
function tagFaces(geo) {
    if (tagged.has(geo)) return tagged.get(geo);
    let ok = !geo.index && geo.groups.length > 0 && geo.groups.every((q)=>q.materialIndex <= 2) && geo.groups.reduce((n, q)=>n + q.count, 0) >= geo.attributes.position.count;
    if (ok) {
        const a = new Uint8Array(geo.attributes.position.count);
        for (const q of geo.groups)a.fill(q.materialIndex, q.start, q.start + q.count);
        geo.setAttribute('aFace', new THREE.BufferAttribute(a, 1));
    }
    tagged.set(geo, ok);
    return ok;
}
export function unifyCards(root) {
    root.traverse((o)=>{
        if (!o.isMesh || !Array.isArray(o.material)) return;
        const used = new Set(o.geometry.groups.map((q)=>q.materialIndex));
        if (used.has(2) && o.material.length < 3) return;
        if (!tagFaces(o.geometry)) {
            no('几何不能标面');
            return;
        }
        const m = unifyMats(o.material);
        if (m) o.material = m;
    });
}
