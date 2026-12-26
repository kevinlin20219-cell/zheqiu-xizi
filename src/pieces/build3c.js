import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { trace } from './traceCache.js';
const { rgba } = P2;
const LAYER = {
    lip: 1,
    shade: 1.1,
    shadow: 1.2,
    depth: 0.8
};
const TONE = {
    lit: 1.12,
    dark: 0.72,
    deep: 0.5,
    side: 0.84
};
const STONE_COOL = 0.28;
const STONE_MIX = {
    tile: 0.42,
    water: 0.14
};
const WALL_LIFT = 1.06;
const WALL_COOL = 0.16;
const BAND = {
    top: 0.2,
    topA: 0.16,
    bot: 0.24,
    botA: 0.2,
    right: 0.14,
    rightA: 0.12,
    minArea: 0.35,
    dark: 0.32,
    darkK: 3,
    lit: '#fff6e4',
    shade: '#161a24'
};
const TEXT_FONT = '"Kaiti SC","STKaiti","Kaiti TC","Songti SC","STSong",serif';
const TEXTS = {
    steleHead: [
        [
            '平湖',
            '秋月'
        ],
        [
            '西湖',
            '勝蹟'
        ],
        [
            '三潭',
            '印月'
        ],
        [
            '柳浪',
            '聞鶯'
        ],
        [
            '西湖',
            '十景'
        ]
    ],
    stele: [
        [
            '水光瀲灩晴方好',
            '山色空濛雨亦奇',
            '欲把西湖比西子',
            '淡妝濃抹總相宜'
        ],
        [
            '荷盡已無擎雨蓋',
            '菊殘猶有傲霜枝',
            '一年好景君須記',
            '最是橙黃橘綠時'
        ],
        [
            '山寺月中尋桂子',
            '郡亭枕上看潮頭'
        ],
        [
            '最愛湖東行不足',
            '綠楊陰裏白沙堤'
        ],
        [
            '斷橋殘雪'
        ]
    ],
    paifang: [
        '湖山勝概',
        '西湖勝境',
        '風月無邊',
        '湖光山色',
        '蘇堤',
        '碧血丹心'
    ],
    teahouse: [
        '茶室',
        '清茶',
        '品茗',
        '茶寮'
    ],
    pavilion: '望湖亭',
    pavilionHe: '放鶴亭',
    lantern: '長明'
};
const GLYPH = {
    stroke: 0.13,
    alpha: 0.82
};
const LAMP_GLOW = {
    k: 0.7,
    color: '#ffc870'
};
const NOTCH_Y = 0.15;
const TILE_LINE = {
    lw: 0.075,
    alpha: 0.5
};
const INNER = {
    alpha: 0.15,
    blurPx: 8
};
const TILE_ROW = 0.2;
const LATTICE = {
    pitch: 0.3,
    bar: 0.075,
    frame: 0.12,
    minArea: 0.006
};
export const HEIGHT3C = {
    pavilion: [
        6.6,
        6.2,
        7.3,
        6.9,
        6.9
    ],
    crane: [
        2.7
    ],
    plum: [
        5.2
    ],
    stoneLantern: [
        5.55,
        5.25,
        6.0,
        5.1
    ],
    stele: [
        4.6,
        4.9,
        5.1,
        4.2,
        4.4
    ],
    paifang: [
        8.0,
        8.4,
        7.8,
        8.6,
        9.5,
        9.6
    ],
    teahouse: [
        6.8,
        7.1,
        6.4,
        7.3
    ],
    gardenWall: [
        4.6,
        6.6,
        4.9,
        5.9
    ],
    boat: [
        3.5,
        3.4,
        3.9,
        3.0
    ]
};
const hex2 = (c)=>[
        1,
        3,
        5
    ].map((i)=>parseInt(c.slice(i, i + 2), 16));
const toHex = (a)=>'#' + a.map((v)=>Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const tone = (c, k)=>toHex(hex2(c).map((v)=>v * k));
export const mix = (a, b, t)=>{
    const A = hex2(a), B = hex2(b);
    return toHex(A.map((v, i)=>v + (B[i] - v) * t));
};
const R = (x0, y0, x1, y1)=>[
        [
            x0,
            y0
        ],
        [
            x1,
            y0
        ],
        [
            x1,
            y1
        ],
        [
            x0,
            y1
        ]
    ];
const T = (x0, x1, y0, x2, x3, y1)=>[
        [
            x0,
            y0
        ],
        [
            x1,
            y0
        ],
        [
            x3,
            y1
        ],
        [
            x2,
            y1
        ]
    ];
export const ngon = (cx, cy, r, n, rot = 0)=>Array.from({
        length: n
    }, (_, i)=>{
        const a = rot + i / n * Math.PI * 2;
        return [
            cx + r * Math.cos(a),
            cy + r * Math.sin(a)
        ];
    });
const arc = (cx, cy, rx, ry, a0, a1, n = 16)=>Array.from({
        length: n + 1
    }, (_, i)=>{
        const a = a0 + (a1 - a0) * i / n;
        return [
            cx + rx * Math.cos(a),
            cy + ry * Math.sin(a)
        ];
    });
const quad = (p0, c, p1, n = 10)=>Array.from({
        length: n + 1
    }, (_, i)=>{
        const t = i / n, u = 1 - t;
        return [
            u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0],
            u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]
        ];
    });
const flipX = (poly)=>poly.map(([x, y])=>[
            -x,
            y
        ]).reverse();
const shift = (poly, dx, dy = 0)=>poly.map(([x, y])=>[
            x + dx,
            y + dy
        ]);
const polys = (p)=>typeof p[0][0] === 'number' ? [
        p
    ] : p;
const tracePoly = (g, poly)=>{
    poly.forEach(([x, y], i)=>i ? g.lineTo(x, y) : g.moveTo(x, y));
    g.closePath();
};
export const stoneOf = (PAL, d = 0)=>mix(mix(PAL.stone, PAL.tile, STONE_MIX.tile + d), PAL.waterDeep, STONE_MIX.water);
const wallOf = (PAL)=>tone(mix(PAL.whiteWall, PAL.water, WALL_COOL), WALL_LIFT);
const lum = (c)=>{
    const n = parseInt(c.slice(1), 16);
    return (0.2126 * (n >> 16) + 0.7152 * (n >> 8 & 255) + 0.0722 * (n & 255)) / 255;
};
function roofPoly(cx, yE, hw, yA, { flick = 0.35, lift = 0.5, top = 0.16, sag = 0.18, under = 0.22 } = {}) {
    const tip = [
        cx - hw - flick,
        yE + lift
    ];
    const apex = [
        cx - top,
        yA
    ];
    const ctrl = [
        cx - hw * 0.45,
        yE + lift + (yA - yE - lift) * sag
    ];
    const left = quad(tip, ctrl, apex, 12);
    const right = flipX(left.map(([x, y])=>[
            x - cx,
            y
        ])).map(([x, y])=>[
            x + cx,
            y
        ]);
    const bottom = [
        [
            cx + hw + flick * 0.55,
            yE + lift * 0.45
        ],
        [
            cx + hw - under,
            yE
        ],
        [
            cx - hw + under,
            yE
        ],
        [
            cx - hw - flick * 0.55,
            yE + lift * 0.45
        ]
    ];
    return [
        ...left,
        ...right,
        ...bottom
    ];
}
function canopyPoly(hw, y0, y1, curl = 0.3) {
    return [
        [
            -hw,
            y0
        ],
        [
            hw,
            y0
        ],
        [
            hw + 0.12,
            y1 + curl * 0.4
        ],
        [
            hw + 0.22,
            y1 + curl
        ],
        [
            hw - 0.1,
            y1
        ],
        [
            -hw + 0.1,
            y1
        ],
        [
            -hw - 0.22,
            y1 + curl
        ],
        [
            -hw - 0.12,
            y1 + curl * 0.4
        ]
    ];
}
function sumeru(hw, y0, h) {
    const k = h / 1.25;
    const Y = (v)=>y0 + v * k;
    return [
        {
            p: R(-hw, Y(0), hw, Y(0.28)),
            k: TONE.side
        },
        {
            p: T(-hw * 0.94, hw * 0.94, Y(0.28), -hw * 0.76, hw * 0.76, Y(0.44)),
            k: TONE.dark
        },
        {
            p: R(-hw * 0.66, Y(0.44), hw * 0.66, Y(0.84)),
            k: 1
        },
        {
            p: T(-hw * 0.76, hw * 0.76, Y(0.84), -hw * 0.94, hw * 0.94, Y(1.0)),
            k: TONE.lit
        },
        {
            p: R(-hw * 0.98, Y(1.0), hw * 0.98, Y(1.25)),
            k: 1.04
        }
    ];
}
export function glyphs(g, rnd, { x0, x1, y0, y1, cell, color, alpha = GLYPH.alpha, horizontal = false, text = '' }) {
    const chars = [
        ...Array.isArray(text) ? text.join('') : text
    ];
    if (!chars.length) return;
    g.save();
    g.fillStyle = color;
    g.globalAlpha = alpha;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const put = (ch, cx, cy, sz)=>{
        g.save();
        g.translate(cx, cy);
        g.scale(1, -1);
        g.font = `bold ${sz}px ${TEXT_FONT}`;
        g.fillText(ch, 0, sz * 0.04);
        g.restore();
    };
    if (horizontal) {
        const c = Math.min(cell, (x1 - x0) / chars.length);
        const pad = (x1 - x0 - c * chars.length) / 2;
        chars.forEach((ch, i)=>put(ch, x0 + pad + c * (i + 0.5), (y0 + y1) / 2, c * 0.9));
    } else {
        const lines = Array.isArray(text) ? text : [
            text
        ];
        const n = Math.max(...lines.map((l)=>[
                ...l
            ].length));
        const c = Math.min(cell, (y1 - y0) / n, (x1 - x0) / lines.length);
        const cols = lines.length;
        const pad = (x1 - x0 - cols * c) / 2;
        lines.slice(0, cols).forEach((l, ci)=>[
                ...l
            ].forEach((ch, r)=>put(ch, x1 - pad - c * (ci + 0.5), y1 - c * (r + 0.5), c * 0.86)));
    }
    g.restore();
}
function tileRows(g, clipPoly, { x0, x1, yE, apex = null, yTop, color, alpha = TILE_LINE.alpha, lw = TILE_LINE.lw, tiles = true, tileColor = null }) {
    g.save();
    g.beginPath();
    tracePoly(g, clipPoly);
    g.clip();
    g.strokeStyle = color;
    g.globalAlpha = alpha;
    g.lineWidth = lw;
    for(let x = x0; x <= x1 + 1e-6; x += TILE_ROW){
        g.beginPath();
        g.moveTo(x, yE - 0.3);
        if (apex) g.lineTo(apex[0] + (x - apex[0]) * 0.12, apex[1]);
        else g.lineTo(x, yTop);
        g.stroke();
    }
    g.restore();
    if (tiles) {
        g.save();
        g.fillStyle = tileColor || color;
        g.globalAlpha = 0.8;
        for(let x = x0; x <= x1 + 1e-6; x += TILE_ROW){
            g.beginPath();
            g.arc(x, yE + 0.02, TILE_ROW * 0.32, 0, Math.PI * 2);
            g.fill();
        }
        g.restore();
    }
}
function latticeRect(g, x0, y0, x1, y1, { bg, bar, pitch = 0.22, lw = 0.05, diag = false }) {
    g.save();
    g.fillStyle = bg;
    g.fillRect(x0, y0, x1 - x0, y1 - y0);
    g.beginPath();
    g.rect(x0, y0, x1 - x0, y1 - y0);
    g.clip();
    g.strokeStyle = bar;
    g.lineWidth = lw;
    g.beginPath();
    if (diag) {
        const span = x1 - x0 + (y1 - y0);
        for(let s = -span; s <= span; s += pitch){
            g.moveTo(x0 + s, y0);
            g.lineTo(x0 + s + (y1 - y0), y1);
            g.moveTo(x0 + s, y1);
            g.lineTo(x0 + s + (y1 - y0), y0);
        }
    } else {
        for(let x = x0 + pitch / 2; x < x1; x += pitch){
            g.moveTo(x, y0);
            g.lineTo(x, y1);
        }
        for(let y = y0 + pitch / 2; y < y1; y += pitch){
            g.moveTo(x0, y);
            g.lineTo(x1, y);
        }
    }
    g.stroke();
    g.lineWidth = lw * 1.6;
    g.strokeRect(x0, y0, x1 - x0, y1 - y0);
    g.restore();
}
function clipConvex(subject, clip) {
    let out = subject;
    const sgnArea = (p)=>{
        let a = 0;
        for(let i = 0; i < p.length; i++){
            const [x0, y0] = p[i];
            const [x1, y1] = p[(i + 1) % p.length];
            a += x0 * y1 - x1 * y0;
        }
        return a;
    };
    const ccw = sgnArea(clip) > 0 ? 1 : -1;
    for(let i = 0; i < clip.length && out.length; i++){
        const [ax, ay] = clip[i];
        const [bx, by] = clip[(i + 1) % clip.length];
        const inside = ([x, y])=>ccw * ((bx - ax) * (y - ay) - (by - ay) * (x - ax)) >= 0;
        const cross = ([px, py], [qx, qy])=>{
            const dx = qx - px, dy = qy - py, ex = bx - ax, ey = by - ay;
            const t = ((ax - px) * ey - (ay - py) * ex) / (dx * ey - dy * ex);
            return [
                px + dx * t,
                py + dy * t
            ];
        };
        const inp = out;
        out = [];
        for(let j = 0; j < inp.length; j++){
            const P = inp[j];
            const Q = inp[(j + 1) % inp.length];
            if (inside(Q)) {
                if (!inside(P)) out.push(cross(P, Q));
                out.push(Q);
            } else if (inside(P)) out.push(cross(P, Q));
        }
    }
    return out;
}
const areaOf = (p)=>{
    let a = 0;
    for(let i = 0; i < p.length; i++){
        const [x0, y0] = p[i];
        const [x1, y1] = p[(i + 1) % p.length];
        a += x0 * y1 - x1 * y0;
    }
    return Math.abs(a / 2);
};
export function latticeHoles(win, cx, cy, { diag = false, pitch = LATTICE.pitch, bar = LATTICE.bar, frame = LATTICE.frame } = {}) {
    const inner = win.map(([x, y])=>{
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1;
        return [
            x - dx / d * frame,
            y - dy / d * frame
        ];
    });
    const holes = [];
    const r = Math.max(...win.map(([x, y])=>Math.hypot(x - cx, y - cy))) + pitch;
    const c = diag ? Math.SQRT1_2 : 1;
    const s = diag ? Math.SQRT1_2 : 0;
    for(let i = -Math.ceil(r / pitch); i <= Math.ceil(r / pitch); i++){
        for(let j = -Math.ceil(r / pitch); j <= Math.ceil(r / pitch); j++){
            const h = (pitch - bar) / 2;
            const u0 = i * pitch, v0 = j * pitch;
            const sq = [
                [
                    u0 - h,
                    v0 - h
                ],
                [
                    u0 + h,
                    v0 - h
                ],
                [
                    u0 + h,
                    v0 + h
                ],
                [
                    u0 - h,
                    v0 + h
                ]
            ].map(([u, v])=>[
                    cx + u * c - v * s,
                    cy + u * s + v * c
                ]);
            const cell = clipConvex(sq, inner);
            if (cell.length >= 3 && areaOf(cell) > LATTICE.minArea) holes.push(cell);
        }
    }
    return holes;
}
function pavilionDef(PAL, v) {
    const tv = v;
    v = v === 4 ? 3 : v;
    const sides = [
        6,
        4,
        6,
        6
    ][v];
    const double = v === 2;
    const plaque = v === 3;
    const wood = mix(PAL.pillar, PAL.cinnabar, 0.35);
    const tile = PAL.tile;
    const stone = stoneOf(PAL, -0.1);
    const cols = sides === 6 ? [
        -2.05,
        -0.72,
        0.72,
        2.05
    ] : [
        -2.05,
        2.05
    ];
    const cw = 0.26;
    const yBase = 0.7;
    const yBeam = 4.1;
    const yHang = 3.7;
    const yRail = 1.5;
    const parts = [];
    const holes = [];
    parts.push({
        p: T(-2.75, 2.75, 0, -2.62, 2.62, yBase),
        c: stone
    });
    parts.push({
        p: cols.map((x)=>R(x - cw / 2, yBase, x + cw / 2, yBeam)),
        c: wood
    });
    const bays = [];
    for(let i = 0; i + 1 < cols.length; i++)bays.push([
        cols[i] + cw / 2,
        cols[i + 1] - cw / 2
    ]);
    const mid = Math.floor(bays.length / 2);
    const rails = [];
    const yRailTop = yRail + 0.06;
    bays.forEach(([a, b], i)=>{
        if (bays.length === 1) {
            rails.push([
                a,
                -0.7
            ], [
                0.7,
                b
            ]);
            holes.push(hangHole(a, b, yRailTop, yHang, {
                entry: [
                    -0.7,
                    0.7
                ],
                yBase,
                plaque
            }));
        } else if (i === mid) holes.push(hangHole(a, b, yRailTop, yHang, {
            entry: [
                a,
                b
            ],
            yBase,
            plaque
        }));
        else {
            rails.push([
                a,
                b
            ]);
            holes.push(hangHole(a, b, yRailTop, yHang));
        }
    });
    parts.push({
        p: rails.map(([a, b])=>[
                [
                    a,
                    yBase
                ],
                [
                    b,
                    yBase
                ],
                [
                    b,
                    yRail - 0.12
                ],
                [
                    b + cw * 0.6,
                    yRail - 0.02
                ],
                [
                    b + cw + 0.14,
                    yRail + 0.1
                ],
                [
                    b + cw + 0.1,
                    yRail + 0.2
                ],
                [
                    a - cw - 0.1,
                    yRail + 0.2
                ],
                [
                    a - cw - 0.14,
                    yRail + 0.1
                ],
                [
                    a - cw * 0.6,
                    yRail - 0.02
                ],
                [
                    a,
                    yRail - 0.12
                ]
            ]),
        c: tone(wood, 0.9)
    });
    parts.push({
        f: (g)=>rails.forEach(([a, b])=>{
                g.save();
                g.strokeStyle = tone(wood, TONE.deep);
                g.lineWidth = 0.05;
                for(let x = a + 0.12; x < b - 0.05; x += 0.17){
                    g.beginPath();
                    g.moveTo(x, yBase + 0.62);
                    g.quadraticCurveTo(x + 0.05, yRail - 0.2, x - 0.03, yRail);
                    g.stroke();
                }
                g.fillStyle = tone(wood, TONE.lit);
                g.fillRect(a, yBase + 0.4, b - a, 0.14);
                g.restore();
            })
    });
    const x0 = cols[0] - cw / 2;
    const flare = quad([
        x0,
        yRail - 0.3
    ], [
        x0 - 0.46,
        yRail - 0.12
    ], [
        x0 - 0.4,
        yRail + 0.26
    ], 8);
    const hook = [
        [
            x0,
            yRail - 0.42
        ],
        ...flare,
        [
            x0 - 0.28,
            yRail + 0.3
        ],
        ...quad([
            x0 - 0.3,
            yRail + 0.18
        ], [
            x0 - 0.3,
            yRail - 0.02
        ], [
            x0,
            yRail - 0.14
        ], 6)
    ];
    parts.push({
        p: [
            hook,
            flipX(hook)
        ],
        c: tone(wood, 0.9)
    });
    rails.forEach(([a, b])=>{
        const n = Math.max(1, Math.round((b - a) / 0.6));
        const st = (b - a) / n;
        for(let i = 0; i < n; i++)holes.push(R(a + i * st + 0.08, yBase + 0.04, a + (i + 1) * st - 0.08, yBase + 0.38));
        for(let x = a + 0.1; x + 0.08 < b - 0.04; x += 0.17)holes.push(R(x, yBase + 0.62, x + 0.08, yRail - 0.16));
    });
    parts.push({
        p: R(-2.3, yHang - 0.02, 2.3, yBeam),
        c: tone(wood, 0.82)
    });
    parts.push({
        f: (g)=>bays.forEach(([a, b])=>latticeRect(g, a, yHang, b, yBeam - 0.02, {
                    bg: tone(wood, TONE.deep),
                    bar: tone(wood, 1.05),
                    pitch: 0.16,
                    lw: 0.035
                }))
    });
    parts.push({
        p: R(-2.35, yBeam, 2.35, yBeam + 0.28),
        c: tone(wood, 0.78)
    });
    if (plaque) {
        parts.push({
            p: R(-0.6, yHang - 0.25, 0.6, yBeam + 0.12),
            c: tone(PAL.ink, 1.1)
        });
        parts.push({
            f: (g, rnd)=>glyphs(g, rnd, {
                    x0: -0.52,
                    x1: 0.52,
                    y0: yHang - 0.2,
                    y1: yBeam + 0.06,
                    cell: 0.34,
                    color: PAL.gamboge,
                    alpha: 0.95,
                    horizontal: true,
                    text: tv === 4 ? TEXTS.pavilionHe : TEXTS.pavilion
                })
        });
    }
    const yE = yBeam + 0.25;
    let top;
    if (double) {
        const lower = roofPoly(0, yE, 2.95, yE + 1.0, {
            flick: 0.4,
            lift: 0.5,
            top: 1.6,
            sag: 0.25
        });
        parts.push({
            p: lower,
            c: tile
        });
        parts.push({
            p: R(-1.55, yE + 0.95, 1.55, yE + 1.45),
            c: tone(wood, 0.85)
        });
        parts.push({
            f: (g)=>latticeRect(g, -1.4, yE + 1.02, 1.4, yE + 1.4, {
                    bg: tone(wood, TONE.deep),
                    bar: tone(wood, 1.05),
                    pitch: 0.18,
                    lw: 0.035
                })
        });
        const upper = roofPoly(0, yE + 1.45, 2.0, yE + 2.95, {
            flick: 0.35,
            lift: 0.42
        });
        parts.push({
            p: upper,
            c: tone(tile, 1.04)
        });
        parts.push({
            f: (g)=>{
                tileRows(g, lower, {
                    x0: -2.8,
                    x1: 2.8,
                    yE,
                    yTop: yE + 1.0,
                    color: tone(tile, TONE.deep),
                    tileColor: tone(tile, 1.4)
                });
                tileRows(g, upper, {
                    x0: -1.9,
                    x1: 1.9,
                    yE: yE + 1.45,
                    apex: [
                        0,
                        yE + 2.95
                    ],
                    color: tone(tile, TONE.deep),
                    tileColor: tone(tile, 1.4)
                });
            }
        });
        top = yE + 2.95;
    } else {
        const hw = sides === 4 ? 3.05 : 2.95;
        const roof = roofPoly(0, yE, hw, yE + 2.1, sides === 4 ? {
            flick: 0.6,
            lift: 0.8,
            sag: 0.25
        } : {
            flick: 0.42,
            lift: 0.55
        });
        parts.push({
            p: roof,
            c: tile
        });
        parts.push({
            f: (g)=>{
                tileRows(g, roof, {
                    x0: -hw + 0.1,
                    x1: hw - 0.1,
                    yE,
                    apex: [
                        0,
                        yE + 2.1
                    ],
                    color: tone(tile, TONE.deep),
                    tileColor: tone(tile, 1.4)
                });
                g.save();
                g.beginPath();
                tracePoly(g, roof);
                g.clip();
                g.fillStyle = rgba('#000000', 0.16);
                g.beginPath();
                g.moveTo(sides === 4 ? 0 : 1.0, yE - 0.3);
                g.lineTo(0.05, yE + 2.4);
                g.lineTo(4, yE + 2.4);
                g.lineTo(4, yE - 0.3);
                g.fill();
                g.strokeStyle = tone(tile, TONE.deep);
                g.lineWidth = 0.09;
                for (const x of sides === 4 ? [
                    -hw - 0.42,
                    hw + 0.42
                ] : [
                    -hw - 0.42,
                    -1.0,
                    1.0,
                    hw + 0.42
                ]){
                    g.beginPath();
                    g.moveTo(x, x * x > 4 ? yE + 0.55 : yE);
                    g.quadraticCurveTo(x * 0.35, yE + 0.9, 0, yE + 2.1);
                    g.stroke();
                }
                g.restore();
            }
        });
        top = yE + 2.1;
    }
    parts.push({
        p: [
            [
                -0.2,
                top - 0.05
            ],
            [
                0.2,
                top - 0.05
            ],
            [
                0.12,
                top + 0.15
            ],
            [
                -0.12,
                top + 0.15
            ]
        ],
        c: tone(tile, 0.9)
    });
    parts.push({
        p: [
            ngon(0, top + 0.32, 0.2, 14),
            ngon(0, top + 0.62, 0.13, 12),
            [
                [
                    -0.03,
                    top + 0.7
                ],
                [
                    0.03,
                    top + 0.7
                ],
                [
                    0,
                    top + 0.92
                ]
            ]
        ],
        c: tone(PAL.ochre, 0.8)
    });
    const bcols = sides === 6 ? [
        -1.38,
        1.38
    ] : [
        -1.7,
        1.7
    ];
    const back = {
        w: 3.6,
        h: yBeam + 0.3,
        parts: [
            {
                p: bcols.map((x)=>R(x - cw / 2, 0, x + cw / 2, yBeam + 0.2)),
                c: tone(wood, 0.8)
            },
            {
                p: R(bcols[0], 0, bcols[1], 0.6),
                c: tone(wood, 0.7)
            },
            {
                p: R(bcols[0], yHang, bcols[1], yBeam + 0.2),
                c: tone(wood, 0.62)
            }
        ],
        holes: [
            R(bcols[0] + cw / 2, 0.02, bcols[1] - cw / 2, yHang)
        ].map((h)=>h.map(([x, y])=>[
                    x,
                    Math.max(y, 0.6)
                ]))
    };
    back.parts.push({
        f: (g)=>{
            latticeRect(g, bcols[0] + cw / 2, yHang, bcols[1] - cw / 2, yBeam + 0.15, {
                bg: tone(wood, 0.35),
                bar: tone(wood, 0.75),
                pitch: 0.16,
                lw: 0.035
            });
            g.save();
            g.strokeStyle = tone(wood, 0.4);
            g.lineWidth = 0.05;
            g.restore();
        }
    });
    return {
        w: 7.0,
        h: top + 1.0,
        parts,
        holes,
        back,
        ppu: 36,
        sx: [
            0.88,
            0.88,
            0.98,
            0.88
        ][v]
    };
}
function hangHole(a, b, yLow, yHang, { entry = null, yBase = 0, plaque = false } = {}) {
    const drop = 0.2;
    const foot = Math.min(0.24, (b - a) * 0.2);
    const pts = [];
    if (entry && entry[0] <= a + 1e-6) pts.push([
        a,
        yBase
    ]);
    else pts.push([
        a,
        yLow
    ]);
    if (entry && entry[0] > a + 1e-6) pts.push([
        entry[0],
        yLow
    ], [
        entry[0],
        yBase
    ]);
    if (entry) {
        const [e0, e1] = entry;
        const st = (e1 - e0) * 0.15;
        const dy = yBase * 0.36;
        pts.push([
            e0 + st,
            yBase
        ], [
            e0 + st,
            yBase - dy
        ], [
            e0 + 2 * st,
            yBase - dy
        ], [
            e0 + 2 * st,
            yBase - 2 * dy
        ], [
            e1 - 2 * st,
            yBase - 2 * dy
        ], [
            e1 - 2 * st,
            yBase - dy
        ], [
            e1 - st,
            yBase - dy
        ], [
            e1 - st,
            yBase
        ]);
    }
    if (entry && entry[1] < b - 1e-6) pts.push([
        entry[1],
        yBase
    ], [
        entry[1],
        yLow
    ]);
    pts.push(entry && entry[1] >= b - 1e-6 ? [
        b,
        yBase
    ] : [
        b,
        yLow
    ]);
    pts.push([
        b,
        yHang - drop
    ], [
        b - foot,
        yHang - drop
    ], [
        b - foot,
        yHang
    ]);
    if (plaque && a < -0.6 && b > 0.6) pts.push([
        0.62,
        yHang
    ], [
        0.62,
        yHang - 0.27
    ], [
        -0.62,
        yHang - 0.27
    ], [
        -0.62,
        yHang
    ]);
    pts.push([
        a + foot,
        yHang
    ], [
        a + foot,
        yHang - drop
    ], [
        a,
        yHang - drop
    ]);
    return pts;
}
function stoneLanternDef(PAL, v) {
    const stone = stoneOf(PAL, [
        0,
        0.02,
        -0.02,
        0.03
    ][v]);
    const parts = [];
    const holes = [];
    const add = (p, k, o)=>parts.push({
            p,
            c: tone(stone, k),
            o
        });
    const wide = [
        1,
        1.12,
        0.94,
        1.06
    ][v];
    const yS = v === 3 ? 1.5 : 1.35;
    sumeru(0.9 * wide, 0, yS).forEach(({ p, k })=>add(p, k));
    const sw = (v === 3 ? 0.42 : 0.34) * wide;
    const y2 = yS + (v === 3 ? 1.1 : 0.9);
    add(R(-sw, yS, sw, y2), 1);
    add(R(-sw, yS, -sw * 0.55, y2), TONE.lit);
    add(R(sw * 0.55, yS, sw, y2), TONE.dark);
    parts.push({
        f: (g)=>{
            g.save();
            g.strokeStyle = tone(stone, 0.5);
            g.lineWidth = 0.05;
            for (const x of [
                -sw * 0.3,
                sw * 0.3
            ]){
                g.beginPath();
                g.moveTo(x, yS + 0.12);
                g.lineTo(x, y2 - 0.12);
                g.stroke();
            }
            g.restore();
        }
    });
    const y3 = y2 + 0.24;
    const lw = 0.58 * wide;
    const lotus = [
        [
            -sw,
            y2
        ],
        [
            sw,
            y2
        ],
        [
            lw,
            y3 - 0.1
        ]
    ];
    for(let i = 4; i >= 0; i--){
        const x = -lw + 2 * lw * i / 4;
        lotus.push([
            x,
            y3
        ]);
        if (i > 0) lotus.push([
            x - lw / 4,
            y3 + 0.1
        ]);
    }
    lotus.push([
        -lw,
        y3 - 0.1
    ]);
    add(lotus, TONE.lit);
    const yW0 = y3 + 0.02;
    const yW1 = yW0 + (v === 1 ? 0.85 : 1.0);
    const hw = (v === 1 ? 0.62 : 0.52) * wide;
    add(R(-hw, yW0, hw, yW1), 1.02);
    add(R(-hw, yW0, -hw + 0.13, yW1), TONE.lit);
    add(R(hw - 0.13, yW0, hw, yW1), TONE.dark);
    {
        const a = hw - 0.17, ya = yW0 + 0.14, yb = yW1 - 0.12, ar = 0.001, pts = [
            [
                -a,
                ya
            ],
            [
                a,
                ya
            ],
            [
                a,
                yb - ar
            ]
        ];
        for(let i = 1; i < 12; i++){
            const t = i / 12 * Math.PI;
            pts.push([
                a * Math.cos(t),
                yb - ar + ar * Math.sin(t)
            ]);
        }
        pts.push([
            -a,
            yb - ar
        ]);
        holes.push(pts);
        add(R(-hw, yW0, hw, yW0 + 0.1), TONE.dark);
    }
    add(R(-hw - 0.1, yW1 - 0.02, hw + 0.1, yW1 + 0.12), TONE.deep, {
        band: false
    });
    const yE = yW1 + 0.1;
    const roofOf = (y, h, rw, top)=>{
        const r = roofPoly(0, y, rw, y + h, {
            flick: 0,
            lift: 0.04,
            top,
            under: 0.1,
            sag: 0.1
        });
        add(r, 0.95);
        parts.push({
            f: (g)=>{
                tileRows(g, r, {
                    x0: -rw,
                    x1: rw,
                    yE: y,
                    apex: [
                        0,
                        y + h
                    ],
                    color: tone(stone, 0.5),
                    alpha: 0.5,
                    lw: 0.03,
                    tiles: false
                });
                g.save();
                g.strokeStyle = tone(stone, 0.45);
                g.lineWidth = 0.06;
                for (const s of [
                    -1,
                    1
                ]){
                    g.beginPath();
                    g.moveTo(s * top, y + h);
                    g.quadraticCurveTo(s * rw * 0.55, y + h * 0.45, s * (rw + 0.05), y + 0.32);
                    g.stroke();
                }
                g.restore();
            }
        });
        return y + h;
    };
    let yT;
    const RW = hw * 1.08;
    if (v === 2) {
        const y1 = roofOf(yE, 0.4, RW, 0.36);
        add(R(-0.32, y1 - 0.04, 0.32, y1 + 0.22), TONE.side);
        yT = roofOf(y1 + 0.2, 0.6, RW * 0.82, 0.05);
    } else if (v === 1) {
        yT = roofOf(yE, 0.6, RW, 0.34);
        add(R(-0.36, yT - 0.02, 0.36, yT + 0.1), TONE.dark);
        yT += 0.1;
    } else yT = roofOf(yE, 0.8, RW, 0.05);
    add([
        [
            -0.22,
            yT
        ],
        [
            0.22,
            yT
        ],
        [
            0.16,
            yT + 0.12
        ],
        [
            0,
            yT + 0.08
        ],
        [
            -0.16,
            yT + 0.12
        ]
    ], TONE.lit);
    add(ngon(0, yT + 0.24, 0.13, 14), TONE.lit);
    add(ngon(0, yT + 0.44, 0.09, 12), TONE.lit);
    add([
        [
            -0.03,
            yT + 0.5
        ],
        [
            0.03,
            yT + 0.5
        ],
        [
            0,
            yT + 0.64
        ]
    ], 1);
    parts.push({
        f: (g)=>{
            g.save();
            g.fillStyle = tone(stone, 0.5);
            const ym = yS * 0.36;
            for (const x of [
                -0.34,
                0,
                0.34
            ].map((u)=>u * wide)){
                g.beginPath();
                g.moveTo(x - 0.12, ym);
                g.quadraticCurveTo(x, ym + 0.36, x + 0.12, ym);
                g.closePath();
                g.fill();
            }
            g.restore();
        }
    });
    const back = {
        w: 2 * hw + 0.4,
        h: yW1,
        parts: [
            {
                p: R(-hw + 0.1, yW0 + 0.1, hw - 0.1, yW1 - 0.1),
                c: PAL.lampLight,
                o: {
                    lip: 0.2,
                    shade: 0.4,
                    shadow: 0,
                    band: false
                }
            }
        ],
        holes: []
    };
    return {
        w: 2.6,
        h: yT + 0.7,
        parts,
        holes,
        back,
        backDz: 0.12,
        backDim: 1,
        backGlow: LAMP_GLOW.k,
        ppu: 48,
        stone: true
    };
}
function turtleBase(hw, side, stone) {
    const rx = hw + 0.7;
    const shell = [
        [
            -rx,
            0.12
        ],
        [
            rx,
            0.12
        ],
        ...arc(0, 0.12, rx, 1.15, 0, Math.PI, 20).slice(1, -1)
    ];
    const hx = side * (rx + 0.55);
    const head = [
        [
            hx - side * 0.42,
            1.02
        ],
        [
            hx - side * 0.1,
            1.22
        ],
        [
            hx + side * 0.3,
            1.16
        ],
        [
            hx + side * 0.46,
            0.98
        ],
        [
            hx + side * 0.38,
            0.84
        ],
        [
            hx + side * 0.05,
            0.8
        ],
        [
            hx - side * 0.3,
            0.72
        ]
    ];
    const neck = [
        [
            side * (rx - 0.45),
            0.25
        ],
        [
            side * (rx + 0.1),
            0.25
        ],
        [
            side * (rx + 0.45),
            0.78
        ],
        [
            side * (rx + 0.2),
            1.08
        ],
        [
            side * (rx - 0.45),
            0.95
        ]
    ].map(([x, y])=>[
            x,
            y
        ]);
    const feet = [
        -1,
        1
    ].map((s)=>[
            [
                s * (rx - 0.55),
                0
            ],
            [
                s * (rx + 0.25),
                0
            ],
            [
                s * (rx + 0.3),
                0.08
            ],
            [
                s * (rx + 0.12),
                0.1
            ],
            [
                s * (rx + 0.18),
                0.18
            ],
            [
                s * (rx - 0.1),
                0.45
            ],
            [
                s * (rx - 0.55),
                0.45
            ]
        ]);
    return [
        {
            p: [
                ...feet,
                neck
            ],
            c: tone(stone, TONE.side)
        },
        {
            p: head,
            c: tone(stone, 1.02)
        },
        {
            p: shell,
            c: tone(stone, 0.96)
        },
        {
            f: (g)=>{
                g.save();
                g.beginPath();
                tracePoly(g, shell);
                g.clip();
                g.strokeStyle = tone(stone, 0.6);
                g.lineWidth = 0.035;
                g.globalAlpha = 0.75;
                for(let i = -3; i <= 3; i++)for(let j = 0; j < 4; j++){
                    const c = ngon(i * 0.42 + j % 2 * 0.21, 0.3 + j * 0.3, 0.2, 6);
                    g.beginPath();
                    tracePoly(g, c);
                    g.stroke();
                }
                g.restore();
                g.save();
                g.fillStyle = tone(stone, 0.4);
                g.beginPath();
                g.arc(hx + side * 0.12, 1.06, 0.05, 0, Math.PI * 2);
                g.fill();
                g.restore();
            }
        }
    ];
}
function steleDef(PAL, v, rnd) {
    const tv = v;
    v = v === 4 ? 1 : v;
    const stone = stoneOf(PAL);
    const slab = tone(stone, 0.94);
    const hw = [
        0.64,
        0.65,
        0.6,
        0.64
    ][v];
    const turtle = v === 0 || v === 2;
    const yS = turtle ? 1.2 : 1.25;
    const yT = [
        4.3,
        4.4,
        4.0,
        4.4
    ][v];
    const parts = [];
    if (turtle) parts.push(...turtleBase(hw, v === 0 ? -1 : 1, stone));
    else sumeru(hw + 0.32, 0, yS).forEach(({ p, k })=>parts.push({
            p,
            c: tone(stone, k)
        }));
    if (turtle) parts.push({
        p: R(-hw - 0.14, yS - 0.12, hw + 0.14, yS + 0.06),
        c: tone(stone, TONE.side)
    });
    let crown;
    let top;
    if (v === 0 || v === 3) {
        const ry = hw * 1.05;
        const head = Array.from({
            length: 41
        }, (_, i)=>{
            const a = Math.PI * i / 40;
            const bump = 1 + 0.07 * Math.abs(Math.sin(a * 7));
            return [
                Math.cos(a) * (hw + 0.14) * bump,
                yT + Math.sin(a) * ry * bump
            ];
        });
        crown = [
            [
                -hw,
                yS
            ],
            [
                hw,
                yS
            ],
            [
                hw,
                yT - 0.12
            ],
            [
                hw + 0.14,
                yT - 0.12
            ],
            ...head.slice(1, -1),
            [
                -hw - 0.14,
                yT - 0.12
            ],
            [
                -hw,
                yT - 0.12
            ]
        ];
        top = yT + ry * 1.07;
    } else if (v === 3) {
        crown = [
            [
                -hw,
                yS
            ],
            [
                hw,
                yS
            ],
            [
                hw,
                yT
            ],
            ...arc(0, yT, hw + 0.1, hw * 0.9, 0, Math.PI, 16).slice(0, -1),
            [
                -hw,
                yT
            ]
        ];
        top = yT + hw * 0.9 + 0.3;
    } else if (v === 2) {
        crown = [
            [
                -hw,
                yS
            ],
            [
                hw,
                yS
            ],
            [
                hw,
                yT
            ],
            [
                hw - 0.2,
                yT + 0.25
            ],
            [
                -hw + 0.2,
                yT + 0.25
            ],
            [
                -hw,
                yT
            ]
        ];
        top = yT + 0.25;
    } else {
        crown = R(-hw, yS, hw, yT + 0.05);
        top = yT;
    }
    parts.push({
        p: crown,
        c: slab
    });
    parts.push({
        p: R(hw - 0.12, yS, hw, yT),
        c: tone(slab, TONE.dark),
        o: {
            shadow: 0
        }
    });
    if (v === 1) {
        const roof = roofPoly(0, yT + 0.05, hw + 0.3, yT + 0.75, {
            flick: 0.25,
            lift: 0.28,
            top: 0.5,
            under: 0.1
        });
        parts.push({
            p: roof,
            c: PAL.tile
        });
        parts.push({
            p: R(-0.6, yT + 0.68, 0.6, yT + 0.84),
            c: tone(PAL.tile, 0.85)
        });
        parts.push({
            f: (g)=>tileRows(g, roof, {
                    x0: -hw - 0.2,
                    x1: hw + 0.2,
                    yE: yT + 0.05,
                    yTop: yT + 0.8,
                    color: tone(PAL.tile, TONE.deep),
                    tileColor: tone(PAL.tile, 1.4)
                })
        });
        top = yT + 0.84;
    }
    const pad = 0.14;
    const yPanelTop = v === 1 ? yT - 0.95 : v === 2 ? yT - 0.12 : yT - 0.05;
    parts.push({
        f: (g)=>{
            g.save();
            g.strokeStyle = tone(slab, 0.6);
            g.lineWidth = 0.04;
            g.strokeRect(-hw + pad, yS + 0.2, 2 * (hw - pad) - 0.1, yPanelTop - yS - 0.25);
            if (v === 0 || v === 3) {
                g.strokeStyle = tone(slab, 0.62);
                g.lineWidth = 0.05;
                for(let i = 0; i < 5; i++){
                    const a = Math.PI * (0.12 + 0.19 * i);
                    const r = hw * 0.82;
                    g.beginPath();
                    g.arc(Math.cos(a) * r * 0.95, yT + Math.sin(a) * r * 0.9, 0.1, 0, Math.PI * 1.5);
                    g.stroke();
                }
                g.fillStyle = tone(slab, 0.8);
                g.fillRect(-0.4, yT - 0.06, 0.8, 0.8);
                glyphs(g, rnd, {
                    x0: -0.36,
                    x1: 0.36,
                    y0: yT - 0.02,
                    y1: yT + 0.7,
                    cell: 0.36,
                    color: PAL.cinnabar,
                    alpha: 0.92,
                    text: TEXTS.steleHead[tv]
                });
            }
            if (v === 1) {
                g.fillStyle = tone(slab, 0.8);
                g.fillRect(-0.44, yT - 0.92, 0.88, 0.84);
                glyphs(g, rnd, {
                    x0: -0.4,
                    x1: 0.4,
                    y0: yT - 0.88,
                    y1: yT - 0.12,
                    cell: 0.38,
                    color: PAL.cinnabar,
                    alpha: 0.92,
                    text: TEXTS.steleHead[tv]
                });
            }
            g.restore();
            glyphs(g, rnd, {
                x0: -hw + pad + 0.04,
                x1: hw - pad - 0.14,
                y0: yS + 0.3,
                y1: yPanelTop - 0.1,
                cell: tv === 4 ? 0.44 : 0.27,
                color: tone(PAL.ink, 1),
                alpha: GLYPH.alpha,
                text: TEXTS.stele[tv]
            });
        }
    });
    return {
        w: 2 * (hw + 1.3),
        h: top + 0.4,
        parts,
        holes: [],
        ppu: 56,
        stone: true
    };
}
function paifangDef(PAL, v, rnd) {
    const span = v >= 4;
    const stoneType = v === 0 || v === 3 || v === 4;
    const stone = stoneOf(PAL);
    const col = stoneType ? stone : PAL.pillar;
    const beam = stoneType ? tone(stone, 0.92) : tone(PAL.pillar, 0.78);
    const tile = PAL.tile;
    const single = false;
    const five = v === 2;
    const cols = single ? [
        -1.6,
        1.6
    ] : five ? [
        -5.5,
        -3.6,
        -1.5,
        1.5,
        3.6,
        5.5
    ] : span ? [
        -6.5,
        -4.6,
        4.6,
        6.5
    ] : [
        -3.6,
        -1.5,
        1.5,
        3.6
    ];
    const cw = span ? 0.56 : stoneType ? 0.44 : 0.36;
    const outer = span ? 6.5 : 3.6, sideC = (outer + (span ? 4.6 : 1.5)) / 2, sideHw = span ? 1.25 : 1.3;
    const parts = [];
    const holes = [];
    const inner = single ? 1.6 : span ? 4.6 : 1.5;
    const yC = single ? 4.3 : span ? 6.1 : 3.9;
    const yS = span ? 4.5 : 3.5;
    const chw = span ? inner + 0.75 : 2.35, isIn = (x)=>Math.abs(Math.abs(x) - inner) < 0.01;
    parts.push({
        p: cols.map((x)=>R(x - 0.42, 0, x + 0.42, 1.0)),
        c: tone(stone, 0.95)
    });
    const colTop = (x)=>span ? isIn(x) ? yC + 1.6 : yS + 1.0 : Math.abs(x) < 2 ? yC + 1.6 : Math.abs(x) < 4 ? yS + 1.0 : yS + 0.1;
    parts.push({
        p: cols.map((x)=>R(x - cw / 2, 0.9, x + cw / 2, colTop(x))),
        c: col
    });
    if (five) for (const s of [
        -1,
        1
    ]){
        const a = Math.min(s * 3.5, s * 5.6), b = Math.max(s * 3.5, s * 5.6);
        parts.push({
            p: R(a, yS - 0.7, b, yS - 0.44),
            c: beam
        });
        parts.push({
            p: R(a, yS - 0.12, b, yS + 0.1),
            c: beam
        });
        parts.push({
            p: R(Math.min(s * 3.8, s * 5.3), yS - 0.44, Math.max(s * 3.8, s * 5.3), yS - 0.12),
            c: tone(beam, 0.8)
        });
    }
    parts.push({
        p: R(-inner, yC, inner, yC + 0.32),
        c: beam
    });
    parts.push({
        p: R(-inner - 0.2, yC + 1.2, inner + 0.2, yC + 1.5),
        c: beam
    });
    const pq = span ? 1.7 : 1.05, plq = R(-pq, yC + 0.36, pq, yC + 1.18);
    parts.push({
        p: R(-inner + cw / 2, yC + 0.32, inner - cw / 2, yC + 1.2),
        c: tone(beam, 0.8)
    });
    parts.push({
        p: plq,
        c: stoneType ? tone(stone, 1.06) : '#2c3a44'
    });
    parts.push({
        f: (g)=>glyphs(g, rnd, {
                x0: -pq + 0.1,
                x1: pq - 0.1,
                y0: yC + 0.42,
                y1: yC + 1.12,
                cell: span ? 0.62 : 0.46,
                color: stoneType ? PAL.ink : PAL.gamboge,
                alpha: 0.92,
                horizontal: true,
                text: TEXTS.paifang[v]
            })
    });
    if (!single) {
        for (const s of [
            -1,
            1
        ]){
            const i0 = span ? inner : 1.5, a = i0 + cw / 2, b = outer - cw / 2;
            parts.push({
                p: R(Math.min(s * (i0 - 0.1), s * (outer + 0.1)), yS, Math.max(s * (i0 - 0.1), s * (outer + 0.1)), yS + 0.28).map(([x, y])=>[
                        x,
                        y
                    ]),
                c: beam
            });
            parts.push({
                p: R(Math.min(s * (i0 - 0.1), s * (outer + 0.2)), yS + 0.62, Math.max(s * (i0 - 0.1), s * (outer + 0.2)), yS + 0.86),
                c: beam
            });
            parts.push({
                p: R(Math.min(s * a, s * b), yS + 0.28, Math.max(s * a, s * b), yS + 0.62),
                c: tone(beam, 0.8)
            });
        }
    }
    const roofs = [];
    const rise = v === 3;
    const center = roofPoly(0, yC + 1.5, rise ? 1.25 : chw, yC + 2.35, {
        flick: 0.4,
        lift: 0.42,
        top: rise ? 0.9 : chw - 0.75,
        sag: 0.3
    });
    if (!single) for (const s of [
        -1,
        1
    ])roofs.push(roofPoly(s * (span ? sideC : 2.6), yS + 0.86, rise ? 0.82 : sideHw, yS + 1.55, {
        flick: 0.32,
        lift: 0.36,
        top: rise ? 0.5 : sideHw - 0.45,
        sag: 0.3
    }));
    if (five) for (const s of [
        -1,
        1
    ])roofs.push(roofPoly(s * 4.55, yS + 0.08, 1.2, yS + 0.7, {
        flick: 0.3,
        lift: 0.34,
        top: 0.75,
        sag: 0.3
    }));
    roofs.forEach((r)=>parts.push({
            p: r,
            c: tone(tile, 0.95)
        }));
    parts.push({
        p: R(-inner - 0.15, yC + 1.5, inner + 0.15, yC + 1.62),
        c: tone(beam, 0.6)
    });
    parts.push({
        p: center,
        c: tile
    });
    const ridgeY = yC + 2.35;
    const rw = rise ? 0.9 : chw - 0.75;
    parts.push({
        p: [
            [
                -rw,
                ridgeY - 0.05
            ],
            [
                rw,
                ridgeY - 0.05
            ],
            [
                rw + 0.12,
                ridgeY + 0.38
            ],
            [
                rw - 0.05,
                ridgeY + 0.22
            ],
            [
                -rw + 0.05,
                ridgeY + 0.22
            ],
            [
                -rw - 0.12,
                ridgeY + 0.38
            ]
        ],
        c: tone(tile, 0.8)
    });
    parts.push({
        f: (g)=>{
            tileRows(g, center, {
                x0: -chw + 0.05,
                x1: chw - 0.05,
                yE: yC + 1.5,
                yTop: ridgeY,
                color: tone(tile, TONE.deep),
                tileColor: tone(tile, 1.4)
            });
            roofs.forEach((r)=>{
                const xs = r.map((p)=>p[0]);
                tileRows(g, r, {
                    x0: Math.min(...xs) + 0.3,
                    x1: Math.max(...xs) - 0.3,
                    yE: Math.min(...r.map((p)=>p[1])),
                    yTop: 99,
                    color: tone(tile, TONE.deep),
                    tileColor: tone(tile, 1.4)
                });
            });
            g.save();
            g.fillStyle = tone(beam, 1.25);
            g.globalAlpha = 0.7;
            for(let x = -inner; x <= inner; x += 0.3)g.fillRect(x, yC + 1.52, 0.14, 0.08);
            if (!stoneType) {
                g.fillStyle = PAL.jade;
                g.globalAlpha = 0.75;
                g.fillRect(-inner + 0.2, yC + 0.06, 2 * inner - 0.4, 0.2);
                g.fillRect(-inner, yC + 1.26, 2 * inner, 0.18);
            }
            g.restore();
        }
    });
    if (rise) {
        parts.push({
            p: cols.map((x)=>R(x - cw / 2, yS, x + cw / 2, Math.abs(x) < 2 ? ridgeY + 0.75 : yS + 2.2)),
            c: col
        });
        parts.push({
            p: cols.map((x)=>{
                const t = Math.abs(x) < 2 ? ridgeY + 0.75 : yS + 2.2;
                return [
                    [
                        x - 0.34,
                        t - 0.05
                    ],
                    [
                        x + 0.34,
                        t - 0.05
                    ],
                    [
                        x + 0.24,
                        t + 0.22
                    ],
                    [
                        x,
                        t + 0.42
                    ],
                    [
                        x - 0.24,
                        t + 0.22
                    ]
                ];
            }),
            c: tone(stone, 1.08)
        });
    }
    if (span) parts.push({
        f: (g)=>{
            g.save();
            g.strokeStyle = tone(beam, 0.45);
            g.lineWidth = 0.12;
            g.strokeRect(-pq, yC + 0.36, 2 * pq, 0.82);
            g.strokeStyle = stoneType ? tone(stone, 1.3) : PAL.gamboge;
            g.lineWidth = 0.04;
            g.strokeRect(-pq + 0.12, yC + 0.46, 2 * pq - 0.24, 0.62);
            g.strokeStyle = tone(col, 0.55);
            g.lineWidth = 0.05;
            for (const x of cols){
                g.beginPath();
                g.moveTo(x + cw * 0.18, 1.0);
                g.lineTo(x + cw * 0.18, colTop(x));
                g.stroke();
                for(let y = 2.2; y < colTop(x) - 0.3; y += 1.3){
                    g.beginPath();
                    g.moveTo(x - cw / 2, y);
                    g.lineTo(x + cw / 2, y);
                    g.stroke();
                }
            }
            g.fillStyle = tone(col, 0.7);
            g.globalAlpha = 0.55;
            for (const x of cols)g.fillRect(x + cw * 0.22, 1.0, cw * 0.28, colTop(x) - 1.0);
            g.globalAlpha = 1;
            g.strokeStyle = tone(beam, 0.6);
            g.lineWidth = 0.04;
            for (const [x0, x1, y0, y1] of [
                [
                    -inner + 0.2,
                    inner - 0.2,
                    yC + 0.05,
                    yC + 0.27
                ],
                [
                    -inner,
                    inner,
                    yC + 1.25,
                    yC + 1.45
                ],
                ...[
                    -1,
                    1
                ].map((s2)=>[
                        Math.min(s2 * (inner + 0.2), s2 * (outer - 0.2)),
                        Math.max(s2 * (inner + 0.2), s2 * (outer - 0.2)),
                        yS + 0.04,
                        yS + 0.24
                    ])
            ])g.strokeRect(x0, y0, x1 - x0, y1 - y0);
            g.restore();
        }
    });
    return {
        w: single ? 6.2 : five ? 13.4 : span ? 2 * (outer + 0.8) : 9.6,
        h: ridgeY + 0.9,
        parts,
        holes,
        ppu: 32,
        stone: stoneType,
        ...span ? {
            span: {
                roofs: [
                    [
                        0,
                        chw - 0.75,
                        ridgeY
                    ],
                    ...[
                        -1,
                        1
                    ].map((s)=>[
                            s * sideC,
                            sideHw - 0.45,
                            yS + 1.55
                        ])
                ],
                cols,
                cw,
                plinth: 0.42,
                plinthH: 1.0,
                colTop: cols.map(colTop),
                col,
                stone: tone(stone, 0.95)
            }
        } : {}
    };
}
function teahouseDef(PAL, v, rnd) {
    const narrow = v === 2;
    const hw = narrow ? 3.1 : 4.1;
    const wall = wallOf(PAL);
    const wood = PAL.pillar;
    const tile = PAL.tile;
    const stone = stoneOf(PAL, -0.1);
    const yB = 0.35;
    const yTop = 3.9;
    const dx = narrow ? -0.6 : 0;
    const parts = [];
    parts.push({
        p: R(-hw - 0.4, 0, hw + 0.4, yB),
        c: stone
    });
    parts.push({
        p: R(-0.7 + dx, 0, 0.7 + dx, yB + 0.02),
        c: tone(stone, TONE.lit),
        o: {
            shadow: 0.5
        }
    });
    parts.push({
        p: R(-hw, yB, hw, yTop),
        c: wall
    });
    parts.push({
        p: R(-hw, yB, hw, yB + 0.6),
        c: tone(PAL.tile, 0.95)
    });
    const cols = narrow ? [
        -hw,
        -1.6 + dx + 0.3,
        1.6 + dx - 0.3,
        hw
    ] : [
        -hw,
        -1.45,
        1.45,
        hw
    ];
    parts.push({
        p: cols.map((x)=>R(x - 0.15, yB, x + 0.15, yTop + 0.2)),
        c: wood
    });
    parts.push({
        p: R(-hw - 0.15, yTop, hw + 0.15, yTop + 0.3),
        c: tone(wood, 0.8)
    });
    const d0 = -0.82 + dx, d1 = 0.82 + dx;
    const c0 = cols[1] + 0.15, c1 = cols[2] - 0.15;
    parts.push({
        p: R(c0, yB, c1, yTop),
        c: tone(wood, 0.85)
    });
    parts.push({
        f: (g)=>{
            latticeRect(g, c0 + 0.04, yB + 0.1, d0 - 0.04, 3.2, {
                bg: tone(PAL.ink, 1.1),
                bar: tone(wood, 1.25),
                pitch: 0.2,
                lw: 0.04
            });
            latticeRect(g, d1 + 0.04, yB + 0.1, c1 - 0.04, 3.2, {
                bg: tone(PAL.ink, 1.1),
                bar: tone(wood, 1.25),
                pitch: 0.2,
                lw: 0.04
            });
            latticeRect(g, c0 + 0.04, 3.3, c1 - 0.04, 3.62, {
                bg: tone(PAL.ink, 1.1),
                bar: tone(wood, 1.25),
                pitch: 0.16,
                lw: 0.035,
                diag: true
            });
        }
    });
    parts.push({
        p: R(-0.62 + dx, 3.68, 0.62 + dx, 4.14),
        c: tone(PAL.ink, 1.15)
    });
    parts.push({
        f: (g)=>glyphs(g, rnd, {
                x0: -0.56 + dx,
                x1: 0.56 + dx,
                y0: 3.72,
                y1: 4.1,
                cell: 0.4,
                color: PAL.gamboge,
                alpha: 0.95,
                horizontal: true,
                text: TEXTS.teahouse[v]
            })
    });
    const holes = [
        R(d0, yB + 0.02, d1, 3.2)
    ];
    const wins = [];
    for(let i = 0; i + 1 < cols.length; i++){
        if (i === 1) continue;
        const a = cols[i] + 0.15, b = cols[i + 1] - 0.15;
        if (b - a < 1.0) continue;
        wins.push([
            a + 0.35,
            b - 0.35
        ]);
    }
    parts.push({
        p: wins.map(([a, b])=>R(a - 0.08, 1.55, b + 0.08, 3.25)),
        c: tone(wood, 0.85)
    });
    wins.forEach(([a, b])=>holes.push(...latticeHoles(R(a, 1.62, b, 3.18), (a + b) / 2, 2.4, {
            diag: v % 2 === 1,
            pitch: 0.34,
            bar: 0.08,
            frame: 0.06
        })));
    parts.push({
        f: (g)=>{
            g.save();
            g.strokeStyle = PAL.ink;
            g.globalAlpha = 0.5;
            g.lineWidth = 0.035;
            g.strokeRect(-hw, yB, 2 * hw, yTop - yB);
            g.restore();
        }
    });
    const yE = yTop + 0.3;
    const eh = hw + 1.0;
    const ridgeY = yE + 2.25;
    const roof = [
        [
            -eh - 0.45,
            yE + 0.55
        ],
        [
            -eh,
            yE
        ],
        [
            eh,
            yE
        ],
        [
            eh + 0.45,
            yE + 0.55
        ],
        ...quad([
            eh + 0.45,
            yE + 0.55
        ], [
            hw * 0.95,
            yE + 0.6
        ], [
            hw * 0.72,
            ridgeY
        ], 8).slice(1),
        ...quad([
            -hw * 0.72,
            ridgeY
        ], [
            -hw * 0.95,
            yE + 0.6
        ], [
            -eh - 0.45,
            yE + 0.55
        ], 8).slice(0, -1)
    ];
    parts.push({
        p: R(-eh + 0.3, yE - 0.12, eh - 0.3, yE + 0.05),
        c: tone(tile, TONE.deep)
    });
    parts.push({
        p: roof,
        c: tile
    });
    if (v === 3) parts.push({
        p: [
            [
                -1.5,
                ridgeY - 0.95
            ],
            [
                1.5,
                ridgeY - 0.95
            ],
            [
                0,
                ridgeY + 0.05
            ]
        ],
        c: tone(PAL.tile, 1.18),
        o: {
            band: false
        }
    });
    if (v === 3) parts.push({
        f: (g)=>{
            g.save();
            g.strokeStyle = PAL.ink;
            g.lineWidth = 0.08;
            g.beginPath();
            g.moveTo(-1.55, ridgeY - 0.98);
            g.lineTo(0, ridgeY + 0.08);
            g.lineTo(1.55, ridgeY - 0.98);
            g.stroke();
            g.restore();
        }
    });
    const rw = hw * 0.72 + 0.1;
    parts.push({
        p: [
            [
                -rw,
                ridgeY - 0.05
            ],
            [
                rw,
                ridgeY - 0.05
            ],
            [
                rw + 0.2,
                ridgeY + 0.25
            ],
            [
                rw + 0.36,
                ridgeY + 0.58
            ],
            [
                rw + 0.22,
                ridgeY + 0.74
            ],
            [
                rw + 0.06,
                ridgeY + 0.62
            ],
            [
                rw - 0.12,
                ridgeY + 0.32
            ],
            [
                -rw + 0.12,
                ridgeY + 0.32
            ],
            [
                -rw - 0.06,
                ridgeY + 0.62
            ],
            [
                -rw - 0.22,
                ridgeY + 0.74
            ],
            [
                -rw - 0.36,
                ridgeY + 0.58
            ],
            [
                -rw - 0.2,
                ridgeY + 0.25
            ]
        ],
        c: tone(tile, 0.78)
    });
    parts.push({
        f: (g)=>{
            tileRows(g, roof, {
                x0: -eh + 0.1,
                x1: eh - 0.1,
                yE,
                yTop: ridgeY,
                color: tone(tile, TONE.deep),
                tileColor: tone(tile, 1.4)
            });
            g.save();
            g.strokeStyle = tone(tile, 0.6);
            g.lineWidth = 0.05;
            g.beginPath();
            for(let x = -rw; x < rw; x += 0.22){
                g.moveTo(x, ridgeY + 0.02);
                g.lineTo(x + 0.1, ridgeY + 0.25);
            }
            g.stroke();
            g.restore();
        }
    });
    {
        const s = v % 2 ? -1 : 1;
        const x0 = s * (hw + 0.1);
        const flag = s > 0 ? R(x0 + 0.25, 1.5, x0 + 1.35, yE - 0.15) : R(x0 - 1.35, 1.5, x0 - 0.25, yE - 0.15);
        parts.push({
            p: s > 0 ? R(x0 - 0.1, yE - 0.22, x0 + 1.5, yE - 0.1) : R(x0 - 1.5, yE - 0.22, x0 + 0.1, yE - 0.1),
            c: tone(PAL.ochre, 0.8)
        });
        const fl = flag.slice();
        fl.splice(1, 0, [
            (fl[0][0] * 2 + fl[1][0]) / 3,
            1.15
        ], [
            (fl[0][0] + fl[1][0]) / 2,
            1.5
        ], [
            (fl[0][0] + fl[1][0] * 2) / 3,
            1.15
        ]);
        parts.push({
            p: fl,
            c: PAL.cinnabar
        });
        parts.push({
            f: (g)=>{
                const xs = flag.map((p)=>p[0]);
                const a = Math.min(...xs), b = Math.max(...xs);
                g.save();
                g.strokeStyle = PAL.gamboge;
                g.lineWidth = 0.05;
                g.strokeRect(a + 0.08, 1.6, b - a - 0.16, yE - 1.9);
                g.restore();
                glyphs(g, rnd, {
                    x0: a + 0.1,
                    x1: b - 0.1,
                    y0: 2.3,
                    y1: yE - 0.5,
                    cell: 0.9,
                    color: PAL.page,
                    alpha: 0.96,
                    horizontal: true,
                    text: '茶'
                });
            }
        });
    }
    return {
        w: 2 * (eh + 1.4),
        h: ridgeY + 0.9,
        parts,
        holes,
        ppu: 30,
        sx: [
            0.94,
            0.94,
            1.03,
            0.94
        ][v]
    };
}
function gardenWallDef(PAL, v) {
    const hw = [
        5.0,
        4.8,
        5.0,
        5.0
    ][v];
    const wall = wallOf(PAL);
    const tile = PAL.tile;
    const base = tone(PAL.tile, 0.95);
    const yB = 0.7;
    const yW = [
        3.6,
        4.0,
        3.6,
        4.4
    ][v];
    const topY = (x)=>v === 0 ? x < -0.6 ? yW + 0.7 : yW : v === 2 ? yW + 0.85 * Math.cos(Math.PI * x / hw) : yW;
    const xs = Array.from({
        length: 89
    }, (_, i)=>-hw + 2 * hw * i / 88);
    const band = (d0, d1, kx = 1)=>[
            ...xs.map((x)=>[
                    x * kx,
                    topY(x) + d0
                ]),
            ...xs.slice().reverse().map((x)=>[
                    x * kx,
                    topY(x) + d1
                ])
        ];
    const parts = [];
    const holes = [];
    parts.push({
        p: R(-hw, 0, hw, yB),
        c: base
    });
    parts.push({
        p: [
            [
                -hw,
                yB - 0.02
            ],
            [
                hw,
                yB - 0.02
            ],
            ...xs.slice().reverse().map((x)=>[
                    x,
                    topY(x)
                ])
        ],
        c: wall
    });
    parts.push({
        p: band(-0.14, 0.12),
        c: tone(tile, TONE.deep)
    });
    const cap = [
        ...xs.map((x)=>[
                x * 1.05,
                topY(x) + 0.05
            ]),
        [
            hw * 1.05 + 0.4,
            topY(hw) + 0.6
        ],
        ...xs.slice().reverse().map((x)=>[
                x,
                topY(x) + 0.7
            ]),
        [
            -hw * 1.05 - 0.4,
            topY(-hw) + 0.6
        ]
    ];
    parts.push({
        p: cap,
        c: tile
    });
    const ridge = band(0.62, 1.02, 0.97);
    parts.push({
        p: ridge,
        c: tone(tile, 0.82)
    });
    for (const s of [
        -1,
        1
    ])parts.push({
        p: [
            [
                s * hw * 0.97,
                topY(s * hw) + 0.62
            ],
            [
                s * (hw + 0.35),
                topY(s * hw) + 0.75
            ],
            [
                s * (hw + 0.62),
                topY(s * hw) + 1.15
            ],
            [
                s * (hw + 0.48),
                topY(s * hw) + 1.32
            ],
            [
                s * (hw + 0.3),
                topY(s * hw) + 1.12
            ],
            [
                s * hw * 0.97,
                topY(s * hw) + 1.02
            ]
        ],
        c: tone(tile, 0.82)
    });
    parts.push({
        f: (g)=>{
            g.save();
            g.beginPath();
            tracePoly(g, cap);
            g.clip();
            g.strokeStyle = tone(tile, TONE.deep);
            g.globalAlpha = 0.45;
            g.lineWidth = 0.045;
            for(let x = -hw; x <= hw; x += TILE_ROW){
                g.beginPath();
                g.moveTo(x, topY(x));
                g.lineTo(x, topY(x) + 0.7);
                g.stroke();
            }
            g.restore();
            g.save();
            g.fillStyle = tone(tile, 1.4);
            g.globalAlpha = 0.8;
            for(let x = -hw; x <= hw; x += TILE_ROW){
                g.beginPath();
                g.arc(x * 1.05, topY(x) + 0.06, TILE_ROW * 0.3, 0, Math.PI * 2);
                g.fill();
            }
            g.restore();
            g.save();
            g.strokeStyle = PAL.ink;
            g.globalAlpha = 0.75;
            g.lineWidth = 0.06;
            g.beginPath();
            g.moveTo(-hw, yB);
            g.lineTo(hw, yB);
            g.moveTo(-hw + 0.02, yB);
            g.lineTo(-hw + 0.02, topY(-hw));
            g.moveTo(hw - 0.02, yB);
            g.lineTo(hw - 0.02, topY(hw));
            g.stroke();
            g.restore();
        }
    });
    const win = (x, yc, shape, diag)=>{
        const r = 0.95;
        const w = shape === 'circle' ? ngon(x, yc, r, 32) : shape === 'oct' ? ngon(x, yc, r, 8, Math.PI / 8) : shape === 'hex' ? ngon(x, yc, r, 6, 0) : ngon(x, yc, r * 1.05, 4, 0);
        parts.push({
            p: w.map(([px, py])=>[
                    x + (px - x) * 1.18,
                    yc + (py - yc) * 1.18
                ]),
            c: tone(tile, 1.05)
        });
        holes.push(...latticeHoles(w, x, yc, {
            diag,
            pitch: 0.34,
            bar: 0.08
        }));
    };
    if (v === 0) {
        win(-2.6, 2.4, 'circle', false);
        win(1.0, 2.2, 'oct', true);
        win(3.1, 2.2, 'diamond', true);
    }
    if (v === 1) {
        const g0 = 1.4;
        const yG = yW + 1.6;
        parts.push({
            p: R(-g0, yB, g0, yG),
            c: wall
        });
        const roof = roofPoly(0, yG - 0.05, g0 + 0.35, yG + 0.9, {
            flick: 0.35,
            lift: 0.4,
            top: 0.9,
            sag: 0.3,
            under: 0.1
        });
        parts.push({
            p: roof,
            c: tile
        });
        parts.push({
            p: [
                [
                    -1.0,
                    yG + 0.85
                ],
                [
                    1.0,
                    yG + 0.85
                ],
                [
                    1.15,
                    yG + 1.25
                ],
                [
                    0.9,
                    yG + 1.05
                ],
                [
                    -0.9,
                    yG + 1.05
                ],
                [
                    -1.15,
                    yG + 1.25
                ]
            ],
            c: tone(tile, 0.8)
        });
        parts.push({
            f: (g)=>tileRows(g, roof, {
                    x0: -g0 - 0.3,
                    x1: g0 + 0.3,
                    yE: yG - 0.05,
                    yTop: yG + 0.9,
                    color: tone(tile, TONE.deep),
                    tileColor: tone(tile, 1.4)
                })
        });
        parts.push({
            p: R(-1.08, 0, 1.08, 4.55),
            c: tone(PAL.tile, 1.3),
            o: {
                band: false
            }
        });
        parts.push({
            p: R(-0.96, 4.62, 0.96, 5.3),
            c: tone(PAL.ink, 1.2)
        });
        parts.push({
            f: (g)=>{
                g.save();
                g.fillStyle = rgba(PAL.ink, 0.7);
                g.fillRect(-0.82, 0.1, 0.16, 4.3);
                g.fillRect(-0.82, 4.24, 1.64, 0.16);
                g.restore();
            }
        });
        holes.push(R(-0.66, 0, 0.82, 4.24));
        win(-3.0, 2.3, 'hex', false);
        win(3.0, 2.3, 'circle', true);
    }
    if (v === 2) {
        win(-2.2, 2.3, 'oct', true);
        win(2.2, 2.3, 'hex', false);
    }
    if (v === 3) {
        const r = 2.0, cy = 2.12;
        parts.push({
            p: ngon(-0.9, cy, r + 0.24, 48),
            c: tone(PAL.tile, 1.3),
            o: {
                band: false
            }
        });
        parts.push({
            p: ngon(-0.9, cy, r, 48),
            c: tone(PAL.ink, 1.4),
            o: {
                band: false,
                shadow: 0
            }
        });
        holes.push(ngon(-0.78, cy - 0.06, r - 0.06, 48).map(([x, y])=>[
                x,
                Math.max(0, y - 0.14)
            ]));
        win(3.1, 2.5, 'diamond', true);
    }
    return {
        w: 2 * hw + 1.4,
        h: yW + 2.5,
        parts,
        holes,
        ppu: 34
    };
}
function boatDef(PAL, v) {
    const wood = mix(PAL.ochre, PAL.pillar, 0.15);
    const parts = [];
    const holes = [];
    const L = 3.7;
    const hull = [
        ...quad([
            -L,
            1.35
        ], [
            -2.6,
            0.9
        ], [
            -1.6,
            0.92
        ], 8),
        ...quad([
            1.6,
            0.92
        ], [
            2.6,
            0.9
        ], [
            L,
            1.45
        ], 8),
        ...quad([
            L,
            1.45
        ], [
            3.2,
            0.4
        ], [
            2.7,
            0.0
        ], 8),
        ...quad([
            -2.7,
            0.0
        ], [
            -3.2,
            0.4
        ], [
            -L,
            1.35
        ], 8)
    ];
    parts.push({
        p: hull,
        c: wood
    });
    parts.push({
        f: (g)=>{
            g.save();
            g.beginPath();
            tracePoly(g, hull);
            g.clip();
            g.fillStyle = rgba(PAL.ink, 0.8);
            g.fillRect(-L, -0.1, 2 * L, 0.36);
            g.strokeStyle = tone(wood, 0.6);
            g.lineWidth = 0.04;
            g.globalAlpha = 0.7;
            for (const k of [
                0.35,
                0.55,
                0.75
            ]){
                g.beginPath();
                quad([
                    -L,
                    1.35 * k + 0.4
                ], [
                    0,
                    k * 0.9 - 0.1
                ], [
                    L,
                    1.45 * k + 0.4
                ], 16).forEach(([x, y], i)=>i ? g.lineTo(x, y) : g.moveTo(x, y));
                g.stroke();
            }
            g.restore();
        }
    });
    const rail = [
        ...quad([
            -L,
            1.35
        ], [
            -2.6,
            0.9
        ], [
            -1.6,
            0.92
        ], 8),
        ...quad([
            1.6,
            0.92
        ], [
            2.6,
            0.9
        ], [
            L,
            1.45
        ], 8)
    ];
    parts.push({
        p: [
            ...rail,
            ...rail.slice().reverse().map(([x, y])=>[
                    x,
                    y - 0.16
                ])
        ],
        c: v === 2 ? PAL.lacquer : tone(wood, 1.25),
        o: {
            shadow: 0.8
        }
    });
    if (v === 0 || v === 1) {
        const cloth = v === 0 ? mix(PAL.tile, PAL.jade, 0.35) : PAL.cream;
        const fringe = v === 0 ? PAL.cream : PAL.cinnabar;
        parts.push({
            p: [
                -1.45,
                1.45
            ].map((x)=>R(x - 0.08, 0.85, x + 0.08, 2.6)),
            c: tone(PAL.pillar, 0.9)
        });
        parts.push({
            p: v === 0 ? canopyPoly(1.95, 2.55, 2.85, 0.32) : [
                [
                    -2.05,
                    2.55
                ],
                [
                    2.05,
                    2.55
                ],
                ...arc(0, 2.55, 2.05, 0.7, 0, Math.PI, 16).slice(1, -1)
            ],
            c: cloth
        });
        const fr = [
            [
                -1.95,
                2.58
            ],
            [
                1.95,
                2.58
            ]
        ];
        for(let x = 1.95; x >= -1.95; x -= 0.3)fr.push([
            x,
            2.42
        ], [
            x - 0.15,
            2.32
        ]);
        parts.push({
            p: fr,
            c: fringe,
            o: {
                shadow: 0.9
            }
        });
        parts.push({
            f: (g)=>{
                g.save();
                g.strokeStyle = tone(cloth, 0.7);
                g.lineWidth = 0.05;
                g.globalAlpha = 0.6;
                for(let x = -1.8; x <= 1.8; x += 0.45){
                    g.beginPath();
                    g.moveTo(x, 2.6);
                    g.lineTo(x, 2.84);
                    g.stroke();
                }
                g.restore();
            }
        });
        parts.push({
            p: R(-1.4, 0.85, 1.4, 1.3),
            c: tone(wood, 0.75)
        });
        holes.push(R(-1.37, 1.3, 1.37, 2.28));
    } else if (v === 2) {
        parts.push({
            p: R(-1.9, 0.85, 1.7, 2.25),
            c: tone(PAL.pillar, 0.95)
        });
        for (const [a, b] of [
            [
                -1.75,
                -0.75
            ],
            [
                -0.6,
                0.4
            ],
            [
                0.55,
                1.55
            ]
        ])holes.push(...latticeHoles(R(a, 1.25, b, 2.1), (a + b) / 2, 1.675, {
            pitch: 0.24,
            bar: 0.06,
            frame: 0.05
        }));
        const roof = roofPoly(-0.1, 2.25, 2.15, 3.15, {
            flick: 0.35,
            lift: 0.35,
            top: 1.4,
            sag: 0.3,
            under: 0.15
        });
        parts.push({
            p: roof,
            c: PAL.tile
        });
        parts.push({
            f: (g)=>tileRows(g, roof, {
                    x0: -2.1,
                    x1: 1.9,
                    yE: 2.25,
                    yTop: 3.2,
                    color: tone(PAL.tile, TONE.deep),
                    tileColor: tone(PAL.tile, 1.4)
                })
        });
        parts.push({
            p: R(-1.5, 3.1, 1.3, 3.28),
            c: tone(PAL.tile, 0.8)
        });
    } else {
        parts.push({
            p: [
                -1.3,
                1.3
            ].map((x)=>R(x - 0.08, 0.85, x + 0.08, 2.3)),
            c: tone(PAL.pillar, 0.9)
        });
        parts.push({
            p: [
                [
                    -1.75,
                    2.22
                ],
                [
                    1.75,
                    2.22
                ],
                [
                    2.0,
                    2.4
                ],
                [
                    0,
                    3.0
                ],
                [
                    -2.0,
                    2.4
                ]
            ],
            c: PAL.cream
        });
        parts.push({
            f: (g)=>{
                g.save();
                g.strokeStyle = PAL.cinnabar;
                g.lineWidth = 0.08;
                g.beginPath();
                g.moveTo(-2.0, 2.4);
                g.lineTo(0, 3.0);
                g.lineTo(2.0, 2.4);
                g.stroke();
                g.restore();
            }
        });
        parts.push({
            p: R(-1.35, 0.85, 1.35, 1.25),
            c: tone(wood, 0.75)
        });
        holes.push(R(-1.22, 1.25, 1.22, 2.15));
        parts.push({
            p: [
                [
                    2.4,
                    1.2
                ],
                [
                    2.55,
                    1.25
                ],
                [
                    3.9,
                    0.0
                ],
                [
                    3.75,
                    0.0
                ]
            ],
            c: tone(PAL.ochre, 0.85)
        });
    }
    const rider = (x, y, d, W)=>{
        const skin = mix(PAL.cream, PAL.persimmon, 0.22), hair = mix(PAL.ink, PAL.ochre, 0.18), X = (q)=>q.map(([a, b])=>[
                    x + a * d * -1,
                    y + b
                ]), S = W.stand ? 0.62 : 0, hy = 1.3 + S;
        if (W.stand) parts.push({
            p: X([
                [
                    -0.24,
                    0
                ],
                [
                    0.24,
                    0
                ],
                [
                    0.26,
                    0.72
                ],
                [
                    -0.26,
                    0.72
                ]
            ]),
            c: W.pants
        });
        else parts.push({
            p: X([
                [
                    0.34,
                    0
                ],
                [
                    0.34,
                    0.36
                ],
                [
                    -0.3,
                    0.44
                ],
                [
                    -0.62,
                    0.34
                ],
                [
                    -0.66,
                    0.02
                ]
            ]),
            c: W.pants,
            o: {
                shadow: 0.7
            }
        });
        parts.push({
            p: X([
                [
                    -0.27,
                    0.16 + S
                ],
                [
                    0.34,
                    0.16 + S
                ],
                [
                    0.36,
                    0.62 + S
                ],
                [
                    0.24,
                    1.0 + S
                ],
                [
                    -0.14,
                    1.0 + S
                ],
                [
                    -0.26,
                    0.6 + S
                ]
            ]),
            c: W.coat,
            o: {
                shadow: 0.7
            }
        });
        parts.push({
            p: X(W.stand ? [
                [
                    0.12,
                    0.92 + S
                ],
                [
                    -0.1,
                    0.94 + S
                ],
                [
                    -0.72,
                    0.62 + S
                ],
                [
                    -0.66,
                    0.46 + S
                ],
                [
                    0.0,
                    0.6 + S
                ]
            ] : [
                [
                    0.16,
                    0.9
                ],
                [
                    -0.04,
                    0.92
                ],
                [
                    -0.42,
                    0.52
                ],
                [
                    -0.34,
                    0.38
                ],
                [
                    0.12,
                    0.56
                ]
            ]),
            c: tone(W.coat, 0.82),
            o: {
                shadow: 0.8
            }
        });
        parts.push({
            p: ngon(x + 0.02 * d, y + hy, 0.32, 20),
            c: hair
        });
        parts.push({
            p: ngon(x + 0.08 * d, y + hy - 0.04, 0.26, 18),
            c: skin
        });
        parts.push({
            p: X([
                [
                    -0.24,
                    0.94 + S
                ],
                [
                    0.28,
                    0.94 + S
                ],
                [
                    0.25,
                    1.08 + S
                ],
                [
                    -0.2,
                    1.08 + S
                ]
            ]),
            c: W.scarf,
            o: {
                shadow: 0.6
            }
        });
        parts.push({
            f: (g)=>{
                g.save();
                g.fillStyle = rgba(PAL.ink, 0.85);
                g.beginPath();
                g.arc(x + 0.2 * d, y + hy - 0.02, 0.035, 0, 7);
                g.fill();
                g.fillStyle = rgba(PAL.cinnabar, 0.35);
                g.beginPath();
                g.arc(x + 0.15 * d, y + hy - 0.12, 0.05, 0, 7);
                g.fill();
                g.restore();
            }
        });
        parts.push(W.hat === 'straw' ? {
            p: [
                [
                    x - 0.56,
                    y + hy + 0.1
                ],
                [
                    x + 0.56,
                    y + hy + 0.1
                ],
                [
                    x + 0.06,
                    y + hy + 0.52
                ],
                [
                    x - 0.06,
                    y + hy + 0.52
                ]
            ],
            c: mix(PAL.gamboge, PAL.ochre, 0.45),
            o: {
                shadow: 0.9
            }
        } : {
            p: [
                ...arc(x + 0.02 * d, y + hy + 0.02, 0.34, 0.33, 0.12 * Math.PI, 0.98 * Math.PI, 14)
            ],
            c: W.cap || hair,
            o: {
                shadow: 0.7
            }
        });
    };
    if (v === 0) rider(-2.72, 0.95, -1, {
        coat: mix(PAL.cinnabar, PAL.cream, 0.18),
        pants: tone(PAL.waterDeep, 0.7),
        scarf: PAL.gamboge,
        hat: 'straw'
    });
    if (v === 1) rider(-2.72, 0.95, -1, {
        coat: mix(PAL.gamboge, PAL.cream, 0.15),
        pants: tone(PAL.jade, 0.75),
        scarf: PAL.cinnabar,
        cap: PAL.jade
    });
    if (v === 3) rider(2.3, 0.9, -1, {
        coat: mix(PAL.waterDeep, PAL.cream, 0.12),
        pants: mix(PAL.ink, PAL.stone, 0.4),
        scarf: PAL.cream,
        hat: 'straw',
        stand: true
    });
    if (v !== 2) {
        const lx = v === 3 ? -1.75 : -1.95;
        const ly = v === 3 ? 1.85 : 2.05;
        parts.push({
            p: R(lx - 0.02, ly + 0.2, lx + 0.02, v === 3 ? 2.3 : 2.5),
            c: PAL.ink
        });
        parts.push({
            p: ngon(lx, ly, 0.2, 14).map(([x, y])=>[
                    x,
                    ly + (y - ly) * 1.2
                ]),
            c: mix(PAL.cinnabar, PAL.ink, 0.18)
        });
        parts.push({
            f: (g)=>{
                g.save();
                g.strokeStyle = mix(PAL.cinnabar, PAL.ink, 0.5);
                g.lineWidth = 0.025;
                for (const k of [
                    -0.5,
                    0,
                    0.5
                ]){
                    g.beginPath();
                    g.ellipse(lx, ly, Math.abs(k) * 0.2 + 0.001, 0.22, 0, 0, Math.PI * 2);
                    g.stroke();
                }
                g.restore();
            }
        });
        for (const e of [
            1,
            -1
        ])parts.push({
            p: R(lx - 0.12, ly + e * 0.22 - 0.035, lx + 0.12, ly + e * 0.22 + 0.035),
            c: PAL.ochre
        });
    }
    const out = {
        w: 2 * L + 1.0,
        h: 3.6,
        parts,
        holes,
        ppu: 40,
        sx: 0.86
    };
    if (v === 2) Object.assign(out, {
        back: {
            w: out.w,
            h: out.h,
            parts: [
                {
                    p: R(-1.84, 1.1, 1.64, 2.2),
                    c: mix(PAL.lampLight, PAL.cream, 0.25)
                },
                {
                    f: (g)=>{
                        g.save();
                        g.fillStyle = rgba(PAL.pillar, 0.55);
                        for (const x of [
                            -1.05,
                            0.95
                        ]){
                            g.beginPath();
                            g.arc(x, 1.78, 0.15, 0, 7);
                            g.fill();
                            g.fillRect(x - 0.2, 1.1, 0.4, 0.55);
                        }
                        g.restore();
                    }
                }
            ],
            holes: []
        },
        backDz: 0.07,
        backDim: 1,
        backGlow: 0.42
    });
    return out;
}
function craneDef(PAL) {
    const ink = '#26231f', white = tone(PAL.cream, 1.06), red = PAL.cinnabar, parts = [];
    const ellP = (cx, cy, rx, ry, rot, n = 20)=>Array.from({
            length: n
        }, (_, i)=>{
            const a = i / n * Math.PI * 2, x = rx * Math.cos(a), y = ry * Math.sin(a);
            return [
                cx + x * Math.cos(rot) - y * Math.sin(rot),
                cy + x * Math.sin(rot) + y * Math.cos(rot)
            ];
        });
    parts.push({
        p: [
            R(-0.13, 0, -0.07, 1.08),
            R(0.05, 0, 0.11, 1.0),
            [
                [
                    -0.2,
                    0
                ],
                [
                    -0.02,
                    0
                ],
                [
                    -0.1,
                    0.05
                ]
            ],
            [
                [
                    0.02,
                    0
                ],
                [
                    0.22,
                    0
                ],
                [
                    0.08,
                    0.05
                ]
            ]
        ],
        c: tone(ink, 1.5)
    });
    parts.push({
        p: [
            [
                -0.42,
                1.42
            ],
            [
                -0.98,
                1.2
            ],
            [
                -1.05,
                0.98
            ],
            [
                -0.86,
                1.06
            ],
            [
                -0.92,
                0.9
            ],
            [
                -0.66,
                1.08
            ],
            [
                -0.4,
                1.2
            ]
        ],
        c: ink
    });
    parts.push({
        p: ellP(-0.02, 1.36, 0.6, 0.33, -0.12),
        c: white
    });
    {
        const L = [], Rr = [];
        for(let i = 0; i <= 12; i++){
            const t = i / 12, x = 0.32 + 0.22 * t + 0.1 * Math.sin(t * Math.PI * 1.6), y = 1.5 + 0.98 * t, w = 0.1 - 0.035 * t;
            L.push([
                x - w,
                y
            ]);
            Rr.push([
                x + w,
                y
            ]);
        }
        parts.push({
            p: [
                ...L,
                ...Rr.reverse()
            ],
            c: ink
        });
    }
    parts.push({
        p: ellP(0.6, 2.52, 0.13, 0.1, 0.1, 14),
        c: white
    });
    parts.push({
        p: ellP(0.57, 2.61, 0.07, 0.045, 0.1, 10),
        c: red
    });
    parts.push({
        p: [
            [
                0.7,
                2.56
            ],
            [
                1.06,
                2.47
            ],
            [
                0.7,
                2.48
            ]
        ],
        c: tone(PAL.ochre, 0.9)
    });
    parts.push({
        f: (g)=>{
            g.save();
            g.strokeStyle = tone(white, 0.72);
            g.lineWidth = 0.035;
            for (const [a, b] of [
                [
                    -0.45,
                    0.25
                ],
                [
                    -0.3,
                    0.32
                ]
            ]){
                g.beginPath();
                g.moveTo(a, 1.3);
                g.quadraticCurveTo(0, 1.25 + b * 0.3, 0.4, 1.42);
                g.stroke();
            }
            g.fillStyle = ink;
            g.beginPath();
            g.arc(0.63, 2.53, 0.022, 0, Math.PI * 2);
            g.fill();
            g.restore();
        }
    });
    return {
        w: 2.4,
        h: 2.8,
        parts,
        holes: [],
        ppu: 64
    };
}
function plumDef(PAL, v, rnd) {
    const bark = tone(mix(PAL.pillar, PAL.ink, 0.55), 0.9), parts = [];
    const limb = (pts, w0, w1)=>{
        const L = [], Rr = [];
        pts.forEach(([x, y], i)=>{
            const t = i / (pts.length - 1), w = w0 + (w1 - w0) * t, [nx, ny] = (()=>{
                const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
                return [
                    -dy / l,
                    dx / l
                ];
            })();
            L.push([
                x + nx * w,
                y + ny * w
            ]);
            Rr.push([
                x - nx * w,
                y - ny * w
            ]);
        });
        return [
            ...L,
            ...Rr.reverse()
        ];
    };
    const trunk = [
        [
            0,
            0
        ],
        [
            0.25,
            0.8
        ],
        [
            -0.1,
            1.6
        ],
        [
            0.35,
            2.4
        ],
        [
            0.1,
            3.1
        ],
        [
            0.6,
            3.8
        ]
    ];
    parts.push({
        p: [
            limb(trunk, 0.32, 0.1),
            limb([
                [
                    0.0,
                    1.7
                ],
                [
                    -0.7,
                    2.3
                ],
                [
                    -1.3,
                    2.4
                ],
                [
                    -1.7,
                    3.0
                ]
            ], 0.13, 0.04),
            limb([
                [
                    0.3,
                    2.5
                ],
                [
                    1.1,
                    2.9
                ],
                [
                    1.5,
                    3.6
                ],
                [
                    2.0,
                    3.8
                ]
            ], 0.12, 0.035),
            limb([
                [
                    0.5,
                    3.6
                ],
                [
                    0.2,
                    4.3
                ],
                [
                    0.45,
                    4.9
                ]
            ], 0.08, 0.03),
            limb([
                [
                    -1.2,
                    2.4
                ],
                [
                    -1.5,
                    2.0
                ]
            ], 0.05, 0.025)
        ],
        c: bark
    });
    const leaves = [];
    for(let i = 0; i < 26; i++){
        const tip = [
            [
                -1.7,
                3.0
            ],
            [
                2.0,
                3.8
            ],
            [
                0.45,
                4.9
            ],
            [
                -1.3,
                2.4
            ],
            [
                1.3,
                3.2
            ],
            [
                0.2,
                4.3
            ]
        ][i % 6];
        leaves.push(ngon(tip[0] + (rnd() - 0.5) * 1.0, tip[1] + (rnd() - 0.3) * 0.7, 0.13 + rnd() * 0.07, 7, rnd()));
    }
    parts.push({
        p: leaves.filter((_, i)=>i % 3 !== 0),
        c: mix(PAL.gamboge, PAL.moss, 0.45)
    });
    parts.push({
        p: leaves.filter((_, i)=>i % 3 === 0),
        c: mix(PAL.ochre, PAL.gamboge, 0.4)
    });
    parts.push({
        f: (g)=>{
            g.save();
            g.strokeStyle = tone(bark, 0.6);
            g.lineWidth = 0.04;
            for (const [x, y] of [
                [
                    0.1,
                    0.5
                ],
                [
                    0.05,
                    1.3
                ],
                [
                    0.25,
                    2.1
                ],
                [
                    0.3,
                    2.9
                ]
            ]){
                g.beginPath();
                g.moveTo(x - 0.12, y);
                g.quadraticCurveTo(x, y + 0.12, x + 0.12, y + 0.02);
                g.stroke();
            }
            g.restore();
        }
    });
    return {
        w: 4.4,
        h: 5.3,
        parts,
        holes: [],
        ppu: 40
    };
}
const DEFS = {
    crane: craneDef,
    plum: plumDef,
    pavilion: pavilionDef,
    stoneLantern: stoneLanternDef,
    stele: steleDef,
    paifang: paifangDef,
    teahouse: teahouseDef,
    gardenWall: gardenWallDef,
    boat: boatDef
};
function bounds(def) {
    let xm = 0, ym = 0;
    for (const pt of def.parts)if (pt.p) for (const poly of polys(pt.p))for (const [x, y] of poly){
        xm = Math.max(xm, Math.abs(x));
        ym = Math.max(ym, y);
    }
    return {
        xm,
        ym
    };
}
function scaleDef(def, k) {
    const sx = def.sx || 1;
    const sp = (p)=>p.map(([x, y])=>[
                x * k * sx,
                y * k
            ]);
    const { xm, ym } = bounds(def);
    return {
        ...def,
        w: 2 * xm * k * sx + 0.3,
        h: ym * k + 0.15,
        k,
        sx,
        parts: def.parts.map((pt)=>pt.p ? {
                ...pt,
                p: polys(pt.p).map(sp)
            } : pt),
        holes: def.holes.map(sp)
    };
}
function bandShade(g, poly, color) {
    const xs = poly.map((p)=>p[0]), ys = poly.map((p)=>p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const w = x1 - x0, h = y1 - y0;
    if (w * h < BAND.minArea) return;
    g.save();
    g.beginPath();
    tracePoly(g, poly);
    g.clip();
    const k = lum(color) < BAND.dark ? BAND.darkK : 1;
    g.fillStyle = rgba(BAND.lit, BAND.topA * k);
    g.fillRect(x0, y1 - h * BAND.top, w, h * BAND.top);
    g.fillStyle = rgba(BAND.shade, BAND.botA);
    g.fillRect(x0, y0, w, h * BAND.bot);
    g.fillStyle = rgba(BAND.shade, BAND.rightA);
    g.fillRect(x1 - w * BAND.right, y0, w * BAND.right, h);
    g.restore();
}
function cardOf(def, name, seed) {
    const touches = (h)=>Math.min(...h.map((p)=>p[1])) <= NOTCH_Y;
    const notches = def.holes.filter(touches);
    const holes = def.holes.filter((h)=>!touches(h));
    const draw = (g)=>{
        for (const pt of def.parts)if (pt.p) for (const poly of pt.p){
            g.beginPath();
            tracePoly(g, poly);
            g.fill();
        }
        g.save();
        g.globalCompositeOperation = 'destination-out';
        for (const h of notches){
            g.beginPath();
            tracePoly(g, h.map(([x, y])=>[
                    x,
                    y <= NOTCH_Y ? -1 : y
                ]));
            g.fill();
        }
        g.restore();
    };
    const res = Math.max(28, Math.min(90, 640 / Math.max(def.w, def.h)));
    const pts = trace(draw, {
        w: def.w,
        h: def.h,
        res,
        simplify: 0.7,
        name
    }).pts;
    const paint = (P)=>{
        const rnd = P2.rng(seed);
        for (const pt of def.parts){
            if (pt.f) {
                P.g.save();
                P.g.scale(def.k * def.sx, def.k);
                pt.f(P.g, rnd);
                P.g.restore();
                continue;
            }
            P.layer((mg)=>{
                for (const poly of pt.p){
                    mg.beginPath();
                    tracePoly(mg, poly);
                    mg.fill();
                }
            }, pt.c, {
                ...LAYER,
                ...pt.o || {}
            });
            if (!pt.o || pt.o.band !== false) for (const poly of pt.p)bandShade(P.g, poly, pt.c);
        }
        if (def.stone) P.marks('dot', {
            color: '#2a2622',
            alpha: 0.16,
            size: 0.02,
            density: 0.9
        });
        P.marks('dot', {
            color: '#2a1608',
            alpha: 0.08,
            size: 0.02,
            density: 0.3
        });
        P.innerShade(BAND.shade, {
            alpha: INNER.alpha,
            blurPx: INNER.blurPx
        });
    };
    return {
        pts,
        paint,
        holes: holes.length ? holes : null,
        ppu: def.ppu
    };
}
export function build3c(PAL, kind, v) {
    const rnd = P2.rng(700 + v * 13 + kind.length);
    const raw = DEFS[kind](PAL, v, rnd);
    const k = HEIGHT3C[kind][v] / bounds(raw).ym;
    const front = cardOf(scaleDef(raw, k), `${kind}-${v}`, 800 + v);
    const out = {
        front,
        k,
        span: raw.span
    };
    if (raw.back) out.back = {
        ...cardOf(scaleDef({
            ...raw.back,
            ppu: raw.ppu,
            sx: raw.sx
        }, k), `${kind}-${v}-b`, 850 + v),
        dz: (raw.backDz ?? 0.9) * k,
        dim: raw.backDim ?? 0.86,
        glow: raw.backGlow || 0,
        glowColor: LAMP_GLOW.color
    };
    return out;
}
