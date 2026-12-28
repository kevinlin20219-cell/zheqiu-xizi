import * as THREE from 'three';
import { makeCard, paperMaterial } from 'papercraft/lib/paperkit-3d.js';
import { rng, rgba } from 'papercraft/lib/paperkit-2d.js';
import { mix, tone, stoneOf } from './build3c.js';
export const ARCH3D = [
    {
        name: '苏堤桥',
        span: 14,
        rise: 4.3,
        archW: 7.4,
        archH: 3.55,
        panel: 'frame',
        prints: [
            'frame',
            'cloud',
            'bars'
        ]
    },
    {
        name: '断桥',
        span: 14,
        rise: 3.3,
        archW: 7.6,
        archH: 2.55,
        panel: 'lozenge',
        stele: true
    },
    {
        name: '西泠桥',
        span: 33.7,
        rise: 6.0,
        archW: 12.4,
        archH: 5.4,
        panel: 'double'
    }
];
export const SLAB3D = [
    {
        name: '长桥',
        span: 9,
        rise: 1.9,
        piers: 2
    },
    {
        name: '长桥·三孔',
        span: 12.5,
        rise: 1.9,
        piers: 3
    }
];
export const DECK_W = 7.2;
export const THICK = 0.08;
const EDGE3D = {
    edgeWidth: 0,
    edgeColor: '#4a2e1c',
    keyline: true,
    ink: '#3a291c'
};
const EDGE = 0.12;
const PANELS = 3;
const LEAN = -7;
const SIDE_OUT = 0.1;
const BACK = {
    lift: 1.15,
    cool: 0
};
const RAIL = {
    flatUp: 0.1,
    h: 1.3,
    post: 0.46,
    postK: 0.03,
    postUp: 0.36,
    cap: 0.58,
    capH: 0.18,
    bud: 0.24,
    gap: 2.4,
    gapK: 0.6
};
const DRUM = {
    r: 0.66,
    base: 0.44,
    inset: 0.2,
    tail: 0.16,
    rim: 0.13
};
const COURSE = {
    h: 0.46,
    len: 1.25,
    joint: 0.06,
    tones: [
        0.9,
        1.0,
        1.08
    ]
};
const VOUSSOIR = {
    w: 0.5,
    n: 11,
    joint: 0.1,
    tone: 1.14
};
const MOSS = {
    h: 0.2,
    jag: 0.22,
    dark: 0.5
};
const WATERLINE = {
    h: 0.06,
    tone: 0.8,
    face: 0.35
};
const INK_RIM = {
    w: 0.06,
    alpha: 0.9
};
const BACKING = {
    grow: 0.1,
    back: 0.14
};
const VAULT = {
    inset: 0.3,
    back: 0.42,
    tone: [
        1.5,
        1.0
    ],
    joint: 2.1,
    course: 0.62,
    bounce: 0.34,
    open: [
        0.93,
        0.72
    ]
};
const DECK = {
    slab: [
        0.9,
        1.4
    ],
    joint: 0.06,
    ink: 0.2,
    cool: 0.55,
    curb: 0.5,
    road: 1.7,
    tones: [
        0.86,
        0.95
    ],
    pave: 0.85,
    roadPave: 0.4,
    flatTones: [
        0.84,
        0.91,
        0.99
    ],
    tread: 0.95
};
const SLAB = {
    pier: 1.35,
    railH: 0.8,
    gapK: 0.82,
    slabs: 3,
    noseTone: 1.14,
    capK: 1.1,
    capH: 0.16,
    ramp: 3.4,
    endTone: 0.7
};
const STONE = {
    cool: 0,
    deck: 1.12
};
const WATERPATCH = {
    k: 0.55,
    ring: 0.065,
    rings: 3,
    core: 0.45,
    light: 1.18,
    deep: 0.35,
    alpha: 0.34,
    soft: 8,
    wave: 0.16,
    lines: 5,
    out: 0.55,
    side: 2.6,
    ppu: 40
};
const STELE = {
    w: 1.9,
    h: 3.4,
    base: 0.5,
    cap: 0.42,
    off: 4.2,
    side: 1.9,
    cols: 3,
    colGap: 0.42,
    stroke: 0.08
};
const PRINT = {
    ppu: 36,
    effects: 1,
    lakePpu: 26
};
export const LAKE_Q = {
    ppu: PRINT.lakePpu
};
export const stoneFace = (PAL)=>mix(PAL.qingshi, PAL.jade, STONE.cool);
const stoneDeck = (PAL)=>tone(stoneFace(PAL), STONE.deck);
export const stoneJoint = (PAL)=>mix(mix(stoneFace(PAL), PAL.tile, 0.5), PAL.ink, 0.4);
export const stoneWarm = (PAL)=>mix(stoneFace(PAL), PAL.cream, 0.32);
export const mossOf = (PAL)=>mix(PAL.evergreen, PAL.moss, 0.35);
const backingOf = (PAL)=>mix(PAL.ink, stoneFace(PAL), 0.34);
const vaultOf = (PAL)=>mix(mix(PAL.tile, PAL.jade, 0.35), PAL.ink, 0.45);
const smooth01 = (a, b, x)=>{
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
};
const D2R = Math.PI / 180;
const poly = (g, pts)=>{
    g.moveTo(pts[0][0], pts[0][1]);
    for(let i = 1; i < pts.length; i++)g.lineTo(pts[i][0], pts[i][1]);
    g.closePath();
};
function deckLine(span, rise) {
    const hs = span / 2;
    const d = hs / PANELS;
    const yAt = (u)=>rise * (1 - (u / hs) ** 2);
    const segs = [];
    for(let k = 0; k < PANELS; k++){
        const uo = hs - k * d;
        const ui = hs - (k + 1) * d;
        const a = Math.atan2(yAt(ui) - yAt(uo), d);
        segs.push({
            a,
            L: d / Math.cos(a) + (k === PANELS - 1 ? THICK : 0),
            u0: uo,
            u1: ui,
            y0: yAt(uo),
            y1: yAt(ui)
        });
    }
    const deckH = (u)=>{
        u = Math.abs(u);
        if (u >= hs) return 0;
        const s = segs[Math.min(PANELS - 1, Math.floor((hs - u) / d))];
        return s.y0 + (s.y1 - s.y0) * ((s.u0 - u) / d);
    };
    return {
        hs,
        segs,
        deckH
    };
}
function railSpec(hs) {
    const k = Math.max(1, RAIL.postK * 2 * hs / RAIL.post);
    return {
        post: RAIL.post * k,
        cap: RAIL.cap * k,
        capH: RAIL.capH * k,
        bud: RAIL.bud * k,
        postUp: RAIL.postUp * Math.sqrt(k),
        gap: RAIL.gap * (1 + (k - 1) * RAIL.gapK)
    };
}
function railTop(deckH, hs, railH, { drum = true, bud = true, flat = false } = {}) {
    const pts = [];
    const RS0 = railSpec(hs);
    const RS = {
        ...RS0,
        ...bud ? {} : {
            bud: 0
        },
        ...flat ? {
            postUp: RAIL.flatUp,
            cap: RS0.post,
            capH: 0.02,
            bud: 0
        } : {}
    };
    const nPost = Math.max(2, Math.round(2 * hs / RS.gap));
    const posts = Array.from({
        length: nPost + 1
    }, (_, i)=>-hs + 2 * hs * i / nPost);
    const top = (x)=>deckH(x) + railH;
    const hw = RS.post / 2;
    const cw = RS.cap / 2;
    const none = drum === 'none';
    const R = DRUM.r * (drum === true ? 1 : 0.75);
    const cx = hs + hw + DRUM.inset + R;
    const cy = DRUM.base + R;
    const ext = none ? hs + hw : cx + R + DRUM.tail;
    const endCap = (s)=>{
        if (none) return [
            [
                s * ext,
                0.02
            ]
        ];
        const out = [];
        out.push([
            s * (hs + hw),
            Math.min(top(s * hs), cy + R * 0.7)
        ]);
        for(let i = 0; i <= 14; i++){
            const a = Math.PI * 0.75 - Math.PI * 1.1 * i / 14;
            out.push([
                s * (cx + Math.cos(a) * R),
                cy + Math.sin(a) * R
            ]);
        }
        out.push([
            s * (cx + R + DRUM.tail),
            DRUM.base
        ]);
        out.push([
            s * ext,
            0.02
        ]);
        return out;
    };
    const postPts = (px)=>{
        const y = top(px) + RS.postUp;
        const bud = Array.from({
            length: 9
        }, (_, i)=>{
            const a = Math.PI * i / 8;
            return [
                px + Math.cos(a) * hw * 0.82,
                y + RS.capH + Math.sin(a) * RS.bud
            ];
        });
        return [
            [
                px + hw,
                top(px + hw)
            ],
            [
                px + hw,
                y
            ],
            [
                px + cw,
                y
            ],
            [
                px + cw,
                y + RS.capH
            ],
            ...bud,
            [
                px - cw,
                y + RS.capH
            ],
            [
                px - cw,
                y
            ],
            [
                px - hw,
                y
            ],
            [
                px - hw,
                top(px - hw)
            ]
        ];
    };
    pts.push(...endCap(1).reverse());
    for(let i = posts.length - 1; i >= 0; i--){
        if (i < posts.length - 1) {
            const nx = posts[i + 1] - hw;
            const px = posts[i] + hw;
            for(let k = 1; k < 8; k++){
                const x = nx - (nx - px) * (k / 8);
                pts.push([
                    x,
                    top(x)
                ]);
            }
        }
        pts.push(...postPts(posts[i]));
    }
    pts.push(...endCap(-1));
    return {
        pts,
        ext,
        posts,
        drum: none ? null : {
            cx,
            cy,
            r: R
        },
        RS
    };
}
function sideOutline(bottom, rail) {
    return [
        [
            -rail.ext,
            0
        ],
        ...bottom,
        [
            rail.ext,
            0
        ],
        ...rail.pts.slice(1, -1)
    ];
}
function archBottom(arch, grow = 0) {
    const aw = arch.w / 2 - grow;
    const ah = arch.h - grow;
    const out = [
        [
            -aw,
            0
        ]
    ];
    for(let i = 1; i < 24; i++){
        const a = Math.PI - Math.PI * i / 24;
        out.push([
            Math.cos(a) * aw,
            Math.sin(a) * ah
        ]);
    }
    out.push([
        aw,
        0
    ]);
    return out;
}
function paintSide(PAL, { deckH, hs, arch, railH, rail, outline, panel = 'frame', seed, piers = null, lift = 1, cool = 0, pierW = SLAB.pier, capY = null, moss = true, railC = null, coping = 0 }) {
    const T = (c)=>tone(mix(c, PAL.stone, -cool), lift);
    const face = T(stoneFace(PAL));
    const joint = T(stoneJoint(PAL));
    const deck = T(stoneDeck(PAL));
    const warm = T(railC ? railC(PAL) : stoneWarm(PAL));
    return (P)=>{
        const { box } = P;
        const r = rng(seed);
        const H = box.y1;
        P.fill(joint);
        const blocks = COURSE.tones.map(()=>[]);
        let row = 0;
        for(let y = 0; y < H; y += COURSE.h, row++){
            let x = box.x0 - row % 2 * COURSE.len * 0.5 - r() * 0.3;
            while(x < box.x1){
                const w = COURSE.len * (0.75 + r() * 0.5);
                blocks[Math.floor(r() * blocks.length)].push([
                    x + COURSE.joint / 2,
                    y + COURSE.joint / 2,
                    w - COURSE.joint,
                    COURSE.h - COURSE.joint
                ]);
                x += w;
            }
        }
        blocks.forEach((list, k)=>P.layer((g)=>{
                g.beginPath();
                for (const [x, y, w, h] of list)g.rect(x, y, w, h);
                g.fill();
            }, tone(face, COURSE.tones[k]), {
                lip: 0.7,
                shadow: 0.8,
                depth: 0.6
            }));
        const mh = H * MOSS.h;
        const mossPath = (g, top, k)=>{
            g.beginPath();
            g.moveTo(box.x0 - 1, -1);
            for(let x = box.x0 - 1; x <= box.x1 + 1; x += 0.35)g.lineTo(x, top * k + (r() - 0.5) * MOSS.jag * 2);
            g.lineTo(box.x1 + 1, -1);
            g.closePath();
            g.fill();
        };
        if (moss) P.layer((g)=>mossPath(g, mh, 1), mix(mossOf(PAL), face, 0.25), {
            lip: 0.5,
            shadow: 0.6,
            depth: 0.5
        });
        if (moss) P.layer((g)=>mossPath(g, mh, MOSS.dark), tone(mossOf(PAL), 0.78), {
            lip: 0.3,
            shadow: 0.5,
            depth: 0.4
        });
        P.layer((g)=>{
            g.fillRect(box.x0 - 1, -1, box.w + 2, H * WATERLINE.h + 1);
        }, tone(mix(joint, face, WATERLINE.face), WATERLINE.tone), {
            lip: 0,
            shadow: 0.4,
            depth: 0.3
        });
        if (arch) {
            const aw = arch.w / 2;
            P.draw((g)=>{
                g.fillStyle = joint;
                g.beginPath();
                g.ellipse(0, 0, aw + VOUSSOIR.w + 0.06, arch.h + VOUSSOIR.w + 0.06, 0, 0, Math.PI);
                g.fill();
            });
            P.layer((g)=>{
                for(let i = 0; i < VOUSSOIR.n; i++){
                    const a0 = Math.PI - Math.PI * i / VOUSSOIR.n - VOUSSOIR.joint / 2 / Math.max(aw, arch.h);
                    const a1 = Math.PI - Math.PI * (i + 1) / VOUSSOIR.n + VOUSSOIR.joint / 2 / Math.max(aw, arch.h);
                    const q = [];
                    for(let t = 0; t <= 4; t++){
                        const a = a0 + (a1 - a0) * t / 4;
                        q.push([
                            Math.cos(a) * aw,
                            Math.sin(a) * arch.h
                        ]);
                    }
                    for(let t = 4; t >= 0; t--){
                        const a = a0 + (a1 - a0) * t / 4;
                        q.push([
                            Math.cos(a) * (aw + VOUSSOIR.w),
                            Math.sin(a) * (arch.h + VOUSSOIR.w)
                        ]);
                    }
                    g.beginPath();
                    poly(g, q);
                    g.fill();
                }
            }, tone(face, VOUSSOIR.tone), {
                lip: 0.9,
                shadow: 0.9,
                depth: 0.8
            });
        }
        if (piers) {
            P.layer((g)=>{
                g.beginPath();
                for (const px of piers){
                    g.rect(px - pierW / 2, -1, pierW, deckH(px) + 1);
                    g.moveTo(px - pierW / 2, 0);
                    g.lineTo(px, -0.0);
                }
                g.fill();
            }, tone(face, 1.1), {
                lip: 0.8,
                shadow: 0.8,
                depth: 0.7
            });
            P.layer((g)=>{
                g.beginPath();
                for (const px of capY ? piers : piers.slice(1, -1))g.rect(px - pierW * SLAB.capK / 2, capY ? capY(px) : deckH(px) * SLAB.gapK - SLAB.capH, pierW * SLAB.capK, SLAB.capH);
                g.fill();
            }, tone(face, 1.18), {
                lip: 0.9,
                shadow: 0.9,
                depth: 0.8
            });
        }
        const deckLinePath = (g, y0f)=>{
            g.beginPath();
            for(let i = 0; i <= 80; i++){
                const x = -hs + 2 * hs * i / 80;
                const y = y0f(x);
                if (i) g.lineTo(x, y);
                else g.moveTo(x, y);
            }
        };
        P.layer((g)=>{
            deckLinePath(g, (x)=>deckH(x) + 0.02);
            for(let i = 80; i >= 0; i--){
                const x = -hs + 2 * hs * i / 80;
                g.lineTo(x, deckH(x) + railH + 0.05);
            }
            g.closePath();
            g.fill();
        }, railC ? warm : tone(deck, 0.98), {
            lip: 0.6,
            shadow: 0.9,
            depth: 0.7
        });
        if (coping) P.layer((g)=>{
            deckLinePath(g, (x)=>deckH(x) + railH - coping);
            for(let i = 80; i >= 0; i--){
                const x = -hs + 2 * hs * i / 80;
                g.lineTo(x, deckH(x) + railH + 0.05);
            }
            g.closePath();
            g.fill();
        }, tone(warm, 1.3), {
            lip: 0.8,
            shadow: 0.9,
            depth: 0.6
        });
        const n = rail.posts.length - 1;
        P.layer((g)=>{
            for(let i = 0; i < n; i++){
                const x0 = rail.posts[i] + rail.RS.post * 0.5 + 0.18;
                const x1 = rail.posts[i + 1] - rail.RS.post * 0.5 - 0.18;
                const ya = (x)=>deckH(x) + railH * 0.2;
                const yb = (x)=>deckH(x) + railH * 0.78;
                g.beginPath();
                g.moveTo(x0, ya(x0));
                g.lineTo(x1, ya(x1));
                g.lineTo(x1, yb(x1));
                g.lineTo(x0, yb(x0));
                g.closePath();
                g.fill();
            }
        }, tone(face, 0.86), {
            lip: 0.4,
            shadow: 0.5,
            depth: 0.5,
            light: [
                0.55,
                -0.83
            ]
        });
        P.draw((g)=>{
            g.strokeStyle = joint;
            g.globalAlpha = 0.85;
            g.lineWidth = 0.1;
            for(let i = 0; i < n; i++){
                const xm = (rail.posts[i] + rail.posts[i + 1]) / 2;
                const ym = deckH(xm) + railH * 0.49;
                const w = (rail.posts[i + 1] - rail.posts[i] - rail.RS.post) / 2 - 0.4;
                const h = railH * 0.25;
                if (panel === 'lozenge') {
                    g.beginPath();
                    poly(g, [
                        [
                            xm - w * 0.6,
                            ym
                        ],
                        [
                            xm,
                            ym + h
                        ],
                        [
                            xm + w * 0.6,
                            ym
                        ],
                        [
                            xm,
                            ym - h
                        ]
                    ]);
                    g.stroke();
                }
                if (panel === 'double') {
                    g.strokeRect(xm - w + 0.15, ym - h * 0.85, 2 * w - 0.3, h * 1.7);
                }
                if (panel === 'cloud') {
                    for (const sx of [
                        -1,
                        1
                    ]){
                        g.beginPath();
                        for(let t = 0; t <= 30; t++){
                            const a = sx * (Math.PI * (t / 30) * 2.2);
                            const rr = h * (1.1 - t / 30 * 0.8);
                            const x = xm + sx * w * 0.32 + Math.cos(a) * rr * sx;
                            const y = ym + Math.sin(a) * rr;
                            if (t) g.lineTo(x, y);
                            else g.moveTo(x, y);
                        }
                        g.stroke();
                    }
                    g.beginPath();
                    g.moveTo(xm - w * 0.32, ym - h * 1.1);
                    g.lineTo(xm + w * 0.32, ym - h * 1.1);
                    g.stroke();
                }
                if (panel === 'bars') {
                    g.fillStyle = joint;
                    for (const f of [
                        -0.5,
                        0,
                        0.5
                    ])g.fillRect(xm + f * w - 0.09, ym - h * 1.3, 0.18, h * 2.6);
                }
            }
        });
        P.layer((g)=>{
            g.beginPath();
            for (const px of rail.posts){
                const y0 = deckH(px) - 0.05;
                const y1 = deckH(px) + railH + rail.RS.postUp;
                g.rect(px - rail.RS.post / 2, y0, rail.RS.post, y1 - y0);
            }
            g.fill();
        }, tone(face, 1.08), {
            lip: 0.9,
            shadow: 1,
            depth: 0.8
        });
        P.layer((g)=>{
            g.beginPath();
            for (const px of rail.posts){
                const y = deckH(px) + railH + rail.RS.postUp;
                g.rect(px - rail.RS.cap / 2, y, rail.RS.cap, rail.RS.capH);
                g.moveTo(px + rail.RS.post * 0.41, y + rail.RS.capH);
                g.ellipse(px, y + rail.RS.capH, rail.RS.post * 0.41, rail.RS.bud, 0, 0, Math.PI);
            }
            g.fill();
        }, warm, {
            lip: 0.9,
            shadow: 0.8,
            depth: 0.7
        });
        const D = rail.drum;
        if (D) for (const s of [
            1,
            -1
        ]){
            P.layer((g)=>{
                g.beginPath();
                g.arc(s * D.cx, D.cy, D.r, 0, Math.PI * 2);
                g.fill();
                g.fillRect(s > 0 ? D.cx - D.r : -D.cx - D.r - DRUM.tail, 0, D.r * 2 + DRUM.tail, DRUM.base);
            }, warm, {
                lip: 1,
                shadow: 1,
                depth: 0.9
            });
            P.layer((g)=>{
                g.beginPath();
                g.arc(s * D.cx, D.cy, D.r - DRUM.rim, 0, Math.PI * 2);
                g.fill();
            }, tone(warm, 0.9), {
                lip: 0.3,
                shadow: 0.6,
                depth: 0.5,
                light: [
                    0.55,
                    -0.83
                ]
            });
            P.layer((g)=>{
                const bw = D.r * 2 + DRUM.tail - 0.24;
                g.fillRect(s > 0 ? D.cx - D.r + 0.12 : -D.cx - D.r - DRUM.tail + 0.12, 0.1, bw, DRUM.base - 0.2);
            }, tone(warm, 0.88), {
                lip: 0.3,
                shadow: 0.5,
                depth: 0.4,
                light: [
                    0.55,
                    -0.83
                ]
            });
            P.draw((g)=>{
                g.strokeStyle = joint;
                g.globalAlpha = 0.75;
                g.lineWidth = 0.06;
                for (const k of [
                    0,
                    0.13
                ]){
                    g.beginPath();
                    for(let t = 0; t <= 60; t++){
                        const a = s * (Math.PI * 0.5 + t / 60 * Math.PI * 2.6);
                        const rr = (D.r - DRUM.rim) * (0.86 - k - t / 60 * (0.6 - k));
                        const x = s * D.cx + Math.cos(a) * rr;
                        const y = D.cy + Math.sin(a) * rr;
                        if (t) g.lineTo(x, y);
                        else g.moveTo(x, y);
                    }
                    g.stroke();
                }
                g.fillStyle = joint;
                g.beginPath();
                g.arc(s * D.cx, D.cy, D.r * 0.11, 0, Math.PI * 2);
                g.fill();
                g.strokeStyle = '#fff6e4';
                g.globalAlpha = 0.45;
                g.lineWidth = 0.05;
                g.beginPath();
                g.arc(s * D.cx, D.cy, D.r * 0.82, Math.PI * 0.55, Math.PI * 0.95);
                g.stroke();
            });
        }
        P.draw((g)=>{
            g.strokeStyle = backingOf(PAL);
            g.globalAlpha = INK_RIM.alpha;
            g.lineWidth = INK_RIM.w * 2;
            g.lineJoin = 'round';
            g.beginPath();
            poly(g, outline);
            g.stroke();
        });
    };
}
const DECK2 = {
    ink: 0.58,
    tones: [
        0.74,
        0.82,
        0.9
    ],
    moss: 0.55,
    stain: 0.82,
    lip: 0.35,
    pave: 0.5,
    leaves: [
        0.3,
        0.34
    ],
    piles: [
        0.6,
        30,
        1.7
    ]
};
function paintDeck(PAL, seed, road = true, rich = false, steps = false) {
    const c = mix(stoneDeck(PAL), PAL.page, road ? DECK.roadPave : rich ? rich === true ? DECK2.pave : rich : DECK.pave);
    return (P)=>{
        const { box } = P;
        const r = rng(seed);
        P.fill(mix(mix(c, PAL.tile, DECK.cool), PAL.ink, rich ? DECK2.ink : DECK.ink));
        const TONES = rich ? DECK2.tones : road ? DECK.tones : DECK.flatTones;
        const rows = TONES.map(()=>[]);
        const x0 = box.x0 + DECK.curb + DECK.joint / 2;
        const x1 = box.x1 - DECK.curb - DECK.joint / 2;
        let k = 0;
        for(let y = steps ? box.y0 : box.y0 - r() * DECK.slab[1]; y < box.y1; k++){
            const d = steps ? DECK.tread : DECK.slab[0] + r() * (DECK.slab[1] - DECK.slab[0]);
            const n = 2 + Math.floor(r() * 2);
            const cuts = [
                x0
            ];
            for(let i = 1; i < n; i++)cuts.push(x0 + (x1 - x0) * (i + (r() - 0.5) * 0.6) / n);
            cuts.push(x1);
            for(let i = 0; i < n; i++)rows[Math.floor(r() * TONES.length)].push([
                cuts[i] + (i ? DECK.joint / 2 : 0),
                y + DECK.joint / 2,
                cuts[i + 1] - cuts[i] - (i ? DECK.joint / 2 : 0) - (i < n - 1 ? DECK.joint / 2 : 0),
                d - DECK.joint
            ]);
            y += d;
        }
        rows.forEach((list, i)=>P.layer((g)=>{
                g.beginPath();
                for (const [x, y, w, d] of list)g.rect(x, y, w, d);
                g.fill();
            }, tone(c, TONES[i]), {
                lip: rich ? DECK2.lip : 1,
                shadow: 0.9,
                depth: 0.7
            }));
        if (road) P.layer((g)=>{
            g.fillRect((box.x0 + box.x1) / 2 - DECK.road / 2, box.y0 - 1, DECK.road, box.h + 2);
        }, tone(c, 1.01), {
            lip: 0.6,
            shadow: 0.6,
            depth: 0.5
        });
        if (steps) P.layer((g)=>{
            for(let y = box.y0 + DECK.tread; y < box.y1; y += DECK.tread)g.fillRect(box.x0 + DECK.curb, y - DECK.joint, box.w - 2 * DECK.curb, DECK.joint * 2.2);
        }, tone(c, 0.62), {
            lip: 0.6,
            shadow: 0.5,
            depth: 0.4
        });
        if (road) P.draw((g)=>{
            g.strokeStyle = stoneJoint(PAL);
            g.globalAlpha = 0.5;
            g.lineWidth = DECK.joint * 0.6;
            for(let y = box.y0 + 0.6; y < box.y1; y += 1.3){
                g.beginPath();
                g.moveTo((box.x0 + box.x1) / 2 - DECK.road / 2, y);
                g.lineTo((box.x0 + box.x1) / 2 + DECK.road / 2, y);
                g.stroke();
            }
        });
        P.layer((g)=>{
            g.fillRect(box.x0 - 1, box.y0 - 1, DECK.curb + 1 - DECK.joint / 2, box.h + 2);
            g.fillRect(box.x1 - DECK.curb + DECK.joint / 2, box.y0 - 1, DECK.curb + 1, box.h + 2);
        }, tone(stoneFace(PAL), 0.82), {
            lip: 0.8,
            shadow: 0.8,
            depth: 0.6
        });
        if (rich) {
            const spots = [];
            for (const x of [
                box.x0 + DECK.curb * 0.5,
                box.x1 - DECK.curb * 0.5
            ])for(let y = box.y0 + r() * 2; y < box.y1; y += 2.2 + r() * 2.5){
                const n = 3 + Math.floor(r() * 3);
                for(let k = 0; k < n; k++)spots.push([
                    x + (r() - 0.5) * 0.5,
                    y + (r() - 0.5) * 0.6,
                    0.04 + r() * 0.07
                ]);
            }
            P.layer((g)=>{
                g.beginPath();
                for (const [x, y, rr] of spots){
                    g.moveTo(x + rr, y);
                    g.arc(x, y, rr, 0, Math.PI * 2);
                }
                g.fill();
            }, mix(mossOf(PAL), c, DECK2.moss), {
                lip: 0.3,
                shadow: 0.4,
                depth: 0.3
            });
            const lv = [];
            for(let i = 0, n = Math.round(box.w * box.h * DECK2.leaves[0]); i < n; i++)lv.push([
                box.x0 + DECK.curb + r() * (box.w - 2 * DECK.curb),
                box.y0 + r() * box.h,
                DECK2.leaves[1] * (0.7 + r() * 0.6),
                r() * 6.28,
                Math.floor(r() * 3)
            ]);
            {
                const rp = rng(seed * 17 + 41), [share, pm, pr] = DECK2.piles;
                if (rp() < share) {
                    const big = 0.45 + 0.75 * rp(), long = 1 + 1.4 * rp(), where = rp(), side = where < 0.4 ? -1 : where < 0.6 ? 0 : 1, px = side ? side < 0 ? box.x0 + DECK.curb + 0.3 : box.x1 - DECK.curb - 0.3 : box.x0 + (0.35 + 0.3 * rp()) * box.w, py = rp() < 0.35 ? rp() < 0.5 ? box.y0 : box.y1 : box.y0 + (0.12 + 0.76 * rp()) * box.h, main = Math.floor(rp() * 3);
                    for(let k = 0; k < pm * big * long; k++){
                        const a = rp() * 6.28, d = pr * big * Math.sqrt(rp()), x = px + (side ? -side * Math.abs(Math.cos(a)) : Math.cos(a)) * d, y = py + Math.sin(a) * d * 1.3 * long;
                        if (y > box.y0 && y < box.y1) lv.push([
                            x,
                            y,
                            DECK2.leaves[1] * (0.9 + rp() * 0.7),
                            rp() * 6.28,
                            rp() < 0.6 ? main : Math.floor(rp() * 3)
                        ]);
                    }
                }
            }
            [
                PAL.cinnabar,
                PAL.gamboge,
                PAL.persimmon
            ].forEach((col, t)=>P.layer((g)=>{
                    g.beginPath();
                    for (const [x, y, L, a, tt] of lv){
                        if (tt !== t) continue;
                        const ux = Math.cos(a) * L / 2, uy = Math.sin(a) * L / 2, vx = -uy * 0.6, vy = ux * 0.6;
                        g.moveTo(x - ux, y - uy);
                        g.quadraticCurveTo(x + vx, y + vy, x + ux, y + uy);
                        g.quadraticCurveTo(x - vx, y - vy, x - ux, y - uy);
                    }
                    g.fill();
                }, mix(col, c, 0.2), {
                    lip: 0.3,
                    shadow: 0.5,
                    depth: 0.2
                }));
            P.draw((g)=>{
                g.fillStyle = tone(c, DECK2.stain);
                g.globalAlpha = 0.35;
                for (const x of [
                    box.x0,
                    box.x1
                ]){
                    g.beginPath();
                    g.ellipse(x, (box.y0 + box.y1) / 2 + (r() - 0.5) * box.h * 0.5, 0.9, box.h * 0.22, 0, 0, Math.PI * 2);
                    g.fill();
                }
            });
        }
    };
}
function waterPatch(PAL, base, halfW, halfL, feet, seed) {
    const ppu = WATERPATCH.ppu;
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(2 * halfL * ppu);
    cv.height = Math.ceil(2 * halfW * ppu);
    const g = cv.getContext('2d');
    g.translate(cv.width / 2, cv.height / 2);
    g.scale(ppu, ppu);
    const lake = PAL.lakeWater || PAL.water, deep = mix(PAL.lakeWaterDeep || PAL.waterDeep, PAL.tile, WATERPATCH.deep);
    {
        const r = rng(seed), W = WATERPATCH, ew = halfL - 0.35, eh = halfW - 0.3;
        g.save();
        g.beginPath();
        const jag = Array.from({
            length: 34
        }, ()=>(r() - 0.5) * 2 * W.wave), shape = (k)=>{
            g.beginPath();
            [
                1,
                -1
            ].forEach((s, q)=>{
                for(let i = 0; i <= 16; i++){
                    const t = i / 16 * 2 - 1;
                    g.lineTo(s * t * ew * (1 - (1 - k) * 0.4), -s * (eh * k * Math.sqrt(1 - 0.8 * t * t) + jag[q * 17 + i]));
                }
            });
            g.closePath();
        };
        g.fillStyle = deep;
        for(let q = 0; q < W.soft; q++){
            shape(1 - 0.55 * q / (W.soft - 1));
            g.globalAlpha = 1 - (1 - W.alpha) ** (1 / W.soft);
            g.fill();
        }
        shape(1);
        g.clip();
        g.globalAlpha = 0.5;
        g.strokeStyle = tone(lake, W.light);
        g.lineWidth = W.ring;
        g.lineCap = 'round';
        for(let i = 0; i < W.lines; i++){
            const x = (r() - 0.5) * 1.3 * ew, y = (r() - 0.5) * 1.3 * eh, l = 0.6 + r() * 0.8;
            g.beginPath();
            g.moveTo(x - l, y);
            g.quadraticCurveTo(x, y - 0.22, x + l, y + 0.03);
            g.stroke();
        }
        g.restore();
    }
    g.strokeStyle = tone(lake, WATERPATCH.light);
    g.lineWidth = WATERPATCH.ring;
    for (const u of feet)for (const w of [
        -1,
        1
    ])for(let k = 1; k <= WATERPATCH.rings; k++){
        const rr = 0.25 + k * 0.38;
        g.globalAlpha = 0.9 - k * 0.2;
        g.beginPath();
        g.ellipse(u, w * (DECK_W / 2 + WATERPATCH.out), rr, rr * 0.55, 0, 0, Math.PI * 2);
        g.stroke();
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * halfL, 2 * halfW), new THREE.MeshLambertMaterial({
        map: tex,
        transparent: true,
        depthWrite: false
    }));
    m.rotation.x = -Math.PI / 2;
    m.userData.flat = true;
    m.renderOrder = 1;
    m.receiveShadow = true;
    const G = new THREE.Group();
    G.rotation.y = Math.PI / 2;
    G.position.y = 0.03;
    G.add(m);
    return G;
}
function stele(PAL, base, seed) {
    const { w, h, cap } = STELE;
    const pts = [
        [
            -w * 0.6,
            0
        ],
        [
            w * 0.6,
            0
        ],
        [
            w * 0.6,
            STELE.base
        ],
        [
            w / 2,
            STELE.base
        ],
        [
            w / 2,
            h - cap
        ],
        [
            w * 0.56,
            h - cap
        ],
        [
            w * 0.4,
            h
        ],
        [
            -w * 0.4,
            h
        ],
        [
            -w * 0.56,
            h - cap
        ],
        [
            -w / 2,
            h - cap
        ],
        [
            -w / 2,
            STELE.base
        ],
        [
            -w * 0.6,
            STELE.base
        ]
    ];
    return makeCard(pts, {
        ...base,
        seed,
        back: 'mirror',
        folds: [
            'bottom'
        ],
        paint: (P)=>{
            P.fill(stoneFace(PAL));
            P.felt(0.25);
            P.layer((g)=>{
                g.fillRect(-w / 2 + 0.16, STELE.base + 0.18, w - 0.32, h - cap - STELE.base - 0.36);
            }, tone(stoneFace(PAL), 0.84), {
                lip: 0.4,
                shadow: 0.5,
                depth: 0.5,
                light: [
                    0.55,
                    -0.83
                ]
            });
            P.draw((g)=>{
                const r = rng(seed);
                g.fillStyle = PAL.ink;
                g.globalAlpha = 0.72;
                for(let c = 0; c < STELE.cols; c++){
                    const x = (c - (STELE.cols - 1) / 2) * STELE.colGap;
                    let y = h - cap - 0.42;
                    while(y > STELE.base + 0.55){
                        const l = 0.12 + r() * 0.22;
                        g.fillRect(x - STELE.stroke / 2, y - l, STELE.stroke, l);
                        y -= l + 0.05 + r() * 0.06;
                    }
                }
            });
            P.layer((g)=>{
                g.fillRect(-w, h - cap, 2 * w, cap + 1);
                g.fillRect(-w, -1, 2 * w, STELE.base + 1);
            }, stoneWarm(PAL), {
                lip: 0.8,
                shadow: 0.8,
                depth: 0.6
            });
        }
    });
}
const paintVault = (PAL)=>(P)=>{
        const c = vaultOf(PAL), { box } = P, V = VAULT;
        P.gradient(tone(c, V.tone[0]), tone(c, V.tone[1]), 0);
        P.draw((g)=>{
            g.strokeStyle = rgba(tone(c, V.joint), 0.7);
            g.lineWidth = 0.05;
            let k = 0;
            for(let y = box.y0 + V.course; y < box.y1; y += V.course, k++){
                g.beginPath();
                g.moveTo(box.x0, y);
                g.lineTo(box.x1, y);
                g.stroke();
                for(let x = box.x0 + k % 2 * V.course; x < box.x1; x += V.course * 2){
                    g.beginPath();
                    g.moveTo(x, y);
                    g.lineTo(x, y - V.course);
                    g.stroke();
                }
            }
            const lg = g.createLinearGradient(0, box.y0, 0, box.y0 + box.h * 0.5);
            lg.addColorStop(0, rgba(PAL.water, V.bounce));
            lg.addColorStop(1, rgba(PAL.water, 0));
            g.fillStyle = lg;
            g.fillRect(box.x0, box.y0, box.w, box.h * 0.5);
        });
    };
const UNDER = {
    tone: 0.45,
    edge: 0.6,
    zig: 0.5,
    zigAlpha: 0.6,
    soft: 7,
    spread: 0.55
};
const paintUnder = (PAL)=>(P)=>{
        const c = tone(PAL.water, UNDER.tone);
        P.gradient(tone(c, UNDER.edge + 0.4), c, 0);
    };
const paintBacking = (PAL)=>(P)=>{
        P.fill(backingOf(PAL));
    };
export const cardOpts = (seed)=>({
        thickness: THICK,
        ...EDGE3D,
        pxPerUnit: PRINT.ppu,
        effects: PRINT.effects,
        seed
    });
const PRINTS = new Map();
export function cut(key, pts, opts) {
    const m = key && PRINTS.get(key);
    if (m) return makeCard(pts, {
        ...opts,
        materials: m
    });
    const c = makeCard(pts, opts);
    if (key) PRINTS.set(key, c.material);
    return c;
}
function sideGroup(g, sg, hw, cards) {
    const F = new THREE.Group();
    F.position.set(sg * (hw + SIDE_OUT), 0, 0);
    F.rotation.y = sg > 0 ? -Math.PI / 2 : Math.PI / 2;
    const pv = new THREE.Group();
    F.add(pv);
    cards.forEach(([card, z], i)=>{
        card.position.z = z;
        if (!i) card.rotation.y = Math.PI;
        pv.add(card);
    });
    g.add(F);
    return pv;
}
export function archBridge(PAL, paper, v = 0, seed = 1, print = null, q = {}) {
    const S = ARCH3D[v];
    const panel = S.prints ? S.prints[(print ?? seed) % S.prints.length] : S.panel;
    const g = new THREE.Group();
    const { hs, segs, deckH } = deckLine(S.span, S.rise);
    const hw = DECK_W / 2;
    const arch = {
        w: S.archW,
        h: S.archH
    };
    const base = {
        paper,
        ...cardOpts(seed),
        ...q.ppu ? {
            pxPerUnit: q.ppu
        } : {}
    };
    const K = `arch:${v}:${panel}:${base.pxPerUnit}:`;
    const halves = [];
    for (const s of [
        1,
        -1
    ]){
        const F = new THREE.Group();
        F.position.set(0, 0.012, s * hs);
        F.rotation.y = s > 0 ? 0 : Math.PI;
        let parent = F;
        const chain = [];
        segs.forEach((sgm, k)=>{
            const G = new THREE.Group();
            if (k) G.position.set(0, segs[k - 1].L, THICK * 0.6);
            G.add(cut(`${K}deck${k}${s}`, [
                [
                    -hw,
                    0
                ],
                [
                    hw,
                    0
                ],
                [
                    hw,
                    sgm.L
                ],
                [
                    -hw,
                    sgm.L
                ]
            ], {
                ...base,
                seed: seed + 1 + k * 2 + (s > 0 ? 0 : 1),
                paint: paintDeck(PAL, seed + 50 + k * 2 + (s > 0 ? 0 : 1)),
                folds: [
                    'bottom',
                    'top'
                ],
                back: 'kraft',
                contact: false
            }));
            parent.add(G);
            parent = G;
            chain.push(G);
        });
        g.add(F);
        halves.push(chain);
    }
    const rail = railTop(deckH, hs, RAIL.h);
    const outline = sideOutline(archBottom(arch), rail);
    const under = Array.from({
        length: 41
    }, (_, i)=>{
        const x = hs - 2 * hs * i / 40;
        return [
            x,
            Math.max(DRUM.base + 0.2, deckH(x) - 0.12)
        ];
    });
    const bx = hs + rail.RS.post;
    const backing = [
        [
            -bx,
            0
        ],
        ...archBottom(arch, BACKING.grow),
        [
            bx,
            0
        ],
        [
            bx,
            DRUM.base + 0.2
        ],
        ...under,
        [
            -bx,
            DRUM.base + 0.2
        ]
    ];
    const sides = [];
    for (const sg of [
        1,
        -1
    ]){
        const side = cut(`${K}side${sg}`, outline, {
            ...base,
            seed: seed + 10 + (sg > 0 ? 0 : 5),
            paint: paintSide(PAL, {
                deckH,
                hs,
                arch,
                railH: RAIL.h,
                rail,
                outline,
                panel,
                seed: seed + 7 + (print ?? 0) * 13
            }),
            back: paintSide(PAL, {
                deckH,
                hs,
                arch,
                railH: RAIL.h,
                rail,
                outline,
                panel,
                seed: seed + 7 + (print ?? 0) * 13,
                lift: BACK.lift,
                cool: BACK.cool
            }),
            backRes: 1,
            folds: [
                'bottom'
            ]
        });
        const back = cut(`${K}back`, backing, {
            ...base,
            seed: seed + 20 + (sg > 0 ? 0 : 1),
            paint: paintBacking(PAL),
            back: 'mirror',
            folds: [
                'bottom'
            ],
            contact: false
        });
        const vault = cut(`${K}vault`, vaultOutline(arch), {
            ...base,
            seed: seed + 40 + (sg > 0 ? 0 : 1),
            paint: paintVault(PAL),
            back: 'mirror',
            folds: [
                'bottom'
            ],
            contact: false
        });
        sides.push(sideGroup(g, sg, hw, [
            [
                side,
                0
            ],
            [
                back,
                BACKING.back
            ],
            [
                vault,
                VAULT.back
            ]
        ]));
    }
    g.add(waterPatch(PAL, base, DECK_W / 2 + WATERPATCH.side, S.archW / 2 + 0.6, [
        -S.archW / 2,
        S.archW / 2
    ], seed + 60));
    const extras = [];
    if (S.stele) {
        const st = new THREE.Group();
        st.position.set(-(hw + STELE.side), 0, hs + STELE.off);
        st.rotation.y = Math.PI / 2;
        const sp = new THREE.Group();
        sp.add(stele(PAL, base, seed + 70));
        st.add(sp);
        g.add(st);
        extras.push(sp);
    }
    g.userData.follow = (p)=>{
        const kr = smooth01(0, 0.6, p);
        for (const sp of extras)sp.rotation.x = -Math.PI / 2 * (1 - smooth01(0.5, 1, p));
        const ks = smooth01(0.35, 1, p);
        for (const chain of halves)chain.forEach((G, k)=>{
            G.rotation.x = k ? -(segs[k - 1].a - segs[k].a) * kr : -Math.PI / 2 + segs[0].a * kr;
        });
        for (const pv of sides)pv.rotation.x = -Math.PI / 2 + 0.01 + (Math.PI / 2 - 0.01 - LEAN * D2R) * ks;
    };
    g.userData.follow(1);
    g.userData.walk = {
        heightAt: (x, z)=>Math.abs(x) <= hw - 0.12 && Math.abs(z) <= hs + EDGE ? deckH(z) + THICK : null,
        halfSpan: hs,
        halfWidth: hw,
        deckH
    };
    g.userData.foot = {
        len: 2 * rail.ext,
        width: DECK_W + 2 * SIDE_OUT
    };
    return g;
}
function vaultOutline(arch) {
    const aw = arch.w / 2 + VAULT.inset;
    const ah = arch.h + VAULT.inset;
    const pts = [];
    for(let i = 0; i <= 24; i++){
        const a = Math.PI * i / 24;
        pts.push([
            Math.cos(a) * aw,
            Math.sin(a) * ah
        ]);
    }
    for(let i = 24; i >= 0; i--){
        const a = Math.PI * i / 24;
        pts.push([
            Math.cos(a) * arch.w / 2 * VAULT.open[0],
            Math.sin(a) * arch.h * VAULT.open[1]
        ]);
    }
    return pts;
}
export function slabDims(v = 0) {
    const S = SLAB3D[v], hs = S.span / 2;
    return {
        hs,
        hr: hs + SLAB.ramp,
        water: hs - SLAB.pier / 2,
        hw: DECK_W / 2,
        rise: S.rise
    };
}
export function slabBridge(PAL, paper, v = 0, seed = 1, q = {}) {
    const S = SLAB3D[v];
    const g = new THREE.Group();
    const hs = S.span / 2;
    const hw = DECK_W / 2;
    const h = S.rise;
    const base = {
        paper,
        ...cardOpts(seed),
        ...q.ppu ? {
            pxPerUnit: q.ppu
        } : {}
    };
    const K = `slab:${v}:${base.pxPerUnit}:`;
    const hr = hs + SLAB.ramp;
    const deckH = (u)=>{
        const a = Math.abs(u);
        return a <= hs ? h : a < hr ? h * (1 - (a - hs) / SLAB.ramp) : 0;
    };
    const piers = Array.from({
        length: S.piers + 1
    }, (_, i)=>-hs + 2 * hs * i / S.piers);
    const gapH = h * SLAB.gapK;
    const bottom = [];
    for(let i = 0; i < piers.length - 1; i++){
        const a = piers[i] + SLAB.pier / 2;
        const b = piers[i + 1] - SLAB.pier / 2;
        bottom.push([
            a,
            0
        ], [
            a,
            gapH
        ], [
            b,
            gapH
        ], [
            b,
            0
        ]);
    }
    const rail = railTop(deckH, hr, SLAB.railH, {
        drum: true
    });
    const outline = sideOutline(bottom, rail);
    const bx = hs + rail.RS.post;
    const backing = [
        [
            -bx,
            0
        ],
        ...bottom.map(([x, y])=>[
                x,
                y > 0 ? y - BACKING.grow : 0
            ]),
        [
            bx,
            0
        ],
        [
            bx,
            h - 0.1
        ],
        [
            -bx,
            h - 0.1
        ]
    ];
    const sides = [];
    const piersUp = [];
    for (const sg of [
        1,
        -1
    ]){
        const side = cut(`${K}side${sg}`, outline, {
            ...base,
            seed: seed + 10 + (sg > 0 ? 0 : 5),
            paint: paintSide(PAL, {
                deckH,
                hs: hr,
                arch: null,
                railH: SLAB.railH,
                rail,
                outline,
                panel: 'frame',
                seed: seed + 7,
                piers
            }),
            back: paintSide(PAL, {
                deckH,
                hs: hr,
                arch: null,
                railH: SLAB.railH,
                rail,
                outline,
                panel: 'frame',
                seed: seed + 7,
                piers,
                lift: BACK.lift,
                cool: BACK.cool
            }),
            backRes: 1,
            folds: [
                'bottom'
            ]
        });
        const back = cut(`${K}back`, backing, {
            ...base,
            seed: seed + 20 + (sg > 0 ? 0 : 1),
            paint: paintBacking(PAL),
            back: 'mirror',
            folds: [
                'bottom'
            ],
            contact: false
        });
        const vault = cut(`${K}vault`, [
            [
                -hs,
                0
            ],
            [
                hs,
                0
            ],
            [
                hs,
                gapH + VAULT.inset
            ],
            [
                -hs,
                gapH + VAULT.inset
            ]
        ], {
            ...base,
            seed: seed + 40 + (sg > 0 ? 0 : 1),
            paint: paintVault(PAL),
            back: 'mirror',
            folds: [
                'bottom'
            ],
            contact: false
        });
        for (const m of [
            side,
            back,
            vault
        ])m.castShadow = false;
        const caster = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(outline.map(([x, y])=>new THREE.Vector2(x, Math.abs(x) > hs ? Math.min(y, Math.max(0, deckH(x) - 0.12)) : y)))), new THREE.MeshBasicMaterial({
            colorWrite: false,
            depthWrite: false,
            side: THREE.DoubleSide
        }));
        caster.castShadow = true;
        caster.name = 'railCaster';
        sides.push(sideGroup(g, sg, hw, [
            [
                side,
                0
            ],
            [
                back,
                BACKING.back
            ],
            [
                vault,
                VAULT.back
            ],
            [
                caster,
                0
            ]
        ]));
    }
    g.add(waterPatch(PAL, base, DECK_W / 2 + WATERPATCH.side, hs, piers.slice(1, -1), seed + 60));
    const pierPaint = (k)=>(P)=>{
            const r = rng(seed + 90);
            P.fill(stoneJoint(PAL));
            P.layer((g)=>{
                g.beginPath();
                let row = 0;
                for(let y = 0; y < P.box.y1; y += COURSE.h, row++)for(let x = P.box.x0 - row % 2 * 0.4; x < P.box.x1; x += COURSE.len * (0.7 + r() * 0.4))g.rect(x + COURSE.joint / 2, y + COURSE.joint / 2, COURSE.len * 0.7 - COURSE.joint, COURSE.h - COURSE.joint);
                g.fill();
            }, tone(stoneFace(PAL), k), {
                lip: 0.8,
                shadow: 0.8,
                depth: 0.6
            });
        };
    for (const px of piers.slice(1, -1))for (const s of [
        1,
        -1
    ]){
        const G = new THREE.Group();
        G.position.set(0, 0, px + s * SLAB.pier / 2);
        G.rotation.y = s > 0 ? 0 : Math.PI;
        const pv = new THREE.Group();
        G.add(pv);
        pv.add(cut(`${K}pier`, [
            [
                -hw,
                0
            ],
            [
                hw,
                0
            ],
            [
                hw,
                gapH
            ],
            [
                -hw,
                gapH
            ]
        ], {
            ...base,
            seed: seed + 85 + (s > 0 ? 0 : 1),
            back: 'mirror',
            folds: [
                'bottom'
            ],
            contact: false,
            paint: pierPaint(0.82)
        }));
        g.add(G);
        piersUp.push(pv);
    }
    for (const sg of [
        1,
        -1
    ])for (const px of piers.slice(1, -1)){
        const pv = sides[sg > 0 ? 0 : 1];
        const len = SLAB.pier / 2 * Math.SQRT2;
        for (const k of [
            1,
            -1
        ]){
            const n = cut(`${K}nose${k}`, [
                [
                    0,
                    0
                ],
                [
                    len,
                    0
                ],
                [
                    len,
                    gapH
                ],
                [
                    0,
                    gapH
                ]
            ], {
                ...base,
                seed: seed + 80 + k,
                back: 'mirror',
                folds: [
                    'bottom'
                ],
                paint: pierPaint(k > 0 ? SLAB.noseTone : 0.86)
            });
            const G = new THREE.Group();
            G.position.set(px + k * SLAB.pier / 2, 0, 0);
            G.rotation.y = k > 0 ? Math.PI * 0.75 : Math.PI * 0.25;
            G.add(n);
            pv.add(G);
        }
        const cap = cut(`${K}cap`, [
            [
                -SLAB.pier / 2 - 0.05,
                0
            ],
            [
                SLAB.pier / 2 + 0.05,
                0
            ],
            [
                0,
                SLAB.pier / 2 + 0.05
            ]
        ], {
            ...base,
            seed: seed + 83,
            back: 'mirror',
            folds: [],
            contact: false,
            paint: (P)=>{
                P.fill(tone(stoneFace(PAL), 1.2));
                P.felt(0.25);
            }
        });
        const C = new THREE.Group();
        C.position.set(px, gapH, 0);
        C.rotation.x = -Math.PI / 2;
        C.add(cap);
        pv.add(C);
    }
    for (const e of [
        1,
        -1
    ]){
        const G = new THREE.Group();
        G.position.set(0, 0, e * hs);
        G.rotation.y = e > 0 ? Math.PI : 0;
        const pv = new THREE.Group();
        G.add(pv);
        pv.add(cut(`${K}end`, [
            [
                -hw,
                0
            ],
            [
                hw,
                0
            ],
            [
                hw,
                h
            ],
            [
                -hw,
                h
            ]
        ], {
            ...base,
            seed: seed + 87 + (e > 0 ? 0 : 1),
            back: 'mirror',
            folds: [
                'bottom'
            ],
            contact: false,
            paint: pierPaint(SLAB.endTone)
        }));
        g.add(G);
        piersUp.push(pv);
    }
    const ramps = [];
    const rampLen = Math.hypot(SLAB.ramp, h), rampA = Math.atan2(h, SLAB.ramp);
    for (const e of [
        1,
        -1
    ]){
        const G = new THREE.Group();
        G.position.set(0, 0.014, e * hr);
        G.rotation.y = e > 0 ? 0 : Math.PI;
        const T = new THREE.Group();
        G.add(T);
        const c = cut(`${K}ramp`, [
            [
                -hw,
                0
            ],
            [
                hw,
                0
            ],
            [
                hw,
                rampLen + 0.12
            ],
            [
                -hw,
                rampLen + 0.12
            ]
        ], {
            ...base,
            seed: seed + 3 + (e > 0 ? 0 : 1),
            paint: paintDeck(PAL, seed + 52 + (e > 0 ? 0 : 1), false, 0.8, true),
            folds: [],
            back: 'kraft',
            contact: false
        });
        {
            const n = c.geometry.attributes.normal;
            for(let i = 0; i < n.count; i++)if (n.getZ(i) > 0.5) n.setXYZ(i, 0, Math.sin(rampA), Math.cos(rampA));
            n.needsUpdate = true;
        }
        c.castShadow = false;
        c.rotation.x = -Math.PI / 2;
        T.add(c);
        g.add(G);
        ramps.push(T);
    }
    const deckG = new THREE.Group();
    const deckCard = cut(`${K}deck`, [
        [
            -hw,
            -hs - 0.3
        ],
        [
            hw,
            -hs - 0.3
        ],
        [
            hw,
            hs + 0.3
        ],
        [
            -hw,
            hs + 0.3
        ]
    ], {
        ...base,
        seed: seed + 1,
        paint: paintDeck(PAL, seed + 50, false, 0.8),
        folds: [],
        back: 'kraft',
        contact: false
    });
    deckCard.castShadow = false;
    for (const pv of piersUp.slice(-2))for (const m of pv.children)m.castShadow = false;
    deckCard.rotation.x = -Math.PI / 2;
    deckG.add(deckCard);
    g.add(deckG);
    g.userData.follow = (p)=>{
        const ks = smooth01(0.2, 1, p);
        for (const pv of sides)pv.rotation.x = -Math.PI / 2 + 0.01 + (Math.PI / 2 - 0.01 - LEAN * 0.5 * D2R) * ks;
        for (const pv of piersUp)pv.rotation.x = -Math.PI / 2 * (1 - ks);
        deckG.position.y = 0.014 + (h + THICK) * smooth01(0.3, 1, p);
        for (const T of ramps)T.rotation.x = rampA * smooth01(0.3, 1, p);
    };
    g.userData.follow(1);
    g.userData.walk = {
        heightAt: (x, z)=>Math.abs(x) <= hw - 0.12 && Math.abs(z) <= hr + EDGE ? deckH(z) + THICK : null,
        halfSpan: hr,
        halfWidth: hw,
        deckH,
        water: hs - SLAB.pier / 2
    };
    g.userData.foot = {
        len: 2 * rail.ext,
        width: DECK_W + 2 * SIDE_OUT
    };
    return g;
}
export const ZIG = {
    len: 11.5,
    over: 0,
    pad: 0.025,
    h: 0.65,
    slab: 0.2,
    railH: 0.72,
    pile: 0.8,
    gap: 2.4,
    open: 0.8,
    off: 2.0,
    offMax: 1.2,
    lift: 0.014,
    run: 3
};
const RAIL_WALL = 10;
const ZPIER = {
    eq: 0.2,
    railBand: 0.15,
    out: 0.5,
    top: 1.15,
    face: 0.95,
    below: 0.06,
    shade: 0.4,
    q: 0.08,
    seam: 0.1,
    post: 0.42
};
export const DOCK = {
    len: 8,
    w: 5,
    h: 0.65,
    slab: 0.2,
    pile: 0.6,
    gap: 1.8,
    bollard: [
        0.42,
        0.55,
        0.36
    ],
    boat: {
        len: 6.2,
        w: 2.1,
        sheer: 0.55,
        rise: 0.4,
        canopy: [
            2.8,
            1.7,
            1.5
        ],
        gap: 2.4
    },
    rope: {
        w: 0.09,
        sag: 0.35,
        n: 14
    }
};
export const STEPS = {
    n: 2,
    nSolo: 4,
    rise: 0.3,
    run: 0.7,
    w: 4,
    cheek: 0.34,
    landing: 2.6
};
const RISER = {
    tone: 0.42,
    dry: 0.56,
    cool: 0.18,
    lip: 0.04,
    wet: 0.12,
    foot: 0.05
};
const WLINE = {
    w: 0.3,
    deep: 0.45,
    ripple: 0.12
};
const CHEEK = {
    course: 0.21,
    ring: 0.22,
    tone: 0.8,
    joint: 0.45,
    gap: 0.035,
    blk: 1.0
};
const BOATC = {
    sag: 0.2,
    archN: 5,
    band2: 0.24,
    oar: 0.7,
    postTone: 0.7,
    valance: 0.3,
    yellow: 0.32,
    waterH: 0.24,
    hullGray: 0.3,
    band: 1.3,
    water: 0.72,
    inside: 0.85,
    ring: 1.3,
    ringW: 0.3,
    cloth: 0.45,
    clothTone: 0.95,
    post: 0.09
};
function pileBottom(hs, h, slab, pile, gap) {
    const n = Math.max(1, Math.round((2 * hs - pile) / gap));
    const piles = Array.from({
        length: n + 1
    }, (_, i)=>-hs + pile / 2 + (2 * hs - pile) * i / n);
    const gapH = h - slab;
    const bottom = [];
    for(let i = 0; i < piles.length - 1; i++){
        const a = piles[i] + pile / 2, b = piles[i + 1] - pile / 2;
        bottom.push([
            a,
            0
        ], [
            a,
            gapH
        ], [
            b,
            gapH
        ], [
            b,
            0
        ]);
    }
    return {
        piles,
        bottom,
        gapH
    };
}
const noRail = (hs)=>({
        posts: [],
        RS: railSpec(hs),
        drum: null
    });
function pierBox(PAL, base, K, { w, d, hh }, sg) {
    const G = new THREE.Group(), face = tone(stoneFace(PAL), ZPIER.face), top = tone(stoneFace(PAL), ZPIER.top);
    const paintF = (P)=>{
        P.fill(mix(face, PAL.ink, 0.4));
        P.layer((gg)=>{
            gg.fillRect(P.box.x0 + 0.04, P.box.y0, P.box.w - 0.08, P.box.h - 0.04);
        }, face, {
            lip: 0.4,
            shadow: 0.6,
            depth: 0.4
        });
        P.layer((gg)=>{
            gg.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, 0.12 + 1);
        }, tone(face, 0.6), {
            lip: 0,
            shadow: 0.3,
            depth: 0.2
        });
    };
    const f = cut(`${K}f`, [
        [
            -w / 2,
            0
        ],
        [
            w / 2,
            0
        ],
        [
            w / 2,
            hh
        ],
        [
            -w / 2,
            hh
        ]
    ], {
        ...base,
        seed: base.seed + 91,
        paint: paintF,
        folds: [
            'bottom'
        ],
        back: 'mirror',
        contact: false
    });
    f.rotation.y = sg * Math.PI / 2;
    f.position.x = sg * d / 2;
    G.add(f);
    for (const e of [
        1,
        -1
    ]){
        const c = cut(`${K}s`, [
            [
                -d / 2,
                0
            ],
            [
                d / 2,
                0
            ],
            [
                d / 2,
                hh
            ],
            [
                -d / 2,
                hh
            ]
        ], {
            ...base,
            seed: base.seed + 92,
            paint: paintF,
            folds: [
                'bottom'
            ],
            back: 'mirror',
            contact: false
        });
        c.rotation.y = e > 0 ? 0 : Math.PI;
        c.position.z = e * w / 2;
        G.add(c);
    }
    const t = cut(`${K}t`, [
        [
            -d / 2,
            -w / 2
        ],
        [
            d / 2,
            -w / 2
        ],
        [
            d / 2,
            w / 2
        ],
        [
            -d / 2,
            w / 2
        ]
    ], {
        ...base,
        seed: base.seed + 93,
        paint: (P)=>{
            P.fill(top);
            P.felt(0.2);
        },
        folds: [],
        back: 'kraft',
        contact: false
    });
    t.rotation.x = -Math.PI / 2;
    t.position.y = hh;
    G.add(t);
    return G;
}
export const zigMiter = (ya, yb)=>{
    let d = yb - ya;
    while(d > Math.PI)d -= 2 * Math.PI;
    while(d < -Math.PI)d += 2 * Math.PI;
    return Math.round(Math.tan(d / 2) / ZPIER.q) * ZPIER.q;
};
export function zigBridge(PAL, paper, v = 0, seed = 1, q = {}) {
    const hs = ZIG.len / 2, hw = DECK_W / 2, h = ZIG.h, lift = v ? ZIG.lift : 0;
    const [ta, tb] = q.miter || [
        0,
        0
    ];
    const base = {
        paper,
        ...cardOpts(seed),
        ...q.ppu ? {
            pxPerUnit: q.ppu
        } : {}
    };
    const K = `zig:${base.pxPerUnit}:`, KM = `${K}${ta.toFixed(2)}:${tb.toFixed(2)}:`;
    const g = new THREE.Group();
    const deckH = ()=>h;
    const L = hs + ZIG.over;
    const zA = (x)=>-L + x * ta - ZPIER.seam, zB = (x)=>L - x * tb + ZPIER.seam;
    const sides = [], pierG = new THREE.Group();
    g.add(pierG);
    const xs = hw + SIDE_OUT;
    for (const sg of [
        1,
        -1
    ]){
        const z0 = zA(sg * xs) + ZPIER.seam, z1 = zB(sg * xs) - ZPIER.seam, e = Math.round((z1 - z0) / 2 / ZPIER.eq) * ZPIER.eq, c = (z0 + z1) / 2, ke = e.toFixed(2);
        const RS = railSpec(e);
        const rail = railTop(deckH, e - RS.post / 2, ZIG.railH, {
            drum: 'none',
            bud: false,
            flat: true
        });
        const { piles, bottom, gapH } = pileBottom(e, h, ZIG.slab, ZIG.pile, ZIG.gap);
        const outline = sideOutline(bottom, rail);
        const opt = {
            deckH,
            hs: e - RS.post / 2,
            arch: null,
            railH: ZIG.railH,
            rail,
            outline,
            panel: 'frame',
            seed: seed + 7,
            piers: piles,
            pierW: ZIG.pile,
            capY: ()=>gapH - SLAB.capH,
            railC: (P)=>tone(stoneFace(P), 0.9),
            coping: 0.2
        };
        const side = cut(`${K}side${sg}:${ke}`, outline, {
            ...base,
            seed: seed + 10 + (sg > 0 ? 0 : 5),
            paint: paintSide(PAL, opt),
            back: 'mirror',
            folds: [
                'bottom'
            ]
        });
        const ev = hs - ZIG.open, vault = cut(`${K}vault`, [
            [
                -ev,
                0
            ],
            [
                ev,
                0
            ],
            [
                ev,
                gapH + VAULT.inset
            ],
            [
                -ev,
                gapH + VAULT.inset
            ]
        ], {
            ...base,
            seed: seed + 40,
            paint: paintUnder(PAL),
            back: 'mirror',
            folds: [
                'bottom'
            ],
            contact: false
        });
        const pv = sideGroup(g, sg, hw, [
            [
                side,
                0
            ],
            [
                vault,
                VAULT.back
            ]
        ]);
        pv.parent.position.z = c;
        sides.push(pv);
        for (const pz of piles){
            const b = pierBox(PAL, base, K + 'pier:', {
                w: ZIG.pile,
                d: ZPIER.out + SIDE_OUT,
                hh: h - ZPIER.below
            }, sg);
            b.position.set(sg * (hw + (ZPIER.out + SIDE_OUT) / 2), 0, c + pz);
            pierG.add(b);
        }
    }
    if (tb) {
        const so = -Math.sign(tb), pw = ZPIER.post, hh0 = h - ZPIER.below, d0 = ZPIER.out + SIDE_OUT, b = pierBox(PAL, base, K + 'pier:', {
            w: ZIG.pile,
            d: d0,
            hh: hh0
        }, so);
        b.scale.set(pw / d0, (h + ZIG.railH + RAIL.flatUp + 0.04) / hh0, pw / ZIG.pile);
        b.position.set(so * xs, 0, zB(so * xs) - ZPIER.seam);
        pierG.add(b);
    }
    if (!q.wet || q.wet[1] > q.wet[0]) {
        const sw = hw + ZPIER.out + ZPIER.shade, wz = q.wet || [
            -2 * L,
            2 * L
        ], z0 = wz[0] <= -hs ? -2 * L : wz[0], z1 = wz[1] >= hs ? 2 * L : wz[1], cz = (z)=>Math.min(z1, Math.max(z0, z)), strip = (w)=>[
                [
                    -w,
                    -cz(zB(-w))
                ],
                [
                    w,
                    -cz(zB(w))
                ],
                [
                    w,
                    -cz(zA(w))
                ],
                [
                    -w,
                    -cz(zA(-w))
                ]
            ], NS = UNDER.soft, shapes = Array.from({
            length: NS
        }, (_, k)=>new THREE.Shape(strip(sw + UNDER.spread * (1 - 2 * k / (NS - 1))).map(([x, y])=>new THREE.Vector2(x, y))));
        const u = new THREE.Mesh(new THREE.ShapeGeometry(shapes), new THREE.MeshStandardMaterial({
            color: tone(PAL.lakeWaterDeep || PAL.water, UNDER.zig),
            roughness: 1,
            metalness: 0,
            transparent: true,
            opacity: 1 - (1 - UNDER.zigAlpha) ** (1 / NS),
            depthWrite: false
        }));
        u.renderOrder = 1;
        u.receiveShadow = true;
        u.name = 'zigUnder';
        u.rotation.x = -Math.PI / 2;
        u.position.y = 0.012 + (v ? 0.003 : 0);
        g.add(u);
    }
    const deckG = new THREE.Group();
    const dp = [
        [
            -hw,
            zA(-hw)
        ],
        [
            hw,
            zA(hw)
        ],
        [
            hw,
            zB(hw)
        ],
        [
            -hw,
            zB(-hw)
        ]
    ];
    const deck = cut(`${KM}deck`, dp.map(([x, z])=>[
            x,
            -z
        ]), {
        ...base,
        seed: seed + 1,
        paint: paintDeck(PAL, seed + 50 + Math.round((ta * 7 + tb * 13) * 100), false, true),
        folds: [],
        back: 'kraft',
        contact: false
    });
    deck.rotation.x = -Math.PI / 2;
    deckG.add(deck);
    g.add(deckG);
    g.userData.follow = (p)=>{
        const ks = smooth01(0.2, 1, p);
        for (const pv of sides)pv.rotation.x = -Math.PI / 2 + 0.01 + (Math.PI / 2 - 0.01) * ks;
        deckG.position.y = 0.014 + (h + THICK + lift) * smooth01(0.3, 1, p);
        pierG.scale.y = Math.max(0.01, ks);
    };
    g.userData.follow(1);
    g.userData.walk = {
        heightAt: (x, z)=>z < zA(x) || z > zB(x) ? null : Math.abs(x) <= hw - 0.12 ? h + THICK + lift : Math.abs(x) <= xs + ZPIER.railBand ? h + ZIG.railH + RAIL_WALL : null,
        halfSpan: L + hw * Math.max(Math.abs(ta), Math.abs(tb)),
        halfWidth: hw,
        deckH
    };
    return g;
}
export function zigRun(PAL, paper, seed = 1, q = {}) {
    const g = new THREE.Group(), n = ZIG.run, o = Array.from({
        length: n + 1
    }, (_, k)=>k === 0 || k === n ? 0 : (k % 2 ? 1 : -1) * ZIG.off);
    const V = [
        [
            0,
            0
        ]
    ];
    for(let k = 1; k <= n; k++){
        const dx = o[k] - o[k - 1];
        V.push([
            o[k],
            V[k - 1][1] + Math.sqrt(ZIG.len * ZIG.len - dx * dx)
        ]);
    }
    const zc = V[n][1] / 2, segs = [];
    const yaws = V.slice(1).map((c, k)=>Math.atan2(c[0] - V[k][0], c[1] - V[k][1]));
    for(let k = 0; k < n; k++){
        const [ax, az] = V[k], [cx, cz] = V[k + 1], yaw = yaws[k];
        const seg = zigBridge(PAL, paper, k % 2, seed, {
            ...q,
            miter: [
                k ? zigMiter(yaws[k - 1], yaw) : 0,
                k < n - 1 ? zigMiter(yaw, yaws[k + 1]) : 0
            ]
        });
        seg.position.set((ax + cx) / 2, 0, (az + cz) / 2 - zc);
        seg.rotation.y = yaw;
        g.add(seg);
        segs.push(seg);
    }
    g.userData.follow = (p)=>{
        for (const sgm of segs)sgm.userData.follow(p);
    };
    g.userData.walk = {
        heightAt: (x, z)=>{
            let best = null;
            for (const sgm of segs){
                const dx = x - sgm.position.x, dz = z - sgm.position.z, co = Math.cos(sgm.rotation.y), si = Math.sin(sgm.rotation.y), y = sgm.userData.walk.heightAt(dx * co - dz * si, dx * si + dz * co);
                if (y != null && (best == null || y > best)) best = y;
            }
            return best;
        }
    };
    return g;
}
function paintTread(PAL, k) {
    const c = tone(stoneDeck(PAL), DECK2.tones[k % DECK2.tones.length]);
    return (P)=>{
        const { box } = P;
        const r = rng(17 + k * 5);
        P.fill(mix(c, PAL.ink, DECK2.ink));
        const n = 2 + k % 2, cuts = [
            box.x0
        ];
        for(let i = 1; i < n; i++)cuts.push(box.x0 + box.w * (i + (r() - 0.5) * 0.5) / n);
        cuts.push(box.x1);
        P.layer((g)=>{
            g.beginPath();
            for(let i = 0; i < n; i++)g.rect(cuts[i] + 0.04, box.y0 + 0.04, cuts[i + 1] - cuts[i] - 0.08, box.h - 0.08);
            g.fill();
        }, c, {
            lip: 0.6,
            shadow: 0.7,
            depth: 0.5
        });
        P.layer((g)=>{
            g.fillRect(box.x0 - 1, box.y1 - RISER.lip, box.w + 2, 1);
        }, tone(c, 1.12), {
            lip: 0.2,
            shadow: 0.2,
            depth: 0.1
        });
    };
}
function paintRiser(PAL, wet = 0, dry = false) {
    const c = dry ? tone(stoneFace(PAL), RISER.dry) : mix(tone(stoneFace(PAL), RISER.tone), PAL.water, RISER.cool);
    return (P)=>{
        P.fill(c);
        P.felt(0.2);
        P.draw((g)=>{
            g.fillStyle = mix(c, PAL.ink, 0.35);
            g.fillRect(P.box.x0, P.box.y1 - 0.05, P.box.w, 0.05);
            if (wet) {
                g.fillStyle = mix(c, PAL.water, 0.5);
                g.globalAlpha = 0.85;
                g.fillRect(P.box.x0, P.box.y0, P.box.w, wet);
                g.globalAlpha = 1;
            }
        });
    };
}
function stepFlight(PAL, base, K, { n, rise, run, w, top, wet = false, ring = true }) {
    if (wet) rise = (top + THICK - RISER.foot) / n;
    const g = new THREE.Group(), len = n * run, hw = w / 2, ck = STEPS.cheek;
    const surf = (k)=>(wet ? top - (k + 1) * rise : Math.max(0.012, top - (k + 1) * rise)) + THICK;
    const cheekC = tone(stoneDeck(PAL), CHEEK.tone);
    for(let k = 0; k < n; k++){
        const y = top - (k + 1) * rise;
        const t = cut(`${K}tread${k % 2}`, [
            [
                -hw,
                0
            ],
            [
                hw,
                0
            ],
            [
                hw,
                run + 0.08
            ],
            [
                -hw,
                run + 0.08
            ]
        ], {
            ...base,
            seed: base.seed + 60 + k % 2,
            paint: paintTread(PAL, k % 2 ? 0 : 2),
            folds: [],
            back: 'kraft',
            contact: false
        });
        t.rotation.x = -Math.PI / 2;
        t.position.set(0, surf(k), -k * run);
        g.add(t);
        const rr = cut(`${K}riser`, [
            [
                -hw,
                0
            ],
            [
                hw,
                0
            ],
            [
                hw,
                rise + THICK
            ],
            [
                -hw,
                rise + THICK
            ]
        ], {
            ...base,
            seed: base.seed + 70,
            paint: paintRiser(PAL, 0, !wet),
            folds: [],
            back: 'mirror',
            contact: false
        });
        rr.position.set(0, wet ? y : Math.max(0, y), -k * run - 0.085);
        g.add(rr);
    }
    if (wet) {
        const yb = surf(n - 1);
        const rb = cut(`${K}riserW`, [
            [
                -hw,
                0
            ],
            [
                hw,
                0
            ],
            [
                hw,
                yb
            ],
            [
                -hw,
                yb
            ]
        ], {
            ...base,
            seed: base.seed + 71,
            paint: paintRiser(PAL, RISER.wet),
            folds: [],
            back: 'mirror',
            contact: false
        });
        rb.position.set(0, 0, -len - 0.085);
        g.add(rb);
    }
    const yk = (k)=>Math.max(0.02 + (wet ? 0 : THICK), surf(k));
    const sidePts = [
        [
            0,
            0
        ],
        [
            0,
            top
        ]
    ];
    for(let k = 0; k < n; k++)sidePts.push([
        k * run,
        yk(k)
    ], [
        (k + 1) * run,
        yk(k)
    ]);
    sidePts.push([
        len,
        0
    ]);
    const paintCheek = (P)=>{
        P.fill(mix(cheekC, PAL.ink, CHEEK.joint));
        const r = rng(base.seed + 90), blocks = [
            [],
            []
        ];
        for(let y = -CHEEK.course / 2, row = 0; y < top + 0.2; y += CHEEK.course, row++)for(let x = -(row % 2) * 0.55 - r() * 0.2; x < len + 0.2; x += CHEEK.blk + r() * 0.4)blocks[Math.floor(r() * 2)].push([
            x + CHEEK.gap,
            y + CHEEK.gap,
            CHEEK.blk - CHEEK.gap * 2 + r() * 0.3,
            CHEEK.course - CHEEK.gap * 2
        ]);
        blocks.forEach((list, i)=>P.layer((gg)=>{
                gg.beginPath();
                for (const [x, y, ww, hh] of list)gg.rect(x, y, ww, hh);
                gg.fill();
            }, tone(cheekC, [
                0.92,
                1.04
            ][i]), {
                lip: 0.35,
                shadow: 0.7,
                depth: 0.5
            }));
        if (wet) P.layer((gg)=>{
            gg.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, 1.1);
        }, tone(PAL.water, WLINE.deep), {
            lip: 0,
            shadow: 0.2,
            depth: 0.1
        });
    };
    for (const sd of [
        1,
        -1
    ])for (const side of [
        0,
        1
    ]){
        const c = cut(`${K}cheek${wet ? 'W' : ''}`, sidePts, {
            ...base,
            seed: base.seed + 64,
            paint: paintCheek,
            folds: [
                'bottom'
            ],
            back: 'mirror',
            contact: false
        });
        c.rotation.y = Math.PI / 2;
        c.position.set(sd * (hw + 0.02 + side * ck), 0, 0);
        g.add(c);
    }
    for(let k = 0; k < n; k++)for (const sd of [
        1,
        -1
    ]){
        const t = cut(`${K}wallTop`, [
            [
                -ck / 2 - 0.03,
                0
            ],
            [
                ck / 2 + 0.03,
                0
            ],
            [
                ck / 2 + 0.03,
                run + 0.02
            ],
            [
                -ck / 2 - 0.03,
                run + 0.02
            ]
        ], {
            ...base,
            seed: base.seed + 66,
            paint: (P)=>{
                P.fill(cheekC);
                P.felt(0.2);
            },
            folds: [],
            back: 'mirror',
            contact: false
        });
        t.rotation.x = -Math.PI / 2;
        t.position.set(sd * (hw + 0.02 + ck / 2), yk(k) + 0.004, -k * run);
        g.add(t);
        const lo = k + 1 < n ? yk(k + 1) : 0, cap = cut(`${K}wallTop`, [
            [
                -ck / 2 - 0.03,
                0
            ],
            [
                ck / 2 + 0.03,
                0
            ],
            [
                ck / 2 + 0.03,
                yk(k) - lo + 0.02
            ],
            [
                -ck / 2 - 0.03,
                yk(k) - lo + 0.02
            ]
        ], {
            ...base,
            seed: base.seed + 66,
            folds: [],
            back: 'mirror',
            contact: false
        });
        cap.position.set(sd * (hw + 0.02 + ck / 2), lo, -(k + 1) * run + 0.01);
        g.add(cap);
    }
    if (wet && ring) {
        const rw = hw + ck + CHEEK.ring, z0 = -(n - 1) * run + 0.1, z1 = -len - CHEEK.ring;
        const wl = cut(`${K}wline`, [
            [
                -rw,
                -z0
            ],
            [
                rw,
                -z0
            ],
            [
                rw,
                -z1
            ],
            [
                -rw,
                -z1
            ]
        ], {
            ...base,
            seed: base.seed + 68,
            paint: (P)=>{
                P.fill(tone(PAL.water, BOATC.ring));
            },
            folds: [],
            back: 'kraft',
            contact: false
        });
        wl.rotation.x = -Math.PI / 2;
        wl.position.y = 0.008;
        g.add(wl);
    }
    const heightAt = (x, z)=>{
        if (Math.abs(x) > hw - 0.12 || z > 0 || z < -len - EDGE) return null;
        const k = Math.min(n - 1, Math.floor(-z / run));
        return wet ? surf(k) : Math.max(0, top - (k + 1) * rise) + THICK;
    };
    return {
        group: g,
        heightAt,
        len
    };
}
function plinth(PAL, base, K, g, { hl, hw, h, open = true, seed, moss = true, ends = [], deckPaint = null }) {
    const { piles, bottom, gapH } = open ? pileBottom(hl, h, DOCK.slab, DOCK.pile, DOCK.gap) : {
        piles: null,
        bottom: [],
        gapH: 0
    };
    const outline = [
        [
            -hl,
            0
        ],
        ...bottom,
        [
            hl,
            0
        ],
        [
            hl,
            h
        ],
        [
            -hl,
            h
        ]
    ];
    const rail = noRail(hl);
    const opt = {
        deckH: ()=>h,
        hs: hl,
        arch: null,
        railH: 0,
        rail,
        outline,
        panel: 'frame',
        seed: seed + 7,
        piers: piles,
        pierW: DOCK.pile,
        capY: ()=>gapH - SLAB.capH,
        moss
    };
    const sides = [];
    for (const sg of [
        1,
        -1
    ]){
        const side = cut(`${K}side${sg}`, outline, {
            ...base,
            seed: seed + 10 + (sg > 0 ? 0 : 5),
            paint: paintSide(PAL, opt),
            back: paintSide(PAL, {
                ...opt,
                lift: BACK.lift,
                cool: BACK.cool
            }),
            backRes: 1,
            folds: [
                'bottom'
            ]
        });
        const cards = [
            [
                side,
                0
            ]
        ];
        if (open) cards.push([
            cut(`${K}vault`, [
                [
                    -hl,
                    0
                ],
                [
                    hl,
                    0
                ],
                [
                    hl,
                    gapH + VAULT.inset
                ],
                [
                    -hl,
                    gapH + VAULT.inset
                ]
            ], {
                ...base,
                seed: seed + 40,
                paint: paintVault(PAL),
                back: 'mirror',
                folds: [
                    'bottom'
                ],
                contact: false
            }),
            VAULT.back
        ]);
        sides.push(sideGroup(g, sg, hw, cards));
    }
    if (open) {
        const sw = hw + SIDE_OUT + ZPIER.shade;
        const u = cut(`${K}under`, [
            [
                -sw,
                -hl
            ],
            [
                sw,
                -hl
            ],
            [
                sw,
                hl
            ],
            [
                -sw,
                hl
            ]
        ], {
            ...base,
            seed: seed + 44,
            paint: paintVault(PAL),
            folds: [],
            back: 'kraft',
            contact: false
        });
        u.rotation.x = -Math.PI / 2;
        u.position.y = 0.012;
        g.add(u);
    }
    const deckG = new THREE.Group();
    const deck = cut(`${K}deck`, [
        [
            -hw - SIDE_OUT,
            -hl
        ],
        [
            hw + SIDE_OUT,
            -hl
        ],
        [
            hw + SIDE_OUT,
            hl
        ],
        [
            -hw - SIDE_OUT,
            hl
        ]
    ], {
        ...base,
        seed: seed + 1,
        paint: deckPaint || paintDeck(PAL, seed + 50, false, true),
        folds: [],
        back: 'kraft',
        contact: false
    });
    deck.rotation.x = -Math.PI / 2;
    deckG.add(deck);
    g.add(deckG);
    const ew = hw + SIDE_OUT, eo = [
        [
            -ew,
            0
        ],
        [
            ew,
            0
        ],
        [
            ew,
            h
        ],
        [
            -ew,
            h
        ]
    ];
    for (const e of ends){
        const w = cut(`${K}end`, eo, {
            ...base,
            seed: seed + 30,
            paint: paintSide(PAL, {
                ...opt,
                hs: ew,
                outline: eo,
                piers: null,
                rail: noRail(ew)
            }),
            folds: [],
            back: 'mirror',
            contact: false
        });
        w.rotation.y = e > 0 ? 0 : Math.PI;
        w.position.set(0, -h - THICK, e * hl);
        deckG.add(w);
    }
    return {
        sides,
        deckG
    };
}
function rowBoat(PAL, base, K) {
    const B = DOCK.boat, hl = B.len / 2, hw = B.w / 2;
    const wood = mix(mix(PAL.ochre, PAL.gamboge, BOATC.yellow), PAL.tile, BOATC.hullGray), cloth = tone(mix(PAL.tile, PAL.water, BOATC.cloth), BOATC.clothTone);
    const G = new THREE.Group(), pv = new THREE.Group();
    G.add(pv);
    const Lh = Math.hypot(hw, hl);
    const sheerAt = (t)=>B.sheer + B.rise * t * t * t;
    const hullPts = [
        [
            0,
            0
        ],
        [
            Lh * 0.86,
            0
        ]
    ];
    for(let i = 12; i >= 0; i--){
        const t = i / 12;
        hullPts.push([
            Lh * t,
            sheerAt(t)
        ]);
    }
    const paintHull = (P)=>{
        P.fill(wood);
        P.felt(0.2);
        P.layer((gg)=>{
            gg.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, BOATC.waterH + 1);
        }, mix(wood, PAL.ink, BOATC.water), {
            lip: 0.2,
            shadow: 0.3,
            depth: 0.2
        });
        P.draw((gg)=>{
            gg.strokeStyle = tone(wood, 0.78);
            gg.lineWidth = 0.04;
            gg.globalAlpha = 0.8;
            for (const y of [
                0.22,
                0.34
            ]){
                gg.beginPath();
                gg.moveTo(P.box.x0, y);
                for(let i = 0; i <= 12; i++){
                    const t = i / 12;
                    gg.lineTo(Lh * t, y * (sheerAt(t) / B.sheer));
                }
                gg.stroke();
            }
        });
        P.layer((gg)=>{
            gg.beginPath();
            for(let i = 0; i <= 12; i++){
                const t = i / 12;
                const y = sheerAt(t);
                if (i) gg.lineTo(Lh * t, y + 0.02);
                else gg.moveTo(0, y + 0.02);
            }
            for(let i = 12; i >= 0; i--){
                const t = i / 12;
                gg.lineTo(Lh * t, sheerAt(t) - 0.1);
            }
            gg.closePath();
            gg.fill();
        }, tone(wood, BOATC.band), {
            lip: 0.5,
            shadow: 0.5,
            depth: 0.4
        });
    };
    for (const sd of [
        1,
        -1
    ])for (const hz of [
        1,
        -1
    ]){
        const c = cut(`${K}hull`, hullPts, {
            ...base,
            seed: base.seed + 70,
            paint: paintHull,
            folds: [
                'bottom'
            ],
            back: 'mirror',
            contact: false
        });
        c.rotation.y = Math.atan2(-hz * hl, -sd * hw);
        c.position.set(sd * hw, 0, 0);
        pv.add(c);
    }
    const plan = [
        [
            0,
            -hl * 0.96
        ],
        [
            hw * 0.98,
            0
        ],
        [
            0,
            hl * 0.96
        ],
        [
            -hw * 0.98,
            0
        ]
    ];
    const inside = cut(`${K}boatPlan`, plan, {
        ...base,
        seed: base.seed + 72,
        paint: (P)=>{
            P.fill(tone(PAL.ochre, BOATC.inside));
            P.felt(0.2);
            P.draw((gg)=>{
                gg.fillStyle = tone(wood, 0.62);
                for (const y of [
                    -1.5,
                    -0.5,
                    0.5,
                    1.5
                ])gg.fillRect(P.box.x0, y, P.box.w, 0.14);
            });
        },
        folds: [],
        back: 'kraft',
        contact: false
    });
    inside.rotation.x = -Math.PI / 2;
    inside.position.y = B.sheer * 0.55;
    pv.add(inside);
    const ring = cut(`${K}ring`, plan.map(([x, z])=>[
            x * (1 + BOATC.ringW / hw),
            z * (1 + BOATC.ringW / hl)
        ]), {
        ...base,
        seed: base.seed + 86,
        paint: (P)=>{
            P.fill(tone(PAL.water, BOATC.ring));
        },
        folds: [],
        back: 'kraft',
        contact: false
    });
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.01;
    G.add(ring);
    const [cl, cw, ch] = B.canopy, y0 = B.sheer * 0.55;
    const wH = cw / 2 + 0.15, Lc = cl + 0.3, ey = y0 + ch;
    const phi = 2 * Math.atan(2 * BOATC.sag), R = wH / Math.sin(phi), yA = (a)=>ey + R * Math.cos(a) - R * Math.cos(phi);
    const postC = tone(mix(PAL.lacquer, PAL.ochre, 0.5), BOATC.postTone);
    for (const [px, pz] of [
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
    ])for (const a of [
        0,
        Math.PI / 2
    ]){
        const post = cut(`${K}post`, [
            [
                -BOATC.post,
                0
            ],
            [
                BOATC.post,
                0
            ],
            [
                BOATC.post,
                ch
            ],
            [
                -BOATC.post,
                ch
            ]
        ], {
            ...base,
            seed: base.seed + 74,
            paint: (P)=>{
                P.fill(postC);
            },
            folds: [],
            back: 'mirror',
            contact: false
        });
        post.rotation.y = a;
        post.position.set(px * (cw / 2 - 0.12), y0, pz * (cl / 2 - (px > 0 ? 0.65 : 0.12)));
        pv.add(post);
    }
    const stripW = 2 * R * Math.sin(phi / BOATC.archN) + 0.03;
    const paintRoof = (P)=>{
        P.fill(cloth);
        P.felt(0.22);
        P.layer((gg)=>{
            gg.beginPath();
            for(let y = P.box.y0; y < P.box.y1; y += 0.22)gg.rect(P.box.x0 - 1, y, P.box.w + 2, 0.08);
            gg.fill();
        }, tone(cloth, 1.1), {
            lip: 0.15,
            shadow: 0.2,
            depth: 0.15
        });
        P.layer((gg)=>{
            gg.beginPath();
            for (const y of [
                -Lc / 4,
                Lc / 4
            ])gg.rect(P.box.x0 - 1, y - 0.09, P.box.w + 2, 0.18);
            gg.fill();
        }, tone(cloth, 0.55), {
            lip: 0.3,
            shadow: 0.5,
            depth: 0.3
        });
    };
    for(let i = 0; i < BOATC.archN; i++){
        const am = -phi + 2 * phi * (i + 0.5) / BOATC.archN;
        const r = cut(`${K}arch`, [
            [
                -stripW / 2,
                -Lc / 2
            ],
            [
                stripW / 2,
                -Lc / 2
            ],
            [
                stripW / 2,
                Lc / 2
            ],
            [
                -stripW / 2,
                Lc / 2
            ]
        ], {
            ...base,
            seed: base.seed + 76,
            paint: paintRoof,
            folds: [],
            back: 'kraft',
            contact: false
        });
        r.rotation.x = -Math.PI / 2;
        const rp = new THREE.Group();
        rp.position.set(R * Math.sin(am), yA(am) - 0.01, 0);
        rp.rotation.z = -am;
        rp.add(r);
        pv.add(rp);
    }
    const scallop = (len)=>{
        const pts = [
            [
                -len / 2,
                0
            ],
            [
                len / 2,
                0
            ]
        ];
        const n = Math.round(len / 0.42);
        for(let i = n; i >= 0; i--){
            const x = -len / 2 + len * i / n;
            pts.push([
                x,
                i % 2 ? -BOATC.valance : -BOATC.valance * 0.55
            ]);
        }
        return pts;
    };
    const paintVal = (P)=>{
        P.fill(PAL.cinnabar);
        P.felt(0.2);
        P.layer((gg)=>{
            gg.fillRect(P.box.x0 - 1, -0.1, P.box.w + 2, 1);
        }, PAL.gamboge, {
            lip: 0.3,
            shadow: 0.3,
            depth: 0.2
        });
    };
    for (const sd of [
        1,
        -1
    ]){
        const v = cut(`${K}valance`, scallop(Lc), {
            ...base,
            seed: base.seed + 78,
            paint: paintVal,
            folds: [],
            back: 'mirror',
            contact: false
        });
        v.rotation.y = Math.PI / 2;
        v.position.set(sd * (wH + 0.02), ey + 0.02, 0);
        pv.add(v);
    }
    const archBand = [];
    for(let i = 0; i <= 16; i++){
        const a = -phi + 2 * phi * i / 16;
        archBand.push([
            (R + 0.05) * Math.sin(a),
            yA(a) + 0.05 - ey
        ]);
    }
    for(let i = 16; i >= 0; i--){
        const a = -phi + 2 * phi * i / 16;
        archBand.push([
            (R - BOATC.band2) * Math.sin(a),
            yA(a) - BOATC.band2 - ey
        ]);
    }
    for (const sd of [
        1,
        -1
    ]){
        const v = cut(`${K}archEnd`, archBand, {
            ...base,
            seed: base.seed + 79,
            paint: (P)=>{
                P.fill(PAL.cinnabar);
                P.felt(0.2);
                P.layer((gg)=>{
                    gg.fillRect(P.box.x0 - 1, P.box.y1 - 0.08, P.box.w + 2, 1);
                }, PAL.gamboge, {
                    lip: 0.2,
                    shadow: 0.3,
                    depth: 0.2
                });
            },
            folds: [],
            back: 'mirror',
            contact: false
        });
        v.position.set(0, ey, sd * Lc / 2);
        pv.add(v);
    }
    {
        const oar = [
            [
                0,
                -0.05
            ],
            [
                B.len * BOATC.oar - 0.9,
                -0.05
            ],
            [
                B.len * BOATC.oar - 0.9,
                -0.17
            ],
            [
                B.len * BOATC.oar,
                -0.2
            ],
            [
                B.len * BOATC.oar,
                0.2
            ],
            [
                B.len * BOATC.oar - 0.9,
                0.17
            ],
            [
                B.len * BOATC.oar - 0.9,
                0.05
            ],
            [
                0,
                0.05
            ]
        ];
        const o = cut(`${K}oar`, oar, {
            ...base,
            seed: base.seed + 84,
            paint: (P)=>{
                P.fill(tone(wood, 0.7));
                P.felt(0.2);
                P.layer((gg)=>{
                    gg.fillRect(B.len * BOATC.oar - 0.9, P.box.y0 - 1, 2, P.box.h + 2);
                }, tone(wood, 1.05), {
                    lip: 0.4,
                    shadow: 0.5,
                    depth: 0.3
                });
            },
            folds: [],
            back: 'mirror',
            contact: false
        });
        o.rotation.x = -Math.PI / 2;
        const og = new THREE.Group();
        og.position.set(-hw * 0.2, B.sheer + 0.06, hl * 0.55);
        og.rotation.y = Math.PI / 2 + 0.5;
        og.rotation.z = -0.12;
        og.add(o);
        pv.add(og);
    }
    return {
        group: G,
        pv,
        ring
    };
}
export function dock(PAL, paper, v = 0, seed = 1, q = {}) {
    const hl = DOCK.len / 2, hw = DOCK.w / 2, h = DOCK.h;
    const base = {
        paper,
        ...cardOpts(seed),
        ...q.ppu ? {
            pxPerUnit: q.ppu
        } : {}
    };
    const K = `dock:${base.pxPerUnit}:`;
    const g = new THREE.Group();
    const { sides, deckG } = plinth(PAL, base, K, g, {
        hl,
        hw,
        h,
        seed,
        ends: [
            1
        ]
    });
    const fl = stepFlight(PAL, base, K + 'st:', {
        n: STEPS.n,
        rise: STEPS.rise,
        run: STEPS.run,
        w: DOCK.w - 2 * STEPS.cheek - 0.2,
        top: h,
        wet: true
    });
    const FL = new THREE.Group();
    FL.position.z = -hl;
    const flp = new THREE.Group();
    FL.add(flp);
    flp.add(fl.group);
    g.add(FL);
    const [bw, bh, neck] = DOCK.bollard;
    const bollardPts = [
        [
            -bw / 2,
            0
        ],
        [
            bw / 2,
            0
        ],
        [
            bw / 2,
            bh
        ],
        [
            -bw / 2,
            bh
        ]
    ];
    const bc = tone(stoneFace(PAL), 0.74);
    for (const [bx, bz] of [
        [
            -hw + 0.45,
            -hl + 0.7
        ],
        [
            -hw + 0.45,
            hl - 2.4
        ],
        [
            hw - 0.45,
            -hl + 0.7
        ]
    ]){
        const Bg = new THREE.Group();
        Bg.position.set(bx, THICK, bz);
        for(let k = 0; k < 4; k++){
            const c = cut(`${K}bollard`, bollardPts, {
                ...base,
                seed: seed + 80,
                paint: (P)=>{
                    P.fill(tone(bc, k % 2 ? 0.86 : 1));
                    P.felt(0.22);
                    P.layer((gg)=>{
                        gg.fillRect(P.box.x0 - 1, neck - 0.04, P.box.w + 2, 0.08);
                    }, tone(bc, 0.6), {
                        lip: 0.2,
                        shadow: 0.3,
                        depth: 0.2
                    });
                },
                folds: [
                    'bottom'
                ],
                back: 'mirror',
                contact: false
            });
            const a = k * Math.PI / 2;
            c.rotation.y = a;
            c.position.set(Math.sin(a) * bw / 2, 0, Math.cos(a) * bw / 2);
            Bg.add(c);
        }
        {
            const top = cut(`${K}bollardTop`, [
                [
                    -bw / 2,
                    -bw / 2
                ],
                [
                    bw / 2,
                    -bw / 2
                ],
                [
                    bw / 2,
                    bw / 2
                ],
                [
                    -bw / 2,
                    bw / 2
                ]
            ], {
                ...base,
                seed: seed + 82,
                paint: (P)=>{
                    P.fill(tone(bc, 1.15));
                    P.felt(0.2);
                },
                folds: [],
                back: 'kraft',
                contact: false
            });
            top.rotation.x = -Math.PI / 2;
            top.position.y = bh;
            Bg.add(top);
        }
        deckG.add(Bg);
    }
    const boat = rowBoat(PAL, base, K);
    boat.group.position.set((q.boatSide ?? -1) * (hw + DOCK.boat.w / 2 + DOCK.boat.gap), 0.02, -0.6);
    g.add(boat.group);
    {
        const sd = q.boatSide ?? -1, RP = DOCK.rope, a = [
            sd * (hw - 0.45),
            -hl + 0.7
        ], b = [
            sd * (hw + DOCK.boat.gap + 0.35),
            -0.6 - DOCK.boat.len * 0.32
        ], L = [], Rr = [];
        for(let i = 0; i <= RP.n; i++){
            const t = i / RP.n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t + RP.sag * Math.sin(Math.PI * t);
            L.push([
                x - RP.w / 2,
                -z
            ]);
            Rr.push([
                x + RP.w / 2,
                -z
            ]);
        }
        const rope = cut(`${K}rope${sd}`, [
            ...L,
            ...Rr.reverse()
        ], {
            ...base,
            paint: (P)=>{
                P.fill(mix(PAL.ochre, PAL.ink, 0.35));
            },
            folds: [],
            back: 'kraft',
            contact: false
        });
        rope.rotation.x = -Math.PI / 2;
        rope.position.y = h + 0.03;
        g.add(rope);
    }
    g.userData.follow = (p)=>{
        const ks = smooth01(0.2, 1, p);
        for (const pv of sides)pv.rotation.x = -Math.PI / 2 + 0.01 + (Math.PI / 2 - 0.01) * ks;
        deckG.position.y = 0.014 + (h + THICK) * smooth01(0.3, 1, p);
        flp.scale.y = Math.max(0.01, smooth01(0.3, 1, p));
        boat.pv.rotation.z = Math.PI / 2 * (1 - smooth01(0.35, 1, p));
        boat.ring.visible = p > 0.7;
    };
    g.userData.follow(1);
    g.userData.walk = {
        heightAt: (x, z)=>{
            if (Math.abs(x) <= hw - 0.12 && z >= -hl && z <= hl + EDGE) return h + THICK;
            if (z < -hl) return q.noStairs && q.noStairs() ? null : fl.heightAt(x, z + hl);
            return null;
        },
        halfSpan: hl + fl.len,
        halfWidth: hw,
        landEnd: hl
    };
    return g;
}
export function stepsPiece(PAL, paper, v = 0, seed = 1, q = {}) {
    const n = STEPS.nSolo, top = (n + 1) * STEPS.rise, hl = STEPS.landing / 2, hw = STEPS.w / 2;
    const base = {
        paper,
        ...cardOpts(seed),
        ...q.ppu ? {
            pxPerUnit: q.ppu
        } : {}
    };
    const K = `steps:${base.pxPerUnit}:`;
    const g = new THREE.Group();
    const { sides, deckG } = plinth(PAL, base, K, g, {
        hl,
        hw: hw + STEPS.cheek,
        h: top,
        open: false,
        seed,
        moss: false,
        ends: [
            1
        ]
    });
    const fl = stepFlight(PAL, base, K + 'st:', {
        n,
        rise: STEPS.rise,
        run: STEPS.run,
        w: STEPS.w,
        top
    });
    const FL = new THREE.Group();
    FL.position.z = -hl;
    const flp = new THREE.Group();
    FL.add(flp);
    flp.add(fl.group);
    g.add(FL);
    g.userData.follow = (p)=>{
        const ks = smooth01(0.2, 1, p);
        for (const pv of sides)pv.rotation.x = -Math.PI / 2 + 0.01 + (Math.PI / 2 - 0.01) * ks;
        deckG.position.y = 0.014 + (top + THICK) * smooth01(0.3, 1, p);
        flp.scale.y = Math.max(0.01, smooth01(0.3, 1, p));
    };
    g.userData.follow(1);
    g.userData.walk = {
        heightAt: (x, z)=>Math.abs(x) <= hw - 0.12 && z >= -hl && z <= hl + EDGE ? top + THICK : z < -hl ? fl.heightAt(x, z + hl) : null,
        halfSpan: hl + fl.len,
        halfWidth: hw
    };
    return g;
}
export const QUAY = {
    len: 7,
    d: 2.4,
    h: 0.65,
    pier: [
        0.8,
        0.3
    ],
    coping: 0.8,
    copeL: [
        2.5,
        4
    ],
    stairsEvery: 10,
    stairW: 3.4,
    zig: 0.6,
    apron: 9,
    wline: 0.3,
    wlTone: [
        0.6,
        0.66
    ],
    wlSoft: 0.08,
    bollard: [
        0.6,
        0.85
    ],
    bolCap: 0.72,
    mouth: [
        0.5,
        0.9,
        0.22
    ]
};
const APRON = new Map();
const WLM = new Map();
function wlineMat(water) {
    if (!WLM.has(water)) {
        const cv = document.createElement('canvas');
        cv.width = 64;
        cv.height = 4;
        const g = cv.getContext('2d'), gr = g.createLinearGradient(0, 0, 64, 0), W = WLINE.w + WLINE.ripple * 2, a = WLINE.w / W, b = (WLINE.w + WLINE.ripple) / W;
        gr.addColorStop(0, tone(water, WLINE.deep));
        gr.addColorStop(a * 0.6, tone(water, WLINE.deep + 0.04));
        gr.addColorStop(a, tone(water, WLINE.deep + 0.08) + '90');
        gr.addColorStop(1, tone(water, WLINE.deep + 0.1) + '00');
        g.fillStyle = gr;
        g.fillRect(0, 0, 64, 4);
        const tex = new THREE.CanvasTexture(cv);
        tex.colorSpace = THREE.SRGBColorSpace;
        WLM.set(water, new THREE.MeshLambertMaterial({
            map: tex,
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide
        }));
    }
    return WLM.get(water);
}
export function apronMat(water) {
    if (!APRON.has(water)) {
        const W = QUAY.apron, ppu = 24, cv = document.createElement('canvas');
        cv.width = Math.ceil(W * ppu);
        cv.height = 8;
        const g = cv.getContext('2d'), gr = g.createLinearGradient(0, 0, cv.width, 0), wl = QUAY.wline / W;
        gr.addColorStop(0, tone(water, QUAY.wlTone[0]));
        gr.addColorStop(wl, tone(water, QUAY.wlTone[1]));
        gr.addColorStop(wl + QUAY.wlSoft, tone(water, 0.96));
        gr.addColorStop(0.55, water);
        gr.addColorStop(0.8, water + '80');
        gr.addColorStop(1, water + '00');
        g.fillStyle = gr;
        g.fillRect(0, 0, cv.width, cv.height);
        const tex = new THREE.CanvasTexture(cv);
        tex.colorSpace = THREE.SRGBColorSpace;
        APRON.set(water, new THREE.MeshLambertMaterial({
            map: tex,
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide
        }));
    }
    return APRON.get(water);
}
function flatQuad(mat, pts, uvs) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts.flatMap(([x, z])=>[
            x,
            0,
            z
        ]), 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(pts.flatMap(()=>[
            0,
            1,
            0
        ]), 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs.flat(), 2));
    geo.setIndex([
        0,
        2,
        1,
        0,
        3,
        2
    ]);
    const m = new THREE.Mesh(geo, mat);
    m.userData.flat = true;
    m.renderOrder = 1;
    m.receiveShadow = true;
    return m;
}
function quayApron(water, x0, hl, tIn = 0, tOut = 0) {
    const W = QUAY.apron, eo = W * Math.tan(tOut / 2), ei = W * Math.tan(tIn / 2), e = 0.3;
    return flatQuad(apronMat(water), [
        [
            x0,
            -hl - e
        ],
        [
            x0,
            hl + e
        ],
        [
            x0 - W,
            hl + e + eo
        ],
        [
            x0 - W,
            -hl - e - ei
        ]
    ], [
        [
            0,
            0
        ],
        [
            0,
            1
        ],
        [
            1,
            1
        ],
        [
            1,
            0
        ]
    ]);
}
const BOLC = new Map();
export function quay(PAL, paper, v = 0, seed = 1, q = {}) {
    const hl = QUAY.len / 2, hw = QUAY.d / 2, h = QUAY.h;
    const base = {
        paper,
        ...cardOpts(seed),
        ...q.ppu ? {
            pxPerUnit: q.ppu
        } : {}
    };
    const K = `quay:${base.pxPerUnit}:`;
    const g = new THREE.Group();
    const deckC = tone(stoneDeck(PAL), 0.8);
    const deckPaint = (P)=>{
        P.fill(deckC);
        P.felt(0.25);
        P.layer((gg)=>{
            gg.fillRect(hw + SIDE_OUT - 0.35, P.box.y0 - 1, 1, P.box.h + 2);
        }, tone(deckC, 0.86), {
            lip: 0,
            shadow: 0.2,
            depth: 0.1
        });
    };
    const { sides, deckG } = plinth(PAL, base, K, g, {
        hl,
        hw,
        h,
        open: false,
        seed,
        moss: true,
        ends: [],
        deckPaint
    });
    const cx = -hw - SIDE_OUT, cw = QUAY.coping, copeC = tone(stoneDeck(PAL), 1.16), ov = 0.12;
    const ck = STEPS.cheek, gap = v ? QUAY.stairW / 2 + ck + QUAY.mouth[0] : 0;
    const r = rng(seed + 31), a0 = v ? gap : -hl;
    const ends = [];
    {
        let y = a0;
        while(y < hl - 1.2){
            ends.push(y);
            y += QUAY.copeL[0] + r() * (QUAY.copeL[1] - QUAY.copeL[0]);
        }
        ends.push(hl);
    }
    const paintCope = (P)=>{
        P.fill(mix(copeC, PAL.ink, 0.5));
        for(let i = 0; i + 1 < ends.length; i++)P.layer((gg)=>{
            gg.fillRect(cx - ov + 0.02, -ends[i + 1] + 0.035, cw + ov - 0.04, ends[i + 1] - ends[i] - 0.07);
        }, tone(copeC, [
            1,
            0.9,
            1.1
        ][i % 3]), {
            lip: 0.5,
            shadow: 0.6,
            depth: 0.4
        });
        P.layer((gg)=>{
            gg.fillRect(cx - ov - 1, P.box.y0 - 1, 1.12, P.box.h + 2);
        }, tone(copeC, 1.32), {
            lip: 0.2,
            shadow: 0.2,
            depth: 0.1
        });
    };
    for (const sgn of v ? [
        1,
        -1
    ] : [
        1
    ]){
        const za = sgn > 0 ? a0 : -hl, zb = sgn > 0 ? hl : -a0;
        const cope = cut(`${K}cope${v ? 'S' : ''}`, [
            [
                cx - ov,
                za
            ],
            [
                cx + cw,
                za
            ],
            [
                cx + cw,
                zb
            ],
            [
                cx - ov,
                zb
            ]
        ].map(([x, z])=>[
                x,
                -z
            ]), {
            ...base,
            seed: seed + 20,
            folds: [],
            back: 'kraft',
            contact: false,
            paint: paintCope
        });
        cope.rotation.x = -Math.PI / 2;
        cope.position.y = 0.012;
        deckG.add(cope);
    }
    const pierG = new THREE.Group();
    g.add(pierG);
    {
        const [pw, up] = QUAY.pier, d0 = 2 * (hw + SIDE_OUT + 0.06), b = pierBox(PAL, base, K + 'pil:', {
            w: pw,
            d: d0,
            hh: h + up
        }, -1);
        b.position.set(0, 0, hl);
        b.rotation.y = (q.turn || 0) / 2;
        pierG.add(b);
    }
    if (v) for (const e of [
        1,
        -1
    ]){
        const [mw, md, mu] = QUAY.mouth, b = pierBox(PAL, base, K + 'pil:', {
            w: mw,
            d: md,
            hh: h + mu
        }, -1);
        b.position.set(cx + md / 2, 0, e * (gap - mw / 2));
        pierG.add(b);
    }
    else if (q.bollard) {
        const [bw, bu] = QUAY.bollard, hh = h + bu, nk = hh - bw * 0.4;
        const st = tone(stoneFace(PAL), 1.08), bg = new THREE.Group();
        bg.position.set(cx + cw / 2 - ov / 2, 0, -hl * 0.35);
        pierG.add(bg);
        for (const [r0, r1, y0, y1, c] of [
            [
                bw * 0.36,
                bw * 0.36,
                0,
                nk - 0.05,
                st
            ],
            [
                bw * 0.28,
                bw * 0.28,
                nk - 0.05,
                nk + 0.07,
                mix(st, PAL.ink, 0.45)
            ],
            [
                bw * 0.46,
                bw * 0.56,
                nk + 0.07,
                hh,
                tone(st, QUAY.bolCap)
            ]
        ]){
            const gk = `${r0}|${y1 - y0}|${c}`;
            if (!BOLC.has(gk)) BOLC.set(gk, [
                new THREE.CylinderGeometry(r0, r1, y1 - y0, 10),
                paperMaterial({
                    color: c,
                    normalMap: paper.normalMap
                })
            ]);
            const [cg, cm] = BOLC.get(gk), m = new THREE.Mesh(cg, cm);
            m.position.y = (y0 + y1) / 2;
            bg.add(m);
        }
    }
    const ap = q.noApron ? null : quayApron(q.water || PAL.water, cx + 0.02, hl, q.turnIn || 0, q.turn || 0);
    if (ap) {
        ap.position.y = 0.02;
        g.add(ap);
    }
    let fl = null, flp = null;
    if (v) {
        fl = stepFlight(PAL, base, K + 'st:', {
            n: STEPS.n,
            rise: STEPS.rise,
            run: STEPS.run,
            w: QUAY.stairW,
            top: h,
            wet: true,
            ring: false
        });
        const FL = new THREE.Group();
        FL.position.x = cx;
        FL.rotation.y = Math.PI / 2;
        flp = new THREE.Group();
        FL.add(flp);
        flp.add(fl.group);
        g.add(FL);
        const fx = cx - fl.len - 0.09, sw = QUAY.stairW / 2 + ck + 0.02, W = WLINE.w + WLINE.ripple, wl = flatQuad(wlineMat(q.water || PAL.water), [
            [
                fx,
                -sw
            ],
            [
                fx,
                sw
            ],
            [
                fx - W,
                sw
            ],
            [
                fx - W,
                -sw
            ]
        ], [
            [
                0,
                0
            ],
            [
                0,
                1
            ],
            [
                1,
                1
            ],
            [
                1,
                0
            ]
        ]);
        wl.position.y = 0.03;
        g.add(wl);
    }
    g.userData.follow = (p)=>{
        const ks = smooth01(0.2, 1, p);
        for (const pv of sides)pv.rotation.x = -Math.PI / 2 + 0.01 + (Math.PI / 2 - 0.01) * ks;
        deckG.position.y = 0.014 + (h + THICK) * smooth01(0.3, 1, p);
        pierG.scale.y = Math.max(0.01, ks);
        if (ap) ap.visible = p > 0.4;
        if (flp) flp.scale.y = Math.max(0.01, smooth01(0.3, 1, p));
    };
    g.userData.follow(1);
    g.userData.walk = {
        heightAt: (x, z)=>{
            if (Math.abs(z) <= hl + EDGE && x >= -hw - SIDE_OUT && x <= hw + EDGE) return h + THICK;
            if (fl && x < -hw - SIDE_OUT) return q.noStairs && q.noStairs() ? null : fl.heightAt(z, -(-x - hw - SIDE_OUT));
            return null;
        },
        halfSpan: hl,
        halfWidth: hw
    };
    return g;
}
export function quayRun(PAL, paper, seed = 1, q = {}) {
    const g = new THREE.Group(), segs = [], n = 4, J = [];
    for(let k = 0; k <= n; k++)J.push([
        (k % 2 ? 1 : -1) * QUAY.zig,
        (k - n / 2) * QUAY.len
    ]);
    const yaws = [];
    for(let k = 0; k < n; k++)yaws.push(Math.atan2(J[k + 1][0] - J[k][0], J[k + 1][1] - J[k][1]));
    for(let k = 0; k < n; k++){
        const s = quay(PAL, paper, k === 1 ? 1 : 0, seed, {
            ...q,
            turn: k + 1 < n ? yaws[k + 1] - yaws[k] : 0,
            turnIn: k ? yaws[k] - yaws[k - 1] : 0,
            bollard: k % 2 === 0
        });
        s.position.set((J[k][0] + J[k + 1][0]) / 2, 0, (J[k][1] + J[k + 1][1]) / 2);
        s.rotation.y = yaws[k];
        g.add(s);
        segs.push(s);
    }
    g.userData.follow = (p)=>{
        for (const sg of segs)sg.userData.follow(p);
    };
    g.userData.walk = {
        heightAt: (x, z)=>{
            let best = null;
            for (const sg of segs){
                const dx = x - sg.position.x, dz = z - sg.position.z, co = Math.cos(sg.rotation.y), si = Math.sin(sg.rotation.y), y = sg.userData.walk.heightAt(dx * co - dz * si, dx * si + dz * co);
                if (y != null && (best == null || y > best)) best = y;
            }
            return best;
        },
        halfSpan: n * QUAY.len / 2,
        halfWidth: QUAY.d / 2
    };
    return g;
}
export const RENTAL = {
    k: 1.6,
    maxAng: 0.87,
    n: 5,
    gap: 1.75,
    wheel: 0.37,
    spokes: 6,
    post: [
        0.26,
        0.34,
        0.62
    ],
    sign: [
        2.5,
        3.4,
        1.8
    ],
    signOff: 2.8,
    frameTone: 1.0,
    tube: 0.07,
    lean: 0.05,
    bar: 0.35,
    roof: [
        0.8,
        0.45
    ],
    text: 0.66,
    tint: 0.06,
    crankR: 0.13
};
const paintDark = (PAL)=>(P)=>{
        P.fill(mix(PAL.tile, PAL.ink, 0.35));
        P.felt(0.15);
    };
const plainBox = (paper, w, h, d, color)=>{
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paperMaterial({
        color,
        normalMap: paper.normalMap,
        normalScale: 0.4
    }));
    m.castShadow = m.receiveShadow = true;
    m.position.y = h / 2;
    return m;
};
function bike(PAL, base, K, r1 = ()=>0.5) {
    const G = new THREE.Group(), r = RENTAL.wheel, t = RENTAL.tube;
    const Rh = [
        -0.62,
        r
    ], F = [
        0.62,
        r
    ], B = [
        -0.08,
        0.3
    ], S = [
        -0.28,
        0.92
    ], Hd = [
        0.42,
        0.86
    ];
    const shrink = (tri)=>{
        const c = [
            (tri[0][0] + tri[1][0] + tri[2][0]) / 3,
            (tri[0][1] + tri[1][1] + tri[2][1]) / 3
        ];
        return tri.map(([x, y])=>{
            const dx = x - c[0], dy = y - c[1], l = Math.hypot(dx, dy) || 1, k = Math.max(0, l - t * 2.2) / l;
            return [
                c[0] + dx * k,
                c[1] + dy * k
            ];
        });
    };
    const frame = [
        Rh,
        B,
        F,
        [
            Hd[0] + 0.05,
            Hd[1]
        ],
        [
            0.56,
            0.78
        ],
        [
            0.92,
            0.8
        ],
        [
            0.9,
            1.05
        ],
        [
            0.6,
            1.05
        ],
        [
            0.6,
            1.17
        ],
        [
            0.37,
            1.15
        ],
        [
            0.36,
            Hd[1] + 0.04
        ],
        [
            S[0] + 0.04,
            S[1] + 0.02
        ],
        [
            S[0] + 0.04,
            1.0
        ],
        [
            -0.12,
            1.02
        ],
        [
            -0.12,
            1.07
        ],
        [
            -0.48,
            1.07
        ],
        [
            -0.48,
            1.02
        ],
        [
            S[0] - 0.05,
            1.0
        ],
        [
            S[0] - 0.05,
            S[1]
        ]
    ];
    const holes = [
        shrink([
            Rh,
            B,
            S
        ]),
        shrink([
            B,
            F,
            Hd
        ]),
        shrink([
            B,
            Hd,
            S
        ])
    ];
    const fc = tone(PAL.cinnabar, RENTAL.frameTone);
    const fr = cut(`${K}frame`, frame, {
        ...base,
        seed: base.seed + 100,
        holes,
        folds: [],
        back: 'mirror',
        contact: false,
        paint: (P)=>{
            P.fill(tone(fc, 0.72));
            P.layer((gg)=>{
                gg.lineCap = 'round';
                gg.lineWidth = t * 1.6;
                gg.beginPath();
                for (const [a, b] of [
                    [
                        Rh,
                        B
                    ],
                    [
                        B,
                        F
                    ],
                    [
                        B,
                        S
                    ],
                    [
                        S,
                        Hd
                    ],
                    [
                        Hd,
                        F
                    ],
                    [
                        Rh,
                        S
                    ],
                    [
                        B,
                        Hd
                    ]
                ]){
                    gg.moveTo(a[0], a[1] + 0.01);
                    gg.lineTo(b[0], b[1] + 0.01);
                }
                gg.stroke();
            }, fc, {
                lip: 0.4,
                shadow: 0.5,
                depth: 0.3
            });
            P.layer((gg)=>{
                gg.lineCap = 'round';
                gg.lineWidth = t * 0.45;
                gg.beginPath();
                gg.moveTo(S[0] + 0.05, S[1] + 0.02);
                gg.lineTo(Hd[0] - 0.03, Hd[1] + 0.03);
                gg.moveTo(Rh[0] + 0.05, Rh[1] + 0.05);
                gg.lineTo(S[0] - 0.02, S[1] - 0.04);
                gg.stroke();
            }, tone(fc, 1.32), {
                lip: 0.2,
                shadow: 0.2,
                depth: 0.1
            });
            P.layer((gg)=>{
                gg.beginPath();
                for (const [x, y] of [
                    B,
                    S,
                    Hd
                ]){
                    gg.moveTo(x + t * 0.95, y);
                    gg.arc(x, y, t * 0.95, 0, 6.3);
                }
                gg.fill();
            }, PAL.ochre, {
                lip: 0.3,
                shadow: 0.4,
                depth: 0.2
            });
            P.layer((gg)=>{
                gg.save();
                gg.translate((B[0] + Hd[0]) / 2, (B[1] + Hd[1]) / 2);
                gg.rotate(Math.atan2(Hd[1] - B[1], Hd[0] - B[0]));
                gg.fillRect(-0.13, -0.03, 0.26, 0.06);
                gg.restore();
            }, PAL.cream, {
                lip: 0.3,
                shadow: 0.3,
                depth: 0.2
            });
            const bk = mix(PAL.ochre, PAL.ink, 0.45);
            P.layer((gg)=>{
                gg.fillRect(0.56, 0.78, 0.36, 0.27);
            }, bk, {
                lip: 0.3,
                shadow: 0.4,
                depth: 0.3
            });
            P.layer((gg)=>{
                gg.beginPath();
                for(let x = 0.6; x < 0.9; x += 0.06)gg.rect(x, 0.8, 0.022, 0.23);
                for(let y = 0.83; y < 1.03; y += 0.06)gg.rect(0.58, y, 0.32, 0.018);
                gg.fill();
            }, tone(bk, 1.45), {
                lip: 0,
                shadow: 0.2,
                depth: 0.1
            });
            P.layer((gg)=>{
                gg.fillRect(-0.5, 0.99, 0.4, 0.1);
                gg.fillRect(0.36, 1.09, 0.26, 0.1);
            }, PAL.ink, {
                lip: 0.2,
                shadow: 0.3,
                depth: 0.2
            });
        }
    });
    fr.position.z = 0.012;
    G.add(fr);
    {
        const t = 1 + (r1() - 0.5) * 2 * RENTAL.tint, cl = (m)=>{
            const c = m.clone();
            if (c.color) c.color.setRGB(t, t * (1 + (r1() - 0.5) * 0.04), t);
            return c;
        };
        fr.traverse((o)=>{
            if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(cl) : cl(o.material);
        });
    }
    const circ = (rad, n = 28, a0 = 0, a1 = Math.PI * 2)=>Array.from({
            length: n + 1
        }, (_, i)=>{
            const a = a0 + (a1 - a0) * i / n;
            return [
                Math.cos(a) * rad,
                Math.sin(a) * rad
            ];
        });
    const ns = RENTAL.spokes, wheel = circ(r).slice(0, -1), sp = 0.028, wholes = [];
    for(let k = 0; k < ns; k++){
        const a0 = k * 2 * Math.PI / ns + sp / (r * 0.5), a1 = (k + 1) * 2 * Math.PI / ns - sp / (r * 0.5), am = (a0 + a1) / 2;
        wholes.push([
            [
                Math.cos(am) * 0.08,
                Math.sin(am) * 0.08
            ],
            ...circ(r - 0.09, 8, a0, a1)
        ]);
    }
    for (const [wx, wy] of [
        Rh,
        F
    ]){
        const w = cut(`${K}wheel`, wheel, {
            ...base,
            seed: base.seed + 102,
            holes: wholes,
            folds: [],
            back: 'mirror',
            contact: false,
            paint: (P)=>{
                P.fill(tone(PAL.stone, 0.95));
                P.layer((gg)=>{
                    gg.beginPath();
                    gg.arc(0, 0, r + 0.01, 0, Math.PI * 2);
                    gg.arc(0, 0, r - 0.055, 0, Math.PI * 2, true);
                    gg.fill();
                }, mix(PAL.ink, PAL.ochre, 0.2), {
                    lip: 0.2,
                    shadow: 0.08,
                    depth: 0.1
                });
                P.layer((gg)=>{
                    gg.beginPath();
                    gg.arc(0, 0, 0.075, 0, Math.PI * 2);
                    gg.fill();
                }, tone(PAL.stone, 0.6), {
                    lip: 0.3,
                    shadow: 0.3,
                    depth: 0.2
                });
            }
        });
        w.position.set(wx, wy, 0);
        G.add(w);
    }
    const bar = cut(`${K}dark`, [
        [
            -0.28,
            -0.03
        ],
        [
            0.28,
            -0.03
        ],
        [
            0.28,
            0.03
        ],
        [
            -0.28,
            0.03
        ]
    ], {
        ...base,
        seed: base.seed + 104,
        folds: [],
        back: 'mirror',
        contact: false,
        paint: paintDark(PAL)
    });
    bar.rotation.y = Math.PI / 2 + (r1() - 0.5) * 2 * RENTAL.bar;
    bar.position.set(0.5, 1.13, 0);
    bar.name = 'handlebar';
    G.add(bar);
    return G;
}
export function rentalBike(PAL, paper, seed = 1, q = {}) {
    const base = {
        paper,
        ...cardOpts(seed),
        ...q.ppu ? {
            pxPerUnit: q.ppu
        } : {}
    };
    const G = bike(PAL, base, `rental:${base.pxPerUnit}:`, rng(seed + 900));
    const cr = new THREE.Group();
    cr.name = 'crank';
    cr.position.set(-0.08, 0.36, 0);
    G.add(cr);
    for(let i = 0; i < 2; i++){
        const arm = new THREE.Group(), rod = plainBox(paper, 0.035, RENTAL.crankR, 0.03, mix(PAL.cinnabar, PAL.ink, 0.4)), ped = new THREE.Group(), pl = plainBox(paper, 0.16, 0.035, 0.17, '#c79a5c');
        rod.position.z = i ? 0.1 : -0.1;
        ped.position.y = RENTAL.crankR;
        ped.add(pl);
        arm.add(rod, ped);
        cr.add(arm);
    }
    return G;
}
export const rentalAng = (cam)=>{
    const ca = (cam % Math.PI + Math.PI * 1.5) % Math.PI - Math.PI / 2;
    return Math.max(-RENTAL.maxAng, Math.min(RENTAL.maxAng, ca));
};
export function rental(PAL, paper, v = 0, seed = 1, q = {}) {
    const base = {
        paper,
        ...cardOpts(seed),
        ...q.ppu ? {
            pxPerUnit: q.ppu
        } : {}
    };
    const K = `rental:${base.pxPerUnit}:`;
    const g = new THREE.Group(), pivots = [], n = RENTAL.n, z0 = -((n - 1) * RENTAL.gap) / 2, r1 = rng(seed + 900);
    const cam = q.cam ?? -Math.PI / 2;
    let ca = (cam % Math.PI + Math.PI * 1.5) % Math.PI - Math.PI / 2;
    ca = Math.max(-RENTAL.maxAng, Math.min(RENTAL.maxAng, ca));
    const yaw = Math.PI + ca, fx = Math.cos(yaw), fz = -Math.sin(yaw);
    const [pw, pd, ph] = RENTAL.post;
    for(let i = 0; i < n; i++){
        const z = z0 + i * RENTAL.gap;
        const pv = new THREE.Group();
        pv.position.set(0, 0, z);
        g.add(pv);
        const post = new THREE.Group();
        post.add(plainBox(paper, pw, ph, pd, mix(PAL.tile, PAL.ink, 0.3)));
        const pad = plainBox(paper, pw * 0.9, 0.05, pd * 0.8, PAL.jade);
        pad.position.y = ph + 0.02;
        pad.rotation.x = 0;
        post.add(pad);
        post.position.set(fx * 0.98 * RENTAL.k, 0, fz * 0.98 * RENTAL.k);
        post.scale.setScalar(RENTAL.k);
        post.rotation.y = yaw;
        pv.add(post);
        const b = bike(PAL, base, K, r1), lean = new THREE.Group();
        lean.rotation.y = yaw;
        lean.add(b);
        b.rotation.x = (r1() - 0.5) * 2 * RENTAL.lean;
        b.scale.setScalar(RENTAL.k);
        pv.add(lean);
        pivots.push(pv);
    }
    const [sh, sw, sbh] = RENTAL.sign, sx = 0.2, sz = z0 - RENTAL.signOff, top = sh + sbh;
    const sg = new THREE.Group();
    sg.position.set(sx, 0, sz);
    g.add(sg);
    pivots.push(sg);
    const sgy = new THREE.Group();
    sgy.rotation.y = cam + Math.PI / 2;
    sg.add(sgy);
    for (const a of [
        0,
        Math.PI / 2
    ]){
        const p = cut(`${K}dark`, [
            [
                -0.09,
                0
            ],
            [
                0.09,
                0
            ],
            [
                0.09,
                top + 0.1
            ],
            [
                -0.09,
                top + 0.1
            ]
        ], {
            ...base,
            seed: seed + 110,
            folds: [],
            back: 'mirror',
            contact: false,
            paint: paintDark(PAL)
        });
        p.rotation.y = a;
        sgy.add(p);
    }
    const paintBoard = (P)=>{
        P.fill(PAL.jade);
        P.felt(0.12);
        P.layer((gg)=>{
            gg.beginPath();
            gg.rect(-sw / 2 + 0.07, sh + 0.07, sw - 0.14, sbh - 0.14);
            gg.rect(-sw / 2 + 0.11, sh + 0.11, sw - 0.22, sbh - 0.22);
            gg.fill('evenodd');
        }, '#f4f1e6', {
            lip: 0.2,
            shadow: 0.3,
            depth: 0.2
        });
        P.draw((gg)=>{
            gg.save();
            gg.scale(1, -1);
            gg.fillStyle = '#f4f1e6';
            gg.textAlign = 'center';
            gg.textBaseline = 'middle';
            gg.font = `bold ${sbh * RENTAL.text}px "PingFang SC","Heiti SC",sans-serif`;
            gg.fillText('租车', -sw * 0.13, -(sh + sbh * 0.5));
            gg.restore();
            const u = sbh / 1.1;
            gg.strokeStyle = '#f4f1e6';
            gg.lineWidth = 0.06 * u;
            const cy = sh + sbh * 0.38, x0 = sw * 0.25, x1 = sw * 0.25 + 0.36 * u;
            for (const cxw of [
                x0,
                x1
            ]){
                gg.beginPath();
                gg.arc(cxw, cy, 0.13 * u, 0, Math.PI * 2);
                gg.stroke();
            }
            gg.beginPath();
            gg.moveTo(x0, cy);
            gg.lineTo((x0 + x1) / 2, cy + 0.26 * u);
            gg.lineTo(x1, cy);
            gg.moveTo((x0 + x1) / 2 - 0.1 * u, cy + 0.31 * u);
            gg.lineTo((x0 + x1) / 2 + 0.05 * u, cy + 0.31 * u);
            gg.stroke();
        });
    };
    const board = cut(`${K}board`, [
        [
            -sw / 2,
            sh
        ],
        [
            sw / 2,
            sh
        ],
        [
            sw / 2,
            top
        ],
        [
            -sw / 2,
            top
        ]
    ], {
        ...base,
        seed: seed + 112,
        folds: [],
        back: 'kraft',
        contact: false,
        paint: paintBoard
    });
    board.rotation.y = -Math.PI / 2;
    board.position.x = -0.07;
    sgy.add(board);
    const [rk, rd] = RENTAL.roof, roof = plainBox(paper, rd, 0.05, sw * rk, mix(PAL.cream, PAL.stone, 0.35));
    roof.position.y = top + 0.1;
    sgy.add(roof);
    g.userData.follow = (p)=>{
        pivots.forEach((pv, i)=>{
            const ki = smooth01(0.15 + 0.08 * (i % 3), 1, p);
            if (pv === sg) pv.rotation.z = Math.PI / 2 * (1 - ki);
            else pv.rotation.x = -Math.PI / 2 * (1 - ki);
        });
    };
    g.userData.follow(1);
    g.userData.reach = 0.98 * RENTAL.k * Math.abs(fx) + pd * RENTAL.k;
    g.userData.foot = {
        w: 2.4,
        d: n * RENTAL.gap + RENTAL.signOff + 1
    };
    g.userData.walk = {
        heightAt: ()=>null,
        halfSpan: (n * RENTAL.gap + RENTAL.signOff) / 2,
        halfWidth: 1.2
    };
    return g;
}
