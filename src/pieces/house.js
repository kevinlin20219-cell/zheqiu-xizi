import * as THREE from 'three';
import { rng } from 'papercraft/lib/paperkit-2d.js';
import { mix, tone } from './build3c.js';
import { cut, cardOpts, fuse, facet, rectRing, latheMesh, telescope, hipSkirt, hipGable, stoneBase, paintTile, paintUnder, glowCut, tpTile, tpWood, lfPaper, lfLattice, GLOW } from './build3e.js';
const HIP = {
    out: 0.8,
    drop: 0.25,
    inset: 0.45,
    hip: 0.5,
    gable: 1.75,
    over: 0.25,
    lift: 0.42,
    pow: 4,
    horn: 0.85
}, RIDGE = {
    h: 0.32,
    owl: 0.8,
    pearl: 0.16,
    thick: 0.26,
    pearlTone: 0.7
}, HORN = [
    0.75,
    0.8
];
export const HOUSES = [
    {
        id: 'tea',
        name: '茶室·三间歇山',
        style: 'tea',
        sign: '茶室',
        base: {
            hw: 3.75,
            hd: 3.0,
            h: 0.4,
            stepW: 2.4,
            steps: 1,
            run: 0.45
        },
        hall: {
            hw: 3.2,
            hd: 1.8,
            h: 4.6
        },
        bays: 3,
        porch: {
            z: 0.95,
            rad: 0.13
        },
        roof: {
            kind: 'hip',
            ...HIP,
            out: 0.95
        },
        flag: '茶'
    },
    {
        id: 'teaTower',
        name: '茶楼·两层',
        style: 'tea',
        sign: '清茶',
        base: {
            hw: 3.7,
            hd: 2.9,
            h: 0.4,
            stepW: 2.2,
            steps: 1,
            run: 0.45
        },
        hall: {
            hw: 3.2,
            hd: 2.3,
            h: 4.3
        },
        bays: 3,
        upper: {
            inset: 0.5,
            h: 2.9
        },
        eave: {
            out: 0.8,
            drop: 0.2,
            inset: 0.5,
            lift: 0.36,
            pow: 4,
            skirt: 0.7
        },
        roof: {
            kind: 'hip',
            ...HIP,
            gable: 1.5
        },
        flag: '茶'
    },
    {
        id: 'home',
        name: '民居·两坡',
        style: 'home',
        base: {
            hw: 3.75,
            hd: 2.55,
            h: 0.22
        },
        hall: {
            hw: 3.5,
            hd: 2.3,
            h: 4.4
        },
        bays: 3,
        roof: {
            kind: 'gable',
            out: 0.6,
            over: 0.35,
            rise: 1.9,
            lift: 0.22
        },
        hood: true
    },
    {
        id: 'fire',
        name: '民居·马头墙',
        style: 'home',
        base: {
            hw: 3.55,
            hd: 2.6,
            h: 0.22
        },
        hall: {
            hw: 3.3,
            hd: 2.35,
            h: 4.7
        },
        bays: 3,
        roof: {
            kind: 'gable',
            out: 0.5,
            over: 0,
            rise: 1.8,
            lift: 0
        },
        fire: {
            over: [
                0.45,
                0.75
            ],
            cap: 0.26,
            t: 0.22
        },
        hood: true
    },
    {
        id: 'two',
        name: '民居·二层小楼',
        style: 'home',
        base: {
            hw: 3.15,
            hd: 2.45,
            h: 0.22
        },
        hall: {
            hw: 2.9,
            hd: 2.2,
            h: 4.2
        },
        bays: 2,
        upper: {
            inset: 0,
            h: 2.7
        },
        pent: {
            out: 0.8,
            rise: 0.55
        },
        roof: {
            kind: 'gable',
            out: 0.65,
            over: 0.4,
            rise: 1.7,
            lift: 0.26
        }
    },
    {
        id: 'wing',
        name: '民居·带侧屋',
        style: 'home',
        base: {
            hw: 2.95,
            hd: 2.55,
            h: 0.22
        },
        hall: {
            hw: 2.7,
            hd: 2.3,
            h: 4.8
        },
        bays: 2,
        roof: {
            kind: 'gable',
            out: 0.6,
            over: 0.35,
            rise: 1.9,
            lift: 0.22
        },
        wing: {
            side: 1,
            hw: 1.55,
            hd: 1.75,
            h: 3.3,
            rise: 1.2,
            dz: 0.45
        },
        hood: true
    },
    {
        id: 'louwailou',
        name: '楼外楼',
        style: 'tea',
        shop: true,
        board: {
            text: '樓外樓',
            w: 4.4,
            h: 1.25,
            font: 1.0,
            at: [
                1
            ],
            upper: true
        },
        blade: {
            w: 1.5,
            h: 4.2,
            y: 1.9,
            font: 1.16,
            at: [
                [
                    8.1,
                    2.6
                ],
                [
                    -8.1,
                    2.6
                ]
            ]
        },
        base: {
            hw: 8.6,
            hd: 4.1,
            h: 0.5,
            stepW: 3.4,
            steps: 1,
            run: 0.5
        },
        hall: {
            hw: 5.4,
            hd: 2.7,
            h: 4.6
        },
        bays: 5,
        upper: {
            inset: 0.45,
            h: 3.3
        },
        eave: {
            out: 1.0,
            drop: 0.25,
            inset: 0.45,
            lift: 0.42,
            pow: 4,
            skirt: 0.8
        },
        gallery: 0.75,
        roof: {
            kind: 'hip',
            ...HIP,
            out: 1.0,
            gable: 2.1,
            lift: 0.5
        },
        annex: [
            {
                x: 6.75,
                z: 0.1,
                hw: 1.75,
                hd: 2.3,
                h: 4.0,
                bays: 1,
                roof: {
                    kind: 'hip',
                    ...HIP,
                    out: 0.7,
                    gable: 1.1
                }
            },
            {
                x: -6.75,
                z: 0.1,
                hw: 1.75,
                hd: 2.3,
                h: 4.0,
                bays: 1,
                roof: {
                    kind: 'hip',
                    ...HIP,
                    out: 0.7,
                    gable: 1.1
                }
            },
            {
                x: 0,
                z: 3.35,
                hw: 1.9,
                hd: 0.7,
                h: 4.1,
                bays: 1,
                open: true,
                roof: {
                    kind: 'gable',
                    out: 0.45,
                    over: 0.35,
                    rise: 1.0,
                    lift: 0.2
                }
            }
        ],
        flag: '酒'
    },
    {
        id: 'huapanju',
        name: '湖畔居',
        style: 'tea',
        shop: true,
        allWin: true,
        board: {
            text: '湖畔居',
            w: 3.4,
            h: 1.05,
            font: 0.84,
            at: [
                1,
                -1
            ],
            upper: true
        },
        blade: {
            w: 1.4,
            h: 3.9,
            y: 1.9,
            font: 1.08,
            at: [
                [
                    2.2,
                    4.0
                ],
                [
                    -2.2,
                    4.0
                ]
            ]
        },
        base: {
            hw: 6.2,
            hd: 5.6,
            h: 1.25
        },
        hall: {
            hw: 3.7,
            hd: 2.6,
            h: 4.3
        },
        bays: 3,
        upper: {
            inset: 0.4,
            h: 3.0
        },
        eave: {
            out: 0.95,
            drop: 0.25,
            inset: 0.45,
            lift: 0.42,
            pow: 4,
            skirt: 0.75
        },
        gallery: 0.7,
        roof: {
            kind: 'hip',
            ...HIP,
            out: 1.0,
            gable: 1.9,
            lift: 0.5
        },
        rail: {
            h: 0.85,
            gap: 2.6
        },
        bridge: {
            len: 5,
            w: 2.2
        },
        annex: [
            {
                x: 0,
                z: -3.75,
                hw: 2.3,
                hd: 1.15,
                h: 3.7,
                bays: 3,
                open: true,
                roof: {
                    kind: 'hip',
                    ...HIP,
                    out: 0.65,
                    inset: 0.35,
                    gable: 1.0
                }
            }
        ],
        flag: '茶'
    },
    {
        id: 'hpjQuyuan',
        name: '湖畔居·曲院店',
        style: 'tea',
        shop: true,
        text: '湖畔居',
        board: {
            text: '湖畔居',
            w: 2.9,
            h: 0.95,
            font: 0.74,
            at: [
                1
            ]
        },
        blade: {
            w: 1.4,
            h: 3.9,
            y: 1.7,
            font: 1.08,
            at: [
                [
                    3.9,
                    2.7
                ]
            ]
        },
        base: {
            hw: 6.9,
            hd: 3.3,
            h: 0.45,
            stepW: 2.6,
            steps: 1,
            run: 0.45
        },
        hall: {
            hw: 3.3,
            hd: 1.9,
            h: 4.6
        },
        bays: 3,
        porch: {
            z: 0.95,
            rad: 0.13
        },
        roof: {
            kind: 'hip',
            ...HIP,
            out: 0.95
        },
        annex: [
            {
                x: -4.95,
                z: -0.2,
                hw: 1.6,
                hd: 1.7,
                h: 3.7,
                bays: 1,
                roof: {
                    kind: 'gable',
                    out: 0.5,
                    over: 0.2,
                    rise: 1.3,
                    lift: 0.22
                }
            },
            {
                x: 4.95,
                z: -0.4,
                hw: 1.6,
                hd: 1.3,
                h: 3.4,
                bays: 2,
                open: true,
                roof: {
                    kind: 'gable',
                    out: 0.5,
                    over: 0.25,
                    rise: 1.1,
                    lift: 0.22
                }
            }
        ],
        flag: '茶'
    },
    {
        id: 'hpjHuagang',
        name: '湖畔居·花港店',
        style: 'tea',
        shop: true,
        text: '湖畔居',
        board: {
            text: '湖畔居',
            w: 3.0,
            h: 1.0,
            font: 0.78,
            at: [
                1
            ],
            upper: true
        },
        blade: {
            w: 1.4,
            h: 3.9,
            y: 1.7,
            font: 1.08,
            at: [
                [
                    -5.9,
                    2.7
                ]
            ]
        },
        base: {
            hw: 6.6,
            hd: 3.4,
            h: 0.45,
            stepW: 2.6,
            steps: 1,
            run: 0.45
        },
        hall: {
            hw: 3.4,
            hd: 2.4,
            h: 4.3
        },
        bays: 3,
        dx: -1.6,
        upper: {
            inset: 0.45,
            h: 2.9
        },
        eave: {
            out: 0.85,
            drop: 0.2,
            inset: 0.45,
            lift: 0.38,
            pow: 4,
            skirt: 0.7
        },
        gallery: 0.7,
        roof: {
            kind: 'hip',
            ...HIP,
            gable: 1.6
        },
        annex: [
            {
                x: 5.4,
                z: 0.1,
                hw: 2.0,
                hd: 1.9,
                h: 3.8,
                bays: 1,
                roof: {
                    kind: 'hip',
                    ...HIP,
                    out: 0.65,
                    gable: 1.2
                }
            }
        ],
        flag: '茶'
    },
    {
        id: 'wenying',
        name: '闻莺馆',
        style: 'tea',
        shop: true,
        text: '聞鶯館',
        board: {
            text: '聞鶯館',
            w: 3.3,
            h: 1.05,
            font: 0.84,
            at: [
                1
            ]
        },
        blade: {
            w: 1.4,
            h: 3.9,
            y: 1.7,
            font: 1.08,
            at: [
                [
                    6.0,
                    2.9
                ],
                [
                    -6.0,
                    2.9
                ]
            ]
        },
        base: {
            hw: 6.6,
            hd: 3.7,
            h: 0.6,
            stepW: 3.2,
            steps: 1,
            run: 0.5
        },
        hall: {
            hw: 5.1,
            hd: 2.2,
            h: 4.9
        },
        bays: 5,
        porch: {
            z: 1.15,
            rad: 0.15
        },
        roof: {
            kind: 'hip',
            ...HIP,
            out: 1.05,
            gable: 2.1,
            lift: 0.5
        },
        flag: '茶'
    },
    {
        id: 'yongjinlou',
        name: '涌金楼',
        style: 'tea',
        shop: true,
        text: '湧金樓',
        board: {
            text: '湧金樓',
            w: 3.4,
            h: 1.05,
            font: 0.84,
            at: [
                1
            ],
            upper: true
        },
        blade: {
            w: 1.4,
            h: 3.9,
            y: 1.7,
            font: 1.08,
            at: [
                [
                    5.0,
                    3.0
                ],
                [
                    -5.0,
                    3.0
                ]
            ]
        },
        base: {
            hw: 5.6,
            hd: 3.7,
            h: 0.4,
            stepW: 2.8,
            steps: 1,
            run: 0.45
        },
        hall: {
            hw: 4.4,
            hd: 2.6,
            h: 4.4
        },
        bays: 5,
        upper: {
            inset: 0,
            h: 3.1
        },
        pent: {
            out: 1.0,
            rise: 0.6
        },
        roof: {
            kind: 'gable',
            out: 0.6,
            over: 0,
            rise: 1.9,
            lift: 0
        },
        fire: {
            over: [
                0.45,
                0.75
            ],
            cap: 0.26,
            t: 0.24
        },
        flag: '酒'
    },
    {
        id: 'dahua',
        name: '大华饭店',
        style: 'minguo',
        shop: true,
        text: '大华饭店',
        board: {
            text: '大华饭店',
            w: 4.4,
            h: 1.05,
            font: 0.86,
            at: [
                1
            ],
            upper: true,
            mid: true
        },
        blade: {
            w: 1.4,
            h: 4.6,
            y: 1.5,
            font: 1.0,
            at: [
                [
                    6.5,
                    3.2
                ],
                [
                    -6.5,
                    3.2
                ]
            ]
        },
        base: {
            hw: 7.0,
            hd: 3.9,
            h: 0.35,
            stepW: 3.0,
            steps: 1,
            run: 0.45
        },
        hall: {
            hw: 5.8,
            hd: 2.9,
            h: 4.6
        },
        bays: 5,
        upper: {
            inset: 0,
            h: 3.6
        },
        band: true,
        roof: {
            kind: 'gable',
            out: 0.35,
            over: 0.25,
            rise: 1.9,
            lift: 0
        },
        ped: {
            w: 5.2,
            h: 2.2
        }
    },
    {
        id: 'hubin28',
        name: '湖滨28',
        style: 'mall',
        shop: true,
        text: '湖滨28',
        board: {
            text: '湖滨 28',
            w: 3.6,
            h: 0.95,
            font: 0.72,
            at: [
                1
            ]
        },
        blade: {
            w: 1.4,
            h: 4.2,
            y: 1.5,
            font: 0.98,
            at: [
                [
                    8.0,
                    3.2
                ],
                [
                    -8.0,
                    3.2
                ]
            ],
            chars: [
                '湖',
                '滨',
                '28'
            ]
        },
        base: {
            hw: 8.5,
            hd: 3.9,
            h: 0.25,
            stepW: 3.4,
            steps: 1,
            run: 0.45
        },
        hall: {
            hw: 7.4,
            hd: 3.0,
            h: 4.7
        },
        bays: 5,
        upper: {
            inset: 0.75,
            h: 2.8
        },
        terrace: true,
        roof: {
            kind: 'flat',
            h: 0.75,
            out: 0.3
        }
    },
    {
        id: 'huaqiao',
        name: '华侨饭店',
        style: 'mall',
        warm: 0.42,
        shop: true,
        text: '华侨饭店',
        board: {
            text: '华侨饭店',
            w: 4.2,
            h: 1.0,
            font: 0.8,
            at: [
                1
            ],
            upper: true
        },
        blade: {
            w: 1.4,
            h: 4.6,
            y: 1.5,
            font: 1.0,
            at: [
                [
                    6.8,
                    3.2
                ],
                [
                    -6.8,
                    3.2
                ]
            ]
        },
        base: {
            hw: 7.3,
            hd: 3.9,
            h: 0.25,
            stepW: 3.2,
            steps: 1,
            run: 0.45
        },
        hall: {
            hw: 6.1,
            hd: 3.0,
            h: 4.5
        },
        bays: 5,
        upper: {
            inset: 0,
            h: 3.6
        },
        band: true,
        roof: {
            kind: 'flat',
            h: 0.85,
            out: 0.4
        }
    },
    {
        id: 'umbrella',
        name: '伞铺',
        style: 'home',
        shop: true,
        print: 'stall',
        base: {
            hw: 3.2,
            hd: 2.9,
            h: 0.25
        },
        hall: {
            hw: 2.6,
            hd: 1.9,
            h: 4.0
        },
        bays: 1,
        dz: -0.75,
        roof: {
            kind: 'gable',
            out: 0.5,
            over: 0.3,
            rise: 1.5,
            lift: 0.22
        },
        stall: {
            goods: 'umbrella',
            cloth: 'cinnabar'
        },
        blade: {
            w: 1.15,
            h: 1.5,
            y: 1.7,
            font: 0.92,
            at: [
                [
                    1.62,
                    2.45
                ]
            ],
            front: true
        },
        text: '伞'
    },
    {
        id: 'fan',
        name: '扇铺',
        style: 'home',
        shop: true,
        print: 'stall',
        base: {
            hw: 3.2,
            hd: 2.9,
            h: 0.25
        },
        hall: {
            hw: 2.6,
            hd: 1.9,
            h: 4.0
        },
        bays: 1,
        dz: -0.75,
        roof: {
            kind: 'gable',
            out: 0.5,
            over: 0.3,
            rise: 1.5,
            lift: 0.22
        },
        stall: {
            goods: 'fan',
            cloth: 'jade'
        },
        blade: {
            w: 1.15,
            h: 1.5,
            y: 1.7,
            font: 0.92,
            at: [
                [
                    1.62,
                    2.45
                ]
            ],
            front: true
        },
        text: '扇'
    },
    {
        id: 'cake',
        name: '糕点铺',
        style: 'home',
        shop: true,
        print: 'stall',
        base: {
            hw: 3.2,
            hd: 2.9,
            h: 0.25
        },
        hall: {
            hw: 2.6,
            hd: 1.9,
            h: 4.0
        },
        bays: 1,
        dz: -0.75,
        roof: {
            kind: 'gable',
            out: 0.5,
            over: 0.3,
            rise: 1.5,
            lift: 0.22
        },
        stall: {
            goods: 'cake',
            cloth: 'gamboge'
        },
        blade: {
            w: 1.15,
            h: 2.6,
            y: 1.7,
            font: 0.92,
            at: [
                [
                    1.62,
                    2.45
                ]
            ],
            front: true
        },
        text: '糕点'
    },
    {
        id: 'art',
        name: '书画铺',
        style: 'home',
        shop: true,
        print: 'stall',
        base: {
            hw: 3.2,
            hd: 2.9,
            h: 0.25
        },
        hall: {
            hw: 2.6,
            hd: 1.9,
            h: 4.0
        },
        bays: 1,
        dz: -0.75,
        roof: {
            kind: 'gable',
            out: 0.5,
            over: 0.3,
            rise: 1.5,
            lift: 0.22
        },
        stall: {
            goods: 'art',
            cloth: 'tile'
        },
        blade: {
            w: 1.15,
            h: 2.6,
            y: 1.7,
            font: 0.92,
            at: [
                [
                    1.62,
                    2.45
                ]
            ],
            front: true
        },
        text: '书画'
    },
    {
        id: 'teashop',
        name: '茶叶铺',
        style: 'home',
        shop: true,
        print: 'stall',
        base: {
            hw: 3.2,
            hd: 2.9,
            h: 0.25
        },
        hall: {
            hw: 2.6,
            hd: 1.9,
            h: 4.0
        },
        bays: 1,
        dz: -0.75,
        roof: {
            kind: 'gable',
            out: 0.5,
            over: 0.3,
            rise: 1.5,
            lift: 0.22
        },
        stall: {
            goods: 'teashop',
            cloth: 'evergreen'
        },
        blade: {
            w: 1.15,
            h: 2.6,
            y: 1.7,
            font: 0.92,
            at: [
                [
                    1.62,
                    2.45
                ]
            ],
            front: true
        },
        text: '茶叶'
    },
    {
        id: 'xianxian',
        name: '先贤祠',
        style: 'tea',
        shop: true,
        text: '先賢祠',
        board: {
            text: '先賢祠',
            w: 3.4,
            h: 1.05,
            font: 0.84,
            at: [
                1
            ],
            drop: 0.75
        },
        base: {
            hw: 6.6,
            hd: 4.2,
            h: 0.65,
            stepW: 3.4,
            steps: 1,
            run: 0.5
        },
        hall: {
            hw: 5.0,
            hd: 2.4,
            h: 4.8
        },
        bays: 5,
        porch: {
            z: 1.2,
            rad: 0.17
        },
        roof: {
            kind: 'hip',
            ...HIP,
            out: 1.15,
            gable: 2.2,
            lift: 0.55,
            side: 0.8
        }
    }
];
const WALL = {
    plinth: 0.13,
    eaveShade: 0.08,
    frame: 0.11,
    bar: 0.06,
    col: 0.26,
    door: 3.65,
    doorW: 1.5,
    winH: 1.5,
    winW: 1.15,
    lit: [
        1,
        0.6,
        0.85,
        0.35
    ]
};
const LAKE_PPU = 20;
function lattice(P, PAL, x0, y0, w, h, { nx = 3, ny = 3, lit = 1, skirt = 0, wood }) {
    const f = WALL.frame, yb = y0 + h * skirt, hh = h * (1 - skirt), ls = [];
    for(let i = 1; i < nx; i++)ls.push([
        x0 + w * i / nx,
        yb,
        x0 + w * i / nx,
        yb + hh
    ]);
    for(let i = 1; i < ny; i++)ls.push([
        x0,
        yb + hh * i / ny,
        x0 + w,
        yb + hh * i / ny
    ]);
    P.layer((g)=>g.fillRect(x0 - f, y0 - f, w + 2 * f, h + 2 * f), wood, {
        lip: 0.7,
        shadow: 0.9,
        depth: 0.6
    });
    P.layer((g)=>g.fillRect(x0, yb, w, hh), lfPaper(PAL), {
        lip: 0,
        shadow: 0.5,
        depth: 0.3
    });
    if (lit > 0) P.glow((g)=>{
        g.globalAlpha = GLOW.win * lit;
        g.fillRect(x0, yb, w, hh);
        glowCut(g, ls);
    });
    if (skirt) P.layer((g)=>g.fillRect(x0 + 0.05, y0, w - 0.1, h * skirt - 0.08), tone(wood, 1.25), {
        lip: 0.5,
        shadow: 0.5,
        depth: 0.3
    });
    P.draw((g)=>{
        g.strokeStyle = lfLattice(PAL);
        g.lineWidth = WALL.bar;
        for (const [xa, ya, xb, yb2] of ls){
            g.beginPath();
            g.moveTo(xa, ya);
            g.lineTo(xb, yb2);
            g.stroke();
        }
    });
}
function paintWall(PAL, style, kind, { bays = 3, sign = '', seed = 1, open = true } = {}) {
    return (P)=>{
        const { box } = P, w = box.w, h = box.h, r = rng(907 + seed * 31), tea = style === 'tea', wall = PAL.whiteWall, wood = tea ? tone(PAL.pillar, 0.85) : tpWood(PAL), cx = (box.x0 + box.x1) / 2;
        P.gradient(tone(wall, 0.9), tone(wall, 1.01), 90);
        P.felt(0.14);
        if (!tea) for (const [n, a, k] of [
            [
                4,
                0.4,
                0.93
            ],
            [
                3,
                0.28,
                0.86
            ]
        ])P.layer((g)=>{
            for(let i = 0; i < n; i++){
                const ww = w * (0.05 + r() * 0.1);
                g.fillRect(box.x0 + r() * (w - ww), box.y1 - h * (a + r() * 0.2), ww, h);
            }
        }, tone(wall, k), {
            lip: 0,
            shadow: 0,
            depth: 0.12
        });
        P.layer((g)=>g.fillRect(box.x0 - 1, box.y1 - h * WALL.eaveShade, w + 2, h), tone(wall, 0.68), {
            lip: 0,
            shadow: 0
        });
        if (kind !== 'upper') P.layer((g)=>g.fillRect(box.x0 - 1, box.y0 - 1, w + 2, h * WALL.plinth + 1), tone(mix(PAL.stone, PAL.tile, 0.45), 0.95), {
            lip: 0.6,
            shadow: 0.5,
            depth: 0.3
        });
        const bw = w / bays, lit = (i)=>open ? WALL.lit[(i + seed) % WALL.lit.length] : 0, top = box.y1 - h * 0.12;
        const win = (x, y, ww, hh, i, o = {})=>lattice(P, PAL, x - ww / 2, y - hh / 2, ww, hh, {
                wood,
                lit: lit(i),
                ...o
            });
        if (kind === 'front') for(let b = 0; b < bays; b++){
            const x = box.x0 + (b + 0.5) * bw, isDoor = b === Math.floor((bays - 1) / 2);
            if (tea) {
                if (isDoor) lattice(P, PAL, x - bw / 2 + 0.32, box.y0 + 0.08, bw - 0.64, WALL.door, {
                    nx: 4,
                    ny: 5,
                    skirt: 0.3,
                    wood,
                    lit: 1
                });
                else win(x, box.y0 + h * 0.5, bw - 0.85, h * 0.42, b, {
                    nx: 4,
                    ny: 4
                });
            } else if (isDoor) {
                const dw = Math.min(WALL.doorW, bw - 0.5), y0 = box.y0 + 0.02;
                P.layer((g)=>g.fillRect(x - dw / 2 - 0.24, y0 - 1, dw + 0.48, WALL.door + 1.22), tone(PAL.stone, 0.92), {
                    lip: 0.8,
                    shadow: 0.8,
                    depth: 0.5
                });
                P.layer((g)=>{
                    g.fillRect(x - dw / 2, y0, dw / 2 - 0.03, WALL.door);
                    g.fillRect(x + 0.03, y0, dw / 2 - 0.03, WALL.door);
                }, tone(wood, 1.15), {
                    lip: 0.6,
                    shadow: 0.6,
                    depth: 0.4
                });
                P.draw((g)=>{
                    g.strokeStyle = tone(wood, 0.6);
                    g.lineWidth = 0.03;
                    for(let i = 1; i < 6; i++)if (i !== 3) {
                        const xx = x - dw / 2 + dw * i / 6;
                        g.beginPath();
                        g.moveTo(xx, y0);
                        g.lineTo(xx, y0 + WALL.door);
                        g.stroke();
                    }
                    g.fillStyle = PAL.gamboge;
                    for (const s of [
                        -1,
                        1
                    ]){
                        g.beginPath();
                        g.arc(x + s * 0.17, y0 + WALL.door * 0.48, 0.07, 0, 7);
                        g.fill();
                    }
                });
            } else win(x, box.y0 + h * 0.54, WALL.winW, WALL.winH, b, {
                nx: 3,
                ny: 4
            });
        }
        if (kind === 'side') win(cx, box.y0 + h * 0.56, tea ? 1.7 : 0.95, tea ? 1.7 : 1.15, 1, {
            nx: tea ? 4 : 2,
            ny: tea ? 4 : 3
        });
        if (kind === 'back') for (const s of [
            -1,
            1
        ])win(cx + s * w * 0.24, box.y0 + h * 0.6, 0.9, 1.0, s + 2, {
            nx: 2,
            ny: 3
        });
        if (kind === 'upper' || kind === 'wing') {
            const n = Math.max(1, Math.round(w / (tea ? 1.5 : 1.9)));
            for(let i = 0; i < n; i++)win(box.x0 + w * (i + 0.5) / n, box.y0 + h * 0.5, Math.min(w / n - 0.4, 1.2), h * 0.5, i, {
                nx: 3,
                ny: 3
            });
        }
        if (tea) {
            P.layer((g)=>{
                const n = kind === 'side' ? 1 : bays;
                for(let b = 0; b <= n; b++){
                    const x = box.x0 + w * b / n;
                    g.fillRect(b === 0 ? x - 1 : b === n ? x - WALL.col : x - WALL.col / 2, box.y0 - 1, b === 0 || b === n ? WALL.col + 1 : WALL.col, h + 2);
                }
            }, PAL.pillar, {
                lip: 0.8,
                shadow: 0.8,
                depth: 0.6
            });
            P.layer((g)=>g.fillRect(box.x0 - 1, top, w + 2, h), tone(PAL.pillar, 0.8), {
                lip: 0.8,
                shadow: 0.8,
                depth: 0.5
            });
            P.layer((g)=>g.fillRect(box.x0 - 1, top + h * 0.035, w + 2, h * 0.04), mix(PAL.jade, PAL.ink, 0.25), {
                lip: 0.4,
                shadow: 0.3,
                depth: 0.2
            });
        }
    };
}
function paintFacade(PAL, style, kind, { bays = 3, seed = 1, warm = 0 } = {}) {
    return (P)=>{
        const { box } = P, w = box.w, h = box.h, r = rng(311 + seed * 17), mg = style === 'minguo', up = kind === 'upper', trim = tone(PAL.whiteWall, 0.98), wall = mg ? tone(mix(PAL.stone, PAL.tile, 0.42), 1.02) : tone(mix(PAL.stone, PAL.ochre, warm), 1.06), wood = mg ? tone(PAL.pillar, 0.7) : tone(mix(PAL.tile, PAL.ink, 0.35), 0.95), n = kind === 'side' ? Math.max(1, Math.round(w / 2.4)) : bays, bw = w / n;
        P.gradient(tone(wall, 0.9), tone(wall, 1.03), 90);
        P.felt(0.12);
        if (mg) P.draw((g)=>{
            g.strokeStyle = tone(wall, 0.8);
            g.lineWidth = 0.035;
            g.beginPath();
            for(let y = box.y0 + 0.28, j = 0; y < box.y1; y += 0.28, j++){
                g.moveTo(box.x0, y);
                g.lineTo(box.x1, y);
                for(let x = box.x0 + j % 2 * 0.32; x < box.x1; x += 0.64)if (r() < 0.45) {
                    g.moveTo(x, y);
                    g.lineTo(x, y + 0.28);
                }
            }
            g.stroke();
        });
        P.layer((g)=>g.fillRect(box.x0 - 1, box.y1 - h * 0.07, w + 2, h), tone(wall, 0.68), {
            lip: 0,
            shadow: 0
        });
        if (!up) P.layer((g)=>g.fillRect(box.x0 - 1, box.y0 - 1, w + 2, h * 0.1 + 1), tone(PAL.stone, 0.72), {
            lip: 0.6,
            shadow: 0.5,
            depth: 0.3
        });
        P.layer((g)=>{
            for(let i = 0; i <= n; i++){
                const x = box.x0 + bw * i, k = mg ? 0.42 : 0.5;
                g.fillRect(i === 0 ? x - 1 : i === n ? x - k : x - k / 2, box.y0 - 1, i === 0 || i === n ? k + 1 : k, h + 2);
            }
        }, mg ? trim : tone(wall, 1.1), {
            lip: 0.7,
            shadow: 0.7,
            depth: 0.5
        });
        for(let i = 0; i < n; i++){
            const x = box.x0 + bw * (i + 0.5), door = kind === 'front' && i === (n - 1) / 2, ww = mg ? Math.min(1.35, bw - 0.9) * (door ? 1.25 : 1) : bw - 0.85, y0 = box.y0 + (door ? 0.05 : up ? h * 0.2 : mg ? h * 0.24 : h * 0.13), hh = mg ? door ? 3.5 : up ? h * 0.52 : h * 0.46 : up ? h * 0.52 : h * 0.62 + (door ? h * 0.08 : 0), arc = mg ? ww / 2 : 0;
            const path = (g, e)=>{
                g.beginPath();
                g.moveTo(x - ww / 2 - e, y0 - (door ? 1 : e));
                g.lineTo(x + ww / 2 + e, y0 - (door ? 1 : e));
                g.lineTo(x + ww / 2 + e, y0 + hh);
                if (arc) g.arc(x, y0 + hh, arc + e, 0, Math.PI);
                else {
                    g.lineTo(x + ww / 2 + e, y0 + hh + e);
                    g.lineTo(x - ww / 2 - e, y0 + hh + e);
                }
                g.lineTo(x - ww / 2 - e, y0 - (door ? 1 : e));
                g.closePath();
                g.fill();
            };
            P.layer((g)=>path(g, mg ? 0.24 : 0.13), mg ? trim : wood, {
                lip: 0.8,
                shadow: 0.9,
                depth: 0.6
            });
            if (mg) P.layer((g)=>path(g, 0.07), wood, {
                lip: 0.5,
                shadow: 0.5,
                depth: 0.3
            });
            P.layer((g)=>path(g, 0), lfPaper(PAL), {
                lip: 0,
                shadow: 0.5,
                depth: 0.3
            });
            const ls = [], nx = mg ? 2 : Math.max(2, Math.round(ww / 0.9));
            for(let k = 1; k < nx; k++)ls.push([
                x - ww / 2 + ww * k / nx,
                y0,
                x - ww / 2 + ww * k / nx,
                y0 + hh + arc
            ]);
            ls.push([
                x - ww / 2,
                y0 + hh * (mg ? 0.5 : 0.76),
                x + ww / 2,
                y0 + hh * (mg ? 0.5 : 0.76)
            ]);
            if (mg) ls.push([
                x - ww / 2,
                y0 + hh,
                x + ww / 2,
                y0 + hh
            ]);
            const lit = WALL.lit[(i + seed) % WALL.lit.length];
            P.glow((g)=>{
                g.globalAlpha = GLOW.win * lit;
                path(g, 0);
                glowCut(g, ls);
            });
            if (!mg && !up && kind === 'front' && !door) P.layer((g)=>{
                for(let k = 0; k < 3; k++){
                    const xx = x - ww * 0.32 + k * ww * 0.32, q = 0.5 + r() * 0.7;
                    g.fillRect(xx - 0.16, y0, 0.32, q);
                    g.beginPath();
                    g.arc(xx, y0 + q + 0.12, 0.17, 0, 7);
                    g.fill();
                }
            }, tone(mix(PAL.ochre, PAL.pillar, 0.4), 0.9), {
                lip: 0.4,
                shadow: 0.4,
                depth: 0.2
            });
            if (door) P.layer((g)=>{
                g.fillRect(x - ww / 2 + 0.08, y0 - 1, ww - 0.16, 1.75);
            }, tone(wood, 1.3), {
                lip: 0.5,
                shadow: 0.5,
                depth: 0.3
            });
            P.draw((g)=>{
                g.strokeStyle = wood;
                g.lineWidth = 0.08;
                for (const [xa, ya, xb, yb] of ls){
                    g.beginPath();
                    g.moveTo(xa, ya);
                    g.lineTo(xb, yb);
                    g.stroke();
                }
            });
        }
    };
}
const paintStall = (PAL, goods)=>(P)=>{
        const { box } = P, w = box.w, h = box.h, wood = tpWood(PAL), x0 = box.x0 + 0.35, cw = w - 1.95, y0 = box.y0 + 1.15, ch = 2.0, r = rng(53);
        P.gradient(tone(PAL.whiteWall, 0.9), tone(PAL.whiteWall, 1.01), 90);
        P.felt(0.14);
        P.layer((g)=>g.fillRect(box.x0 - 1, box.y1 - h * 0.1, w + 2, h), tone(PAL.whiteWall, 0.68), {
            lip: 0,
            shadow: 0
        });
        P.layer((g)=>g.fillRect(x0 - 0.14, box.y0 - 1, cw + 0.28, y0 + ch + 0.16 - box.y0 + 1), wood, {
            lip: 0.8,
            shadow: 0.9,
            depth: 0.6
        });
        P.layer((g)=>g.fillRect(x0, y0, cw, ch), lfPaper(PAL), {
            lip: 0,
            shadow: 0.7,
            depth: 0.4
        });
        P.glow((g)=>{
            g.globalAlpha = GLOW.win;
            g.fillRect(x0, y0, cw, ch);
        });
        P.layer((g)=>{
            g.fillRect(x0, y0 + ch * 0.55, cw, 0.08);
        }, tone(wood, 0.9), {
            lip: 0.4,
            shadow: 0.5,
            depth: 0.3
        });
        const cols = {
            umbrella: [
                'cinnabar',
                'gamboge',
                'jade'
            ],
            fan: [
                'jade',
                'whiteWall',
                'cinnabar'
            ],
            cake: [
                'ochre',
                'gamboge',
                'cream'
            ],
            art: [
                'whiteWall',
                'cream',
                'whiteWall'
            ],
            teashop: [
                'jade',
                'evergreen',
                'cinnabar'
            ]
        }[goods];
        for (const [j, yy] of [
            [
                0,
                y0 + 0.02
            ],
            [
                1,
                y0 + ch * 0.55 + 0.08
            ]
        ])cols.forEach((c, k)=>P.layer((g)=>{
                for(let i = k; i < 6; i += 3){
                    const x = x0 + cw * (i + 0.5) / 6, q = 0.17 + r() * 0.05;
                    g.beginPath();
                    if (goods === 'fan' || goods === 'umbrella') {
                        g.moveTo(x, yy);
                        g.arc(x, yy + 0.1, q * 1.35, 0, Math.PI);
                    } else if (goods === 'cake') g.arc(x, yy + q * 0.6, q, 0, Math.PI * 2);
                    else g.rect(x - q * 0.8, yy, q * 1.6, goods === 'art' ? 0.62 : 0.44);
                    g.fill();
                }
            }, tone(PAL[c], 0.95), {
                lip: 0.4,
                shadow: 0.5,
                depth: 0.3
            }));
        P.layer((g)=>g.fillRect(x0 - 0.2, y0 - 0.16, cw + 0.4, 0.2), tone(wood, 1.35), {
            lip: 0.6,
            shadow: 0.6,
            depth: 0.4
        });
        const dx = x0 + cw + 0.35;
        P.layer((g)=>g.fillRect(dx, box.y0 - 1, 1.05, 4.45), tone(wood, 1.12), {
            lip: 0.6,
            shadow: 0.7,
            depth: 0.4
        });
        P.draw((g)=>{
            g.strokeStyle = tone(wood, 0.6);
            g.lineWidth = 0.035;
            for(let i = 1; i < 3; i++){
                g.beginPath();
                g.moveTo(dx + i * 0.35, box.y0);
                g.lineTo(dx + i * 0.35, box.y0 + 3.4);
                g.stroke();
            }
        });
    };
const paintPeak = (PAL, vent)=>(P)=>{
        const { box } = P, cx = (box.x0 + box.x1) / 2;
        P.fill(tone(PAL.whiteWall, 0.95));
        P.felt(0.12);
        P.layer((g)=>{
            g.beginPath();
            g.moveTo(box.x0 - 0.2, box.y0);
            g.lineTo(cx, box.y1 + 0.1);
            g.lineTo(box.x1 + 0.2, box.y0);
            g.lineTo(box.x1 - 0.42, box.y0);
            g.lineTo(cx, box.y1 - 0.34);
            g.lineTo(box.x0 + 0.42, box.y0);
            g.closePath();
            g.fill();
        }, tone(tpTile(PAL), 0.8), {
            lip: 0.5,
            shadow: 0.7,
            depth: 0.4
        });
        if (vent) P.layer((g)=>{
            g.beginPath();
            g.arc(cx, box.y0 + box.h * 0.36, 0.22, 0, 7);
            g.fill();
        }, tone(tpTile(PAL), 0.6), {
            lip: 0.4,
            shadow: 0.5,
            depth: 0.3
        });
    };
const plainP = (c)=>(P)=>P.fill(c);
function gableRoof(T, PAL, base, K, hw, hd, y, R) {
    const wx = hw + R.over, z0 = hd + R.out, sl = R.rise / hd, y0 = y - R.out * sl * 0.8, y2 = y + R.rise, c = tpTile(PAL);
    for (const a of [
        0,
        Math.PI
    ])T.add(facet(a, wx, z0, y0, wx, 0, y2, (pts)=>cut(`${K}slope`, pts, {
            ...base,
            paint: paintTile(PAL, R.lift, 6),
            back: paintUnder(PAL),
            contact: false
        }), {
        lift: R.lift,
        pow: 6
    }));
    for (const a of [
        Math.PI / 2,
        -Math.PI / 2
    ])T.add(facet(a, hd, hw, y - 0.02, 0, hw, y2 - 0.06, (pts)=>cut(`${K}peak`, pts, {
            ...base,
            paint: paintPeak(PAL, hd > 1.9),
            back: 'kraft',
            contact: false
        })));
    const L = wx + 0.08, t = 0.13, h = 0.34, up = R.lift ? 0.42 : 0.12, pts = [
        [
            -L + 0.5,
            -0.12
        ],
        [
            L - 0.5,
            -0.12
        ],
        [
            L,
            0
        ],
        [
            L + 0.14,
            h + up
        ],
        [
            L - 0.12,
            h + up * 0.72
        ],
        [
            L - 0.62,
            h
        ],
        [
            -L + 0.62,
            h
        ],
        [
            -L + 0.12,
            h + up * 0.72
        ],
        [
            -L - 0.14,
            h + up
        ],
        [
            -L,
            0
        ]
    ];
    for (const s of [
        1,
        -1
    ]){
        const rc = cut(`${K}ridge`, pts, {
            ...base,
            paint: (P)=>{
                P.fill(tone(c, 0.85));
                P.layer((g)=>g.fillRect(P.box.x0 - 1, h * 0.45, P.box.w + 2, h * 0.3), tone(c, 1.45), {
                    lip: 0.5,
                    shadow: 0.5,
                    depth: 0.3
                });
            },
            back: 'mirror',
            contact: false
        });
        rc.position.set(0, y2, s * t);
        if (s < 0) rc.rotation.y = Math.PI;
        T.add(rc);
    }
    {
        const cap = cut(`${K}ridgetop`, [
            [
                -L + 0.6,
                -t
            ],
            [
                L - 0.6,
                -t
            ],
            [
                L - 0.6,
                t
            ],
            [
                -L + 0.6,
                t
            ]
        ], {
            ...base,
            paint: plainP(tone(c, 1.3)),
            back: 'kraft',
            contact: false
        });
        cap.rotation.x = -Math.PI / 2;
        cap.position.y = y2 + h;
        T.add(cap);
    }
    for (const s of [
        1,
        -1
    ]){
        for (const [xa, ya, xb, yb] of [
            [
                L,
                -0.12,
                L + 0.14,
                h + up
            ],
            [
                L + 0.14,
                h + up,
                L - 0.62,
                h
            ]
        ]){
            const len = Math.hypot(xb - xa, yb - ya), W = new THREE.Group();
            const e = cut(`${K}rend${len.toFixed(2)}`, [
                [
                    0,
                    -t
                ],
                [
                    len,
                    -t
                ],
                [
                    len,
                    t
                ],
                [
                    0,
                    t
                ]
            ], {
                ...base,
                paint: plainP(tone(c, 1.15)),
                back: 'mirror',
                contact: false
            });
            e.rotation.x = -Math.PI / 2;
            W.position.set(xa, y2 + ya, 0);
            W.rotation.z = Math.atan2(yb - ya, xb - xa);
            W.add(e);
            const G = new THREE.Group();
            if (s < 0) G.rotation.y = Math.PI;
            G.add(W);
            T.add(G);
        }
    }
    return y2 + h + up;
}
function fireWalls(T, PAL, base, K, hw, hd, y, rise, F) {
    const z = hd + 0.3, t1 = y + rise * 0.5 + F.over[0], t2 = y + rise + F.over[1], pts = [
        [
            -z,
            0
        ],
        [
            z,
            0
        ],
        [
            z,
            t1
        ],
        [
            z * 0.48,
            t1
        ],
        [
            z * 0.48,
            t2
        ],
        [
            -z * 0.48,
            t2
        ],
        [
            -z * 0.48,
            t1
        ],
        [
            -z,
            t1
        ]
    ], c = tpTile(PAL);
    const paint = (P)=>{
        P.gradient(tone(PAL.whiteWall, 0.9), tone(PAL.whiteWall, 1.0), 90);
        P.felt(0.14);
        const r = rng(77);
        P.layer((g)=>{
            for(let i = 0; i < 4; i++)g.fillRect(P.box.x0 + r() * P.box.w, y * (0.55 + r() * 0.25), 0.3 + r() * 0.4, y);
        }, tone(PAL.whiteWall, 0.9), {
            lip: 0,
            shadow: 0,
            depth: 0.12
        });
        P.layer((g)=>{
            g.fillRect(-z - 1, t1 - 0.2, z * 0.52 + 1, 1);
            g.fillRect(z * 0.48, t1 - 0.2, z, 1);
            g.fillRect(-z * 0.48, t2 - 0.2, z * 0.96, 1);
        }, tone(PAL.whiteWall, 0.68), {
            lip: 0,
            shadow: 0
        });
        P.layer((g)=>g.fillRect(P.box.x0 - 1, -1, P.box.w + 2, y * WALL.plinth + 1), tone(mix(PAL.stone, PAL.tile, 0.45), 0.95), {
            lip: 0.6,
            shadow: 0.5,
            depth: 0.3
        });
    };
    for (const sx of [
        1,
        -1
    ]){
        const W = new THREE.Group();
        W.position.x = sx * (hw + F.t / 2);
        W.rotation.y = Math.PI / 2;
        for (const s of [
            1,
            -1
        ]){
            const m = cut(`${K}fire`, pts, {
                ...base,
                paint,
                back: 'kraft',
                contact: false
            });
            m.position.z = s * F.t / 2;
            if (s < 0) m.rotation.y = Math.PI;
            W.add(m);
        }
        for (const s of [
            1,
            -1
        ]){
            const e = cut(`${K}fend`, [
                [
                    -F.t / 2,
                    0
                ],
                [
                    F.t / 2,
                    0
                ],
                [
                    F.t / 2,
                    t1
                ],
                [
                    -F.t / 2,
                    t1
                ]
            ], {
                ...base,
                paint: plainP(tone(PAL.whiteWall, 0.9)),
                back: 'kraft',
                contact: false
            });
            e.rotation.y = s * Math.PI / 2;
            e.position.x = s * z;
            W.add(e);
        }
        for (const [x0, x1, yy] of [
            [
                -z - 0.14,
                -z * 0.44,
                t1
            ],
            [
                z * 0.44,
                z + 0.14,
                t1
            ],
            [
                -z * 0.48 - 0.16,
                z * 0.48 + 0.16,
                t2
            ]
        ]){
            const l = (x1 - x0) / 2, C0 = new THREE.Group();
            C0.position.set((x0 + x1) / 2, yy - 0.04, 0);
            for (const a of [
                0,
                Math.PI
            ])C0.add(facet(a, l, F.t / 2 + 0.2, 0, l, 0, F.cap, (p)=>cut(`${K}cap${l.toFixed(2)}`, p, {
                    ...base,
                    paint: (P)=>{
                        P.fill(tone(c, 0.9));
                        P.layer((g)=>{
                            for(let x = P.box.x0 + 0.16; x < P.box.x1; x += 0.34)g.fillRect(x, P.box.y0 - 1, 0.12, P.box.h + 2);
                        }, tone(c, 1.4), {
                            lip: 0.5,
                            shadow: 0.5,
                            depth: 0.3
                        });
                    },
                    back: paintUnder(PAL),
                    contact: false
                })));
            const rp = cut(`${K}capr${l.toFixed(2)}`, [
                [
                    -l,
                    F.cap - 0.08
                ],
                [
                    l,
                    F.cap - 0.08
                ],
                [
                    l + 0.1,
                    F.cap + 0.3
                ],
                [
                    l - 0.3,
                    F.cap + 0.1
                ],
                [
                    -l + 0.3,
                    F.cap + 0.1
                ],
                [
                    -l - 0.1,
                    F.cap + 0.3
                ]
            ], {
                ...base,
                paint: plainP(tone(c, 0.85)),
                back: 'mirror',
                contact: false
            });
            C0.add(rp);
            W.add(C0);
        }
        T.add(W);
    }
}
function awning(T, PAL, base, K, hw, z, y, out, rise) {
    T.add(facet(0, hw, z + out, y - rise, hw, z, y, (pts)=>cut(`${K}awn${hw.toFixed(1)}`, pts, {
            ...base,
            paint: paintTile(PAL, 0.1, 6),
            back: paintUnder(PAL),
            contact: false
        }), {
        lift: 0.1,
        pow: 6
    }));
    for (const s of [
        1,
        -1
    ]){
        const b = cut(`${K}awnb`, [
            [
                0,
                y - rise - 0.25
            ],
            [
                out * 0.8,
                y - rise + rise * 0.15
            ],
            [
                0,
                y - 0.05
            ]
        ], {
            ...base,
            paint: plainP(tpWood(PAL)),
            back: 'mirror',
            contact: false
        });
        b.rotation.y = -Math.PI / 2;
        b.position.set(s * (hw - 0.18), 0, z);
        T.add(b);
    }
}
function teaFlag(T, PAL, base, K, x, y, z, text) {
    const G = new THREE.Group();
    G.position.set(x, y, z);
    const rod = latheMesh([
        [
            0.05,
            0
        ],
        [
            0.05,
            1.5
        ],
        [
            0.001,
            1.52
        ]
    ], tpWood(PAL));
    rod.rotation.z = -Math.PI / 2;
    G.add(rod);
    const fw = 0.95, fh = 2.0, pts = [
        [
            0.35,
            -fh
        ],
        [
            0.35 + fw / 2,
            -fh + 0.24
        ],
        [
            0.35 + fw,
            -fh
        ],
        [
            0.35 + fw,
            0
        ],
        [
            0.35,
            0
        ]
    ];
    const paint = (P)=>{
        P.fill(tone(PAL.cinnabar, 0.95));
        P.felt(0.12);
        P.draw((g)=>{
            g.strokeStyle = PAL.gamboge;
            g.lineWidth = 0.05;
            g.strokeRect(0.35 + 0.1, -fh + 0.32, fw - 0.2, fh - 0.42);
            g.save();
            g.translate(0.35 + fw / 2, -fh * 0.44);
            g.scale(1, -1);
            g.fillStyle = PAL.cream;
            g.font = '700 0.66px "Kaiti SC", "STKaiti", "PingFang SC", serif';
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            g.fillText(text, 0, 0);
            g.restore();
        });
    };
    const f1 = cut(`${K}flag`, pts, {
        ...base,
        paint,
        back: 'kraft',
        contact: false
    }), f2 = f1.clone();
    f2.rotation.y = Math.PI;
    f2.position.set(2 * 0.35 + fw, 0, -0.03);
    G.add(f1, f2);
    T.add(G);
}
function bigBoard(T, PAL, base, K, B, y, z, s) {
    const G = new THREE.Group();
    G.rotation.y = s > 0 ? 0 : Math.PI;
    const m = cut(`${K}board`, [
        [
            -B.w / 2,
            0
        ],
        [
            B.w / 2,
            0
        ],
        [
            B.w / 2,
            B.h
        ],
        [
            -B.w / 2,
            B.h
        ]
    ], {
        ...base,
        pxPerUnit: Math.max(base.pxPerUnit, 34),
        thickness: 0.12,
        contact: false,
        back: 'kraft',
        paint: (P)=>{
            P.fill(mix(PAL.ink, PAL.jade, 0.2));
            P.felt(0.1);
            P.draw((c)=>{
                c.strokeStyle = PAL.gamboge;
                c.lineWidth = 0.07;
                c.strokeRect(-B.w / 2 + 0.1, 0.1, B.w - 0.2, B.h - 0.2);
                c.save();
                c.translate(0, B.h / 2);
                c.scale(1, -1);
                c.fillStyle = PAL.gamboge;
                c.font = `700 ${B.font}px "Kaiti SC", "STKaiti", "PingFang SC", serif`;
                c.textAlign = 'center';
                c.textBaseline = 'middle';
                c.fillText(B.text, 0, 0.03);
                c.restore();
            });
        }
    });
    m.position.set(0, y, z);
    m.rotation.x = 0.14;
    G.add(m);
    T.add(G);
}
function clothAwning(T, PAL, base, K, hw, z, y, out, rise, color) {
    T.add(facet(0, hw, z + out, y - rise, hw, z, y, (pts)=>cut(`${K}cloth`, pts, {
            ...base,
            back: 'mirror',
            contact: false,
            paint: (P)=>{
                P.fill(tone(PAL.cream, 0.96));
                P.felt(0.1);
                P.layer((g)=>{
                    const n = 9, q = P.box.w / n;
                    for(let i = 0; i < n; i += 2)g.fillRect(P.box.x0 + i * q, P.box.y0 - 1, q, P.box.h + 2);
                }, tone(PAL[color], 1.05), {
                    lip: 0.4,
                    shadow: 0.4,
                    depth: 0.2
                });
            }
        })));
    for (const s of [
        1,
        -1
    ]){
        const b = cut(`${K}clothb`, [
            [
                0,
                y - rise
            ],
            [
                out,
                y - rise
            ],
            [
                0,
                y
            ]
        ], {
            ...base,
            paint: plainP(tone(PAL.cream, 0.82)),
            back: 'mirror',
            contact: false
        });
        b.rotation.y = -Math.PI / 2;
        b.position.set(s * hw, 0, z);
        T.add(b);
    }
}
function stallGoods(M, PAL, base, K, goods, z) {
    const put = (m, x, y, zz, rx = 0, rz = 0)=>{
        m.position.set(x, y, zz);
        m.rotation.set(rx, 0, rz);
        M.add(m);
    };
    if (goods === 'umbrella') for (const [x, dz, c, rx, k] of [
        [
            -2.1,
            0.3,
            'cinnabar',
            0.75,
            1
        ],
        [
            -0.65,
            0.5,
            'gamboge',
            0.85,
            0.9
        ],
        [
            0.7,
            0.35,
            'jade',
            0.7,
            0.85
        ]
    ]){
        put(latheMesh([
            [
                1.0 * k,
                0
            ],
            [
                0.52 * k,
                0.34 * k
            ],
            [
                0.06,
                0.56 * k
            ],
            [
                0.001,
                0.72 * k
            ]
        ], PAL[c], 10), x, 0.6 * k, z + dz, rx);
        put(latheMesh([
            [
                0.045,
                -1.0 * k
            ],
            [
                0.045,
                0.1
            ]
        ], tpWood(PAL), 6), x, 0.6 * k, z + dz, rx);
    }
    if (goods === 'cake') for (const [x, n, k] of [
        [
            -1.9,
            4,
            1
        ],
        [
            -0.6,
            3,
            0.86
        ]
    ]){
        for(let i = 0; i < n; i++)put(latheMesh([
            [
                0.001,
                0
            ],
            [
                0.62 * k,
                0
            ],
            [
                0.62 * k,
                0.24
            ],
            [
                0.56 * k,
                0.24
            ],
            [
                0.56 * k,
                0.3
            ],
            [
                0.001,
                0.3
            ]
        ], tone(mix(PAL.ochre, PAL.gamboge, 0.5), i % 2 ? 1.05 : 0.9), 14), x, i * 0.3, z + 0.45);
        put(latheMesh([
            [
                0.62 * k,
                0
            ],
            [
                0.4 * k,
                0.2
            ],
            [
                0.09,
                0.28
            ],
            [
                0.09,
                0.4
            ],
            [
                0.001,
                0.42
            ]
        ], tone(PAL.ochre, 1.1), 14), x, n * 0.3, z + 0.45);
    }
    if (goods === 'teashop') for (const [x, dz, c, hh] of [
        [
            -2.1,
            0.35,
            'jade',
            1.35
        ],
        [
            -1.15,
            0.6,
            'cinnabar',
            1.05
        ],
        [
            -0.2,
            0.4,
            'evergreen',
            1.25
        ]
    ]){
        put(latheMesh([
            [
                0.42,
                0
            ],
            [
                0.42,
                hh
            ],
            [
                0.3,
                hh + 0.12
            ],
            [
                0.24,
                hh + 0.12
            ],
            [
                0.24,
                hh + 0.3
            ],
            [
                0.001,
                hh + 0.3
            ]
        ], PAL[c], 14), x, 0, z + dz);
        put(latheMesh([
            [
                0.435,
                0
            ],
            [
                0.435,
                0.34
            ]
        ], PAL.cream, 14), x, hh * 0.32, z + dz);
    }
    if (goods === 'fan') for (const [x, dz, c, k] of [
        [
            -1.75,
            0.5,
            'jade',
            1.0
        ],
        [
            0.35,
            0.35,
            'cinnabar',
            0.8
        ]
    ]){
        const pts = [
            [
                -0.1,
                0
            ]
        ];
        for(let i = 0; i <= 12; i++){
            const a = Math.PI * (0.92 - 0.84 * (i / 12));
            pts.push([
                Math.cos(a) * 1.35 * k,
                0.12 + Math.sin(a) * 1.35 * k
            ]);
        }
        pts.push([
            0.1,
            0
        ]);
        const f = cut(`${K}fanP${c}`, pts.reverse(), {
            ...base,
            back: 'mirror',
            contact: false,
            thickness: 0.09,
            paint: (P)=>{
                P.fill(tone(PAL.cream, 1));
                P.layer((g)=>{
                    g.beginPath();
                    g.arc(0, 0.12, 0.62 * k, 0, Math.PI);
                    g.lineTo(0, 0);
                    g.fill();
                }, tone(PAL.ochre, 0.9), {
                    lip: 0.5,
                    shadow: 0.4,
                    depth: 0.3
                });
                P.layer((g)=>{
                    for (const [q, a] of [
                        [
                            0.92,
                            0.7
                        ],
                        [
                            1.02,
                            1.5
                        ],
                        [
                            0.95,
                            2.3
                        ]
                    ]){
                        g.beginPath();
                        g.arc(Math.cos(a) * q * k, 0.12 + Math.sin(a) * q * k, 0.19 * k, 0, 7);
                        g.fill();
                    }
                }, PAL[c], {
                    lip: 0.5,
                    shadow: 0.5,
                    depth: 0.3
                });
                P.draw((g)=>{
                    g.strokeStyle = tone(PAL.ochre, 0.7);
                    g.lineWidth = 0.03;
                    for(let i = 1; i < 12; i++){
                        const a = Math.PI * (0.92 - 0.84 * (i / 12));
                        g.beginPath();
                        g.moveTo(0, 0.05);
                        g.lineTo(Math.cos(a) * 1.33 * k, 0.12 + Math.sin(a) * 1.33 * k);
                        g.stroke();
                    }
                });
            }
        });
        put(f, x, 0.35, z + dz, -0.16);
        put(latheMesh([
            [
                0.32 * k,
                0
            ],
            [
                0.32 * k,
                0.14
            ],
            [
                0.1,
                0.22
            ],
            [
                0.1,
                0.42
            ]
        ], tpWood(PAL), 10), x, 0, z + dz - 0.1);
    }
    if (goods === 'art') for (const [x, dz, k] of [
        [
            -1.95,
            0.45,
            0
        ],
        [
            -0.55,
            0.6,
            1
        ]
    ]){
        const sh = 2.7, f = cut(`${K}scroll${k}`, [
            [
                -0.55,
                0
            ],
            [
                0.55,
                0
            ],
            [
                0.55,
                sh
            ],
            [
                -0.55,
                sh
            ]
        ], {
            ...base,
            back: 'mirror',
            contact: false,
            thickness: 0.07,
            pxPerUnit: Math.max(base.pxPerUnit, 30),
            paint: (P)=>{
                P.fill(tone(mix(PAL.tileLight, PAL.cream, 0.35), 0.95));
                P.layer((g)=>g.fillRect(-0.44, 0.4, 0.88, sh - 0.8), PAL.cream, {
                    lip: 0.4,
                    shadow: 0.4,
                    depth: 0.3
                });
                for (const [yy, a, c] of [
                    [
                        1.45,
                        0.42,
                        0.95
                    ],
                    [
                        1.1,
                        0.34,
                        0.75
                    ],
                    [
                        0.8,
                        0.26,
                        0.55
                    ]
                ])P.layer((g)=>{
                    g.beginPath();
                    g.rect(-0.44, 0.4, 0.88, sh - 0.8);
                    g.save();
                    g.clip();
                    g.beginPath();
                    g.moveTo(-0.44, 0.4);
                    g.lineTo(-0.44, yy);
                    g.quadraticCurveTo(k ? -0.1 : 0.12, yy + a * 1.9, 0.44, yy - 0.08);
                    g.lineTo(0.44, 0.4);
                    g.fill();
                    g.restore();
                }, tone(mix(PAL.tile, PAL.cream, 1 - c), 1), {
                    lip: 0.2,
                    shadow: 0.2,
                    depth: 0.15
                });
                P.layer((g)=>g.fillRect(0.2, sh - 0.8, 0.15, 0.2), PAL.cinnabar, {
                    lip: 0,
                    shadow: 0,
                    depth: 0.1
                });
            }
        });
        put(f, x, 0.3, z + dz, -0.12);
        for (const yy of [
            0.3,
            0.3 + sh
        ]){
            const q = latheMesh([
                [
                    0.07,
                    -0.68
                ],
                [
                    0.07,
                    0.68
                ]
            ], tpWood(PAL), 8);
            q.rotation.z = Math.PI / 2;
            q.position.set(x, yy, z + dz - (yy > 1 ? sh * 0.12 : 0));
            M.add(q);
        }
        put(latheMesh([
            [
                0.05,
                0
            ],
            [
                0.05,
                sh + 0.25
            ]
        ], tpWood(PAL), 6), x, 0, z + dz - 0.45, 0);
    }
}
function flatRoof(T, PAL, base, K, hw, hd, y, R, wall) {
    const o = R.out, yT = y + R.h, plain = (k, c)=>(pts, i, s)=>cut(`${K}${k}${s}`, pts, {
                ...base,
                paint: plainP(c),
                back: 'kraft',
                contact: false
            });
    T.add(rectRing(hw + 0.02, hd + 0.02, y - 0.3, hw + o, hd + o, y, plain('c0', tone(wall, 0.7))));
    T.add(rectRing(hw + o, hd + o, y, hw + o, hd + o, y + 0.2, plain('c1', tone(wall, 1.12))));
    T.add(rectRing(hw + o, hd + o, y + 0.2, hw, hd, y + 0.26, plain('c2', tone(wall, 1.2))));
    T.add(rectRing(hw, hd, y + 0.26, hw, hd, yT, plain('c3', tone(wall, 0.98))));
    T.add(rectRing(hw + 0.08, hd + 0.08, yT, hw - 0.26, hd - 0.26, yT + 0.04, plain('c4', tone(wall, 1.2))));
    const d = cut(`${K}deckR`, [
        [
            -hw,
            -hd
        ],
        [
            hw,
            -hd
        ],
        [
            hw,
            hd
        ],
        [
            -hw,
            hd
        ]
    ], {
        ...base,
        back: 'kraft',
        contact: false,
        paint: (P)=>{
            P.fill(tone(PAL.stone, 0.78));
            P.felt(0.15);
            P.draw((g)=>{
                g.strokeStyle = tone(PAL.stone, 0.62);
                g.lineWidth = 0.05;
                for(let x = P.box.x0; x < P.box.x1; x += 1){
                    g.beginPath();
                    g.moveTo(x, P.box.y0);
                    g.lineTo(x, P.box.y1);
                    g.stroke();
                }
                for(let q = P.box.y0; q < P.box.y1; q += 1){
                    g.beginPath();
                    g.moveTo(P.box.x0, q);
                    g.lineTo(P.box.x1, q);
                    g.stroke();
                }
            });
        }
    });
    d.rotation.x = -Math.PI / 2;
    d.position.y = y + 0.3;
    T.add(d);
    const bx = (x, z, a, b, h0, c, top)=>{
        const G = new THREE.Group();
        G.position.set(x, y + 0.3, z);
        G.add(rectRing(a, b, 0, a, b, h0, plain(`b${c}${a.toFixed(1)}`, tone(PAL[c], 0.85))));
        const t = cut(`${K}bt${top}${a.toFixed(1)}`, [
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
        ], {
            ...base,
            back: 'kraft',
            contact: false,
            paint: (P)=>{
                P.fill(PAL[top]);
                if (top !== 'gamboge') {
                    const r = rng(9);
                    P.layer((g)=>{
                        for(let i = 0; i < a * 9; i++){
                            g.beginPath();
                            g.arc(P.box.x0 + r() * P.box.w, P.box.y0 + r() * P.box.h, 0.13 + r() * 0.12, 0, 7);
                            g.fill();
                        }
                    }, tone(PAL.persimmon, 1), {
                        lip: 0.5,
                        shadow: 0.6,
                        depth: 0.4
                    });
                } else P.draw((g)=>{
                    g.strokeStyle = tone(PAL.tile, 0.8);
                    g.lineWidth = 0.09;
                    for(let i = 0; i <= 4; i++){
                        const xx = P.box.x0 + P.box.w * i / 4;
                        g.beginPath();
                        g.moveTo(xx, P.box.y0);
                        g.lineTo(xx, P.box.y1);
                        g.stroke();
                    }
                });
            }
        });
        t.rotation.x = -Math.PI / 2;
        t.position.y = h0;
        G.add(t);
        T.add(G);
    };
    if (!R.bare) {
        bx(-hw * 0.52, -hd * 0.3, hw * 0.3, 0.42, 0.45, 'ochre', 'moss');
        bx(hw * 0.52, -hd * 0.3, hw * 0.3, 0.42, 0.45, 'ochre', 'moss');
        bx(0, hd * 0.28, hw * 0.24, hd * 0.24, 0.6, 'tileLight', 'gamboge');
    }
    return yT + 0.3;
}
function pediment(T, PAL, base, K, y, z, D, wall) {
    const a = D.w / 2, h = D.h, pts = [
        [
            -a,
            0
        ],
        [
            a,
            0
        ],
        [
            a,
            h * 0.42
        ],
        [
            a * 0.72,
            h * 0.5
        ],
        [
            a * 0.62,
            h * 0.78
        ],
        [
            a * 0.3,
            h * 0.88
        ],
        [
            0,
            h
        ],
        [
            -a * 0.3,
            h * 0.88
        ],
        [
            -a * 0.62,
            h * 0.78
        ],
        [
            -a * 0.72,
            h * 0.5
        ],
        [
            -a,
            h * 0.42
        ]
    ];
    const m = cut(`${K}ped`, pts, {
        ...base,
        thickness: 0.34,
        back: 'mirror',
        contact: false,
        edgeColor: tone(PAL.whiteWall, 0.95),
        paint: (P)=>{
            P.fill(tone(PAL.whiteWall, 0.98));
            P.felt(0.1);
            P.layer((g)=>{
                g.beginPath();
                pts.forEach(([x, yy], i)=>i ? g.lineTo(x * 0.88, 0.16 + yy * 0.84) : g.moveTo(x * 0.88, 0.16 + yy * 0.84));
                g.fill();
            }, wall, {
                lip: 0.6,
                shadow: 0.6,
                depth: 0.4
            });
            P.layer((g)=>{
                g.beginPath();
                g.arc(0, h * 0.5, h * 0.2, 0, 7);
                g.fill();
            }, tone(PAL.whiteWall, 1), {
                lip: 0.6,
                shadow: 0.7,
                depth: 0.5
            });
            P.layer((g)=>{
                for(let i = 0; i < 6; i++){
                    const q = i * Math.PI / 3;
                    g.beginPath();
                    g.arc(Math.cos(q) * h * 0.1, h * 0.5 + Math.sin(q) * h * 0.1, h * 0.055, 0, 7);
                    g.fill();
                }
            }, PAL.persimmon, {
                lip: 0.4,
                shadow: 0.4,
                depth: 0.3
            });
        }
    });
    m.position.set(0, y, z);
    T.add(m);
}
function bladeSign(M, PAL, base, K, B, text) {
    const chars = B.chars || [
        ...text
    ];
    for (const [x, z] of B.at){
        const G = new THREE.Group();
        G.position.set(x, 0, z);
        const n = chars.length;
        G.add(latheMesh([
            [
                0.2,
                0
            ],
            [
                0.2,
                0.16
            ],
            [
                0.11,
                0.24
            ],
            [
                0.11,
                B.y + B.h + 0.35
            ],
            [
                0.001,
                B.y + B.h + 0.5
            ]
        ], PAL.pillar, 10));
        const arm = cut(`${K}blarm`, [
            [
                0,
                0
            ],
            [
                B.w + 0.2,
                0
            ],
            [
                B.w + 0.2,
                0.16
            ],
            [
                0,
                0.16
            ]
        ], {
            ...base,
            thickness: 0.14,
            contact: false,
            back: 'mirror',
            paint: plainP(tone(PAL.pillar, 0.9))
        });
        arm.position.y = B.y + B.h + 0.02;
        const F = new THREE.Group();
        F.rotation.y = 0;
        F.add(arm);
        for (const s of [
            1,
            -1
        ]){
            const c = cut(`${K}blade`, [
                [
                    -B.w / 2,
                    0
                ],
                [
                    B.w / 2,
                    0
                ],
                [
                    B.w / 2,
                    B.h
                ],
                [
                    -B.w / 2,
                    B.h
                ]
            ], {
                ...base,
                pxPerUnit: Math.max(base.pxPerUnit, 34),
                thickness: 0.1,
                contact: false,
                back: 'kraft',
                paint: (P)=>{
                    P.fill(PAL.gamboge);
                    P.felt(0.1);
                    P.draw((g)=>{
                        g.strokeStyle = PAL.pillar;
                        g.lineWidth = 0.09;
                        g.strokeRect(-B.w / 2 + 0.1, 0.1, B.w - 0.2, B.h - 0.2);
                        g.fillStyle = PAL.ink;
                        g.font = `700 ${B.font}px "Kaiti SC", "STKaiti", "PingFang SC", serif`;
                        g.textAlign = 'center';
                        g.textBaseline = 'middle';
                        chars.forEach((ch, i)=>{
                            g.save();
                            g.translate(0, B.h - 0.22 - (B.h - 0.44) * (i + 0.5) / n);
                            g.scale(1, -1);
                            g.fillText(ch, 0, 0.03);
                            g.restore();
                        });
                    });
                }
            });
            c.position.set(B.w / 2 + 0.16, B.y, s * 0.06);
            if (s < 0) c.rotation.y = Math.PI;
            F.add(c);
        }
        F.rotation.y = B.front ? 0 : -Math.PI / 2;
        G.add(F);
        M.add(G);
    }
}
function railing(T, PAL, base, K, hw, hd, y, h, gap = 0) {
    const wood = tone(PAL.pillar, 0.9), seg = (x0, z0, x1, z1)=>{
        const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 1.5)), G = new THREE.Group();
        G.position.set(x0, y, z0);
        G.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
        for (const [a, t] of [
            [
                h - 0.13,
                0.13
            ],
            [
                h * 0.52,
                0.08
            ],
            [
                0.1,
                0.08
            ]
        ]){
            const b = cut(`${K}rl${t}${len.toFixed(1)}`, [
                [
                    0,
                    a
                ],
                [
                    len,
                    a
                ],
                [
                    len,
                    a + t
                ],
                [
                    0,
                    a + t
                ]
            ], {
                ...base,
                thickness: 0.09,
                contact: false,
                back: 'mirror',
                edgeColor: tone(wood, 0.8),
                paint: plainP(wood)
            });
            G.add(b);
        }
        for(let i = 0; i <= n * 4; i++){
            const post = i % 4 === 0, w = post ? 0.16 : 0.06, hh = post ? h + 0.12 : h * 0.55, x = len * i / (n * 4), c = cut(`${K}rp${post}`, [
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
                thickness: post ? 0.16 : 0.06,
                contact: false,
                back: 'mirror',
                edgeColor: tone(wood, 0.8),
                paint: plainP(wood)
            });
            c.position.x = x;
            G.add(c);
        }
        T.add(G);
    };
    seg(-hw, -hd, hw, -hd);
    seg(hw, -hd, hw, hd);
    seg(-hw, hd, -hw, -hd);
    if (gap) {
        seg(-hw, hd, -gap / 2, hd);
        seg(gap / 2, hd, hw, hd);
    } else seg(-hw, hd, hw, hd);
}
const topOf = (S)=>S.base.h + S.hall.h + (S.upper ? S.upper.h + (S.eave ? S.eave.skirt : 0) : 0) + (S.roof.kind === 'hip' ? S.roof.hip + S.roof.gable + 0.7 : S.roof.kind === 'flat' ? S.roof.h + 0.3 : S.ped ? Math.max(S.ped.h, S.roof.rise + 0.8) : S.roof.rise + 0.8);
export const houseHeight = (v)=>topOf(HOUSES[v]);
export const houseFoot = (v)=>{
    const S = HOUSES[v], R = S.roof, W = S.wing;
    if (S.shop) return [
        S.base.hw + 0.3,
        S.base.hd + 0.4
    ];
    return [
        Math.max(S.base.hw, S.hall.hw + (R.kind === 'hip' ? R.out : R.over)) + (W ? W.hw : 0),
        Math.max(S.base.hd, S.hall.hd + R.out)
    ];
};
export const houseIndex = (id)=>HOUSES.findIndex((h)=>h.id === id);
export function lakeHouse(PAL, paper, seed = 1, q = {}, v = 0) {
    const S = HOUSES[v], base = cardOpts(paper, seed, q.lake ? {
        ...q,
        ppu: LAKE_PPU,
        effects: 0
    } : q), K = `hs:${S.id}:${base.pxPerUnit}:`, KS = S.print ? `hs:${S.print}:${base.pxPerUnit}:` : S.shop ? K : `hs:${S.style}:${base.pxPerUnit}:`, g = new THREE.Group(), stages = [], { hw, hd, h } = S.hall, tea = S.style === 'tea', facade = S.style === 'minguo' || S.style === 'mall', wallC = S.style === 'minguo' ? tone(mix(PAL.stone, PAL.tile, 0.42), 1.02) : tone(mix(PAL.stone, PAL.ochre, S.warm || 0), 1.06), paintW = (kind, o)=>facade ? paintFacade(PAL, S.style, kind, {
            ...o,
            warm: S.warm || 0
        }) : S.stall && kind === 'front' ? paintStall(PAL, S.stall.goods) : paintWall(PAL, S.style, kind, o);
    const xOff = S.wing ? -S.wing.side * S.wing.hw * 0.8 : 0, zOff = S.dz || 0;
    const B = new THREE.Group();
    {
        const b0 = new THREE.Group();
        b0.position.x = xOff;
        stoneBase(b0, PAL, base, KS, S.base);
        if (S.bridge) {
            const br = new THREE.Group();
            br.position.z = S.base.hd + S.bridge.len / 2;
            stoneBase(br, PAL, base, `${K}br`, {
                hw: S.bridge.w / 2,
                hd: S.bridge.len / 2,
                h: S.base.h * 0.62
            });
            b0.add(br);
        }
        B.add(b0);
    }
    g.add(fuse(B));
    stages.push({
        G: B,
        h: S.base.h,
        full: S.base.h
    });
    const H1 = new THREE.Group(), M0 = new THREE.Group(), M = new THREE.Group();
    M0.position.x = xOff;
    M.position.set(xOff + (S.dx || 0), 0, zOff);
    H1.add(M0, M);
    const back = S.porch ? -S.porch.z * 0.5 : 0, box = new THREE.Group();
    box.position.z = back;
    M.add(box);
    const walls = (T, ax, az, y0, y1, mk)=>T.add(rectRing(ax, az, y0, ax, az, y1, mk));
    walls(box, hw, hd, 0, h, (pts, k, s)=>{
        const kind = s ? S.allWin ? 'upper' : 'side' : k === 0 ? 'front' : S.allWin ? 'upper' : 'back';
        return cut(`${kind === 'front' ? K : KS}w${kind}${S.shop ? s : s ? hd : ''}`, pts, {
            ...base,
            paint: paintW(kind, {
                bays: kind === 'side' || S.shop && s ? 1 : (facade ? 0 : 3) * (kind === 'back') || S.bays,
                seed: kind === 'front' ? v : 1
            }),
            back: 'kraft',
            folds: [
                'bottom'
            ]
        });
    });
    if (S.sign) {
        const sw = 1.7, sh = 0.72, sg = cut(`${K}sign`, [
            [
                -sw / 2,
                0
            ],
            [
                sw / 2,
                0
            ],
            [
                sw / 2,
                sh
            ],
            [
                -sw / 2,
                sh
            ]
        ], {
            ...base,
            contact: false,
            back: 'kraft',
            paint: (P)=>{
                P.fill(mix(PAL.ink, PAL.jade, 0.2));
                P.draw((c)=>{
                    c.strokeStyle = PAL.gamboge;
                    c.lineWidth = 0.05;
                    c.strokeRect(-sw / 2 + 0.08, 0.08, sw - 0.16, sh - 0.16);
                    c.save();
                    c.translate(0, sh / 2);
                    c.scale(1, -1);
                    c.fillStyle = PAL.gamboge;
                    c.font = '700 0.48px "Kaiti SC", "STKaiti", "PingFang SC", serif';
                    c.textAlign = 'center';
                    c.textBaseline = 'middle';
                    c.fillText(S.sign, 0, 0.02);
                    c.restore();
                });
            }
        });
        sg.position.set(0, h - 0.92, hd + 0.16);
        sg.rotation.x = 0.16;
        box.add(sg);
    }
    if (S.porch) {
        const z = hd + back + S.porch.z, n = S.bays;
        for(let i = 0; i <= n; i++){
            const c = latheMesh([
                [
                    S.porch.rad * 1.8,
                    0
                ],
                [
                    S.porch.rad * 1.8,
                    0.16
                ],
                [
                    S.porch.rad,
                    0.24
                ],
                [
                    S.porch.rad,
                    h - 0.1
                ]
            ], PAL.pillar);
            c.position.set(-hw + S.porch.rad + i * 2 * (hw - S.porch.rad) / n, 0, z);
            M.add(c);
        }
        const bm = cut(`${K}beam`, [
            [
                -hw - 0.1,
                0
            ],
            [
                hw + 0.1,
                0
            ],
            [
                hw + 0.1,
                0.42
            ],
            [
                -hw - 0.1,
                0.42
            ]
        ], {
            ...base,
            contact: false,
            back: 'mirror',
            paint: (P)=>{
                P.fill(tone(PAL.pillar, 0.85));
                P.layer((c)=>c.fillRect(P.box.x0 - 1, 0.13, P.box.w + 2, 0.16), mix(PAL.jade, PAL.ink, 0.25), {
                    lip: 0.5,
                    shadow: 0.4,
                    depth: 0.3
                });
            }
        });
        bm.position.set(0, h - 0.5, z + S.porch.rad);
        M.add(bm);
    }
    for (const [ai, A] of (S.annex || []).entries()){
        const A0 = new THREE.Group(), KA = `${K}a${S.annex.findIndex((q)=>q.hw === A.hw && q.hd === A.hd && q.h === A.h && !q.open === !A.open && q.roof.kind === A.roof.kind)}:`;
        A0.position.set(A.x, 0, A.z);
        if (A.open) {
            for (const sx of [
                -1,
                1
            ])for (const sz of [
                -1,
                1
            ])for(let i = 0; i < (A.bays > 1 && sx < 0 ? A.bays : 1); i++){
                const c = latheMesh([
                    [
                        0.27,
                        0
                    ],
                    [
                        0.27,
                        0.18
                    ],
                    [
                        0.15,
                        0.27
                    ],
                    [
                        0.15,
                        A.h
                    ]
                ], PAL.pillar, 12);
                c.position.set(sx < 0 ? -A.hw + 0.15 + i * 2 * (A.hw - 0.15) / A.bays : A.hw - 0.15, 0, sz * (A.hd - 0.12));
                A0.add(c);
            }
            A0.add(rectRing(A.hw, A.hd, A.h - 0.55, A.hw, A.hd, A.h, (pts, k, s)=>cut(`${KA}bm${s}`, pts, {
                    ...base,
                    contact: false,
                    back: 'mirror',
                    paint: (P)=>{
                        P.fill(tone(PAL.pillar, 0.85));
                        P.layer((c)=>c.fillRect(P.box.x0 - 1, P.box.y0 + 0.17, P.box.w + 2, 0.2), mix(PAL.jade, PAL.ink, 0.25), {
                            lip: 0.5,
                            shadow: 0.4,
                            depth: 0.3
                        });
                    }
                })));
        } else walls(A0, A.hw, A.hd, 0, A.h, (pts, k, s)=>cut(`${KA}w${s}`, pts, {
                ...base,
                paint: paintWall(PAL, S.style, 'wing', {
                    bays: 1,
                    seed: v + 5 + s
                }),
                back: 'kraft',
                folds: [
                    'bottom'
                ]
            }));
        if (A.roof.kind === 'hip') hipGable(A0, {
            ...PAL,
            templeYellow: PAL.whiteWall,
            gamboge: PAL.whiteWall
        }, base, `${KA}r:`, A.hw, A.hd, A.h, A.roof, {
            ...RIDGE,
            owl: 0.6
        }, [
            0.6,
            0.7
        ]);
        else gableRoof(A0, PAL, base, `${KA}g:`, A.hw, A.hd, A.h, A.roof);
        M0.add(A0);
    }
    if (S.blade) bladeSign(M0, PAL, base, K, S.blade, S.text || S.board.text);
    if (S.stall) {
        clothAwning(M, PAL, base, K, hw - 0.1, hd, h - 0.35, 1.05, 0.7, S.stall.cloth);
        stallGoods(M0, PAL, base, K, S.stall.goods, hd + zOff + 0.55);
    }
    if (S.board && !S.board.upper) bigBoard(box, PAL, base, K, S.board, h - S.board.h - 0.2 - (S.board.drop || 0), hd + (S.porch ? S.porch.z + S.porch.rad + 0.12 : 0.18), 1);
    if (S.band) M.add(rectRing(hw + 0.16, hd + 0.16, h - 0.16, hw + 0.16, hd + 0.16, h + 0.12, (pts, k, s)=>cut(`${K}bd${s}`, pts, {
            ...base,
            paint: plainP(tone(PAL.whiteWall, 0.95)),
            back: 'kraft',
            contact: false
        })), rectRing(hw + 0.16, hd + 0.16, h + 0.12, hw - 0.02, hd - 0.02, h + 0.2, (pts, k, s)=>cut(`${K}be${s}`, pts, {
            ...base,
            paint: plainP(tone(PAL.whiteWall, 1.02)),
            back: 'kraft',
            contact: false
        })));
    if (S.terrace) flatRoof(M, PAL, base, K + 't', hw, hd, h, {
        h: 0.55,
        out: 0.3,
        bare: true
    }, wallC);
    if (S.rail) railing(M0, PAL, base, KS, S.base.hw - 0.25, S.base.hd - 0.25, 0, S.rail.h, S.rail.gap);
    if (S.hood) awning(M, PAL, base, KS, S.bays % 2 ? 1.35 : 1.2, hd, h - 0.28, 0.75, 0.4);
    if (S.hood && S.bays % 2 === 0) M.children[M.children.length - 1].parent && M.children.slice(-3).forEach((o)=>{
        o.position.x -= hw / 2;
    });
    let top;
    if (S.upper) {
        const uw = hw - S.upper.inset, ud = hd - S.upper.inset, y1 = h + (S.eave ? S.eave.skirt : 0);
        if (S.eave) hipSkirt(M, PAL, base, KS + 'r:', hw, hd, h, S.eave, S.eave.skirt, HORN);
        if (S.pent) awning(M, PAL, base, KS + 'p', hw + 0.2, hd, h + 0.35, S.pent.out, S.pent.rise);
        walls(M, uw, ud, y1 - 0.1, y1 + S.upper.h, (pts, k, s)=>cut(`${K}u${s}`, pts, {
                ...base,
                paint: paintW('upper', {
                    bays: s ? facade ? 2 : 1 : S.bays,
                    seed: v + 1
                }),
                back: 'kraft',
                contact: false
            }));
        if (S.gallery) railing(M, PAL, base, KS + 'u', uw + 0.42, ud + 0.42, y1 - 0.16, S.gallery);
        if (S.board) {
            for (const s of S.board.at)if (S.board.upper) bigBoard(M, PAL, base, K, S.board, S.band ? h - S.board.h * 0.45 : y1 + S.upper.h - S.board.h - 0.12, ud + (S.band ? 0.34 : 0.3), s);
        }
        top = [
            M,
            uw,
            ud,
            y1 + S.upper.h
        ];
    } else top = [
        M,
        hw,
        S.porch ? hd + S.porch.z * 0.5 : hd,
        h
    ];
    const PALR = {
        ...PAL,
        templeYellow: PAL.whiteWall,
        gamboge: PAL.whiteWall
    };
    const rh = S.roof.kind === 'hip' ? hipGable(top[0], tea ? PALR : PAL, base, KS + 'r:', top[1], top[2], top[3], S.roof, RIDGE, HORN) : S.roof.kind === 'flat' ? flatRoof(M, PAL, base, KS + 'f', top[1], top[2], top[3], S.roof, wallC) : gableRoof(top[0], PAL, base, KS, top[1], top[2], top[3], S.roof);
    if (S.fire) fireWalls(M, PAL, base, K, top[1], top[2], top[3], S.roof.rise, S.fire);
    if (S.ped) pediment(M, PAL, base, K, top[3] - 0.05, top[2] + 0.3, S.ped, wallC);
    if (S.wing) {
        const W = S.wing, W0 = new THREE.Group();
        W0.position.set(W.side * (hw + W.hw - 0.02), 0, W.dz);
        walls(W0, W.hw, W.hd, 0, W.h, (pts, k, s)=>cut(`${K}g${s}${k === 0 ? 'f' : ''}`, pts, {
                ...base,
                paint: paintWall(PAL, S.style, k === 0 ? 'wing' : 'side', {
                    bays: 1,
                    seed: v + 2
                }),
                back: 'kraft',
                folds: [
                    'bottom'
                ]
            }));
        gableRoof(W0, PAL, base, KS + 'g:', W.hw, W.hd, W.h, {
            kind: 'gable',
            out: 0.45,
            over: 0.25,
            rise: W.rise,
            lift: 0.16
        });
        M.add(W0);
    }
    if (S.flag) teaFlag(M, PAL, base, K, hw - 0.05, h - 0.75, hd + back, S.flag);
    g.add(fuse(H1));
    stages.push({
        G: H1,
        h: rh,
        full: rh + 0.6
    });
    telescope(g, stages);
    g.userData.glows = true;
    g.userData.foot = {
        len: 2 * houseFoot(v)[0],
        width: 2 * houseFoot(v)[1]
    };
    g.userData.stages = stages.map(({ h: sh, full })=>({
            h: sh,
            full
        }));
    return g;
}
export function cloneHouse(src) {
    const g = new THREE.Group(), copy = (from, to)=>{
        for (const o of from.children){
            let c;
            if (o.isMesh) {
                c = new THREE.Mesh(o.geometry, o.material);
                c.castShadow = o.castShadow;
                c.receiveShadow = o.receiveShadow;
                if (o.userData.card) c.userData.card = o.userData.card;
            } else c = new THREE.Group();
            c.position.copy(o.position);
            c.quaternion.copy(o.quaternion);
            c.scale.copy(o.scale);
            to.add(c);
            copy(o, c);
        }
    };
    copy(src, g);
    telescope(g, src.userData.stages.map((st, i)=>({
            G: g.children[i],
            ...st
        })));
    g.userData.glows = true;
    g.userData.foot = src.userData.foot;
    g.userData.stages = src.userData.stages;
    return g;
}
