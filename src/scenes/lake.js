import { createTouch } from '../core/touch.js';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { paperMaterial, PAPER_SWAY } from 'papercraft/lib/paperkit-3d.js';
import { duckSolid } from '../pieces/bird.js';
import { HOUSES, lakeHouse, cloneHouse, houseHeight, houseIndex } from '../pieces/house.js';
import { SEAT, benchSolid, benchHeight, isBenchKey } from '../pieces/bench.js';
import { WALLS, gardenWallSolid, wallHeight, isSolidWall } from '../pieces/wall.js';
import * as THREE from 'three';
import { createHarness } from '../papercraft/templates/popup-3d/harness.js';
import { moodsFor, moodAtProgress, moodTable } from '../core/light.js';
import { unpackWet, packWet, wetKey } from '../core/wet.js';
import { kinds, placeKind } from '../pieces/library.js';
import { loadAtlas, loadAnimals } from '../pieces/atlas.js';
import { touristDoll } from '../pieces/hero.js';
import { createLakeBatch, hangSolo } from './lake-batch.js';
import { isLite, startLite, keepCanvas, freeSome, liteStats, reopenOnLost } from '../core/lite.js';
import { packTextures, mapsOf, isPaged, pageStats, setPages } from '../core/tex-pages.js';
import { unifyCards, unifyMats, unifyStats, CARD_LIGHT } from '../core/card-unify.js';
import { createEggs } from './lake-eggs.js';
import { archBridge, ARCH3D, slabBridge, SLAB3D, slabDims, LAKE_Q, zigBridge, zigMiter, ZIG, DECK_W, dock, DOCK, quay, QUAY, rental, RENTAL, rentalBike, apronMat } from '../pieces/build3d.js';
import { hexPavilion, hexPavilionHeight, lotusPond, koiPond, KOI_POND, willowCorridor, qianwangCi, qianwangHeight, yongjinGate, yongjinHeight, fountain, crowd, LAKE_Q3E3, QY_PAV, LOTUS_POND, CORRIDOR, QIANWANG, YONGJIN, FOUNTAIN, CROWD } from '../pieces/build3e3.js';
import { FAR, farTower, farTowerTop, ridgeOutline, paintRidge, sailOutline, paintSail, mistOutline, paintMist, midOutline, paintMid, SIDES, sideAt, cityOutline, paintCity } from '../pieces/build3f.js';
import { leifeng, santan, leifengHeight, leifengRadius, SANTAN, LAKE_Q3E, LAKE_Q3E2, jingciHall, bellTower, pinghu, jingciHeight, bellTowerHeight, JINGCI, BELLTOWER, PINGHU, PRINT_MISFIT } from '../pieces/build3e.js';
import { build3c } from '../pieces/build3c.js';
import { spanPaifang, spanPaifangHeight, cardGroup } from '../pieces/build4c.js';
import { paintWorld as paintWorld0, paintFar, paintTile, rippleYaw, padClear } from './lake-tilepaint.js';
import { createViewDirector, ownsPose, wrap180 } from '../core/view-director.js';
import { createLakeLife } from './lake-life.js';
import { createFerry, dockSign, ferryLine, seaOf } from './lake-ferry.js';
import { isleGround, createIsle, yawOf } from './lake-isle.js';
import { puppetCrowd, CROWD_PUPPETS } from '../pieces/walkers.js';
import { createAmbient } from '../core/ambient.js';
import { createMusic } from '../core/music.js';
const { shade, rgba, mix } = P2;
const CH = 48;
const R_TILE = 150, R_MAKE = 120, R_DROP = 190, KEEP_TILES = 90, HIDE_PAST = 14;
export async function build({ C, PAL, LT, L, LF, SND, TG, EG, BO, CP, SH, TR, FE, FD, FI, IC, IS, WT, layout, modes, book = null }) {
    setPages(C.texPages);
    const LITE = isLite(new URLSearchParams(location.search)) ? C.lite : null;
    if (LITE) startLite(LITE);
    const LG = C.lakeGround, TILE = LG.tile, TPPU = LG.farPpu, SPPU = Math.round(C.groundPxPerUnit * (LITE ? LITE.ground : 1));
    const CW = await fetch(new URL('../../data/camera_walk.json', import.meta.url)).then((r)=>r.ok ? r.json() : null).catch(()=>null);
    const Q = new URLSearchParams(location.search);
    const AUTO = Q.has('auto'), FIXED_MOOD = Q.get('mood');
    const BOOK = book, BOE = BO.ending, ENDTEST = Q.has('endtest');
    let holdFlat = !!BOOK, endLock = false, lapFrom = 0, lapT0 = 0, simT = 0, endings = 0, lapModes = new Set();
    const atQ = Q.get('at'), beat = L.beats.find((b)=>b.id === atQ);
    let s0 = beat ? beat.s : +(atQ || C.lake.startAt);
    const [hx0, hz0] = layout.pointAt(s0);
    const hv = layout.harnessView(s0);
    let yawNow = hv.yaw;
    const moods0 = moodsFor(LT, yawNow, 'lake'), g0 = moods0.golden;
    const H = createHarness({
        ground: PAL.groundLight,
        bounds: {
            x0: hx0 - 64,
            x1: hx0 + 64,
            z0: hz0 - 64,
            z1: hz0 + 64
        },
        heroHeight: C.heroHeight,
        moods: moods0,
        mood: 'golden',
        view: {
            yaw: yawNow,
            pitch: C.camera.pitch,
            dist: C.camera.distance,
            fov: C.camera.fov,
            target: [
                hx0 + hv.follow[0],
                hv.targetHeight,
                hz0 + hv.follow[1]
            ]
        },
        paper: {
            fibres: 0.5,
            normalStrength: 0.8,
            mottle: 0.05
        },
        play: true,
        crossTurn: 32,
        print: LITE && LITE.print,
        lens: {
            focusBand: 0.4,
            ramp: 0.32,
            maxBlur: 14,
            nearGain: 1.5,
            hazeStart: 80,
            hazeEnd: 150,
            hazeAmount: 0.2
        },
        light: {
            key: g0.key,
            keyIntensity: g0.ki,
            keyDir: g0.dir,
            fill: g0.fill,
            fillIntensity: g0.fi,
            fillDir: [
                0.5,
                0.5,
                0.5
            ],
            sky: g0.sky,
            ground: g0.skyG,
            skyIntensity: g0.si,
            leak: g0.leak,
            maxPenumbra: LT.lowSunPenumbra.maxPenumbra,
            softness: LT.lowSunPenumbra.lakeSoftness,
            ...LITE ? {
                mapSize: LITE.shadow
            } : {}
        },
        walk: {
            step: C.walkStep,
            radius: C.walkRadius
        }
    });
    const ownLean = (x, z, fn)=>{
        H.leanBy(P2.rng((Math.round(x * 13) * 73856093 ^ Math.round(z * 13) * 19349663) >>> 0 || 5));
        lateOn = true;
        try {
            return fn();
        } finally{
            H.leanBy(null);
            lateOn = false;
        }
    };
    let lateOn = false;
    {
        const popup0 = H.popup, LIFT = C.lake.pieceLift;
        H.popup = (pts, paint, o = {})=>{
            const h = popup0(pts, paint, o);
            if (!o.parent) {
                const g = h.group.position, d = g.y - LIFT.base, m = lateOn ? LIFT.late : LIFT.top;
                g.y = LIFT.base + (d % m + m) % m;
            }
            return h;
        };
    }
    if (LITE) {
        keepCanvas(H.paper.sheet, H.paper.map.image, H.paper.normalMap.image);
        reopenOnLost(H.renderer.domElement, ()=>Math.round(window.__lake ? window.__lake.st.s : s0));
    }
    H.camera.far = 900;
    H.camera.updateProjectionMatrix();
    const LL = LT.lakeLamps, lampSrc = new Set(), lampPool = [];
    for(let i = 0; i < LL.n; i++){
        const P = new THREE.PointLight(LL.color, 0, 10, LL.decay);
        P.visible = true;
        H.scene.add(P);
        lampPool.push(P);
    }
    let lampMix = 0, nightAll = 0;
    const HL = LL.halo, haloPool = [], haloV = new THREE.Vector3();
    {
        const c = document.createElement('canvas');
        c.width = c.height = 64;
        const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        HL.stops.forEach(([t, a])=>gr.addColorStop(t, `rgba(255,255,255,${a})`));
        g.fillStyle = gr;
        g.fillRect(0, 0, 64, 64);
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        for(let i = 0; i < HL.n; i++){
            const m = new THREE.SpriteMaterial({
                map: tex,
                color: HL.color,
                transparent: true,
                depthWrite: false,
                blending: THREE.AdditiveBlending,
                opacity: 0
            });
            const sp = new THREE.Sprite(m);
            sp.visible = false;
            sp.renderOrder = 5;
            H.scene.add(sp);
            haloPool.push(sp);
        }
    }
    const lampUp = (L)=>{
        const h = L.h;
        if (!h) return 1;
        if (!h.group.visible) return 0;
        const p = Math.min(1, Math.max(0, h.p ?? 1));
        return p * p;
    };
    const lampOn = (s)=>{
        const h = Math.abs(Math.sin(s * 12.9898) * 43758.5453) % 1, at = LL.onFrom + h * (LL.onTo - LL.onFrom), p = layout.progress(lightS());
        return Math.max(nightAll, Math.min(1, Math.max(0, (p - at) / LL.ramp + 0.5)));
    };
    let heroLit = false;
    function heroNight() {
        if (!H.hero) return;
        if (!heroLit) {
            heroLit = true;
            H.hero.group.traverse((o)=>{
                if (o.isMesh) {
                    for (const m of [].concat(o.material))if (m && m.emissive && !m.emissiveMap) {
                        m.emissiveMap = m.map;
                        m.emissive.copy(m.color);
                        m.emissiveIntensity = LL.heroFill;
                        m.needsUpdate = true;
                    }
                }
            });
        }
        const [k, from] = LL.heroNight;
        doll.userData.setSat(1 - (1 - k) * Math.min(1, Math.max(0, lampMix - from) / (1 - from)));
    }
    const heroDim = (L)=>{
        const p = H.hero && H.hero.group.position, [r, k] = LL.heroNear;
        return p ? k + (1 - k) * Math.min(1, Math.hypot(L.x - p.x, L.z - p.z) / r) ** 2 : 1;
    };
    const headIn = (L)=>{
        haloV.set(L.hx, L.hy, L.hz).project(H.camera);
        const [a, b] = LL.headIn, m = Math.max(Math.abs(haloV.x), Math.abs(haloV.y));
        return haloV.z > 1 ? 0 : 1 - Math.min(1, Math.max(0, (m - a) / (b - a)));
    };
    function updateLamps() {
        heroNight();
        const tx = H.target.x, tz = H.target.z, near = [];
        if (lampMix > 0) for (const L of lampSrc){
            const d = Math.hypot(L.x - tx, L.z - tz);
            if (d < LL.radius) near.push([
                d,
                L
            ]);
        }
        near.sort((a, b)=>a[0] - b[0]);
        let lit = 1;
        for(let i = 0; i < lampPool.length; i++){
            const P = lampPool[i], e = near[i];
            if (!e) {
                P.intensity = 0;
                continue;
            }
            const [d, L] = e, fade = d < LL.fadeFrom ? 1 : Math.max(0, 1 - (d - LL.fadeFrom) / (LL.radius - LL.fadeFrom));
            P.position.set(L.x, L.y, L.z);
            P.color.set(L.color);
            P.distance = L.dist;
            P.intensity = lampMix * L.k * lampOn(L.s) * fade * lampUp(L) * headIn(L);
            P.userData.u = P.intensity / L.k;
            if (P.intensity > 0) lit = Math.min(lit, 1 - (1 - heroDim(L)) * Math.min(1, P.userData.u / LL.heroFull));
        }
        if (H.hero) doll.userData.setLit(lit);
        for(let i = 0; i < haloPool.length; i++){
            const sp = haloPool[i], e = near[i];
            if (!e) {
                sp.visible = false;
                continue;
            }
            const [d, L] = e, fade = d < LL.fadeFrom ? 1 : Math.max(0, 1 - (d - LL.fadeFrom) / (LL.radius - LL.fadeFrom)), src = HL.sources[L.kind] || HL.sources.lampPost;
            const a = HL.k * Math.min(1, lampMix / HL.full) * lampOn(L.s) * fade * lampUp(L);
            sp.visible = a > 0.01;
            sp.material.opacity = a;
            sp.position.set(L.hx, L.hy, L.hz);
            sp.position.add(haloV.copy(H.camera.position).sub(sp.position).setLength(HL.lift));
            sp.scale.setScalar(src.size);
        }
    }
    const P = layout.P, NP = P.length, G = 32, segGrid = new Map(), gk = (i, j)=>i * 100003 + j;
    for(let i = 0; i < NP; i++){
        const a = P[i], b = P[(i + 1) % NP];
        for(let gi = Math.floor(Math.min(a[0], b[0]) / G); gi <= Math.floor(Math.max(a[0], b[0]) / G); gi++)for(let gj = Math.floor(Math.min(a[1], b[1]) / G); gj <= Math.floor(Math.max(a[1], b[1]) / G); gj++){
            const k = gk(gi, gj);
            (segGrid.get(k) || segGrid.set(k, []).get(k)).push(i);
        }
    }
    const nrSeen = new Int32Array(NP);
    let nrStamp = 0;
    const nearRoute = (x, z, maxR = 64)=>{
        let bd = Infinity, bs = 0, bside;
        const n = Math.ceil(maxR / G), ci = Math.floor(x / G), cj = Math.floor(z / G), stamp = ++nrStamp;
        for(let di = -n; di <= n; di++)for(let dj = -n; dj <= n; dj++){
            const cell = segGrid.get(gk(ci + di, cj + dj));
            if (!cell) continue;
            for(let k = 0; k < cell.length; k++){
                const i = cell[k];
                if (nrSeen[i] === stamp) continue;
                nrSeen[i] = stamp;
                const a = P[i], b = P[(i + 1) % NP], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1e-9;
                const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L2)), ex = x - a[0] - dx * t, ez = z - a[1] - dz * t, d = Math.sqrt(ex * ex + ez * ez);
                if (d < bd) {
                    bd = d;
                    bs = layout.cum[i] + t * Math.sqrt(L2);
                    bside = dx * (z - a[1]) - dz * (x - a[0]) > 0 ? -1 : 1;
                }
            }
        }
        return bd === Infinity ? {
            d: Infinity,
            s: 0
        } : {
            d: bd,
            s: bs,
            side: bside
        };
    };
    const onBridgeAt = (x, z)=>{
        const q = nearRoute(x, z, 8);
        return q.d < 8 && layout.onBridge(q.s, q.d);
    };
    const regionAt = (s)=>(L.regions.find((g)=>s >= g.from && s < g.to) || L.regions[0]).name;
    let isleNow = false;
    const ISL = createIsle({
        I: IS,
        IC,
        PAL,
        paper: H.paper,
        quality: LAKE_Q
    });
    H.walk.block((x, z)=>ISL.solid(x, z));
    const onFlatBridgeAt = (x, z)=>{
        const q = nearRoute(x, z, 8);
        return q.d < 8 && L.bridges.some((br)=>br.kind !== 'arch' && br.kind !== 'boardwalk' && q.s >= br.from && q.s <= br.to && q.d <= br.deckWidth / 2);
    };
    H.walk.block((x, z)=>layout.inWater(x, z) && !onFlatBridgeAt(x, z));
    H.walk.block((x, z)=>!!CQB && CQB.inInlet(x, z));
    const B = L.bounds;
    H.walk.block((x, z)=>x < B.minX || x > B.maxX || z < B.minZ || z > B.maxZ);
    const regions = layout.groundRegions();
    const WATER = WT ? [
        PAL.lakeWater,
        PAL.lakeWaterMid,
        PAL.lakeWaterDeep
    ] : C.wetBakeInk, LAND = shade(P2.mix(PAL.groundLight, PAL.moss, C.groundPrint.lawn.mix), C.groundPrint.lawn.shade), CAUSE = shade(LAND, 0.04);
    const ARCHES = L.bridges.filter((br)=>br.kind === 'arch');
    const CQ = {
        variant: 1,
        into: 2.5,
        reach: 11,
        flare: 0.9,
        flareFrom: 1.2,
        flareIn: 6,
        foot: 1.5,
        wob: 0.32,
        step: 0.6,
        round: 0.55
    };
    const CQB = (()=>{
        const lm = L.landmarks.find((m)=>m.id === 'changqiao');
        if (!lm) return null;
        const dm = slabDims(CQ.variant), s0 = nearRoute(lm.pos[0], lm.pos[1], 40).s;
        const [bx, bz] = layout.pointAt(s0), [ax, az] = layout.pointAt(s0 - dm.hr), [cx, cz] = layout.pointAt(s0 + dm.hr), yaw = Math.atan2(cx - ax, cz - az), co = Math.cos(yaw), si = Math.sin(yaw);
        const toW = (lx, lz)=>[
                bx + lx * co + lz * si,
                bz - lx * si + lz * co
            ], toL = (x, z)=>{
            const dx = x - bx, dz = z - bz;
            return [
                dx * co - dz * si,
                dx * si + dz * co
            ];
        };
        let sd = 1, dw = Infinity;
        for (const e of [
            1,
            -1
        ])for(let d = dm.hw; d < 40; d += 0.5)if (layout.inWater(...toW(e * d, 0))) {
            if (d < dw) {
                dw = d;
                sd = e;
            }
            break;
        }
        if (!isFinite(dw)) throw new Error('长桥：桥两侧 40 单位内找不到湖水，开不了水口');
        const xa = Math.min(sd * (dw + CQ.into), -sd * (dm.hw + CQ.reach)), xb = Math.max(sd * (dw + CQ.into), -sd * (dm.hw + CQ.reach));
        const wAt = (lx)=>{
            const t = Math.min(1, Math.max(0, (Math.abs(lx) - dm.hw - CQ.flareFrom) / CQ.flareIn));
            return dm.water * (1 + CQ.flare * t * t * (3 - 2 * t));
        };
        const land = -sd, wz = wAt(land < 0 ? xa : xb), rr = wz * CQ.round, xl = land < 0 ? xa : xb, xw = land < 0 ? xb : xa, side = [];
        {
            const n = Math.max(2, Math.round(Math.abs(xw - xl) / CQ.step));
            for(let i = 0; i <= n; i++){
                const t = i / n, lx = xw + (xl - land * rr - xw) * t;
                side.push([
                    lx,
                    wAt(lx) - CQ.wob * (0.5 + 0.5 * Math.sin(i * 1.9 + 0.7)) * Math.sin(Math.PI * t)
                ]);
            }
        }
        const end = [];
        for(let i = 1; i < 8; i++){
            const a = i / 8 * Math.PI;
            end.push([
                xl - land * rr + land * rr * Math.sin(a),
                wz * Math.cos(a)
            ]);
        }
        const poly = [
            ...side,
            ...end,
            ...side.slice().reverse().map(([lx, lz], i)=>[
                    lx,
                    -(lz - CQ.wob * 0.6 * Math.abs(Math.sin(i * 2.3)) * (i > 0 && i < side.length - 1 ? 1 : 0))
                ])
        ].map(([lx, lz])=>toW(lx, lz));
        return {
            lm,
            s0,
            bx,
            bz,
            yaw,
            dm,
            toW,
            poly,
            from: s0 - dm.hs,
            to: s0 + dm.hs,
            inInlet: (x, z)=>{
                const [lx, lz] = toL(x, z);
                return lx > xa && lx < xb && Math.abs(lz) < wAt(lx);
            }
        };
    })();
    const ZIGS = (()=>{
        const br = L.bridges.find((b)=>b.kind === 'boardwalk');
        if (!br) return null;
        let off = ZIG.off;
        const chain = ()=>{
            const vtx = (s, k)=>{
                const [px, pz] = layout.pointAt(s), [ax, az] = layout.pointAt(s + 1), tl = Math.hypot(ax - px, az - pz) || 1, o = k > 1 ? (k % 2 ? 1 : -1) * off : 0;
                return [
                    px - (az - pz) / tl * o,
                    pz + (ax - px) / tl * o
                ];
            };
            const V = [
                [
                    br.from,
                    ...vtx(br.from, 0)
                ]
            ];
            for(let k = 1; V[V.length - 1][0] < br.to && k < 60; k++){
                const [s0, x0, z0] = V[V.length - 1], d = (s)=>{
                    const [x, z] = vtx(s, k);
                    return Math.hypot(x - x0, z - z0) - ZIG.len;
                };
                let a = s0, b = s0 + 0.5;
                while(d(b) < 0){
                    a = b;
                    b += 0.5;
                }
                for(let it = 0; it < 30; it++){
                    const m = (a + b) / 2;
                    if (d(m) < 0) a = m;
                    else b = m;
                }
                V.push([
                    b,
                    ...vtx(b, k)
                ]);
            }
            return V;
        };
        let V = chain();
        const n0 = V.length;
        for(let i = 1; i <= 12 && V.length === n0 && V[V.length - 1][0] > br.to + 0.5; i++){
            off = ZIG.off * (1 + (ZIG.offMax - 1) * i / 12);
            V = chain();
        }
        const segs = V.slice(1).map((v, k)=>{
            const [, ax, az] = V[k], [, cx, cz] = v;
            return {
                k,
                x: (ax + cx) / 2,
                z: (az + cz) / 2,
                yaw: Math.atan2(cx - ax, cz - az)
            };
        });
        segs.forEach((sg, k)=>{
            sg.miter = [
                k ? zigMiter(segs[k - 1].yaw, sg.yaw) : 0,
                k < segs.length - 1 ? zigMiter(sg.yaw, segs[k + 1].yaw) : 0
            ];
        });
        return {
            br,
            V,
            segs,
            from: br.from,
            to: V[V.length - 1][0]
        };
    })();
    const zigWet = (sg)=>{
        const co = Math.cos(sg.yaw), si = Math.sin(sg.yaw), hw = DECK_W / 2 + 0.9, h = ZIG.len / 2, ok = (lz)=>[
                -hw,
                hw
            ].every((lx)=>wetFast(sg.x + lx * co + lz * si, sg.z - lx * si + lz * co));
        let a = null, b = null;
        for(let lz = -h; lz <= h + 1e-6; lz += 0.25)if (ok(lz)) {
            a ??= lz;
            b = lz;
        }
        return a == null ? [
            0,
            0
        ] : [
            a <= -h + 0.3 ? -99 : a,
            b >= h - 0.3 ? 99 : b
        ];
    };
    const DECK_SPANS = [
        ...ARCHES,
        ...CQB ? [
            {
                from: CQB.from,
                to: CQB.to
            }
        ] : [],
        ...ZIGS ? [
            {
                from: ZIGS.from,
                to: ZIGS.to
            }
        ] : []
    ];
    const noStub = (r)=>{
        const q = r.slice(), near = (a, b)=>Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.3;
        while(q.length > 2 && near(q[q.length - 1], q[q.length - 2]))q.splice(q.length - 2, 1);
        while(q.length > 2 && near(q[0], q[1]))q.splice(1, 1);
        return q;
    };
    const routeRuns = (()=>{
        const runs = [];
        let run = [];
        const inArch = (s)=>DECK_SPANS.find((br)=>s > br.from && s < br.to);
        for(let i = 0; i <= NP; i++){
            const sI = layout.cum[i], br = inArch(sI);
            if (br) {
                if (run.length) {
                    run.push(layout.pointAt(br.from));
                    runs.push(run);
                    run = [];
                }
                continue;
            }
            if (!run.length && i > 0) {
                const pb = inArch(layout.cum[i - 1] + 1e-6);
                if (pb) run.push(layout.pointAt(pb.to));
            }
            run.push(P[i % NP]);
        }
        if (run.length) runs.push(run);
        return runs.map(noStub);
    })();
    const cwLine = (cw)=>{
        const cl = cw.centerline;
        let d = 0, i = cl.length - 1;
        while(i > 1 && d < C.groundPrint.pave.causewayTrim){
            d += Math.hypot(cl[i][0] - cl[i - 1][0], cl[i][1] - cl[i - 1][1]);
            i--;
        }
        return cl.slice(0, i + 1);
    };
    const paveRuns = (()=>{
        const runs = [];
        let run = [];
        const UNDER = 2.4, inArch = (s)=>{
            const br = DECK_SPANS.find((q)=>s > q.from && s < q.to);
            return br && {
                from: br.from,
                to: br.to,
                under: ZIGS && br.from === ZIGS.from ? UNDER : 0
            };
        };
        for(let i = 0; i <= NP; i++){
            const sI = layout.cum[i], br = inArch(sI);
            if (br) {
                if (run.length) {
                    const e = br.from + br.under;
                    run.push([
                        ...layout.pointAt(br.from),
                        br.from
                    ]);
                    if (br.under) run.push([
                        ...layout.pointAt(e),
                        e
                    ]);
                    runs.push(run);
                    run = [];
                }
                continue;
            }
            if (!run.length && i > 0) {
                const pb = inArch(layout.cum[i - 1] + 1e-6);
                if (pb) {
                    if (pb.under) run.push([
                        ...layout.pointAt(pb.to - pb.under),
                        pb.to - pb.under
                    ]);
                    run.push([
                        ...layout.pointAt(pb.to),
                        pb.to
                    ]);
                }
            }
            run.push([
                P[i % NP][0],
                P[i % NP][1],
                sI
            ]);
        }
        if (run.length) runs.push(run);
        const CW_S = 1e5, sb = L.sceneryBridges || [];
        for (const cw of L.sceneryCauseways || []){
            let r = [], d = 0;
            const cl = cwLine(cw);
            for(let i = 0; i < cl.length; i++){
                if (i) d += Math.hypot(cl[i][0] - cl[i - 1][0], cl[i][1] - cl[i - 1][1]);
                if (sb.some((b)=>Math.hypot(b.pos[0] - cl[i][0], b.pos[1] - cl[i][1]) < ARCH3D[0].span / 2)) {
                    if (r.length > 1) runs.unshift(r);
                    r = [];
                    continue;
                }
                r.push([
                    cl[i][0],
                    cl[i][1],
                    CW_S + d
                ]);
            }
            if (r.length > 1) runs.unshift(r);
        }
        return runs;
    })();
    const GPR = C.groundPrint, PV = GPR.pave;
    const MOM = L.camera.moments || [], LEN = layout.length;
    const ss = (a, b, x)=>{
        const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
        return t * t * (3 - 2 * t);
    };
    const MOM_PRI = {
        focus: 1,
        pitch: 2,
        far: 3
    };
    function momentAt(s, noFar = false) {
        let best = null, bw = 0, pr = 0;
        for (const m of MOM){
            if (noFar && m.kind === 'far') continue;
            let x = s;
            if (x < m.from - m.ramp - LEN / 2) x += LEN;
            else if (x > m.to + m.ramp + LEN / 2) x -= LEN;
            const w = Math.min(ss(m.from - m.ramp, m.from, x), 1 - ss(m.to, m.to + m.ramp, x));
            const p = MOM_PRI[m.kind];
            if (w > 0.001 && (p > pr || p === pr && w > bw)) {
                best = m;
                bw = w;
                pr = p;
            }
        }
        return {
            m: best,
            w: bw
        };
    }
    function viewWant(s) {
        const { m: mo, w: mw } = momentAt(s);
        let want = (360 - layout.cameraYawAt(s) + 360) % 360;
        if (mo && mo.kind === 'far') {
            const fy = (360 - mo.bearing) % 360, d = (fy - want + 540) % 360 - 180;
            want = (want + d * mw + 360) % 360;
        }
        if (mo && mo.kind === 'pitch' && mo.yawDelta) want = (want - mo.yawDelta * mw + 360) % 360;
        return want;
    }
    const IG = isleGround(IS, IC), paveOwn = [
        ...paveRuns.map(()=>null),
        ...IG.w.map((w)=>({
                w,
                kind: IG.kind
            }))
    ];
    const TD = {
        regions,
        routeRuns,
        laneRuns: IG.runs,
        paveRuns: [
            ...paveRuns,
            ...IG.pave
        ],
        paveOwn,
        print: GPR,
        paveRegions: L.regions.map((r)=>[
                r.from,
                r.to,
                PV.regions[r.name] || PV.default
            ]),
        paveCol: PV.tones.map((k)=>shade(PAL.page, k)),
        paveJoint: shade(PAL.groundDark, PV.jointShade),
        paveLip: shade(PAL.page, PV.lip.shade),
        cobbleCol: PV.cobble.shade.map((k)=>shade(PAL.stone, k)),
        grassCol: GPR.grass.tone.shade.map((k, i)=>shade(P2.mix(LAND, PAL[GPR.grass.tone.towards[i]], GPR.grass.tone.mix[i]), k)),
        grassInk: shade(LAND, GPR.grass.tone.ink),
        farTreeCol: [
            shade(PAL.cinnabar, -0.08),
            PAL.persimmon,
            PAL.gamboge,
            PAL.evergreen,
            shade(PAL.evergreen, -0.22),
            PAL.moss
        ],
        ginkgoCol: PAL.marigold,
        flowerCol: [
            PAL.cream,
            PAL.marigold,
            shade(PAL.persimmon, 0.1)
        ],
        flowerEye: PAL.ochre,
        fineCol: [
            shade(P2.mix(PAL.groundLight, PAL.moss, 0.55), -0.12),
            shade(P2.mix(PAL.groundLight, PAL.ochre, 0.45), -0.1)
        ],
        rippleLite: shade(PAL.lakeWater, 0.55),
        rippleDark: shade(PAL.lakeWaterDeep, -0.12),
        mottleCol: [
            shade(P2.mix(PAL.groundLight, PAL.moss, 0.6), -0.1),
            shade(PAL.ochre, 0.35)
        ],
        leafCol: [
            PAL.persimmon,
            PAL.marigold,
            PAL.lacquer,
            PAL.ochre,
            PAL.cinnabar
        ],
        padCol: [
            shade(P2.mix(PAL.moss, PAL.ochre, 0.45), -0.08),
            shade(P2.mix(PAL.ochre, PAL.stone, 0.55), -0.22),
            shade(P2.mix(PAL.moss, PAL.lakeWaterDeep, 0.3), -0.05),
            shade(P2.mix(PAL.gamboge, PAL.stone, 0.6), -0.2)
        ],
        padRib: shade(PAL.ochre, -0.5),
        leafRib: shade(PAL.ochre, -0.45),
        inlets: CQB ? [
            CQB.poly
        ] : [],
        LAND,
        CAUSE,
        WATER,
        pathW: C.pathWidthMin,
        pathDark: shade(PAL.groundDark, -0.12),
        page: PAL.page,
        stone: PAL.stone,
        bridges: L.bridges.filter((br)=>br.kind !== 'arch' && br.kind !== 'boardwalk').map((br)=>{
            const pts = [];
            for(let s = br.from; s <= br.to; s += 1)pts.push(layout.pointAt(s));
            return {
                pts,
                deckWidth: br.deckWidth,
                kind: br.kind
            };
        }),
        causeways: (L.sceneryCauseways || []).map(cwLine),
        lotusFields: GPR.waterLeaves.field.at.map(([id, fr, fp])=>{
            const lm = L.landmarks.find((m)=>m.id === id);
            if (!lm) throw new Error(`groundPrint.waterLeaves.field.at 的地标 ${id} 不存在`);
            const [x, z] = layout.pointAt(lm.s);
            return [
                x,
                z,
                fr,
                fp
            ];
        }).concat(IG.lily),
        yawPts: (()=>{
            const a = [];
            for(let s = 0; s < layout.length; s += GPR.ripple.yawStep){
                const [x, z] = layout.pointAt(s);
                a.push(x, z, (360 - viewWant(s)) * Math.PI / 180);
            }
            a.push(...IG.yaw);
            return new Float32Array(a);
        })()
    };
    const paintWorld = (g, X, Z, ppu, detail, box = null)=>paintWorld0(g, X, Z, ppu, detail, box, TD);
    const WATER_TINT = {
        value: new THREE.Vector4(1, 1, 1, 1)
    };
    const LAND_TINT = {
        value: new THREE.Vector4(1, 1, 1, 1)
    };
    const groundMat = (o)=>waterTinted(paperMaterial(o), 'lakeGroundWaterTint');
    function waterTinted(m, key) {
        const base = m.onBeforeCompile;
        m.onBeforeCompile = (sh, r)=>{
            base?.call(m, sh, r);
            sh.uniforms.uWaterTint = WATER_TINT;
            sh.uniforms.uLandTint = LAND_TINT;
            sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform vec4 uWaterTint;\nuniform vec4 uLandTint;\nvoid main() {').replace('#include <map_fragment>', '#include <map_fragment>\n  { float wm = smoothstep( 0.012, 0.04, diffuseColor.b - diffuseColor.r ); vec3 wc = mix( vec3( dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) ), diffuseColor.rgb, uWaterTint.w ) * uWaterTint.rgb; vec3 lc = mix( vec3( dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) ), diffuseColor.rgb, uLandTint.w ) * uLandTint.rgb; diffuseColor.rgb = mix( lc, wc, wm ); }');
        };
        m.customProgramCacheKey = ()=>key;
        m.needsUpdate = true;
        return m;
    }
    const WB = {
        x0: B.minX - 200,
        x1: B.maxX + 200,
        z0: B.minZ - 200,
        z1: B.maxZ + 200
    }, LPPU = 1.2;
    const lowCanvas = document.createElement('canvas');
    lowCanvas.width = Math.round((WB.x1 - WB.x0) * LPPU);
    lowCanvas.height = Math.round((WB.z1 - WB.z0) * LPPU);
    paintWorld(lowCanvas.getContext('2d'), (x)=>(x - WB.x0) * LPPU, (z)=>(z - WB.z0) * LPPU, LPPU, false);
    const wetMask = WT ? unpackWet(WT) : (()=>{
        const g = lowCanvas.getContext('2d', {
            willReadFrequently: true
        }), d = g.getImageData(0, 0, lowCanvas.width, lowCanvas.height).data, W = lowCanvas.width, m = new Uint8Array(W * lowCanvas.height);
        const [wr, wg, wb] = [
            1,
            3,
            5
        ].map((k)=>parseInt(WATER[0].slice(k, k + 2), 16));
        for(let i = 0; i < m.length; i++)m[i] = Math.abs(d[4 * i] - wr) + Math.abs(d[4 * i + 1] - wg) + Math.abs(d[4 * i + 2] - wb) < 24 ? 1 : 0;
        window.__wetBake = {
            version: 1,
            key: wetKey(L),
            w: W,
            h: lowCanvas.height,
            ppu: LPPU,
            x0: WB.x0,
            z0: WB.z0,
            runs: packWet(m)
        };
        return {
            m,
            W,
            H: lowCanvas.height
        };
    })();
    if (wetMask.W !== lowCanvas.width || wetMask.H !== lowCanvas.height || WT && (WT.x0 !== WB.x0 || WT.z0 !== WB.z0 || WT.ppu !== LPPU)) throw new Error('data/wet.json 的大小和世界范围对不上（重跑 python3 tools/bake_wet.py）');
    const wetFast = (x, z)=>{
        const i = Math.floor((x - WB.x0) * LPPU), j = Math.floor((z - WB.z0) * LPPU);
        return i >= 0 && j >= 0 && i < wetMask.W && j < wetMask.H && wetMask.m[j * wetMask.W + i] === 1;
    };
    const farInk = ()=>{
        const sh = H.paper.sheet, c = document.createElement('canvas');
        c.width = c.height = 256;
        const g = c.getContext('2d', {
            willReadFrequently: true
        });
        g.drawImage(sh, 0, 0, 256, 256, 0, 0, 256, 256);
        const d = g.getImageData(0, 0, 256, 256).data, m = [
            0,
            0,
            0
        ];
        for(let i = 0; i < d.length; i += 4)for(let k = 0; k < 3; k++)m[k] += d[i + k];
        return `rgb(${m.map((v)=>Math.round(v / (d.length / 4))).join(',')})`;
    };
    paintFar(lowCanvas.getContext('2d'), (x)=>(x - WB.x0) * LPPU, (z)=>(z - WB.z0) * LPPU, LPPU, TD, wetFast, WB);
    {
        const g = lowCanvas.getContext('2d');
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalCompositeOperation = 'multiply';
        g.globalAlpha = GPR.sheetAlpha;
        g.fillStyle = farInk();
        g.fillRect(0, 0, lowCanvas.width, lowCanvas.height);
        g.restore();
    }
    {
        const tex = new THREE.CanvasTexture(lowCanvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        const m = new THREE.Mesh(new THREE.PlaneGeometry(WB.x1 - WB.x0, WB.z1 - WB.z0), groundMat({
            map: tex
        }));
        m.rotation.x = -Math.PI / 2;
        m.position.set((WB.x0 + WB.x1) / 2, -0.03, (WB.z0 + WB.z1) / 2);
        m.receiveShadow = true;
        H.scene.add(m);
    }
    const tiles = new Map(), tileQueue = [];
    const normal0 = H.paper.normalMap;
    const prof = {
        tile: [],
        chunk: [],
        job: [],
        seg: []
    };
    function makeTile(i, j, t) {
        const t0 = performance.now();
        try {
            return makeTile0(i, j, t);
        } finally{
            prof.tile.push(performance.now() - t0);
        }
    }
    let paperCpuC = null;
    const paperCpu = ()=>{
        if (!paperCpuC) {
            const sh = H.paper.sheet;
            paperCpuC = document.createElement('canvas');
            paperCpuC.width = sh.width;
            paperCpuC.height = sh.height;
            paperCpuC.getContext('2d', {
                willReadFrequently: true
            }).drawImage(sh, 0, 0);
        }
        return paperCpuC;
    };
    const TILE_GEO = (()=>{
        const g = new THREE.PlaneGeometry(TILE, TILE), uv = g.attributes.uv;
        for(let k = 0; k < uv.count; k++)uv.setY(k, 1 - uv.getY(k));
        g.userData.shared = true;
        return g;
    })();
    const QSZ = TILE / 2, QUARTERS = [
        [
            0,
            0
        ],
        [
            QSZ,
            0
        ],
        [
            0,
            QSZ
        ],
        [
            QSZ,
            QSZ
        ]
    ];
    const QGEO = (()=>{
        const g = new THREE.PlaneGeometry(QSZ, QSZ), uv = g.attributes.uv;
        for(let k = 0; k < uv.count; k++)uv.setY(k, 1 - uv.getY(k));
        g.userData.shared = true;
        return g;
    })();
    function tileMesh(i, j, img, q = null) {
        const tex = new THREE.Texture(img);
        tex.flipY = false;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        tex.needsUpdate = true;
        const sz = q ? QSZ : TILE, nm = normal0.clone();
        nm.repeat.set(sz / 5, sz / 5);
        nm.needsUpdate = true;
        const mesh = new THREE.Mesh(q ? QGEO : TILE_GEO, groundMat({
            map: tex,
            normalMap: nm,
            normalScale: 0.9
        }));
        mesh.rotation.x = -Math.PI / 2;
        mesh.position.set(i * TILE + (q ? q[0] : 0) + sz / 2, 0, j * TILE + (q ? q[1] : 0) + sz / 2);
        mesh.receiveShadow = true;
        if (!q) H.scene.add(mesh);
        return mesh;
    }
    const qQueue = [];
    function takeQ() {
        const e = qQueue.shift();
        if (!e) return;
        const t = e.t;
        if (t.dead || t.gen !== e.gen) {
            e.bmp.close();
            return;
        }
        const m = tileMesh(t.i, t.j, e.bmp, QUARTERS[e.q]);
        H.renderer.initTexture(m.material.map);
        t.qs[e.q] = m;
        if (t.qs.filter(Boolean).length === 4) {
            const g = new THREE.Group();
            t.qs.forEach((x)=>g.add(x));
            H.scene.add(g);
            if (t.mesh) dropMesh(t.mesh);
            t.mesh = g;
            t.qs = [];
            t.ppu = SPPU;
            t.pend = 0;
        }
    }
    const tileT = ()=>({
            TILE,
            TPPU,
            wet: wetFast,
            piles: pilesOf,
            stamp: pileStamp,
            sheet: paperCpu()
        });
    let TW = null, twReady = null, twId = 0, twTried = false;
    const twWait = new Map();
    function startTW() {
        twTried = true;
        if (Q.has('tilesync') || typeof OffscreenCanvas === 'undefined') return;
        TW = new Worker(new URL('./lake-tileworker.js', import.meta.url), {
            type: 'module'
        });
        TW.onmessage = ({ data: { id, bmp, ppu } })=>{
            const e = twWait.get(id);
            twWait.delete(id);
            const t = e?.t;
            if (!t || t.dead || t.gen !== e.gen) {
                bmp.close();
                return;
            }
            if (e.q != null) {
                qQueue.push({
                    t,
                    q: e.q,
                    gen: e.gen,
                    bmp
                });
                return;
            }
            t.pend = 0;
            if (t.mesh) dropMesh(t.mesh);
            t.mesh = tileMesh(t.i, t.j, bmp);
            t.ppu = ppu;
        };
        TW.onerror = (e)=>{
            console.error('地面块 Worker 出错，改回主线程印', e.message);
            TW = null;
            for (const [, e] of twWait){
                const t = e.t;
                if (t.dead || e.q > 0) continue;
                t.gen++;
                t.pend = 0;
                t.qs = [];
                if (t.mesh) dropMesh(t.mesh);
                t.mesh = makeTile0(t.i, t.j, t);
            }
            twWait.clear();
        };
        const vs = [
            ...new Set(Object.values(PILE_MIX).flat())
        ].filter((v)=>K['leafPileT' + v]);
        twReady = Promise.all([
            createImageBitmap(H.paper.sheet),
            ...vs.map((v)=>createImageBitmap(pileStamp(v).c))
        ]).then(([sheet, ...bs])=>{
            TW.postMessage({
                init: {
                    D: TD,
                    wet: {
                        m: wetMask.m,
                        W: wetMask.W,
                        H: wetMask.H,
                        x0: WB.x0,
                        z0: WB.z0,
                        ppu: LPPU
                    },
                    sheet,
                    TILE,
                    TPPU
                }
            }, [
                sheet
            ]);
            TW.postMessage({
                stamps: vs.map((v, k)=>[
                        v,
                        bs[k],
                        pileStamp(v).r
                    ])
            }, bs);
        });
    }
    const tilesIdle = ()=>new Promise((res)=>{
            const chk = ()=>{
                while(qQueue.length)takeQ();
                if (twWait.size) return setTimeout(chk, 16);
                if (sharpenTiles(H.target.x, H.target.z, 99)) return setTimeout(chk, 16);
                res(true);
            };
            chk();
        });
    function makeTile0(i, j, t, ppu = TPPU) {
        if (!twTried) startTW();
        if (TW) {
            const id = ++twId, piles = {};
            for(let di = -1; di <= 1; di++)for(let dj = -1; dj <= 1; dj++)piles[`${i + di},${j + dj}`] = pilesOf(i + di, j + dj);
            t.pend = ppu;
            t.gen = (t.gen || 0) + 1;
            const gen = t.gen;
            if (ppu === SPPU) {
                t.qs = [];
                QUARTERS.forEach(([ox, oz], q)=>{
                    const qid = q ? ++twId : id;
                    twWait.set(qid, {
                        t,
                        q,
                        gen
                    });
                    twReady.then(()=>TW && TW.postMessage({
                            id: qid,
                            i,
                            j,
                            piles,
                            ppu,
                            sub: {
                                ox,
                                oz,
                                size: QSZ
                            }
                        }));
                });
                return null;
            }
            twWait.set(id, {
                t,
                gen
            });
            twReady.then(()=>TW && TW.postMessage({
                    id,
                    i,
                    j,
                    piles,
                    ppu
                }));
            return null;
        }
        const W = TILE * ppu, c = document.createElement('canvas');
        c.width = c.height = W;
        paintTile(c.getContext('2d'), i, j, TD, {
            ...tileT(),
            TPPU: ppu
        });
        t.ppu = ppu;
        return tileMesh(i, j, c);
    }
    function dropMesh(obj) {
        H.scene.remove(obj);
        obj.traverse((mesh)=>{
            if (!mesh.isMesh) return;
            const mp = mesh.material.map;
            mp.dispose();
            mp.image?.close?.();
            mesh.material.normalMap.dispose();
            mesh.material.dispose();
        });
    }
    function sharpenTiles(x, z, n) {
        const up = [], down = [];
        for (const t of tiles.values()){
            if (t.dead || t.pend || !t.mesh) continue;
            const d = Math.hypot((t.i + 0.5) * TILE - x, (t.j + 0.5) * TILE - z);
            if (d < LG.sharpRadius && t.ppu !== SPPU) up.push([
                d,
                t
            ]);
            else if (d > LG.sharpDrop && t.ppu === SPPU) down.push([
                -d,
                t
            ]);
        }
        up.sort((a, b)=>a[0] - b[0]);
        down.sort((a, b)=>a[0] - b[0]);
        for (const [, t] of [
            ...up,
            ...down
        ].slice(0, n)){
            const ppu = t.ppu === SPPU ? TPPU : SPPU, m = makeTile0(t.i, t.j, t, ppu);
            if (m) {
                dropMesh(t.mesh);
                t.mesh = m;
            }
        }
        return up.length;
    }
    const pileCache = new Map();
    const stamps = new Map();
    function pileStamp(v) {
        if (stamps.has(v)) return stamps.get(v);
        const r = K['leafPileT' + v].d / 2 + 1, c = document.createElement('canvas');
        c.width = c.height = Math.ceil(2 * r * SPPU);
        const g = c.getContext('2d');
        g.save();
        K['leafPileT' + v].print({
            g,
            X: (x)=>(x + r) * SPPU,
            Z: (z)=>(z + r) * SPPU,
            ppu: SPPU
        }, 0, 0);
        g.restore();
        const S = {
            c,
            r
        };
        stamps.set(v, S);
        return S;
    }
    function pilesOf(i, j) {
        const key = gk(i, j);
        if (pileCache.has(key)) return pileCache.get(key);
        const out = [], rp = P2.rng((i * 31337 ^ j * 7121 ^ 0x1eaf) >>> 0 || 3);
        for(let n = 0; n < 12 && out.length < 3; n++){
            const x = i * TILE + rp() * TILE, z = j * TILE + rp() * TILE, u = rp(), q = nearRoute(x, z, 30);
            if (q.d === Infinity || q.d < C.pathWidthMin / 2 + 2.6 || q.d > C.pathWidthMin / 2 + 14) continue;
            const opts = PILE_MIX[regionAt(q.s)] || PILE_MIX['孤山'];
            let v = opts[Math.floor(u * opts.length)];
            if (v === 2) {
                const [ax, az] = layout.pointAt(q.s - 2), [bx, bz] = layout.pointAt(q.s + 2);
                if (Math.abs(bz - az) > 0.4 * Math.abs(bx - ax)) v = 3;
            }
            const R = K['leafPileT' + v].d / 2 * C.groundPrint.pileScale;
            if (wetFast(x, z) || wetFast(x + R, z) || wetFast(x - R, z) || wetFast(x, z + R) || wetFast(x, z - R)) continue;
            if (out.some(([px, pz])=>Math.hypot(px - x, pz - z) < 9)) continue;
            out.push([
                x,
                z,
                v
            ]);
        }
        pileCache.set(key, out);
        return out;
    }
    function updateTiles(x, z, budget) {
        const ri = Math.ceil(R_TILE / TILE), ci = Math.floor(x / TILE), cj = Math.floor(z / TILE), want = [];
        for(let di = -ri; di <= ri; di++)for(let dj = -ri; dj <= ri; dj++){
            const i = ci + di, j = cj + dj, d = Math.hypot((i + 0.5) * TILE - x, (j + 0.5) * TILE - z);
            if (d < R_TILE && !tiles.has(gk(i, j))) want.push([
                d,
                i,
                j
            ]);
        }
        want.sort((a, b)=>a[0] - b[0]);
        for (const [, i, j] of want.slice(0, budget)){
            const t = {
                i,
                j,
                mesh: null,
                ppu: 0,
                pend: 0
            };
            tiles.set(gk(i, j), t);
            const m = makeTile(i, j, t);
            if (m) t.mesh = m;
        }
        if (budget < 999) sharpenTiles(H.target.x, H.target.z, LG.sharpPerTick);
        if (tiles.size > KEEP_TILES) {
            const far = [
                ...tiles.values()
            ].map((t)=>[
                    Math.hypot((t.i + 0.5) * TILE - x, (t.j + 0.5) * TILE - z),
                    t
                ]).sort((a, b)=>b[0] - a[0]);
            for (const [d, t] of far.slice(0, tiles.size - KEEP_TILES)){
                if (d < R_TILE) break;
                tiles.delete(gk(t.i, t.j));
                t.dead = true;
                (t.qs || []).forEach((m)=>m && dropMesh(m));
                t.qs = [];
                if (t.mesh) dropMesh(t.mesh);
                t.mesh = null;
            }
        }
    }
    const BLD_VARIANTS = {
        teahouse: [
            0,
            1
        ],
        gardenWall: [
            0,
            2
        ],
        boat: [
            0,
            1,
            3,
            2
        ],
        stele: [
            0,
            1
        ],
        stoneLantern: [
            1,
            2
        ]
    };
    const WALL_USE = [
        0,
        2,
        3
    ], SET_ONLY = {
        gardenWall: [
            3
        ]
    };
    const setKey = (kind, v)=>kind + 'T' + v;
    const bldKey = (kind, n)=>kind + 'T' + (BLD_VARIANTS[kind] ? BLD_VARIANTS[kind][n % BLD_VARIANTS[kind].length] : n % 4);
    const [atlas, animals] = await Promise.all([
        loadAtlas('atlas', P2),
        loadAnimals(P2)
    ]);
    const K = kinds(H, PAL, {
        atlas,
        animals,
        legacy: false,
        c3: true,
        c3Skip: [
            'pavilion',
            'teahouse'
        ],
        c3Keep: {
            ...BLD_VARIANTS,
            gardenWall: [
                ...BLD_VARIANTS.gardenWall,
                ...SET_ONLY.gardenWall
            ]
        }
    });
    const printSeed = H.printSeed();
    const poleMats = [
        0,
        1,
        2,
        3
    ].flatMap((v)=>K['lampPostT' + v] ? [].concat(K['lampPostT' + v].mat) : []).filter((m)=>m.map);
    for (const m of poleMats)m.userData.nightDim = true;
    const LOOK = (()=>{
        const N = 48, LF = C.lakeFill, look = {}, sp = {}, SUB = 4;
        const ras = (pts, mir)=>{
            let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
            for (const [x, y] of pts){
                x0 = Math.min(x0, x);
                x1 = Math.max(x1, x);
                y0 = Math.min(y0, y);
                y1 = Math.max(y1, y);
            }
            const k = (N - 2) / Math.max(x1 - x0, y1 - y0, 1e-6), M = N * SUB, c = new Uint8Array(N * N), b = new Uint8Array(N * N), q = pts.map(([x, y])=>[
                    (1 + (mir ? x1 - x : x - x0) * k) * SUB,
                    (N - 1 - (y - y0) * k) * SUB
                ]);
            for(let j = 0; j < M; j++){
                const yy = j + 0.5, hit = [];
                for(let a = 0, z = q.length - 1; a < q.length; z = a++){
                    const [ax, ay] = q[z], [bx, by] = q[a];
                    if (ay <= yy !== by <= yy) hit.push([
                        ax + (yy - ay) / (by - ay) * (bx - ax),
                        by > ay ? 1 : -1
                    ]);
                }
                hit.sort((u, v)=>u[0] - v[0]);
                let w = 0;
                for(let n = 0; n + 1 < hit.length; n++){
                    w += hit[n][1];
                    if (w) for(let i = Math.max(0, Math.ceil(hit[n][0] - 0.5)); i < M && i + 0.5 < hit[n + 1][0]; i++)c[Math.floor(j / SUB) * N + Math.floor(i / SUB)]++;
                }
            }
            for(let n = 0; n < N * N; n++)b[n] = c[n] * 2 > SUB * SUB ? 1 : 0;
            return b;
        };
        const iou = (a, b)=>{
            let x = 0, u = 0;
            for(let n = 0; n < a.length; n++){
                x += a[n] & b[n];
                u += a[n] | b[n];
            }
            return u ? x / u : 0;
        };
        for (const k of Object.keys(K)){
            const m = k.match(/^(\w+?)T(\d+)$/);
            look[k] = k;
            if (m && K[k].pts && K[k].pts.length > 2) (sp[m[1]] = sp[m[1]] || []).push(k);
        }
        for (const ks of Object.values(sp)){
            const R = ks.map((k)=>[
                    ras(K[k].pts, false),
                    ras(K[k].pts, true)
                ]);
            for(let a = 0; a < ks.length; a++)for(let b = a + 1; b < ks.length; b++)if (Math.max(iou(R[a][0], R[b][0]), iou(R[a][0], R[b][1])) >= LF.lookIou) {
                const A = look[ks[a]], B = look[ks[b]];
                for (const k of ks)if (look[k] === B) look[k] = A;
            }
        }
        return look;
    })();
    const PAGED = !Q.has('nopages'), UNI = !Q.has('nouni');
    if (PAGED) packTextures(mapsOf(...Object.values(K).flatMap((d)=>[
            d.mat,
            d.second && d.second.materials,
            d.back && d.back.mat
        ])));
    {
        const seen = new Set(), up = (m)=>{
            for (const x of [].concat(m || []))for (const t of [
                x.map,
                x.normalMap,
                x.roughnessMap
            ])if (t && !seen.has(t)) {
                seen.add(t);
                H.renderer.initTexture(t);
            }
        };
        for (const Kd of Object.values(K)){
            up(Kd.mat);
            if (Kd.second) up(Kd.second.materials);
            if (Kd.back) up(Kd.back.mat);
        }
    }
    const LOW = /^(mound|chrys|taihu|fern|mossRock|boulder|furong)/;
    const ZONES = TR.zones.map((q)=>{
        const tr = q.mix.filter((m)=>!LOW.test(m)), cap = {};
        for (const m of new Set(tr))if (m !== 'willow') cap[m] = Math.max(TR.share.min, Math.min(TR.share.max, Math.round(tr.filter((a)=>a === m).length / tr.length * TR.share.fill)));
        return {
            ...q,
            cap
        };
    }), zoneAt = (s)=>ZONES.find((q)=>s >= q.from && s < q.to) || ZONES[ZONES.length - 1], mixAt = (s)=>zoneAt(s).mix;
    const CSC = C.cameraSideClear;
    const ROW = TR.row, rowAt = new Map(), rowStat = ZONES.map((q)=>({
            name: q.name,
            want: 0,
            ok: 0
        }));
    ZONES.forEach((zn, zi)=>zn.rows.forEach((R, ri)=>{
            const rn = P2.rng(7301 + zi * 31 + ri);
            for(let s = zn.from + R.phase, i = 0; s < zn.to; s += R.step, i++){
                const a = (rn() - 0.5) * 2 * ROW.along, b = (rn() - 0.5) * 2 * ROW.across, z = ROW.size[0] + rn() * (ROW.size[1] - ROW.size[0]);
                const at = (ds)=>{
                    const s1 = s + a + ds, [x, y] = layout.pointAt(s1), [x2, y2] = layout.pointAt(s1 + 1), l = Math.hypot(x2 - x, y2 - y) || 1, d = R.off + b;
                    return [
                        x - (y2 - y) / l * d,
                        y + (x2 - x) / l * d,
                        s1
                    ];
                };
                const [x, y] = at(0), k = gk(Math.floor(x / CH), Math.floor(y / CH));
                (rowAt.get(k) || rowAt.set(k, []).get(k)).push({
                    x,
                    z: y,
                    at,
                    k: R.kinds[i % R.kinds.length] + 'T' + (R.kinds.slice(0, i % R.kinds.length).filter((m)=>m === R.kinds[i % R.kinds.length]).length + Math.floor(i / R.kinds.length) * R.kinds.filter((m)=>m === R.kinds[i % R.kinds.length]).length) % 4,
                    i,
                    sc: z * (R.big || 1),
                    zi
                });
            }
        }));
    const rowFront = (q)=>q.side < 0 && q.d < Math.max(0, ...zoneAt(q.s).rows.map((R)=>R.off + ROW.clear));
    const ZONE_MIX = [
        {
            from: 1560,
            to: 1820,
            mix: '西岸园林'
        },
        {
            from: 2790,
            to: 2960,
            mix: '柳浪'
        }
    ];
    const mixRegion = (s)=>(ZONE_MIX.find((zn)=>s >= zn.from && s < zn.to) || {
            mix: regionAt(s)
        }).mix;
    const LM_FOOT = {
        scene: 9.5,
        building: 9.5,
        temple: 9.5,
        pagoda: 7,
        bridge: 3,
        gate: 5,
        stele: 3,
        santan: 3,
        rental: 9
    };
    const LAND_TREE = {
        d: 18,
        bias: 0.5
    };
    const SM = C.lakeFill.same, SAME_MAX = SM.max, SAME_R = SM.r, SAME_WIDE = SM.wide, SPECIES_MAX = SM.species, VAR_REG = new Map();
    const fillStat = {};
    const NEAR_FILL = C.lakeFill.nearFill;
    const SHORE_CLUSTER = {
        cell: 12,
        keep: 0.75,
        n: [
            2,
            4
        ],
        ring: [
            2.8,
            3.8
        ],
        scale: [
            1.0,
            1.25
        ]
    };
    const shoreOn = (s)=>{
        const c = Math.floor(s / SHORE_CLUSTER.cell);
        return (Math.imul(c, 2654435761) >>> 0) % 1000 / 1000 < SHORE_CLUSTER.keep;
    };
    const DENSITY = C.lakeFill.density;
    const DUCKS = {
        cell: C.lakeFill.ducks.cell,
        n: [
            2,
            3
        ],
        ring: [
            1.6,
            2.8
        ],
        turn: [
            0.08,
            0.2
        ]
    };
    const hardOf = (k)=>/^(taihu|boulder|mossRock)/.test(k) ? 1 : 0;
    const EDGE_ROW = {
        tries: 220,
        cap: 34,
        off: [
            6.0,
            7.6
        ],
        n: [
            3,
            4
        ],
        gap: [
            2.2,
            3.4
        ],
        jit: 1.5,
        size: [
            0.8,
            1.2
        ],
        keep: 0.7,
        cell: 10
    };
    const MID_GROUP = C.lakeFill.midGroup, CITY = C.lakeFill.city, FORE = C.lakeFill.fore;
    const GROUP = {
        p: 0.85,
        n: [
            2,
            4
        ],
        ring: [
            3.4,
            4.8
        ]
    };
    const GARDEN = {
        trees: [
            'bamboo',
            'osmanthus',
            'maple',
            'bamboo'
        ],
        side: 8.5,
        back: 4,
        fore: 3,
        rad: 2.6
    };
    const PILE_MIX = {
        孤山: [
            0,
            0,
            1,
            3
        ],
        北山街: [
            0,
            1,
            2,
            3
        ],
        西岸园林: [
            0,
            0,
            1,
            3
        ],
        苏堤: [
            3,
            3,
            0
        ],
        白堤: [
            3,
            3,
            0
        ],
        南岸: [
            0,
            0,
            1,
            3
        ],
        东岸城市边: [
            2,
            2,
            1,
            3
        ]
    };
    const ALL_REG = [
        '孤山',
        '北山街',
        '西岸园林',
        '苏堤',
        '南岸',
        '东岸城市边',
        '白堤'
    ];
    const PROP3C = {
        lampPost: {
            step: 26,
            jitter: 5,
            phase: 0,
            off: [
                4.9,
                5.8
            ],
            rad: 1.4,
            regions: ALL_REG.filter((r)=>r !== '西岸园林')
        },
        bench: {
            step: 64,
            jitter: 14,
            phase: 13,
            off: [
                5.4,
                6.6
            ],
            rad: 2.4,
            regions: ALL_REG
        },
        stoneLantern: {
            step: 70,
            jitter: 12,
            phase: 40,
            off: [
                6.0,
                7.4
            ],
            rad: 1.0,
            regions: [
                '孤山',
                '西岸园林',
                '南岸'
            ]
        },
        stele: {
            step: 260,
            jitter: 30,
            phase: 110,
            off: [
                6.6,
                7.4
            ],
            rad: 1.6,
            regions: [
                '孤山',
                '北山街',
                '苏堤',
                '南岸'
            ]
        }
    };
    const BENCH_LAMP_GAP = 4;
    const LAMP_TURN = 0.12;
    const LAMP_ARM = 0.45;
    const EXCL3C = 12;
    const GUIDE3C = {
        after: 8,
        off: 5.2,
        rad: 1.8,
        kinds: new Set([
            'scene',
            'building',
            'temple',
            'pagoda'
        ])
    };
    const ALONG_MIN = 4.5, ALONG_TALL = 5, TALL3C = new Set([
        'lampPost',
        'stele',
        'guidepost'
    ]);
    const BLD_EDGE = 9;
    const BUILD3C = {
        d: [
            9,
            15
        ],
        rad: 7,
        front: [
            5.5,
            3
        ],
        chance: {
            东岸城市边: 0.8,
            西岸园林: 0.8,
            柳浪: 0.9
        },
        chance0: 0.5,
        near: {
            after: [
                16,
                20,
                12,
                -8,
                -12
            ],
            off: 10
        },
        mix: {
            孤山: [
                'gardenWall',
                'teahouse'
            ],
            西岸园林: [
                'gardenWall',
                'gardenWall',
                'teahouse'
            ],
            北山街: [
                'gardenWall',
                'teahouse'
            ],
            南岸: [
                'gardenWall',
                'teahouse'
            ],
            东岸城市边: [
                'teahouse',
                'gardenWall'
            ],
            柳浪: [
                'gardenWall',
                'teahouse'
            ]
        }
    };
    const BOAT3C = C.lakeFill.boat3c;
    const LANTERN_PAIR = {
        regions: new Set([
            '孤山',
            '西岸园林',
            '南岸'
        ]),
        along: 4.5,
        toward: 4.5
    };
    const FLOAT_RE = new RegExp(LF.float.kinds), SWIM_RE = new RegExp(LF.float.swim.kinds), LEFT_RE = new RegExp(LF.float.swim.faceLeft), swimOf = (k)=>SWIM_RE.test(k) ? LF.float.swim.reach * C.heroHeight * (LEFT_RE.test(k) ? -1 : 1) : 0;
    const SWAY_T = LF.sway.kinds.map(([re, a])=>[
            new RegExp(re),
            a
        ]), swayOf = (k)=>{
        for (const [re, a] of SWAY_T)if (re.test(k)) return a;
        return 0;
    };
    H.windVary = true;
    const SWAY3C = 0;
    const DOCKQ = {
        overlap: 0.8,
        reach: 40,
        foot: 1.6
    };
    const DOCKS = (L.docks || []).map((d)=>{
        const [px, pz] = layout.pointAt(d.s), [ax, az] = layout.pointAt(d.s + 1), tl = Math.hypot(ax - px, az - pz) || 1, nx0 = -(az - pz) / tl, nz0 = (ax - px) / tl;
        let best = null;
        for (const e of [
            1,
            -1
        ])for(let k = 0; k < DOCKQ.reach; k += 0.5)if (wetFast(px + e * nx0 * k, pz + e * nz0 * k) && layout.inWater(px + e * nx0 * k, pz + e * nz0 * k)) {
            if (!best || k < best.k) best = {
                k,
                e
            };
            break;
        }
        if (!best) throw new Error(`码头 ${d.name}：路两侧 ${DOCKQ.reach} 单位内找不到湖水`);
        const nx = best.e * nx0, nz = best.e * nz0, c = best.k + DOCK.len / 2 - DOCKQ.overlap;
        const yaw = Math.atan2(-nx, -nz), bb = layout.cameraYawAt(d.s) * Math.PI / 180, away = -Math.cos(yaw) * Math.sin(bb) + Math.sin(yaw) * -Math.cos(bb);
        return {
            ...d,
            x: px + nx * c,
            z: pz + nz * c,
            yaw,
            shore: best.k,
            boatSide: away > 0 ? -1 : 1
        };
    });
    {
        const d = IC.dock, h = d.heading * Math.PI / 180, nx = -Math.cos(h), nz = -Math.sin(h);
        let k = -6;
        while(k < 30 && !(wetFast(d.at[0] + nx * k, d.at[1] + nz * k) && layout.inWater(d.at[0] + nx * k, d.at[1] + nz * k)))k += 0.5;
        if (k >= 30) throw new Error(`码头 ${d.name}：往外 30 单位内找不到湖水`);
        const c = k + DOCK.len / 2 - DOCKQ.overlap;
        DOCKS.push({
            id: d.id,
            name: d.name,
            ferry: true,
            isle: true,
            x: d.at[0] + nx * c,
            z: d.at[1] + nz * c,
            yaw: Math.atan2(-nx, -nz),
            shore: 0,
            boatSide: d.boatSide
        });
    }
    const RENTAL_OFF = 0.8;
    const BENCH = C.lakeFill.bench;
    const QUAYP = {
        back: 3.0,
        path: 1.0
    };
    const QUAYQ = {
        ds: 1,
        ranges: [
            [
                2580,
                2760
            ],
            [
                2960,
                4285
            ]
        ],
        reach: 30,
        minRoute: 3
    };
    const QUAYS = (()=>{
        const out = [];
        const shore0 = (s)=>{
            const [px, pz] = layout.pointAt(s), [ax, az] = layout.pointAt(s + 1), tl = Math.hypot(ax - px, az - pz) || 1, nx = -(az - pz) / tl, nz = (ax - px) / tl;
            for(let k = 0; k < QUAYQ.reach; k += 0.5)for (const e of [
                1,
                -1
            ])if (wetFast(px + e * nx * k, pz + e * nz * k) && layout.inWater(px + e * nx * k, pz + e * nz * k)) {
                let a = Math.max(0, k - 0.5), b = k;
                for(let it = 0; it < 12; it++){
                    const m = (a + b) / 2;
                    if (layout.inWater(px + e * nx * m, pz + e * nz * m)) b = m;
                    else a = m;
                }
                return {
                    x: px + e * nx * b,
                    z: pz + e * nz * b,
                    wx: e * nx,
                    wz: e * nz,
                    d: b
                };
            }
            return null;
        };
        const SH = new Map(), shoreAt = (s)=>{
            const i = Math.floor(s / QUAYQ.ds), get = (j)=>{
                if (!SH.has(j)) SH.set(j, shore0(j * QUAYQ.ds));
                return SH.get(j);
            }, A = get(i), B = get(i + 1);
            if (!A || !B) return A || B;
            const t = s / QUAYQ.ds - i, m = (u, v)=>u + (v - u) * t;
            return {
                x: m(A.x, B.x),
                z: m(A.z, B.z),
                wx: m(A.wx, B.wx),
                wz: m(A.wz, B.wz),
                d: m(A.d, B.d)
            };
        };
        for (const [s0, s1] of QUAYQ.ranges){
            let s = s0, P = shoreAt(s);
            const pts = [];
            while(P && s < s1){
                pts.push(P);
                const dist = (t)=>{
                    const Q = shoreAt(t);
                    return Q ? Math.hypot(Q.x - P.x, Q.z - P.z) - QUAY.len : 1;
                };
                let a = s, b = s + 1;
                while(dist(b) < 0 && b < s + 40){
                    a = b;
                    b += 1;
                }
                for(let it = 0; it < 20; it++){
                    const m = (a + b) / 2;
                    if (dist(m) < 0) a = m;
                    else b = m;
                }
                const Q = shoreAt(b);
                if (!Q || b > s1) break;
                s = b;
                P = Q;
            }
            if (P) pts.push(P);
            const J = pts.map((p, i)=>({
                    ...p,
                    x: p.x + p.wx * (i % 2 ? 1 : -1) * QUAY.zig,
                    z: p.z + p.wz * (i % 2 ? 1 : -1) * QUAY.zig
                }));
            let want = false;
            const run = [];
            for(let k = 0; k + 1 < J.length; k++){
                const A = J[k], B = J[k + 1], L = Math.hypot(B.x - A.x, B.z - A.z) || 1;
                let tx = (B.x - A.x) / L, tz = (B.z - A.z) / L;
                const wx = (A.wx + B.wx) / 2, wz = (A.wz + B.wz) / 2;
                if (tz * wx - tx * wz > 0) {
                    tx = -tx;
                    tz = -tz;
                }
                const off = QUAY.d / 2 + 0.1, cx = (A.x + B.x) / 2 - wx * off, cz = (A.z + B.z) / 2 - wz * off;
                if (!(Math.min(pts[k].d, pts[k + 1].d) > QUAY.d + QUAYQ.minRoute)) {
                    run.push(null);
                    continue;
                }
                const wet = [
                    -QUAY.stairW / 2,
                    0,
                    QUAY.stairW / 2
                ].every((lz)=>[
                        0.8,
                        1.6
                    ].every((o)=>layout.inWater(cx + wx * (off + o) + tx * lz, cz + wz * (off + o) + tz * lz)));
                if (k % QUAY.stairsEvery === 5) want = true;
                const e = {
                    k: out.length,
                    x: cx,
                    z: cz,
                    yaw: Math.atan2(tx, tz),
                    v: want && wet ? 1 : 0,
                    tx,
                    tz,
                    turn: 0,
                    bollard: k % 2 === 0,
                    prop: k % 2 ? 'bench' : 'willow',
                    wx,
                    wz,
                    A: [
                        A.x - wx * 0.1,
                        A.z - wz * 0.1
                    ],
                    B: [
                        B.x - wx * 0.1,
                        B.z - wz * 0.1
                    ]
                };
                out.push(e);
                run.push(e);
                if (want && wet) want = false;
            }
            for(let k = 0; k + 1 < run.length; k++)if (run[k] && run[k + 1]) {
                let d = run[k + 1].yaw - run[k].yaw;
                while(d > Math.PI)d -= 2 * Math.PI;
                while(d < -Math.PI)d += 2 * Math.PI;
                run[k].turn = d;
                run[k + 1].turnIn = d;
            }
        }
        return out;
    })();
    {
        const runs = [];
        let cur = null;
        for (const e of QUAYS){
            if (cur && cur.length < 8 && Math.hypot(cur[cur.length - 1].B[0] - e.A[0], cur[cur.length - 1].B[1] - e.A[1]) < 0.05) cur.push(e);
            else runs.push(cur = [
                e
            ]);
        }
        const W = QUAY.apron, mat = waterTinted(apronMat(WATER[2]), 'lakeApronWaterTint'), nrm = (e)=>{
            const a = [
                -e.tz,
                e.tx
            ];
            return a[0] * e.wx + a[1] * e.wz > 0 ? a : [
                -a[0],
                -a[1]
            ];
        };
        const joins = (a, b)=>a && b && Math.hypot(a.B[0] - b.A[0], a.B[1] - b.A[1]) < 0.05;
        runs.forEach((r, ri)=>{
            const P = [], pos = [], uv = [], idx = [];
            let v = 0;
            const before = joins(runs[ri - 1]?.at(-1), r[0]) ? runs[ri - 1].at(-1) : r[0], after = joins(r.at(-1), runs[ri + 1]?.[0]) ? runs[ri + 1][0] : r.at(-1);
            for(let i = 0; i <= r.length; i++){
                const e0 = i ? r[i - 1] : before, e1 = i < r.length ? r[i] : after, p = i < r.length ? e1.A : e0.B, n0 = nrm(e0), n1 = nrm(e1);
                let mx = n0[0] + n1[0], mz = n0[1] + n1[1];
                const ml = Math.hypot(mx, mz) || 1;
                mx /= ml;
                mz /= ml;
                const sc = 1 / Math.max(0.5, mx * n1[0] + mz * n1[1]);
                if (i) v += Math.hypot(p[0] - P[P.length - 1][0], p[1] - P[P.length - 1][1]) / W;
                P.push(p);
                pos.push(p[0], 0.02, p[1], p[0] + mx * W * sc, 0.02, p[1] + mz * W * sc);
                uv.push(0, v, 1, v);
                if (i) {
                    const b = (i - 1) * 2;
                    idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
                }
            }
            const g = new THREE.BufferGeometry();
            g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
            g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
            g.setIndex(idx);
            g.computeVertexNormals();
            const nm = g.attributes.normal;
            for(let i = 0; i < nm.count; i++)if (nm.getY(i) < 0) {
                idx.reverse();
                g.setIndex(idx);
                g.computeVertexNormals();
                break;
            }
            const m = new THREE.Mesh(g, mat);
            m.receiveShadow = true;
            m.renderOrder = -1;
            H.scene.add(m);
        });
    }
    const LM_SETS = {
        gushan: [
            [
                'kiosk',
                1,
                0,
                0.5,
                1.4
            ]
        ],
        xilingyinshe: [
            [
                'gardenWall',
                3,
                0,
                0,
                1
            ],
            [
                'stele',
                1,
                5.4,
                1.7,
                1
            ]
        ],
        yuemiao: [
            [
                'gardenWall',
                0,
                -8,
                2.5,
                1.1
            ],
            [
                'gardenWall',
                2,
                8,
                2.5,
                1.1
            ],
            [
                'stele',
                0,
                -4.5,
                -3,
                1.1
            ],
            [
                'stoneLantern',
                2,
                4,
                -3,
                1
            ]
        ],
        huagang: [
            [
                'koiPond',
                0,
                0,
                0,
                1
            ],
            [
                'stele',
                1,
                -5,
                5.6,
                1.1
            ],
            [
                'gardenWall',
                0,
                2.6,
                8.6,
                1.1
            ]
        ],
        beishan: [
            [
                'teahouse',
                0,
                0,
                0,
                0.95
            ],
            [
                'teahouse',
                1,
                1.5,
                9.5,
                0.95
            ],
            [
                'stoneLantern',
                1,
                -4.8,
                -1,
                1
            ]
        ],
        sudichunxiao: [
            [
                'stele',
                0,
                0,
                0,
                1.3
            ]
        ],
        duanqiao: [
            [
                'kiosk',
                0,
                0,
                0,
                1
            ]
        ]
    };
    const KIOSK = {
        ds: [
            4,
            7,
            10,
            13
        ],
        back: 1.6
    }, SPAN_PF = {
        sudi_north: 4,
        sudi_south: 4,
        yuemiao: 5
    }, SPANF = {
        reach: 24,
        step: 1.5,
        wet: 0.6,
        clear: 0.35,
        foot: 1.1
    }, SPANX = new Map();
    const LMS = {
        back: 1.2,
        tries: 24,
        gap: 1,
        hw: {
            teahouse: 4.0,
            gardenWall: 4,
            paifang: 4,
            stele: 0.8,
            stoneLantern: 0.5,
            koiPond: KOI_POND.w / 2,
            kiosk: 4
        },
        hd: {
            teahouse: 3.2,
            gardenWall: 0.5,
            paifang: 0.7,
            stele: 0.5,
            stoneLantern: 0.5,
            koiPond: KOI_POND.d / 2,
            kiosk: 1.8
        },
        h: {
            teahouse: 9,
            gardenWall: 5,
            paifang: 8.5,
            stele: 5,
            stoneLantern: 3,
            koiPond: 1.5,
            kiosk: 9
        },
        foot: {
            teahouse: 4.6,
            gardenWall: 4.6,
            paifang: 4.6,
            stele: 2,
            stoneLantern: 1.5,
            koiPond: KOI_POND.w / 2 + 0.5,
            kiosk: 4.4
        }
    };
    const FRAME_FIT = {
        band: {
            c: -0.2,
            h: 0.45,
            w: 0.6
        },
        refs: [
            -13.5,
            -10,
            -6.5
        ],
        startRefs: [
            0,
            4,
            8
        ],
        lim: 0.86,
        slide: [
            0,
            3,
            -3,
            6,
            -6,
            9,
            -9,
            12,
            -12,
            15,
            -15,
            18,
            -18,
            21,
            -21,
            24,
            -24,
            27,
            -27,
            30,
            -30,
            33,
            -33,
            36,
            -36
        ],
        slideCost: 0.03,
        farSide: 0.3,
        eave: 1.5,
        headroom: 1.25
    };
    const DEG = Math.PI / 180, viewCams = new Map(), _fv = new THREE.Vector3();
    const walkShift = (s)=>{
        const A = CW && CW.samples;
        if (!A || !A.length) return [
            0,
            0
        ];
        let lo = 0, hi = A.length - 1;
        if (s <= A[0][0]) return [
            A[0][1],
            A[0][2]
        ];
        if (s >= A[hi][0]) return [
            A[hi][1],
            A[hi][2]
        ];
        while(hi - lo > 1){
            const m = lo + hi >> 1;
            if (A[m][0] <= s) lo = m;
            else hi = m;
        }
        const t = (s - A[lo][0]) / (A[hi][0] - A[lo][0] || 1);
        return [
            A[lo][1] + (A[hi][1] - A[lo][1]) * t,
            A[lo][2] + (A[hi][2] - A[lo][2]) * t
        ];
    };
    let FORE_PTS = null;
    const forePts = ()=>FORE_PTS || (FORE_PTS = (()=>{
            const out = [], v = new THREE.Vector3(), F = C.lakeFill.fore;
            for(let s = F.every / 2, i = 0; s < layout.length; s += F.every, i++){
                const c = viewCam(s);
                viewCams.delete(s);
                for (const nx of F.ndcX){
                    v.set(i % 2 ? -nx : nx, F.ndcY, 0.5).unproject(c).sub(c.position).normalize();
                    if (v.y > -1e-3) continue;
                    const t = -c.position.y / v.y, P = [
                        c.position.x + v.x * t,
                        c.position.z + v.z * t
                    ];
                    if (F.hold.every((ds)=>{
                        const s2 = s + ds;
                        if (s2 < 0 || s2 > layout.length) return true;
                        const c2 = viewCam(s2);
                        viewCams.delete(s2);
                        v.set(P[0], 0, P[1]).project(c2);
                        return Math.abs(v.x) > 1 || v.y > 1 || v.y < F.keepY;
                    })) out.push(P);
                }
            }
            return out;
        })());
    const planCam = ()=>{
        const c = H.camera.clone();
        c.fov = C.camera.fov;
        c.aspect = 16 / 9;
        c.updateProjectionMatrix();
        return c;
    };
    const viewCam = (s, walk = true)=>{
        const key = walk ? s : 'still' + s;
        let c = viewCams.get(key);
        if (c) return c;
        c = planCam();
        const [hx, hz] = layout.pointAt(s), b = layout.cameraYawAt(s) * DEG, { left, fwd } = L.camera.follow, kd = C.camera.distance / 66, pit = C.camera.pitch * DEG, dist = C.camera.distance, [wr, wf] = walk ? walkShift(s) : [
            0,
            0
        ];
        const tx = hx + (-Math.cos(b) * left + Math.sin(b) * fwd) * kd + Math.cos(b) * wr + Math.sin(b) * wf, tz = hz + (-Math.sin(b) * left - Math.cos(b) * fwd) * kd + Math.sin(b) * wr - Math.cos(b) * wf, ty = L.camera.targetHeight;
        c.position.set(tx - Math.sin(b) * Math.cos(pit) * dist, ty + Math.sin(pit) * dist, tz + Math.cos(b) * Math.cos(pit) * dist);
        c.lookAt(tx, ty, tz);
        c.updateMatrixWorld();
        viewCams.set(key, c);
        return c;
    };
    const fitCost = (lmS, pts, band = null)=>{
        let cost = 0;
        for (const d of FRAME_FIT.refs){
            const c = lmS < -FRAME_FIT.refs[0] ? viewCam(FRAME_FIT.startRefs[FRAME_FIT.refs.indexOf(d)]) : viewCam(lmS + d);
            for (const [x, y, z] of pts){
                _fv.set(x, y, z).project(c);
                cost += Math.max(0, Math.abs(_fv.x) - FRAME_FIT.lim) + Math.max(0, Math.abs(_fv.y) - FRAME_FIT.lim) + (band ? band.w * Math.max(0, Math.abs(_fv.y - band.c) - band.h) : 0);
            }
        }
        return cost;
    };
    const fitLog = new Map();
    const slideFit = (lmS, at, ptsOf, sides = [
        1
    ])=>{
        let best = null;
        const lg = [];
        fitLog.set(Math.round(lmS), lg);
        for (const sd of sides)for (const d of FRAME_FIT.slide){
            const p = at(lmS + d, sd);
            lg.push([
                sd * d,
                p ? +fitCost(lmS, ptsOf(p)).toFixed(2) : null
            ]);
            if (!p) continue;
            const c = fitCost(lmS, ptsOf(p)) + Math.abs(d) * FRAME_FIT.slideCost + (sd < 0 ? FRAME_FIT.farSide : 0);
            if (!best || c < best.c - 1e-6) best = {
                p,
                c,
                d,
                sd
            };
            if (c < 1e-6) return best;
        }
        return best;
    };
    const GRID = {
        coarse: 3,
        top: 3,
        r: [
            -30,
            13.5
        ],
        f: [
            1.5,
            33
        ],
        step: 1.5,
        at: [
            -7,
            13
        ],
        jingciAhead: 12,
        ahead3: {},
        pondAt: [
            -16,
            9
        ],
        pref: 0.006,
        dock: 9
    };
    const gridFit = (lmS, make, ptsOf, at = GRID.at, band = null)=>{
        const s0 = lmS < 15 ? 5 : lmS - 10, [hx, hz] = layout.pointAt(s0), b = layout.cameraYawAt(s0) * DEG, rxv = Math.cos(b), rzv = Math.sin(b), fxv = Math.sin(b), fzv = -Math.cos(b), [wr, wf] = walkShift(s0);
        let best = null;
        const nf = Math.floor((GRID.f[1] - GRID.f[0]) / GRID.step) + 1, nr = Math.floor((GRID.r[1] - GRID.r[0]) / GRID.step) + 1, done = new Map();
        const tryCell = (i, j)=>{
            if (i < 0 || j < 0 || i >= nf || j >= nr) return null;
            const key = i * 1000 + j;
            if (done.has(key)) return done.get(key);
            const f = GRID.f[0] + i * GRID.step, r = GRID.r[0] + j * GRID.step, p = make(hx + rxv * (r + wr) + fxv * (f + wf), hz + rzv * (r + wr) + fzv * (f + wf));
            const e = p ? {
                p,
                c: fitCost(lmS, ptsOf(p), band) + GRID.pref * Math.hypot(r - at[0], f - at[1]),
                d: 0,
                i,
                j
            } : null;
            done.set(key, e);
            if (e && (!best || e.c < best.c)) best = e;
            return e;
        };
        const co = GRID.coarse, tops = [];
        for(let i = co >> 1; i < nf; i += co)for(let j = co >> 1; j < nr; j += co){
            const e = tryCell(i, j);
            if (e) tops.push(e);
        }
        if (!tops.length) {
            for(let i = 0; i < nf; i++)for(let j = 0; j < nr; j++)tryCell(i, j);
            return best;
        }
        tops.sort((a, b)=>a.c - b.c);
        for (const t of tops.slice(0, GRID.top))for(let di = 1 - co; di < co; di++)for(let dj = 1 - co; dj < co; dj++)tryCell(t.i + di, t.j + dj);
        return best;
    };
    const freeAt = (x, z, r, self)=>!lmFoot.some(([ex, ez, er])=>!(self && ex === self[0] && ez === self[1]) && Math.hypot(ex - x, ez - z) < er + r) && !DOCKS.some((dk)=>Math.hypot(dk.x - x, dk.z - z) < GRID.dock + r);
    const boxPts = (cs, top)=>cs.flatMap(([x, z])=>[
                [
                    x,
                    0,
                    z
                ],
                [
                    x,
                    top,
                    z
                ]
            ]);
    const lmAt = new Map();
    const PUT3 = {
        quyuan: hexPavilionHeight,
        liulang: ()=>CORRIDOR.willow.h,
        qianwangci: qianwangHeight,
        yongjin: yongjinHeight
    };
    const quayProp = (qy)=>qy.prop === 'willow' ? 'willowT' + (qy.k >> 1) % 4 : bldKey('bench', qy.k >> 1);
    const EXTRA_VARS = QUAYS.filter((qy)=>!qy.v).map((qy)=>[
            qy.x - qy.wx * QUAYP.back,
            qy.z - qy.wz * QUAYP.back,
            0,
            0,
            '',
            quayProp(qy)
        ]);
    const lmFoot = [
        ...L.landmarks.filter((lm)=>!LM_SETS[lm.id] && SPAN_PF[lm.id] == null).map((lm)=>[
                lm.pos[0],
                lm.pos[1],
                LM_FOOT[lm.kind] ?? 6,
                lm.id
            ]),
        ...(L.santan || []).map((t)=>[
                t.pos[0],
                t.pos[1],
                LM_FOOT.santan
            ]),
        ...(L.rentals || []).flatMap((rt)=>[
                [
                    rt.pos[0],
                    rt.pos[1],
                    LM_FOOT.rental
                ],
                [
                    ...layout.pointAt(rt.s),
                    LM_FOOT.rental
                ]
            ])
    ];
    const LM3E = {
        back: 3,
        gap: 1.5,
        towerBack: 1.5,
        shore: [
            3,
            40
        ],
        in: 0.6,
        foot: 2
    }, LMX = new Map();
    const LM3E3 = {
        back: 2.2,
        clear: 1.2,
        tries: 14,
        foot: 1.5,
        pondGap: 0.8,
        ponds: C.lakeFill.quyuanPonds.n,
        pondEvery: C.lakeFill.quyuanPonds.every,
        ahead: 20,
        fountainOut: C.lakeFill.fountain.out,
        fountainFocus: C.lakeFill.fountain.focus,
        crowdOff: 5.0,
        crowdEdge: 3.8,
        duckGap: 7
    };
    const EXT3 = {
        quyuan: [
            QY_PAV.roof.r + 0.6,
            QY_PAV.roof.r + 0.6,
            QY_PAV.roof.r + 0.6
        ],
        liulang: [
            CORRIDOR.hd + 1.2,
            CORRIDOR.hd + CORRIDOR.willow.dz + CORRIDOR.willow.r,
            CORRIDOR.hl + CORRIDOR.willow.out + CORRIDOR.willow.r
        ],
        qianwangci: [
            QIANWANG.gate.z + 1.2,
            QIANWANG.base.hd + 0.8,
            QIANWANG.lamp.x + 1
        ],
        yongjin: [
            YONGJIN.hd + 1,
            YONGJIN.hd + 1,
            YONGJIN.hw + 0.4
        ]
    };
    const ALONG3 = new Set([
        'liulang'
    ]);
    prof.place0 = performance.now();
    for (const lm of L.landmarks){
        const [rx, rz] = layout.pointAt(lm.s), [ax, az] = layout.pointAt(lm.s + 2), tl = Math.hypot(ax - rx, az - rz) || 1, camY = (360 - layout.cameraYawAt(lm.s)) * Math.PI / 180 + Math.PI / 2;
        if (lm.id === 'jingci') {
            const dl = Math.hypot(lm.pos[0] - rx, lm.pos[1] - rz) || 1, nx = (lm.pos[0] - rx) / dl, nz = (lm.pos[1] - rz) / dl, B = JINGCI.base, T = BELLTOWER.base;
            const off = C.pathWidthMin / 2 + LM3E.back + Math.hypot(B.hw, B.hd) * 0.75, lat = B.hw + T.hw + LM3E.gap, b = layout.cameraYawAt(lm.s) * DEG, rxv = Math.cos(b), rzv = Math.sin(b), fxv = Math.sin(b), fzv = -Math.cos(b);
            const okBox = (cx, cz, hw, hd)=>[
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
                        1
                    ],
                    [
                        -1,
                        -1
                    ],
                    [
                        0,
                        0
                    ]
                ].every(([a, c])=>{
                    const ux = cx + rxv * a * hw + fxv * c * hd, uz = cz + rzv * a * hw + fzv * c * hd;
                    return !wetFast(ux, uz) && nearRoute(ux, uz, 60).d > C.pathWidthMin / 2 + LMS.gap;
                });
            const make = (hx, hz)=>{
                if (!okBox(hx, hz, B.hw, B.hd) || !freeAt(hx, hz, B.hw, lm.pos)) return null;
                const cand = [
                    1,
                    -1
                ].map((sg)=>[
                        hx + rxv * sg * lat + fxv * LM3E.towerBack,
                        hz + rzv * sg * lat + fzv * LM3E.towerBack
                    ]).filter((c)=>okBox(c[0], c[1], T.hw, T.hd)).sort((a, c)=>fitCost(lm.s, boxPts([
                        a
                    ], bellTowerHeight())) - fitCost(lm.s, boxPts([
                        c
                    ], bellTowerHeight())))[0];
                return cand ? [
                    hx,
                    hz,
                    cand
                ] : null;
            };
            const rect = (cx, cz, hw, hd)=>[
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
                        1
                    ],
                    [
                        -1,
                        -1
                    ]
                ].map(([a, c])=>[
                        cx + rxv * a * hw + fxv * c * hd,
                        cz + rzv * a * hw + fzv * c * hd
                    ]);
            const best = gridFit(lm.s + GRID.jingciAhead, make, (p)=>[
                    ...boxPts(rect(p[0], p[1], B.hw + FRAME_FIT.eave, B.hd + FRAME_FIT.eave), jingciHeight()),
                    ...boxPts(rect(p[2][0], p[2][1], T.hw + FRAME_FIT.eave, T.hd + FRAME_FIT.eave), bellTowerHeight())
                ]);
            if (!best) throw new Error('净慈寺：画面里找不到放大殿和钟楼的位置');
            const [hx, hz, cand] = best.p;
            const foot = [
                [
                    hx,
                    hz,
                    Math.hypot(B.hw, B.hd) + LM3E.foot
                ],
                [
                    cand[0],
                    cand[1],
                    Math.hypot(T.hw, T.hd) + LM3E.foot
                ]
            ];
            LMX.set(lm.id, {
                hall: [
                    hx,
                    hz
                ],
                tower: cand,
                yaw: camY,
                foot,
                slid: best.d || 0
            });
            lmFoot.push(...foot);
            lmAt.set(lm.id, [
                hx,
                hz
            ]);
        }
        if (EXT3[lm.id]) {
            const [F, Bk, hw] = EXT3[lm.id], dl = Math.hypot(lm.pos[0] - rx, lm.pos[1] - rz) || 1, nx = (lm.pos[0] - rx) / dl, nz = (lm.pos[1] - rz) / dl, pY = ALONG3.has(lm.id) ? Math.atan2(-nz, nx) : camY, fx = -Math.cos(pY), fz = Math.sin(pY), sx = Math.sin(pY), sz = Math.cos(pY);
            const fu = -(fx * nx + fz * nz), reach = Math.max(F * fu, -Bk * fu) + hw * Math.abs(sx * nx + sz * nz);
            const corners = (px, pz)=>[
                    [
                        F,
                        hw
                    ],
                    [
                        F,
                        -hw
                    ],
                    [
                        -Bk,
                        hw
                    ],
                    [
                        -Bk,
                        -hw
                    ],
                    [
                        F,
                        0
                    ]
                ].map(([a, b])=>[
                        px + fx * a + sx * b,
                        pz + fz * a + sz * b
                    ]);
            const at = (sA)=>{
                const [qx, qz] = layout.pointAt(sA);
                let off = C.pathWidthMin / 2 + LM3E3.back + reach;
                for(let t = 0; t < LM3E3.tries; t++, off += 1.5){
                    const px = qx + nx * off, pz = qz + nz * off;
                    if (corners(px, pz).every(([cx, cz])=>!wetFast(cx, cz) && nearRoute(cx, cz, 40).d > C.pathWidthMin / 2 + LM3E3.clear)) return [
                        px,
                        pz
                    ];
                }
                return sA === lm.s ? [
                    qx + nx * off,
                    qz + nz * off
                ] : null;
            };
            const LPD = C.lakeFill.landPond, pw2 = KOI_POND.lotus.w / 2, pd2 = KOI_POND.lotus.d / 2, plat = QY_PAV.roof.r + pw2 + LPD.gap, pback = QY_PAV.roof.r + pd2 + LPD.gap;
            const pondOpts = lm.id === 'quyuan' ? [
                [
                    LPD.shift,
                    plat
                ],
                [
                    LPD.shift,
                    -plat
                ],
                [
                    0,
                    plat
                ],
                [
                    0,
                    -plat
                ],
                [
                    2 * LPD.shift,
                    plat
                ],
                [
                    2 * LPD.shift,
                    -plat
                ],
                [
                    pback,
                    0
                ],
                [
                    pback,
                    pw2 / 2
                ],
                [
                    pback,
                    -pw2 / 2
                ]
            ] : null;
            const pcAt = (px, pz, a, b)=>[
                    px + fx * a + sx * b,
                    pz + fz * a + sz * b
                ], pcsOf = (c)=>[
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
                        1
                    ],
                    [
                        -1,
                        -1
                    ],
                    [
                        0,
                        0
                    ]
                ].map(([u, v])=>[
                        c[0] + fx * u * pd2 + sx * v * pw2,
                        c[1] + fz * u * pd2 + sz * v * pw2
                    ]);
            const pondOk = (c)=>pcsOf(c).every(([x, z])=>!wetFast(x, z) && nearRoute(x, z, 40).d > C.pathWidthMin / 2 + LPD.clear);
            const make3 = (px, pz)=>{
                if (!(corners(px, pz).every(([cx, cz])=>!wetFast(cx, cz) && nearRoute(cx, cz, 40).d > C.pathWidthMin / 2 + LM3E3.clear) && freeAt(px, pz, hw, lm.pos))) return null;
                if (!pondOpts) return [
                    px,
                    pz
                ];
                const ps = pondOpts.map(([a, b])=>pcAt(px, pz, a, b)).filter(pondOk).sort((c1, c2)=>fitCost(lm.s, boxPts(pcsOf(c1), 2), FRAME_FIT.band) - fitCost(lm.s, boxPts(pcsOf(c2), 2), FRAME_FIT.band));
                return ps.length ? [
                    px,
                    pz,
                    ps[0]
                ] : null;
            };
            const pts3 = (p)=>[
                    ...boxPts(corners(p[0], p[1]), PUT3[lm.id]() * FRAME_FIT.headroom),
                    ...p[2] ? boxPts(pcsOf(p[2]), 2) : []
                ];
            const best = gridFit(lm.s + (GRID.ahead3[lm.id] || 0), make3, pts3, GRID.at, pondOpts ? FRAME_FIT.band : null) || slideFit(lm.s, at, (p)=>boxPts(corners(p[0], p[1]), PUT3[lm.id]() * FRAME_FIT.headroom)), [px, pz] = best.p;
            lmAt.set(lm.id, [
                px,
                pz
            ]);
            const X = {
                k3: true,
                at: [
                    px,
                    pz
                ],
                yaw: pY,
                slid: best.d,
                foot: (()=>{
                    const r = (F + Bk) / 2 + LM3E3.foot, c = (F - Bk) / 2, n = Math.max(1, Math.ceil(2 * hw / r)), out = [];
                    for(let i = 0; i <= n; i++){
                        const b = -hw + 2 * hw * i / n;
                        out.push([
                            px + fx * c + sx * b,
                            pz + fz * c + sz * b,
                            r
                        ]);
                    }
                    return out;
                })()
            };
            LMX.set(lm.id, X);
            lmFoot.push(...X.foot);
            if (lm.id === 'quyuan') {
                const cand = best.p[2] ? [
                    best.p[2]
                ] : pondOpts.map(([a, b])=>pcAt(px, pz, a, b)).filter(pondOk).sort((c1, c2)=>fitCost(lm.s, boxPts(pcsOf(c1), 2)) - fitCost(lm.s, boxPts(pcsOf(c2), 2))), hw2 = pw2, hd2 = pd2;
                if (cand.length) {
                    const c = cand[0];
                    X.landPond = [
                        c[0],
                        c[1],
                        pY
                    ];
                    lmAt.set(lm.id, [
                        px + (c[0] - px) * LPD.focus,
                        pz + (c[1] - pz) * LPD.focus
                    ]);
                    for (const b of [
                        -hw2 / 2,
                        hw2 / 2
                    ])lmFoot.push([
                        c[0] + sx * b,
                        c[1] + sz * b,
                        hd2 + LPD.foot
                    ]);
                }
            }
            if (lm.id === 'quyuan' && ZIGS) {
                X.ponds = [];
                const hw2 = LOTUS_POND.w / 2, hd2 = LOTUS_POND.d / 2, d = DECK_W / 2 + LM3E3.pondGap + hd2, N = ZIGS.segs.length;
                for(let k = 1, last = -9; k < N - 1 && X.ponds.length < LM3E3.ponds; k++){
                    if (k - last < LM3E3.pondEvery) continue;
                    const sg = ZIGS.segs[k], tx = Math.sin(sg.yaw), tz = Math.cos(sg.yaw);
                    for (const [sd, al, ot] of (k % 2 ? [
                        1,
                        -1
                    ] : [
                        -1,
                        1
                    ]).flatMap((e)=>C.lakeFill.quyuanPonds.shift.map(([a, o])=>[
                                e,
                                a,
                                o
                            ]))){
                        const cx = sg.x + tx * al + tz * (d + ot) * sd, cz = sg.z + tz * al - tx * (d + ot) * sd;
                        if (X.ponds.some((q)=>Math.hypot(q[0] - cx, q[1] - cz) < C.lakeFill.quyuanPonds.gap)) continue;
                        if ([
                            [
                                0,
                                0
                            ],
                            [
                                hw2,
                                hd2
                            ],
                            [
                                hw2,
                                -hd2
                            ],
                            [
                                -hw2,
                                hd2
                            ],
                            [
                                -hw2,
                                -hd2
                            ]
                        ].every(([a, b])=>wetFast(cx + tx * a + tz * b, cz + tz * a - tx * b))) {
                            X.ponds.push([
                                cx,
                                cz,
                                sg.yaw,
                                {
                                    near: (tx * Math.sin(camY) + tz * Math.cos(camY)) * sd < 0 ? -sd : 0,
                                    face: camY - sg.yaw
                                }
                            ]);
                            last = k;
                            for (const a of [
                                -hw2 / 2,
                                hw2 / 2
                            ])lmFoot.push([
                                cx + tx * a,
                                cz + tz * a,
                                hd2 + 1
                            ]);
                            break;
                        }
                    }
                }
            }
        }
        if (SPAN_PF[lm.id] != null) {
            const v = SPAN_PF[lm.id], B = build3c(PAL, 'paifang', v), xs = B.span.cols.map((c)=>c * B.k), pw = B.span.plinth * B.k + SPANF.wet, inner = (Math.abs(B.span.cols[1]) - B.span.cw / 2) * B.k;
            let got = null;
            for(let i = 0; !got && i <= 2 * SPANF.reach / SPANF.step; i++){
                const sA = lm.s + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * SPANF.step, [qx, qz] = layout.pointAt(sA), [bx, bz] = layout.pointAt(sA - 2), [fx, fz] = layout.pointAt(sA + 2), tl2 = Math.hypot(fx - bx, fz - bz) || 1, tx = (fx - bx) / tl2, tz = (fz - bz) / tl2;
                const cols = xs.map((c)=>[
                        qx + tz * c,
                        qz - tx * c
                    ]);
                if (cols.every(([cx, cz])=>[
                        [
                            0,
                            0
                        ],
                        [
                            pw,
                            0
                        ],
                        [
                            -pw,
                            0
                        ],
                        [
                            0,
                            pw
                        ],
                        [
                            0,
                            -pw
                        ]
                    ].every(([a2, b2])=>!wetFast(cx + a2, cz + b2)) && nearRoute(cx, cz, 40).d > Math.min(C.pathWidthMin / 2, inner) + SPANF.clear)) got = {
                    sA,
                    at: [
                        qx,
                        qz
                    ],
                    yaw: Math.atan2(tx, tz),
                    cols
                };
            }
            if (!got) throw new Error(`地标 ${lm.name}：跨路牌坊找不到两边柱子都落在陆地上、不压路的位置`);
            const foot = got.cols.map(([cx, cz])=>[
                    cx,
                    cz,
                    SPANF.foot + B.span.plinth * B.k
                ]);
            for (const sd of [
                0,
                2
            ])foot.push([
                (got.cols[sd][0] + got.cols[sd + 1][0]) / 2,
                (got.cols[sd][1] + got.cols[sd + 1][1]) / 2,
                SPANF.foot
            ]);
            SPANX.set(lm.id, {
                ...got,
                v,
                h: spanPaifangHeight(B),
                foot,
                clearHalf: inner
            });
            lmFoot.push(...foot);
            lmAt.set(lm.id, got.at);
        }
        if (lm.id === 'duanqiao' && LM_SETS[lm.id]) {
            const br = L.bridges.find((b2)=>b2.name === lm.name), mo = L.camera.moments.find((m)=>m.yawDelta && lm.s >= m.from && lm.s <= m.to), yd = mo ? mo.yawDelta : 0, bm = (layout.cameraYawAt(lm.s) + yd) * DEG, fx2 = Math.sin(bm), fz2 = -Math.cos(bm);
            let got = null;
            for (const ds of KIOSK.ds)for (const end of [
                br.from,
                br.to
            ]){
                if (got) break;
                const sA = end + Math.sign(end - (br.from + br.to) / 2) * ds, [qx, qz] = layout.pointAt(sA), [ax2, az2] = layout.pointAt(sA + 1), tl2 = Math.hypot(ax2 - qx, az2 - qz) || 1, nx2 = -(az2 - qz) / tl2, nz2 = (ax2 - qx) / tl2, sd = nx2 * fx2 + nz2 * fz2 > 0 ? 1 : -1;
                const off = C.pathWidthMin / 2 + KIOSK.back + LMS.hd.kiosk, px = qx + nx2 * sd * off, pz = qz + nz2 * sd * off;
                if ([
                    [
                        0,
                        0
                    ],
                    [
                        LMS.hw.kiosk,
                        0
                    ],
                    [
                        -LMS.hw.kiosk,
                        0
                    ],
                    [
                        0,
                        LMS.hd.kiosk
                    ],
                    [
                        0,
                        -LMS.hd.kiosk
                    ]
                ].every(([a2, b2])=>!wetFast(px + a2, pz + b2)) && nearRoute(px, pz, 40).d > C.pathWidthMin / 2 + 1 && freeAt(px, pz, LMS.hw.kiosk)) got = [
                    px,
                    pz
                ];
            }
            if (!got) throw new Error('断桥：桥头两岸找不到放碑亭的位置');
            const foot = [
                [
                    got[0],
                    got[1],
                    LMS.foot.kiosk
                ]
            ];
            LMX.set(lm.id, {
                set: [
                    [
                        got[0],
                        got[1],
                        'kiosk',
                        0,
                        1
                    ]
                ],
                at: got,
                yaw: Math.atan2(-fx2, -fz2),
                foot
            });
            lmFoot.push(...foot);
        } else if (LM_SETS[lm.id]) {
            const D = LM_SETS[lm.id], b = layout.cameraYawAt(lm.s) * DEG, rxv = Math.cos(b), rzv = Math.sin(b), fxv = Math.sin(b), fzv = -Math.cos(b);
            const dl = Math.hypot(lm.pos[0] - rx, lm.pos[1] - rz) || 1, nx = (lm.pos[0] - rx) / dl, nz = (lm.pos[1] - rz) / dl;
            const spots = (px, pz)=>D.map(([kind, v, lat, dep, sc])=>[
                        px + rxv * lat + fxv * dep,
                        pz + rzv * lat + fzv * dep,
                        kind,
                        v,
                        sc
                    ]);
            const okPiece = ([x, z, kind, , sc])=>[
                    -1,
                    -0.5,
                    0,
                    0.5,
                    1
                ].every((e)=>[
                        -1,
                        1
                    ].every((g)=>{
                        const ux = x + rxv * e * LMS.hw[kind] * sc + fxv * g * LMS.hd[kind] * sc, uz = z + rzv * e * LMS.hw[kind] * sc + fzv * g * LMS.hd[kind] * sc;
                        return !wetFast(ux, uz) && nearRoute(ux, uz, 40).d > C.pathWidthMin / 2 + LMS.gap;
                    }));
            const ptsOf = (p)=>spots(p[0], p[1]).flatMap(([x, z, kind])=>[
                        [
                            x,
                            0,
                            z
                        ],
                        [
                            x,
                            LMS.h[kind],
                            z
                        ]
                    ]);
            const along = (sA, sd)=>{
                const [qx, qz] = layout.pointAt(sA);
                for(let t = 0, off = C.pathWidthMin / 2 + LMS.back; t < LMS.tries; t++, off += 0.75){
                    const px = qx + nx * sd * off, pz = qz + nz * sd * off;
                    if (spots(px, pz).every(okPiece)) return [
                        px,
                        pz
                    ];
                }
                return null;
            };
            const best = gridFit(lm.s, (px, pz)=>{
                const sp = spots(px, pz);
                return sp.every(okPiece) && sp.every(([x, z, kind, , sc])=>freeAt(x, z, LMS.hw[kind] * sc)) ? [
                    px,
                    pz
                ] : null;
            }, ptsOf) || slideFit(lm.s, along, ptsOf, [
                1,
                -1
            ]);
            if (!best) throw new Error(`地标 ${lm.name}：找不到放正式件的位置（LM_SETS）`);
            const [px, pz] = best.p, set = spots(px, pz), foot = set.map(([x, z, kind])=>[
                    x,
                    z,
                    LMS.foot[kind]
                ]);
            LMX.set(lm.id, {
                set,
                at: [
                    px,
                    pz
                ],
                yaw: camY,
                foot,
                slid: best.d
            });
            lmFoot.push(...foot);
            if (lm.kind !== 'bridge') lmAt.set(lm.id, [
                px,
                pz
            ]);
        }
        if (lm.id === 'hubin') {
            const [rx, rz] = layout.pointAt(lm.s + LM3E3.ahead), [ax, az] = layout.pointAt(lm.s + LM3E3.ahead + 2), tl = Math.hypot(ax - rx, az - rz) || 1;
            let nx = -(az - rz) / tl, nz = (ax - rx) / tl, ds = 0;
            const shore = (sx, sz)=>{
                for(let d = LM3E.shore[0]; d <= LM3E.shore[1]; d += 0.5)if (wetFast(rx + sx * d, rz + sz * d)) return d;
                return 0;
            };
            const d1 = shore(nx, nz), d2 = shore(-nx, -nz);
            if (d2 && (!d1 || d2 < d1)) {
                nx = -nx;
                nz = -nz;
                ds = d2;
            } else ds = d1;
            if (ds) {
                const fo = ds + LM3E3.fountainOut + FOUNTAIN.r, co = Math.min(LM3E3.crowdOff, ds - LM3E3.crowdEdge), cx = rx + nx * co, cz = rz + nz * co;
                const FX0 = rx + nx * fo, FZ0 = rz + nz * fo, Q0 = QUAYS.filter((q)=>!q.bollard && !q.v).reduce((m, q)=>!m || Math.hypot(q.x - rx - nx * ds, q.z - rz - nz * ds) < Math.hypot(m.x - rx - nx * ds, m.z - rz - nz * ds) ? q : m, null), onQuay = CROWD_PUPPETS.people.map(([dk, lz, back, v, da])=>{
                    const qy = Q0 && QUAYS[Q0.k + dk];
                    if (!qy) return null;
                    const x = qy.x + qy.tx * lz - qy.wx * back, z = qy.z + qy.tz * lz - qy.wz * back;
                    return [
                        x - cx,
                        QUAY.h,
                        z - cz,
                        v,
                        Math.atan2(FX0 - x, FZ0 - z) + da
                    ];
                }).filter(Boolean);
                const FR0 = C.lakeFill.fountain.rows, tx = (ax - rx) / tl, tz = (az - rz) / tl, th = camY - Math.PI / 2, rowsW = FR0.lines.flatMap((q, li)=>Array.from({
                        length: q.n
                    }, (_, i)=>{
                        const a = q.from + i * FR0.gap;
                        return [
                            tx * a + nx * q.out,
                            tz * a + nz * q.out,
                            q.h[i % q.h.length],
                            (a / FR0.wave.len + li * FR0.wave.shift) % 1
                        ];
                    })).filter(([dx, dz])=>wetFast(FX0 + dx, FZ0 + dz));
                const rows = {
                    ...FR0,
                    r: Math.max(FOUNTAIN.r, ...rowsW.map(([dx, dz])=>Math.hypot(dx, dz) + FR0.edge)),
                    jets: rowsW.map(([dx, dz, h, ph])=>[
                            dx * Math.cos(th) - dz * Math.sin(th),
                            dx * Math.sin(th) + dz * Math.cos(th),
                            h,
                            ph
                        ])
                };
                for (const [dx, dz] of rowsW)lmFoot.push([
                    FX0 + dx,
                    FZ0 + dz,
                    FR0.foot
                ]);
                LMX.set(lm.id, {
                    k3: true,
                    rows,
                    fountain: [
                        rx + nx * fo,
                        rz + nz * fo,
                        camY
                    ],
                    crowd: [
                        cx,
                        cz,
                        0
                    ],
                    crowdAt: onQuay
                });
                lmAt.set(lm.id, [
                    cx + (rx + nx * fo - cx) * LM3E3.fountainFocus,
                    cz + (rz + nz * fo - cz) * LM3E3.fountainFocus
                ]);
                lmFoot.push([
                    cx - nz * 2.6,
                    cz + nx * 2.6,
                    3.6
                ], [
                    cx + nz * 2.6,
                    cz - nx * 2.6,
                    3.6
                ], [
                    rx + nx * fo,
                    rz + nz * fo,
                    FOUNTAIN.r + LM3E3.duckGap
                ]);
            }
        }
        if (lm.id === 'pinghu') {
            let nx = -(az - rz) / tl, nz = (ax - rx) / tl, ds = 0;
            const shore = (sx, sz)=>{
                for(let d = LM3E.shore[0]; d <= LM3E.shore[1]; d += 0.5)if (wetFast(rx + sx * d, rz + sz * d)) return d;
                return 0;
            };
            const d1 = shore(nx, nz), d2 = shore(-nx, -nz);
            if (d2 && (!d1 || d2 < d1)) {
                nx = -nx;
                nz = -nz;
                ds = d2;
            } else ds = d1;
            if (ds) {
                const off = ds + PINGHU.hd - LM3E.in, px = rx + nx * off, pz = rz + nz * off, yaw = Math.atan2(nz, -nx);
                const foot = [
                    [
                        px,
                        pz,
                        Math.hypot(PINGHU.hw, PINGHU.hd) + LM3E.foot
                    ]
                ];
                LMX.set(lm.id, {
                    at: [
                        px,
                        pz
                    ],
                    yaw,
                    cam: camY - yaw,
                    foot
                });
                lmFoot.push(...foot);
                lmAt.set(lm.id, [
                    px,
                    pz
                ]);
            }
        }
    }
    for(let i = lmFoot.length - 1; i >= 0; i--)if (lmFoot[i][3] && LMX.has(lmFoot[i][3])) lmFoot.splice(i, 1);
    prof.place = performance.now() - prof.place0;
    if (CQB) for(let lz = -CQB.dm.hr - 1; lz <= CQB.dm.hr + 1; lz += 2)for (const e of [
        -1,
        1
    ])lmFoot.push([
        ...CQB.toW(e * (CQB.dm.hw + 0.9), lz),
        CQ.foot
    ]);
    for (const dk of DOCKS){
        const co = Math.cos(dk.yaw), si = Math.sin(dk.yaw), hw = DOCK.w / 2, hl = DOCK.len / 2;
        for(let lx = -hw - DOCK.boat.w - DOCK.boat.gap - 1; lx <= hw + 0.5; lx += 1.5)for(let lz = -hl - 3; lz <= hl; lz += 1.5)lmFoot.push([
            dk.x + lx * co + lz * si,
            dk.z - lx * si + lz * co,
            DOCKQ.foot
        ]);
    }
    if (ZIGS) for (const sg of ZIGS.segs){
        const co = Math.cos(sg.yaw), si = Math.sin(sg.yaw);
        for(let lx = -DECK_W / 2; lx <= DECK_W / 2; lx += 1.8)for(let lz = -ZIG.len / 2; lz <= ZIG.len / 2; lz += 1.8)lmFoot.push([
            sg.x + lx * co + lz * si,
            sg.z - lx * si + lz * co,
            1.2
        ]);
    }
    for (const qy of QUAYS)for(let lz = -QUAY.len / 2; lz <= QUAY.len / 2; lz += 2.5)lmFoot.push([
        qy.x + qy.tx * lz,
        qy.z + qy.tz * lz,
        qy.v ? 3.4 : 2.2
    ]);
    const SHOPS = SH.items.map((q)=>{
        const [rx, rz] = layout.pointAt(q.s), [ax, az] = layout.pointAt(q.s + 2), l = Math.hypot(ax - rx, az - rz) || 1, tx = (ax - rx) / l, tz = (az - rz) / l, x = rx - tz * q.side * q.d, z = rz + tx * q.side * q.d;
        const v = houseIndex(q.house), S = HOUSES[v];
        if (!S) throw new Error(`shops.json ${q.id}：没有 ${q.house} 这一款（house.js HOUSES）`);
        const near = nearRoute(x, z, 60), [nx, nz] = layout.pointAt(near.s), back = Math.atan2(-tx, -tz), front = Math.atan2(nx - x, nz - z), dv = Math.atan2(Math.sin(back - front), Math.cos(back - front)), yaw = front + Math.sign(dv) * Math.min(Math.abs(dv), q.turn * DEG);
        const co = Math.cos(yaw), si = Math.sin(yaw), W = (lx, lz)=>[
                x + lx * co + lz * si,
                z - lx * si + lz * co
            ], hw = S.base.hw, hd = S.base.hd, foot = [], r = 2.2;
        for(let lx = -hw; lx <= hw + 1e-6; lx += hw / Math.ceil(hw / 2.4))for(let lz = -hd; lz <= hd + 1e-6; lz += hd / Math.ceil(hd / 2.4))foot.push([
            ...W(lx * (1 - r / hw / 2), lz * (1 - r / hd / 2)),
            r + q.pad
        ]);
        const fw = S.bridge ? S.bridge.w / 2 : hw * 0.7;
        for(let lz = hd + 1; lz <= hd + q.fore; lz += 1.6)for(let lx = -fw; lx <= fw + 1e-6; lx += Math.max(1.6, fw)){
            const p = W(lx, lz);
            if (nearRoute(p[0], p[1], 20).d > C.pathWidthMin / 2 + 1) foot.push([
                ...p,
                1.6
            ]);
        }
        const corners = [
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
                1
            ],
            [
                -1,
                -1
            ]
        ].map(([a, b])=>W(a * hw, b * hd));
        if (!q.water && corners.some((p)=>wetFast(p[0], p[1]))) throw new Error(`shops.json ${q.id}：楼角落进水里`);
        if (corners.some((p)=>nearRoute(p[0], p[1], 20).d < C.pathWidthMin / 2 + 0.6)) throw new Error(`shops.json ${q.id}：压到步道`);
        {
            const hit = lmFoot.find((e)=>e[3] !== 'shop' && corners.concat([
                    [
                        x,
                        z
                    ]
                ]).some((p)=>Math.hypot(p[0] - e[0], p[1] - e[1]) < e[2] * 0.8));
            if (hit) throw new Error(`shops.json ${q.id}：和地标的占地重叠（${hit[0].toFixed(0)}, ${hit[1].toFixed(0)}）`);
        }
        lmFoot.push(...foot);
        return {
            ...q,
            x,
            z,
            yaw,
            v,
            foot,
            hw,
            hd,
            inside: (px, pz)=>{
                const dx = px - x, dz = pz - z, lx = dx * co - dz * si, lz = dx * si + dz * co;
                return Math.abs(lx) < hw && Math.abs(lz) < hd;
            }
        };
    });
    H.walk.block((x, z)=>SHOPS.some((q)=>q.inside(x, z)));
    const LMF = new Map();
    for (const lm of L.landmarks)if (lm.kind === 'pagoda' && lm.id !== 'baochu' && !(LMX.get(lm.id) || {}).foot) LMF.set(lm.id, [
        [
            lm.pos[0],
            lm.pos[1],
            leifengRadius() + LM3E.foot
        ]
    ]);
    const DBG = Q.has('dbg') ? {
        lmFoot,
        mid: []
    } : null;
    const FSEA = seaOf(FD, IC.line), FLINE = ferryLine(FD, {
        ...FE.view,
        side: (u)=>FE.view.side + (IC.line.look - FE.view.side) * FSEA(u)
    });
    let FR = null;
    const LANES = [], laneNow = ()=>{
        const k = FR ? FR.route() : 0;
        return LANES[k] || (LANES[k] = (FR ? FR.path() : FD.line).filter((_, i)=>i % 2 === 0));
    }, laneOf = (q)=>{
        const k = FR ? FR.route() : 0;
        if (q.laneK !== k) {
            q.laneK = k;
            q.lane = !q.lm && !q.struct && !q.label && wetFast(q.x, q.z) && laneNow().some(([a, b])=>{
                const r = FE.sail.lane[/^boat/.test(q.k || '') ? 1 : 0];
                return (a - q.x) * (a - q.x) + (b - q.z) * (b - q.z) < r * r;
            });
        }
        return q.lane;
    }, laneShut = (q)=>FR && (FR.on() || FR.raw.p > 0 && Math.hypot(q.x - FR.now.x, q.z - FR.now.z) < FE.sail.berth) && laneOf(q);
    const LMG = 24, lmGrid = new Map();
    for (const e of lmFoot){
        const [ex, ez, er] = e;
        for(let i = Math.floor((ex - er) / LMG); i <= Math.floor((ex + er) / LMG); i++)for(let j = Math.floor((ez - er) / LMG); j <= Math.floor((ez + er) / LMG); j++){
            const k = i * 100003 + j;
            (lmGrid.get(k) || lmGrid.set(k, []).get(k)).push(e);
        }
    }
    const onLm = (x, z, r)=>{
        const seen = new Set();
        for(let i = Math.floor((x - r) / LMG); i <= Math.floor((x + r) / LMG); i++)for(let j = Math.floor((z - r) / LMG); j <= Math.floor((z + r) / LMG); j++)for (const e of lmGrid.get(i * 100003 + j) || []){
            if (seen.has(e)) continue;
            seen.add(e);
            if (Math.hypot(e[0] - x, e[1] - z) < e[2] + r) return true;
        }
        return false;
    };
    const excl3c = [
        ...L.landmarks.map((lm)=>lm.pos),
        ...(L.santan || []).map((t)=>t.pos),
        ...(L.rentals || []).flatMap((rt)=>[
                rt.pos,
                layout.pointAt(rt.s)
            ])
    ];
    const freeOf3c = (x, z)=>!excl3c.some(([ex, ez])=>Math.hypot(ex - x, ez - z) < EXCL3C) && !onLm(x, z, 0.6);
    const spots3c = new Map();
    {
        const at = (s, off)=>{
            const [px, pz] = layout.pointAt(s), [ax, az] = layout.pointAt(s + 1), [bx, bz] = layout.pointAt(s - 1), tl = Math.hypot(ax - bx, az - bz) || 1, nx = -(az - bz) / tl, nz = (ax - bx) / tl;
            return [
                px + nx * off,
                pz + nz * off,
                Math.atan2(-nx, -nz)
            ];
        };
        const push = (p)=>{
            const key = gk(Math.floor(p.x / CH), Math.floor(p.z / CH));
            (spots3c.get(key) || spots3c.set(key, []).get(key)).push(p);
        };
        const jr = P2.rng(0x3c0);
        const lampS = [], usedS = [];
        const alongFree = (id, s)=>!usedS.some(([u, uid])=>Math.abs(u - s) < (TALL3C.has(id) && TALL3C.has(uid) ? ALONG_TALL : ALONG_MIN));
        (LT.lakeLamps.beatLamps || []).forEach((bl, i)=>{
            const b = L.beats.find((v)=>v.id === bl.beat);
            if (!b) return;
            bl.at.forEach((ds, j)=>{
                const sl = b.s + ds, side = bl.sides[j], [x, z] = at(sl, side * bl.off);
                if (wetFast(x, z) || onLm(x, z, 0.6)) return;
                lampS.push(sl);
                usedS.push([
                    sl,
                    'lampPost'
                ]);
                push({
                    k: bldKey('lampPost', 2 * i + j),
                    x,
                    z,
                    lampK: bl.k ?? 1,
                    extra: (side > 0 ? 0 : Math.PI) - LAMP_ARM,
                    rad: PROP3C.lampPost.rad,
                    face: null
                });
            });
        });
        L.landmarks.filter((lm)=>GUIDE3C.kinds.has(lm.kind)).forEach((lm, n)=>{
            const q = nearRoute(lm.pos[0], lm.pos[1], 40);
            if (q.d === Infinity) return;
            const s = q.s + GUIDE3C.after, [x, z] = at(s, GUIDE3C.off);
            const gOk = !wetFast(x, z) && !layout.onBridge(s, 0);
            if (gOk) {
                push({
                    k: 'guidepostT' + n % 4,
                    x,
                    z,
                    extra: 0,
                    rad: GUIDE3C.rad
                });
                usedS.push([
                    s,
                    'guidepost'
                ]);
            }
            for (const ds of BUILD3C.near.after){
                const s2 = q.s + ds, opts = BUILD3C.mix[mixRegion(s2)];
                if (!opts) continue;
                const [bx, bz, psi] = at(s2, BUILD3C.near.off);
                if ([
                    [
                        0,
                        0
                    ],
                    [
                        6,
                        0
                    ],
                    [
                        -6,
                        0
                    ],
                    [
                        0,
                        6
                    ],
                    [
                        0,
                        -6
                    ]
                ].some(([dx, dz])=>wetFast(bx + dx, bz + dz)) || !freeOf3c(bx, bz) || onLm(bx, bz, BUILD3C.rad)) continue;
                const fx = bx + Math.sin(psi) * BUILD3C.front[0], fz = bz + Math.cos(psi) * BUILD3C.front[0];
                if (gOk && (Math.hypot(bx - x, bz - z) < BUILD3C.rad + GUIDE3C.rad || Math.hypot(fx - x, fz - z) < BUILD3C.front[1] + GUIDE3C.rad)) continue;
                push({
                    k: bldKey(opts[n % opts.length], n),
                    x: bx,
                    z: bz,
                    extra: 0,
                    rad: BUILD3C.rad,
                    front: psi
                });
                if (LANTERN_PAIR.regions.has(mixRegion(s2))) for (const sd of [
                    -1,
                    1
                ]){
                    const lx = bx + Math.sin(psi) * LANTERN_PAIR.toward + Math.cos(psi) * LANTERN_PAIR.along * sd, lz = bz + Math.cos(psi) * LANTERN_PAIR.toward - Math.sin(psi) * LANTERN_PAIR.along * sd;
                    if (!wetFast(lx, lz)) push({
                        k: bldKey('stoneLantern', n + (sd > 0 ? 1 : 0)),
                        x: lx,
                        z: lz,
                        extra: 0,
                        rad: PROP3C.stoneLantern.rad,
                        pair: true
                    });
                }
                break;
            }
        });
        for (const [id, P3] of Object.entries(PROP3C)){
            for(let s = P3.phase, n = 0; s < layout.length; s += P3.step + (jr() - 0.5) * 2 * P3.jitter, n++){
                let s1 = s;
                if (id === 'bench') {
                    const ls = lampS.find((v)=>Math.abs(v - s1) < BENCH_LAMP_GAP);
                    if (ls != null) s1 = ls + PROP3C.lampPost.step / 2;
                }
                if (!P3.regions.includes(mixRegion(s1)) || layout.onBridge(s1, 0) || !alongFree(id, s1)) continue;
                const [x, z, psi] = at(s1, P3.off[0] + jr() * (P3.off[1] - P3.off[0]));
                if (wetFast(x, z) || !freeOf3c(x, z)) continue;
                if (id === 'lampPost') lampS.push(s1);
                usedS.push([
                    s1,
                    id
                ]);
                const extra = id === 'lampPost' ? (n * 3 % 5 - 2) * LAMP_TURN - LAMP_ARM : 0;
                push({
                    k: bldKey(id, n),
                    x,
                    z,
                    extra,
                    rad: P3.rad,
                    face: id === 'bench' ? psi : null
                });
            }
        }
    }
    const tagLines = (t)=>{
        if (t.includes('｜')) return t.split('｜');
        const n = TG.style.perLine, c = [
            ...t
        ];
        if (c.length <= n) return [
            t
        ];
        const k = t.indexOf('，'), m = Math.ceil(c.length / 2);
        return k > 0 && k <= n && c.length - k - 1 <= n ? [
            t.slice(0, k + 1),
            t.slice(k + 1)
        ] : [
            c.slice(0, m).join(''),
            c.slice(m).join('')
        ];
    };
    const tagDims = (lm)=>{
        const S = TG.style, lines = tagLines(TG.text[lm.id] || ''), wch = (t)=>[
                ...t
            ].reduce((a, ch)=>a + (/[0-9A-Za-z]/.test(ch) ? 0.55 : 1), 0);
        const w = Math.max(wch(lm.name) * S.name, ...lines.map((t)=>wch(t) * S.line)) + 2 * S.pad[0], h = 2 * S.pad[1] + S.name + S.gap + lines.length * S.line * S.lead;
        return {
            S,
            lines,
            w,
            h,
            P: S.post[1]
        };
    };
    function tagCard(lm) {
        const { S, lines, w, h, P } = tagDims(lm), c = S.corner, pw = S.post[0], top = P + h, col = (k)=>PAL[S[k]];
        const pts = [
            [
                -pw / 2,
                0
            ],
            [
                pw / 2,
                0
            ],
            [
                pw / 2,
                P
            ],
            [
                w / 2,
                P
            ],
            [
                w / 2,
                top - c
            ],
            [
                w / 2 - c,
                top
            ],
            [
                -w / 2 + c,
                top
            ],
            [
                -w / 2,
                top - c
            ],
            [
                -w / 2,
                P
            ],
            [
                -pw / 2,
                P
            ]
        ];
        const paint = (Pp)=>{
            Pp.fill(shade(col('paper'), S.paperShade));
            Pp.felt(0.14);
            Pp.layer((g)=>g.fillRect(-pw / 2, 0, pw, P), shade(col('postColor'), -0.35), {
                lip: 0.15,
                shadow: 0.25
            });
            Pp.layer((g)=>g.fillRect(-pw / 2 - 0.02, 0, pw + 0.04, P * S.footDark), shade(col('postColor'), -0.62), {
                lip: 0,
                shadow: 0.2
            });
            Pp.draw((g)=>{
                const i = 0.14, j = 0.24;
                g.strokeStyle = col('accent');
                g.lineWidth = 0.05;
                for (const d of [
                    i,
                    j
                ]){
                    g.beginPath();
                    g.moveTo(-w / 2 + d, P + d);
                    g.lineTo(w / 2 - d, P + d);
                    g.lineTo(w / 2 - d, top - c - d * 0.4);
                    g.lineTo(w / 2 - c - d * 0.4, top - d);
                    g.lineTo(-w / 2 + c + d * 0.4, top - d);
                    g.lineTo(-w / 2 + d, top - c - d * 0.4);
                    g.closePath();
                    g.stroke();
                    g.lineWidth = 0.025;
                }
                g.save();
                g.scale(1, -1);
                g.fillStyle = col('ink');
                g.textAlign = 'center';
                g.textBaseline = 'middle';
                let y = top - S.pad[1] - S.name / 2;
                g.font = `${S.name}px ${S.font}`;
                g.fillText(lm.name, 0, -y);
                y -= S.name / 2 + S.gap / 2;
                g.fillStyle = col('accent');
                g.fillRect(-S.name * 0.9, -y - 0.02, S.name * 1.8, 0.04);
                g.fillStyle = shade(col('ink'), 0.12);
                g.font = `${S.line}px ${S.font}`;
                y -= S.gap / 2 + S.line * S.lead / 2;
                for (const t of lines){
                    g.fillText(t, 0, -y);
                    y -= S.line * S.lead;
                }
                g.restore();
            });
            Pp.innerShade(shade(col('paper'), -0.55), {
                alpha: 0.12,
                blurPx: 5
            });
        };
        return {
            pts,
            paint
        };
    }
    const plain = (col)=>(Pp)=>{
            Pp.fill(col);
            Pp.felt(0.12);
            Pp.innerShade(shade(col, -0.5), {
                alpha: 0.15,
                blurPx: 6
            });
        };
    const chunks = new Map(), raised = new Set();
    const BK = Q.has('nobatch') ? null : createLakeBatch(H, {
        heroHeight: C.heroHeight,
        chunk: Q.has('poolchunk') ? CH : Infinity,
        float: LF.float,
        hang: LF.hang
    }), BAKE_PER_FRAME = 60;
    const settle = (h)=>{
        if (BK) BK.unbake(h);
    };
    const vis = (h, v)=>{
        settle(h);
        h.group.visible = v;
    };
    const landmarkAt = new Map();
    for (const lm of L.landmarks){
        const k = gk(Math.floor(lm.pos[0] / CH), Math.floor(lm.pos[1] / CH));
        (landmarkAt.get(k) || landmarkAt.set(k, []).get(k)).push(lm);
    }
    for (const st of L.santan || []){
        const k = gk(Math.floor(st.pos[0] / CH), Math.floor(st.pos[1] / CH));
        (landmarkAt.get(k) || landmarkAt.set(k, []).get(k)).push({
            id: st.id,
            name: '',
            kind: 'santan',
            pos: st.pos
        });
    }
    if (ZIGS) for (const sg of ZIGS.segs){
        const k = gk(Math.floor(sg.x / CH), Math.floor(sg.z / CH));
        (landmarkAt.get(k) || landmarkAt.set(k, []).get(k)).push({
            id: 'zig' + sg.k,
            name: ZIGS.br.name,
            kind: 'zig',
            pos: [
                sg.x,
                sg.z
            ],
            seg: sg
        });
    }
    for (const dk of DOCKS){
        const k = gk(Math.floor(dk.x / CH), Math.floor(dk.z / CH));
        (landmarkAt.get(k) || landmarkAt.set(k, []).get(k)).push({
            id: dk.id,
            name: dk.name,
            kind: 'dock',
            pos: [
                dk.x,
                dk.z
            ],
            dk
        });
    }
    for (const qy of QUAYS){
        const k = gk(Math.floor(qy.x / CH), Math.floor(qy.z / CH));
        (landmarkAt.get(k) || landmarkAt.set(k, []).get(k)).push({
            id: 'quay' + qy.k,
            name: '驳岸',
            kind: 'quay',
            pos: [
                qy.x,
                qy.z
            ],
            qy
        });
    }
    for (const m of ISL.marks){
        const k = gk(Math.floor(m.pos[0] / CH), Math.floor(m.pos[1] / CH));
        (landmarkAt.get(k) || landmarkAt.set(k, []).get(k)).push(m);
    }
    for (const rt of L.rentals || []){
        const k = gk(Math.floor(rt.pos[0] / CH), Math.floor(rt.pos[1] / CH));
        (landmarkAt.get(k) || landmarkAt.set(k, []).get(k)).push({
            id: rt.id,
            name: rt.name,
            kind: 'rental',
            pos: rt.pos,
            s: rt.s
        });
    }
    const ownHinges = (hs)=>hs;
    const C3KEYS = /^(bench|lampPost|guidepost|stoneLantern|stele|paifang|teahouse|gardenWall|boat|pavilion)T/;
    const FAR_FACE = {
        reach: 60,
        half: 0.5,
        wide: 1
    };
    let farM = null;
    const farTurn = (x, z)=>{
        farM = null;
        const q = nearRoute(x, z, FAR_FACE.reach);
        if (!q || q.d > FAR_FACE.reach) return 0;
        let m = null, w = 0;
        for (const f of L.camera.moments){
            if (f.kind !== 'far' && !(f.kind === 'pitch' && f.yawDelta)) continue;
            const t = Math.min(1, Math.max(0, Math.min((q.s - (f.from - f.ramp)) / f.ramp, (f.to + f.ramp - q.s) / f.ramp)));
            if (t > w) {
                w = t;
                m = f;
            }
        }
        farM = m;
        if (!m) return 0;
        const bn = layout.cameraYawAt(q.s) * Math.PI / 180, bf = (m.kind === 'far' ? m.bearing : layout.cameraYawAt(q.s) + m.yawDelta) * Math.PI / 180, k = w * w * (3 - 2 * w) * (m.kind === 'pitch' && Math.abs(m.yawDelta) > 90 ? FAR_FACE.wide : FAR_FACE.half);
        const dx = -Math.sin(bn) * (1 - k) - Math.sin(bf) * k, dz = Math.cos(bn) * (1 - k) + Math.cos(bf) * k, want = Math.atan2(dx, dz), now = Math.atan2(H.camera.position.x - x, H.camera.position.z - z);
        return Math.atan2(Math.sin(want - now), Math.cos(want - now));
    };
    const viewTurn = (x, z, at)=>{
        if (at === 'isle') {
            const vw = IC.camera.views.find((v)=>v.face && Math.hypot(v.at[0] - x, v.at[1] - z) < v.face), d = yawOf((vw ? vw.bearing : ISL.bearing) + 180) - Math.atan2(H.camera.position.x - x, H.camera.position.z - z);
            return Math.atan2(Math.sin(d), Math.cos(d));
        }
        const V = at && CP.views && CP.views[at];
        let vx, vz;
        if (V) {
            vx = V.mw[8];
            vz = V.mw[10];
        } else {
            const q = nearRoute(x, z, FAR_FACE.reach);
            if (!q || !(q.d <= FAR_FACE.reach)) return 0;
            const b = layout.cameraYawAt(q.s) * Math.PI / 180;
            vx = -Math.sin(b);
            vz = Math.cos(b);
        }
        const d = Math.atan2(vx, vz) - Math.atan2(H.camera.position.x - x, H.camera.position.z - z);
        return Math.atan2(Math.sin(d), Math.cos(d));
    };
    const held = (q)=>q.fm && q.fm.kind === 'far' && !q.far && st.s < q.fm.to;
    const faceWant = (q)=>{
        if (!FR?.on() && (q.fix || held(q))) return (q.vy0 ?? q.vy) / DEG;
        const mo = !FR?.on() && (farOn && q.far && MOM.find((m)=>m.id === farOn) || q.fm && q.fm.kind === 'pitch' && st.s < q.fm.to && q.fm);
        return FR?.on() ? 360 - FR.yawBy(q.x, q.z) : viewWant(mo ? (mo.from + mo.to) / 2 : (st.s + RV.lead) % layout.length);
    };
    let landYaw = null, turnGen = 0, turnTill = -1;
    const turnOver = (h)=>{
        const q = h.lake;
        if (h.turnGen === turnGen || q.vy == null || q.struct || q.label || PAPER_SWAY.t.value > turnTill) return false;
        const w = faceWant(q) * DEG - q.vy;
        if (Math.abs(Math.atan2(Math.sin(w), Math.cos(w))) < FE.view.turnOver * DEG) return false;
        h.turnGen = turnGen;
        return true;
    };
    const reface = (h)=>{
        const q = h.lake;
        if (q.vy == null || h.p > 0.02) return;
        if (FR?.on() && q.vy0 == null) q.vy0 = q.vy;
        const want = faceWant(q) * DEG, d = Math.atan2(Math.sin(want - q.vy), Math.cos(want - q.vy));
        if (Math.abs(d) < RV.turnMin * DEG) return;
        const y1 = q.yaw + d;
        if (!SH_FREE.test(q.k) && !dryBase(q.x, q.z, baseOf(q.k), q.s, Math.cos(y1), -Math.sin(y1))) return;
        const g = h.group, dx = g.position.x - q.x, dz = g.position.z - q.z, c = Math.cos(d), s = Math.sin(d);
        g.position.x = q.x + dx * c + dz * s;
        g.position.z = q.z - dx * s + dz * c;
        g.rotation.y += d;
        q.yaw = y1;
        q.vy = want;
    };
    const faceTurn = (x, z, face)=>{
        if (face == null) return 0;
        const phi = Math.atan2(H.camera.position.x - x, H.camera.position.z - z);
        return Math.atan2(Math.sin(face - phi), Math.cos(face - phi));
    };
    const benchFace = (x, z)=>{
        let b = null, bd = BENCH.quay;
        for (const qy of QUAYS){
            const d = Math.hypot(qy.x - x, qy.z - z);
            if (d < bd) {
                bd = d;
                b = qy;
            }
        }
        if (b) {
            const sg = b.tz * b.wx - b.tx * b.wz > 0 ? 1 : -1;
            return Math.atan2(sg * b.tz, -sg * b.tx);
        }
        const q = nearRoute(x, z, BENCH.route);
        if (!Number.isFinite(q.d)) return null;
        const [ax, az] = layout.pointAt(q.s + BENCH.span), [bx, bz] = layout.pointAt(q.s - BENCH.span);
        return Math.atan2(az - bz, bx - ax);
    };
    const _ev = new THREE.Vector3(), _em = new Map();
    const endOn = (x, z, cx, cz, turn)=>{
        const f = Math.atan2(cx, cz) + turn;
        for (const [id, V] of Object.entries(CP.views || {})){
            let c = _em.get(id);
            if (!c) {
                c = planCam();
                c.matrixWorldAutoUpdate = false;
                c.matrixWorld.fromArray(V.mw);
                c.matrixWorldInverse.copy(c.matrixWorld).invert();
                _em.set(id, c);
            }
            _ev.set(x, 1, z).applyMatrix4(c.matrixWorldInverse);
            if (_ev.z > 0) continue;
            _ev.applyMatrix4(c.projectionMatrix);
            if (Math.abs(_ev.x) > 1 || Math.abs(_ev.y) > 1) continue;
            const vx = V.mw[12] - x, vz = V.mw[14] - z;
            if (Math.abs(Math.cos(Math.atan2(vx, vz) - f)) < Math.sin(BENCH.endOn * DEG)) return true;
        }
        return false;
    };
    const cardPool = new Map(), CARD_POOL_MAX = Q.has('nocardpool') ? 0 : 64;
    const cardStat = {
        reused: 0,
        pooled: 0
    };
    const duckTpl = new Map(), duckOf = (k)=>{
        let t = duckTpl.get(k);
        if (!t) duckTpl.set(k, t = duckSolid(PAL, H.paper, K[k].solid));
        return t.clone();
    };
    const takeCard = (k, part)=>{
        const a = cardPool.get(k + '|' + part);
        if (!a || !a.length) return null;
        cardStat.reused++;
        return a.pop();
    };
    function putCard(h) {
        const card = h.pivot.children[0];
        if (!card) return false;
        const key = h.lake.k + '|' + h.lake.part;
        let a = cardPool.get(key);
        if (!a) cardPool.set(key, a = []);
        if (a.length >= CARD_POOL_MAX) return false;
        h.pivot.remove(card);
        card.visible = true;
        a.push(card);
        cardStat.pooled++;
        return true;
    }
    const CLASH = {
        any: 0.5,
        tall: 0.9,
        cell: 4,
        tallRe: /^(willow|maple|camphor|ginkgo|osmanthus|bamboo|tallow|shan|luan|furong|peach|taihu|boulder|mossRock|stoneLantern|lampPost|guidepost|bench|bikeRack|paifang|teahouse|stele|gardenWall|boat)T/
    }, clashGrid = new Map(), clashStat = {
        skipped: 0
    }, APART = C.lakeFill.apart;
    const clashKey = (x, z)=>Math.floor(x / CLASH.cell) * 100003 + Math.floor(z / CLASH.cell);
    const clashAdd = (x, z, tall, list, r = CLASH.tall / 2, k = '')=>{
        if (prebuilding) return;
        const key = clashKey(x, z);
        if (!clashGrid.has(key)) clashGrid.set(key, []);
        clashGrid.get(key).push([
            x,
            z,
            tall,
            list,
            r,
            k.replace(/T\d+$/, '')
        ]);
    };
    const on3cSpot = (x, z, r)=>{
        for (const ps of spots3c.values())for (const p of ps)if (Math.hypot(p.x - x, p.z - z) < r) return true;
        return false;
    };
    const labelZones = [], labelAt = new Map();
    let lmOwn = false;
    const widthOf = new Map(), halfW = (k)=>{
        if (!widthOf.has(k)) widthOf.set(k, K[k] && K[k].pts ? Math.max(...K[k].pts.map((p)=>Math.abs(p[0]))) : 2);
        return widthOf.get(k);
    };
    const wideOnTag = (k, x, z)=>{
        const V = TG.style.view;
        for (const sp of labelAt.values()){
            if (!sp.cam || Math.abs(sp.x - x) > V.wideFar || Math.abs(sp.z - z) > V.wideFar) continue;
            const dx = sp.cam[0] - sp.x, dz = sp.cam[2] - sp.z, dl = Math.hypot(dx, dz) || 1, a = ((x - sp.x) * dx + (z - sp.z) * dz) / dl, p = Math.abs((x - sp.x) * dz - (z - sp.z) * dx) / dl;
            if (a > 0 && p < sp.hw + halfW(k) * V.wideK && topOf(k) > V.edgeH + (sp.cam[1] - V.h) / dl * a) return true;
        }
        return false;
    };
    const clashes = (k, x, z, at = null)=>{
        if (!lmOwn && wideOnTag(k, x, z)) return true;
        if (!lmOwn) {
            for (const zn of labelZones)if (Math.hypot(zn[0] - x, zn[1] - z) < zn[2]) return true;
        }
        const fam = k.replace(/T\d+$/, ''), ap = APART[fam] || 0;
        if (ap) {
            for (const a of clashGrid.values())for (const e of a)if (e[5] === fam && Math.hypot(e[0] - x, e[1] - z) < ap) return true;
        }
        if (!at && (fam === 'duck' || fam === 'boat')) {
            for (const a of clashGrid.values())for (const e of a)if (e[5] === (fam === 'duck' ? 'boat' : 'duck') && Math.hypot(e[0] - x, e[1] - z) < C.lakeFill.duckBoat) return true;
        }
        const tall = CLASH.tallRe.test(k), i0 = Math.floor(x / CLASH.cell), j0 = Math.floor(z / CLASH.cell);
        for(let i = i0 - 1; i <= i0 + 1; i++)for(let j = j0 - 1; j <= j0 + 1; j++)for (const e of clashGrid.get(i * 100003 + j) || []){
            const d = Math.hypot(e[0] - x, e[1] - z);
            if (d < CLASH.any || tall && e[2] && d < e[4] + CLASH.tall / 2) return true;
        }
        return false;
    };
    const SHQ = C.lakeFill.ashore, SH_FREE = new RegExp('^(' + SHQ.free.join('|') + ')'), BASEW = new Map();
    const baseOf = (k)=>{
        let b = BASEW.get(k);
        if (!b) {
            b = [
                0,
                0
            ];
            for (const [px, py] of K[k].pts)if (py < SHQ.low) {
                b[0] = Math.min(b[0], px);
                b[1] = Math.max(b[1], px);
            }
            BASEW.set(k, b);
        }
        return b;
    };
    const dryBase = (x, z, b, s, cx, cz)=>{
        for (const t of [
            b[0],
            b[0] / 2,
            0,
            b[1] / 2,
            b[1]
        ])for (const o of [
            -SHQ.pad,
            SHQ.pad
        ])if (layout.inWater(x + cx * t * s - cz * o, z + cz * t * s + cx * o)) return false;
        for (const t of b)if (nearRoute(x + cx * t * s, z + cz * t * s, 20).d < C.pathWidthMin / 2 + SHQ.edge) return false;
        return true;
    };
    function ashore(k, x, z, s, yaw) {
        if (!K[k] || !K[k].pts || SH_FREE.test(k)) return [
            x,
            z
        ];
        const b = baseOf(k), cx = Math.cos(yaw), cz = -Math.sin(yaw);
        if (dryBase(x, z, b, s, cx, cz)) return [
            x,
            z
        ];
        const d0 = nearRoute(x, z, 20).d, lim = Math.min(Number.isFinite(d0) ? d0 : 99, C.pathWidthMin / 2 + SHQ.path);
        for(let r = SHQ.step; r <= SHQ.reach; r += SHQ.step)for(let j = 0; j < 16; j++){
            const a = j * Math.PI / 8, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
            if (layout.inWater(px, pz) || !dryBase(px, pz, b, s, cx, cz)) continue;
            const d = nearRoute(px, pz, 20).d;
            if (Number.isFinite(d) && d < lim) continue;
            return [
                px,
                pz
            ];
        }
        return null;
    }
    const LOW_RE = new RegExp('^(' + C.lakeFill.lowCap.kinds.join('|') + ')T');
    const WILLOW_RE = /^willowT/;
    const lampSeg = (s)=>LL.segK.find((g)=>s >= g.from && s < g.to);
    function addPiece(list, k, x, z, s, side = 1, extra = 0, face = null, lampK = 1, at = null) {
        if (/^teahouseT/.test(k)) {
            addHouse(list, houseIndex(HOUSE.tea[+k.slice(-1) % HOUSE.tea.length]), x, z, s);
            return;
        }
        if (LOW_RE.test(k)) s = Math.min(s, (C.lakeFill.lowCap.kOf[k.replace(/T\d+$/, '')] ?? C.lakeFill.lowCap.k) * C.heroHeight / Math.max(...K[k].pts.map((p)=>p[1])));
        const isBench = isBenchKey(k);
        if (isBench) face = benchFace(x, z);
        const x0 = x, z0 = z, turnAt = ()=>extra + (face == null && WILLOW_RE.test(k) ? C.lakeFill.willowTurn : 0) + faceTurn(x, z, isBench ? benchFace(x, z) : face) + (face == null ? (at ? 0 : farTurn(x, z)) || viewTurn(x, z, at) : 0);
        if (!prebuilding) {
            const p = ashore(k, x, z, s, Math.atan2(H.camera.position.x - x, H.camera.position.z - z) + turnAt());
            if (!p) {
                clashStat.skipped++;
                return;
            }
            [x, z] = p;
        }
        if (!prebuilding && clashes(k, x, z, at)) {
            clashStat.skipped++;
            return;
        }
        clashAdd(x, z, CLASH.tallRe.test(k), list, CLASH.tall / 2, k);
        if (isBench && endOn(x, z, H.camera.position.x - x, H.camera.position.z - z, turnAt())) {
            clashStat.endOn = (clashStat.endOn || 0) + 1;
            return;
        }
        if (isBench) {
            addBench(list, k, x, z, s, turnAt());
            return;
        }
        if (isSolidWall(k)) {
            addWall(list, +k.slice(-1), x, z, s, turnAt() + (lmOwn ? HOUSE.wallTurn[0] : HOUSE.wallTurn[1]) * (Math.sin(x * 12.9898 + z * 78.233) < 0 ? -1 : 1));
            return;
        }
        let lsrc = null;
        {
            const m = /^(lampPost|stoneLantern)T/.exec(k), src = m && LL.sources[m[1]];
            if (src && !prebuilding) {
                const q = nearRoute(x, z, 20), [rx, rz] = Number.isFinite(q.d) ? layout.pointAt(q.s) : [
                    x,
                    z
                ], dl = Math.hypot(rx - x, rz - z) || 1;
                lsrc = {
                    x: x + (rx - x) / dl * src.toward,
                    z: z + (rz - z) / dl * src.toward,
                    hx: x,
                    hz: z,
                    hy: src.y * s * LL.halo.sources[m[1]].y,
                    y: src.y * s,
                    k: src.k * lampK * (lampSeg(q.s)?.k ?? 1),
                    color: lampSeg(q.s)?.color ?? LL.color,
                    kind: m[1],
                    dist: src.dist,
                    s: Number.isFinite(q.d) ? q.s : 0,
                    list
                };
                lampSrc.add(lsrc);
            }
        }
        if (!K[k]) throw new Error('湖景没有这个款式：' + k);
        const nodes = {
            m: takeCard(k, 'm') || (K[k].solid ? duckOf(k) : null),
            b: K[k].back ? takeCard(k, 'b') : null
        };
        const { main, back } = placeKind(H, K, k, {
            x,
            z,
            scale: s,
            side,
            extra: turnAt(),
            sway: /T\d$/.test(k) && C3KEYS.test(k) ? SWAY3C : swayOf(k),
            nodes
        });
        const far = !!at && at.startsWith('far_'), fix = !!at && !far && !/^lampPost/.test(k), vy = face == null && (far || !at || fix) ? Math.atan2(H.camera.position.x - x, H.camera.position.z - z) + turnAt() - extra : null, fm = vy != null && !fix ? farM : null;
        for (const h of back ? [
            back,
            main
        ] : [
            main
        ]){
            h.lake = {
                x,
                z,
                k,
                s,
                part: h === back ? 'b' : 'm',
                cp: !!at,
                far,
                fix,
                fm,
                vy,
                yaw: main.group.rotation.y,
                float: FLOAT_RE.test(k),
                swim: swimOf(k)
            };
            if (at) {
                h.lake.top = s * Math.max(...K[k].pts.map((p)=>p[1]));
                h.lake.x0 = x0;
                h.lake.z0 = z0;
            }
            h.group.visible = false;
            h.reset(0);
            list.push(h);
        }
        if (lsrc) lsrc.h = main;
        if (lsrc && LL.halo.sources[lsrc.kind].arm) {
            const A = LL.halo.sources[lsrc.kind], hh = Math.max(...K[k].pts.map((p)=>p[1])), v = new THREE.Vector3(A.arm * hh, 0, 0);
            main.group.updateMatrixWorld(true);
            v.applyMatrix4(main.group.matrixWorld);
            lsrc.hx = v.x;
            lsrc.hz = v.z;
            lsrc.hy = A.y * hh * s;
        }
    }
    const SHORE_R = [
        1.5,
        3,
        5,
        8,
        12
    ], SHORE_DIRS = [
        [
            1,
            0
        ],
        [
            -1,
            0
        ],
        [
            0,
            1
        ],
        [
            0,
            -1
        ],
        [
            0.7,
            0.7
        ],
        [
            -0.7,
            0.7
        ],
        [
            0.7,
            -0.7
        ],
        [
            -0.7,
            -0.7
        ]
    ];
    const WATER_LOTUS = new Set([
        '孤山',
        '北山街',
        '西岸园林',
        '苏堤',
        '白堤'
    ]);
    function addNode(list, node, x, z, { height = 6, yaw = null, scale = 1, own = true } = {}) {
        const h = H.popup(null, null, {
            node,
            x,
            z,
            height,
            scale,
            ...yaw != null ? {
                yaw
            } : {}
        });
        h.lake = {
            x,
            z,
            own
        };
        h.group.visible = false;
        h.reset(0);
        list.push(h);
        return h;
    }
    const faceCam = ()=>Math.atan2(H.camera.position.x - H.target.x, H.camera.position.z - H.target.z);
    const LABEL = {
        clear: [
            1.7,
            2.0
        ],
        prop: 0.6,
        off: 5.4,
        rad: 1.3,
        wK: 0.4,
        along: [
            0,
            4,
            -4,
            8,
            -8,
            12,
            -12,
            16,
            -16,
            20,
            -20
        ],
        bridge: 5
    };
    const LMC = new Map(), labelSpots = new Map(), tagHinges = new Set(), santanNodes = [];
    let onSantan = null;
    const tagFwd = new THREE.Vector3();
    const turnTags = (dt)=>{
        const S = TG.style;
        H.camera.getWorldDirection(tagFwd);
        const want = Math.atan2(-tagFwd.x, -tagFwd.z);
        for (const h of tagHinges){
            if (!h.group.parent || !h.group.visible) continue;
            const d0 = Math.atan2(Math.sin(want - h.lake.yaw0), Math.cos(want - h.lake.yaw0)), goal = h.lake.yaw0 + Math.max(-S.faceMax, Math.min(S.faceMax, d0)), r = h.group.rotation.y, d = Math.atan2(Math.sin(goal - r), Math.cos(goal - r));
            h.group.rotation.y = r + d;
        }
    };
    const bridgeNodes = [];
    const BRIDGE_TEX = C.texPages.stream;
    const upQ = [], liveTex = new Map();
    let prebuilding = false;
    const texOf = (n)=>{
        if (!n.userData.tex) {
            const t = new Set();
            n.traverse((o)=>{
                if (o.material) {
                    for (const m of [].concat(o.material))for (const x of [
                        m.map,
                        m.emissiveMap
                    ])if (x && !isPaged(x)) t.add(x);
                }
            });
            n.userData.tex = [
                ...t
            ];
        }
        return n.userData.tex;
    };
    function bridgeIn(h) {
        for (const t of texOf(h.lake.node)){
            liveTex.set(t, (liveTex.get(t) || 0) + 1);
            upQ.push([
                t,
                h
            ]);
        }
    }
    function bridgeOut(h) {
        for (const t of texOf(h.lake.node)){
            const k = (liveTex.get(t) || 1) - 1;
            if (k > 0) liveTex.set(t, k);
            else {
                liveTex.delete(t);
                t.dispose();
            }
        }
    }
    function deckWalk(n, name, bx, bz, byaw) {
        bridgeNodes.push(n);
        const Wk = n.userData.walk, co = Math.cos(byaw), si = Math.sin(byaw);
        H.walk.add({
            name,
            bridge: true,
            heightAt: (x, z)=>{
                const dx = x - bx, dz = z - bz;
                return Wk.heightAt(dx * co - dz * si, dx * si + dz * co);
            }
        });
        return n;
    }
    const LAZY3 = {
        near: 260,
        ids: [
            'quyuan',
            'liulang',
            'yongjin',
            'hubin'
        ]
    }, lazy3 = [];
    const dancing = new Set(), lifeRing = {
        fn: null
    };
    let danceT = 0;
    const litK = (n, k = 1)=>{
        if (k === 0) {
            n.traverse((o)=>{
                if (o.isMesh) {
                    for (const m of [].concat(o.material))if (m.emissive) {
                        m.emissive.setRGB(0, 0, 0);
                        m.emissiveIntensity = 0;
                    }
                }
                delete o.userData.setGlow;
            });
            return n;
        }
        if (k !== 1) n.traverse((o)=>{
            const f = o.userData.setGlow;
            if (f && !f.scaled) {
                const g = (v)=>f(v * k);
                g.scaled = true;
                o.userData.setGlow = g;
            }
        });
        H.glowing(n);
        return n;
    };
    const tintK = (n, rgb)=>{
        if (rgb) n.traverse((o)=>{
            if (o.isMesh) {
                for (const m of [].concat(o.material))if (m.color && !m.userData.lakeTint) {
                    m.color.multiply(new THREE.Color(...rgb));
                    m.userData.lakeTint = true;
                }
            }
        });
        return n;
    };
    function build3e3(id) {
        const X = LMX.get(id), lit = (n)=>litK(n), T = [];
        if (id === 'quyuan') T.push(()=>lit(hexPavilion(PAL, H.paper, 11, LAKE_Q3E3)));
        if (id === 'liulang') T.push(()=>{
            const n = litK(willowCorridor(PAL, H.paper, 12, LAKE_Q3E3), LT.lakeGlow.liulang), w = [];
            n.traverse((o)=>{
                if (o.userData.hang) w.push(o);
            });
            for (const o of w)hangSolo(o, LF.hang);
            return n;
        });
        if (id === 'qianwangci') T.push(()=>lit(qianwangCi(PAL, H.paper, 13, LAKE_Q3E3)));
        if (id === 'yongjin') T.push(()=>lit(yongjinGate(PAL, H.paper, 14, LAKE_Q3E3)));
        (X.ponds || []).forEach(([, , , o], i)=>T.push(()=>lotusPond(PAL, H.paper, 1 + i % 2, {
                    ...LAKE_Q3E3,
                    ...o
                })));
        if (X.landPond) T.push(()=>koiPond(PAL, H.paper, 3, {
                ...LAKE_Q3E3,
                lotus: true,
                deep: C.lakeFill.landPond.deep
            }));
        if (X.fountain) T.push(()=>tintK(litK(fountain(PAL, H.paper, 15, {
                ...LAKE_Q3E3,
                open: true,
                rows: X.rows
            }), LT.lakeGlow.fountain), LT.lakeTint.fountain), ()=>lit(puppetCrowd(PAL, H.paper, {
                ppu: LF.walkers.ppu,
                effects: 0,
                height: LF.walkers.height,
                at: X.crowdAt
            })));
        T.push(()=>tagCard(L.landmarks.find((m)=>m.id === id)));
        return T;
    }
    function pumpLazy3(built = null) {
        const e = lazy3[0];
        if (!e) return;
        const cache = LMC.get(e.id) || LMC.set(e.id, []).get(e.id);
        const t0 = performance.now();
        if (e.lm && cache.some((n)=>n.parent)) {
            lazy3.shift();
            return;
        }
        if (e.lm) {
            const tmp = [];
            prebuilding = true;
            landmarkPieces(tmp, e.lm);
            prebuilding = false;
            const kill = new Set(tmp);
            for (const h of tmp)h.group.parent?.remove(h.group);
            for(let i = H.hinges.length - 1; i >= 0; i--)if (kill.has(H.hinges[i])) H.hinges.splice(i, 1);
            if (built) built.push(...tmp.map((h)=>h.group));
            else BK?.warmRoots(tmp.map((h)=>h.group), true);
        } else if (cache.length <= e.i) {
            const n = e.fn();
            if (PAGED && n) packTextures(mapsOf(n));
            cache.push(n);
        }
        lazy3.shift();
        (prof.lazy3 ||= []).push(e.id + ':' + (performance.now() - t0).toFixed(0));
    }
    const beatCam = planCam(), BEAT_S = new Map(L.beats.map((bt)=>[
            bt.id,
            bt.s
        ]));
    function camAtS(s) {
        const { m: mo, w: mw } = momentAt(s), want = viewWant(s);
        let pw = C.camera.pitch;
        if (mo && mo.kind === 'far') pw += (mo.pitch - C.camera.pitch) * mw;
        if (mo && mo.kind === 'pitch') pw += mo.pitchDelta * mw;
        const b = (360 - want) * DEG, { left, fwd } = L.camera.follow, kd = C.camera.distance / 66, [px, pz] = layout.pointAt(s);
        const tx = px + (-Math.cos(b) * left + Math.sin(b) * fwd) * kd, tz = pz + (-Math.sin(b) * left - Math.cos(b) * fwd) * kd, ty = L.camera.targetHeight, yaw = want * DEG, pit = pw * DEG, dist = C.camera.distance;
        beatCam.position.set(tx + Math.sin(yaw) * Math.cos(pit) * dist, ty + Math.sin(pit) * dist, tz + Math.cos(yaw) * Math.cos(pit) * dist);
        beatCam.lookAt(tx, ty, tz);
        beatCam.updateMatrixWorld();
        return beatCam;
    }
    function spotCam(id, s) {
        const V = CP.views && CP.views[id], c = camAtS(V ? V.s : s);
        if (V) {
            beatCam.matrixWorld.fromArray(V.mw);
            beatCam.matrixWorld.decompose(beatCam.position, beatCam.quaternion, beatCam.scale);
            beatCam.updateMatrixWorld();
        }
        return c;
    }
    const LS = C.camera.landShift, LM_WET = new Set(L.landmarks.filter((m)=>layout.inWater(m.pos[0], m.pos[1])).map((m)=>m.id));
    for (const [id, X] of LMX)if ([
        X.fountain,
        X.at
    ].some((v)=>v && layout.inWater(v[0], v[1]))) LM_WET.add(id);
    function heroKeep(yaw, x, z, HK = LS.heroKeep) {
        const b = (360 - yaw) * DEG, lx = -Math.cos(b), lz = -Math.sin(b), fx = Math.sin(b), fz = -Math.cos(b);
        const l = Math.max(-HK.right, Math.min(HK.left, x * lx + z * lz)), f = Math.max(HK.fwd[0], Math.min(HK.fwd[1], x * fx + z * fz));
        return [
            lx * l + fx * f,
            lz * l + fz * f
        ];
    }
    const shiftOn = (mo, mw)=>mo && mo.kind === 'focus' && (LS.toLake[mo.landmark] || !LM_WET.has(mo.landmark)) && !LS.skip.includes(mo.landmark) ? mw : 0;
    function standCam(s) {
        const c = camAtS(s).clone(), { m: mo, w: mw } = momentAt(s), on = shiftOn(mo, mw), [px, pz] = layout.pointAt(s), [wx, wz] = landShiftWant(px, pz, mo && LS.toLake[mo.landmark] || 0), yaw = viewWant(s), b = (360 - yaw) * DEG, { left, fwd } = L.camera.follow, kd = C.camera.distance / 66;
        const x0 = (-Math.cos(b) * left + Math.sin(b) * fwd) * kd, z0 = (-Math.sin(b) * left - Math.cos(b) * fwd) * kd, [x1, z1] = heroKeep(yaw, x0 + wx * on, z0 + wz * on);
        c.position.x += x1 - x0;
        c.position.z += z1 - z0;
        c.updateMatrixWorld();
        return c;
    }
    const farMomentAt = (s)=>L.camera.moments.find((f)=>f.kind === 'far' && s > f.from - f.ramp && s < f.to + f.ramp);
    function labelSpot(lm, s0 = null) {
        const key = lm.id || lm.name;
        if (labelAt.has(key)) return labelAt.get(key);
        const rad = Math.max(LABEL.rad, tagDims(lm).w * LABEL.wK);
        const [x, z] = lm.pos, X = LMX.get(lm.id), foot = X && X.foot || LMF.get(lm.id) || [], q = s0 != null ? {
            s: s0
        } : nearRoute(X && X.at ? X.at[0] : x, X && X.at ? X.at[1] : z, 60), fm = farMomentAt(q.s), b = (fm ? fm.bearing : layout.cameraYawAt(q.s)) * DEG, fxv = Math.sin(b), fzv = -Math.cos(b);
        const zone = (cx, cz)=>[
                cx - fxv * LABEL.clear[0],
                cz - fzv * LABEL.clear[0],
                LABEL.clear[1]
            ];
        let lx = x, lz = z, done = false;
        const TV = TG.style.view, stand = standCam(BEAT_S.get(lm.id) ?? q.s), vc = TV.noSign.includes(lm.id) ? stand : spotCam(lm.id, BEAT_S.get(lm.id) ?? q.s), cv = new THREE.Vector3();
        const hwT = tagDims(lm).w / 2;
        const seen = (cx, cz)=>{
            cv.set(cx, TV.h, cz).project(stand);
            if (cv.z > 1 || Math.abs(cv.x) > TV.stand[0] || Math.abs(cv.y) > TV.stand[1]) return false;
            cv.set(cx, TV.h, cz).project(vc);
            if (cv.z > 1 || Math.abs(cv.x) > TV.x || cv.y < TV.y[0] || cv.y > TV.y[1]) return false;
            const ax = vc.position.x, az = vc.position.z, dl = Math.hypot(cx - ax, cz - az) || 1, px = -(cz - az) / dl, pz = (cx - ax) / dl;
            return [
                -hwT,
                0,
                hwT
            ].every((o)=>{
                const dx = cx + px * o - ax, dz = cz + pz * o - az, L2 = dx * dx + dz * dz || 1;
                return !foot.some(([ex, ez, er])=>{
                    const t = ((ex - ax) * dx + (ez - az) * dz) / L2;
                    if (t <= 0 || t >= 1) return false;
                    return Math.hypot(ax + dx * t - ex, az + dz * t - ez) < er * TV.occlude;
                });
            });
        };
        const alongV = [];
        for(let a = TV.along[0]; a <= TV.along[1]; a += TV.along[2])alongV.push(a);
        for (const [strict, view] of [
            [
                true,
                true
            ],
            [
                false,
                true
            ],
            [
                true,
                false
            ],
            [
                false,
                false
            ]
        ]){
            if (done) break;
            let best = null;
            for (const along of view ? alongV : LABEL.along){
                if (!view && done) break;
                const [px, pz] = layout.pointAt(q.s + along), [ax, az] = layout.pointAt(q.s + along + 2), tl = Math.hypot(ax - px, az - pz) || 1, nx0 = -(az - pz) / tl, nz0 = (ax - px) / tl, far = Math.sign(nx0 * fxv + nz0 * fzv) || 1;
                for (const sd of view && TV.nearSide.includes(lm.id) ? [
                    -far
                ] : [
                    far,
                    -far
                ]){
                    if (!view && done) break;
                    for (const ex of view ? TV.offs : [
                        0
                    ]){
                        const cx = px + nx0 * sd * (LABEL.off + ex), cz = pz + nz0 * sd * (LABEL.off + ex), zn = zone(cx, cz);
                        if (wetFast(cx, cz) || layout.onBridge(q.s + along, 0) || foot.some(([fx, fz, er])=>Math.hypot(fx - cx, fz - cz) < er + rad) || on3cSpot(cx, cz, rad + LABEL.prop) || strict && CP.items.some((c)=>c.clear && c.at === lm.id && Math.hypot(c.x - cx, c.z - cz) < c.clear + hwT * 0.5)) continue;
                        if (strict && (onLm(zn[0], zn[1], zn[2] * 0.6) || on3cSpot(zn[0], zn[1], zn[2]))) continue;
                        if (!view) {
                            lx = cx;
                            lz = cz;
                            done = true;
                            break;
                        }
                        if (!seen(cx, cz)) continue;
                        const AT = TV.at[lm.id], sc = (AT ? (cv.y - AT[1]) ** 2 + (cv.x - AT[0]) ** 2 : (cv.y - TV.aim[1]) ** 2 + 0.3 * (Math.abs(cv.x) - TV.aim[0]) ** 2) + 0.00002 * along * along;
                        if (!best || sc < best.sc) best = {
                            sc,
                            cx,
                            cz
                        };
                    }
                }
                if (!view && done) break;
            }
            if (view && best) {
                lx = best.cx;
                lz = best.cz;
                done = true;
            }
        }
        const sp = {
            x: lx,
            z: lz,
            hw: tagDims(lm).w / 2,
            tall: tagDims(lm).h + tagDims(lm).P,
            zone: zone(lx, lz),
            cam: [
                vc.position.x,
                vc.position.y,
                vc.position.z
            ],
            face: (()=>{
                vc.getWorldDirection(cv);
                return Math.atan2(-cv.x, -cv.z);
            })()
        };
        labelAt.set(key, sp);
        labelZones.push(sp.zone);
        return sp;
    }
    for (const lm of L.landmarks){
        if (lm.mode === 'scenery') continue;
        const br = lm.kind === 'bridge' && lm.mode === 'fixed' ? ARCHES.find((q)=>q.name === lm.name) : null;
        labelSpot(lm, br ? br.from - LABEL.bridge : null);
    }
    const tagCorr = [], walkCorr = [], tagCorrTall = [];
    {
        const TC = TG.style.view;
        for (const sp of labelAt.values()){
            if (!sp.cam) continue;
            const [cx, cy, cz] = sp.cam, dx = cx - sp.x, dz = cz - sp.z, dl = Math.hypot(dx, dz) || 1, sl = Math.max(0.05, (cy - TC.h) / dl), len = Math.max(0, (TC.treeH - TC.h) / sl), lenW = Math.max(0, (TC.walkH - TC.h) / sl);
            for(let d = len + TC.corrStep, lenT = Math.max(0, (TC.treeHTall - TC.h) / sl); d <= lenT; d += TC.corrStep)tagCorrTall.push([
                sp.x + dx / dl * d,
                sp.z + dz / dl * d,
                TC.corrR,
                TC.h + sl * d
            ]);
            for(let d = 0; d <= len; d += TC.corrStep){
                tagCorr.push([
                    sp.x + dx / dl * d,
                    sp.z + dz / dl * d,
                    TC.corrR
                ]);
                if (d <= lenW) walkCorr.push([
                    sp.x + dx / dl * d,
                    sp.z + dz / dl * d,
                    TC.walkR
                ]);
            }
        }
        if (L.santan.length && BEAT_S.has('santan')) {
            const vc = camAtS(BEAT_S.get('santan')), [cx, cy, cz] = [
                vc.position.x,
                vc.position.y,
                vc.position.z
            ];
            for (const t of L.santan){
                const [x0, z0] = t.pos, dx = cx - x0, dz = cz - z0, dl = Math.hypot(dx, dz) || 1, len = Math.max(0, (TC.treeH - 2.5) / Math.max(0.05, (cy - 2.5) / dl));
                for(let d = 2; d <= len; d += TC.corrStep)tagCorr.push([
                    x0 + dx / dl * d,
                    z0 + dz / dl * d,
                    TC.corrR
                ]);
            }
        }
    }
    {
        const TC = TG.style.view;
        for (const [id, X] of LMX){
            if (!X.set || !BEAT_S.has(id)) continue;
            for (const [px, pz, kind] of X.set){
                if (kind !== 'koiPond') continue;
                const vc = camAtS(BEAT_S.get(id)), cy = vc.position.y, dx = vc.position.x - px, dz = vc.position.z - pz, dl = Math.hypot(dx, dz) || 1, sl = cy / dl;
                for(let d = KOI_POND.d / 2; d * sl <= TC.treeHTall; d += TC.corrStep)tagCorrTall.push([
                    px + dx / dl * d,
                    pz + dz / dl * d,
                    KOI_POND.w / 2,
                    sl * d
                ]);
            }
        }
    }
    const onWalkCorr = (x, z)=>walkCorr.some(([tx, tz, tr])=>Math.abs(tx - x) < tr && Math.abs(tz - z) < tr && Math.hypot(tx - x, tz - z) < tr);
    const onTagTall = (x, z, r, top)=>tagCorrTall.some(([tx, tz, tr, hl])=>top > hl && Math.abs(tx - x) < tr + r && Math.abs(tz - z) < tr + r && Math.hypot(tx - x, tz - z) < tr + r);
    const topOf = (k)=>K[k] && K[k].pts ? Math.max(...K[k].pts.map((p)=>p[1])) : 0;
    const onTag = (x, z, r)=>tagCorr.some(([tx, tz, tr])=>Math.abs(tx - x) < tr + r && Math.abs(tz - z) < tr + r && Math.hypot(tx - x, tz - z) < tr + r);
    const onLmT = (x, z, r)=>onLm(x, z, r) || onTag(x, z, r);
    let towerSil = null;
    const lateLm = (lm)=>C.lake.ownLean.kinds.includes(lm.kind) || C.lake.ownLean.ids.includes(lm.id);
    function landmarkPieces(list, lm) {
        return lateLm(lm) ? ownLean(lm.pos[0], lm.pos[1], ()=>landmarkPieces0(list, lm)) : landmarkPieces0(list, lm);
    }
    function landmarkPieces0(list, lm) {
        const [x, z] = lm.pos, yaw = faceCam(), lo = {
            pxPerUnit: 14,
            effects: 0
        };
        const cache = LMC.get(lm.id) || LMC.set(lm.id, []).get(lm.id);
        let ck = 0;
        const mk = (fn)=>{
            if (ck >= cache.length) cache.push(fn());
            return cache[ck++];
        };
        const put = (h, px = x, pz = z)=>{
            h.lake = {
                x: px,
                z: pz,
                keep: true,
                lm: lm.id
            };
            h.group.visible = false;
            h.reset(0);
            list.push(h);
            return h;
        };
        const card = (pts, paint, opts)=>{
            const mat = mk(()=>H.printed(pts, paint, {
                    res: opts.res || 1
                }));
            return put(H.popup(pts, null, {
                ...opts,
                materials: mat
            }), opts.x, opts.z);
        };
        const structPut = (node, height, px, pz, pyaw, walkable = true)=>{
            const h = put(H.popup(null, null, {
                node,
                height,
                x: px,
                z: pz,
                yaw: pyaw,
                self: true,
                level: true,
                sight: false
            }), px, pz);
            if (node.userData.staged) {
                const k = C.lake.stagedRise;
                h.spring.kUp *= k * k;
                h.spring.cUp *= k;
            }
            h.lake.struct = walkable;
            h.lake.node = node;
            if (!prebuilding) bridgeIn(h);
            return h;
        };
        const label = (s0 = null)=>{
            const n = mk(()=>tagCard(lm)), sp = labelSpot(lm, s0);
            clashAdd(sp.x, sp.z, true, list, Math.max(LABEL.rad, tagDims(lm).w * LABEL.wK));
            labelSpots.set(lm.name, {
                x: sp.x,
                z: sp.z,
                wet: wetFast(sp.x, sp.z)
            });
            const y0 = sp.face ?? yaw + farTurn(sp.x, sp.z), h = card(n.pts, n.paint, {
                x: sp.x,
                z: sp.z,
                yaw: y0,
                res: TG.style.res
            });
            h.lake.label = true;
            h.lake.yaw0 = h.group.rotation.y;
            tagHinges.add(h);
        };
        if (lm.kind === 'isle') {
            if (lm.tag) {
                const n = mk(()=>tagCard(lm)), h = card(n.pts, n.paint, {
                    x,
                    z,
                    yaw: yawOf(ISL.bearing + 180),
                    res: TG.style.res,
                    scale: lm.k || 1
                });
                h.lake.label = true;
                h.lake.yaw0 = h.group.rotation.y;
                tagHinges.add(h);
                return;
            }
            Object.assign(structPut(mk(()=>{
                const n = lm.make();
                if (lm.glow) H.glowing(n);
                return lm.walk ? deckWalk(n, lm.name, x, z, lm.yaw) : n;
            }), lm.h, x, z, lm.yaw, !!lm.walk).lake, {
                reach: lm.reach || 0,
                night: !!lm.night
            });
            if (lm.lamp && !prebuilding) {
                const T = LL.isleTower, dx = Math.sin(lm.lamp), dz = Math.cos(lm.lamp);
                lampSrc.add({
                    ...T,
                    x: x + dx * T.toward,
                    z: z + dz * T.toward,
                    hx: x + dx * T.face,
                    hz: z + dz * T.face,
                    hy: T.halo,
                    kind: 'isleTower',
                    color: LL.color,
                    s: x,
                    h: list[list.length - 1],
                    list
                });
            }
            return;
        }
        if (lm.kind === 'quay') {
            const qy = lm.qy, node = mk(()=>{
                const n = deckWalk(quay(PAL, H.paper, qy.v, 5, {
                    ...LAKE_Q,
                    noStairs: ()=>st.mode.id === 'bike',
                    turn: qy.turn,
                    turnIn: qy.turnIn || 0,
                    bollard: qy.bollard,
                    water: WATER[2],
                    noApron: true
                }), lm.name, qy.x, qy.z, qy.yaw);
                H.walk.items[H.walk.items.length - 1].quayK = qy.k;
                return n;
            });
            structPut(node, QUAY.h + QUAY.pier[1] + 0.6, qy.x, qy.z, qy.yaw);
            {
                const px = qy.x - qy.wx * QUAYP.back, pz = qy.z - qy.wz * QUAYP.back;
                if (!qy.v && nearRoute(px, pz, 20).d > C.pathWidthMin / 2 + QUAYP.path && !onLm(px, pz, 0.5)) addPiece(list, quayProp(qy), px, pz, 1, 1, 0, qy.prop === 'bench' ? Math.atan2(qy.wx, qy.wz) : null);
            }
            return;
        }
        if (lm.kind === 'rental') {
            const [rx, rz] = layout.pointAt(lm.s), [ax, az] = layout.pointAt(lm.s + 2), tl = Math.hypot(ax - rx, az - rz) || 1;
            let nx = -(az - rz) / tl, nz = (ax - rx) / tl;
            if (wetFast(rx + nx * 8, rz + nz * 8) && !wetFast(rx - nx * 8, rz - nz * 8)) {
                nx = -nx;
                nz = -nz;
            }
            const ryaw = Math.atan2(-nz, nx), cam = (360 - layout.cameraYawAt(lm.s)) * Math.PI / 180 - ryaw;
            const node = mk(()=>rental(PAL, H.paper, 0, 7, {
                    ...LAKE_Q,
                    cam
                })), off = C.pathWidthMin / 2 + RENTAL_OFF + node.userData.reach;
            structPut(node, RENTAL.sign[0] + RENTAL.sign[2] + 0.3, rx + nx * off, rz + nz * off, ryaw, false);
            return;
        }
        if (lm.kind === 'santan') {
            const node = mk(()=>{
                const n = santan(PAL, H.paper, 3, {
                    ...LAKE_Q3E,
                    idx: lm.id.slice(-1)
                });
                santanNodes.push([
                    n,
                    x,
                    z
                ]);
                H.glowing(n);
                onSantan?.(n, x, z);
                return n;
            });
            structPut(node, SANTAN.h, x, z, yaw, false);
            return;
        }
        if (lm.kind === 'pagoda') {
            if (lm.id === 'baochu') return;
            const node = mk(()=>litK(leifeng(PAL, H.paper, 5, LAKE_Q3E), LT.lakeGlow.leifeng));
            towerSil = node.userData.sil;
            structPut(node, leifengHeight(), x, z, yaw, false);
            label();
            return;
        }
        if (lm.kind === 'zig') {
            const sg = lm.seg, node = mk(()=>deckWalk(zigBridge(PAL, H.paper, sg.k % 2, 3, {
                    ...LAKE_Q,
                    miter: sg.miter,
                    wet: zigWet(sg)
                }), lm.name, sg.x, sg.z, sg.yaw));
            structPut(node, ZIG.h + ZIG.railH + 0.6, sg.x, sg.z, sg.yaw);
            return;
        }
        if (lm.kind === 'dock') {
            const dk = lm.dk, node = mk(()=>{
                const n = dock(PAL, H.paper, 0, 6, {
                    ...LAKE_Q,
                    noStairs: ()=>st.mode.id === 'bike',
                    boatSide: dk.boatSide
                });
                if (dk.ferry) n.add(dockSign(PAL, H.paper, dk, dk.isle ? ISL.bearing : layout.cameraYawAt(dk.s), dk.isle ? IC.dock.heading + FE.view.side : FLINE.lookNear(dk.x, dk.z), LAKE_Q));
                return deckWalk(n, lm.name, dk.x, dk.z, dk.yaw);
            });
            structPut(node, DOCK.boat.canopy[2] + 0.8, dk.x, dk.z, dk.yaw);
            return;
        }
        if (lm.id === 'changqiao' && CQB) {
            const node = mk(()=>deckWalk(slabBridge(PAL, H.paper, CQ.variant, 5, LAKE_Q), lm.name, CQB.bx, CQB.bz, CQB.yaw));
            structPut(node, SLAB3D[CQ.variant].rise + 1, CQB.bx, CQB.bz, CQB.yaw);
        }
        if (LMX.has(lm.id) && LMX.get(lm.id).k3) {
            const X = LMX.get(lm.id), T = build3e3(lm.id), P3 = PUT3[lm.id];
            let ti = 0;
            if (P3) structPut(mk(T[ti++]), P3() + 0.6, X.at[0], X.at[1], X.yaw, false);
            (X.ponds || []).forEach(([px, pz, pyaw])=>structPut(mk(T[ti++]), LOTUS_POND.stalk[1] + 1.6, px, pz, pyaw, false));
            if (X.landPond) structPut(mk(T[ti++]), KOI_POND.lotus.stalk[1] + 1.6, ...X.landPond, false);
            if (X.fountain) {
                for (const [dx, dz] of LL.fountainLamps.at)lampSrc.add({
                    ...LL.fountainLamps,
                    x: X.fountain[0] + dx,
                    z: X.fountain[1] + dz,
                    hx: X.fountain[0] + dx,
                    hz: X.fountain[1] + dz,
                    hy: LL.fountainLamps.halo,
                    kind: 'stoneLantern',
                    s: lm.s,
                    list
                });
                {
                    const fn = mk(T[ti++]);
                    if (fn.userData.dance) dancing.add(fn);
                    fn.userData.onLand = (x, z)=>lifeRing.fn && lifeRing.fn(LF.ripples.drop, x, z);
                    structPut(fn, FOUNTAIN.mid.h + 0.8, ...X.fountain, false);
                }
                {
                    const cn = mk(T[ti++]);
                    if (cn.userData.dance) dancing.add(cn);
                    structPut(cn, CROWD.people[3][2] + 0.8, ...X.crowd, false);
                }
            }
            label();
            return;
        }
        if (lm.kind === 'bridge' && LMX.has(lm.id)) {
            const X = LMX.get(lm.id);
            for (const [px, pz, kind, v] of X.set || [])if (kind === 'kiosk') structPut(mk(()=>cardGroup(PAL, H.paper, 5, LAKE_Q3E2, build3c, v)), LMS.h.kiosk + 1, px, pz, X.yaw, false);
        }
        if (lm.kind === 'bridge') {
            const br = lm.mode === 'fixed' ? ARCHES.find((b)=>b.name === lm.name) : null;
            if (br) {
                const vi = Math.max(0, ARCH3D.findIndex((S)=>S.name === br.name)), S = ARCH3D[vi], span = br.to - br.from;
                if (Math.abs(S.span - span) > 0.5) throw new Error(`湖景拱桥：${br.name} 桥跨 ${span.toFixed(1)} 与件 ${S.name} 的 ${S.span} 对不上`);
                const [bx, bz] = layout.pointAt((br.from + br.to) / 2), [ax, az] = layout.pointAt(br.from), [cx, cz] = layout.pointAt(br.to), byaw = Math.atan2(cx - ax, cz - az);
                const node = mk(()=>deckWalk(archBridge(PAL, H.paper, vi, ARCHES.indexOf(br) + 1, S.prints ? ARCHES.indexOf(br) % S.prints.length : null, LAKE_Q), br.name, bx, bz, byaw));
                structPut(node, S.rise + 1.4, bx, bz, byaw);
                label(br.from - LABEL.bridge);
                return;
            }
            if (lm.mode === 'scenery') {
                const cw = (L.sceneryCauseways || []).map((c)=>c.centerline).find((c)=>c.some(([px, pz])=>Math.hypot(px - x, pz - z) < 3));
                let cyaw = yaw + Math.PI / 2;
                if (cw) {
                    let i = 0;
                    cw.forEach(([px, pz], k)=>{
                        if (Math.hypot(px - x, pz - z) < Math.hypot(cw[i][0] - x, cw[i][1] - z)) i = k;
                    });
                    const a = cw[Math.max(0, i - 3)], b = cw[Math.min(cw.length - 1, i + 3)];
                    cyaw = Math.atan2(b[0] - a[0], b[1] - a[1]);
                }
                const node = mk(()=>deckWalk(archBridge(PAL, H.paper, 0, 7, 0, LAKE_Q), lm.name, x, z, cyaw));
                structPut(node, ARCH3D[0].rise + 1.4, x, z, cyaw);
                return;
            }
        }
        if (SPANX.has(lm.id)) {
            const X = SPANX.get(lm.id);
            structPut(mk(()=>spanPaifang(PAL, H.paper, 11 + X.v, {
                    ...LAKE_Q3E2,
                    v: X.v
                }, build3c(PAL, 'paifang', X.v))), X.h + 0.6, X.at[0], X.at[1], X.yaw, false);
            if (!LMX.has(lm.id)) {
                label();
                return;
            }
        }
        if (LMX.has(lm.id) && LMX.get(lm.id).set) {
            const X = LMX.get(lm.id);
            for (const [px, pz, kind, v, sc] of X.set){
                const n0 = list.length;
                if (kind === 'koiPond') {
                    structPut(mk(()=>koiPond(PAL, H.paper, 2, LAKE_Q3E3)), KOI_POND.rail.h + 0.6, px, pz, X.yaw, false);
                    continue;
                }
                if (kind === 'kiosk') {
                    structPut(mk(()=>cardGroup(PAL, H.paper, 5 + v, LAKE_Q3E2, build3c, v)), LMS.h.kiosk + 1, px, pz, X.yaw - Math.PI / 2, false);
                    continue;
                }
                lmOwn = true;
                addPiece(list, setKey(kind, v), px, pz, sc);
                lmOwn = false;
                for(let i = n0; i < list.length; i++)list[i].lake.lm = lm.id;
            }
            label();
            return;
        }
        if (lm.kind === 'bridge') {
            if (lm.mode !== 'scenery') label();
            return;
        }
        if (LMX.has(lm.id)) {
            const X = LMX.get(lm.id);
            if (X.hall) {
                const hall = mk(()=>litK(jingciHall(PAL, H.paper, 7, LAKE_Q3E2), LT.lakeGlow.jingciHall)), tw = mk(()=>{
                    const n = bellTower(PAL, H.paper, 8, LAKE_Q3E2);
                    H.glowing(n);
                    return n;
                });
                structPut(hall, jingciHeight(), X.hall[0], X.hall[1], X.yaw, false);
                structPut(tw, bellTowerHeight(), X.tower[0], X.tower[1], X.yaw, false);
            } else {
                const node = mk(()=>{
                    const n = pinghu(PAL, H.paper, 9, {
                        ...LAKE_Q3E2,
                        cam: X.cam
                    }, build3c);
                    H.glowing(n);
                    return n;
                });
                structPut(node, PINGHU.h + 8.8, X.at[0], X.at[1], X.yaw, false);
            }
            label();
            return;
        }
        throw new Error(`地标 ${lm.name}（${lm.id}）没有正式件：补进 LM_SETS 或专门的分支（E038：不许再用素色盒子占位）`);
    }
    const planQ = [], PLAN_MS = 3, SYNC = Q.has('sync');
    function makeChunk(ci, cj) {
        const c = {
            ci,
            cj,
            list: [],
            jobs: [],
            planned: false,
            t: 0
        };
        c.plan = planChunk(ci, cj, c);
        planQ.push(c);
        return c;
    }
    function pumpPlans(budgetMs) {
        const t0 = performance.now();
        while(planQ.length){
            const c = planQ[0], a = performance.now(), r = c.plan.next();
            c.t += performance.now() - a;
            if (r.done) {
                planQ.shift();
                c.plan = null;
                prof.chunk.push(c.t);
            }
            if (performance.now() - t0 > budgetMs) break;
        }
    }
    const PV_K = [], PV_D = [];
    const CWLANE = (L.sceneryCauseways || []).flatMap((cw)=>cw.centerline.filter((_, i)=>i % 2 === 0).map(([x, z])=>{
            const q = nearRoute(x, z, 20), w = C.lakeFill.causeway.lane;
            if (!(q.d < w)) return [
                x,
                z
            ];
            const e = cw.centerline.reduce((m, p)=>nearRoute(p[0], p[1], 20).d >= w && Math.hypot(p[0] - x, p[1] - z) < Math.hypot(m[0] - x, m[1] - z) ? p : m, cw.centerline[0]), [rx, rz] = layout.pointAt(q.s), [ax, az] = layout.pointAt(q.s + 1), tx = ax - rx, tz = az - rz, n = Math.hypot(tx, tz) || 1, sd = Math.sign((e[0] - rx) * -tz + (e[1] - rz) * tx) || 1;
            return [
                rx - tz / n * sd * w,
                rz + tx / n * sd * w
            ];
        }));
    function* planChunk(ci, cj, out) {
        const list = out.list, jobs = out.jobs, rnd = P2.rng((ci * 92821 ^ cj * 68917 ^ 0x5bd1) >>> 0 || 7), x0 = ci * CH, z0 = cj * CH, placed = [];
        for (const lm of landmarkAt.get(gk(ci, cj)) || []){
            jobs.push(()=>{
                const t0 = performance.now();
                landmarkPieces(list, lm);
                (prof.lmp ||= []).push(lm.id + ':' + (performance.now() - t0).toFixed(1));
            });
            placed.push([
                lm.pos[0],
                lm.pos[1],
                7
            ]);
        }
        for (const [px, pz] of CWLANE)if (px >= x0 - 14 && px <= x0 + CH + 14 && pz >= z0 - 14 && pz <= z0 + CH + 14) placed.push([
            px,
            pz,
            C.lakeFill.causeway.clear,
            1,
            'cw'
        ]);
        for (const q of SHOPS){
            for (const f of q.foot)if (f[0] > x0 - 14 && f[0] < x0 + CH + 14 && f[1] > z0 - 14 && f[1] < z0 + CH + 14) placed.push([
                f[0],
                f[1],
                f[2],
                1,
                'bld'
            ]);
            if (q.x >= x0 && q.x < x0 + CH && q.z >= z0 && q.z < z0 + CH) jobs.push(()=>{
                lmOwn = true;
                const h = addHouse(list, q.v, q.x, q.z, 1, null, q.yaw);
                lmOwn = false;
                if (h) h.lake.shop = q.id;
            });
        }
        for (const q of CP.items){
            if (q.x < x0 - 14 || q.x > x0 + CH + 14 || q.z < z0 - 14 || q.z > z0 + CH + 14) continue;
            const mine = q.x >= x0 && q.x < x0 + CH && q.z >= z0 && q.z < z0 + CH;
            placed.push([
                q.x,
                q.z,
                q.clear || q.r || (LOW.test(q.k) ? C.lakeFill.spacing.low : C.lakeFill.spacing.tree) * 0.8,
                1,
                'cp'
            ]);
            if (mine && q.k) jobs.push(()=>{
                const n0 = clashStat.skipped;
                if (/^houseT/.test(q.k)) {
                    const hh = addHouse(list, +q.k.slice(6), q.x, q.z, q.s || 1, q.u ?? null);
                    if (hh) hh.lake.cp = true;
                } else addPiece(list, q.k, q.x, q.z, q.s || 1, q.side || 1, q.turn || 0, q.face ?? null, 1, q.at);
                if (clashStat.skipped > n0) (prof.cpSkip ||= []).push([
                    q.at,
                    q.k,
                    q.x,
                    q.z
                ]);
            });
        }
        for (const q of ISL.flora)if (q.x >= x0 && q.x < x0 + CH && q.z >= z0 && q.z < z0 + CH) jobs.push(()=>ownLean(q.x, q.z, ()=>ISLE_PUT(list, q)));
        yield;
        const hold = (x, z, r, front, k)=>{
            placed.push([
                x,
                z,
                r,
                1,
                front != null ? 'bld' : '',
                k
            ]);
            if (front != null) placed.push([
                x + Math.sin(front) * BUILD3C.front[0],
                z + Math.cos(front) * BUILD3C.front[0],
                BUILD3C.front[1],
                1,
                'bld'
            ]);
        };
        VAR_REG.set(gk(ci, cj), placed);
        const nbrs = [], NB = Math.ceil(SAME_WIDE.r / CH);
        for(let di = -NB; di <= NB; di++)for(let dj = -NB; dj <= NB; dj++)if (di || dj) nbrs.push(gk(ci + di, cj + dj));
        const cpNear = CP.items.filter((q)=>q.k && q.x > x0 - SAME_WIDE.r && q.x < x0 + CH + SAME_WIDE.r && q.z > z0 - SAME_WIDE.r && q.z < z0 + CH + SAME_WIDE.r).map((q)=>[
                q.x,
                q.z,
                0,
                0,
                'cp',
                q.k
            ]);
        const rowNear = [];
        for(let di = -NB; di <= NB; di++)for(let dj = -NB; dj <= NB; dj++)for (const q of rowAt.get(gk(ci + di, cj + dj)) || [])rowNear.push([
            q.x,
            q.z,
            0,
            0,
            'row',
            q.k
        ]);
        const zoneC = zoneAt(nearRoute(x0 + CH / 2, z0 + CH / 2, 64).s), capOf = (sp)=>zoneC.cap[sp] ?? SPECIES_MAX[sp] ?? SPECIES_MAX._;
        const pickVar = (sp, v0, x, z, free = false)=>{
            const R2 = SAME_WIDE.r * SAME_WIDE.r;
            let n = 0;
            const take = (ps, all)=>{
                for(let i = 0; i < ps.length; i++){
                    const p = ps[i];
                    if (!all && !p[5]) continue;
                    const dx = p[0] - x, dz = p[1] - z, d2 = dx * dx + dz * dz;
                    if (d2 < R2) {
                        PV_K[n] = p[5];
                        PV_D[n++] = d2;
                    }
                }
            };
            take(placed, false);
            for(let i = 0; i < nbrs.length; i++){
                const q = VAR_REG.get(nbrs[i]);
                if (q) take(q, false);
            }
            take(EXTRA_VARS, true);
            take(cpNear, true);
            take(rowNear, true);
            if (!sp) {
                let c = 0;
                for(let i = 0; i < n; i++)if (PV_K[i] === v0) c++;
                return c;
            }
            const pre = sp + 'T', r2 = SAME_R * SAME_R, gap = SM.gap[sp] || 0, looseSp = SM.lookFree.includes(sp), lr2 = C.lakeFill.lookR ** 2, lg2 = C.lakeFill.lookGap ** 2;
            let same = 0;
            for(let i = 0; i < n; i++)if (PV_K[i].startsWith(pre)) {
                if (PV_D[i] < r2) same++;
                if (PV_D[i] < gap * gap) return null;
            }
            if (same >= (free && looseSp ? SM.freeSpecies : capOf(sp))) return null;
            const fm = free && looseSp ? SM.freeMul : 1;
            for(let t = 0; t < 4; t++){
                const k = pre + (v0 + t) % 4;
                if (!K[k]) continue;
                const lk = LOOK[k];
                let a = 0, b = 0, c = 0, close = false;
                for(let i = 0; i < n; i++){
                    const q = PV_K[i], d2 = PV_D[i];
                    if (q === k) {
                        b++;
                        if (d2 < r2) a++;
                    }
                    if (LOOK[q] === lk) {
                        if (d2 < lr2) c++;
                        if (d2 < lg2) close = true;
                    }
                }
                if (a < SAME_MAX && b < SAME_WIDE.max && c < C.lakeFill.lookMax * fm && (fm > 1 || !close)) return k;
            }
            return null;
        };
        const hits = (x, z, r, skipBld = false)=>{
            for(let i = 0; i < placed.length; i++){
                const p = placed[i];
                if (skipBld && p[4] === 'bld') continue;
                const dx = p[0] - x, dz = p[1] - z, q = p[2] + r;
                if (dx * dx + dz * dz < q * q) return true;
            }
            return false;
        };
        yield;
        const near3c = [];
        for(let di = -1; di <= 1; di++)for(let dj = -1; dj <= 1; dj++)if (di || dj) near3c.push(...spots3c.get(gk(ci + di, cj + dj)) || []);
        const hits3c = (x, z, r)=>near3c.some((p)=>Math.hypot(p.x - x, p.z - z) < p.rad + r);
        yield;
        const garden = (bx, bz, front, seed)=>{
            const fx = Math.sin(front), fz = Math.cos(front), gt = GARDEN.trees.filter((m)=>mixAt(nearRoute(bx, bz, 64).s).includes(m)), tree = (gt.length ? gt : GARDEN.trees)[seed % (gt.length || GARDEN.trees.length)];
            const spots = [
                [
                    GARDEN.side,
                    0,
                    tree
                ],
                [
                    -GARDEN.side,
                    0,
                    tree
                ],
                [
                    GARDEN.side * 0.45,
                    -GARDEN.back,
                    'taihu'
                ],
                [
                    -GARDEN.side * 0.55,
                    -GARDEN.back,
                    'taihu'
                ],
                [
                    GARDEN.side * 0.8,
                    GARDEN.fore,
                    'chrys'
                ],
                [
                    -GARDEN.side * 0.8,
                    GARDEN.fore,
                    'chrys'
                ]
            ];
            spots.forEach(([a, b, sp], i)=>{
                const x = bx + fz * a + fx * b, z = bz - fx * a + fz * b, r = LOW.test(sp) ? 2.0 : GARDEN.rad;
                if (wetFast(x, z) || hits(x, z, r, true) || hits3c(x, z, r) || nearRoute(x, z, 20).d < C.pathWidthMin / 2 + 2.2) return;
                const k = pickVar(sp, seed + (i >> 1), x, z);
                if (!k) return;
                placed.push([
                    x,
                    z,
                    r,
                    1,
                    '',
                    k
                ]);
                jobs.push(()=>addPiece(list, k, x, z, 0.95 + i % 2 * 0.06, i % 2 ? 1 : -1));
            });
        };
        for (const p of spots3c.get(gk(ci, cj)) || []){
            if (hits(p.x, p.z, p.rad, p.pair)) continue;
            hold(p.x, p.z, p.rad, p.front, p.k);
            jobs.push(()=>addPiece(list, p.k, p.x, p.z, 1, 1, p.extra, p.face, p.lampK));
            if (p.front != null) garden(p.x, p.z, p.front, Math.abs(Math.floor(p.x * 7 + p.z * 13)));
        }
        yield;
        const r3 = P2.rng((ci * 7919 ^ cj * 104729 ^ 0x3c3c) >>> 0 || 11), c3 = r3();
        for(let n = 0; n < 20; n++){
            if ((n & 31) === 31) yield;
            const x = x0 + BLD_EDGE + r3() * (CH - 2 * BLD_EDGE), z = z0 + BLD_EDGE + r3() * (CH - 2 * BLD_EDGE), q = nearRoute(x, z, 40), u = r3();
            if (q.side > 0 || q.d < BUILD3C.d[0] || q.d > BUILD3C.d[1]) continue;
            const reg = mixRegion(q.s), opts = BUILD3C.mix[reg];
            if (!opts || c3 >= (BUILD3C.chance[reg] ?? BUILD3C.chance0)) break;
            if (wetFast(x, z) || wetFast(x + 6, z) || wetFast(x - 6, z) || wetFast(x, z + 6) || wetFast(x, z - 6) || !freeOf3c(x, z)) continue;
            if (hits(x, z, BUILD3C.rad) || hits3c(x, z, BUILD3C.rad) || onLmT(x, z, BUILD3C.rad) || onTagTall(x, z, HOUSE.clash, HOUSE.teaTop)) continue;
            const k = bldKey(opts[Math.floor(u * opts.length)], Math.floor(u * 997)), [rx, rz] = layout.pointAt(q.s);
            hold(x, z, BUILD3C.rad, Math.atan2(rx - x, rz - z));
            jobs.push(()=>addPiece(list, k, x, z, 1, 1));
            garden(x, z, Math.atan2(rx - x, rz - z), Math.floor(u * 997));
            break;
        }
        yield;
        for(let di = -1; di <= 1; di++)for(let dj = -1; dj <= 1; dj++)if (di || dj) {
            for (const q of rowAt.get(gk(ci + di, cj + dj)) || [])if (q.x > x0 - 8 && q.x < x0 + CH + 8 && q.z > z0 - 8 && q.z < z0 + CH + 8) placed.push([
                q.x,
                q.z,
                ROW.rad,
                0,
                'row'
            ]);
        }
        for (const q of rowAt.get(gk(ci, cj)) || []){
            const S = rowStat[q.zi];
            S.want++;
            let why = '';
            for (const ds of ROW.slide){
                const [x, z, s1] = q.at(ds), nq = nearRoute(x, z, 30), w = ROW.shore;
                if (nq.side > 0 || nq.d < C.pathWidthMin / 2 + 2.2 || layout.onBridge(s1, 0)) {
                    why = 'path';
                    continue;
                }
                if (wetFast(x, z) || wetFast(x + w, z) || wetFast(x - w, z) || wetFast(x, z + w) || wetFast(x, z - w)) {
                    why = 'wet';
                    continue;
                }
                const hit = placed.find(([px, pz, pr, hard, tg])=>Math.hypot(px - x, pz - z) < (pr + ROW.rad) * (tg === 'row' ? 0.8 : hard ? 1 : 0.6));
                if (hit) {
                    why = 'hit:' + (hit[4] || hit[5] || 'lm');
                    continue;
                }
                if (hits3c(x, z, ROW.rad)) {
                    why = 'hit3c';
                    continue;
                }
                if (onLmT(x, z, ROW.rad)) {
                    why = 'lm';
                    continue;
                }
                const k = q.k;
                if (onTagTall(x, z, ROW.rad, topOf(k) * q.sc)) {
                    why = 'tagTall';
                    continue;
                }
                why = 'ok';
                placed.push([
                    x,
                    z,
                    ROW.rad,
                    1,
                    'row'
                ]);
                jobs.push(()=>addPiece(list, k, x, z, q.sc, q.i % 2 ? 1 : -1));
                break;
            }
            S[why] = (S[why] || 0) + 1;
        }
        yield;
        const cityAt = [];
        for(let n = 0, got = 0; n < CITY.tries && got < CITY.cap; n++){
            const x = x0 + rnd() * CH, z = z0 + rnd() * CH, q = nearRoute(x, z, 40), w = 6 + rnd() * 2, wh = 3.6 + rnd() * 1.5, yj = (rnd() - 0.5) * 0.4;
            if (!(q.d > CITY.d[0] && q.d < CITY.d[1]) || q.side > 0 || regionAt(q.s) !== '东岸城市边' || wetFast(x, z) || onLmT(x, z, CITY.rad) || hits3c(x, z, CITY.rad)) continue;
            if (placed.some(([px, pz, pr])=>Math.hypot(px - x, pz - z) < (pr + CITY.rad) * 0.7) || cityAt.some(([px, pz])=>Math.hypot(px - x, pz - z) < HOUSE.gap) || onTagTall(x, z, CITY.rad, HOUSE.cityTop)) continue;
            got++;
            cityAt.push([
                x,
                z
            ]);
            placed.push([
                x,
                z,
                5
            ]);
            const hv = houseIndex(CITY.house[(Math.floor((w - 6) * 497) + got) % CITY.house.length]);
            jobs.push(()=>addHouse(list, hv, x, z, 0.92 + (wh - 3.6) / 1.5 * 0.12, yj / 0.4 + 0.5));
        }
        const tryPlace = (x, z, q, u, kpick, sc)=>{
            const reg = mixRegion(q.s), mix0 = mixAt(q.s), why = (r)=>{
                if (q.d <= DENSITY.near) {
                    const o = fillStat[reg] || (fillStat[reg] = {});
                    o[r] = (o[r] || 0) + 1;
                }
            };
            if (q.d < C.pathWidthMin / 2 + 2.2 || q.d > 60) return why('path');
            if (q.d > DENSITY.near && u > DENSITY.farKeep) return;
            if (wetFast(x, z)) return why('wet');
            const wet = wetFast(x + 4, z) || wetFast(x - 4, z) || wetFast(x, z + 4) || wetFast(x, z - 4);
            let sp = mix0[Math.floor(kpick * mix0.length)];
            const front = rowFront(q);
            if (front && !LOW.test(sp)) {
                const lw = mix0.filter((m)=>LOW.test(m));
                sp = lw[Math.floor(kpick * 131) % lw.length];
            } else if (!front && LOW.test(sp) && q.side < 0 && q.d <= LAND_TREE.d && u < LAND_TREE.bias) {
                const tl = mix0.filter((m)=>!LOW.test(m));
                sp = tl[Math.floor(kpick * 131) % tl.length];
            }
            if (wet && !front && !LOW.test(sp) && kpick < C.lakeFill.shoreWillow) sp = 'willow';
            const shoreLow = q.side > 0 && q.d < CSC.tallFrom;
            if (shoreLow) {
                if (q.d < CSC.lowFrom || !shoreOn(q.s)) return why('shoreOff');
                const lw = mix0.filter((m)=>LOW.test(m));
                sp = lw[Math.floor(kpick * 97) % lw.length];
            }
            const SPC = C.lakeFill.spacing, rad = (LOW.test(sp) ? SPC.low : SPC.tree) * (q.d <= SPC.nearD ? SPC.nearK : 1), side = Math.floor(kpick * 131) % 2 ? 1 : -1;
            if (placed.some(([px, pz, pr, hard])=>Math.hypot(px - x, pz - z) < (pr + rad) * (hard ? 1 : 0.6))) return why('hit');
            if (hits3c(x, z, rad)) return why('hit3c');
            if (onLmT(x, z, rad)) return why('lm');
            let k = pickVar(sp, Math.floor(kpick * 997), x, z);
            if (!k) {
                const alt = mix0.filter((m)=>m !== sp && LOW.test(m) === LOW.test(sp) && !((shoreLow || front) && !LOW.test(m)));
                let a = Math.floor(kpick * 389);
                while(!k && alt.length)k = pickVar(alt.splice(a++ % alt.length, 1)[0], Math.floor(kpick * 997), x, z);
            }
            if (!k) return why('cap:' + sp);
            if (onTagTall(x, z, rad, topOf(k) * sc)) return why('tagTall');
            why('ok');
            const sc1 = shoreLow ? (SHORE_CLUSTER.scale[0] + kpick * (SHORE_CLUSTER.scale[1] - SHORE_CLUSTER.scale[0])) * (q.d >= FORE.d ? FORE.k : 1) : sc;
            placed.push([
                x,
                z,
                rad,
                hardOf(k),
                '',
                k
            ]);
            jobs.push(()=>addPiece(list, k, x, z, sc1, side));
            const lows = mix0.filter((m)=>LOW.test(m));
            const GR = shoreLow ? SHORE_CLUSTER : GROUP;
            const inCl = new Set([
                sp
            ]);
            if ((shoreLow || !LOW.test(sp)) && lows.length && q.d <= DENSITY.near && (shoreLow || rnd() < GROUP.p)) for(let g = 0, gn = GR.n[0] + Math.floor(rnd() * (GR.n[1] - GR.n[0] + 1)); g < gn; g++){
                const a = rnd() * Math.PI * 2, rr = GR.ring[0] + rnd() * (GR.ring[1] - GR.ring[0]), gx = x + Math.cos(a) * rr, gz = z + Math.sin(a) * rr, gr = 2.2, left = lows.filter((m)=>!inCl.has(m));
                const gq = nearRoute(gx, gz, 20), inWater = wetFast(gx, gz);
                let gsp = left.length ? left[Math.floor(rnd() * left.length)] : null;
                if (inWater && shoreLow) gsp = inCl.has('reed') ? 'cattail' : 'reed';
                if (!gsp || inCl.has(gsp) || inWater && !shoreLow || gq.d < C.pathWidthMin / 2 + 2.2 || gq.side > 0 && gq.d < CSC.lowFrom) continue;
                if (placed.some(([px, pz, pr, hard])=>Math.hypot(px - gx, pz - gz) < (pr + gr) * (hard ? 1 : 0.6)) || hits3c(gx, gz, gr) || onLmT(gx, gz, gr)) continue;
                const gk2 = pickVar(gsp, Math.floor(rnd() * 4), gx, gz), gs = shoreLow ? 0.95 + rnd() * 0.3 : 0.8 + rnd() * 0.3, gside = rnd() < 0.5 ? 1 : -1;
                if (!gk2) continue;
                inCl.add(gsp);
                placed.push([
                    gx,
                    gz,
                    gr,
                    hardOf(gk2),
                    '',
                    gk2
                ]);
                jobs.push(()=>addPiece(list, gk2, gx, gz, gs, gside));
            }
        };
        const RB = C.lakeFill.regionBoost[mixRegion(nearRoute(x0 + CH / 2, z0 + CH / 2, 64).s)] ?? 1;
        for(let n = 0; n < DENSITY.tries * RB && placed.length < DENSITY.cap * RB; n++){
            if ((n & 31) === 31) yield;
            const x = x0 + rnd() * CH, z = z0 + rnd() * CH, q = nearRoute(x, z, 64), u = rnd(), kpick = rnd(), sc = 0.85 + rnd() * 0.35;
            tryPlace(x, z, q, u, kpick, sc);
        }
        yield;
        for(let n = 0, m0 = placed.length; n < NEAR_FILL.tries * RB && placed.length - m0 < NEAR_FILL.cap * RB; n++){
            if ((n & 31) === 31) yield;
            const x = x0 + rnd() * CH, z = z0 + rnd() * CH, q = nearRoute(x, z, 30);
            if (q.d < NEAR_FILL.d[0] || q.d > NEAR_FILL.d[1]) continue;
            const n0 = placed.length, u1 = rnd(), k1 = rnd(), sc1 = 0.85 + rnd() * 0.35;
            tryPlace(x, z, q, u1, k1, sc1);
            if (placed.length === n0) {
                const [rx, rz] = layout.pointAt(q.s), dl = Math.hypot(x - rx, z - rz) || 1, x2 = x + (x - rx) / dl * NEAR_FILL.step, z2 = z + (z - rz) / dl * NEAR_FILL.step, q2 = nearRoute(x2, z2, 30);
                if (q2.d <= NEAR_FILL.d[1] + NEAR_FILL.step) tryPlace(x2, z2, q2, u1, k1, sc1);
            }
        }
        yield;
        const midCells = new Set();
        for(let n = 0; n < 260; n++){
            if ((n & 31) === 31) yield;
            const x = x0 + rnd() * CH, z = z0 + rnd() * CH, q = nearRoute(x, z, 24), lake = q.side > 0;
            const [d0, d1] = lake ? MID_GROUP.dLake : MID_GROUP.d;
            if (q.d < d0 || q.d > d1 || wetFast(x, z) || layout.onBridge(q.s, 0)) continue;
            const cell = Math.floor(q.s / MID_GROUP.cell), ck = cell * 2 + (lake ? 1 : 0);
            if (midCells.has(ck) || (Math.imul(ck, 2246822519) >>> 0) % 1000 / 1000 >= MID_GROUP.keep) continue;
            midCells.add(ck);
            const [rx, rz] = layout.pointAt(q.s), dl = Math.hypot(x - rx, z - rz) || 1, nx = (x - rx) / dl, nz = (z - rz) / dl, tx = -nz, tz = nx;
            const mix0 = mixAt(q.s), trees = mix0.filter((m)=>!LOW.test(m)), lows = mix0.filter((m)=>LOW.test(m));
            const face = Math.atan2(rx - x, rz - z), members = [];
            const tall = !lake || q.d + MID_GROUP.back >= CSC.tallFrom;
            if (tall) members.push([
                trees[Math.floor(rnd() * trees.length)],
                MID_GROUP.back,
                (rnd() - 0.5) * 2 * MID_GROUP.lat,
                3.0
            ]);
            const mds = MID_GROUP.mids.filter((m)=>m === 'bench' || m === 'stoneLantern' || trees.includes(m)), mid = mds[Math.floor(rnd() * mds.length)];
            if (!lake || q.d >= CSC.tallFrom) members.push([
                mid,
                0.4,
                (rnd() - 0.5) * 2 * MID_GROUP.lat,
                2.0
            ]);
            const lw = lows.slice(), nl = MID_GROUP.low[0] + Math.floor(rnd() * (MID_GROUP.low[1] - MID_GROUP.low[0] + 1));
            for(let i = 0; i < nl && lw.length; i++)members.push([
                lw.splice(Math.floor(rnd() * lw.length), 1)[0],
                -MID_GROUP.front + (rnd() - 0.5) * 1.2,
                (i - (nl - 1) / 2) * 2.6 + (rnd() - 0.5),
                1.7
            ]);
            const m0 = placed.length;
            for (const [sp, dn, dt, gr] of members){
                const gx = x + nx * dn + tx * dt, gz = z + nz * dn + tz * dt, gq = nearRoute(gx, gz, 24);
                if (wetFast(gx, gz) || gq.d < C.pathWidthMin / 2 + 2.2 || gq.side > 0 && gq.d < CSC.lowFrom || gr > 2.5 && rowFront(gq)) continue;
                if (placed.some(([px, pz, pr, hard])=>Math.hypot(px - gx, pz - gz) < (pr + gr) * (hard ? 1 : 0.6)) || hits3c(gx, gz, gr) || onLmT(gx, gz, gr)) continue;
                let k, fc = null;
                if (sp === 'bench' || sp === 'stoneLantern') {
                    {
                        const n0 = Math.floor(rnd() * 997);
                        k = [
                            0,
                            1
                        ].map((t)=>bldKey(sp, n0 + t)).filter((kk)=>K[kk]).map((kk)=>[
                                kk,
                                pickVar('', kk, gx, gz)
                            ]).sort((a, b)=>a[1] - b[1])[0]?.[0];
                    }
                    if (!k || pickVar('', k, gx, gz) >= SAME_WIDE.max) continue;
                    if (sp === 'bench') fc = face;
                } else {
                    const alt = (gr > 2.5 ? trees : lows).filter((a)=>a !== sp);
                    k = pickVar(sp, Math.floor(rnd() * 4), gx, gz);
                    while(!k && alt.length)k = pickVar(alt.splice(Math.floor(rnd() * alt.length), 1)[0], Math.floor(rnd() * 4), gx, gz);
                    if (!k) continue;
                }
                placed.push([
                    gx,
                    gz,
                    gr,
                    hardOf(k),
                    '',
                    k
                ]);
                const gs = gr > 2.5 ? 0.9 + rnd() * 0.3 : 0.85 + rnd() * 0.3, gside = rnd() < 0.5 ? 1 : -1;
                jobs.push(()=>addPiece(list, k, gx, gz, fc != null ? 1 : gs, gside, 0, fc));
            }
            if (DBG) DBG.mid.push([
                x,
                z,
                placed.length - m0
            ]);
        }
        yield;
        if (FORE.on) for (const [fx, fz] of forePts()){
            if (fx < x0 || fx >= x0 + CH || fz < z0 || fz >= z0 + CH) continue;
            const q = nearRoute(fx, fz, 40);
            if (q.d < FORE.minD || layout.onBridge(q.s, 0)) continue;
            const mix0 = mixAt(q.s), wet = wetFast(fx, fz), h = (Math.imul(Math.round(fx * 10), 73856093) ^ Math.imul(Math.round(fz * 10), 19349663)) >>> 0;
            let pool;
            if (wet) {
                if (![
                    [
                        3,
                        0
                    ],
                    [
                        -3,
                        0
                    ],
                    [
                        0,
                        3
                    ],
                    [
                        0,
                        -3
                    ]
                ].some(([dx, dz])=>!wetFast(fx + dx, fz + dz))) continue;
                pool = [
                    'reed',
                    'cattail'
                ];
            } else pool = mix0.filter((m)=>LOW.test(m) && m !== 'taihu');
            const gr = 2.2 * FORE.big;
            if (!pool.length || placed.some(([px, pz, pr, hard])=>Math.hypot(px - fx, pz - fz) < (pr + gr) * (hard ? 0.8 : 0.4)) || hits3c(fx, fz, gr * 0.6) || onLmT(fx, fz, gr * 0.6)) continue;
            let k = null;
            for(let a = 0; a < pool.length && !k; a++)k = pickVar(pool[(h + a) % pool.length], h % 997, fx, fz);
            if (!k) continue;
            placed.push([
                fx,
                fz,
                gr,
                hardOf(k),
                '',
                k
            ]);
            jobs.push(()=>addPiece(list, k, fx, fz, FORE.big, h % 2 ? 1 : -1));
        }
        yield;
        for(let n = 0, m0 = placed.length; n < EDGE_ROW.tries && placed.length - m0 < EDGE_ROW.cap; n++){
            if ((n & 31) === 31) yield;
            const x = x0 + rnd() * CH, z = z0 + rnd() * CH, q = nearRoute(x, z, 12);
            if (q.side >= 0 || q.d < EDGE_ROW.off[0] || q.d > EDGE_ROW.off[1] || layout.onBridge(q.s, 0)) continue;
            const cell = Math.floor(q.s / EDGE_ROW.cell);
            if ((Math.imul(cell, 40503) >>> 0) % 1000 / 1000 >= EDGE_ROW.keep) continue;
            const mix0 = mixAt(q.s), lows = mix0.filter((m)=>LOW.test(m) && m !== 'taihu');
            const [ax, az] = layout.pointAt(q.s), [bx, bz] = layout.pointAt(q.s + 1), tl = Math.hypot(bx - ax, bz - az) || 1, tx = (bx - ax) / tl, tz = (bz - az) / tl;
            const used = new Set();
            for(let g = 0, gn = EDGE_ROW.n[0] + Math.floor(rnd() * (EDGE_ROW.n[1] - EDGE_ROW.n[0] + 1)); g < gn; g++){
                const step = g * (EDGE_ROW.gap[0] + rnd() * (EDGE_ROW.gap[1] - EDGE_ROW.gap[0])), off = (rnd() - 0.5) * 2 * EDGE_ROW.jit;
                const gx = x + tx * step + tz * off, gz = z + tz * step - tx * off, gr = 1.6;
                const left = lows.filter((m)=>!used.has(m)), pool = left.length ? left : lows, sp = pool[Math.floor(rnd() * pool.length)];
                const gq = nearRoute(gx, gz, 12);
                if (gq.side >= 0 || gq.d < EDGE_ROW.off[0] - 0.4 || wetFast(gx, gz)) continue;
                if (placed.some(([px, pz, pr, hard])=>Math.hypot(px - gx, pz - gz) < (pr + gr) * (hard ? 1 : 0.6)) || hits3c(gx, gz, gr) || onLmT(gx, gz, gr)) continue;
                const k = pickVar(sp, Math.floor(rnd() * 4), gx, gz);
                if (!k) continue;
                used.add(sp);
                placed.push([
                    gx,
                    gz,
                    gr,
                    hardOf(k),
                    '',
                    k
                ]);
                const gs = EDGE_ROW.size[0] + rnd() * (EDGE_ROW.size[1] - EDGE_ROW.size[0]), gside = rnd() < 0.5 ? 1 : -1;
                jobs.push(()=>addPiece(list, k, gx, gz, gs, gside));
            }
        }
        yield;
        const duckCells = new Set();
        const WB = C.lakeFill.waterBand;
        for(let n = 0, m = 0; n < WB.tries * RB && m < WB.cap * RB; n++){
            if ((n & 31) === 31) yield;
            const x = x0 + rnd() * CH, z = z0 + rnd() * CH, u = rnd(), sc = 0.85 + rnd() * 0.3;
            if (!wetFast(x, z)) continue;
            const q = nearRoute(x, z, 40);
            if (q.d < C.pathWidthMin / 2 + 1.5 || q.d > 30 || onBridgeAt(x, z)) continue;
            const lane = WB.boatLane.s.some(([a, b])=>q.s >= a && q.s < b);
            if (lane && (m >= WB.cap * RB * WB.boatLane.keep || n >= WB.tries * RB * WB.boatLane.keep)) continue;
            const shore = SHORE_R.find((r)=>SHORE_DIRS.some(([dx, dz])=>!wetFast(x + dx * r, z + dz * r))), openL = !lane && shore === undefined && q.d < WB.openLotus.d && WB.openLotus.regions.includes(regionAt(q.s));
            if (shore === undefined && !openL) continue;
            const lowOnly = q.side > 0 && q.d < CSC.tallFrom;
            let sp = null;
            if (shore <= 3 && !lowOnly && shoreOn(q.s)) sp = u < 0.5 ? 'cattail' : 'reed';
            else if (openL || shore > WB.lotusShore[0] && shore <= WB.lotusShore[1] && WATER_LOTUS.has(regionAt(q.s))) sp = u < 0.55 ? 'lotusPod' : 'wlotus';
            else if (shore > 5 && u < 0.5) sp = 'duck';
            if (!sp) continue;
            const rad = 1.8;
            if (placed.some(([px, pz, pr, hard])=>Math.hypot(px - x, pz - z) < (pr + rad) * (hard ? 1 : 0.6)) || hits3c(x, z, rad) || onLm(x, z, rad)) continue;
            const k = pickVar(sp, Math.floor(u * 997), x, z, WB.openLotus.regions.includes(regionAt(q.s)));
            if (!k) continue;
            if (sp === 'duck') {
                const cell = Math.floor(q.s / DUCKS.cell);
                if (duckCells.has(cell)) continue;
                duckCells.add(cell);
                for(let g = 0, gn = DUCKS.n[0] + Math.floor(rnd() * (DUCKS.n[1] - DUCKS.n[0] + 1)); g < gn; g++){
                    const a = rnd() * Math.PI * 2, rr = g ? DUCKS.ring[0] + rnd() * (DUCKS.ring[1] - DUCKS.ring[0]) : 0, dx = x + Math.cos(a) * rr, dz = z + Math.sin(a) * rr;
                    if (!wetFast(dx, dz) || onLm(dx, dz, 1.2)) continue;
                    const dk = g ? pickVar('duck', (+k.slice(5) + g) % 4, dx, dz) : k;
                    if (!dk) continue;
                    const turn = (g % 2 ? 1 : -1) * (DUCKS.turn[0] + rnd() * (DUCKS.turn[1] - DUCKS.turn[0]));
                    placed.push([
                        dx,
                        dz,
                        1.2,
                        0,
                        '',
                        dk
                    ]);
                    jobs.push(()=>addPiece(list, dk, dx, dz, sc * (0.85 + rnd() * 0.3), rnd() < 0.5 ? 1 : -1, turn));
                }
                m++;
                continue;
            }
            placed.push([
                x,
                z,
                rad,
                hardOf(k),
                '',
                k
            ]);
            m++;
            jobs.push(()=>addPiece(list, k, x, z, sc, u < 0.5 ? 1 : -1));
        }
        yield;
        if (r3() < BOAT3C.chance) for(let n = 0; n < 20; n++){
            const x = x0 + r3() * CH, z = z0 + r3() * CH, u = r3();
            if (!wetFast(x, z)) continue;
            const q = nearRoute(x, z, 48);
            if (q.d < BOAT3C.d[0] || q.d > BOAT3C.d[1] || SHORE_R.some((r)=>SHORE_DIRS.some(([dx, dz])=>!wetFast(x + dx * r, z + dz * r)))) continue;
            if (hits(x, z, BOAT3C.rad) || hits3c(x, z, BOAT3C.rad)) continue;
            hold(x, z, BOAT3C.rad);
            jobs.push(()=>addPiece(list, bldKey('boat', Math.floor(u * 997)), x, z, 1, 1));
            break;
        }
        yield;
        if (K.grassT0) {
            const LW = C.lakeFill.lawn, grass = [];
            for(let n = 0; n < LW.tries && grass.length < LW.cap; n++){
                if ((n & 31) === 31) yield;
                const x = x0 + rnd() * CH, z = z0 + rnd() * CH, u = rnd();
                if (wetFast(x, z) || onBridgeAt(x, z)) continue;
                const q = nearRoute(x, z, LW.far + 2);
                if (!(q.d > C.pathWidthMin / 2 + LW.path) || q.d > LW.far || layout.onBridge(q.s, 0)) continue;
                const shore = LW.shoreR.some((r)=>SHORE_DIRS.some(([dx, dz])=>wetFast(x + dx * r, z + dz * r)));
                if (u > (shore ? LW.keepShore : q.d <= LW.nearD ? LW.keepNear : LW.keepIn)) continue;
                if (grass.some(([gx, gz])=>Math.hypot(gx - x, gz - z) < LW.gap)) continue;
                if (placed.some(([px, pz, pr, hard])=>Math.hypot(px - x, pz - z) < (pr + LW.rad) * (hard ? 1 : 0.6)) || hits3c(x, z, LW.rad) || onLmT(x, z, LW.rad)) continue;
                let k = null;
                for(let t = 0, v0 = Math.floor(rnd() * 997); t < LW.species.length && !k; t++)k = pickVar(LW.species[(v0 + t) % LW.species.length], v0, x, z);
                if (!k) continue;
                const sc = LW.size[0] + rnd() * (LW.size[1] - LW.size[0]), side = rnd() < 0.5 ? 1 : -1;
                placed.push([
                    x,
                    z,
                    LW.rad,
                    0,
                    '',
                    k
                ]);
                grass.push([
                    x,
                    z
                ]);
                jobs.push(()=>addPiece(list, k, x, z, sc, side));
            }
        }
        yield;
        out.planned = true;
    }
    function runJobs(x, z, budgetMs) {
        const t0 = performance.now(), todo = [
            ...chunks.values()
        ].filter((c)=>c.jobs.length).sort((a, b)=>Math.hypot((a.ci + 0.5) * CH - x, (a.cj + 0.5) * CH - z) - Math.hypot((b.ci + 0.5) * CH - x, (b.cj + 0.5) * CH - z));
        for (const c of todo)while(c.jobs.length){
            const a = performance.now();
            c.jobs.shift()();
            prof.job.push(performance.now() - a);
            if (performance.now() - t0 > budgetMs) return;
        }
    }
    const wallTpls = new Map(), wallPool = new Map(), wallTpl = (v)=>{
        let t = wallTpls.get(v);
        if (!t) wallTpls.set(v, t = gardenWallSolid(PAL, H.paper, 21 + v, {}, v));
        return t;
    };
    function addWall(list, v, x, z, s, turn) {
        const node = wallPool.get(v)?.pop() || cloneHouse(wallTpl(v)), h = H.popup(null, null, {
            node,
            x,
            z,
            height: wallHeight(v),
            scale: s,
            yaw: Math.atan2(H.camera.position.x - x, H.camera.position.z - z) + turn,
            self: true,
            level: true
        });
        h.lake = {
            x,
            z,
            k: 'wallT' + v,
            s,
            part: 'm',
            wall: node,
            wv: v,
            keep: true,
            rise: true,
            tall: wallHeight(v) * s
        };
        h.group.visible = false;
        h.reset(0);
        list.push(h);
        return h;
    }
    for (const v of WALL_USE)wallTpl(v);
    const benchTpls = new Map(), benchTpl = (k)=>{
        let t = benchTpls.get(k);
        if (!t) benchTpls.set(k, t = benchSolid(PAL, H.paper, 41 + +k.slice(-1), {}, +k.slice(-1)));
        return t;
    };
    function ISLE_PUT(list, q) {
        if (isBenchKey(q.k)) {
            const f = yawOf(q.yaw) - Math.atan2(H.camera.position.x - q.x, H.camera.position.z - q.z);
            clashAdd(q.x, q.z, false, list, CLASH.tall / 2, q.k);
            addBench(list, q.k, q.x, q.z, q.s, Math.atan2(Math.sin(f), Math.cos(f)));
            return;
        }
        if (/^lampPost/.test(q.k)) {
            const right = Math.sin((q.yaw - ISL.bearing) * DEG) > 0, had = new Set(lampSrc);
            addPiece(list, q.k, q.x, q.z, q.s, 1, (right ? 0 : Math.PI) - LAMP_ARM, null, 1, 'isle');
            for (const L of lampSrc)if (!had.has(L)) {
                const { toward: to, k, color } = LL.isleLamp;
                L.x = L.hx + Math.sin(q.yaw * DEG) * to;
                L.z = L.hz - Math.cos(q.yaw * DEG) * to;
                L.k = k;
                L.color = color;
            }
            return;
        }
        const n = list.length;
        addPiece(list, q.k, q.x, q.z, q.s, q.side, 0, null, 1, 'isle');
        if (q.front) for(let i = n; i < list.length; i++)list[i].lake.front = true;
        if (q.reach) for(let i = n; i < list.length; i++)list[i].lake.reach = q.reach;
    }
    function addBench(list, k, x, z, s, turn) {
        const node = wallPool.get(k)?.pop() || cloneHouse(benchTpl(k)), h = H.popup(null, null, {
            node,
            x,
            z,
            height: benchHeight(),
            scale: s,
            yaw: Math.atan2(H.camera.position.x - x, H.camera.position.z - z) + turn,
            self: true,
            level: true
        });
        h.lake = {
            x,
            z,
            k,
            s,
            part: 'm',
            wall: node,
            wv: k,
            keep: true,
            rise: true,
            tall: benchHeight() * s
        };
        h.group.visible = false;
        h.reset(0);
        list.push(h);
        return h;
    }
    for(let v = 0; v < SEAT.hw.length; v++)benchTpl('benchT' + v);
    const HOUSE = C.lakeFill.house, HOUSE_T = new Map(), housePool = new Map();
    const houseTpl = (v)=>{
        let t = HOUSE_T.get(v);
        if (!t) {
            t = lakeHouse(PAL, H.paper, 11 + v, {
                lake: true
            }, v);
            H.glowing(t);
            HOUSE_T.set(v, t);
        }
        return t;
    };
    function addHouse(list, v, x, z, s = 1, u = null, yaw = null) {
        const r = HOUSE.clash;
        if (!prebuilding && !lmOwn) {
            for (const c of chunks.values())for (const h of c.list)if (h.lake.house && Math.hypot(h.lake.x - x, h.lake.z - z) < HOUSE.gap) {
                clashStat.skipped++;
                return null;
            }
            for(let i = -2; i <= 2; i++)for(let j = -2; j <= 2; j++)for (const e of clashGrid.get(clashKey(x + i * CLASH.cell, z + j * CLASH.cell)) || [])if (e[2] && Math.hypot(e[0] - x, e[1] - z) < r) {
                clashStat.skipped++;
                return null;
            }
        }
        clashAdd(x, z, true, list, r);
        const w = u ?? Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1, sg = w < 0.5 ? -1 : 1, t = HOUSE.turn[0] + (HOUSE.turn[1] - HOUSE.turn[0]) * (sg < 0 ? w * 2 : w * 2 - 1);
        const node = housePool.get(v)?.pop() || cloneHouse(houseTpl(v)), h = H.popup(null, null, {
            node,
            x,
            z,
            height: houseHeight(v),
            scale: s,
            yaw: yaw ?? faceCam() + sg * t,
            self: true,
            level: true
        });
        h.lake = {
            x,
            z,
            k: 'houseT' + v,
            part: 'm',
            house: node,
            hv: v,
            keep: true,
            rise: true
        };
        h.group.visible = false;
        h.reset(0);
        list.push(h);
        return h;
    }
    for (const id of new Set([
        ...HOUSE.tea,
        ...C.lakeFill.city.house,
        ...SHOPS.map((q)=>q.house)
    ]))houseTpl(houseIndex(id));
    function dropChunk(c) {
        for (const L of lampSrc)if (L.list === c.list) lampSrc.delete(L);
        for (const [key, es] of clashGrid){
            const keep = es.filter((e)=>e[3] !== c.list);
            if (keep.length) clashGrid.set(key, keep);
            else clashGrid.delete(key);
        }
        {
            const k = planQ.indexOf(c);
            if (k >= 0) planQ.splice(k, 1);
        }
        c.jobs.length = 0;
        const kill = new Set(c.list);
        for (const h of c.list){
            tagHinges.delete(h);
            if (h.lake.node) bridgeOut(h);
            if (BK) BK.unbake(h, false);
            raised.delete(h);
            h.group.parent?.remove(h.group);
            if (h.lake.house) {
                const a = housePool.get(h.lake.hv) || housePool.set(h.lake.hv, []).get(h.lake.hv);
                h.pivot.remove(h.lake.house);
                a.push(h.lake.house);
            }
            if (h.lake.wall) {
                const a = wallPool.get(h.lake.wv) || wallPool.set(h.lake.wv, []).get(h.lake.wv);
                h.pivot.remove(h.lake.wall);
                a.push(h.lake.wall);
            }
            if (h.lake.keep) continue;
            if (h.lake.k && putCard(h)) continue;
            if (h.lake.own) h.group.traverse((o)=>{
                if (o.isMesh) {
                    o.geometry.userData.shared || o.geometry.dispose();
                    for (const m of [].concat(o.material)){
                        m.map?.dispose();
                        m.dispose();
                    }
                }
            });
            else h.group.traverse((o)=>{
                if (o.isMesh) o.geometry.userData.shared || o.geometry.dispose();
            });
        }
        for(let i = H.hinges.length - 1; i >= 0; i--)if (kill.has(H.hinges[i])) H.hinges.splice(i, 1);
    }
    const FAR_MORE = 40, farBlocks = new Set(ISL.flora.filter((q)=>q.reach).map((q)=>gk(Math.floor(q.x / CH), Math.floor(q.z / CH))));
    function updateChunks(x, z, budget) {
        const ri = Math.ceil((R_MAKE + FAR_MORE) / CH) + 1, ci = Math.floor(x / CH), cj = Math.floor(z / CH), want = [];
        for(let di = -ri; di <= ri; di++)for(let dj = -ri; dj <= ri; dj++){
            const i = ci + di, j = cj + dj, d = Math.hypot((i + 0.5) * CH - x, (j + 0.5) * CH - z);
            if (d < R_MAKE + (farBlocks.has(gk(i, j)) ? FAR_MORE : 0) && !chunks.has(gk(i, j))) want.push([
                d,
                i,
                j
            ]);
        }
        want.sort((a, b)=>a[0] - b[0]);
        for (const [, i, j] of want.slice(0, budget))chunks.set(gk(i, j), makeChunk(i, j));
        for (const [key, c] of chunks)if (Math.hypot((c.ci + 0.5) * CH - x, (c.cj + 0.5) * CH - z) > R_DROP) {
            dropChunk(c);
            chunks.delete(key);
        }
    }
    const rising = new Set();
    const flattening = new Set();
    const tallOf = (h)=>{
        if (h.lake.tall === undefined) {
            const b = h.lake.k && K[h.lake.k] && K[h.lake.k].pts, n = h.pivot.children[0];
            h.lake.tall = b ? crownY(h.lake.k) / 0.75 * (n ? Math.abs(n.scale.y) : 1) : 99;
        }
        return h.lake.tall;
    };
    const blockH = (h, cp)=>{
        const t = tallOf(h);
        lakeTall = t;
        return h.lake.cp && t <= cp.y - Math.hypot(h.lake.x - cp.x, h.lake.z - cp.z) * C.camera.farKeepDip ? 0 : t;
    };
    function blocksView(px, pz, x, z, cp, heroCam, mg = 0, tall = 99) {
        if (farOn === 'lake') return lakeBlocks(px, pz, x, z, mg);
        if (Math.hypot(px - cp.x, pz - cp.z) < heroCam + mg) {
            if (tall > 0) return true;
            const d = Math.atan2(px - cp.x, pz - cp.z) - Math.atan2(x - cp.x, z - cp.z);
            return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) < C.camera.farKeepAside * DEG;
        }
        if (tall <= C.camera.farKeepLow) return false;
        const m = MOM.find((q)=>q.id === farOn), dx = m.pos[0] - x, dz = m.pos[1] - z, l = Math.hypot(dx, dz) || 1, FC = L.camera.farCorridor;
        const a = ((px - x) * dx + (pz - z) * dz) / l, side = Math.abs((px - x) * dz - (pz - z) * dx) / l;
        return a > -mg && a < FC.ahead + mg && side < FC.width + mg;
    }
    let lakeTall = 99;
    function lakeBlocks(px, pz, x, z, mg) {
        const K0 = LV.vista.clear, b = (FR.on() ? 360 - yawNow : layout.cameraYawAt(VD.s) + VD.off) * DEG, dx = Math.sin(b), dz = -Math.cos(b), d = (px - x) * dx + (pz - z) * dz + LV.distance, side = Math.abs((px - x) * -dz + (pz - z) * dx), hy = Math.sin(LV.pitch * DEG) * LV.distance + L.camera.targetHeight;
        if (d < 0 || d > LV.distance - 1) return false;
        const a = Math.atan2(Math.max(0, side - mg), d) / DEG;
        return d < K0.near && lakeTall > hy * K0.low ? 1 : a < K0.heroHalf && lakeTall > hy * (1 - d / LV.distance) ? 2 : 0;
    }
    let lakeAt = -9;
    const lakeWait = (h, b, up)=>{
        const now = PAPER_SWAY.t.value;
        if (b !== 2 || !up || now - lakeAt < LV.vista.clear.open) return false;
        if (h.hidAt == null || now - h.hidSeen > 0.5) h.hidAt = now;
        h.hidSeen = now;
        return now - h.hidAt < LV.vista.clear.wait;
    };
    function checkRising() {
        if (!rising.size) return;
        const p0 = H.hero.group.position, cp = H.camera.position, hc = Math.hypot(cp.x - p0.x, cp.z - p0.z) + 8;
        for (const h of rising){
            if (!raised.has(h) || h.p >= 0.05) {
                rising.delete(h);
                continue;
            }
            if (farOn && !h.lake.struct && !h.lake.label && blocksView(h.lake.x, h.lake.z, p0.x, p0.z, cp, hc, L.camera.farCorridor.hideMargin, blockH(h, H.camera.position))) {
                raised.delete(h);
                rising.delete(h);
                settle(h);
                H.fold(h, false, 0);
                vis(h, false);
            }
        }
    }
    const SNAP = {
        w: 0.03,
        lead: 20
    };
    let snapOn = false, farPre = null;
    const snapUp = (h)=>{
        h.reset(1);
    }, snapDown = (h)=>{
        h.reset(0);
        vis(h, false);
    };
    const RV = LF.reveal, _rv = new THREE.Vector3(), inView = (h, y)=>{
        _rv.set(h.lake.x, h.group.position.y + y, h.lake.z).project(H.camera);
        return _rv.z < 1 && Math.abs(_rv.x) < RV.margin && Math.abs(_rv.y) < RV.margin;
    }, inFrame = (h)=>inView(h, RV.lift) || h.lake.top > 0 && _rv.z < 1 && _rv.y < 0 && inView(h, h.lake.top * RV.topK);
    function reveal(x, z, R0, ring = 0.25) {
        if (farOn) R0 *= RV.farK;
        const RC = R0 * (farOn ? 1 : RV.composeK);
        const cp = H.camera.position, heroCam = Math.hypot(cp.x - x, cp.z - z) + 8;
        for (const c of chunks.values())for (const h of c.list){
            const d = Math.hypot(h.lake.x - x, h.lake.z - z), up = raised.has(h), R = (h.lake.cp ? RC : R0) + (h.lake.reach || 0);
            const bv = farOn && !h.lake.struct && !h.lake.label ? blocksView(h.lake.x, h.lake.z, x, z, cp, heroCam, farOn === 'lake' && up ? 0 : L.camera.farCorridor.hideMargin, blockH(h, H.camera.position)) : 0;
            if (farOn !== 'lake') h.bow = false;
            else if (h.bow && !up && !bv) {
                if (inFrame(h)) {
                    if (h.p < 0.05 && h.group.visible) vis(h, false);
                    continue;
                }
                h.bow = false;
            }
            if (bv && !(farOn === 'lake' && lakeWait(h, bv, up))) {
                if (farOn === 'lake') h.bow = true;
                if (snapOn) {
                    if (up) {
                        raised.delete(h);
                        rising.delete(h);
                        settle(h);
                    }
                    if (h.group.visible || h.p > 0.02) snapDown(h);
                    flattening.delete(h);
                    continue;
                }
                if (up) {
                    raised.delete(h);
                    rising.delete(h);
                    settle(h);
                    H.fold(h, false, 0);
                    if (h.p < 0.05) vis(h, false);
                    else flattening.add(h);
                } else if (h.p < 0.05) {
                    if (h.group.visible) vis(h, false);
                } else flattening.add(h);
                continue;
            }
            if (laneShut(h.lake) || isleK > 0.3 && ISL.inFront(h.lake, x, z, IV, up) || h.lake.night && nightK < ISL.IC.camera.moonFrom) {
                if (up) {
                    raised.delete(h);
                    rising.delete(h);
                    settle(h);
                    H.fold(h, false, 0);
                }
                if (h.p < 0.05) {
                    if (h.group.visible) vis(h, false);
                } else flattening.add(h);
                continue;
            }
            if (up && turnOver(h)) {
                raised.delete(h);
                settle(h);
                h.turning = true;
                H.fold(h, false, d / R0 * FE.view.turnRing);
                continue;
            }
            if (h.turning) {
                if (h.p > 0.02) continue;
                h.turning = false;
            }
            if (!up && d < R && (h.lake.struct || inFrame(h))) {
                if (!h.group.visible && h.p > 0.02) h.reset(0);
                if (!farOn || farOn === 'lake' || h.lake.far) reface(h);
                raised.add(h);
                rising.add(h);
                vis(h, true);
                H.fold(h, true, Math.max(0, d / R0 * ring));
            } else if (up && d > R + 6 && (d > R * RV.keepK || !inFrame(h))) {
                raised.delete(h);
                settle(h);
                if (snapOn) snapDown(h);
                else H.fold(h, false, 0);
            } else if (!up && h.group.visible && d > R + HIDE_PAST && h.p < 0.02) vis(h, false);
        }
    }
    const BUILT = [];
    const isleLazy = [];
    {
        const tmp = [], qv = new Set();
        prebuilding = true;
        for (const ls of landmarkAt.values())for (const lm of ls){
            if (LAZY3.ids.includes(lm.id) && LMX.get(lm.id)?.k3 && Math.hypot(lm.pos[0] - hx0, lm.pos[1] - hz0) > LAZY3.near) {
                build3e3(lm.id).forEach((fn, i)=>lazy3.push({
                        id: lm.id,
                        i,
                        fn
                    }));
                lazy3.push({
                    id: lm.id,
                    lm
                });
                continue;
            }
            if (lm.kind === 'isle') {
                isleLazy.push({
                    id: lm.id,
                    lm
                });
                continue;
            }
            if (lm.kind === 'quay') {
                if (qv.has(lm.qy.v)) continue;
                qv.add(lm.qy.v);
            }
            const tp = performance.now();
            landmarkPieces(tmp, lm);
            (prof.pre ||= {})[lm.kind + ':' + (LMX.has(lm.id) ? lm.id : '')] = (prof.pre[lm.kind + ':' + (LMX.has(lm.id) ? lm.id : '')] || 0) + performance.now() - tp;
        }
        prebuilding = false;
        const kill = new Set(tmp);
        for (const h of tmp)h.group.parent?.remove(h.group);
        for(let i = H.hinges.length - 1; i >= 0; i--)if (kill.has(H.hinges[i])) H.hinges.splice(i, 1);
        lazy3.push(...isleLazy);
        BUILT.push(...tmp.map((h)=>h.group));
        if (PAGED) {
            for (const v of Object.keys(WALLS))wallTpl(+v);
            const ts = mapsOf(...tmp.map((h)=>h.group), ...HOUSE_T.values(), ...wallTpls.values(), ...benchTpls.values(), H.scene);
            packTextures(ts);
            for (const t of ts)if (isPaged(t)) H.renderer.initTexture(t);
        }
    }
    const doll = touristDoll(H, PAL);
    {
        const RD = LF.ride, bk = rentalBike(PAL, H.paper, 7, LAKE_Q);
        bk.rotation.y = -Math.PI / 2;
        bk.scale.set(RD.k, RD.k, RD.k * RD.wide);
        bk.position.z = RD.off;
        doll.userData.mountBike(bk, {
            ...RD,
            wheelR: RENTAL.wheel * RD.k,
            crankR: RENTAL.crankR
        });
    }
    const heroH = H.popup(null, null, {
        node: doll,
        height: 3.1,
        x: hx0,
        z: hz0,
        yaw: 0,
        sway: 0.2,
        scale: C.heroScale
    });
    const footSurface = (x, z, sf)=>isleNow && !(sf && sf.on && sf.on.bridge) ? ISL.onPath(x, z) ? 'path' : 'grass' : sf && sf.on && sf.on.bridge ? 'path' : sf && sf.y > 0.15 ? 'wood' : (st.dist ?? 0) > SND.offRoad ? 'grass' : SND.surfaces[layout.legAt(st.s).surface] || 'grass';
    H.setHero(heroH, {
        stride: doll.userData.stride,
        surface: footSurface
    });
    for(let v = 0; v < 4; v++)pileStamp(v);
    updateTiles(hx0, hz0, 999);
    updateChunks(hx0, hz0, 999);
    pumpPlans(Infinity);
    runJobs(hx0, hz0, Infinity);
    const st = {
        s: layout.project(hx0, hz0).s,
        mode: modes.walk,
        near: null,
        lap: 0,
        sPrev: s0,
        travelled: 0,
        dist: 0
    };
    const LEAF_TREES = new RegExp(Object.values(LF.leaves.species).map((q)=>`(${q.match})`).join('|')), crownOf = new Map();
    const crownY = (k)=>{
        if (!crownOf.has(k)) crownOf.set(k, (K[k] && K[k].pts ? Math.max(...K[k].pts.map((p)=>p[1])) : 6) * 0.75);
        return crownOf.get(k);
    };
    const treesNear = ()=>{
        const hp = H.hero.group.position, out = [];
        for (const c of chunks.values())for (const h of c.list){
            const q = h.lake;
            if (!q || !q.k || q.part === 'b' || !h.group.visible || !LEAF_TREES.test(q.k)) continue;
            if (Math.hypot(q.x - hp.x, q.z - hp.z) < LF.leaves.reach) out.push([
                q.x,
                q.z,
                q.k,
                crownY(q.k) * (h.pivot.children[0] ? h.pivot.children[0].scale.y : 1)
            ]);
        }
        return out;
    };
    const nearHinges = (re, R, all)=>{
        const hp = H.hero.group.position, out = [];
        for (const c of chunks.values())for (const h of c.list){
            const q = h.lake;
            if (!q || !q.k || !(all || h.group.visible) || !re.test(q.k)) continue;
            if (Math.hypot(q.x - hp.x, q.z - hp.z) < R) out.push([
                q,
                h
            ]);
        }
        return out;
    };
    const WATER_STATIC = new RegExp(LF.boats.statics), TALL = new RegExp(LF.flock.tallKinds);
    const staticsNear = ()=>nearHinges(WATER_STATIC, LF.boats.range + 30, true).map(([q, h])=>[
                q.x,
                q.z,
                halfW(q.k) * (h.pivot.children[0] ? Math.abs(h.pivot.children[0].scale.x) : 1),
                /^boat/.test(q.k)
            ]);
    const _tb = new THREE.Box3(), lmTop = new WeakMap(), tallLm = ()=>{
        const hp = H.hero.group.position, out = [];
        for (const c of chunks.values())for (const h of c.list){
            const q = h.lake;
            if (!q || !q.lm || !h.group.visible || h.p < 0.9 || Math.hypot(q.x - hp.x, q.z - hp.z) > LF.flock.reach + 30) continue;
            if (!lmTop.has(h)) {
                _tb.setFromObject(h.group);
                lmTop.set(h, [
                    (_tb.min.x + _tb.max.x) / 2,
                    (_tb.min.z + _tb.max.z) / 2,
                    (_tb.max.x - _tb.min.x + _tb.max.z - _tb.min.z) / 4,
                    _tb.max.y,
                    1
                ]);
            }
            const b = lmTop.get(h);
            if (b[3] > LF.flock.lmTall * C.heroHeight) out.push(b);
        }
        return out;
    };
    const obstaclesNear = ()=>[
            ...nearHinges(TALL, LF.flock.reach + 30).map(([q, h])=>{
                const sc = h.pivot.children[0] ? Math.abs(h.pivot.children[0].scale.y) : 1;
                return [
                    q.x,
                    q.z,
                    halfW(q.k) * sc,
                    crownY(q.k) / 0.75 * sc
                ];
            }),
            ...L.landmarks.filter((lm)=>LF.flock.tallLandmarks.includes(lm.kind)).map((lm)=>[
                    lm.pos[0],
                    lm.pos[1],
                    LF.flock.tallR,
                    99
                ]),
            ...tallLm()
        ];
    let keepArr = null;
    const haloEnt = [
        0,
        0,
        0
    ];
    const moonKeep = ()=>{
        const m = eggs.moon, [n, k] = EG.moon.boatKeep, sx = Math.sin(m.rotation.y), cz = Math.cos(m.rotation.y), r = EG.moon.r;
        return Array.from({
            length: n
        }, (_, i)=>[
                m.position.x - sx * i * r,
                m.position.z - cz * i * r,
                r * k
            ]);
    };
    const sightList = [
        ...labelAt.values()
    ].filter((q)=>q.cam).map((q)=>({
            x: q.x,
            z: q.z,
            hw: q.hw,
            tall: q.tall,
            dx: 0,
            dz: 0,
            len: 0
        }));
    const signSight = ()=>{
        const TC = TG.style.view, e = H.camera.position;
        for (const q of sightList){
            const dx = e.x - q.x, dz = e.z - q.z, dl = Math.hypot(dx, dz) || 1;
            q.dx = dx / dl;
            q.dz = dz / dl;
            q.len = Math.max(0, (TC.walkH - TC.edgeH) / Math.max(0.05, (e.y - TC.edgeH) / dl));
            q.top = Math.max(0, (q.tall + CV.gate.feet) * dl / Math.max(1, e.y - q.tall));
        }
        return sightList;
    };
    const coverPool = [], coverOut = [], coverBox = [], CV = LF.walkers.cover;
    const coverSight = ()=>{
        const e = H.camera.position, hp = H.hero.group.position;
        let n = 0;
        coverOut.length = 0;
        coverBox.length = 0;
        const put = (x, z, hw, h, back, tag, body = CV.body)=>{
            const dx = x - e.x, dz = z - e.z, dl = Math.hypot(dx, dz) || 1, q = coverPool[n] || (coverPool[n] = {});
            n++;
            q.x = x;
            q.z = z;
            q.hw = hw;
            q.h = h;
            q.tag = tag;
            q.dx = back * dx / dl;
            q.dz = back * dz / dl;
            q.len = e.y > h + 0.5 ? Math.min(CV.max, Math.max(0, (h - body) * dl / (e.y - h))) : CV.max;
            coverOut.push(q);
            if (tag === 'big') coverBox.push(q);
        };
        for (const [q, h] of nearHinges(TALL, CV.reach)){
            const c = h.pivot.children[0], sc = c ? Math.abs(c.scale.y) : 1;
            put(q.x, q.z, halfW(q.k) * sc * CV.crown, crownY(q.k) / 0.75 * sc, 1, 'tree');
        }
        for (const [q, h] of nearHinges(/^houseT/, CV.reach))put(q.x, q.z, CV.house, houseHeight(q.hv) * (h.pivot.scale.y || 1), 1, 'big');
        for (const lm of L.landmarks){
            const b = CV.landmarks[lm.kind];
            if (!b) continue;
            const [x, z] = lmAt.get(lm.id) || lm.pos;
            if (Math.hypot(x - hp.x, z - hp.z) < CV.reach + 20) put(x, z, b[0], b[1], 1, 'big');
        }
        for (const X of SPANX.values())if (Math.hypot(X.at[0] - hp.x, X.at[1] - hp.z) < CV.reach) put(X.at[0], X.at[1], X.clearHalf + CV.gate.side, X.h, 1, 'big', -CV.gate.feet);
        for (const X of LMX.values())if (X.crowd && Math.hypot(X.crowd[0] - hp.x, X.crowd[1] - hp.z) < CV.reach + 10) {
            const [x0, z0] = X.crowd;
            for (const p of X.crowdAt){
                const x = x0 + p[0], z = z0 + p[2];
                put(x, z, CV.hero, C.heroHeight, 1, 'crowd');
                put(x, z, CV.hero, C.heroHeight, -1, 'crowd');
            }
        }
        put(hp.x, hp.z, CV.hero, C.heroHeight, 1, 'hero');
        put(hp.x, hp.z, CV.hero, C.heroHeight, -1, 'hero');
        return coverOut;
    };
    const deckRings = DECK_SPANS.flatMap((d)=>{
        const o = [];
        for(let s = d.from; s <= d.to; s += 2){
            const [x, z] = layout.pointAt(s);
            o.push([
                x,
                z,
                (d.deckWidth || LF.boats.deckW) / 2
            ]);
        }
        return o;
    });
    const padAt = padClear(TD, wetFast);
    const lakeLife = createLakeLife(H, {
        PAL,
        LF,
        C,
        layout,
        K,
        st,
        waveYaw: (x, z)=>FR?.on() ? FR.lookNear(x, z) * DEG : rippleYaw(TD.yawPts, x, z),
        padAt,
        noBoat: ISL.noBoat,
        camShift: (t)=>FR?.on() ? FR.shiftIn(t) : null,
        lampAt: (x, z, r)=>{
            let n = 0;
            for (const P of lampPool)if (P.intensity > 0) n = Math.max(n, (P.userData.u || 0) * Math.max(0, 1 - Math.hypot(P.position.x - x, P.position.z - z) / r));
            return n;
        },
        decks: ()=>deckRings,
        moored: ()=>nearHinges(/^boatT/, LF.boats.range, true),
        spans: DECK_SPANS,
        moment: (s)=>momentAt(s),
        blockers: ()=>{
            const r = FR ? FR.rings() : [];
            return r.length || eggs.moon.visible ? lmFoot.concat(r, eggs.moon.visible ? moonKeep() : []) : lmFoot;
        },
        keepOut: ()=>keepArr || tagCorr,
        signSight,
        coverSight,
        viewYaw: (s)=>viewWant(s) * DEG,
        bigBoxes: ()=>coverBox,
        tagFold: (x, z)=>onWalkCorr(x, z) || keepArr !== null && Math.abs(x - haloEnt[0]) < haloEnt[2] && Math.hypot(x - haloEnt[0], z - haloEnt[1]) < haloEnt[2],
        statics: staticsNear,
        props: ()=>nearHinges(/^(?!lawn|tuft|grass)/, Math.max(LF.sparrows.ahead[1], LF.sparrows.wide[1]) + 6, true).map(([, h])=>{
                tallOf(h);
                return h.lake;
            }),
        ducks: ()=>nearHinges(SWIM_RE, LF.ripples.duck.reach).map(([, h])=>h),
        trees: treesNear,
        obstacles: obstaclesNear,
        beats: L.beats
    });
    lifeRing.fn = lakeLife.ring;
    FR = createFerry(H, {
        PAL,
        FE,
        FD,
        FI,
        IL: IC.line,
        onIsle: ISL.near,
        atS: ()=>st.s,
        RP: LF.ripples,
        line: FLINE,
        docks: DOCKS,
        traffic: ()=>lakeLife.boats,
        doll,
        C,
        quality: LAKE_Q,
        padAt,
        inWater: (x, z)=>layout.inWater(x, z),
        low: ()=>1,
        say: (t)=>flash(t),
        onMode: (id)=>{
            lakeLife.waves.retake();
            st.mode = modes[id];
            H.speedScale = 1;
            H.heroSteps = id === 'walk';
            turnGen++;
            turnTill = PAPER_SWAY.t.value + FE.view.turnFor;
        }
    });
    FR.lamp.color = FE.lamp.color;
    lampSrc.add(FR.lamp);
    H.heroDrive = (dt)=>FR.drive(dt);
    const ambient = createAmbient(SND);
    const eggs = createEggs(H, {
        EG,
        PAL,
        L,
        layout,
        st,
        ambient,
        camAt: camAtS,
        statics: staticsNear,
        padAt,
        inWater: (x, z)=>layout.inWater(x, z)
    });
    for (const [n, x, z] of santanNodes)eggs.santanTower(n, x, z);
    onSantan = (n, x, z)=>eggs.santanTower(n, x, z);
    const BELL_S = (L.beats.find((b)=>b.id === SND.bell.at) || {
        s: -1
    }).s - SND.bell.lead;
    let bellLap = -1, nightK = 0, waterNear = 1, waterT = 0, muted = false;
    const MZ = SND.music.zones.flatMap((zn)=>zn.at.map((id)=>{
            const lm = L.landmarks.find((q)=>q.id === id);
            if (!lm) throw new Error(`sound.json music.zones 的地标 ${id} 不存在`);
            return {
                piece: zn.piece,
                r: zn.r,
                x: lm.pos[0],
                z: lm.pos[1]
            };
        }));
    const music = createMusic(SND, ambient, MZ);
    let TOUCH = null;
    const unlockAudio = ()=>{
        ambient.unlock();
        music.start();
    };
    addEventListener('pointerdown', unlockAudio);
    addEventListener('keydown', unlockAudio);
    addEventListener('keydown', (e)=>{
        if (e.code !== SND.mute || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
        muted = !muted;
        ambient.setMuted(muted);
        music.setMuted(muted);
        H.sound?.setMuted(muted);
        flash(muted ? '声音：关（再按 N 打开）' : '声音：开');
    });
    addEventListener('keydown', (e)=>{
        if (e.code !== SND.music.toggleKey || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
        unlockAudio();
        flash(music.toggle() ? '音乐：开' : '音乐：关（再按 U 打开）');
    });
    function waterNearness(x, z) {
        const A = SND.ambient.water, rs = [
            A.near,
            (A.near + A.far) / 2,
            A.far
        ], ws = [
            1,
            0.6,
            0.3
        ];
        for(let i = 0; i < 3; i++)for(let k = 0; k < 8; k++){
            const a = k * Math.PI / 4;
            if (layout.inWater(x + Math.cos(a) * rs[i], z + Math.sin(a) * rs[i])) return ws[i];
        }
        return 0.1;
    }
    if (Q.has('bike')) {
        st.mode = modes.bike;
        H.speedScale = C.bikeSpeedFactor;
        doll.userData.setRiding(true);
        H.heroSteps = false;
    }
    const keys = new Set(), MOVE = {
        KeyW: [
            0,
            -1
        ],
        ArrowUp: [
            0,
            -1
        ],
        KeyS: [
            0,
            1
        ],
        ArrowDown: [
            0,
            1
        ],
        KeyA: [
            -1,
            0
        ],
        ArrowLeft: [
            -1,
            0
        ],
        KeyD: [
            1,
            0
        ],
        ArrowRight: [
            1,
            0
        ]
    };
    addEventListener('keydown', (e)=>{
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        if (MOVE[e.code]) keys.add(e.code);
        if (e.code === 'KeyM' && !e.repeat && !(BOOK && BOOK.busy)) toggleMap();
        if (e.code === 'KeyB' && !e.repeat && !FR.press(st.mode.id === 'bike')) toggleBike();
        if (e.code === 'KeyI' && !e.repeat) FR.pressIsle(st.mode.id === 'bike');
    });
    addEventListener('keyup', (e)=>keys.delete(e.code));
    addEventListener('blur', ()=>keys.clear());
    const BR = C.brisk, brisk = {
        held: new Set(),
        k: 0,
        far: 0
    };
    addEventListener('keydown', (e)=>{
        if (BR.keys.includes(e.code) && !e.metaKey && !e.ctrlKey && !e.altKey) brisk.held.add(e.code);
    });
    addEventListener('keyup', (e)=>brisk.held.delete(e.code));
    addEventListener('blur', ()=>brisk.held.clear());
    const briskStep = (dt, moving)=>{
        const on = brisk.held.size > 0 && moving && st.mode.id === 'walk' ? 1 : 0;
        FR.setFast(brisk.held.size > 0);
        brisk.k += (on - brisk.k) * (1 - Math.exp(-dt * BR.ease));
        if (Math.abs(on - brisk.k) < 1e-3) brisk.k = on;
        brisk.far = Math.max(brisk.k, brisk.far - dt * BR.revealHold);
        if (st.mode.id !== 'bike') H.speedScale = 1 + (BR.speed - 1) * brisk.k;
        H.strideScale = 1 + (BR.stride - 1) * brisk.k;
        doll.userData.setBrisk(brisk.k, BR);
    };
    const revealR = ()=>{
        const r = C.revealRadius[st.mode.id] || C.revealRadius.walk;
        return st.mode.id === 'bike' ? r : r + (BR.reveal - r) * brisk.far;
    };
    const rentalNear = (x, z)=>L.rentals.find((rt)=>Math.hypot(rt.pos[0] - x, rt.pos[1] - z) < 10);
    function toggleBike() {
        const p = H.hero.group.position, rt = rentalNear(p.x, p.z);
        if (!rt) {
            flash('骑车要在租车点上下车');
            return;
        }
        st.mode = st.mode.id === 'bike' ? modes.walk : modes.bike;
        H.speedScale = st.mode.id === 'bike' ? C.bikeSpeedFactor : 1;
        doll.userData.setRiding(st.mode.id === 'bike');
        H.heroSteps = st.mode.id !== 'bike';
        flash(st.mode.id === 'bike' ? `在${rt.name}租车点骑上自行车` : `在${rt.name}还车，步行`);
    }
    const OV = TG.style.overlay, ovText = (a = OV.alpha)=>`font:${OV.size}px ${TG.style.font};letter-spacing:${OV.spacing}px;color:${rgba(PAL[OV.ink], a)};text-shadow:0 1px ${OV.blur}px ${rgba(PAL.ink, OV.shadow)};white-space:nowrap`;
    const hud = document.createElement('div');
    hud.id = 'lake-hud';
    hud.style.cssText = `position:fixed;left:${OV.edge}px;top:${OV.edge - 4}px;z-index:6;${ovText()};pointer-events:none`;
    document.body.appendChild(hud);
    const guide = document.createElement('div');
    guide.style.cssText = `position:fixed;left:50%;bottom:${OV.edge - 4}px;transform:translateX(-50%);z-index:6;${ovText()};pointer-events:none`;
    guide.textContent = TG.style.guide.items.map(([k, t])=>`${k} ${t}`).join(OV.sep);
    guide.id = 'lake-guide';
    document.body.appendChild(guide);
    const placeAt = (s)=>{
        let best = null, bd = Infinity;
        for (const b of L.beats){
            let d = Math.abs(s - b.s);
            d = Math.min(d, layout.length - d);
            if (d < bd) {
                bd = d;
                best = b;
            }
        }
        const lm = best && L.landmarks.find((l)=>l.id === best.id);
        return lm ? lm.name : regionAt(s);
    };
    const tip = document.createElement('div');
    tip.style.cssText = 'position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:6;font:15px "PingFang SC",sans-serif;color:#3a2a1c;background:rgba(246,236,214,0.92);padding:6px 14px;border-radius:4px;opacity:0;transition:opacity .4s;pointer-events:none';
    document.body.appendChild(tip);
    let tipT = 0;
    function flash(t) {
        tip.textContent = TOUCH ? TOUCH.words(t) : t;
        tip.style.opacity = 1;
        tipT = 2.5;
    }
    const MP = TG.map, MW = MP.size[0], MH = MP.size[1], mcol = (k)=>PAL[MP[k]] || MP[k], KAI = TG.style.font;
    const map = document.createElement('canvas'), MDPR = MP.dpr * (LITE ? LITE.map : 1);
    map.width = MW * MDPR;
    map.height = MH * MDPR;
    map.style.cssText = `position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);height:86vh;width:${(86 * MW / MH).toFixed(1)}vh;z-index:7;display:none;filter:drop-shadow(0 6px 18px rgba(40,25,10,0.45))`;
    document.body.appendChild(map);
    const MAPV = (()=>{
        const pad = MP.pad, sx = (MW - 2 * pad) / (B.maxX - B.minX), sz = (MH - 2 * pad - 70) / (B.maxZ - B.minZ), k = Math.min(sx, sz);
        const ox = (MW - k * (B.maxX - B.minX)) / 2, oz = pad + 50 + (MH - 2 * pad - 70 - k * (B.maxZ - B.minZ)) / 2;
        return {
            k,
            X: (x)=>ox + (x - B.minX) * k,
            Z: (z)=>oz + (z - B.minZ) * k
        };
    })();
    const MAP_LABEL = {
        pad: 3,
        tries: [
            [
                0,
                -10,
                'center'
            ],
            [
                0,
                24,
                'center'
            ],
            [
                11,
                6,
                'left'
            ],
            [
                -11,
                6,
                'right'
            ],
            [
                10,
                -9,
                'left'
            ],
            [
                -10,
                -9,
                'right'
            ],
            [
                10,
                22,
                'left'
            ],
            [
                -10,
                22,
                'right'
            ],
            [
                0,
                -28,
                'center'
            ],
            [
                0,
                42,
                'center'
            ],
            [
                28,
                6,
                'left'
            ],
            [
                -28,
                6,
                'right'
            ],
            [
                22,
                -24,
                'left'
            ],
            [
                -22,
                -24,
                'right'
            ],
            [
                22,
                38,
                'left'
            ],
            [
                -22,
                38,
                'right'
            ]
        ]
    }, mapLabels = [];
    const mapBase = document.createElement('canvas');
    mapBase.width = map.width;
    mapBase.height = map.height;
    const mapRoute = [];
    let mapMarks = [];
    let mapBaseReady = false;
    function buildMapBase() {
        if (mapBaseReady) return;
        mapBaseReady = true;
        const g = mapBase.getContext("2d"), { k, X, Z } = MAPV, rnd = P2.rng(MP.seed);
        g.setTransform(MDPR, 0, 0, MDPR, 0, 0);
        const dk = MP.deckle, edge = [];
        for(let i = 0; i <= 60; i++)edge.push([
            10 + (MW - 20) * i / 60,
            10 + (rnd() - 0.5) * dk
        ]);
        for(let i = 0; i <= 66; i++)edge.push([
            MW - 10 + (rnd() - 0.5) * dk,
            10 + (MH - 20) * i / 66
        ]);
        for(let i = 60; i >= 0; i--)edge.push([
            10 + (MW - 20) * i / 60,
            MH - 10 + (rnd() - 0.5) * dk
        ]);
        for(let i = 66; i >= 0; i--)edge.push([
            10 + (rnd() - 0.5) * dk,
            10 + (MH - 20) * i / 66
        ]);
        g.beginPath();
        edge.forEach(([x, y], i)=>i ? g.lineTo(x, y) : g.moveTo(x, y));
        g.closePath();
        g.fillStyle = mcol('paper');
        g.fill();
        g.save();
        g.clip();
        for(let i = 0; i < 2600; i++){
            g.fillStyle = `rgba(90,60,30,${(0.03 + rnd() * 0.05).toFixed(3)})`;
            g.fillRect(rnd() * MW, rnd() * MH, 1 + rnd() * 2.2, 0.6 + rnd());
        }
        const path = (pts)=>{
            g.beginPath();
            pts.forEach(([x, z], i)=>i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)));
            g.closePath();
        };
        g.fillStyle = mcol('land');
        g.fillRect(31, 31, MW - 62, MH - 62);
        for (const rg of regions)if (rg.water) {
            path(rg.polygon);
            g.fillStyle = mcol('water');
            g.fill();
        }
        for (const rg of regions)if (rg.water) {
            g.save();
            path(rg.polygon);
            g.clip();
            g.lineWidth = 9;
            g.strokeStyle = shade(mcol('waterEdge'), 0.05);
            g.globalAlpha = 0.5;
            g.stroke();
            g.lineWidth = 3;
            g.globalAlpha = 0.6;
            g.stroke();
            g.restore();
        }
        {
            const wx = (x)=>B.minX + (x - X(B.minX)) / k, wz = (y)=>B.minZ + (y - Z(B.minZ)) / k;
            g.strokeStyle = shade(mcol('waterEdge'), -0.1);
            g.lineWidth = 1.2;
            g.globalAlpha = 0.55;
            for(let n = 0, t = 0; n < MP.ripples && t < MP.ripples * 20; t++){
                const x = MP.pad + rnd() * (MW - 2 * MP.pad), y = 80 + rnd() * (MH - 160);
                if (!layout.inWater(wx(x), wz(y)) || !layout.inWater(wx(x - 8), wz(y)) || !layout.inWater(wx(x + 8), wz(y))) continue;
                n++;
                const w = MP.rippleW * (0.6 + rnd() * 0.6);
                g.beginPath();
                g.moveTo(x - w / 2, y);
                g.quadraticCurveTo(x, y + 3, x + w / 2, y);
                g.stroke();
            }
            g.globalAlpha = 1;
        }
        for (const rg of regions)if (!rg.water) {
            g.save();
            g.shadowColor = rgba(mcol('ink'), 0.35);
            g.shadowBlur = 5;
            g.shadowOffsetX = 1.5;
            g.shadowOffsetY = 2.5;
            path(rg.polygon);
            g.fillStyle = mcol('land');
            g.fill();
            g.restore();
        }
        const ferryLineStyle = ()=>{
            const FM = MP.ferry;
            g.strokeStyle = rgba(mcol(FM.color), FM.alpha);
            g.lineWidth = FM.w;
            g.setLineDash(FM.dash);
        };
        const ferryMark = (x, y, m)=>{
            const u = m / 9;
            cutPaper(()=>{
                g.beginPath();
                g.arc(x, y, m, 0, 6.3);
            }, mcol('paper'), {
                sh: 0.3
            });
            g.fillStyle = mcol(MP.ferry.color);
            g.beginPath();
            g.moveTo(x - 6.4 * u, y + 0.8 * u);
            g.lineTo(x + 6.4 * u, y + 0.8 * u);
            g.lineTo(x + 4.2 * u, y + 4 * u);
            g.lineTo(x - 4.2 * u, y + 4 * u);
            g.closePath();
            g.fill();
            g.beginPath();
            g.moveTo(x - 3.6 * u, y - 0.6 * u);
            g.quadraticCurveTo(x, y - 6 * u, x + 3.6 * u, y - 0.6 * u);
            g.closePath();
            g.fill();
        };
        const cutPaper = (draw, fill, { sh = 0.32, lip = 0.1 } = {})=>{
            g.save();
            g.shadowColor = rgba(mcol('ink'), sh);
            g.shadowBlur = 4;
            g.shadowOffsetX = 1.2;
            g.shadowOffsetY = 2;
            draw();
            g.fillStyle = fill;
            g.fill();
            g.restore();
            draw();
            g.strokeStyle = rgba(mcol('ink'), 0.45);
            g.lineWidth = 0.8;
            g.stroke();
            g.save();
            g.translate(-0.7, -0.7);
            draw();
            g.strokeStyle = rgba(shade(fill, lip), 0.9);
            g.lineWidth = 0.8;
            g.stroke();
            g.restore();
        };
        const ringPath = (r)=>()=>{
                g.beginPath();
                r.forEach(([x, z], i)=>i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)));
                g.closePath();
            };
        for (const h of L.water.holes)cutPaper(ringPath(h), mcol('land'));
        for (const h of IS.ponds){
            ringPath(h)();
            g.fillStyle = mcol('water');
            g.fill();
            g.strokeStyle = rgba(mcol('ink'), 0.4);
            g.lineWidth = 0.8;
            g.stroke();
        }
        for (const h of IS.islets)cutPaper(ringPath(h), mcol('land'), {
            sh: 0.2
        });
        for (const rg of L.water.rings){
            ringPath(rg)();
            g.strokeStyle = rgba(mcol('ink'), 0.4);
            g.lineWidth = 0.9;
            g.stroke();
        }
        const routeNear = (x, y, d)=>mapRoute.length ? mapRoute.some(([a, b])=>Math.abs(a - x) < d && Math.abs(b - y) < d) : P.some(([a, b])=>Math.hypot(X(a) - x, Z(b) - y) < d);
        const hillPath = (cx, cy, w, h, k, seed)=>()=>{
                const rr = P2.rng(seed);
                g.beginPath();
                g.moveTo(cx - w / 2, cy);
                const n = 3 + Math.floor(rr() * 4), sk = 0.6 + rr() * 0.8;
                for(let i = 0; i <= n; i++){
                    const xx = cx - w / 2 + w * i / n, hh = h * (0.5 + 0.5 * Math.sin(Math.PI * Math.pow(i / n, sk))) * (0.65 + rr() * 0.6) * (1 - k * 0.22);
                    g.quadraticCurveTo(xx - w / n / 2, cy - hh * 1.15, xx, cy - hh * (i % 2 ? 0.75 : 0.9));
                }
                g.lineTo(cx + w / 2, cy);
                g.closePath();
            };
        {
            g.save();
            g.beginPath();
            for (const rg of L.water.rings){
                rg.forEach(([x, z], i)=>i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)));
                g.closePath();
            }
            g.clip();
            g.shadowColor = rgba(mcol('ink'), 0.5);
            g.shadowBlur = 6;
            g.shadowOffsetX = 2;
            g.shadowOffsetY = 3;
            g.beginPath();
            g.rect(-80, -80, MW + 160, MH + 160);
            for (const rg of L.water.rings){
                rg.forEach(([x, z], i)=>i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)));
                g.closePath();
            }
            g.fillStyle = mcol('land');
            g.fill('evenodd');
            g.restore();
        }
        {
            const wx = (x)=>B.minX + (x - X(B.minX)) / k, wz = (y)=>B.minZ + (y - Z(B.minZ)) / k;
            g.strokeStyle = shade(mcol('waterEdge'), -0.05);
            g.lineWidth = 1.3;
            let n = 0;
            for(let t = 0; n < MP.curls && t < MP.curls * 80; t++){
                const x = MP.pad + rnd() * (MW - 2 * MP.pad), y = 110 + rnd() * (MH - 220);
                if (!layout.inWater(wx(x), wz(y)) || !layout.inWater(wx(x + 7), wz(y)) || !layout.inWater(wx(x - 7), wz(y))) continue;
                if (![
                    [
                        16,
                        0
                    ],
                    [
                        -16,
                        0
                    ],
                    [
                        0,
                        16
                    ],
                    [
                        0,
                        -16
                    ]
                ].some(([dx, dy])=>!layout.inWater(wx(x + dx), wz(y + dy)))) continue;
                n++;
                g.beginPath();
                g.arc(x, y, 5, Math.PI, Math.PI * 2.6);
                g.stroke();
                g.beginPath();
                g.arc(x + 2.2, y - 0.6, 2.2, Math.PI * 1.1, Math.PI * 2.7);
                g.stroke();
                g.beginPath();
                g.moveTo(x - 5, y);
                g.quadraticCurveTo(x - 9, y + 3, x - 13, y + 1);
                g.stroke();
            }
        }
        {
            const F = MP.fill, wx = (x)=>B.minX + (x - X(B.minX)) / k, wz = (y)=>B.minZ + (y - Z(B.minZ)) / k, lmP = L.landmarks.map((lm)=>[
                    X(lm.pos[0]),
                    Z(lm.pos[1])
                ]);
            for(let y = 100 + F.cell / 2; y < MH - 80; y += F.cell)for(let x = 40 + F.cell / 2; x < MW - 40; x += F.cell){
                if ([
                    [
                        0,
                        0
                    ],
                    [
                        -9,
                        -7
                    ],
                    [
                        9,
                        -7
                    ],
                    [
                        -9,
                        7
                    ],
                    [
                        9,
                        7
                    ]
                ].some(([dx, dy])=>layout.inWater(wx(x + dx), wz(y + dy)))) continue;
                if (routeNear(x, y, F.route) || lmP.some(([a, b])=>Math.hypot(a - x, b - y) < F.mark)) continue;
                const u = rnd(), jx = x + (rnd() - 0.5) * F.jit, jy = y + (rnd() - 0.5) * F.jit;
                if (u < F.field) {
                    const c = shade(PAL[F.tones[Math.floor(rnd() * F.tones.length)]], 0.28), a = (rnd() - 0.5) * 0.5, w = 15 + rnd() * 5, h = 10 + rnd() * 4;
                    g.save();
                    g.translate(jx, jy);
                    g.rotate(a);
                    cutPaper(()=>{
                        g.beginPath();
                        g.rect(-w / 2, -h / 2, w, h);
                    }, c, {
                        sh: 0.22
                    });
                    g.strokeStyle = shade(c, -0.18);
                    g.lineWidth = 0.8;
                    for(let f = 1; f < 4; f++){
                        g.beginPath();
                        g.moveTo(-w / 2 + 1.5, -h / 2 + h * f / 4);
                        g.lineTo(w / 2 - 1.5, -h / 2 + h * f / 4);
                        g.stroke();
                    }
                    g.restore();
                } else if (u < F.field + F.trees) {
                    const tones = MP.treeTones.map((t)=>PAL[t]), c = tones[Math.floor(rnd() * tones.length)], m = 4 + Math.floor(rnd() * 3);
                    for(let i = 0; i < m; i++){
                        const rr = 4 + rnd() * 3, ox = (rnd() - 0.5) * 13, oy = (rnd() - 0.5) * 9;
                        cutPaper(()=>{
                            g.beginPath();
                            g.arc(jx + ox, jy + oy, rr, 0, 6.3);
                        }, shade(c, (rnd() - 0.5) * 0.25), {
                            sh: 0.3
                        });
                    }
                } else if (u < F.field + F.trees + F.village) {
                    for(let i = 0; i < 3; i++){
                        const vx = jx + (i - 1) * 7, vy = jy + i % 2 * 4;
                        cutPaper(()=>{
                            g.beginPath();
                            g.rect(vx - 3, vy - 1, 6, 5);
                        }, PAL.whiteWall, {
                            sh: 0.25
                        });
                        g.fillStyle = shade(PAL.tile, -0.1);
                        g.beginPath();
                        g.moveTo(vx - 4.2, vy - 1);
                        g.lineTo(vx, vy - 5);
                        g.lineTo(vx + 4.2, vy - 1);
                        g.closePath();
                        g.fill();
                    }
                }
            }
        }
        MP.hills.forEach((hl, j)=>{
            const cx = X(hl.at[0]), cy = Z(hl.at[1]), w = hl.w * k;
            for(let l = 0; l < 3; l++)cutPaper(hillPath(cx + (l - 1) * w * 0.08, cy + l * 3.5, w * (1 - l * 0.12), hl.h, l, MP.seed + j * 7 + l), shade(mcol(MP.hillTones[l]) || PAL[MP.hillTones[l]], 0.15 - l * 0.08), {
                sh: 0.25
            });
        });
        {
            const B2 = MP.blocks;
            for(let z = B2.z[0]; z < B2.z[1]; z += 0){
                let rowH = 0;
                for(let x = B2.x[0]; x < B2.x[1];){
                    const w = B2.w[0] + rnd() * (B2.w[1] - B2.w[0]), hh = B2.h[0] + rnd() * (B2.h[1] - B2.h[0]);
                    rowH = Math.max(rowH, hh);
                    const cx = X(x + w / 2), cy = Z(z + hh / 2);
                    if (!layout.inWater(x + w / 2, z + hh / 2) && !routeNear(cx, cy, B2.clear * k) && x + w < B2.x[1]) {
                        cutPaper(()=>{
                            g.beginPath();
                            g.rect(X(x), Z(z), w * k, hh * k);
                        }, shade(PAL.tile, 0.25), {
                            sh: 0.25
                        });
                        g.fillStyle = rgba(mcol('ink'), 0.55);
                        g.fillRect(X(x), Z(z), w * k, 1.4);
                    }
                    x += w + B2.gap;
                }
                z += rowH + B2.gap;
            }
        }
        {
            const tr = MP.trees, tones = MP.treeTones.map((t)=>PAL[t]);
            let n = 0;
            for(let t = 0; n < tr && t < tr * 60; t++){
                const x = MP.pad + rnd() * (MW - 2 * MP.pad), y = 110 + rnd() * (MH - 200), wx = B.minX + (x - X(B.minX)) / k, wz = B.minZ + (y - Z(B.minZ)) / k;
                if (layout.inWater(wx, wz) || !layout.inBounds?.(wx, wz) && (wx < B.minX || wx > B.maxX || wz < B.minZ || wz > B.maxZ) || routeNear(x, y, MP.treeClear)) continue;
                let land = true;
                for (const [ox, oy] of [
                    [
                        -10,
                        0
                    ],
                    [
                        10,
                        0
                    ],
                    [
                        0,
                        -10
                    ],
                    [
                        0,
                        10
                    ]
                ])if (layout.inWater(B.minX + (x + ox - X(B.minX)) / k, B.minZ + (y + oy - Z(B.minZ)) / k)) land = false;
                if (!land) continue;
                n++;
                const c = tones[Math.floor(rnd() * tones.length)], m = 3 + Math.floor(rnd() * 3);
                for(let i = 0; i < m; i++){
                    const rr = MP.treeR[0] + rnd() * (MP.treeR[1] - MP.treeR[0]), ox = (rnd() - 0.5) * 12, oy = (rnd() - 0.5) * 8;
                    cutPaper(()=>{
                        g.beginPath();
                        g.arc(x + ox, y + oy, rr, 0, 6.3);
                    }, shade(c, (rnd() - 0.5) * 0.2), {
                        sh: 0.3
                    });
                }
            }
        }
        {
            const lo = MP.lotus, cx = X(lo.at[0]), cy = Z(lo.at[1]);
            for(let i = 0; i < lo.n; i++){
                const a = i * 2.4, rr = Math.sqrt(i / lo.n) * lo.r * k;
                cutPaper(()=>{
                    g.beginPath();
                    g.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.7, 3.6, 0.3, 6.0);
                    g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.7);
                    g.closePath();
                }, PAL.willow, {
                    sh: 0.2
                });
            }
            g.fillStyle = PAL.persimmon;
            g.beginPath();
            g.arc(cx + 4, cy - 3, 1.8, 0, 6.3);
            g.fill();
        }
        {
            const fi = MP.fish, cx = X(fi.at[0]), cy = Z(fi.at[1]);
            cutPaper(()=>{
                g.beginPath();
                g.ellipse(cx, cy, fi.rx * k * 1.6, fi.rz * k * 1.6, -0.2, 0, 6.3);
            }, mcol('water'), {
                sh: 0.18
            });
            for(let i = 0; i < fi.n; i++){
                const fx = cx + (i - fi.n / 2) * 6, fy = cy + (i % 2 ? 3 : -3);
                g.fillStyle = i % 2 ? PAL.persimmon : PAL.cinnabar;
                g.beginPath();
                g.ellipse(fx, fy, 3, 1.4, 0.4, 0, 6.3);
                g.fill();
                g.beginPath();
                g.moveTo(fx - 2.6, fy - 1);
                g.lineTo(fx - 5, fy - 2.4);
                g.lineTo(fx - 4.6, fy + 0.6);
                g.fill();
            }
        }
        {
            const FM = MP.ferry;
            g.save();
            g.lineJoin = g.lineCap = 'round';
            ferryLineStyle();
            g.beginPath();
            FD.line.forEach(([x, z], i)=>{
                if (i % 6) return;
                if (i) g.lineTo(X(x), Z(z));
                else g.moveTo(X(x), Z(z));
            });
            g.closePath();
            g.stroke();
            g.globalAlpha = FM.isleAlpha;
            g.lineWidth = FM.w * 0.75;
            for (const T of FI.trips){
                g.beginPath();
                T.line.slice(0, Math.round(T.isleAt / T.length * T.line.length)).forEach(([x, z], i)=>{
                    if (i % 6) return;
                    if (i) g.lineTo(X(x), Z(z));
                    else g.moveTo(X(x), Z(z));
                });
                g.stroke();
            }
            g.setLineDash([]);
            g.restore();
        }
        for(let i = 0; i < P.length; i++){
            const [x0, z0] = P[i], [x1, z1] = P[(i + 1) % P.length], n = Math.max(1, Math.ceil(Math.hypot(X(x1) - X(x0), Z(z1) - Z(z0)) / 4));
            for(let j = 0; j < n; j++)mapRoute.push([
                X(x0 + (x1 - x0) * j / n),
                Z(z0 + (z1 - z0) * j / n)
            ]);
        }
        g.lineJoin = 'round';
        g.lineCap = 'round';
        g.strokeStyle = mcol('route');
        g.lineWidth = MP.routeW;
        g.setLineDash(MP.dash);
        g.beginPath();
        mapRoute.forEach(([x, y], i)=>i ? g.lineTo(x, y) : g.moveTo(x, y));
        g.closePath();
        g.stroke();
        g.setLineDash([]);
        const r = MP.icon, ink = mcol('ink'), red = mcol('route');
        const ICON = {
            pagoda: (x, y)=>{
                for(let t = 0; t < 4; t++){
                    const w = r * (1.15 - t * 0.22), yy = y + r * 0.9 - t * r * 0.5;
                    g.fillStyle = t % 2 ? ink : red;
                    g.fillRect(x - w, yy - r * 0.3, w * 2, r * 0.3);
                }
                g.fillStyle = ink;
                g.fillRect(x - 0.8, y - r * 1.4, 1.6, r * 0.6);
            },
            bridge: (x, y)=>{
                g.strokeStyle = ink;
                g.lineWidth = 2.2;
                g.beginPath();
                g.arc(x, y + r * 0.7, r * 0.95, Math.PI * 1.1, Math.PI * 1.9);
                g.stroke();
                g.beginPath();
                g.moveTo(x - r * 1.2, y + r * 0.1);
                g.quadraticCurveTo(x, y - r * 0.6, x + r * 1.2, y + r * 0.1);
                g.stroke();
            },
            roof: (x, y)=>{
                g.fillStyle = ink;
                g.beginPath();
                g.moveTo(x - r * 1.3, y - r * 0.1);
                g.quadraticCurveTo(x - r * 0.6, y - r * 0.3, x - r * 0.4, y - r * 0.85);
                g.lineTo(x + r * 0.4, y - r * 0.85);
                g.quadraticCurveTo(x + r * 0.6, y - r * 0.3, x + r * 1.3, y - r * 0.1);
                g.closePath();
                g.fill();
                g.fillStyle = red;
                g.fillRect(x - r * 0.75, y - r * 0.1, r * 1.5, r * 0.9);
            },
            stele: (x, y)=>{
                g.fillStyle = ink;
                g.beginPath();
                g.moveTo(x - r * 0.45, y + r * 0.9);
                g.lineTo(x - r * 0.45, y - r * 0.5);
                g.arc(x, y - r * 0.5, r * 0.45, Math.PI, 0);
                g.lineTo(x + r * 0.45, y + r * 0.9);
                g.closePath();
                g.fill();
                g.fillRect(x - r * 0.8, y + r * 0.75, r * 1.6, r * 0.3);
            },
            gate: (x, y)=>{
                g.fillStyle = ink;
                g.fillRect(x - r * 0.9, y - r * 0.5, 2, r * 1.4);
                g.fillRect(x + r * 0.9 - 2, y - r * 0.5, 2, r * 1.4);
                g.fillStyle = red;
                g.fillRect(x - r * 1.2, y - r * 0.8, r * 2.4, r * 0.4);
                g.fillStyle = ink;
                g.fillRect(x - r * 1.35, y - r * 1.0, r * 2.7, r * 0.22);
            },
            santan: (x, y)=>{
                for (const dx of [
                    -0.95,
                    0,
                    0.95
                ]){
                    const cx = x + dx * r;
                    g.strokeStyle = rgba(mcol('waterEdge'), 0.9);
                    g.lineWidth = 1;
                    g.beginPath();
                    g.ellipse(cx, y + r * 0.95, r * 0.45, r * 0.14, 0, 0, 6.3);
                    g.stroke();
                    g.fillStyle = ink;
                    g.beginPath();
                    g.ellipse(cx, y + r * 0.2, r * 0.32, r * 0.42, 0, 0, 6.3);
                    g.fill();
                    g.fillRect(cx - r * 0.12, y + r * 0.55, r * 0.24, r * 0.4);
                    g.beginPath();
                    g.moveTo(cx - r * 0.3, y - r * 0.2);
                    g.lineTo(cx, y - r * 0.5);
                    g.lineTo(cx + r * 0.3, y - r * 0.2);
                    g.closePath();
                    g.fill();
                    g.beginPath();
                    g.arc(cx, y - r * 0.62, r * 0.12, 0, 6.3);
                    g.fill();
                    g.fillStyle = mcol('paper');
                    for (const ox of [
                        -0.16,
                        0.16
                    ]){
                        g.beginPath();
                        g.arc(cx + ox * r, y + r * 0.2, r * 0.075, 0, 6.3);
                        g.fill();
                    }
                }
            },
            scene: (x, y)=>{
                g.fillStyle = ink;
                g.beginPath();
                g.moveTo(x - r * 1.1, y - r * 0.15);
                g.lineTo(x, y - r * 0.95);
                g.lineTo(x + r * 1.1, y - r * 0.15);
                g.closePath();
                g.fill();
                g.fillRect(x - r * 0.7, y - r * 0.15, 1.8, r);
                g.fillRect(x + r * 0.7 - 1.8, y - r * 0.15, 1.8, r);
                g.fillStyle = red;
                g.fillRect(x - r * 0.9, y + r * 0.8, r * 1.8, 1.8);
            }
        };
        ICON.pagodaSlim = (x, y)=>{
            g.fillStyle = ink;
            g.beginPath();
            g.moveTo(x - r * 0.32, y + r * 0.95);
            g.lineTo(x - r * 0.18, y - r * 0.9);
            g.lineTo(x + r * 0.18, y - r * 0.9);
            g.lineTo(x + r * 0.32, y + r * 0.95);
            g.closePath();
            g.fill();
            g.fillRect(x - 0.8, y - r * 1.45, 1.6, r * 0.6);
            g.fillStyle = red;
            for (const t of [
                0.5,
                0,
                -0.5
            ])g.fillRect(x - r * 0.34, y + r * t, r * 0.68, r * 0.12);
        };
        ICON.pavilion = (x, y)=>{
            g.fillStyle = ink;
            g.beginPath();
            g.moveTo(x - r * 1.2, y - r * 0.2);
            g.quadraticCurveTo(x - r * 0.4, y - r * 0.35, x, y - r * 1.05);
            g.quadraticCurveTo(x + r * 0.4, y - r * 0.35, x + r * 1.2, y - r * 0.2);
            g.closePath();
            g.fill();
            g.fillRect(x - r * 0.65, y - r * 0.2, 1.8, r * 1.05);
            g.fillRect(x + r * 0.65 - 1.8, y - r * 0.2, 1.8, r * 1.05);
            g.fillStyle = red;
            g.fillRect(x - r * 0.9, y + r * 0.78, r * 1.8, r * 0.18);
        };
        ICON.temple = (x, y)=>{
            g.fillStyle = PAL.templeYellow;
            g.fillRect(x - r * 1.15, y - r * 0.1, r * 2.3, r * 1.0);
            g.fillStyle = ink;
            g.beginPath();
            g.moveTo(x - r * 1.35, y - r * 0.1);
            g.lineTo(x - r * 0.9, y - r * 0.75);
            g.lineTo(x + r * 0.9, y - r * 0.75);
            g.lineTo(x + r * 1.35, y - r * 0.1);
            g.closePath();
            g.fill();
            g.fillStyle = red;
            g.fillRect(x - r * 0.25, y + r * 0.3, r * 0.5, r * 0.6);
        };
        ICON.citygate = (x, y)=>{
            g.fillStyle = ink;
            g.fillRect(x - r * 1.1, y - r * 0.2, r * 2.2, r * 1.1);
            g.fillStyle = mcol('paper');
            g.beginPath();
            g.arc(x, y + r * 0.9, r * 0.42, Math.PI, 0);
            g.fill();
            g.fillStyle = red;
            g.beginPath();
            g.moveTo(x - r * 1.0, y - r * 0.2);
            g.lineTo(x - r * 0.6, y - r * 0.8);
            g.lineTo(x + r * 0.6, y - r * 0.8);
            g.lineTo(x + r * 1.0, y - r * 0.2);
            g.closePath();
            g.fill();
        };
        ICON.street = (x, y)=>{
            for (const [dx, c] of [
                [
                    -0.75,
                    ink
                ],
                [
                    0,
                    red
                ],
                [
                    0.75,
                    ink
                ]
            ]){
                g.fillStyle = c;
                g.beginPath();
                g.moveTo(x + (dx - 0.38) * r, y + r * 0.85);
                g.lineTo(x + (dx - 0.38) * r, y - r * 0.1);
                g.lineTo(x + dx * r, y - r * 0.55);
                g.lineTo(x + (dx + 0.38) * r, y - r * 0.1);
                g.lineTo(x + (dx + 0.38) * r, y + r * 0.85);
                g.closePath();
                g.fill();
            }
        };
        ICON.fish = (x, y)=>{
            g.fillStyle = PAL.persimmon;
            g.beginPath();
            g.ellipse(x - r * 0.15, y, r * 0.8, r * 0.42, 0, 0, 6.3);
            g.fill();
            g.beginPath();
            g.moveTo(x + r * 0.5, y);
            g.lineTo(x + r * 1.1, y - r * 0.5);
            g.lineTo(x + r * 1.1, y + r * 0.5);
            g.closePath();
            g.fill();
            g.fillStyle = ink;
            g.beginPath();
            g.arc(x - r * 0.6, y - r * 0.08, 1.1, 0, 6.3);
            g.fill();
        };
        ICON.willow = (x, y)=>{
            g.strokeStyle = PAL.willow;
            g.lineWidth = 1.6;
            for (const dx of [
                -0.7,
                -0.35,
                0,
                0.35,
                0.7
            ]){
                g.beginPath();
                g.moveTo(x, y - r * 0.9);
                g.quadraticCurveTo(x + dx * r * 1.3, y - r * 0.6, x + dx * r * 1.1, y + r * 0.8);
                g.stroke();
            }
            g.fillStyle = PAL.gamboge;
            g.beginPath();
            g.ellipse(x + r * 0.55, y - r * 0.2, r * 0.3, r * 0.18, -0.3, 0, 6.3);
            g.fill();
        };
        ICON.hill = (x, y)=>{
            g.fillStyle = PAL.willow;
            g.beginPath();
            g.moveTo(x - r * 1.2, y + r * 0.7);
            g.quadraticCurveTo(x - r * 0.5, y - r * 1.2, x + r * 0.1, y - r * 0.2);
            g.quadraticCurveTo(x + r * 0.6, y - r * 0.9, x + r * 1.2, y + r * 0.7);
            g.closePath();
            g.fill();
            g.fillStyle = red;
            g.fillRect(x - r * 0.25, y + r * 0.2, r * 0.5, r * 0.4);
        };
        const iconOf = (lm)=>MP.iconOf[lm.id] || ({
                pagoda: 'pagoda',
                bridge: 'bridge',
                building: 'roof',
                temple: 'temple',
                stele: 'stele',
                gate: 'gate'
            })[lm.kind] || 'scene';
        const marks = L.landmarks.filter((lm)=>lm.mode !== 'scenery').map((lm)=>({
                x: X(lm.pos[0]),
                y: Z(lm.pos[1]),
                name: lm.name,
                icon: iconOf(lm)
            }));
        if (L.santan.length) {
            const SA = MP.santanAt.at, vb = L.beats.find((b)=>b.id === 'santan'), [vx, vz] = vb ? layout.pointAt(vb.s) : SA;
            marks.push({
                x: X(SA[0]),
                y: Z(SA[1]),
                name: MP.santan,
                icon: 'santan',
                view: [
                    X(vx),
                    Z(vz)
                ]
            });
        }
        {
            const R2 = r * 1.55 * 2 + 3;
            for (const m of marks){
                m.ox = m.x;
                m.oy = m.y;
            }
            for(let it = 0; it < 40; it++){
                let mv = false;
                for(let a = 0; a < marks.length; a++)for(let b = a + 1; b < marks.length; b++){
                    const A = marks[a], Bm = marks[b], dx = Bm.x - A.x, dy = Bm.y - A.y, d = Math.hypot(dx, dy) || 0.01;
                    if (d < R2) {
                        const pu = (R2 - d) / 2 + 0.5;
                        A.x -= dx / d * pu;
                        A.y -= dy / d * pu;
                        Bm.x += dx / d * pu;
                        Bm.y += dy / d * pu;
                        mv = true;
                    }
                }
                if (!mv) break;
            }
            for (const m of marks)if (Math.hypot(m.x - m.ox, m.y - m.oy) > 4) {
                g.strokeStyle = rgba(ink, 0.6);
                g.lineWidth = 1;
                g.beginPath();
                g.moveTo(m.ox, m.oy);
                g.lineTo(m.x, m.y);
                g.stroke();
                g.fillStyle = ink;
                g.beginPath();
                g.arc(m.ox, m.oy, 2, 0, 6.3);
                g.fill();
            }
            mapMarks = marks;
        }
        {
            const V = MP.santanAt;
            for (const m of marks)if (m.view) {
                const dx = m.x - m.view[0], dy = m.y - m.view[1], dl = Math.hypot(dx, dy) || 1, k = Math.max(0, 1 - r * V.stop / dl);
                g.save();
                g.strokeStyle = rgba(mcol('ink'), V.alpha);
                g.lineWidth = V.w;
                g.setLineDash(V.dash);
                g.beginPath();
                g.moveTo(m.view[0], m.view[1]);
                g.lineTo(m.view[0] + dx * k, m.view[1] + dy * k);
                g.stroke();
                g.restore();
            }
        }
        for (const m of marks){
            if (m.icon === 'santan') {
                g.fillStyle = rgba(mcol('waterEdge'), MP.santanAt.ringA);
                g.beginPath();
                g.ellipse(m.x, m.y + r * 0.6, r * 1.75, r * 0.95, 0, 0, 6.3);
                g.fill();
            } else cutPaper(()=>{
                g.beginPath();
                g.arc(m.x, m.y, r * 1.55, 0, 6.3);
            }, mcol('paper'), {
                sh: 0.35
            });
            ICON[m.icon](m.x, m.y);
        }
        const rentAt = [], ferryAt = [];
        for (const rt of L.rentals){
            let x = X(rt.pos[0]), y = Z(rt.pos[1]);
            {
                const nm = marks.find((m)=>Math.hypot(m.x - x, m.y - y) < r * 1.55 + 7);
                if (nm) {
                    const dx = x - nm.x, dy = y - nm.y, d = Math.hypot(dx, dy);
                    x = nm.x + (d > 0.5 ? dx / d : 1) * (r * 1.55 + 8);
                    y = nm.y + (d > 0.5 ? dy / d : 0) * (r * 1.55 + 8);
                }
            }
            g.fillStyle = mcol('rental');
            g.fillRect(x - 5, y - 5, 10, 10);
            g.strokeStyle = mcol('paper');
            g.lineWidth = 1.5;
            g.strokeRect(x - 5, y - 5, 10, 10);
            rentAt.push([
                x,
                y
            ]);
        }
        for (const dk of DOCKS)if (dk.isle || FD.stops.some((q)=>q.id === dk.id)) {
            const m = MP.ferry.mark, ux = -Math.sin(dk.yaw), uy = -Math.cos(dk.yaw);
            let x = X(dk.x), y = Z(dk.z);
            for(let n = 0; n < 60 && (marks.some((q)=>Math.hypot(q.x - x, q.y - y) < r * 1.55 + m + 2) || rentAt.some((q)=>Math.hypot(q[0] - x, q[1] - y) < m + 8) || ferryAt.some((q)=>Math.hypot(q[0] - x, q[1] - y) < 2 * m + 2)); n++){
                x += ux;
                y += uy;
            }
            ferryAt.push([
                x,
                y
            ]);
            ferryMark(x, y, m);
        }
        g.font = `bold ${MP.label}px ${KAI}`;
        const hit = (a, b)=>a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3], routeIn = (bx)=>{
            let n = 0;
            for (const [x, y] of mapRoute)if (x > bx[0] - 2 && x < bx[2] + 2 && y > bx[1] - 2 && y < bx[3] + 2) n++;
            return n;
        };
        for (const m of marks){
            const w = g.measureText(m.name).width, hh = MP.label;
            let best = null;
            for (const [dx, dy, al] of MAP_LABEL.tries){
                const x0 = al === 'center' ? m.x - w / 2 : al === 'left' ? m.x + dx : m.x + dx - w, bx = [
                    x0 - MAP_LABEL.pad,
                    m.y + dy - hh,
                    x0 + w + MAP_LABEL.pad,
                    m.y + dy + MAP_LABEL.pad + 1
                ];
                const nr = routeIn(bx), n = mapLabels.filter((q)=>hit(bx, q.box)).length + marks.filter((o)=>o !== m && hit(bx, [
                        o.x - r * 1.5,
                        o.y - r * 1.5,
                        o.x + r * 1.5,
                        o.y + r * 1.5
                    ])).length + ferryAt.filter(([fx, fy])=>hit(bx, [
                        fx - MP.ferry.mark,
                        fy - MP.ferry.mark,
                        fx + MP.ferry.mark,
                        fy + MP.ferry.mark
                    ])).length + (bx[0] < 24 || bx[2] > MW - 24 || bx[1] < 84 || bx[3] > MH - 70 ? 1 : 0);
                const sc = n * 10 + nr;
                if (!best || sc < best.sc) best = {
                    sc,
                    n,
                    nr,
                    x0,
                    y: m.y + dy,
                    box: bx
                };
                if (!sc) break;
            }
            mapLabels.push({
                name: m.name,
                box: best.box,
                hits: best.n,
                route: best.nr
            });
            {
                const [b0, b1, b2, b3] = best.box, cx = (b0 + b2) / 2, cy = (b1 + b3) / 2, tilt = (rnd() - 0.5) * 2 * MP.slipTilt * Math.PI / 180;
                g.save();
                g.translate(cx, cy);
                g.rotate(tilt);
                g.translate(-cx, -cy);
                cutPaper(()=>{
                    g.beginPath();
                    g.rect(b0 - 1, b1 - 1, b2 - b0 + 2, b3 - b1 + 2);
                }, mcol('paper'), {
                    sh: 0.3
                });
                g.fillStyle = ink;
                g.textAlign = 'left';
                g.textBaseline = 'alphabetic';
                g.fillText(m.name, best.x0, best.y);
                g.restore();
            }
        }
        {
            g.font = `${MP.islandLabel}px ${KAI}`;
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            for (const is of MP.islands){
                const x = X(is.at[0]), y = Z(is.at[1]);
                g.fillStyle = rgba(mcol('ink'), 0.85);
                g.fillText(is.name, x, y + (is.name === '小瀛洲' ? 0 : 14));
            }
            g.font = `bold ${MP.label}px ${KAI}`;
        }
        g.restore();
        g.strokeStyle = ink;
        g.lineWidth = 2;
        g.strokeRect(24, 24, MW - 48, MH - 48);
        g.strokeStyle = red;
        g.lineWidth = 1;
        g.strokeRect(30, 30, MW - 60, MH - 60);
        {
            g.font = `bold ${MP.title}px ${KAI}`;
            const t = '西湖环湖导览图', tw = g.measureText(t).width, cx = MW / 2, cy = 66;
            g.fillStyle = mcol('land');
            g.fillRect(cx - tw / 2 - 26, cy - 30, tw + 52, 46);
            g.strokeStyle = red;
            g.lineWidth = 1.5;
            g.strokeRect(cx - tw / 2 - 26, cy - 30, tw + 52, 46);
            g.strokeRect(cx - tw / 2 - 21, cy - 25, tw + 42, 36);
            g.fillStyle = ink;
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            g.fillText(t, cx, cy - 7);
            const sx = cx + tw / 2 + 40;
            g.fillStyle = red;
            g.fillRect(sx - 16, cy - 23, 32, 32);
            g.fillStyle = mcol('paper');
            g.font = `bold 22px ${KAI}`;
            g.fillText('秋', sx, cy - 7);
        }
        {
            const cx = MW - 78, cy = 128;
            g.strokeStyle = ink;
            g.lineWidth = 1.2;
            g.beginPath();
            g.arc(cx, cy, 24, 0, 6.3);
            g.stroke();
            for(let q = 0; q < 8; q++){
                const a = q * Math.PI / 4 - Math.PI / 2, L1 = q % 2 ? 13 : 22, w = q % 2 ? 3.5 : 6, ax = Math.cos(a), ay = Math.sin(a), px = -ay, py = ax;
                for (const sd of [
                    1,
                    -1
                ]){
                    g.fillStyle = q === 0 ? sd > 0 ? red : shade(red, -0.25) : sd > 0 ? ink : shade(mcol('paper'), -0.25);
                    g.beginPath();
                    g.moveTo(cx, cy);
                    g.lineTo(cx + ax * L1, cy + ay * L1);
                    g.lineTo(cx + px * w * sd, cy + py * w * sd);
                    g.closePath();
                    g.fill();
                }
            }
            g.fillStyle = ink;
            g.font = `bold 17px ${KAI}`;
            g.textAlign = 'center';
            g.textBaseline = 'alphabetic';
            g.fillText('北', cx, cy - 30);
        }
        {
            const y = MH - 50;
            g.font = `15px ${KAI}`;
            g.textAlign = 'left';
            g.textBaseline = 'middle';
            let x = 46;
            g.strokeStyle = red;
            g.lineWidth = MP.routeW;
            g.setLineDash(MP.dash);
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(x + 40, y);
            g.stroke();
            g.setLineDash([]);
            g.fillStyle = ink;
            g.fillText('环湖步道', x + 48, y);
            x += 132;
            g.fillStyle = mcol('rental');
            g.fillRect(x, y - 5, 10, 10);
            g.fillStyle = ink;
            g.fillText('租车点', x + 16, y);
            x += 78;
            ferryLineStyle();
            g.beginPath();
            g.moveTo(x - 2, y);
            g.lineTo(x + 37, y);
            g.stroke();
            g.setLineDash([]);
            ferryMark(x + 17, y, MP.ferry.mark);
            g.fillStyle = ink;
            g.font = `15px ${KAI}`;
            g.textAlign = 'left';
            g.textBaseline = 'middle';
            g.fillText('游船', x + 40, y);
            x += 84;
            for (const [ic, nm] of [
                [
                    'pagoda',
                    '塔'
                ],
                [
                    'bridge',
                    '桥'
                ],
                [
                    'pavilion',
                    '亭'
                ],
                [
                    'temple',
                    '寺'
                ]
            ]){
                g.fillStyle = mcol('paper');
                g.beginPath();
                g.arc(x + 10, y, r * 1.2, 0, 6.3);
                g.fill();
                g.save();
                g.translate(x + 10, y);
                g.scale(0.75, 0.75);
                g.translate(-(x + 10), -y);
                ICON[ic](x + 10, y);
                g.restore();
                g.fillStyle = ink;
                g.fillText(nm, x + 26, y);
                x += 50;
            }
            g.fillStyle = mcol('heroMark');
            g.beginPath();
            g.arc(x + 7, y, 7, 0, 6.3);
            g.fill();
            g.strokeStyle = mcol('paper');
            g.lineWidth = 2;
            g.stroke();
            g.fillStyle = ink;
            g.fillText('你在这里', x + 20, y);
            g.font = '12px sans-serif';
            g.fillStyle = rgba(ink, 0.7);
            g.textAlign = 'right';
            g.fillText('地图数据 © OpenStreetMap contributors', MW - 44, y);
        }
    }
    let mapOn = Q.has('map');
    let mapK = mapOn ? 1 : 0;
    function toggleMap() {
        mapOn = !mapOn;
        if (mapOn) {
            map.style.display = 'block';
            mapFlip();
            drawMap();
        }
    }
    function mapFlip() {
        const e = mapK * mapK * (3 - 2 * mapK);
        map.style.transformOrigin = '50% 100%';
        map.style.transform = `translate(-50%,-50%) perspective(${MP.persp}px) rotateX(${((1 - e) * MP.flipDeg).toFixed(2)}deg)`;
    }
    function mapStep(dt) {
        const want = mapOn ? 1 : 0;
        if (mapK === want) return;
        mapK = want > mapK ? Math.min(1, mapK + dt / MP.flip) : Math.max(0, mapK - dt / MP.flip);
        mapFlip();
        if (!mapOn && mapK === 0) map.style.display = 'none';
    }
    function drawMap() {
        if (!mapOn) return;
        buildMapBase();
        const g = map.getContext('2d'), p = H.hero.group.position, { X, Z } = MAPV;
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.drawImage(mapBase, 0, 0);
        g.setTransform(MDPR, 0, 0, MDPR, 0, 0);
        let x = X(p.x), y = Z(p.z);
        const pulse = 1 + 0.25 * Math.sin(performance.now() / 300), x0 = x, y0 = y;
        {
            const rr = MP.icon * 1.55, nm = mapMarks.find((m)=>Math.hypot(m.x - x, m.y - y) < rr + 12);
            if (nm) {
                const dx = x - nm.x, dy = y - nm.y, d = Math.hypot(dx, dy), ux = d > 0.5 ? dx / d : 0.7, uy = d > 0.5 ? dy / d : 0.7;
                x = nm.x + ux * (rr + 17);
                y = nm.y + uy * (rr + 17);
                g.strokeStyle = rgba(mcol('heroMark'), 0.8);
                g.lineWidth = 1.2;
                g.beginPath();
                g.moveTo(x0, y0);
                g.lineTo(x, y);
                g.stroke();
            }
        }
        g.strokeStyle = rgba(mcol('heroMark'), 0.6);
        g.lineWidth = 2;
        g.beginPath();
        g.arc(x, y, 15 * pulse, 0, 6.3);
        g.stroke();
        g.save();
        g.shadowColor = rgba(mcol('ink'), 0.35);
        g.shadowBlur = 4;
        g.shadowOffsetY = 2;
        g.fillStyle = mcol('paper');
        g.beginPath();
        g.arc(x, y, 11, 0, 6.3);
        g.fill();
        g.restore();
        g.strokeStyle = mcol('heroMark');
        g.lineWidth = 1.5;
        g.stroke();
        g.fillStyle = mcol('heroMark');
        g.beginPath();
        g.arc(x, y - 5, 2.6, 0, 6.3);
        g.fill();
        g.beginPath();
        g.moveTo(x - 4, y + 7);
        g.lineTo(x - 2.4, y - 2);
        g.lineTo(x + 2.4, y - 2);
        g.lineTo(x + 4, y + 7);
        g.closePath();
        g.fill();
    }
    if (mapOn) map.style.display = 'block';
    let moodYaw = null, moodKey = '', moodsY = moods0;
    const MT = moodTable(LT, 'lake');
    const moodFor = (p)=>moodAtProgress(LT.scenes.lake.schedule, p);
    const CLK = LT.scenes.lake.time_clock, TP = TG.style.timePicker;
    const clockMood = (d = new Date())=>{
        const h = d.getHours() + d.getMinutes() / 60;
        let m = CLK.hours[0][1];
        for (const [h0, k] of CLK.hours)if (h >= h0) m = k;
        return m;
    };
    const clockT = ()=>window.__papercraft?.time ?? performance.now() / 1000;
    let timePick = FIXED_MOOD || AUTO || SYNC ? null : clockMood(), pickFrom = null, pickT0 = 0;
    let lapBase = 0;
    const lightS = ()=>BOOK && st.lap > lapBase && st.s < BOE.restartAt && st.travelled - lapFrom > BOE.restartAt ? layout.length - 0.01 : st.s;
    let lightWas = null, fadeFor = CLK.fade;
    const moodNow = ()=>{
        if (FIXED_MOOD) return [
            FIXED_MOOD,
            FIXED_MOOD,
            0
        ];
        {
            const s = lightS();
            if (lightWas != null && FR?.on() && !timePick && Math.abs(s - lightWas) > layout.length / 2) {
                pickFrom = domMood(moodFor(layout.progress(lightWas)));
                pickT0 = clockT();
                fadeFor = FE.view.dawn;
            }
            lightWas = s;
        }
        const to = timePick ? [
            timePick,
            timePick,
            0
        ] : moodFor(layout.progress(lightS())), u = pickFrom ? Math.min(1, (clockT() - pickT0) / fadeFor) : 1;
        if (u >= 1) {
            pickFrom = null;
            return to;
        }
        const tk = to[2] < 0.5 ? to[0] : to[1];
        return [
            pickFrom,
            tk,
            u * u * (3 - 2 * u)
        ];
    };
    const domMood = ([a, b, k])=>k < 0.5 ? a : b;
    BOOK?.setWhen((at)=>({
            mood: FIXED_MOOD || timePick || (at === 'start' ? domMood(moodFor(layout.progress(BOE.restartAt))) : domMood(moodNow())),
            fixed: !!(FIXED_MOOD || timePick)
        }));
    function setTimePick(m) {
        const cur = moodNow();
        pickFrom = cur[2] < 0.5 ? cur[0] : cur[1];
        pickT0 = clockT();
        fadeFor = CLK.fade;
        timePick = m === 'follow' ? null : m;
        paintPicker();
    }
    const picker = document.createElement('div');
    picker.id = 'lake-time';
    picker.style.cssText = `position:fixed;right:${OV.edge}px;top:${OV.edge - 4}px;z-index:6;${ovText()};display:flex;align-items:center`;
    TP.items.forEach(([m, t], i)=>{
        if (i) {
            const sp = document.createElement('span');
            sp.textContent = OV.sep;
            sp.style.whiteSpace = 'pre';
            picker.appendChild(sp);
        }
        const b = document.createElement('button');
        b.dataset.mood = m;
        b.textContent = t;
        b.style.cssText = `font:inherit;letter-spacing:inherit;color:inherit;text-shadow:inherit;background:none;border:0;padding:0;cursor:pointer;text-underline-offset:3px`;
        b.addEventListener('click', (e)=>{
            e.stopPropagation();
            setTimePick(m);
            b.blur();
        });
        b.addEventListener('pointerdown', (e)=>e.stopPropagation());
        picker.appendChild(b);
    });
    function paintPicker() {
        for (const b of picker.querySelectorAll('button')){
            const on = (timePick || 'follow') === b.dataset.mood;
            b.style.color = on ? rgba(PAL[OV.ink], OV.onAlpha) : 'inherit';
            b.style.textDecoration = on ? 'underline' : 'none';
        }
    }
    paintPicker();
    document.body.appendChild(picker);
    addEventListener('keydown', (e)=>{
        if (e.code !== TP.key || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
        const ids = TP.items.map(([m])=>m), i = ids.indexOf(timePick || 'follow');
        setTimePick(ids[(i + 1) % ids.length]);
    });
    function updateMood(force = false) {
        const [a, b, k] = moodNow();
        const key = `${a}|${b}|${k.toFixed(3)}`, dy = moodYaw == null ? 99 : Math.abs((yawNow - moodYaw + 540) % 360 - 180);
        if (!force && key === moodKey && dy < 1) return;
        if (dy >= 1) {
            moodsY = moodsFor(LT, yawNow, 'lake');
            moodYaw = yawNow;
        }
        if (!moodsY[a] || !moodsY[b]) return;
        H.mixMood(moodsY[a], moodsY[b], k);
        moodKey = key;
        {
            const ta = [
                ...MT[a].waterTint || [
                    1,
                    1,
                    1
                ],
                MT[a].waterSat ?? 1
            ], tb = [
                ...MT[b].waterTint || [
                    1,
                    1,
                    1
                ],
                MT[b].waterSat ?? 1
            ];
            WATER_TINT.value.set(...ta.map((v, i)=>v + (tb[i] - v) * k));
            if (H.hero) {
                const ca = new THREE.Color(MT[a].contact || LT.lakeContact), cb = new THREE.Color(MT[b].contact || LT.lakeContact);
                ca.lerp(cb, k);
                H.hero.group?.traverse?.((o)=>{
                    if (o.name === 'contact shadow') o.material.color.copy(ca);
                });
            }
            const la = [
                ...MT[a].landTint || [
                    1,
                    1,
                    1
                ],
                MT[a].landSat ?? 1
            ], lb = [
                ...MT[b].landTint || [
                    1,
                    1,
                    1
                ],
                MT[b].landSat ?? 1
            ];
            LAND_TINT.value.set(...la.map((v, i)=>v + (lb[i] - v) * k));
        }
        nightAll = THREE.MathUtils.lerp(+(a === 'night'), +(b === 'night'), k);
        lampMix = THREE.MathUtils.lerp(moodsY[a].lamp || 0, moodsY[b].lamp || 0, k);
        {
            const pd = 1 - LT.lakeLamps.poleDim * Math.min(1, lampMix / LT.lakeLamps.halo.full);
            for (const m of poleMats)m.color.setScalar(pd);
            const CL = LT.lakeLamps.card, nk = Math.min(1, lampMix / LT.lakeLamps.halo.full);
            CARD_LIGHT.uEdgeDim.value = 1 - (1 - CL.edgeNight) * nk;
            CARD_LIGHT.uSideLift.value = CL.side[0] + (CL.side[1] - CL.side[0]) * nk;
            CARD_LIGHT.uRimNight.value = CL.rimDay + (CL.rimNight - CL.rimDay) * nk;
        }
        nightK = THREE.MathUtils.lerp(LF.night[a] ?? 0, LF.night[b] ?? 0, k);
        lakeLife?.setNight(nightK);
        FR?.setNight(nightK);
        H.windK = PAPER_SWAY.a.value = THREE.MathUtils.lerp(1, LF.sway.nightK, nightK ** LF.sway.nightPow);
    }
    const tgt = new THREE.Vector3();
    const LV = C.camera.lakeView, VD = createViewDirector({
        layout,
        moments: MOM,
        momentAt,
        A: C.camera.auto,
        LV,
        towers: MOM.filter((m)=>m.kind === 'far').map((m)=>({
                id: m.landmark,
                pos: L.landmarks.find((l)=>l.id === m.landmark).pos
            })),
        shops: SHOPS.filter((q)=>!q.water && !q.stall).map((q)=>q.s)
    });
    let lakeK = 0, lakeP = 0, hazeKey = null, hazeBase = null;
    if (Q.get('view')) VD.pick = Q.get('view');
    VD.reset(st.s);
    const keepNow = {
        left: 0,
        right: 0,
        fwd: [
            0,
            0
        ]
    }, keepMix = (k)=>{
        const a = LS.heroKeep, b = LV.keep;
        keepNow.left = a.left + (b.left - a.left) * k;
        keepNow.right = a.right + (b.right - a.right) * k;
        for (const i of [
            0,
            1
        ])keepNow.fwd[i] = a.fwd[i] + (b.fwd[i] - a.fwd[i]) * k;
        return keepNow;
    };
    const landOff = {
        x: 0,
        z: 0,
        wx: 0,
        wz: 0,
        t: 1e9
    };
    function landShiftWant(x, z, lake = 0) {
        let sx = 0, sz = 0, n = 0;
        for(let i = 0; i < LS.dirs; i++){
            const B = 2 * Math.PI * i / LS.dirs, dx = Math.sin(B), dz = -Math.cos(B);
            for(let j = 0; j < LS.steps; j++){
                const r = LS.ring[0] + (LS.ring[1] - LS.ring[0]) * j / (LS.steps - 1);
                if (layout.inWater(x + dx * r, z + dz * r)) {
                    sx += dx;
                    sz += dz;
                    n++;
                }
            }
        }
        const l = Math.hypot(sx, sz), fr = n / (LS.dirs * LS.steps), k = Math.max(0, Math.min(1, (fr - LS.from) / (LS.full - LS.from)));
        if (lake) return l < 1e-6 ? [
            0,
            0
        ] : [
            sx / l * lake,
            sz / l * lake
        ];
        return l < 1e-6 ? [
            0,
            0
        ] : [
            -sx / l * LS.max * k,
            -sz / l * LS.max * k
        ];
    }
    const VIEW_SAY = {
        auto: '视角：自动切换',
        lake: '视角：一直看湖（再按 V 换成跟走）',
        follow: '视角：跟着走，不自动看湖（再按 V 回到自动）'
    };
    function toggleLakeView() {
        if (FR.on()) {
            flash('坐船时镜头跟着船走');
            return;
        }
        const v = VD.cycle();
        flash(v === 'lake' && VD.wetAt(VD.s) < LV.minWet ? '视角：一直看湖（这里看不到湖，走到湖边就切过去）' : VIEW_SAY[v]);
    }
    addEventListener('keydown', (e)=>{
        if (e.code !== LV.key || e.repeat || e.metaKey || e.ctrlKey || e.altKey || BOOK && BOOK.busy) return;
        toggleLakeView();
    });
    const SAY_FAR = TG.style.touch.far, riding = ()=>st.mode.id === 'bike', ACT = {
        boat: ()=>{
            if (!FR.press(riding())) flash(SAY_FAR.boat);
        },
        isle: ()=>{
            if (FR.on()) flash(SAY_FAR.isleOn);
            else if (!FR.pressIsle(riding())) flash(SAY_FAR.isle);
        },
        bike: toggleBike,
        view: toggleLakeView,
        map: toggleMap
    };
    TOUCH = createTouch({
        T: TG.style.touch,
        ink: (a)=>rgba(PAL[OV.ink], a),
        shade: (a)=>rgba(PAL.ink, a),
        font: TG.style.font,
        edge: OV.edge,
        guide,
        picker,
        hud,
        map,
        onStart: unlockAudio,
        act: (id)=>{
            if (!(BOOK && BOOK.busy) && !endLock) ACT[id]();
        },
        onFast: (v)=>{
            if (v) brisk.held.add('stick');
            else brisk.held.delete('stick');
        }
    });
    const touchState = (stop, rent)=>{
        const on = FR.on(), S = {
            boat: [
                on || stop && !riding(),
                on ? FR.raw.off && FR.state() === 'sailing' ? 2 : 1 : 0
            ],
            isle: [
                !on && stop && !riding(),
                isleNow ? 1 : 0
            ],
            bike: [
                !on && rent,
                riding() ? 1 : 0
            ],
            view: [
                !on,
                [
                    'auto',
                    'lake',
                    'follow'
                ].indexOf(VD.pick)
            ],
            map: [
                true,
                mapOn ? 1 : 0
            ]
        };
        return S;
    };
    const farSets = new Map(), farTop = new Map(), VS0 = C.camera.lakeView.vista, cardsOf = (hs)=>hs.low ? [
            ...hs,
            hs.low
        ] : hs;
    const farVis = (h, on)=>{
        h.group.visible = on;
        const i = H.hinges.indexOf(h);
        if (on && i < 0) H.hinges.push(h);
        else if (!on && i >= 0) H.hinges.splice(i, 1);
    };
    for (const m of [
        ...MOM.filter((q)=>q.kind === 'far'),
        ...[
            'west',
            'east'
        ].map((id)=>({
                id: 'side_' + id,
                side: id,
                pos: [
                    0,
                    0
                ],
                bearing: 0
            }))
    ]){
        const [x, z] = m.pos, b = m.bearing * DEG, dx = Math.sin(b), dz = -Math.cos(b), yawB = Math.atan2(-dx, -dz), hs = [];
        const lmD = m.side ? {
            id: m.side
        } : L.landmarks.find((l)=>l.id === m.landmark), T = farTower(PAL, m.side ? 'baochu' : lmD.id);
        hs.push(H.popup(T.pts, null, {
            x,
            z,
            yaw: yawB,
            materials: H.printed(T.pts, T.paint, {
                res: FAR.tower
            })
        }));
        {
            const tw = hs[hs.length - 1], em = [];
            tw.group.traverse((o)=>{
                if (o.isMesh) {
                    for (const mm of [].concat(o.material))if (mm.emissiveMap) em.push(mm);
                }
            });
            if (em.length) {
                tw.group.traverse((o)=>{
                    if (o.isMesh) o.userData.setGlow = (v)=>{
                        for (const mm of em)mm.emissiveIntensity = v;
                    };
                });
                litK(tw.group, LT.lakeGlow.farTower);
            }
        }
        {
            const mm = [
                0,
                1
            ].map((v)=>{
                const pts = mistOutline(FAR.mistW, v * 31);
                return [
                    pts,
                    H.printed(pts, paintMist(PAL, FAR.mistW, v * 31), {
                        res: FAR.layers[0].res
                    })
                ];
            });
            FAR.mistSeg.forEach((d, i)=>{
                const ox = (i - (FAR.mistSeg.length - 1) / 2) * FAR.mistStep, [pts, materials] = mm[i % 2];
                hs.push(H.popup(pts, null, {
                    x: x + dx * d + dz * ox,
                    z: z + dz * d - dx * ox,
                    yaw: yawB,
                    materials
                }));
            });
        }
        (FAR.mid.at[lmD.id] || []).forEach(([d, ox], i)=>{
            const pts = midOutline(i * 17);
            hs.push(H.popup(pts, null, {
                x: x + dx * d + dz * ox,
                z: z + dz * d - dx * ox,
                yaw: yawB,
                materials: H.printed(pts, paintMid(PAL, i * 17), {
                    res: FAR.mid.res
                })
            }));
        });
        FAR.layers.forEach(({ d, res }, k)=>{
            const pts = ridgeOutline(lmD.id, k);
            const hp = H.popup(pts, null, {
                x: x + dx * d,
                z: z + dz * d,
                yaw: yawB,
                materials: H.printed(pts, paintRidge(PAL, lmD.id, k), {
                    res
                })
            });
            hs.push(hp);
            if (!k && !m.side) {
                hs.ridge = hp;
                const lo = VS0.flat[lmD.id], q = ridgeOutline(lo, k);
                hs.low = H.popup(q, null, {
                    x: x + dx * d,
                    z: z + dz * d,
                    yaw: yawB,
                    materials: H.printed(q, paintRidge(PAL, lo, k), {
                        res
                    })
                });
            }
            if (!k) {
                const em = [];
                hp.group.traverse((o)=>{
                    if (o.isMesh) {
                        for (const mm of [].concat(o.material))if (mm.emissiveMap) em.push(mm);
                    }
                });
                if (em.length) {
                    hp.group.traverse((o)=>{
                        if (o.isMesh) o.userData.setGlow = (v)=>{
                            for (const mm of em)mm.emissiveIntensity = v;
                        };
                    });
                    litK(hp.group, LT.lakeGlow.farLights ?? 1);
                }
            }
        });
        FAR.sails.forEach(({ d, res }, i)=>{
            if (!SIDES[lmD.id].high[i]) return;
            const cityN = SIDES[lmD.id].city && SIDES[lmD.id].city[i], pts = cityN ? cityOutline(i) : sailOutline(lmD.id, i);
            hs.push(H.popup(pts, null, {
                x: x + dx * d,
                z: z + dz * d,
                yaw: yawB,
                materials: H.printed(pts, cityN ? paintCity(PAL, i) : paintSail(PAL, lmD.id, i), {
                    res,
                    edge: FAR.sailEdge,
                    maxPx: FAR.sailPx[i],
                    tooth: FAR.sailTooth
                })
            }));
            if (cityN) {
                const h = hs[hs.length - 1], em = [];
                h.group.traverse((o)=>{
                    if (o.isMesh) {
                        for (const mm of [].concat(o.material))if (mm.emissiveMap) em.push(mm);
                    }
                });
                h.group.traverse((o)=>{
                    if (o.isMesh) o.userData.setGlow = (v)=>{
                        for (const mm of em)mm.emissiveIntensity = v;
                    };
                });
                litK(h.group, LT.lakeGlow.farLights ?? 1);
            }
        });
        for (const h of cardsOf(hs)){
            farVis(h, false);
            const ax = h.group.position.x - x, az = h.group.position.z - z;
            h.far = [
                ax * dx + az * dz,
                ax * dz - az * dx
            ];
        }
        hs.lm = lmD.id;
        hs.side = !!m.side;
        hs.home = [
            x,
            z,
            m.bearing
        ];
        farSets.set(m.id, hs);
        farTop.set(m.id, new THREE.Vector3(x, farTowerTop(m.side ? 'baochu' : lmD.id), z));
    }
    const allTex = (hs)=>{
        const s = new Set();
        for (const h of hs)h.group.traverse((o)=>{
            for (const m of [].concat(o.material || [], o.customDepthMaterial || []))for(const k in m)if (m[k] && m[k].isTexture) s.add(m[k]);
        });
        return [
            ...s
        ];
    };
    for (const hs of farSets.values())for (const x of allTex(cardsOf(hs)))H.renderer.initTexture(x);
    const VS = LV.vista, setOf = (lm)=>[
            ...farSets
        ].find(([, hs])=>hs.lm === lm)[0];
    let lakeSet = null, vb = 0;
    const placeFar = (id, x, z, bearing)=>{
        const hs = farSets.get(id), b = bearing * DEG, dx = Math.sin(b), dz = -Math.cos(b);
        for (const h of cardsOf(hs)){
            h.group.position.x = x + dx * h.far[0] + dz * h.far[1];
            h.group.position.z = z + dz * h.far[0] - dx * h.far[1];
            h.group.rotation.y = Math.atan2(-dx, -dz);
        }
        farTop.get(id).set(x, farTop.get(id).y, z);
    };
    const vistaTower = (p, look)=>{
        if (!FR.on()) return VD.towerAt(VD.s);
        let b = null, bd = VS.tower.win;
        for (const hs of farSets.values()){
            if (hs.side) continue;
            const lm = L.landmarks.find((l)=>l.id === hs.lm), dx = lm.pos[0] - p.x, dz = lm.pos[1] - p.z, d = Math.abs(wrap180(Math.atan2(dx, -dz) / DEG - look));
            if (d < bd && Math.hypot(dx, dz) >= VS.tower.min) {
                bd = d;
                b = hs.lm;
            }
        }
        return b;
    };
    const openSea = ()=>FR.on() && FR.open() > 0.5;
    const sideFor = (p, look, keep = null)=>vistaTower(p, look) || sideAt(look, keep, VS.side.hold);
    let sideT = 0, sideOld = null;
    function lakeVista(p, dt, look) {
        {
            const cur = farSets.get(lakeSet).lm, w = sideFor(p, look, cur);
            sideT = w === cur ? 0 : sideT + dt;
            if (sideOld && cardsOf(farSets.get(sideOld)).every((h)=>h.p < 0.02 || !h.group.visible)) {
                for (const h of cardsOf(farSets.get(sideOld)))farVis(h, false);
                sideOld = null;
            }
            if (w !== cur && !sideOld && sideT > VS.side.wait) {
                sideOld = lakeSet;
                cardsOf(farSets.get(sideOld)).forEach((h, k)=>H.fold(h, false, FAR.riseStep * k));
                lakeSet = setOf(w);
                sideT = 0;
                const ns = farSets.get(lakeSet);
                ns.tower = false;
                if (ns.low) {
                    ns.low.reset(0);
                    farVis(ns.low, true);
                    H.fold(ns.low, true, 0);
                }
                ns.forEach((h, k)=>{
                    h.reset(0);
                    const up = k > 0 && h !== ns.ridge;
                    farVis(h, up);
                    if (up) H.fold(h, true, FAR.riseStep * (ns.length - 1 - k));
                });
            }
        }
        const tw = vistaTower(p, look), hs = farSets.get(lakeSet), lm = hs.side ? null : L.landmarks.find((l)=>l.id === hs.lm), on = !!lm && tw === hs.lm, true_ = lm ? Math.atan2(lm.pos[0] - p.x, p.z - lm.pos[1]) / DEG : look;
        const want = on ? true_ : look;
        vb = dt > 0 ? vb + wrap180(want - vb) * (1 - Math.exp(-dt / VS.tau)) : want;
        const b = vb * DEG;
        placeFar(lakeSet, p.x + Math.sin(b) * VS.dist, p.z - Math.cos(b) * VS.dist, vb);
        if (hs.low && hs.tower != null) {
            if (hs.tower !== on) {
                const [a, c] = on ? [
                    hs.ridge,
                    hs.low
                ] : [
                    hs.low,
                    hs.ridge
                ];
                farVis(a, true);
                H.fold(a, true, 0);
                H.fold(c, false, 0);
            }
            const c = on ? hs.low : hs.ridge;
            if (c.p < 0.02 && c.group.visible) farVis(c, false);
        }
        if (hs.tower !== on) {
            hs.tower = on;
            if (on) farVis(hs[0], true);
            if (dt > 0) H.fold(hs[0], on, 0);
            else hs[0].reset(on ? 1 : 0);
        }
        if (!on && hs[0].p < 0.02 && hs[0].group.visible) farVis(hs[0], false);
    }
    let pitNow = C.camera.pitch, farOn = null, liftNow = 0;
    const FAR_MARGIN = 0.08, FAR_TAU = 0.3;
    const focusNow = new THREE.Vector3(), heroNdc = new THREE.Vector3(), tmpV = new THREE.Vector3();
    let ferryP = 0, ferryK = 0, isleP = 0, isleK = 0, IV = null;
    let lensBand0 = null, lensRamp0 = null, farGain0 = null, nearGain0 = null;
    const silE = new THREE.Euler(0, 0, 0, 'YXZ'), silQ = new THREE.Quaternion();
    H.setCameraController((t, dt, { camera, target, lights, fitShadow, shadowAt, setFocus, post })=>{
        if (towerSil && towerSil.parent) {
            const kp = lights.key.position, kt = lights.key.target.position;
            towerSil.parent.getWorldQuaternion(silQ);
            silE.setFromQuaternion(silQ);
            towerSil.rotation.y = Math.atan2(kp.x - kt.x, kp.z - kt.z) - silE.y;
        }
        window.__lakePost = post;
        if (hazeKey !== moodKey || !hazeBase) {
            hazeKey = moodKey;
            hazeBase = [
                post.o.hazeStart,
                post.o.hazeEnd,
                post.o.hazeAmount,
                post.o.contrast,
                post.o.shadowLift,
                post.o.exposure
            ];
        }
        const p = H.hero.group.position;
        VD.update(dt, st.s, st.dist ?? 0, FR.on() || isleNow);
        {
            const FV = FE.view, w = FR.on() ? 1 : 0;
            ferryP = dt > 0 ? Math.max(0, Math.min(1, ferryP + (w ? dt : -dt) / FV.tau)) : w;
            ferryK = ferryP * ferryP * (3 - 2 * ferryP);
            isleP = dt > 0 ? Math.max(0, Math.min(1, isleP + (isleNow ? dt : -dt) / ISL.tau)) : +isleNow;
            isleK = isleP * isleP * (3 - 2 * isleP);
            if (isleK > 0) IV = ISL.viewAt(p.x, p.z);
        }
        const mo = VD.m, mw = VD.w;
        lakeP = dt > 0 ? Math.min(1, Math.max(0, lakeP + (VD.lake || openSea() ? dt / LV.enter : -dt / LV.leave))) : VD.lake || openSea() ? 1 : 0;
        lakeK = lakeP * lakeP * (3 - 2 * lakeP);
        const lk = lakeK * (1 - (ownsPose(mo) ? mw : 0)), fw = mw * (1 - lk);
        {
            const FH = C.camera.farHaze, fk = mo && mo.kind === 'far' ? mw : 0, f = 1 + (LV.hazeFar - 1) * lk + (FH.hazeFar - 1) * fk;
            const hz = [
                hazeBase[0] * f,
                hazeBase[1] * f,
                hazeBase[2] * (1 - (1 - LV.hazeAmountK) * lk) * (1 - (1 - FH.hazeAmountK - (FH.night.hazeAmountK - FH.hazeAmountK) * nightK) * fk),
                hazeBase[3] * (1 + (FH.night.contrast - 1) * fk * nightK),
                hazeBase[4] * (1 + (FH.night.lift - 1) * fk * nightK),
                hazeBase[5] * (1 + (FH.night.exposure - 1) * fk * nightK)
            ];
            if (hz[0] !== post.o.hazeStart || hz[1] !== post.o.hazeEnd || hz[2] !== post.o.hazeAmount || hz[3] !== post.o.contrast || hz[4] !== post.o.shadowLift || hz[5] !== post.o.exposure) {
                [post.o.hazeStart, post.o.hazeEnd, post.o.hazeAmount, post.o.contrast, post.o.shadowLift, post.o.exposure] = hz;
                post.apply();
            }
        }
        {
            if (lensBand0 == null) {
                lensBand0 = post.o.focusBand;
                lensRamp0 = post.o.ramp;
            }
            post.o.ramp = lensRamp0 * (1 - (1 - C.camera.farHaze.rampK) * (mo && mo.kind === 'far' ? mw : 0));
            if (farGain0 == null) {
                farGain0 = post.o.farGain;
                nearGain0 = post.o.nearGain;
            }
            post.o.nearGain = nearGain0 * (1 + (C.camera.farHaze.nearGainK - 1) * (mo && mo.kind === 'far' ? mw : 0)) * (1 + ((IV ? IV.nearK : 1) - 1) * isleK);
            post.o.farGain = farGain0 * (1 - (1 - C.camera.farHaze.farGainK) * (mo && mo.kind === 'far' ? mw : 0)) * (1 - (1 - LV.vista.farGainK) * lk);
            post.o.focusBand = lensBand0 * (1 - (1 - C.camera.farHaze.bandK) * (mo && mo.kind === 'far' ? mw : 0)) + (mo && mo.kind !== 'far' ? (C.camera.bandAdd[mo.landmark] ?? C.camera.bandAdd._) * fw : 0) + LV.bandAdd * lk + (IV ? IV.band : 0) * isleK;
        }
        let want = (360 - layout.cameraYawAt(VD.s) + (window.__lakeYawTest || 0) + 360) % 360, pitWant = C.camera.pitch;
        const roadYaw = want;
        const pull = (yawTo, k)=>{
            want = (want + wrap180(yawTo - want) * k + 360) % 360;
        };
        if (ferryK > 0.002) {
            pull(360 - FR.yaw(), FR.on() ? 1 : ferryK);
            pitWant += (FE.view.pitch - pitWant) * ferryK;
        }
        if (isleK > 0.002) {
            pull(360 - IV.bearing, isleK);
            pitWant += (IV.pitch - pitWant) * isleK;
        }
        if (lk > 0.002) {
            if (!FR.on()) pull(roadYaw - VD.off, lk);
            pitWant += (LV.pitch - pitWant) * lk;
        }
        if (mo && mo.kind === 'far') {
            pull(360 - mo.bearing, mw);
            pitWant += (mo.pitch - pitWant) * mw;
        }
        if (mo && mo.kind === 'pitch') {
            if (mo.yawDelta) pull(360 - layout.cameraYawAt(VD.s) - mo.yawDelta, mw);
            pitWant += (C.camera.pitch + mo.pitchDelta - pitWant) * (mo.yawDelta ? mw : fw);
        }
        if (doll.userData.riding() && H.hero) {
            const p = H.hero.group.position, y = H.hero.group.rotation.y, d = RENTAL.wheel * 1.68 * LF.ride.k * C.heroScale, hAt = (q)=>{
                const s = H.walk.surface(p.x + Math.sin(y) * d * q, p.z + Math.cos(y) * d * q);
                return s && Math.abs(s.y - p.y) < 1.5 ? s.y : p.y;
            };
            doll.userData.pitch(-Math.atan2(hAt(1) - hAt(-1), 2 * d));
        }
        {
            const T2 = LF.farTwist * Math.PI / 180, hg = H.hero && H.hero.group, on = mo && mo.kind === 'far' && !doll.userData.riding() ? mw : 0;
            if (hg) {
                const a = Math.atan2(H.camera.position.x - hg.position.x, H.camera.position.z - hg.position.z) - hg.rotation.y, w = Math.atan2(Math.sin(a), Math.cos(a));
                const side = doll.userData.riding() ? 0 : LF.heroTwist * Math.PI / 180 * Math.sin(Math.min(Math.PI, Math.abs(w))) ** 2;
                doll.userData.twist(Math.sign(w) * Math.max(on * Math.min(T2, Math.abs(w)), side));
            }
        }
        const farId = mo && mo.kind === 'far' && mw > 0 ? mo.id : (VD.lake || openSea() ? lakeK > VS.open || farOn === 'lake' : farOn === 'lake' && pitNow < VS.close) ? 'lake' : null;
        {
            const was = snapOn;
            snapOn = !!(mo && mo.kind === 'far' && mw > SNAP.w);
            if (snapOn && !was) {
                for (const h of raised)if (h.p < 0.99) {
                    rising.delete(h);
                    snapUp(h);
                }
                for (const h of flattening)snapDown(h);
                flattening.clear();
            }
        }
        if (FR.on() && farPre && !farOn) {
            for (const h of farSets.get(farPre))farVis(h, false);
            farPre = null;
        }
        {
            const pre = !farOn && !FR.on() && L.camera.moments.find((f)=>f.kind === 'far' && VD.s > f.from - f.ramp - SNAP.lead && VD.s <= f.from);
            if (pre && pre.id !== farPre) {
                farPre = pre.id;
                placeFar(pre.id, ...farSets.get(pre.id).home);
                farSets.get(pre.id).forEach((h, k, hs)=>{
                    farVis(h, true);
                    if (h.p < 0.99) H.fold(h, true, FAR.riseStep * (hs.length - 1 - k));
                });
            }
        }
        if (farId !== farOn) {
            if (farOn) {
                for (const h of cardsOf(farSets.get(farOn === 'lake' ? lakeSet : farOn)))farVis(h, false);
                if (sideOld) {
                    for (const h of cardsOf(farSets.get(sideOld)))farVis(h, false);
                    sideOld = null;
                }
                farPre = null;
            }
            if (farId === 'lake') {
                lakeSet = setOf(sideFor(p, (360 - want) % 360));
                sideT = 0;
                const hs = farSets.get(lakeSet);
                hs.tower = null;
                for (const h of cardsOf(hs))h.reset(0);
                lakeVista(p, 0, (360 - want) % 360);
                hs[0].reset(0);
                if (!hs.tower) farVis(hs[0], false);
            } else if (farId) placeFar(farId, ...farSets.get(farId).home);
            if (farId) cardsOf(farSets.get(farId === 'lake' ? lakeSet : farId)).forEach((h, k, hs)=>{
                const F = farSets.get(farId === 'lake' ? lakeSet : farId), off = farId === 'lake' && !F.tower;
                if (h === (off ? F.ridge : F.low) || off && !k) return;
                farVis(h, true);
                if (h.p < 0.99) {
                    if (snapOn || dt <= 0) h.reset(1);
                    else H.fold(h, true, FAR.riseStep * (hs.length - 1 - k));
                }
            });
            if (farId === 'lake') lakeAt = PAPER_SWAY.t.value;
            farOn = farId;
            reveal(p.x, p.z, C.revealRadius[st.mode.id] || C.revealRadius.walk);
        }
        if (farOn === 'lake') lakeVista(p, dt, (360 - want) % 360);
        const camTau = mo && mo.kind === 'far' ? FAR_TAU : 0.7;
        pitNow = dt > 0 ? pitNow + (pitWant - pitNow) * (1 - Math.exp(-dt / camTau)) : pitWant;
        if (dt > 0) {
            const d = (want - yawNow + 540) % 360 - 180;
            yawNow = (yawNow + d * (1 - Math.exp(-dt / camTau)) + 360) % 360;
        } else yawNow = want;
        {
            if (dt <= 0 || (landOff.t += dt) > LS.every) {
                landOff.t = 0;
                [landOff.wx, landOff.wz] = landShiftWant(p.x, p.z, mo && LS.toLake[mo.landmark] || 0);
            }
            const on = shiftOn(mo, mw), wx = landOff.wx * on * (1 - lk), wz = landOff.wz * on * (1 - lk), a = dt > 0 ? 1 - Math.exp(-dt / LS.tau) : 1;
            landOff.x += (wx - landOff.x) * a;
            landOff.z += (wz - landOff.z) * a;
        }
        const b = (360 - yawNow) * DEG, { left, fwd } = L.camera.follow, kd = C.camera.distance / 66;
        const lx = -Math.cos(b), lz = -Math.sin(b), fx = Math.sin(b), fz = -Math.cos(b);
        const SV = C.camera.startView, away = Math.abs(st.travelled - lapFrom), sv = away < SV.fade * 6 ? SV.right * Math.exp(-away / SV.fade) : 0;
        const fr = FE.view.right * ferryK * (1 - lk), ff = FE.view.fwd * ferryK * (1 - lk);
        const offL = left - sv - fr, offF = fwd + ff + LV.shift * lk, sideW = offL + ((IV ? IV.left : 0) - offL) * isleK, fwdW = offF + ((IV ? IV.fwd : 0) - offF) * isleK;
        tgt.set(p.x + (lx * sideW + fx * fwdW) * kd + landOff.x, L.camera.targetHeight, p.z + (lz * sideW + fz * fwdW) * kd + landOff.z);
        if (dt > 0) target.lerp(tgt, 1 - Math.exp(-dt / 0.3));
        else target.copy(tgt);
        {
            const [ox, oz] = heroKeep(yawNow, target.x - p.x, target.z - p.z, keepMix(lk));
            target.x = p.x + ox;
            target.z = p.z + oz;
        }
        const yaw = yawNow * DEG, pit = pitNow * DEG, dist0 = C.camera.distance + (FE.view.distance - C.camera.distance) * ferryK * (1 - lk) + (LV.distance - C.camera.distance) * lk, dist = dist0 + ((IV ? IV.distance : dist0) - dist0) * isleK;
        const place = (lift)=>{
            camera.position.set(target.x + Math.sin(yaw) * Math.cos(pit) * dist, target.y + Math.sin(pit) * dist, target.z + Math.cos(yaw) * Math.cos(pit) * dist);
            camera.lookAt(target.x, target.y + lift, target.z);
            camera.updateMatrixWorld();
        };
        let liftWant = 0;
        if (farOn) {
            const top = farTop.get(farOn === 'lake' ? lakeSet : farOn), goal = 1 - 2 * FAR_MARGIN - 0.04;
            for(let i = 0; i < 10; i++){
                place(liftWant);
                tmpV.copy(top).project(camera);
                if (tmpV.z > 1 || Math.abs(tmpV.x) > 2 || tmpV.y <= goal) break;
                const step = Math.min(0.3, tmpV.y - goal) * dist * Math.tan(C.camera.fov * DEG / 2) * 0.6;
                place(liftWant + step);
                const hy = heroNdc.set(H.hero.group.position.x, 1.8, H.hero.group.position.z).project(camera).y;
                if (hy < (farOn === 'lake' ? VS.heroLow : -0.75)) break;
                liftWant += step;
            }
        }
        liftNow = dt > 0 ? liftNow + (liftWant - liftNow) * (1 - Math.exp(-dt / (liftWant > liftNow ? 0.25 : 0.7))) : liftWant;
        place(liftNow);
        if (target.distanceTo(shadowAt) > 2 || dt === 0) {
            shadowAt.copy(target);
            fitShadow(lights, shadowAt);
        }
        {
            const FF = LT.lakeLamps.fillFollow, ft = lights.fill.target.position, ax = camera.position.x - target.x, az = camera.position.z - target.z, al = Math.hypot(ax, az) || 1, ux = ax / al, uz = az / al, R = lights.fill.position.distanceTo(ft), n = Math.hypot(1, FF.right, FF.up);
            lights.fill.position.set(ft.x + (ux + uz * FF.right) / n * R, ft.y + FF.up / n * R, ft.z + (uz - ux * FF.right) / n * R);
        }
        if (mo) {
            const fp = mo.kind === 'focus' && lmAt.get(mo.landmark) || mo.pos, near = mo.kind === 'focus' ? Math.max(C.camera.focusHold[mo.landmark] ?? 0, Math.min(1, Math.max(0, (Math.hypot(fp[0] - p.x, fp[1] - p.z) - 10) / 15))) : 1;
            let k = (ownsPose(mo) ? mw : fw) * (mo.mix ?? 1) * near * (mo.kind === 'far' ? C.camera.farHaze.focusK : 1);
            camera.updateMatrixWorld();
            heroNdc.set(p.x, 1.8, p.z).project(camera);
            for(let i = 0; i < 8; i++){
                focusNow.set(p.x + (fp[0] - p.x) * k, 1.8 + (mo.focusHeight - 1.8) * k, p.z + (fp[1] - p.z) * k);
                if (k < 0.01 || Math.abs(tmpV.copy(focusNow).project(camera).y - heroNdc.y) <= 0.32) break;
                k *= 0.6;
            }
        } else focusNow.set(p.x, 1.8, p.z);
        if (isleK > 0.002 && IV.focus > 0.5) {
            const lb = (360 - yawNow) * DEG;
            camera.updateMatrixWorld();
            heroNdc.set(p.x, 1.8, p.z).project(camera);
            for(let k = isleK, i = 0; i < 8; i++, k *= 0.75){
                focusNow.x = p.x + Math.sin(lb) * IV.focus * k;
                focusNow.z = p.z - Math.cos(lb) * IV.focus * k;
                if (Math.abs(tmpV.copy(focusNow).project(camera).y - heroNdc.y) <= post.o.focusBand * LV.focusKeep) break;
            }
        }
        if (lk > 0.002) {
            const lb = (360 - yawNow) * DEG, x0 = focusNow.x, z0 = focusNow.z;
            camera.updateMatrixWorld();
            heroNdc.set(p.x, 1.8, p.z).project(camera);
            for(let k = lk, i = 0; i < 8; i++, k *= 0.75){
                focusNow.x = x0 + Math.sin(lb) * LV.focusOut * k;
                focusNow.z = z0 - Math.cos(lb) * LV.focusOut * k;
                if (Math.abs(tmpV.copy(focusNow).project(camera).y - heroNdc.y) <= post.o.focusBand * LV.focusKeep) break;
            }
        }
        setFocus(focusNow.x, focusNow.y, focusNow.z);
        checkRising();
        turnTags(dt);
        mapStep(dt);
        if (farOn) {
            const cp = camera.position, hc = Math.hypot(cp.x - p.x, cp.z - p.z) + 8;
            for (const c of chunks.values())for (const h of c.list)if (h.group.visible && !raised.has(h) && h.p < 0.05 && blocksView(h.lake.x, h.lake.z, p.x, p.z, cp, hc, 0, farOn === 'lake' ? blockH(h, cp) : 99)) vis(h, false);
        }
    });
    let acc = 0, frameN = 0, steerSig = null, steerOff = 0, steerOn = false;
    const chunksBusy = ()=>{
        if (planQ.length) return true;
        for (const c of chunks.values())if (c.jobs.length) return true;
        return false;
    };
    H.onStep((t, dt)=>{
        simT = t;
        const p = H.hero.group.position;
        isleNow = !FR.on() && ISL.at(p.x, p.z);
        const q = FR.on() ? {
            s: FR.s(),
            dist: 0
        } : layout.project(p.x, p.z, st.s, 40);
        if (q.dist < 60) {
            let ds = q.s - st.s;
            if (ds < -layout.length / 2) {
                ds += layout.length;
                st.lap++;
            } else if (ds > layout.length / 2) {
                ds -= layout.length;
                st.lap--;
            }
            st.travelled += ds;
            st.s = q.s;
        }
        let ix = 0, iz = 0;
        for (const c of keys){
            ix += MOVE[c][0];
            iz += MOVE[c][1];
        }
        const stick = TOUCH.dir;
        if (stick) {
            ix = stick[0];
            iz = stick[1];
        }
        briskStep(dt, !endLock && (AUTO || ix || iz));
        if (endLock || FR.on()) window.__papercraft.steer(null);
        else if (AUTO) {
            const [ax, az] = layout.pointAt(st.s + LF.walkers.autoAhead);
            window.__papercraft.steer(ax - p.x, az - p.z);
        } else if (ix || iz) {
            const road = isleNow ? 360 - ISL.bearing : 360 - layout.cameraYawAt(VD.s), sig = stick ? 100 + TOUCH.gen : ix * 3 + iz;
            if (sig !== steerSig || isleNow !== steerOn) {
                steerSig = sig;
                steerOn = isleNow;
                steerOff = wrap180(yawNow - road);
            }
            const y = (road + steerOff) * DEG, ux = -Math.sin(y), uz = -Math.cos(y), rx = Math.cos(y), rz = -Math.sin(y);
            window.__papercraft.steer(ix * rx - iz * ux, ix * rz - iz * uz);
        } else {
            steerSig = null;
            window.__papercraft.steer(null);
        }
        acc += dt;
        frameN++;
        const tA = performance.now();
        if (UNI) {
            for (const h of H.hinges)if (!h.uni) {
                h.uni = true;
                unifyCards(h.group);
            }
        }
        if (BK) {
            BK.setTime(t - dt);
            const got = new Set();
            for (const c of chunks.values()){
                for (const h of c.list){
                    if (got.size >= BAKE_PER_FRAME) break;
                    if (BK.settled(h) && BK.bake(h)) got.add(h);
                }
                if (got.size >= BAKE_PER_FRAME) break;
            }
            BK.dropHinges(got);
        }
        for (const h of flattening)if (raised.has(h)) flattening.delete(h);
        else if (h.p < 0.05) {
            vis(h, false);
            flattening.delete(h);
        }
        checkRising();
        pumpPlans(SYNC ? Infinity : PLAN_MS);
        pumpLazy3();
        if (upQ.length) {
            const hp = H.hero.group.position, near = revealR() * (farOn || farPre || VD.lake || lakeP > 0 ? RV.farK : 1) + BRIDGE_TEX.margin;
            let done = 0, px = 0;
            for(let k = 0; k < upQ.length && done < BRIDGE_TEX.perFrame && px < BRIDGE_TEX.px;){
                const [t, h] = upQ[k];
                if (!liveTex.has(t)) {
                    upQ.splice(k, 1);
                    continue;
                }
                if (Math.hypot(h.lake.x - hp.x, h.lake.z - hp.z) < near) {
                    H.renderer.initTexture(t);
                    upQ.splice(k, 1);
                    done++;
                    px += (t.image?.width || 0) * (t.image?.height || 0);
                } else k++;
            }
        }
        const busy = chunksBusy(), tB = performance.now();
        if (frameN % 3 === 0 && !busy) updateTiles(p.x, p.z, 1);
        else if (frameN % 3 === 1 && !busy && acc < 0.08) takeQ();
        else runJobs(p.x, p.z, SYNC ? Infinity : 3);
        const tC = performance.now();
        let tD = tC, tE = tC;
        if (acc > 0.1) {
            acc = 0;
            updateChunks(p.x, p.z, 1);
            tD = performance.now();
            if (!holdFlat) reveal(p.x, p.z, revealR());
            tE = performance.now();
            lapModes.add(st.mode.id);
            if (BOOK && BOOK.done && !BOOK.busy && !FR.on() && st.travelled - lapFrom >= (ENDTEST ? 0 : BOE.minLap) * layout.length) {
                const left = (BOE.restartAt - st.s + layout.length) % layout.length;
                if (left > 0 && left < BOE.trigger) startEnding();
            }
            updateMood();
            updateLamps();
            const rt = rentalNear(p.x, p.z);
            const stop = FR.stopNear(p.x, p.z);
            const say = `${FR.on() && (FR.isle() || FR.open() > 0.5) ? FR.isle() ? '西湖 · 登岛线' : '西湖 · 湖心' : isleNow ? `${IC.name} · ${ISL.placeAt(p.x, p.z)}` : `${placeAt(st.s)} · 环湖 ${layout.progress(st.s).toFixed(1)}%`} · ${FR.on() ? FR.hud() : st.mode.id === 'bike' ? '骑行' : brisk.k > 0.5 ? '快走' : '步行'}${rt ? ` · ${rt.name}租车点：按 B ${st.mode.id === 'bike' ? '还车' : '租车'}` : stop ? ` · ${stop.name}：${st.mode.id === 'bike' ? '还了车才能上船' : isleNow ? `按 B 接着环湖 · 按 I 直接回${FR.stops[FR.home()].name}` : `按 B 环湖（停三潭印月）· 按 I 直达三潭印月`}` : ''}`;
            hud.textContent = TOUCH.on ? TOUCH.words(say).replace(/ · (?=[^·]*：)/, '\n') : say;
            if (LITE) freeSome();
            if (TOUCH.on) TOUCH.update(touchState(!!stop, !!rt));
            drawMap();
        }
        if (tipT > 0) {
            tipT -= dt;
            if (tipT <= 0) tip.style.opacity = 0;
        }
        st.dist = q.dist;
        FR.update(dt);
        if (FR.turning()) {
            const y = FR.yaw();
            if (landYaw == null) landYaw = y;
            else if (Math.abs(wrap180(y - landYaw)) > FE.view.turnAgain) {
                landYaw = y;
                turnGen++;
                turnTill = PAPER_SWAY.t.value + FE.view.turnFor;
            }
        } else landYaw = null;
        lakeLife.update(dt);
        eggs.update(dt, nightK);
        if (dt > 0) {
            danceT += dt;
            for (const n of dancing){
                let q = n;
                while(q && q.visible)q = q.parent;
                if (!q) n.userData.dance(danceT);
            }
        }
        waterT -= dt;
        if (waterT <= 0) {
            waterT = 0.5;
            waterNear = waterNearness(p.x, p.z);
        }
        {
            const R = SND.ambient.regions[regionAt(st.s)] || {
                water: 1,
                wind: 1,
                city: 0,
                birds: 1
            };
            {
                const nm = music.update(dt, H.hero.group.position.x, H.hero.group.position.z);
                if (nm && music.on && !muted && SND.music.pieces[music.current] && music.current !== SND.music.theme) flash(`♪ ${nm}`);
            }
            ambient.update(dt, {
                water: R.water * waterNear,
                wind: R.wind * (1 - nightK * 0.4),
                city: R.city,
                birds: R.birds
            }, nightK);
        }
        if (BELL_S >= 0 && st.lap !== bellLap) {
            const ds = ((st.s - BELL_S) % layout.length + layout.length) % layout.length;
            if (ds < 6) {
                bellLap = st.lap;
                ambient.bell();
            }
        }
        prof.seg.push([
            tB - tA,
            tC - tB,
            tD - tC,
            tE - tD
        ]);
        if (prof.seg.length > 4000) prof.seg.shift();
    });
    H.onRestart(()=>{
        isleNow = false;
        FR.reset();
        VD.reset(s0);
        lakeK = lakeP = 0;
        st.s = s0;
        st.lap = 0;
        st.travelled = 0;
        lakeLife.reset();
        eggs.reset();
        bellLap = -1;
        if (BK) {
            for (const c of chunks.values())for (const h of c.list)if (BK.unbake(h)) h.reset(0);
        }
    });
    if (UNI) {
        for (const d of Object.values(K))for (const m of [
            d.mat,
            d.second && d.second.materials,
            d.back && d.back.mat
        ])unifyMats(m);
        unifyCards(H.scene);
    }
    H.start();
    try {
        ambient.prepare();
        H.sound.unlock();
        H.sound.ctx.suspend();
    } catch (err) {
        console.warn('声音没准备好，先不出声：' + err.message);
    }
    lakeLife.setNight(0);
    FR.setNight(0);
    heroNight();
    while(lazy3.length && lazy3[0].lm?.kind !== 'isle')pumpLazy3(BUILT);
    if (BK) BK.prewarm(K, {
        x: hx0,
        z: hz0
    }, [
        ...HOUSE_T.values(),
        ...wallTpls.values(),
        ...benchTpls.values()
    ], [
        ...lakeLife.parts(),
        H.scene
    ], [
        ...BUILT,
        ...Object.keys(K).filter((k)=>K[k].solid).map(duckOf)
    ], UNI ? unifyCards : null);
    if (!holdFlat) reveal(hx0, hz0, C.revealRadius[st.mode.id]);
    const HB = BO.finale.hero;
    let halo = null, haloT = -1;
    function heroHalo() {
        const c = document.createElement('canvas');
        c.width = c.height = 128;
        const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        gr.addColorStop(0, rgba(PAL[HB.color] || HB.color, HB.alpha));
        gr.addColorStop(0.5, rgba(PAL[HB.color] || HB.color, HB.alpha * 0.55));
        gr.addColorStop(1, rgba(PAL[HB.color] || HB.color, 0));
        g.fillStyle = gr;
        g.fillRect(0, 0, 128, 128);
        const tx = new THREE.CanvasTexture(c);
        tx.colorSpace = THREE.SRGBColorSpace;
        const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * HB.r, 2 * HB.r), new THREE.MeshBasicMaterial({
            map: tx,
            transparent: true,
            depthWrite: false,
            opacity: 0,
            toneMapped: false
        }));
        m.rotation.x = -Math.PI / 2;
        m.renderOrder = 2;
        m.visible = false;
        H.scene.add(m);
        return m;
    }
    H.onStep((t, dt)=>{
        if (haloT < 0) return;
        haloT += dt;
        const p = H.hero.group.position, k = Math.min(1, haloT / HB.rise) * (1 - Math.min(1, Math.max(0, (haloT - HB.hold) / HB.fade)));
        halo.position.set(p.x, p.y + 0.06, p.z);
        halo.material.opacity = k * (HB.day + (1 - HB.day) * nightK);
        halo.visible = k > 0.002;
        haloEnt[0] = p.x;
        haloEnt[1] = p.z;
        if (haloT >= HB.hold + HB.fade) {
            haloT = -1;
            halo.visible = false;
            keepArr = null;
        }
    });
    const haloHold = ()=>{
        if (haloT >= 0) haloT = Math.min(haloT, HB.rise);
    };
    const ringRise = ()=>{
        holdFlat = false;
        heroH.reset(1);
        const p = H.hero.group.position;
        for (const c of chunks.values())for (const h of c.list)if (!raised.has(h) && Math.hypot(h.lake.x - p.x, h.lake.z - p.z) < BO.ring.pre && (h.lake.struct || inFrame(h))) {
            reface(h);
            raised.add(h);
            vis(h, true);
            snapUp(h);
        }
        reveal(p.x, p.z, C.revealRadius[st.mode.id] || C.revealRadius.walk, BO.ring.dur);
        if (!halo) halo = heroHalo();
        haloT = 0;
        haloEnt[2] = HB.keep;
        keepArr = [
            ...tagCorr,
            haloEnt
        ];
    };
    function startEnding() {
        if (timePick) setTimePick('follow');
        const sec = Math.max(0, Math.round(simT - lapT0)), mode = lapModes.size ? [
            'walk',
            'bike',
            'boat'
        ].filter((m)=>lapModes.has(m)).join('_') : st.mode.id;
        const text = BOOK.lines({
            sec,
            mode,
            km: Math.max(0, st.travelled - lapFrom) / L.mapScale.unitsPerMetre / 1000,
            n: L.landmarks.length
        });
        endLock = true;
        window.__papercraft.steer(null);
        if (haloT >= 0) {
            haloT = -1;
            halo.visible = false;
            keepArr = null;
        }
        BOOK.close(text, {
            wait: !AUTO || Q.has('endwait'),
            onCovered: ()=>{
                for (const c of chunks.values())for (const h of c.list)if (raised.has(h) || h.group.visible) snapDown(h);
                raised.clear();
                rising.clear();
                flattening.clear();
                holdFlat = true;
                const [x, z] = layout.pointAt(BOE.restartAt);
                window.__papercraft.place(x, z);
                lakeLife.reset();
                eggs.reset();
                bellLap = -1;
                lapFrom = st.travelled + (BOE.restartAt - st.s + layout.length) % layout.length;
                lapBase = st.lap;
                lapT0 = simT;
                endings++;
                lapModes = new Set([
                    st.mode.id
                ]);
            },
            onReveal: ringRise,
            onDone: ()=>{
                endLock = false;
                haloHold();
            }
        });
    }
    if (BOOK) BOOK.attach(H, {
        onReveal: ringRise,
        onDone: ()=>{
            lapT0 = simT;
            lapModes = new Set();
            haloHold();
        }
    });
    if (Q.has('ferry')) {
        const i = Q.get('ferry'), isle = Q.has('isle');
        FR.seatAt(+i > 0 ? (+i - 1) % FR.stops.length : FR.stops.reduce((b, q, k)=>Math.abs(q.s - st.s) < Math.abs(FR.stops[b].s - st.s) ? k : b, 0), +(Q.get('sail') || 0), isle);
        heroH.reset(1);
    }
    updateMood(true);
    window.__harness = H;
    const _bx = new THREE.Box3(), pieceBoxes = ()=>{
        const out = [];
        for (const c of chunks.values())for (const h of c.list)if (h.lake && h.lake.part !== 'b' && h.group.visible && raised.has(h) && h.p > 0.9) {
            _bx.setFromObject(h.group);
            out.push([
                +_bx.min.x.toFixed(2),
                +_bx.min.z.toFixed(2),
                +_bx.max.x.toFixed(2),
                +_bx.max.z.toFixed(2),
                h.lake.k || h.lake.lm || (h.lake.struct ? 'struct' : '?'),
                +h.lake.x.toFixed(1),
                +h.lake.z.toFixed(1),
                +_bx.max.y.toFixed(1)
            ]);
        }
        return out;
    };
    const clashPairs = (any, tall)=>{
        const P = [], out = [];
        for (const c of chunks.values())for (const h of c.list)if (h.lake && h.lake.part !== 'b' && h.group.visible && raised.has(h) && (h.lake.k || h.lake.label)) P.push([
            h.lake.x ?? h.group.position.x,
            h.lake.z ?? h.group.position.z,
            h.lake.k || '名字牌',
            h.lake.label || CLASH.tallRe.test(h.lake.k)
        ]);
        for(let i = 0; i < P.length; i++)for(let j = i + 1; j < P.length; j++){
            const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]);
            if (d < any || P[i][3] && P[j][3] && d < tall) out.push(P[i][2] + ' / ' + P[j][2] + ' @' + Math.round(P[i][0]) + ',' + Math.round(P[i][1]));
        }
        return out;
    };
    const labelBlocked = ()=>{
        const out = [], P = [];
        for (const c of chunks.values())for (const h of c.list)if (h.lake && h.lake.k && h.lake.part !== 'b' && h.group.visible && raised.has(h) && !h.lake.lm) P.push(h.lake);
        for (const c of chunks.values())for (const h of c.list)if (h.lake && h.lake.label && h.group.visible) {
            const zn = labelZones.find((q)=>Math.hypot(q[0] - h.lake.x, q[1] - h.lake.z) < LABEL.clear[0] + 0.1);
            if (!zn) {
                out.push(h.lake.lm + '：没有净空登记');
                continue;
            }
            for (const p of P)if (Math.hypot(p.x - zn[0], p.z - zn[1]) < zn[2] - 0.05) out.push(h.lake.lm + ' ← ' + p.k);
        }
        return out;
    };
    const _rc = new THREE.Raycaster(), _rp = new THREE.Vector3(), _rd = new THREE.Vector3();
    const shown = (o)=>{
        for(let q = o; q; q = q.parent)if (!q.visible) return false;
        return true;
    };
    function tagSeen(id, nx = 7, ny = 5) {
        const cam = H.camera, out = {
            pts: 0,
            seen: 0,
            by: {},
            inner: 0,
            innerHid: 0
        }, owner = new Map(), cand = [];
        for (const c of chunks.values())for (const h of c.list)owner.set(h.group, h);
        const flier = (o)=>{
            for(let q = o; q; q = q.parent)if (q.userData && q.userData.flier) return true;
            return false;
        };
        H.scene.traverseVisible((o)=>{
            if (o.isMesh && !(o.material && o.material.opacity < 0.05) && !flier(o)) cand.push(o);
        });
        _rc.camera = cam;
        for (const c of chunks.values())for (const h of c.list){
            if (!h.lake || !h.lake.label || h.lake.lm !== id || !shown(h.group)) continue;
            h.group.updateWorldMatrix(true, true);
            const meshes = [];
            h.group.traverse((o)=>{
                if (o.isMesh) meshes.push(o);
            });
            const area = (m)=>{
                m.geometry.computeBoundingBox();
                const b = m.geometry.boundingBox;
                return (b.max.x - b.min.x) * (b.max.y - b.min.y);
            }, board = meshes.reduce((a, m)=>!a || area(m) > area(a) ? m : a, null);
            for (const m of meshes){
                m.geometry.computeBoundingBox();
                const bb = m.geometry.boundingBox;
                for(let i = 0; i < nx; i++)for(let j = 0; j < ny; j++){
                    const inner = m === board && i > 0 && i < nx - 1 && j > 0 && j < ny - 1;
                    if (inner) out.inner++;
                    _rp.set(bb.min.x + (bb.max.x - bb.min.x) * (i + 0.5) / nx, bb.min.y + (bb.max.y - bb.min.y) * (j + 0.5) / ny, (bb.min.z + bb.max.z) / 2).applyMatrix4(m.matrixWorld);
                    const dist = _rd.copy(_rp).sub(cam.position).length();
                    _rc.set(cam.position, _rd.normalize());
                    _rc.far = dist + 0.5;
                    out.pts++;
                    const hit = _rc.intersectObjects(cand, false)[0];
                    let mine = false;
                    for(let q = hit && hit.object; q; q = q.parent)if (q === h.group) mine = true;
                    if (!hit || mine || hit.distance > dist - 0.05) {
                        out.seen++;
                        continue;
                    }
                    let tag = null, path = [];
                    for(let q = hit.object; q; q = q.parent){
                        const oh = owner.get(q);
                        if (oh) {
                            tag = oh.lake && oh.lake.lm || oh.kind || 'piece';
                            break;
                        }
                        if (path.length < 4 && q !== H.scene) path.push(q.name || q.userData && q.userData.kind || q.type);
                    }
                    tag = tag || path.join('<');
                    if (window.__tagDbg) window.__tagDbg.push(hit.object);
                    out.by[tag] = (out.by[tag] || 0) + 1;
                    if (inner) out.innerHid++;
                }
            }
            break;
        }
        out.frac = out.pts ? out.seen / out.pts : 0;
        return out;
    }
    function rippleCheck(step = 40, offs = [
        8,
        16,
        28
    ]) {
        const out = [], a = new THREE.Vector3(), b = new THREE.Vector3();
        for(let s = 0; s < layout.length; s += step){
            const vc = camAtS(s), [px, pz] = layout.pointAt(s), [qx, qz] = layout.pointAt(s + 2), tl = Math.hypot(qx - px, qz - pz) || 1, nx = -(qz - pz) / tl, nz = (qx - px) / tl;
            for (const o of offs)for (const sd of [
                1,
                -1
            ]){
                const x = px + nx * o * sd, z = pz + nz * o * sd;
                if (!wetFast(x, z)) continue;
                const yw = rippleYaw(TD.yawPts, x, z);
                a.set(x, 0, z).project(vc);
                b.set(x + Math.cos(yw), 0, z + Math.sin(yw)).project(vc);
                if (a.z > 1 || Math.abs(a.x) > 1 || Math.abs(a.y) > 1) continue;
                let t = Math.abs(Math.atan2((b.y - a.y) * innerHeight, (b.x - a.x) * innerWidth) * 180 / Math.PI);
                if (t > 90) t = 180 - t;
                out.push([
                    Math.round(s),
                    +t.toFixed(1)
                ]);
            }
        }
        return out;
    }
    const housesNow = ()=>{
        const v = new THREE.Vector3(), out = [];
        for (const c of chunks.values())for (const h of c.list)if (h.lake.house) {
            v.set(h.lake.x, 3, h.lake.z).project(H.camera);
            out.push([
                h.lake.hv,
                +h.lake.x.toFixed(1),
                +h.lake.z.toFixed(1),
                +h.p.toFixed(2),
                +v.x.toFixed(2),
                +v.y.toFixed(2),
                h.bk ? 1 : 0
            ]);
        }
        return out;
    };
    window.__lake = {
        lite: liteStats,
        touch: ()=>TOUCH,
        routeRuns,
        farRidge: ()=>{
            const hs = farOn === 'lake' && farSets.get(lakeSet);
            return hs && hs.ridge ? {
                tower: !!hs.tower,
                hill: hs.ridge.group.visible,
                low: hs.low.group.visible
            } : null;
        },
        side: ()=>farOn === 'lake' ? farSets.get(lakeSet).lm : null,
        sideCards: ()=>farOn === 'lake' ? [
                lakeSet,
                sideOld
            ].filter(Boolean).flatMap((k)=>cardsOf(farSets.get(k)).filter((h)=>h.group.visible).map((h)=>+h.p.toFixed(2))) : [],
        printSeed,
        ferry: FR,
        isle: ISL,
        nightNow: ()=>nightK,
        farUp: ()=>[
                ...farSets.values()
            ].some((hs)=>hs.some((h)=>h.group.visible)),
        rowStat,
        padAt,
        brisk,
        quays: QUAYS,
        baseOf,
        shops: SHOPS,
        printMisfit: PRINT_MISFIT,
        covers: ()=>coverSight(),
        signs: ()=>[
                ...labelAt.values()
            ].filter((q)=>q.cam),
        cwLane: CWLANE,
        farTops: ()=>Object.fromEntries([
                ...farTop
            ].map(([k, v])=>[
                    k,
                    v.toArray()
                ])),
        gpu: ()=>({
                pages: pageStats(),
                uni: unifyStats()
            }),
        houses: housesNow,
        houseTpls: ()=>[
                ...HOUSE_T
            ],
        fillStat,
        VAR_REG,
        lmWet: ()=>[
                ...LM_WET
            ],
        walls: ()=>[
                ...wallTpls
            ],
        lakeView: ()=>({
                on: VD.lake,
                k: lakeK,
                off: VD.off,
                pick: VD.pick,
                zones: VD.zones,
                vista: farOn === 'lake' ? {
                    set: lakeSet,
                    lm: farSets.get(lakeSet).lm,
                    tower: farSets.get(lakeSet).tower,
                    bear: (vb + 360) % 360,
                    hinges: cardsOf(farSets.get(lakeSet)).filter((h, k, _, F = farSets.get(lakeSet))=>h !== (F.tower ? F.low : F.ridge) && (k || F.tower)),
                    top: farTop.get(lakeSet)
                } : null
            }),
        view: VD,
        yaw: ()=>yawNow,
        toggleLakeView,
        music,
        timePick: ()=>timePick,
        setTimePick,
        clockMood,
        riding: ()=>doll.userData.riding(),
        toggleBike: ()=>toggleBike(),
        tagSeen,
        rippleCheck,
        book: ()=>({
                on: !!BOOK,
                busy: !!(BOOK && BOOK.busy),
                phase: BOOK ? BOOK.phase : 'none',
                done: !!(BOOK && BOOK.done),
                holdFlat,
                endLock,
                endings,
                lapFrom
            }),
        life: ()=>lakeLife,
        ambient: ()=>ambient,
        eggs: ()=>eggs,
        lmFootList: ()=>lmFoot,
        SPANX,
        LMX,
        K,
        LOOK,
        onLm,
        nearRoute,
        lmFoot: ()=>lmFoot,
        lampPool,
        haloPool,
        lampCfg: LL,
        lampUp,
        lampSrc,
        labelBlocked,
        labelZones,
        clashPairs,
        clashStat,
        pieceBoxes,
        get mapLabels () {
            buildMapBase();
            return mapLabels;
        },
        fitLog,
        viewCam,
        lmAt,
        lmSets: Object.keys(LM_SETS),
        farSets,
        wetFast,
        lmc: LMC,
        lm3e: LMX,
        camYawAt: (q)=>layout.cameraYawAt(q),
        bridgeNodes,
        liveTex,
        upQ,
        bridges3d: [
            ...ARCHES.map((b)=>({
                    name: b.name,
                    from: b.from,
                    to: b.to
                })),
            ...CQB ? [
                {
                    name: CQB.lm.name,
                    from: CQB.s0 - CQB.dm.hr,
                    to: CQB.s0 + CQB.dm.hr
                }
            ] : [],
            ...ZIGS ? [
                {
                    name: ZIGS.br.name,
                    from: ZIGS.from,
                    to: ZIGS.to
                }
            ] : []
        ],
        docks: DOCKS,
        quays: QUAYS,
        zigs: ZIGS ? ZIGS.segs : [],
        cardStat,
        tilesIdle,
        dbg: DBG && {
            lmFoot: DBG.lmFoot,
            mid: DBG.mid
        },
        batch: BK,
        spots3c,
        prof,
        lazyLeft: ()=>lazy3.map((e)=>e.id),
        st,
        layout,
        tiles,
        chunks,
        pilesOf,
        raised,
        pieces: ()=>[
                ...chunks.values()
            ].reduce((n, c)=>n + c.list.length, 0),
        nearRoute,
        updateTiles,
        updateChunks,
        labelSpots,
        K,
        momentAt,
        pitch: ()=>pitNow,
        farTop: ()=>farOn ? farTop.get(farOn) : null,
        focus: ()=>focusNow,
        farOn: ()=>farOn,
        blockedVisible: ()=>{
            if (!farOn) return 0;
            const p = H.hero.group.position, cp = H.camera.position, hc = Math.hypot(cp.x - p.x, cp.z - p.z) + 8;
            let n = 0;
            for (const c of chunks.values())for (const h of c.list)if (h.group.visible && h.p < 0.05 && !(farOn === 'lake' && (h.lake.struct || h.lake.label)) && !(raised.has(h) && blockH(h, cp) <= C.camera.farKeepLow) && blocksView(h.lake.x, h.lake.z, p.x, p.z, cp, hc, 0, farOn === 'lake' ? blockH(h, cp) : 99)) n++;
            return n;
        }
    };
    return {
        pieces: window.__lake.pieces(),
        tiles: tiles.size,
        start: s0
    };
}
