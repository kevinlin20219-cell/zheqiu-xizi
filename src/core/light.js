export function keyDir(harnessYawDeg, azLeftDeg, elevationDeg) {
    const y = harnessYawDeg * Math.PI / 180, a = azLeftDeg * Math.PI / 180, e = elevationDeg * Math.PI / 180;
    const left = [
        -Math.cos(y),
        Math.sin(y)
    ], back = [
        Math.sin(y),
        Math.cos(y)
    ];
    const hx = left[0] * Math.sin(a) + back[0] * Math.cos(a), hz = left[1] * Math.sin(a) + back[1] * Math.cos(a);
    const c = Math.cos(e);
    return [
        hx * c,
        Math.sin(e),
        hz * c
    ];
}
export function moodTable(LT, scene) {
    const over = scene && LT.scenes && LT.scenes[scene] || {}, out = {};
    for (const k of new Set([
        ...Object.keys(LT.moods),
        ...Object.keys(over).filter((q)=>/^[a-z]+$/.test(q) && q !== 'schedule')
    ])){
        const m = LT.moods[k] || LT.moods[over[k].base], o = over[k] || {};
        out[k] = {
            ...m,
            ...o,
            post: {
                ...m.post || {},
                ...o.post || {}
            }
        };
        delete out[k].base;
    }
    return out;
}
export function moodsFor(LT, harnessYawDeg, scene = null) {
    const out = {};
    for (const [k, m] of Object.entries(moodTable(LT, scene))){
        const o = {
            key: m.key,
            ki: m.ki,
            fill: m.fill,
            fi: +(m.ki * m.fillRatio).toFixed(4),
            sky: m.sky,
            skyG: m.skyG,
            si: m.si,
            leak: m.leak,
            dir: keyDir(harnessYawDeg, LT.keyAzimuthLeftDeg, m.elevationDeg),
            post: {
                ...m.post,
                haze: m.haze
            }
        };
        for (const opt of [
            'wrap',
            'glow',
            'lamp'
        ])if (m[opt] != null) o[opt] = m[opt];
        out[k] = o;
    }
    return out;
}
export function moodAtProgress(schedule, p) {
    if (p <= schedule[0][0]) return [
        schedule[0][1],
        schedule[0][1],
        0
    ];
    for(let i = 1; i < schedule.length; i++)if (p <= schedule[i][0]) {
        const [p0, a] = schedule[i - 1], [p1, b] = schedule[i];
        return [
            a,
            b,
            p1 > p0 ? (p - p0) / (p1 - p0) : 1
        ];
    }
    const z = schedule[schedule.length - 1][1];
    return [
        z,
        z,
        0
    ];
}
