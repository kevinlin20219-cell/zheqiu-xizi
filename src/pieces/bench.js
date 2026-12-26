import * as THREE from 'three';
import { mix, tone } from './build3c.js';
import { cut, cardOpts, fuse, telescope } from './build3e.js';
import { BENCH_VAR, benchMotif } from './props3c.js';
export const SEAT = {
    hw: [
        2.3,
        2.15,
        2.45,
        2.25
    ],
    y: 1.2,
    slats: [
        -0.24,
        0.17,
        0.58
    ],
    slat: [
        0.36,
        0.13
    ],
    back: [
        1.36,
        -0.4,
        1.34,
        0.2,
        0.14
    ],
    arm: [
        -0.5,
        0.86,
        1.78,
        0.32,
        0.13
    ],
    inset: 0.24,
    side: 0.2,
    frame: [
        [
            -0.8,
            0
        ],
        [
            -0.54,
            0
        ],
        [
            -0.38,
            0.9
        ],
        [
            0.44,
            0.9
        ],
        [
            0.52,
            0
        ],
        [
            0.8,
            0
        ],
        [
            0.76,
            1.72
        ],
        [
            0.56,
            1.72
        ],
        [
            0.58,
            1.14
        ],
        [
            -0.44,
            1.14
        ],
        [
            -0.74,
            2.62
        ],
        [
            -0.94,
            2.62
        ],
        [
            -0.66,
            1.05
        ]
    ],
    panel: [
        0.74,
        0.62
    ]
};
const PPU = 30;
export const benchHeight = ()=>SEAT.back[0] + SEAT.back[2] + 0.1;
export const benchFoot = (v)=>[
        SEAT.hw[v],
        0.94
    ];
export const isBenchKey = (k)=>/^benchT[0-3]$/.test(k);
const woodOf = (PAL, v)=>[
        tone(mix(PAL.ochre, PAL.persimmon, 0.42), 0.98),
        tone(mix(PAL.ochre, PAL.persimmon, 0.3), 0.9),
        tone(mix(PAL.ochre, PAL.stone, 0.35), 0.88),
        tone(mix(PAL.pillar, PAL.ochre, 0.25), 0.72)
    ][v];
export function benchSolid(PAL, paper, seed = 1, q = {}, v = 0) {
    const base = cardOpts(paper, seed, {
        ppu: PPU,
        effects: 0,
        ...q
    }), K = `bn${v}:${base.pxPerUnit}:`, g = new THREE.Group(), T = new THREE.Group(), hw = SEAT.hw[v], wood = woodOf(PAL, v), dark = tone(wood, 0.62), V = BENCH_VAR[v];
    const board = (key, pts, th, color, paint = null)=>cut(`${K}${key}`, pts, {
            ...base,
            back: 'mirror',
            contact: false,
            thickness: th,
            edgeColor: tone(color, 0.82),
            paint: paint || ((P)=>{
                const { box } = P;
                P.gradient(tone(color, 0.94), tone(color, 1.06), 90);
                P.felt(0.14);
                P.draw((c)=>{
                    c.strokeStyle = tone(color, 0.78);
                    c.lineWidth = 0.022;
                    for (const u of [
                        0.32,
                        0.68
                    ]){
                        c.beginPath();
                        c.moveTo(box.x0, box.y0 + box.h * u);
                        c.lineTo(box.x1, box.y0 + box.h * u);
                        c.stroke();
                    }
                });
            })
        });
    const rect = (a, b)=>[
            [
                -a,
                -b
            ],
            [
                a,
                -b
            ],
            [
                a,
                b
            ],
            [
                -a,
                b
            ]
        ];
    for (const s of [
        -1,
        1
    ]){
        const f = board('frame', SEAT.frame, SEAT.side, dark);
        f.rotation.y = -Math.PI / 2;
        f.position.x = s * (hw - SEAT.inset);
        T.add(f);
        const [z0, z1, y, w, t] = SEAT.arm, a = board('arm', rect((z1 - z0) / 2, w / 2), t, wood);
        a.rotation.set(-Math.PI / 2, 0, Math.PI / 2, 'YXZ');
        a.position.set(s * (hw - SEAT.inset), y, (z0 + z1) / 2);
        T.add(a);
    }
    for (const z of SEAT.slats){
        const m = board('slat', rect(hw, SEAT.slat[0] / 2), SEAT.slat[1], wood);
        m.rotation.x = -Math.PI / 2;
        m.position.set(0, SEAT.y, z);
        T.add(m);
    }
    const [y0, z0, bh, lean, bt] = SEAT.back, bw = hw - 0.06, c = 0.16;
    const b = board('back', [
        [
            -bw,
            0
        ],
        [
            bw,
            0
        ],
        [
            bw,
            bh - c
        ],
        [
            bw - c,
            bh
        ],
        [
            -bw + c,
            bh
        ],
        [
            -bw,
            bh - c
        ]
    ], bt, wood, (P)=>{
        P.gradient(tone(wood, 0.94), tone(wood, 1.06), 90);
        P.felt(0.14);
        const pw = bw * 2 * SEAT.panel[0], ph = bh * SEAT.panel[1], yc = bh * 0.5;
        P.layer((m)=>m.fillRect(-pw / 2, yc - ph / 2, pw, ph), V.panel, {
            lip: 0.8,
            shadow: 0.8,
            depth: 0.5
        });
        if (V.motif === 'plain') P.draw((m)=>{
            m.fillStyle = tone(V.panel, 0.6);
            for (const u of [
                -0.17,
                0.17
            ])m.fillRect(-pw * 0.44, yc + ph * u - 0.02, pw * 0.88, 0.04);
        });
        else P.layer((m)=>benchMotif(m, pw, ph, yc, V.motif), '#000', {
            lip: 0.5,
            shadow: 0.6,
            depth: 0.4
        });
    });
    b.rotation.x = -lean;
    b.position.set(0, y0, z0);
    T.add(b);
    const H = benchHeight();
    g.add(fuse(T));
    telescope(g, [
        {
            G: g.children[0],
            h: H,
            full: H + 0.4
        }
    ]);
    g.userData.foot = {
        len: 2 * hw,
        width: 2 * benchFoot(v)[1]
    };
    g.userData.stages = [
        {
            h: H,
            full: H + 0.4
        }
    ];
    return g;
}
