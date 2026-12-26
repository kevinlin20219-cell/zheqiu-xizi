// 启动时读取全部数据：比例常数、配色、节奏（src/config/）与布局（data/layout.json）。
// 约束层：代码里的数字只能从这里来；缺文件、缺键、版本不对就抛 BootError，页面停在错误提示，不带病运行。

const ROOT = new URL('../../', import.meta.url);          // 项目根目录（本文件在 src/core/）

export class BootError extends Error {}

const REQUIRED = {
  constants: ['heroHeight', 'walkSpeedPerHero', 'bikeSpeedFactor', 'brisk', 'routeLengthUnits', 'walkStep', 'walkRadius',
    'bikeRadius', 'bikeStep', 'pathWidthMin', 'causewayWidthMin', 'worldMargin', 'groundTile', 'groundPxPerUnit',
    'camera', 'camera_turn_max_deg_per_100u', 'revealRadius', 'lampPoolMax', 'frozen'],
  palette: ['page', 'groundLight', 'groundDark', 'water', 'waterDeep', 'ink'],
  rhythm: ['lightBands', 'beats'],
  lighting: ['keyAzimuthLeftDeg', 'moods', 'lowSunPenumbra'],
  life: ['walkers', 'boats', 'flock', 'leaves', 'night', 'wind', 'corridor', 'float', 'sway', 'pop', 'ride', 'reveal'],
  sound: ['surfaces', 'offRoad', 'master', 'ambient', 'bell', 'mute', 'music'],
  tags: ['style', 'text', 'map'],
  eggs: ['moon', 'santan', 'magpie'],
  book: ['colors', 'page', 'paper', 'cover', 'title', 'colophon', 'lakeMap', 'popups', 'colophonPopups', 'moonPath', 'open', 'rise', 'finale', 'ring', 'ending', 'willow'],
  layout: ['version', 'mapScale', 'bounds', 'route', 'water', 'landStrips', 'bridges', 'landmarks', 'santan',
    'rentals', 'docks', 'beats', 'camera'],
};

async function getJSON(rel) {
  let r;
  try { r = await fetch(new URL(rel, ROOT)); } catch (e) { throw new BootError(`读取 ${rel} 失败：${e.message}`); }
  if (!r.ok) throw new BootError(`读取 ${rel} 失败：HTTP ${r.status}${rel.includes('layout') ? '（先运行 python3 tools/build_layout.py）' : ''}`);
  return r.json();
}

function requireKeys(name, obj) {
  const miss = REQUIRED[name].filter((k) => !(k in obj));
  if (miss.length) throw new BootError(`${name} 缺少字段：${miss.join('、')}`);
}

function deepFreeze(o) {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); for (const v of Object.values(o)) deepFreeze(v); }
  return o;
}

// 4f：开场书先起来（只读三份小表：书、配色、纸签字体），大表（布局）和建世界在它后面
export async function loadBook() {
  const [book, palette, tags] = await Promise.all([getJSON('src/config/book.json'), getJSON('src/config/palette.json'), getJSON('src/config/tags.json')]);
  requireKeys('book', book); requireKeys('palette', palette); requireKeys('tags', tags);
  const bad = Object.entries(book.colors).filter(([, v]) => !(String(v).startsWith('#') || v in palette)).map(([k]) => k);
  if (bad.length) throw new BootError(`book.json colors 里有不是 # 色值、也不是配色表键名的：${bad.join('、')}`);
  const at = await getJSON('src/assets/book/pieces.json'), miss = Object.keys(book.bake.pieces).filter((k) => !at.at[k]);
  if (miss.length) throw new BootError(`src/assets/book/pieces.json 缺 ${miss.join('、')}：重跑 python3 tools/bake_book.py`);
  const img = async (m) => { const i = new Image(); i.src = new URL(`../assets/book/pieces-${m}.webp`, import.meta.url).href; try { await i.decode(); } catch { throw new BootError(`书页纸件图读不出来：pieces-${m}.webp`); } return i; };
  const [day, night] = await Promise.all([img('day'), img('night')]);   // 出口第 9 轮：书里立件 = 湖景真纸件渲染成的图
  return { ...deepFreeze({ BK: book, PAL: palette, FONT: tags.style.font }), PS: { at: at.at, day, night } };
}

export async function loadAll() {
  const [constants, palette, rhythm, layout, lighting, life, sound, tags, eggs, book, compose, shops, trees] = await Promise.all([
    getJSON('src/config/constants.json'), getJSON('src/config/palette.json'),
    getJSON('src/config/rhythm.json'), getJSON('data/layout.json'), getJSON('src/config/lighting.json'),
    getJSON('src/config/life.json'), getJSON('src/config/sound.json'),   // 4d：场景生命、声音
    getJSON('src/config/tags.json'), getJSON('src/config/eggs.json'),   // 4e：景点纸签、导览图；文化彩蛋
    getJSON('src/config/book.json'),   // 4f：开场 / 收尾的立体书
    getJSON('data/compose.json'),   // 出口第 9 轮：按机位画面构图的立件（tools/compose.py 生成）
    getJSON('src/config/shops.json'),   // 沿路的真实店家（用户 2026-12-24）
    getJSON('src/config/trees.json'),   // 沿湖各段种什么树、怎么种（用户 2026-12-25）
  ]);
  for (const [n, o] of Object.entries({ constants, palette, rhythm, layout, lighting, life, sound, tags, eggs, book })) requireKeys(n, o);
  if (!Array.isArray(compose.items) || compose.items.some((q) => !Number.isFinite(q.x) || !Number.isFinite(q.z) || !(q.k || q.clear > 0))) throw new BootError('compose.json 格式不对：每项要有 x、z，以及件名 k 或清场半径 clear（先运行 python3 tools/compose.py build）');
  { const it = shops.items, bad = !Array.isArray(it) ? ['items'] : it.filter((q) => !q.id || !q.name || !q.house || ![1, -1].includes(q.side) || ['s', 'd', 'turn', 'pad', 'fore'].some((k) => !Number.isFinite(q[k])) || q.s < 0 || q.s > layout.route.length || q.d <= constants.pathWidthMin / 2).map((q) => q.id || '?');
    if (bad.length || new Set(it.map((q) => q.id)).size !== it.length) throw new BootError(`shops.json 格式不对：${bad.join('、') || '店名 id 重复'}（每家要有 id、name、house、s、side（1 / -1）、d、turn、pad、fore，并且离开步道）`); }
  { const Z = trees.zones, W = trees.row, bad = [], pair = (v) => Array.isArray(v) && v.length === 2 && v[0] <= v[1];   // 各段首尾相接铺满一圈，行道树的数都在能种的范围里
    if (!Array.isArray(Z) || !Z.length || Z[0].from !== 0 || Math.abs(Z[Z.length - 1].to - layout.route.length) > 2 || Z.some((q, i) => !(q.to > q.from) || (i && q.from !== Z[i - 1].to))) bad.push('zones 没有首尾相接铺满一圈');
    for (const q of Z || []) { if (!q.name || !q.basis || !Array.isArray(q.mix) || q.mix.length < 4 || !Array.isArray(q.rows)) bad.push(q.name || '?'); for (const r of q.rows || []) if (r.side !== -1 || !(r.off > constants.pathWidthMin / 2 + 2.2) || !(r.step >= 5) || !Number.isFinite(r.phase) || !r.kinds?.length) bad.push(`${q.name} 的行道树（只许种在陆侧、让开步道、株距 ≥ 5）`); }
    if (!W || !pair(W.size) || !Array.isArray(W.slide) || ['along', 'across', 'rad', 'shore', 'clear'].some((k) => !(W[k] >= 0))) bad.push('row');
    if (!(trees.share?.fill > 0) || !(trees.share.min <= trees.share.max)) bad.push('share');
    if (bad.length) throw new BootError(`trees.json 格式不对：${bad.join('、')}`); }
  for (const e of ['moon', 'santan', 'magpie']) if (!layout.beats.some((b) => b.id === eggs[e].at)) throw new BootError(`eggs.json ${e}.at 不是节奏点：${eggs[e].at}`);
  { const miss = layout.landmarks.filter((m) => !tags.text[m.id]).map((m) => m.name), long = Object.entries(tags.text).filter(([, t]) => t.split('｜').length > 2 || [...t.replace('｜', '')].length > tags.style.perLine * 2).map(([k]) => k);   // 4e：每处地标都有纸签介绍、介绍 ≤ 两行
    if (miss.length) throw new BootError(`tags.json 缺少纸签介绍：${miss.join('、')}`); if (long.length) throw new BootError(`tags.json 介绍超过两行：${long.join('、')}`); }
  if (!constants.frozen) throw new BootError('constants.json 未冻结：关卡 0 之后只能使用冻结的比例常数');
  if (layout.version !== 1) throw new BootError(`layout.json 版本 ${layout.version} 与代码（1）不符`);
  return deepFreeze({ C: constants, PAL: palette, RH: rhythm, L: layout, LT: lighting, LF: life, SND: sound, TG: tags, EG: eggs, BO: book, CP: compose, SH: shops, TR: trees });
}
