import { wetKey } from './wet.js';
const ROOT = new URL('../../', import.meta.url);
export class BootError extends Error {
}
const REQUIRED = {
    constants: [
        'heroHeight',
        'walkSpeedPerHero',
        'bikeSpeedFactor',
        'brisk',
        'routeLengthUnits',
        'walkStep',
        'walkRadius',
        'bikeRadius',
        'bikeStep',
        'pathWidthMin',
        'causewayWidthMin',
        'worldMargin',
        'groundTile',
        'groundPxPerUnit',
        'camera',
        'camera_turn_max_deg_per_100u',
        'revealRadius',
        'lampPoolMax',
        'frozen'
    ],
    palette: [
        'page',
        'groundLight',
        'groundDark',
        'water',
        'waterDeep',
        'ink'
    ],
    rhythm: [
        'lightBands',
        'beats'
    ],
    lighting: [
        'keyAzimuthLeftDeg',
        'moods',
        'lowSunPenumbra'
    ],
    life: [
        'walkers',
        'boats',
        'flock',
        'leaves',
        'night',
        'wind',
        'corridor',
        'float',
        'sway',
        'pop',
        'ride',
        'reveal'
    ],
    sound: [
        'surfaces',
        'offRoad',
        'master',
        'ambient',
        'bell',
        'mute',
        'music'
    ],
    tags: [
        'style',
        'text',
        'map'
    ],
    eggs: [
        'moon',
        'santan',
        'magpie'
    ],
    book: [
        'colors',
        'page',
        'paper',
        'cover',
        'title',
        'colophon',
        'lakeMap',
        'popups',
        'colophonPopups',
        'moonPath',
        'open',
        'rise',
        'finale',
        'ring',
        'ending',
        'willow'
    ],
    isle: [
        'name',
        'path',
        'decks',
        'dock',
        'towers',
        'camera',
        'items',
        'tags',
        'lily',
        'line'
    ],
    ferry: [
        'line',
        'sail',
        'board',
        'view',
        'bob',
        'wake',
        'lamp'
    ],
    layout: [
        'version',
        'mapScale',
        'bounds',
        'route',
        'water',
        'landStrips',
        'bridges',
        'landmarks',
        'santan',
        'rentals',
        'docks',
        'beats',
        'camera'
    ]
};
async function getJSON(rel) {
    let r;
    try {
        r = await fetch(new URL(rel, ROOT));
    } catch (e) {
        throw new BootError(`读取 ${rel} 失败：${e.message}`);
    }
    if (!r.ok) throw new BootError(`读取 ${rel} 失败：HTTP ${r.status}${rel.includes('layout') ? '（先运行 python3 tools/build_layout.py）' : ''}`);
    return r.json();
}
function requireKeys(name, obj) {
    const miss = REQUIRED[name].filter((k)=>!(k in obj));
    if (miss.length) throw new BootError(`${name} 缺少字段：${miss.join('、')}`);
}
function deepFreeze(o) {
    if (o && typeof o === 'object' && !Object.isFrozen(o)) {
        Object.freeze(o);
        for (const v of Object.values(o))deepFreeze(v);
    }
    return o;
}
export async function loadBook() {
    const [book, palette, tags] = await Promise.all([
        getJSON('src/config/book.json'),
        getJSON('src/config/palette.json'),
        getJSON('src/config/tags.json')
    ]);
    requireKeys('book', book);
    requireKeys('palette', palette);
    requireKeys('tags', tags);
    const bad = Object.entries(book.colors).filter(([, v])=>!(String(v).startsWith('#') || v in palette)).map(([k])=>k);
    if (bad.length) throw new BootError(`book.json colors 里有不是 # 色值、也不是配色表键名的：${bad.join('、')}`);
    const at = await getJSON('src/assets/book/pieces.json'), miss = Object.keys(book.bake.pieces).filter((k)=>!at.at[k]);
    if (miss.length) throw new BootError(`src/assets/book/pieces.json 缺 ${miss.join('、')}：重跑 python3 tools/bake_book.py`);
    const img = async (m)=>{
        const i = new Image();
        i.src = new URL(`../assets/book/pieces-${m}.webp`, import.meta.url).href;
        try {
            await i.decode();
        } catch  {
            throw new BootError(`书页纸件图读不出来：pieces-${m}.webp`);
        }
        return i;
    };
    const [day, night] = await Promise.all([
        img('day'),
        img('night')
    ]);
    return {
        ...deepFreeze({
            BK: book,
            PAL: palette,
            FONT: tags.style.font
        }),
        PS: {
            at: at.at,
            day,
            night
        }
    };
}
const BAKING = typeof location !== 'undefined' && new URLSearchParams(location.search).has('bakewet');
export async function loadAll() {
    const [constants, palette, rhythm, layout, lighting, life, sound, tags, eggs, book, compose, shops, trees, ferry, ferryLine, isleFerry, isle, isleData, wet] = await Promise.all([
        getJSON('src/config/constants.json'),
        getJSON('src/config/palette.json'),
        getJSON('src/config/rhythm.json'),
        getJSON('data/layout.json'),
        getJSON('src/config/lighting.json'),
        getJSON('src/config/life.json'),
        getJSON('src/config/sound.json'),
        getJSON('src/config/tags.json'),
        getJSON('src/config/eggs.json'),
        getJSON('src/config/book.json'),
        getJSON('data/compose.json'),
        getJSON('src/config/shops.json'),
        getJSON('src/config/trees.json'),
        getJSON('src/config/ferry.json'),
        getJSON('data/ferry.json'),
        getJSON('data/isle_ferry.json'),
        getJSON('src/config/isle.json'),
        getJSON('data/isle.json'),
        BAKING ? null : getJSON('data/wet.json')
    ]);
    for (const [n, o] of Object.entries({
        constants,
        palette,
        rhythm,
        layout,
        lighting,
        life,
        sound,
        tags,
        eggs,
        book,
        ferry,
        isle
    }))requireKeys(n, o);
    if (!Array.isArray(compose.items) || compose.items.some((q)=>!Number.isFinite(q.x) || !Number.isFinite(q.z) || !(q.k || q.clear > 0))) throw new BootError('compose.json 格式不对：每项要有 x、z，以及件名 k 或清场半径 clear（先运行 python3 tools/compose.py build）');
    {
        const it = shops.items, bad = !Array.isArray(it) ? [
            'items'
        ] : it.filter((q)=>!q.id || !q.name || !q.house || ![
                1,
                -1
            ].includes(q.side) || [
                's',
                'd',
                'turn',
                'pad',
                'fore'
            ].some((k)=>!Number.isFinite(q[k])) || q.s < 0 || q.s > layout.route.length || q.d <= constants.pathWidthMin / 2).map((q)=>q.id || '?');
        if (bad.length || new Set(it.map((q)=>q.id)).size !== it.length) throw new BootError(`shops.json 格式不对：${bad.join('、') || '店名 id 重复'}（每家要有 id、name、house、s、side（1 / -1）、d、turn、pad、fore，并且离开步道）`);
    }
    {
        const Z = trees.zones, W = trees.row, bad = [], pair = (v)=>Array.isArray(v) && v.length === 2 && v[0] <= v[1];
        if (!Array.isArray(Z) || !Z.length || Z[0].from !== 0 || Math.abs(Z[Z.length - 1].to - layout.route.length) > 2 || Z.some((q, i)=>!(q.to > q.from) || i && q.from !== Z[i - 1].to)) bad.push('zones 没有首尾相接铺满一圈');
        for (const q of Z || []){
            if (!q.name || !q.basis || !Array.isArray(q.mix) || q.mix.length < 4 || !Array.isArray(q.rows)) bad.push(q.name || '?');
            for (const r of q.rows || [])if (r.side !== -1 || !(r.off > constants.pathWidthMin / 2 + 2.2) || !(r.step >= 5) || !Number.isFinite(r.phase) || !r.kinds?.length) bad.push(`${q.name} 的行道树（只许种在陆侧、让开步道、株距 ≥ 5）`);
        }
        if (!W || !pair(W.size) || !Array.isArray(W.slide) || [
            'along',
            'across',
            'rad',
            'shore',
            'clear'
        ].some((k)=>!(W[k] >= 0))) bad.push('row');
        if (!(trees.share?.fill > 0) || !(trees.share.min <= trees.share.max)) bad.push('share');
        if (bad.length) throw new BootError(`trees.json 格式不对：${bad.join('、')}`);
    }
    for (const e of [
        'moon',
        'santan',
        'magpie'
    ])if (!layout.beats.some((b)=>b.id === eggs[e].at)) throw new BootError(`eggs.json ${e}.at 不是节奏点：${eggs[e].at}`);
    {
        const miss = layout.landmarks.filter((m)=>!tags.text[m.id]).map((m)=>m.name), long = Object.entries(tags.text).filter(([, t])=>t.split('｜').length > 2 || [
                ...t.replace('｜', '')
            ].length > tags.style.perLine * 2).map(([k])=>k);
        if (miss.length) throw new BootError(`tags.json 缺少纸签介绍：${miss.join('、')}`);
        if (long.length) throw new BootError(`tags.json 介绍超过两行：${long.join('、')}`);
    }
    {
        const stops = (layout.docks || []).filter((d)=>d.ferry).sort((a, b)=>a.ferry - b.ferry), F = ferryLine, bad = [], shore = (F.stops || []).filter((q)=>!q.isle);
        if (F.version !== 1 || !(F.length > 0) || F.routeLength !== layout.route.length) bad.push('版本或环湖长度不对');
        if (!Array.isArray(F.line) || F.line.length < 100 || F.line.some((q)=>q.length !== 3 || !q.every(Number.isFinite))) bad.push('line 每点要有 x、z、环湖弧长');
        if (!Array.isArray(F.stops) || shore.length !== stops.length || shore.some((q, i)=>q.id !== stops[i].id || Math.abs(q.s - stops[i].s) > 0.1) || F.stops.some((q, i)=>!(q.at >= 0 && q.at < F.length) || i && q.at <= F.stops[i - 1].at)) bad.push('站点和 layout.docks 对不上');
        if (!Array.isArray(F.stops) || F.stops.length !== shore.length + 1 || F.stops.find((q)=>q.isle)?.id !== isle.dock.id) bad.push('环湖线要停一站三潭印月');
        if (bad.length) throw new BootError(`data/ferry.json 不对：${bad.join('、')}（重跑 python3 tools/build_ferry.py）`);
    }
    {
        const V = ferry.sail, bad = [
            'speed',
            'fast',
            'accel',
            'brake',
            'wait',
            'near',
            'reach',
            'rise',
            'bow',
            'ahead',
            'astern',
            'every',
            'see',
            'push',
            'room',
            'berth'
        ].filter((k)=>!(V[k] > 0));
        if (!(V.aside >= 0)) bad.push('aside');
        if (bad.length) throw new BootError(`ferry.json 的 sail 缺少或不是正数：${bad.join('、')}`);
    }
    {
        const F = isleFerry, stops = ferryLine.stops.filter((q)=>!q.isle), bad = [];
        if (F.version !== 1 || F.routeLength !== layout.route.length || !F.isle || F.isle.id !== isle.dock.id) bad.push('版本、环湖长度或岛上的码头');
        if (!Array.isArray(F.trips) || F.trips.length !== stops.length || F.trips.some((q, i)=>q.dock !== stops[i].id || Math.abs(q.s - stops[i].s) > 0.1 || !(q.isleAt > 0 && q.isleAt < q.length) || q.line.length < 100 || q.line.some((p)=>p.length !== 2 || !p.every(Number.isFinite)))) bad.push('航线和环湖线的码头对不上');
        if (bad.length) throw new BootError(`data/isle_ferry.json 不对：${bad.join('、')}（重跑 python3 tools/build_ferry.py）`);
    }
    {
        const I = isleData, bad = [], pts = (v, n)=>Array.isArray(v) && v.length >= n && v.every((q)=>q.length === 2 && q.every(Number.isFinite)), pond = (layout.water.channels || []).filter((c)=>c.pond);
        if (I.version !== 1 || !pts(I.outline, 50) || !pts(I.towers, 3)) bad.push('版本、岛岸或石塔');
        if (!Array.isArray(I.paths) || I.paths.some((p)=>!(p.w > 0) || !pts(p.pts, 2))) bad.push('小路');
        if (!Array.isArray(I.decks) || I.decks.some((d)=>!(d.w > 0) || !pts(d.pts, 2))) bad.push('桥');
        if (!Array.isArray(I.flora) || I.flora.some((q)=>!q.k || !Number.isFinite(q.x) || !Number.isFinite(q.z))) bad.push('树和花');
        const FQ = isle.farIsles.isles;
        if (!I.far || Object.keys(FQ).some((k)=>{
            const F = I.far[k];
            return !F || !pts(F.outline, 12) || F.paths.some((p)=>!(p.w > 0) || !pts(p.pts, 2)) || F.flora.length < 12 || !layout.water.holes.some((h)=>h.length === F.outline.length && Math.hypot(h[0][0] - F.outline[0][0], h[0][1] - F.outline[0][1]) < 0.1);
        })) bad.push('湖心亭、阮公墩（岛岸、小路或树）');
        if (pond.length !== I.ponds.length || !layout.water.holes.some((h)=>h.length === I.outline.length && Math.hypot(h[0][0] - I.outline[0][0], h[0][1] - I.outline[0][1]) < 0.1)) bad.push('和 layout.json 里的岛对不上');
        const miss = Object.keys(isle.tags).filter((k)=>Array.isArray(isle.tags[k].at) && !tags.text[k]);
        if (miss.length) bad.push(`tags.json 缺纸签介绍 ${miss.join('、')}`);
        if (bad.length) throw new BootError(`三潭印月岛的数据不对：${bad.join('、')}（重跑 python3 tools/build_isle.py，再跑 build_layout.py、build_ferry.py）`);
    }
    if (!BAKING) {
        const W = wet, bad = [];
        if (W.version !== 1 || !(W.w > 0) || !(W.h > 0) || !(W.ppu > 0) || !Number.isFinite(W.x0) || !Number.isFinite(W.z0) || typeof W.runs !== 'string') bad.push('格式');
        if (W.key !== wetKey(layout)) bad.push('和 layout.json 不是同一次的（布局改过）');
        if (bad.length) throw new BootError(`data/wet.json 不对：${bad.join('、')}（重跑 python3 tools/bake_wet.py）`);
    }
    if (!constants.frozen) throw new BootError('constants.json 未冻结：关卡 0 之后只能使用冻结的比例常数');
    if (layout.version !== 1) throw new BootError(`layout.json 版本 ${layout.version} 与代码（1）不符`);
    return deepFreeze({
        C: constants,
        PAL: palette,
        RH: rhythm,
        L: layout,
        LT: lighting,
        LF: life,
        SND: sound,
        TG: tags,
        EG: eggs,
        BO: book,
        CP: compose,
        SH: shops,
        TR: trees,
        FE: ferry,
        FD: ferryLine,
        FI: isleFerry,
        IC: isle,
        IS: isleData,
        WT: wet
    });
}
