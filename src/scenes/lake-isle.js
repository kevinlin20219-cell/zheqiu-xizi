import * as THREE from 'three';
import { zigDeck, shoreRail, railTop, ISLE_MAKE, isleHeights, isleMoon, moonwallSolid } from '../pieces/isle.js';
import { ISLET_MAKE, isletHeights } from '../pieces/islets.js';
import { lakeHouse, houseIndex, houseHeight } from '../pieces/house.js';
import { santan, SANTAN } from '../pieces/build3e.js';
const DEG = Math.PI / 180, PATH_S = 2e5;
const inRing = (x, z, r)=>{
    let hit = false;
    for(let i = 0, j = r.length - 1; i < r.length; j = i++)if (r[i][1] > z !== r[j][1] > z && x < r[i][0] + (z - r[i][1]) * (r[j][0] - r[i][0]) / (r[j][1] - r[i][1])) hit = !hit;
    return hit;
};
const wrap = (d)=>(d + 540) % 360 - 180, ss = (a, b, x)=>{
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
};
export const yawOf = (b)=>Math.PI - b * DEG;
export function isleGround(I, IC) {
    const runs = [], pave = [], cx = IC.camera.center, b = IC.camera.bearing * DEG;
    const grow = (a, b)=>{
        const l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
        return [
            a[0] + (a[0] - b[0]) / l * IC.path.tuck,
            a[1] + (a[1] - b[1]) / l * IC.path.tuck
        ];
    };
    const all = [
        ...I.paths
    ].sort((a, b)=>a.closed - b.closed);
    if (IC.terrace) all.push({
        w: IC.terrace.w,
        pts: IC.terrace.pts
    });
    for (const F of Object.values(I.far))all.push(...[
        ...F.paths
    ].sort((a, b)=>a.closed - b.closed));
    all.forEach((p, k)=>{
        const q = p.pts, pts = p.closed ? [
            ...q,
            q[0],
            q[1]
        ] : [
            grow(q[0], q[1]),
            ...q,
            grow(q[q.length - 1], q[q.length - 2])
        ];
        let d = 0;
        runs.push({
            pts,
            w: p.w
        });
        pave.push(pts.map((q, i)=>{
            if (i) d += Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]);
            return [
                q[0],
                q[1],
                PATH_S + k * 1e4 + d
            ];
        }));
    });
    const yaw = [];
    for (const dx of [
        -60,
        0,
        60
    ])for (const dz of [
        -90,
        0,
        90
    ])yaw.push(cx[0] + dx, cx[1] + dz, b);
    return {
        runs,
        pave,
        w: all.map((p)=>p.w),
        kind: IC.path.pave,
        lily: IC.lily.fields,
        yaw
    };
}
export function createIsle({ I, IC, PAL, paper, quality }) {
    const CM = IC.camera, R0 = CM.near, items = Object.entries(IC.items).filter(([, q])=>q.kind), [CX, CZ] = CM.center;
    const near = (x, z, r = R0)=>(x - CX) ** 2 + (z - CZ) ** 2 < r * r;
    const box = I.outline.reduce((b, [x, z])=>[
            Math.min(b[0], x),
            Math.min(b[1], z),
            Math.max(b[2], x),
            Math.max(b[3], z)
        ], [
        1e9,
        1e9,
        -1e9,
        -1e9
    ]);
    const on = (x, z)=>x > box[0] && x < box[2] && z > box[1] && z < box[3] && inRing(x, z, I.outline);
    const wets = I.flora.filter((q)=>/^(wlotus|lotusPod|reed|duck)T/.test(q.k) && !on(q.x, q.z)), noBoat = (x, z)=>on(x, z) || wets.some((q)=>Math.hypot(q.x - x, q.z - z) < IC.flora.extra.boat) || CM.views.some((v)=>v.noBoat && Math.hypot(v.at[0] - x, v.at[1] - z) < v.noBoat);
    const pad = 0.5, solids = items.filter(([, q])=>!q.wet).map(([, q])=>{
        const t = yawOf(q.yaw), co = Math.cos(t), si = Math.sin(t), [x, z] = q.at, loc = (px, pz)=>[
                (px - x) * co - (pz - z) * si,
                (px - x) * si + (pz - z) * co
            ];
        if (q.kind === 'moonwall') {
            const seg = moonwallSolid();
            return (px, pz)=>{
                const [lx, lz] = loc(px, pz);
                return Math.abs(lz) < 0.7 && seg.some(([a, b])=>lx > a - 0.2 && lx < b + 0.2);
            };
        }
        if (q.half) return (px, pz)=>{
            const [lx, lz] = loc(px, pz);
            return Math.abs(lx) < q.half[0] + pad && Math.abs(lz) < q.half[1] + pad;
        };
        return (px, pz)=>(px - x) ** 2 + (pz - z) ** 2 < (q.r + pad) ** 2;
    });
    const at = (x, z)=>on(x, z) || (x - IC.dock.at[0]) ** 2 + (z - IC.dock.at[1]) ** 2 < IC.dock.reach ** 2;
    const PTS = I.paths.flatMap((p)=>p.pts.map(([x, z])=>[
                x,
                z,
                (p.w / 2 + 0.6) ** 2
            ])), onPath = (x, z)=>PTS.some(([a, b, r])=>(a - x) * (a - x) + (b - z) * (b - z) < r);
    if (IC.terrace) {
        const R = IC.terrace.rail;
        solids.push((x, z)=>R.some((a, i)=>{
                const b = R[i + 1];
                if (!b) return false;
                const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
                return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z) < 0.45;
            }));
    }
    const solid = (x, z)=>near(x, z) && solids.some((f)=>f(x, z));
    const marks = [], mid = (P)=>{
        const X = P.map((p)=>p[0]), Z = P.map((p)=>p[1]);
        return [
            (Math.min(...X) + Math.max(...X)) / 2,
            (Math.min(...Z) + Math.max(...Z)) / 2
        ];
    }, D = IC.decks;
    for (const d of I.decks){
        const c = mid(d.pts), loc = d.pts.map(([x, z])=>[
                x - c[0],
                z - c[1]
            ]);
        marks.push({
            id: `isle_deck_${d.id}`,
            name: d.name,
            pos: c,
            yaw: 0,
            walk: true,
            h: D.h + D.rail + 0.6,
            make: ()=>zigDeck(PAL, paper, loc, {
                    w: d.w,
                    h: D.h,
                    rail: D.rail
                }, 3, quality, d.id)
        });
    }
    for (const [id, q] of items)marks.push({
        id: `isle_${id}`,
        name: q.name,
        pos: q.at,
        yaw: yawOf(q.yaw),
        glow: true,
        h: (q.kind === 'xianxian' ? houseHeight(houseIndex('xianxian')) : isleHeights[q.kind]()) + 0.6,
        make: ()=>q.kind === 'xianxian' ? lakeHouse(PAL, paper, 9, {
                lake: true
            }, houseIndex('xianxian')) : ISLE_MAKE[q.kind](PAL, paper, 5, {})
    });
    if (IC.terrace) {
        const c = mid(IC.terrace.rail), loc = IC.terrace.rail.map(([x, z])=>[
                x - c[0],
                z - c[1]
            ]);
        marks.push({
            id: 'isle_terrace',
            name: '观景平台石栏',
            pos: c,
            yaw: 0,
            h: railTop + 0.3,
            make: ()=>shoreRail(PAL, paper, loc, IC.terrace.h, 3, quality)
        });
    }
    const V3 = CM.views.find((v)=>v.id === 'three'), toEye = (x, z)=>Math.atan2(V3.eye[0] - x, V3.eye[1] - z), eyeD = I.towers.map(([x, z])=>Math.hypot(V3.eye[0] - x, V3.eye[1] - z)), eyeNear = Math.min(...eyeD);
    I.towers.forEach(([x, z], k)=>marks.push({
            id: `isle_tower${k}`,
            name: '三潭印月石塔',
            pos: [
                x,
                z
            ],
            yaw: yawOf(CM.bearing + 180),
            glow: true,
            lamp: toEye(x, z),
            reach: IC.towers.reach,
            h: SANTAN.h,
            make: ()=>santan(PAL, paper, 3, {
                    ...quality,
                    idx: String(k + 1)
                })
        }));
    I.towers.forEach(([x, z], k)=>marks.push({
            id: `isle_moon${k}`,
            name: '塔灯水影',
            pos: [
                x,
                z
            ],
            yaw: toEye(x, z),
            glow: true,
            night: true,
            reach: IC.towers.reach,
            h: 0.4,
            make: ()=>isleMoon(PAL, paper, 3 + k, {
                    far: eyeD[k] / eyeNear
                })
        }));
    const FI = IC.farIsles;
    for (const S of Object.values(FI.isles))for (const [id, q] of Object.entries(S.items))marks.push({
        id: `islet_${id}`,
        name: q.name,
        pos: q.at,
        yaw: yawOf(q.yaw),
        glow: true,
        reach: S.reach ?? FI.reach,
        h: isletHeights[q.kind]() + 0.6,
        make: ()=>ISLET_MAKE[q.kind](PAL, paper, 5, {})
    });
    for (const [id, t] of Object.entries(IC.tags))if (Array.isArray(t.at)) marks.push({
        id,
        name: t.name || IC.items[t.item]?.name || I.decks.find((d)=>d.id === t.item)?.name,
        pos: t.at,
        tag: true,
        k: t.k
    });
    for (const m of marks)m.kind = 'isle';
    function viewAt(x, z) {
        let w = 0, v = null;
        for (const q of CM.views){
            const k = 1 - ss(q.r[0], q.r[1], Math.hypot(x - q.at[0], z - q.at[1]));
            if (k > w) {
                w = k;
                v = q;
            }
        }
        const mixK = (k)=>v ? CM[k] + ((v[k] ?? CM[k]) - CM[k]) * w : CM[k];
        return {
            bearing: v ? CM.bearing + wrap((v.bearing ?? CM.bearing) - CM.bearing) * w : CM.bearing,
            pitch: mixK('pitch'),
            distance: mixK('distance'),
            fwd: mixK('fwd'),
            left: mixK('left'),
            focus: v ? (v.focus || 0) * w : 0,
            band: v ? (v.band || 0) * w : 0,
            nearK: v ? 1 + ((v.nearK || 1) - 1) * w : 1,
            w,
            view: v && v.id,
            clear: !!(v && v.clear)
        };
    }
    const inFront = (q, px, pz, V, up = false)=>{
        if (!V || q.front || /^isle_(deck|terrace|moon)/.test(q.lm || '')) return false;
        const b = V.bearing * DEG, dx = q.x - px, dz = q.z - pz, back = -(dx * Math.sin(b) - dz * Math.cos(b));
        if (q.label) return back > CM.tagBack + (up ? 1.5 : 0);
        if (!V.clear || V.w < CM.clear.from) return false;
        const side = Math.abs(dx * Math.cos(b) + dz * Math.sin(b));
        return back > CM.clear.back[0] && back < CM.clear.back[1] && side < CM.clear.side;
    };
    const NAMED = marks.filter((m)=>m.name && !m.tag && !/^islet_/.test(m.id) && !/^isle_(tower|terrace|deck_(steleN|steleS|eastB|wan))/.test(m.id));
    const placeAt = (x, z)=>{
        let b = null, bd = 16;
        for (const m of NAMED){
            const d = Math.hypot(m.pos[0] - x, m.pos[1] - z);
            if (d < bd) {
                bd = d;
                b = m;
            }
        }
        return b ? b.name : IC.dock.name;
    };
    return {
        I,
        IC,
        near,
        on,
        noBoat,
        at,
        onPath,
        solid,
        inFront,
        tau: CM.tau,
        marks,
        viewAt,
        placeAt,
        bearing: CM.bearing,
        harnessYaw: (360 - CM.bearing) % 360,
        flora: [
            ...I.flora,
            ...Object.entries(I.far).flatMap(([k, F])=>F.flora.map((q)=>({
                        ...q,
                        reach: FI.isles[k].reach ?? FI.reach
                    })))
        ],
        dock: IC.dock,
        box
    };
}
