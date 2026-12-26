import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { drawn } from './papercut.js';
const { shade, mix, rgba, fillLimb } = P2;
const poly = (g, pts)=>{
    g.beginPath();
    pts.forEach(([x, y], i)=>i ? g.lineTo(x, y) : g.moveTo(x, y));
    g.closePath();
};
export const coneTiers = (n, y0, y1, w0, w1, cx = 0)=>Array.from({
        length: n
    }, (_, i)=>{
        const t = i / (n - 1), st = (y1 - y0) / n;
        return [
            cx,
            y0 + st * (i + 0.5),
            w0 * (i ? 1 : 0.86) + (w1 - w0) * t ** 1.15,
            st * 1.12,
            7 - (i >> 1) - (i >> 2)
        ];
    });
const SPECIES = {
    maple: {
        crowns: [
            [
                0.02,
                0.55,
                0.56,
                0.22,
                8
            ],
            [
                -0.06,
                0.71,
                0.45,
                0.21,
                7
            ],
            [
                0.05,
                0.85,
                0.3,
                0.15,
                5
            ]
        ],
        edge: 'blunt',
        depth: 0.13,
        layered: true,
        trunk: [
            0.15,
            0.09,
            0.42,
            0.06
        ],
        forks: [
            [
                -0.9,
                0.36
            ],
            [
                0.75,
                0.4
            ],
            [
                -0.2,
                0.32
            ]
        ],
        leaf: 'maple',
        n: 18,
        Lk: 6.4
    },
    ginkgo: {
        crowns: [
            [
                0,
                0.64,
                0.25,
                0.36,
                13
            ]
        ],
        edge: 'scallop',
        depth: 0.1,
        trunk: [
            0.07,
            0.045,
            0.42,
            0.01
        ],
        forks: [
            [
                -0.5,
                0.3
            ],
            [
                0.45,
                0.32
            ],
            [
                0,
                0.4
            ]
        ],
        leaf: 'ginkgo',
        n: 15,
        Lk: 5
    },
    camphor: {
        crowns: [
            [
                0,
                0.64,
                0.64,
                0.36,
                12
            ]
        ],
        edge: 'round',
        depth: 0.1,
        flat: 0.75,
        flatK: 0.45,
        trunk: [
            0.14,
            0.1,
            0.18,
            0.0
        ],
        forks: [
            [
                -1.0,
                0.42
            ],
            [
                0.95,
                0.44
            ],
            [
                -0.35,
                0.36
            ],
            [
                0.3,
                0.34
            ]
        ],
        leaf: 'almond',
        n: 22,
        Lk: 7.5,
        multi: [
            [
                0,
                0.085,
                0.2,
                -0.17
            ],
            [
                0,
                0.08,
                0.22,
                0.16
            ],
            [
                0,
                0.06,
                0.26,
                0.02
            ]
        ]
    },
    plane: {
        crowns: [
            [
                0,
                0.71,
                0.28,
                0.29,
                11
            ]
        ],
        edge: 'round',
        depth: 0.1,
        trunk: [
            0.075,
            0.055,
            0.46,
            0.02
        ],
        forks: [
            [
                -0.55,
                0.3
            ],
            [
                0.5,
                0.3
            ],
            [
                0,
                0.34
            ]
        ],
        leaf: 'maple',
        n: 19,
        Lk: 6.4
    },
    osmanthus: {
        crowns: [
            [
                0,
                0.57,
                0.44,
                0.41,
                26
            ]
        ],
        edge: 'fine',
        depth: 0.05,
        trunk: [
            0.08,
            0.06,
            0.2,
            0
        ],
        forks: [
            [
                -0.6,
                0.2
            ],
            [
                0.6,
                0.2
            ]
        ],
        leaf: 'almond',
        n: 22,
        Lk: 7
    },
    tallow: {
        crowns: [
            [
                0,
                0.66,
                0.4,
                0.31,
                10
            ]
        ],
        edge: 'round',
        depth: 0.12,
        trunk: [
            0.09,
            0.06,
            0.4,
            0.03
        ],
        forks: [
            [
                -0.6,
                0.3
            ],
            [
                0.55,
                0.32
            ],
            [
                0,
                0.36
            ]
        ],
        leaf: 'almond',
        n: 20,
        Lk: 6.6
    },
    shan: {
        crowns: coneTiers(5, 0.3, 0.97, 0.29, 0.07),
        edge: 'skirt',
        depth: 0.12,
        layered: true,
        trunk: [
            0.045,
            0.022,
            0.86,
            0
        ],
        forks: [],
        leaf: 'frond',
        n: 34,
        Lk: 4.6
    },
    luan: {
        crowns: [
            [
                0,
                0.64,
                0.42,
                0.3,
                11
            ]
        ],
        edge: 'round',
        depth: 0.1,
        trunk: [
            0.09,
            0.06,
            0.4,
            0.02
        ],
        forks: [
            [
                -0.7,
                0.3
            ],
            [
                0.65,
                0.32
            ],
            [
                0,
                0.36
            ]
        ],
        leaf: 'almond',
        n: 20,
        Lk: 7
    },
    furong: {
        crowns: [
            [
                0,
                0.56,
                0.46,
                0.4,
                9
            ]
        ],
        edge: 'round',
        depth: 0.14,
        flat: 0.7,
        trunk: [
            0.07,
            0.05,
            0.3,
            0
        ],
        forks: [
            [
                -0.6,
                0.2
            ],
            [
                0.6,
                0.2
            ]
        ],
        multi: [
            [
                0,
                0.05,
                0.2,
                -0.2
            ],
            [
                0,
                0.05,
                0.22,
                0.2
            ]
        ],
        leaf: 'maple',
        n: 13,
        Lk: 5.6
    },
    peach: {
        crowns: [
            [
                -0.2,
                0.56,
                0.27,
                0.25,
                7
            ],
            [
                0.21,
                0.6,
                0.27,
                0.26,
                7
            ],
            [
                0.01,
                0.78,
                0.28,
                0.2,
                7
            ]
        ],
        edge: 'round',
        depth: 0.12,
        trunk: [
            0.1,
            0.075,
            0.26,
            0.03
        ],
        forks: [
            [
                -0.75,
                0.3
            ],
            [
                0.7,
                0.32
            ],
            [
                0.02,
                0.34
            ]
        ],
        leaf: 'almond',
        n: 20,
        Lk: 6.2
    }
};
export const TREE_FORMS = {
    maple: [
        null,
        {
            crowns: [
                [
                    0,
                    0.58,
                    0.27,
                    0.13,
                    7
                ],
                [
                    0.04,
                    0.74,
                    0.22,
                    0.13,
                    6
                ],
                [
                    -0.01,
                    0.89,
                    0.13,
                    0.1,
                    4
                ]
            ],
            trunk: [
                0.1,
                0.065,
                0.5,
                0.02
            ],
            forks: [
                [
                    -0.6,
                    0.22
                ],
                [
                    0.6,
                    0.24
                ],
                [
                    -0.1,
                    0.26
                ]
            ],
            Lk: 5.2,
            n: 14
        },
        {
            crowns: [
                [
                    0.05,
                    0.57,
                    0.38,
                    0.17,
                    8
                ],
                [
                    0.1,
                    0.72,
                    0.3,
                    0.16,
                    6
                ],
                [
                    0.02,
                    0.86,
                    0.19,
                    0.11,
                    5
                ]
            ],
            trunk: [
                0.13,
                0.08,
                0.44,
                0.05
            ],
            forks: [
                [
                    -0.6,
                    0.28
                ],
                [
                    0.8,
                    0.34
                ],
                [
                    0.1,
                    0.32
                ]
            ],
            second: {
                crowns: [
                    [
                        0,
                        0.58,
                        0.34,
                        0.18,
                        6
                    ],
                    [
                        0,
                        0.75,
                        0.25,
                        0.16,
                        5
                    ]
                ],
                trunk: [
                    0.12,
                    0.08,
                    0.44,
                    0
                ]
            }
        },
        {
            crowns: [
                [
                    -0.2,
                    0.47,
                    0.29,
                    0.18,
                    6
                ],
                [
                    0.2,
                    0.6,
                    0.3,
                    0.2,
                    7
                ],
                [
                    -0.03,
                    0.8,
                    0.22,
                    0.17,
                    5
                ]
            ],
            trunk: [
                0.13,
                0.08,
                0.42,
                0.04
            ],
            forks: [
                [
                    -0.9,
                    0.3
                ],
                [
                    0.7,
                    0.3
                ],
                [
                    -0.2,
                    0.36
                ]
            ]
        }
    ],
    ginkgo: [
        null,
        {
            crowns: [
                [
                    0,
                    0.5,
                    0.3,
                    0.17,
                    9
                ],
                [
                    0,
                    0.7,
                    0.22,
                    0.16,
                    8
                ],
                [
                    0,
                    0.88,
                    0.13,
                    0.12,
                    6
                ]
            ],
            trunk: [
                0.075,
                0.045,
                0.36,
                0
            ],
            Lk: 5.6
        },
        {
            crowns: [
                [
                    0,
                    0.62,
                    0.42,
                    0.3,
                    13
                ]
            ],
            trunk: [
                0.1,
                0.065,
                0.36,
                0
            ],
            forks: [
                [
                    -0.8,
                    0.34
                ],
                [
                    0.75,
                    0.36
                ],
                [
                    0,
                    0.42
                ]
            ],
            n: 20,
            Lk: 6.6
        },
        {
            crowns: [
                [
                    -0.14,
                    0.62,
                    0.2,
                    0.3,
                    9
                ],
                [
                    0.16,
                    0.7,
                    0.2,
                    0.3,
                    9
                ]
            ],
            trunk: [
                0.085,
                0.05,
                0.56,
                0
            ],
            forks: [
                [
                    -0.5,
                    0.26
                ],
                [
                    0.5,
                    0.3
                ]
            ],
            Lk: 6,
            second: {
                crowns: [
                    [
                        0,
                        0.66,
                        0.2,
                        0.32,
                        10
                    ]
                ]
            }
        }
    ],
    camphor: [
        null,
        {
            crowns: [
                [
                    -0.36,
                    0.45,
                    0.27,
                    0.24,
                    7
                ],
                [
                    0.36,
                    0.52,
                    0.28,
                    0.25,
                    7
                ],
                [
                    -0.02,
                    0.78,
                    0.3,
                    0.21,
                    7
                ]
            ],
            flat: 0,
            Lk: 9,
            second: {
                crowns: [
                    [
                        0,
                        0.74,
                        0.32,
                        0.24,
                        8
                    ],
                    [
                        0,
                        0.44,
                        0.24,
                        0.16,
                        6
                    ]
                ]
            }
        },
        {
            crowns: [
                [
                    0.2,
                    0.66,
                    0.56,
                    0.3,
                    11
                ],
                [
                    -0.36,
                    0.48,
                    0.28,
                    0.18,
                    6
                ]
            ],
            flat: 0,
            second: {
                crowns: [
                    [
                        0,
                        0.66,
                        0.5,
                        0.28,
                        9
                    ]
                ]
            }
        },
        {
            crowns: [
                [
                    0,
                    0.73,
                    0.29,
                    0.26,
                    10
                ]
            ],
            flat: 0,
            trunk: [
                0.1,
                0.07,
                0.52,
                0
            ],
            forks: [
                [
                    -0.7,
                    0.24
                ],
                [
                    0.7,
                    0.24
                ],
                [
                    0,
                    0.3
                ]
            ],
            multi: [
                [
                    0,
                    0.05,
                    0.36,
                    -0.1
                ],
                [
                    0,
                    0.05,
                    0.38,
                    0.1
                ]
            ],
            Lk: 6.4,
            n: 17
        }
    ],
    plane: [
        null,
        {
            crowns: [
                [
                    -0.27,
                    0.66,
                    0.19,
                    0.17,
                    6
                ],
                [
                    0.02,
                    0.82,
                    0.21,
                    0.17,
                    7
                ],
                [
                    0.29,
                    0.64,
                    0.19,
                    0.16,
                    6
                ]
            ],
            trunk: [
                0.09,
                0.07,
                0.68,
                0
            ],
            forks: [
                [
                    -1.6,
                    0.26
                ],
                [
                    0,
                    0.16
                ],
                [
                    1.6,
                    0.26
                ]
            ],
            Lk: 8.4,
            second: {
                crowns: [
                    [
                        0,
                        0.8,
                        0.22,
                        0.19,
                        7
                    ]
                ]
            }
        },
        {
            crowns: [
                [
                    0,
                    0.68,
                    0.42,
                    0.3,
                    12
                ]
            ],
            trunk: [
                0.09,
                0.06,
                0.46,
                0.02
            ],
            forks: [
                [
                    -0.8,
                    0.32
                ],
                [
                    0.75,
                    0.32
                ],
                [
                    0,
                    0.36
                ]
            ],
            n: 24,
            Lk: 7.6
        },
        {
            crowns: [
                [
                    0.06,
                    0.76,
                    0.2,
                    0.23,
                    8
                ]
            ],
            trunk: [
                0.07,
                0.05,
                0.56,
                0.06
            ],
            forks: [
                [
                    -0.4,
                    0.22
                ],
                [
                    0.5,
                    0.24
                ]
            ],
            n: 12,
            Lk: 5
        }
    ],
    osmanthus: [
        null,
        {
            crowns: [
                [
                    -0.2,
                    0.46,
                    0.3,
                    0.3,
                    16
                ],
                [
                    0.24,
                    0.58,
                    0.32,
                    0.34,
                    17
                ]
            ],
            trunk: [
                0.08,
                0.06,
                0.34,
                0
            ],
            forks: [
                [
                    -0.8,
                    0.14
                ],
                [
                    0.7,
                    0.2
                ]
            ],
            Lk: 9,
            second: {
                crowns: [
                    [
                        0,
                        0.56,
                        0.34,
                        0.36,
                        20
                    ]
                ]
            }
        },
        {
            crowns: [
                [
                    0,
                    0.72,
                    0.46,
                    0.26,
                    22
                ]
            ],
            trunk: [
                0.07,
                0.05,
                0.52,
                0
            ],
            forks: [
                [
                    -0.7,
                    0.26
                ],
                [
                    0.7,
                    0.26
                ]
            ]
        },
        {
            crowns: [
                [
                    0,
                    0.58,
                    0.29,
                    0.42,
                    20
                ]
            ],
            trunk: [
                0.07,
                0.055,
                0.24,
                0
            ],
            Lk: 5.4,
            n: 16
        }
    ],
    tallow: [
        null,
        {
            crowns: [
                [
                    -0.2,
                    0.6,
                    0.27,
                    0.25,
                    8
                ],
                [
                    0.2,
                    0.7,
                    0.27,
                    0.26,
                    8
                ]
            ],
            trunk: [
                0.09,
                0.06,
                0.52,
                0
            ],
            forks: [
                [
                    -0.6,
                    0.2
                ],
                [
                    0.6,
                    0.26
                ]
            ],
            Lk: 8,
            second: {
                crowns: [
                    [
                        0,
                        0.66,
                        0.3,
                        0.28,
                        9
                    ]
                ]
            }
        },
        {
            crowns: [
                [
                    0.02,
                    0.68,
                    0.27,
                    0.3,
                    9
                ]
            ],
            trunk: [
                0.08,
                0.055,
                0.44,
                0.03
            ],
            Lk: 5,
            n: 15
        },
        {
            crowns: [
                [
                    0,
                    0.64,
                    0.55,
                    0.24,
                    11
                ]
            ],
            trunk: [
                0.1,
                0.07,
                0.46,
                0
            ],
            forks: [
                [
                    -0.95,
                    0.38
                ],
                [
                    0.9,
                    0.4
                ],
                [
                    0,
                    0.3
                ]
            ],
            Lk: 8.4,
            n: 24,
            second: {
                crowns: [
                    [
                        0,
                        0.64,
                        0.4,
                        0.24,
                        9
                    ]
                ]
            }
        }
    ],
    shan: [
        null,
        {
            crowns: coneTiers(6, 0.26, 0.97, 0.23, 0.05),
            Lk: 3.8
        },
        {
            crowns: coneTiers(5, 0.3, 0.95, 0.33, 0.08),
            trunk: [
                0.06,
                0.03,
                0.84,
                0
            ],
            Lk: 5.8,
            n: 40
        },
        {
            crowns: [
                ...coneTiers(5, 0.3, 0.97, 0.22, 0.05, -0.07),
                ...coneTiers(4, 0.24, 0.62, 0.16, 0.05, 0.15)
            ],
            trunk: [
                0.05,
                0.022,
                0.86,
                -0.06
            ],
            multi: [
                [
                    0.01,
                    0.034,
                    0.34,
                    0.1
                ]
            ],
            Lk: 6,
            n: 40,
            second: {
                crowns: coneTiers(5, 0.3, 0.97, 0.26, 0.06),
                trunk: [
                    0.045,
                    0.022,
                    0.86,
                    0
                ],
                multi: []
            }
        }
    ],
    luan: [
        null,
        {
            crowns: [
                [
                    0,
                    0.74,
                    0.44,
                    0.2,
                    10
                ]
            ],
            trunk: [
                0.085,
                0.06,
                0.58,
                0.02
            ],
            forks: [
                [
                    -0.9,
                    0.24
                ],
                [
                    0.85,
                    0.26
                ],
                [
                    0,
                    0.2
                ]
            ]
        },
        {
            crowns: [
                [
                    -0.3,
                    0.58,
                    0.26,
                    0.2,
                    7
                ],
                [
                    0.28,
                    0.6,
                    0.27,
                    0.21,
                    7
                ],
                [
                    0,
                    0.78,
                    0.3,
                    0.19,
                    7
                ]
            ],
            trunk: [
                0.09,
                0.06,
                0.64,
                0
            ],
            forks: [
                [
                    -1.3,
                    0.3
                ],
                [
                    1.3,
                    0.3
                ]
            ],
            Lk: 9,
            second: {
                crowns: [
                    [
                        0,
                        0.74,
                        0.3,
                        0.22,
                        8
                    ]
                ]
            }
        },
        {
            crowns: [
                [
                    0,
                    0.66,
                    0.26,
                    0.32,
                    9
                ]
            ],
            trunk: [
                0.075,
                0.05,
                0.4,
                0
            ],
            Lk: 5,
            n: 15
        }
    ],
    furong: [
        null,
        {
            crowns: [
                [
                    -0.02,
                    0.4,
                    0.36,
                    0.24,
                    9
                ],
                [
                    0.05,
                    0.74,
                    0.21,
                    0.2,
                    6
                ]
            ],
            Lk: 6,
            n: 15
        },
        {
            crowns: [
                [
                    0,
                    0.62,
                    0.34,
                    0.36,
                    8
                ]
            ],
            trunk: [
                0.07,
                0.05,
                0.34,
                0
            ],
            Lk: 4.6,
            n: 10
        },
        {
            crowns: [
                [
                    -0.22,
                    0.48,
                    0.3,
                    0.3,
                    7
                ],
                [
                    0.24,
                    0.58,
                    0.3,
                    0.34,
                    7
                ]
            ],
            trunk: [
                0.07,
                0.05,
                0.34,
                0
            ],
            Lk: 7.4,
            second: {
                crowns: [
                    [
                        0,
                        0.54,
                        0.34,
                        0.36,
                        8
                    ]
                ]
            }
        }
    ],
    peach: [
        null,
        {
            crowns: [
                [
                    -0.02,
                    0.62,
                    0.38,
                    0.3,
                    10
                ]
            ],
            trunk: [
                0.1,
                0.07,
                0.3,
                -0.04
            ],
            forks: [
                [
                    -0.8,
                    0.3
                ],
                [
                    0.75,
                    0.3
                ],
                [
                    0,
                    0.34
                ]
            ]
        },
        {
            crowns: [
                [
                    -0.24,
                    0.7,
                    0.22,
                    0.24,
                    7
                ],
                [
                    0.18,
                    0.54,
                    0.29,
                    0.24,
                    7
                ]
            ],
            trunk: [
                0.1,
                0.07,
                0.34,
                0.05
            ],
            forks: [
                [
                    -0.7,
                    0.36
                ],
                [
                    0.85,
                    0.24
                ]
            ],
            Lk: 5.4,
            second: {
                crowns: [
                    [
                        0,
                        0.62,
                        0.32,
                        0.28,
                        8
                    ]
                ]
            }
        },
        {
            crowns: [
                [
                    0.02,
                    0.5,
                    0.36,
                    0.2,
                    9
                ],
                [
                    -0.04,
                    0.76,
                    0.24,
                    0.2,
                    7
                ]
            ],
            trunk: [
                0.09,
                0.065,
                0.24,
                0
            ],
            Lk: 5.2,
            n: 16
        }
    ]
};
const SKIRT = {
    hem: 0.55,
    lift: 0.1,
    lobe: 0.62
};
function crownPoly(r, [cx, cy, a, b, n], edge, depth, flat = 0, flatK = 0.15) {
    const pts = [], M = n * 8, jit = Array.from({
        length: n
    }, ()=>1 + (r() - 0.5) * 0.16);
    if (edge === 'skirt') {
        const side = (k)=>Array.from({
                length: 7
            }, (_, i)=>{
                const t = i / 6;
                return [
                    cx + k * a * Math.sin(t * Math.PI / 2) ** 1.15,
                    cy + b * (1 - 1.5 * (1 - Math.cos(t * Math.PI / 2)))
                ];
            });
        pts.push(...side(1));
        for(let i = 0; i < n; i++){
            const mx = a * (1 - 2 * (i + 0.5) / n), hw = a / n, d = b * SKIRT.lobe * (1 - 0.35 * Math.abs(mx / a)) * jit[i], y0 = cy - b * (SKIRT.hem - SKIRT.lift * (mx / a) ** 2);
            for(let q = 1; q <= 7; q++){
                const t = Math.PI * q / 8;
                pts.push([
                    cx + mx + Math.cos(t) * hw * 0.98,
                    y0 - Math.sin(t) ** 0.7 * d
                ]);
            }
        }
        pts.push(...side(-1).reverse());
        return pts;
    }
    for(let i = 0; i < M; i++){
        const t = i / M * Math.PI * 2, k = Math.floor(i / 8), u = i % 8 / 8;
        const bump = edge === 'serrate' ? 1 - Math.abs(u - 0.5) * 2 : edge === 'blunt' ? Math.pow(Math.sin(u * Math.PI), 2.2) : Math.sin(u * Math.PI);
        const d = edge === 'serrate' ? depth * (bump * 1.0 - 0.3) : depth * (bump - 0.5) * (edge === 'fine' ? 1.4 : 1);
        const R = jit[k] * (1 + d);
        let x = cx + Math.cos(t) * a * R, y = cy + Math.sin(t) * b * R;
        if (flat && y < cy - flat * b) y = cy - flat * b + (y - (cy - flat * b)) * flatK;
        pts.push([
            x,
            y
        ]);
    }
    return pts;
}
export const CROWN = {
    maxWH: 1.0,
    low: 0.2,
    second: 0.9,
    secondH: 0.8,
    limbs: [
        3,
        5
    ],
    cross: {
        turn: 12,
        angle: 40
    }
};
function fitCrowns(S, wk, minW) {
    const C = S.crowns, x0 = Math.min(...C.map((c)=>c[0] - c[2])), x1 = Math.max(...C.map((c)=>c[0] + c[2])), y0 = Math.min(...C.map((c)=>c[1] - c[3])), y1 = Math.max(...C.map((c)=>c[1] + c[3]));
    const w = (x1 - x0) * wk, h = y1 - y0, H1 = Math.max(h, Math.min(y1 - Math.min(y0, CROWN.low), w / CROWN.maxWH)), ky = H1 / h;
    let kx = Math.min(1, CROWN.maxWH * H1 / w);
    if (minW && w * kx < minW) kx = Math.min(minW, CROWN.maxWH * H1) / w;
    if (kx === 1 && ky === 1) return S;
    const [tb, tt, th, lean] = S.trunk;
    return {
        ...S,
        crowns: C.map(([cx, cy, a, b, n])=>[
                cx * kx,
                y1 - (y1 - cy) * ky,
                a * kx,
                b * ky,
                n
            ]),
        trunk: [
            tb,
            tt,
            Math.max(0.12, y1 - (y1 - th) * ky),
            lean * kx
        ]
    };
}
export function treeGeom(r, sp, h, { tilt = 0, wk = 1, form = null, fit = true, minW = 0 } = {}) {
    const S0 = form ? {
        ...SPECIES[sp],
        ...form
    } : SPECIES[sp], S = fit ? fitCrowns(S0, wk, minW / h) : S0, sx = (x)=>x * h * wk, sy = (y)=>y * h;
    const crowns = S.crowns.map(([cx, cy, a, b, n])=>crownPoly(r, [
            sx(cx),
            sy(cy),
            sx(a),
            sy(b),
            n
        ], S.edge, S.depth, S.flat, S.flatK));
    const [tb, tt, th, lean] = S.trunk, top = [
        sx(lean),
        sy(th)
    ];
    const trunks = [
        [
            [
                0,
                0
            ],
            top,
            sx(tb),
            sx(tt)
        ]
    ];
    for (const [dx, dw, hh, ln] of S.multi || [])trunks.push([
        [
            sx(dx),
            sy(0.1)
        ],
        [
            sx(dx + ln),
            sy(hh + 0.18)
        ],
        sx(dw),
        sx(dw * 0.6)
    ]);
    const c0 = S.crowns[0], crownBottom = sy(c0[1] - c0[3] * 0.9);
    const forks = S.forks.map(([ang, len])=>{
        const L = len * h, ex = top[0] + Math.sin(ang) * L * wk, ey = Math.max(top[1] + L * 0.5, top[1] + Math.cos(ang) * L);
        return [
            top,
            [
                top[0] + (ex - top[0]) * 0.4,
                top[1] + (ey - top[1]) * 0.7
            ],
            [
                ex,
                ey
            ],
            sx(tt) * 0.72,
            sx(tt) * 0.18
        ];
    });
    const W = Math.max(...crowns.flat().map((p)=>Math.abs(p[0]))) * 2, L = W / S.Lk, leaves = [];
    const inside = (x, y)=>crowns.some((c)=>P2.pointInPolygon ? P2.pointInPolygon([
                x,
                y
            ], c) : pip(x, y, c));
    for(let tries = 0; leaves.length < S.n && tries < 900; tries++){
        const ci = Math.floor(r() * S.crowns.length), [cx, cy, a, b] = S.crowns[ci], ang = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.86;
        const x = sx(cx) + Math.cos(ang) * sx(a) * d, y = sy(cy) + Math.sin(ang) * sy(b) * d;
        if (!inside(x, y + L * 0.3) || leaves.some(([px, py])=>Math.hypot(px - x, py - y) < L * 0.82)) continue;
        leaves.push([
            x,
            y,
            leaves.length % 3,
            r() - 0.5
        ]);
    }
    const rot = (p)=>{
        const c = Math.cos(tilt), s = Math.sin(tilt);
        return [
            p[0] * c - p[1] * s,
            p[0] * s + p[1] * c
        ];
    };
    const R = (pts)=>pts.map(rot);
    const limbs = fit ? (()=>{
        const T = S.crowns.map(([cx, cy, a, b])=>[
                cx,
                cy + b * 0.45
            ]);
        const big = [
            ...S.crowns
        ].sort((p, q)=>q[2] * q[3] - p[2] * p[3])[0];
        for (const [ux, uy] of [
            [
                -0.62,
                0.12
            ],
            [
                0.6,
                0.2
            ],
            [
                0.05,
                0.6
            ]
        ])if (T.length < CROWN.limbs[0]) T.push([
            big[0] + big[2] * ux,
            big[1] + big[3] * uy
        ]);
        return T.slice(0, CROWN.limbs[1]).map(([x, y])=>{
            const e = [
                sx(x),
                Math.max(sy(y), top[1] + h * 0.08)
            ];
            return [
                top,
                [
                    top[0] + (e[0] - top[0]) * 0.55,
                    top[1] + (e[1] - top[1]) * 0.4
                ],
                e,
                sx(tt) * 0.8,
                sx(tt) * 0.2
            ];
        });
    })() : [];
    const fronds = S.edge === 'skirt' ? S.crowns.map(([cx, cy, a, b, n])=>Array.from({
            length: n
        }, (_, i)=>{
            const k = 1 - 2 * (i + 0.5) / n;
            return [
                ...rot([
                    sx(cx + a * k * 0.2),
                    sy(cy + b * 0.35)
                ]),
                ...rot([
                    sx(cx + a * k * 0.94),
                    sy(cy - b * (SKIRT.hem - SKIRT.lift * k * k + SKIRT.lobe * 0.62 * (1 - 0.35 * Math.abs(k))))
                ])
            ];
        })) : null;
    const PT = [
        -0.5,
        0.05,
        0.55
    ], pods = sp === 'plane' ? PT.map((t, i)=>{
        const x = sx(c0[0]) + t * sx(c0[2]), y = sy(c0[1]) - sy(c0[3]) * Math.sqrt(1 - t * t) * 0.92 - h * (0.05 + 0.02 * (i % 2));
        return [
            x,
            y
        ];
    }) : [];
    return {
        sp,
        h,
        W,
        L,
        tilt,
        fronds,
        pods: pods.map(rot),
        podTop: pods.map(([x], i)=>rot([
                x,
                sy(c0[1]) - sy(c0[3]) * Math.sqrt(1 - PT[i] ** 2) * 0.8
            ])),
        crowns: crowns.map(R),
        trunks: trunks.map(([a, b, w0, w1])=>[
                rot(a),
                rot(b),
                w0,
                w1
            ]),
        forks: forks.map(([a, c, b, w0, w1])=>[
                rot(a),
                rot(c),
                rot(b),
                w0,
                w1
            ]),
        limbs: limbs.map(([a, c, b, w0, w1])=>[
                rot(a),
                rot(c),
                rot(b),
                w0,
                w1
            ]),
        leaves: leaves.map(([x, y, t, j])=>[
                ...rot([
                    x,
                    y
                ]),
                t,
                j
            ]),
        centre: rot([
            sx(c0[0]),
            sy(c0[1])
        ]),
        crownBottom,
        inner: crowns.map((c, i)=>{
            const [cx, cy] = [
                sx(S.crowns[i][0]),
                sy(S.crowns[i][1])
            ];
            return R(c.map(([x, y])=>[
                    cx + (x - cx) * 0.8,
                    cy - sy(S.crowns[i][3]) * 0.06 + (y - cy) * 0.8
                ]));
        }),
        lit: crowns.map((c, i)=>{
            const [cx, cy, a, b] = S.crowns[i];
            return R(c.map(([x, y])=>[
                    sx(cx - a * 0.18) + (x - sx(cx)) * 0.5,
                    sy(cy + b * 0.22) + (y - sy(cy)) * 0.48
                ]));
        })
    };
}
function pip(x, y, poly) {
    let c = false;
    for(let i = 0, j = poly.length - 1; i < poly.length; j = i++){
        const [xi, yi] = poly[i], [xj, yj] = poly[j];
        if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
}
const trunkPath = (g, [a, b, w0, w1])=>{
    fillLimb(g, a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, b[0], b[1], w0, w1);
};
const forkPath = (g, [a, c, b, w0, w1])=>{
    fillLimb(g, a[0], a[1], c[0], c[1], b[0], b[1], w0, w1);
};
function podsPath(g, G, k = 1) {
    G.pods.forEach(([x, y], i)=>{
        const [tx, ty] = G.podTop[i], w = G.W * 0.025;
        fillLimb(g, tx, ty, (tx + x) / 2, (ty + y) / 2, x, y, w, w);
        g.beginPath();
        g.arc(x, y, G.W / 22 * k, 0, Math.PI * 2);
        g.fill();
    });
}
export function treeOutline(G, name) {
    return drawn((g)=>{
        for (const c of G.crowns){
            poly(g, c);
            g.fill();
        }
        for (const t of G.trunks)trunkPath(g, t);
        podsPath(g, G);
        g.beginPath();
        g.ellipse(0, 0, G.trunks[0][2] * 0.75, G.h * 0.012, 0, 0, Math.PI * 2);
        g.fill();
    }, {
        w: G.W * 1.08 + G.h * 0.1,
        h: G.h * 1.08,
        name
    });
}
function leafShape(g, kind, x, y, L, a) {
    g.save();
    g.translate(x, y);
    g.rotate(a - Math.PI / 2);
    if (kind === 'maple') {
        g.fillRect(-L * 0.035, 0, L * 0.07, L * 0.3);
        for (const [t, k] of [
            [
                0,
                1
            ],
            [
                0.85,
                0.82
            ],
            [
                -0.85,
                0.82
            ],
            [
                1.7,
                0.55
            ],
            [
                -1.7,
                0.55
            ]
        ])P2.fillLeaf(g, 0, L * 0.28, L * 0.72 * k, Math.PI / 2 - t, 0.42);
        g.beginPath();
        g.ellipse(0, L * 0.36, L * 0.16, L * 0.14, 0, 0, Math.PI * 2);
        g.fill();
    } else if (kind === 'ginkgo') {
        g.fillRect(-L * 0.03, 0, L * 0.06, L * 0.32);
        const half = 0.8, R = L * 0.8, oy = L * 0.26;
        g.beginPath();
        g.moveTo(0, oy);
        for(let i = 0; i <= 10; i++){
            const t = Math.PI / 2 + half - 2 * half * i / 10, n = i === 5 ? 0.88 : 1 - 0.04 * Math.abs(Math.sin(i * 1.3));
            g.lineTo(Math.cos(t) * R * n, oy + Math.sin(t) * R * n);
        }
        g.closePath();
        g.fill();
    } else if (kind === 'frond') {
        g.rotate(Math.PI / 2 - a);
        g.translate(0, L * 0.35);
        g.rotate(Math.PI + Math.max(-0.95, Math.min(0.95, x / L * 0.55)));
        g.fillRect(-L * 0.022, 0, L * 0.044, L * 0.95);
        for(let k = 0; k < 6; k++)for (const d of [
            -1,
            1
        ])P2.fillLeaf(g, 0, L * (0.08 + k * 0.14), L * (0.36 - k * 0.03), Math.PI / 2 - d * 0.95, 0.24);
    } else P2.fillLeaf(g, 0, 0, L, Math.PI / 2, 0.44);
    g.restore();
}
export function treeColours(PAL, sp, v = 0) {
    const C = {
        maple: [
            [
                '#c4482c',
                '#661a10',
                '#e0b030',
                '#f08a3c'
            ],
            [
                '#cf5a2e',
                '#701e12',
                '#e8b838',
                '#f4963e'
            ],
            [
                '#b8402a',
                '#5e160c',
                '#dca82c',
                '#ec8238'
            ],
            [
                '#c8502e',
                '#6a1c10',
                '#ecc040',
                '#f29040'
            ]
        ][v % 4],
        ginkgo: [
            [
                '#e6b830',
                '#cc9a24',
                '#f6d860',
                '#a4a83e'
            ],
            [
                '#eabe36',
                '#d0a028',
                '#f8de6c',
                '#9aa23a'
            ],
            [
                '#e0b02c',
                '#c89422',
                '#f2d256',
                '#a8ac44'
            ],
            [
                '#ecc23c',
                '#d2a42c',
                '#fae276',
                '#9ea63c'
            ]
        ][v % 4],
        camphor: [
            [
                PAL.evergreen,
                shade(PAL.evergreen, -0.22),
                shade(PAL.evergreen, 0.26),
                '#a8604a'
            ],
            [
                shade(PAL.evergreen, 0.08),
                shade(PAL.evergreen, -0.18),
                shade(PAL.moss, 0.15),
                '#ac6448'
            ],
            [
                shade(PAL.evergreen, -0.05),
                shade(PAL.evergreen, -0.28),
                shade(PAL.evergreen, 0.2),
                '#a05a44'
            ],
            [
                mix(PAL.evergreen, PAL.moss, 0.3),
                shade(PAL.evergreen, -0.2),
                shade(PAL.moss, 0.22),
                '#a8604a'
            ]
        ][v % 4],
        plane: [
            [
                '#a87a44',
                '#5e3c20',
                '#c89a5e',
                '#e3b84a'
            ],
            [
                '#9e7040',
                '#56381e',
                '#c0925a',
                '#e8d6aa'
            ],
            [
                '#b08248',
                '#623e22',
                '#d0a464',
                '#e3b84a'
            ],
            [
                '#a47444',
                '#5a3a20',
                '#c49660',
                '#ead8ae'
            ]
        ][v % 4],
        osmanthus: [
            [
                '#4e7046',
                '#36522f',
                '#7ca05e',
                '#e8a038'
            ],
            [
                '#547648',
                '#3a5632',
                '#84a864',
                '#eda83c'
            ],
            [
                '#4a6a42',
                '#33502e',
                '#78985a',
                '#e39834'
            ],
            [
                '#52744a',
                '#385531',
                '#80a460',
                '#f0b040'
            ]
        ][v % 4]
    }[sp] || (()=>{
        const d = [
            0,
            0.05,
            -0.05,
            0.025
        ][v % 4];
        return [
            shade(PAL[sp + 'Base'], d),
            shade(PAL[sp + 'Dark'], d),
            shade(PAL[sp + 'Light'], d),
            PAL[sp + 'Accent']
        ];
    })();
    return {
        base: C[0],
        dark: C[1],
        light: C[2],
        accent: C[3],
        bark: sp === 'plane' ? '#8a8068' : sp === 'maple' ? '#5a3424' : shade(PAL.ochre, -0.42)
    };
}
export function paintTree(PAL, G, v = 0) {
    const K = treeColours(PAL, G.sp, v), { sp, L, h } = G;
    return (P)=>{
        P.fill(K.base);
        P.felt(0.2);
        P.layer((g)=>{
            for (const t of G.trunks)trunkPath(g, t);
            for (const f of G.forks)forkPath(g, f);
        }, K.bark, {
            lip: 0.6,
            shadow: 0.5
        });
        if (SPECIES[sp].layered) [
            ...G.crowns
        ].reverse().forEach((c, i)=>P.layer((g)=>{
                poly(g, c);
                g.fill();
            }, shade(K.base, G.crowns.length > 3 ? [
                -0.12,
                0.04
            ][i % 2] : [
                -0.1,
                0,
                0.08
            ][i] ?? 0), {
                lip: 0.8,
                shadow: 0.8
            }));
        if (G.fronds) {
            const N = G.crowns.length;
            G.crowns.forEach((c, i)=>{
                const t = N > 1 ? i / (N - 1) : 0;
                if (i) P.draw((g)=>{
                    g.fillStyle = rgba(shade(K.dark, -0.45), 0.5);
                    for (const o of [
                        0.008,
                        0.016
                    ]){
                        poly(g, c.map(([x, y])=>[
                                x + o * 0.3 * G.h,
                                y - o * G.h
                            ]));
                        g.fill();
                    }
                });
                P.layer((g)=>{
                    poly(g, c);
                    g.fill();
                }, mix(shade(K.base, -0.16), shade(K.light, -0.04), 0.15 + 0.5 * t + i % 2 * 0.12), {
                    lip: 0.9,
                    shadow: 1.1,
                    depth: 1
                });
                for (const q of [
                    0,
                    1
                ])P.layer((g)=>G.fronds[i].forEach(([x0, y0, x1, y1], k)=>{
                        if ((k + i) % 2 !== q) return;
                        const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
                        fillLimb(g, x0, y0, (x0 + x1) / 2, (y0 + y1) / 2 + l * 0.08, x1, y1, l * 0.07, l * 0.03);
                        for(let m = 1; m <= 4; m++)for (const d of [
                            -1,
                            1
                        ])P2.fillLeaf(g, x0 + dx * m / 5, y0 + dy * m / 5 + l * 0.06 * Math.sin(Math.PI * m / 5), l * (0.3 - m * 0.03), a + d * 0.7, 0.3);
                    }), q ? mix(K.dark, K.base, 0.3) : i % 3 === 1 ? mix(K.accent, K.light, 0.45) : shade(K.light, 0.1), {
                    lip: 0.5,
                    shadow: 0.45,
                    depth: 0.7
                });
            });
            P.innerShade(shade(K.base, -0.6), {
                alpha: 0.2,
                blurPx: 9
            });
            return;
        }
        P.layer((g)=>{
            for (const c of G.inner){
                poly(g, c);
                g.fill();
            }
        }, shade(K.base, -0.12), {
            lip: 0.5,
            shadow: 0.6
        });
        P.layer((g)=>{
            for (const c of G.lit){
                poly(g, c);
                g.fill();
            }
        }, shade(K.base, 0.1), {
            lip: 0.4,
            shadow: 0.3
        });
        if (G.limbs.length) P.layer((g)=>{
            for (const f of G.limbs)forkPath(g, f);
        }, mix(K.bark, K.dark, 0.25), {
            lip: 0.4,
            shadow: 0.4
        });
        if (sp === 'plane') {
            const [[x0, y0], [x1, y1], w0] = G.trunks[0], rr = P2.rng(17);
            [
                [
                    '#f2ead6',
                    9
                ],
                [
                    '#a8b090',
                    5
                ],
                [
                    '#c08c52',
                    4
                ]
            ].forEach(([col, n])=>P.layer((g)=>{
                    for(let i = 0; i < n; i++){
                        const t = 0.06 + rr() * 0.86, x = x0 + (x1 - x0) * t + (rr() - 0.5) * w0 * 0.4, y = y0 + (y1 - y0) * t;
                        g.beginPath();
                        g.ellipse(x, y, w0 * (0.3 + rr() * 0.12), h * (0.045 + rr() * 0.03), (rr() - 0.5) * 0.6, 0, Math.PI * 2);
                        g.fill();
                    }
                }, col, {
                    lip: 0.3,
                    shadow: 0.3
                }));
        }
        const leafKind = SPECIES[sp].leaf, leafA = (t)=>[
                K.dark,
                K.base === K.light ? K.dark : shade(K.base, -0.05),
                K.light
            ][t];
        const accentIdx = new Set(sp === 'camphor' ? [
            2,
            9,
            15
        ] : sp === 'osmanthus' || sp === 'maple' || sp === 'furong' ? [] : G.leaves.map((_, i)=>i).filter((i)=>i % 4 === 1));
        if (leafKind === 'ginkgo') P.layer((g)=>G.leaves.forEach(([x, y, , j])=>leafShape(g, leafKind, x, y - L * 0.35 - L * 0.04, L * 1.12, Math.PI / 2 + j * 0.8)), '#9a6a26', {
            lip: 0.3,
            shadow: 0.5
        });
        for (const tone of [
            0,
            1,
            2
        ])P.layer((g)=>G.leaves.forEach(([x, y, t, j], i)=>{
                if (t !== tone || accentIdx.has(i)) return;
                leafShape(g, leafKind, x, y - L * 0.35, L, Math.PI / 2 + j * (leafKind === 'almond' ? 1.4 : 0.8));
            }), [
            K.dark,
            sp === 'maple' ? K.accent : shade(K.base, 0.04),
            K.light
        ][tone], {
            lip: 0.6,
            shadow: 0.5,
            depth: 0.8
        });
        if (accentIdx.size) P.layer((g)=>G.leaves.forEach(([x, y, , j], i)=>{
                if (accentIdx.has(i)) leafShape(g, leafKind, x, y - L * 0.35, L * (sp === 'camphor' ? 0.75 : 1), Math.PI / 2 + j * 0.8);
            }), K.accent, {
            lip: 0.6,
            shadow: 0.5
        });
        if (leafKind !== 'ginkgo' && leafKind !== 'frond') P.draw((g)=>{
            g.strokeStyle = rgba(shade(K.dark, -0.4), 0.55);
            g.lineWidth = L * 0.045;
            g.lineCap = 'round';
            G.leaves.forEach(([x, y, , j])=>{
                const a = Math.PI / 2 + j * (leafKind === 'almond' ? 1.4 : 0.8);
                g.beginPath();
                g.moveTo(x, y - L * 0.35);
                g.lineTo(x + Math.cos(a) * L * 0.7, y - L * 0.35 + Math.sin(a) * L * 0.7);
                g.stroke();
            });
        });
        if (sp === 'osmanthus') {
            const rr = P2.rng(23), d = G.W / 42;
            P.layer((g)=>G.leaves.slice(0, 11).forEach(([x, y])=>{
                    const n = 3 + Math.floor(rr() * 3), cx = x + L * 0.25, cy = y - L * 0.1;
                    for(let k = 0; k < n; k++){
                        const a = k * 2.4 + rr(), q = d * 1.3 * Math.sqrt(k / n);
                        g.beginPath();
                        g.arc(cx + Math.cos(a) * q * 1.6, cy + Math.sin(a) * q * 1.6, d, 0, Math.PI * 2);
                        g.fill();
                    }
                }), K.accent, {
                lip: 0.7,
                shadow: 0.5
            });
        }
        if (sp === 'furong') {
            const fl = G.leaves.filter((_, i)=>i % 2 === 0).slice(0, 6), R = L * 0.3;
            P.layer((g)=>fl.forEach(([x, y], n)=>{
                    for(let k = 0; k < 5; k++){
                        const a = k * Math.PI * 0.4 + n;
                        g.beginPath();
                        g.ellipse(x + Math.cos(a) * R * 0.62, y + Math.sin(a) * R * 0.62, R * 0.62, R * 0.5, a, 0, Math.PI * 2);
                        g.fill();
                    }
                }), K.accent, {
                lip: 0.8,
                shadow: 0.6,
                depth: 0.8
            });
            P.layer((g)=>fl.forEach(([x, y])=>{
                    g.beginPath();
                    g.arc(x, y, R * 0.3, 0, Math.PI * 2);
                    g.fill();
                }), shade(K.accent, -0.35), {
                lip: 0.3,
                shadow: 0.2
            });
        }
        if (sp === 'plane') {
            P.layer((g)=>podsPath(g, G, 0.94), '#5e4428', {
                lip: 0.9,
                shadow: 0.6
            });
            P.layer((g)=>G.pods.forEach(([x, y])=>{
                    g.beginPath();
                    g.arc(x - G.W / 70, y + G.W / 70, G.W / 80, 0, Math.PI * 2);
                    g.fill();
                }), '#c8a070', {
                lip: 0,
                shadow: 0
            });
        }
        P.innerShade(shade(K.base, -0.6), {
            alpha: 0.2,
            blurPx: 9
        });
    };
}
export const WILLOW = {
    gold: [
        0.14,
        0.36,
        0.14,
        0.32
    ],
    wk: [
        1.05,
        1.5,
        0.62,
        1.0
    ],
    hk: [
        1,
        0.87,
        1.18,
        1.02
    ],
    form: [
        {},
        {
            ends: -0.06,
            short: 0.45,
            top: 0.6
        },
        {
            ends: 0.16,
            short: 0.7,
            top: 1.3
        },
        {
            wind: 4,
            skew: 0.22
        }
    ],
    minEnd: 0.04,
    w: [
        0.6,
        0.05
    ],
    lean: [
        0.045,
        0.04
    ],
    top: 0.4,
    lump: 0.02,
    arches: 3,
    narrow: 0.74,
    wider: 1.12,
    wind: 0.04,
    four: 0.5,
    per: {
        2: [
            5
        ],
        3: [
            5
        ],
        4: [
            4
        ]
    },
    fill: 0.74,
    gather: 0.5,
    root: [
        0.8,
        0.25
    ],
    bwf: 0.032,
    bwv: 0.25,
    edge: 0.025,
    ends: [
        0.11,
        0.06,
        0.07
    ],
    vary: [
        0,
        0.3,
        0.1,
        0.42,
        0.2,
        0.36
    ],
    short: 0.62,
    taper: 0.68,
    tip: 0.8,
    drop: [
        0.15,
        0.12
    ],
    bulge: 0.07,
    cap: [
        0.06,
        0.15
    ],
    fork: 0.36,
    trunk: [
        0.085,
        0.05,
        1.6
    ],
    bough: [
        0.044,
        0.02
    ],
    boughs: [
        -0.6,
        0.05,
        0.65
    ],
    bundle: {
        apex: 0.3,
        arc: 0.11,
        out: 1.5,
        stagger: 0.06,
        span: [
            0.6,
            0.95
        ],
        thick: 0.13,
        open: [
            0.2,
            1.8
        ],
        uneven: 0.09,
        maxEnd: 0.5,
        link: 0.04,
        back: [
            3,
            0.34,
            0.2,
            0.5
        ]
    },
    leaf: [
        0.1,
        0.42,
        0.27,
        3,
        0.55,
        0.4,
        0.052,
        0.45
    ],
    second: [
        0.84,
        1,
        0.04,
        -0.24,
        0.24,
        0.1,
        0.058,
        0.38
    ],
    cross: {
        turn: 6,
        angle: 56
    }
};
const bz = ([a, b, c, d], s)=>{
    const m = 1 - s, k0 = m * m * m, k1 = 3 * m * m * s, k2 = 3 * m * s * s, k3 = s * s * s, d0 = 3 * m * m, d1 = 6 * m * s, d2 = 3 * s * s;
    return [
        a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3,
        a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3,
        (b[0] - a[0]) * d0 + (c[0] - b[0]) * d1 + (d[0] - c[0]) * d2,
        (b[1] - a[1]) * d0 + (c[1] - b[1]) * d1 + (d[1] - c[1]) * d2
    ];
};
export function willowGeomT(r, h = 8.6, { second = false, of = null, wk = 1, form = null } = {}) {
    const Wp = WILLOW, S2 = Wp.second, fm = (of ? of.form : form) || {}, side = of ? of.side : r() < 0.5 ? -1 : 1, nb = of ? of.nb - S2[1] : r() < Wp.four ? 4 : 3, per = Wp.per[nb], m0 = per[Math.floor(r() * per.length)];
    const cw = of ? of.cw * S2[0] : h * (Wp.w[0] + r() * Wp.w[1]) * wk, half = cw / 2, cx = second ? 0 : h * (Wp.lean[0] + r() * Wp.lean[1]) * side;
    const wind = side * h * Wp.wind * (fm.wind ?? 1) * (0.6 + r() * 0.6), bwBase = cw * (second ? S2[6] : Wp.bwf), ph = Math.floor(r() * 3);
    const xw = (u)=>u * half * (u * side > 0 && !second ? Wp.wider : 1);
    const strands = [], oc = Math.floor(r() * nb), xb = Math.floor(r() * nb);
    let gi = 0;
    const B = Wp.bundle, hs = 1 / nb, WR = P2.rng(8800 + Math.round(cw * 137) + ph * 7 + oc * 3 + nb * 11 + (second ? 5 : 0));
    const dome = (u)=>h * (1 - Wp.top * (fm.top ?? 1) * (1 - Math.sqrt(Math.max(0, 1 - u * u))));
    const bd = Array.from({
        length: nb
    }, (_, b)=>{
        const uc = (b + 0.5) / nb * 2 - 1, o = Math.abs(uc) < 0.05 ? 0 : Math.sign(uc);
        return {
            uc,
            o,
            ta: -B.apex * o,
            dy: 0,
            len: 0
        };
    });
    {
        const top = bd.reduce((a, q)=>Math.abs(q.uc - 0.1 * side) < Math.abs(a.uc - 0.1 * side) ? q : a), long = bd[side > 0 ? nb - 1 : 0];
        for (const q of bd){
            q.dy = q === top ? 0 : -h * B.stagger * (0.3 + 0.7 * WR());
            q.len = q === long ? 0 : B.uneven * (0.35 + 0.65 * WR());
            q.ya = dome(q.uc + q.ta * hs) + q.dy;
        }
    }
    const bOf = (u)=>bd[Math.max(0, Math.min(nb - 1, Math.floor((u + 1) / 2 * nb)))];
    const yIn = (q, t)=>{
        const d = t - q.ta;
        return q.ya - h * B.arc * (q.o ? d * q.o > 0 ? B.out : 1 : (1 + B.out) / 2) * d * d;
    };
    const yTop = (u)=>{
        const q = bOf(u);
        return yIn(q, (u - q.uc) / hs);
    };
    for(let b = 0; b < nb; b++){
        const uc = (b + 0.5) / nb * 2 - 1, m = m0, jmax = Math.min(m - 1, Math.floor(r() * m)), base = Math.max(Wp.minEnd, Math.min(B.maxEnd, Wp.ends[0] + Wp.ends[1] * r() + (second ? Wp.ends[2] * Math.max(0, 1 - Math.abs(uc) * 3) : B.open[0] * Math.max(0, 1 - Math.abs(uc - cx / half * 0.7) * B.open[1])) + bd[b].len + (fm.ends ?? 0) + (fm.skew ?? 0) * uc * side)), rot = Math.floor(r() * Wp.vary.length), flip = r() < 0.5;
        const gj = Math.floor(r() * (m - 2)), gs = 0.3 + r() * 0.4, gj2 = b === xb ? gj : -9, gs2 = gs > 0.5 ? 0.22 : 0.78;
        for(let j = 0; j < m; j++, gi++){
            const u = uc + ((j + 0.5) / m * 2 - 1) * (Wp.fill / nb), cls = (j + b + ph) % 3;
            const vi = Wp.vary[((flip ? m - 1 - j : j) + rot) % Wp.vary.length];
            let yEnd = h * (base + (j === jmax ? 0 : Math.max(vi, 0.08)) * Wp.short * (fm.short ?? 1) * (0.9 + 0.2 * r()));
            if (second) yEnd = Math.max(yEnd + S2[2] * h, h * (S2[4] + S2[5] * Math.abs(u)));
            const ur = uc + (u - uc) * (1 - Wp.gather), x0 = cx + xw(ur) * Wp.narrow, y0 = yTop(ur) - h * 0.03, x3 = cx + xw(u) + wind * (1 - yEnd / h), w = bwBase * (1 + Wp.bwv * (r() * 2 - 1));
            if (second && Math.min(Math.abs(x0), Math.abs(x3)) < bwBase * 0.75) continue;
            const p = [
                [
                    x0,
                    y0
                ],
                [
                    x0 + (x3 - x0) * 0.85,
                    y0 - h * 0.01
                ],
                [
                    x3 + u * half * Wp.bulge,
                    yEnd + (y0 - yEnd) * 0.5
                ],
                [
                    x3,
                    yEnd
                ]
            ], len = Math.hypot(p[3][0] - p[0][0], p[3][1] - p[0][1]), leaves = [];
            let sd0 = 0;
            for(let k = 0, n0 = 2 * (Wp.leaf[3] + (len > h * Wp.leaf[4] ? 1 : 0)); k < n0; k++)sd0 += r() * (k + 1);
            const lr = P2.rng(1 + Math.floor(sd0 * 1e5));
            for(let k = 0, nl = Math.max(Wp.leaf[3], Math.round(len / (h * Wp.leaf[6]))); k < nl; k++){
                const s = 0.1 + 0.86 * (k + j % 2 * 0.5 + lr() * 0.2) / (nl + 0.5), near = (q, q0)=>Math.abs(q - q0) < 0.1;
                const gold = j >= gj && j <= gj + 2 && near(s, gs) || j >= gj2 && j <= gj2 + 2 && near(s, gs2);
                leaves.push([
                    s,
                    (k + j) % 2 ? 1 : -1,
                    0.9 + lr() * 0.2,
                    gold ? 2 : b === oc && j === jmax && s > 0.55 ? 3 : [
                        0,
                        4,
                        1,
                        4
                    ][(k + j + b) % 4]
                ]);
            }
            strands.push({
                u,
                g: gi,
                b,
                cls,
                back: cls === 1,
                p,
                w,
                leaves,
                len
            });
        }
    }
    if (!second) for (const q of bd)for (const o of q.o ? [
        q.o
    ] : [
        -1,
        1
    ])for(let j = 0; j < B.back[0]; j++, gi++){
        const t = o * (0.5 + 0.2 * j + 0.06 * WR()), u = q.uc + t * hs, x0 = cx + xw(u) * Wp.narrow, y0 = yIn(q, t) - h * 0.02, yEnd = Math.max(h * (B.back[1] + B.back[2] * WR() + q.len), y0 - h * B.back[3]), x3 = cx + xw(u + o * hs * 0.12) + wind * (1 - yEnd / h), w = bwBase * (0.85 + 0.3 * WR());
        const p = [
            [
                x0,
                y0
            ],
            [
                x0 + (x3 - x0) * 0.85,
                y0 - h * 0.01
            ],
            [
                x3 + u * half * Wp.bulge,
                yEnd + (y0 - yEnd) * 0.5
            ],
            [
                x3,
                yEnd
            ]
        ], len = Math.hypot(p[3][0] - p[0][0], p[3][1] - p[0][1]), leaves = [];
        for(let k = 0, nl = Math.max(2, Math.round(len / (h * Wp.leaf[6]))); k < nl; k++)leaves.push([
            0.12 + 0.84 * (k + j % 2 * 0.5) / (nl + 0.5),
            (k + j) % 2 ? 1 : -1,
            0.85 + WR() * 0.2,
            [
                0,
                4,
                0,
                1
            ][(k + j) % 4]
        ]);
        strands.push({
            u,
            g: gi,
            b: -1,
            cls: 1,
            back: true,
            p,
            w,
            leaves,
            len
        });
    }
    const T = Wp.trunk, F = [
        cx * 0.7,
        h * Wp.fork
    ], w0 = Math.max(h * T[0], 0.5);
    const trunk = [
        [
            0,
            0
        ],
        [
            -side * h * 0.07,
            h * Wp.fork * 0.5
        ],
        F,
        w0,
        h * T[1]
    ];
    const branches = bd.map((q)=>{
        const u = q.uc + q.ta * hs, b = [
            cx + xw(u) * Wp.narrow,
            q.ya - h * 0.045
        ], k = 1 - 0.3 * Math.abs(u);
        return [
            [
                F[0],
                F[1] - h * 0.02
            ],
            [
                F[0] + (b[0] - F[0]) * 0.35,
                F[1] + (b[1] - F[1]) * 0.8
            ],
            b,
            h * Wp.bough[0] * k,
            h * Wp.bough[1] * k
        ];
    });
    return {
        h,
        cw,
        half,
        cx,
        wind,
        side,
        nb,
        xw,
        yTop,
        yIn,
        bd,
        hs,
        form: fm,
        strands,
        trunk,
        branches,
        W: cw * 1.3 + Math.abs(wind) * 2 + Math.abs(cx) * 2,
        second,
        L: cw * Wp.leaf[0],
        bw: bwBase
    };
}
const WILLOW_V6 = {
    ...WILLOW,
    fill: 0.74,
    gather: 0.4
};
export const WILLOW_V6_FORM = [
    {},
    {
        ends: -0.06,
        short: 0.45,
        top: 0.6
    },
    {
        ends: 0.28,
        short: 0.7,
        top: 1.3
    },
    {
        wind: 4,
        skew: 0.22
    }
];
export function willowGeomLegacy(r, h = 8.6, { second = false, of = null, wk = 1, form = null } = {}) {
    const Wp = WILLOW_V6, S2 = Wp.second, fm = (of ? of.form : form) || {}, side = of ? of.side : r() < 0.5 ? -1 : 1, nb = of ? of.nb - S2[1] : r() < Wp.four ? 4 : 3, per = Wp.per[nb], m0 = per[Math.floor(r() * per.length)];
    const cw = of ? of.cw * S2[0] : h * (Wp.w[0] + r() * Wp.w[1]) * wk, half = cw / 2, cx = second ? 0 : h * (Wp.lean[0] + r() * Wp.lean[1]) * side;
    const wind = side * h * Wp.wind * (fm.wind ?? 1) * (0.6 + r() * 0.6), bwBase = cw * (second ? S2[6] : Wp.bwf), ph = Math.floor(r() * 3);
    const xw = (u)=>u * half * (u * side > 0 && !second ? Wp.wider : 1);
    const yTop = (u)=>h * (1 - Wp.top * (fm.top ?? 1) * (1 - Math.sqrt(Math.max(0, 1 - u * u))) - Wp.lump * (1 - Math.abs(Math.sin(Math.PI * ((u + 1) / 2) * Wp.arches))));
    const strands = [], oc = Math.floor(r() * nb), xb = Math.floor(r() * nb);
    let gi = 0;
    for(let b = 0; b < nb; b++){
        const uc = (b + 0.5) / nb * 2 - 1, m = m0, jmax = Math.min(m - 1, Math.floor(r() * m)), base = Math.max(Wp.minEnd, Wp.ends[0] + Wp.ends[1] * r() + Wp.ends[2] * Math.max(0, 1 - Math.abs(uc) * 3) + (fm.ends ?? 0) + (fm.skew ?? 0) * uc * side), rot = Math.floor(r() * Wp.vary.length), flip = r() < 0.5;
        const gj = Math.floor(r() * (m - 2)), gs = 0.3 + r() * 0.4, gj2 = b === xb ? gj : -9, gs2 = gs > 0.5 ? 0.22 : 0.78;
        for(let j = 0; j < m; j++, gi++){
            const u = uc + ((j + 0.5) / m * 2 - 1) * (Wp.fill / nb), cls = (j + b + ph) % 3;
            const vi = Wp.vary[((flip ? m - 1 - j : j) + rot) % Wp.vary.length];
            let yEnd = h * (base + (j === jmax ? 0 : Math.max(vi, 0.08)) * Wp.short * (fm.short ?? 1) * (0.9 + 0.2 * r()));
            if (second) yEnd = Math.max(yEnd + S2[2] * h, h * (S2[4] + S2[5] * Math.abs(u)));
            const ur = uc + (u - uc) * (1 - Wp.gather), x0 = cx + xw(ur) * Wp.narrow, y0 = yTop(ur) - h * 0.03, x3 = cx + xw(u) + wind * (1 - yEnd / h), w = bwBase * (1 + Wp.bwv * (r() * 2 - 1));
            if (second && Math.min(Math.abs(x0), Math.abs(x3)) < bwBase * 0.75) continue;
            const p = [
                [
                    x0,
                    y0
                ],
                [
                    x0 + (x3 - x0) * 0.85,
                    y0 - h * 0.01
                ],
                [
                    x3 + u * half * Wp.bulge,
                    yEnd + (y0 - yEnd) * 0.5
                ],
                [
                    x3,
                    yEnd
                ]
            ], len = Math.hypot(p[3][0] - p[0][0], p[3][1] - p[0][1]), leaves = [];
            let sd0 = 0;
            for(let k = 0, n0 = 2 * (Wp.leaf[3] + (len > h * Wp.leaf[4] ? 1 : 0)); k < n0; k++)sd0 += r() * (k + 1);
            const lr = P2.rng(1 + Math.floor(sd0 * 1e5));
            for(let k = 0, nl = Math.max(Wp.leaf[3], Math.round(len / (h * Wp.leaf[6]))); k < nl; k++){
                const s = 0.1 + 0.86 * (k + j % 2 * 0.5 + lr() * 0.2) / (nl + 0.5), near = (q, q0)=>Math.abs(q - q0) < 0.1;
                const gold = j >= gj && j <= gj + 2 && near(s, gs) || j >= gj2 && j <= gj2 + 2 && near(s, gs2);
                leaves.push([
                    s,
                    (k + j) % 2 ? 1 : -1,
                    0.9 + lr() * 0.2,
                    gold ? 2 : b === oc && j === jmax && s > 0.55 ? 3 : [
                        0,
                        4,
                        1,
                        4
                    ][(k + j + b) % 4]
                ]);
            }
            strands.push({
                u,
                g: gi,
                b,
                cls,
                back: cls === 1,
                p,
                w,
                leaves,
                len
            });
        }
    }
    const T = Wp.trunk, F = [
        cx * 0.7,
        h * Wp.fork
    ], w0 = Math.max(h * T[0], 0.5);
    const trunk = [
        [
            0,
            0
        ],
        [
            -side * h * 0.07,
            h * Wp.fork * 0.5
        ],
        F,
        w0,
        h * T[1]
    ];
    const branches = Wp.boughs.map((u)=>{
        const b = [
            cx + xw(u) * Wp.narrow,
            yTop(u) - h * 0.07
        ], k = 1 - 0.3 * Math.abs(u);
        return [
            [
                F[0],
                F[1] - h * 0.02
            ],
            [
                F[0] + (b[0] - F[0]) * 0.35,
                F[1] + (b[1] - F[1]) * 0.8
            ],
            b,
            h * Wp.bough[0] * k,
            h * Wp.bough[1] * k
        ];
    });
    return {
        h,
        cw,
        half,
        cx,
        wind,
        side,
        nb,
        xw,
        yTop,
        form: fm,
        strands,
        trunk,
        branches,
        W: cw * 1.3 + Math.abs(wind) * 2 + Math.abs(cx) * 2,
        second,
        L: cw * Wp.leaf[0],
        bw: bwBase
    };
}
function willowStrandPath(g, st, G, k = 1) {
    const N = 26, L = [], R = [], Wp = WILLOW, tipS = 1 - Math.min(0.3, st.w * Wp.tip / st.len);
    for(let i = 0; i <= N; i++){
        const s = i < 16 ? i / 16 * 0.8 : 0.8 + (i - 16) / 10 * 0.2, [x, y, tx, ty] = bz(st.p, s), d = Math.hypot(tx, ty) || 1, nx = -ty / d, ny = tx / d;
        const dk = Math.max(0, Math.min(1, (s - (1 - Wp.drop[0])) / Math.max(1e-3, tipS - (1 - Wp.drop[0])))), tp = (1 - (1 - Wp.taper) * Math.min(1, s / tipS)) * (Wp.root[0] + (1 - Wp.root[0]) * Math.min(1, s / Wp.root[1])) * (1 + Wp.drop[1] * dk * dk * (3 - 2 * dk)), prof = s < tipS ? tp : tp * Math.max(0, 1 - (s - tipS) / (1 - tipS)) ** 0.8;
        const w = st.w * k * prof / 2;
        L.push([
            x + nx * w,
            y + ny * w
        ]);
        R.push([
            x - nx * w,
            y - ny * w
        ]);
    }
    g.beginPath();
    L.forEach(([x, y], i)=>i ? g.lineTo(x, y) : g.moveTo(x, y));
    for(let i = N; i >= 0; i--)g.lineTo(R[i][0], R[i][1]);
    g.closePath();
    g.fill();
}
function willowCapPath(g, G, k = 1) {
    const Wp = WILLOW, B = Wp.bundle, N = 18, kx = (Wp.narrow + 0.06) * k, X = (u)=>G.cx + G.xw(u) * kx;
    for (const q of G.bd){
        const top = [], bot = [], a = q.o ? q.o > 0 ? -B.span[0] : -B.span[1] : -(B.span[0] + B.span[1]) / 2, b = q.o ? q.o > 0 ? B.span[1] : B.span[0] : (B.span[0] + B.span[1]) / 2, mid = (a + b) / 2, hw = (b - a) / 2;
        for(let i = 0; i <= N; i++){
            const t = mid + (a - mid + (b - a) * i / N) * Math.min(1, k + 0.01), u = q.uc + t * G.hs, y = G.yIn(q, t), th = G.h * B.thick * Math.sqrt(Math.max(0, 1 - ((t - mid) / hw) ** 2)) * k;
            top.push([
                X(u),
                G.h - (G.h - y) / k
            ]);
            bot.push([
                X(u),
                y - th
            ]);
        }
        g.beginPath();
        top.forEach(([x, y], i)=>i ? g.lineTo(x, y) : g.moveTo(x, y));
        for(let i = N; i >= 0; i--)g.lineTo(bot[i][0], bot[i][1]);
        g.closePath();
        g.fill();
    }
    if (G.second) for(let i = 1; i < G.bd.length; i++){
        const p = G.bd[i - 1], q = G.bd[i], P0 = [
            X(p.uc + p.ta * G.hs),
            p.ya - G.h * 0.05
        ], P1 = [
            X(q.uc + q.ta * G.hs),
            q.ya - G.h * 0.05
        ];
        fillLimb(g, ...P0, (P0[0] + P1[0]) / 2, Math.min(P0[1], P1[1]) - G.h * 0.03, ...P1, G.h * B.link * k, G.h * B.link * k);
    }
}
const willowLeaves = (G)=>{
    const out = [], Lf = WILLOW.leaf;
    for (const st of G.strands)for (const [s, sd, lk, tone] of st.leaves){
        const [x, y, tx, ty] = bz(st.p, s), a = -Math.PI / 2 + Math.max(-Lf[7], Math.min(Lf[7], Math.atan2(ty, tx) + Math.PI / 2)) + sd * Lf[1];
        out.push([
            x + sd * st.w * Lf[5],
            y + G.L * lk * 0.12,
            a,
            lk,
            tone
        ]);
    }
    return out;
};
const willowTrunk = (g, G, k = 1)=>{
    const [a, q, b, w0, w1] = G.trunk, fl = WILLOW.trunk[2];
    fillLimb(g, ...a, ...q, ...b, w0 * k, w1 * k);
    fillLimb(g, a[0], a[1], a[0] + (q[0] - a[0]) * 0.2, G.h * 0.05, a[0] + (q[0] - a[0]) * 0.45, G.h * 0.11, w0 * fl * k, w0 * 0.9 * k);
};
const willowBoughs = (g, G, k = 1)=>{
    for (const b of G.branches)fillLimb(g, ...b[0], ...b[1], ...b[2], b[3] * k, b[4] * k);
};
export function willowOutlineT(G, name) {
    return drawn((g)=>{
        if (!G.second) {
            willowTrunk(g, G);
            for (const b of G.branches)fillLimb(g, ...b[0], ...b[1], ...b[2], b[3] * 1.15, b[4] * 1.15);
        }
        for (const st of G.strands)willowStrandPath(g, st, G);
        willowCapPath(g, G);
        for (const [x, y, a, lk] of willowLeaves(G))P2.fillLeaf(g, x, y, G.L * lk, a, WILLOW.leaf[2]);
    }, {
        w: G.W * 1.25,
        h: G.h * 1.05,
        name
    });
}
export function paintWillowT(PAL, G, v = 0) {
    const BASE = shade(mix(mix(mix(PAL.willow, PAL.moss, [
        0.45,
        0.6,
        0.35,
        0.52
    ][v % 4]), PAL.gamboge, WILLOW.gold[v % 4]), PAL.moss, G.second ? WILLOW.second[7] : 0), 0.2 + (G.second ? WILLOW.second[3] : 0)), MID = BASE, BACK = shade(mix(BASE, PAL.moss, 0.5), -0.2), FRONT = shade(BASE, 0.16);
    const bark = mix(mix(PAL.pillar, PAL.ochre, 0.5), PAL.ink, 0.5), bough = mix(mix(PAL.pillar, PAL.ochre, 0.6), PAL.ink, 0.35), FLAT = {
        depth: 0,
        shade: 0
    };
    const DARK = shade(mix(PAL.moss, PAL.evergreen, 0.6), -0.25), PALE = shade(mix(BASE, PAL.gamboge, 0.25), 0.3), GOLD = PAL.gamboge, OCHRE = mix(PAL.ochre, PAL.persimmon, 0.35), LEAF = shade(BASE, 0.06);
    return (P)=>{
        const { strands, h } = G, by = (c)=>strands.filter((st)=>st.cls === c);
        P.fill(MID);
        P.layer((g)=>willowCapPath(g, G, 0.985), shade(MID, -0.05), {
            ...FLAT,
            lip: 0.3,
            shadow: 0
        });
        P.layer((g)=>{
            for (const st of by(1))willowStrandPath(g, st, G, 0.96);
        }, BACK, {
            ...FLAT,
            lip: 0,
            shadow: 0.3
        });
        P.layer((g)=>{
            for (const st of by(2))willowStrandPath(g, st, G, 0.96);
        }, MID, {
            ...FLAT,
            lip: 0,
            shadow: 0.5
        });
        P.layer((g)=>{
            for (const st of by(0))willowStrandPath(g, st, G, 0.96);
        }, FRONT, {
            ...FLAT,
            lip: 0,
            shadow: 0.45
        });
        if (!G.second) P.layer((g)=>willowBoughs(g, G), bough, {
            ...FLAT,
            lip: 0,
            shadow: 0.4
        });
        if (!G.second) P.layer((g)=>willowTrunk(g, G, 0.94), bark, {
            ...FLAT,
            lip: 0,
            shadow: 0.55
        });
        if (!G.second) P.draw((g)=>{
            const [[x0, y0], [qx, qy], [x1, y1], w0] = G.trunk;
            g.lineCap = 'round';
            g.strokeStyle = rgba(PAL.ink, 0.5);
            g.lineWidth = w0 * 0.15;
            for (const [o, a, b] of [
                [
                    -0.05,
                    0.05,
                    0.5
                ],
                [
                    0.24,
                    0.2,
                    0.8
                ],
                [
                    0.05,
                    0.6,
                    0.95
                ]
            ]){
                g.beginPath();
                for(let i = 0; i <= 6; i++){
                    const s = a + (b - a) * i / 6, m = 1 - s, x = m * m * x0 + 2 * m * s * qx + s * s * x1 + o * w0 * (1 - 0.4 * s), y = m * m * y0 + 2 * m * s * qy + s * s * y1;
                    i ? g.lineTo(x, y) : g.moveTo(x, y);
                }
                g.stroke();
            }
        });
        const leaves = willowLeaves(G);
        for (const tone of [
            4,
            0,
            1,
            2,
            3
        ])P.layer((g)=>leaves.forEach(([x, y, a, lk, c])=>{
                if (c === tone) P2.fillLeaf(g, x + Math.cos(a) * G.L * lk * 0.04, y + Math.sin(a) * G.L * lk * 0.04, G.L * lk * 0.92, a, WILLOW.leaf[2] * 0.92);
            }), [
            DARK,
            PALE,
            GOLD,
            OCHRE,
            LEAF
        ][tone], {
            ...FLAT,
            lip: 0.3,
            shadow: tone === 4 ? 0.2 : 0.35
        });
    };
}
export function bambooGeomT(r, h = 11.5, { leaf = 1, more = 1, tiers = 1 } = {}) {
    const n = 4 + (r() < 0.5 ? 1 : 0), culms = [];
    for(let i = 0; i < n; i++){
        const t = (i - (n - 1) / 2) / ((n - 1) / 2), hh = h * (0.86 + r() * 0.14) * (1 - 0.1 * t * t);
        const x0 = t * (0.42 * (n - 1) / 2 + 0.05), lean = t * 0.9 + (r() - 0.5) * 0.12;
        culms.push({
            x0,
            x1: x0 + lean,
            h: hh,
            w: h * (i % 2 ? 0.0095 : 0.0125),
            tone: i % 2,
            nodes: Array.from({
                length: 7
            }, (_, k)=>(k + 1) / 8)
        });
    }
    const at = (c, s)=>[
            c.x0 + (c.x1 - c.x0) * s * s,
            c.h * s
        ], clusters = [], twigs = [];
    culms.forEach((c, ci)=>{
        const outer = Math.abs(c.x1) > 0.6, m0 = Math.round((outer ? 4 + (r() < 0.5 ? 1 : 0) : 3) * tiers);
        for(let k = 0; k < m0; k++){
            const s = 0.56 + 0.36 * (k + r() * 0.4) / m0, [x, y] = at(c, s), side = outer ? (k % 3 === 2 ? -1 : 1) * Math.sign(c.x1) : k % 2 ? 1 : -1;
            const ang = (30 + r() * 15) * Math.PI / 180, len = h * (0.045 + r() * 0.025), tx = x + side * Math.sin(ang) * len, ty = y + Math.cos(ang) * len;
            twigs.push([
                x,
                y,
                tx,
                ty,
                c.w * 0.7
            ]);
            const m = Math.round((5 + Math.floor(r() * 3)) * more);
            clusters.push({
                x: tx,
                y: ty,
                tone: (ci + k) % 2,
                leaves: Array.from({
                    length: m
                }, (_, j)=>[
                        side * (1.1 * j / (m - 1) - 0.35) + (r() - 0.5) * 0.08,
                        h * leaf * (0.1 + r() * 0.03)
                    ])
            });
        }
        const [x, y] = at(c, 1);
        clusters.push({
            x,
            y: y - c.h * 0.012,
            tone: 0,
            tip: true,
            leaves: [
                [
                    -1.25,
                    h * 0.075
                ],
                [
                    1.3,
                    h * 0.075
                ],
                [
                    -0.7,
                    h * 0.08
                ],
                [
                    0.75,
                    h * 0.08
                ]
            ].map(([a, L])=>[
                    a,
                    L * leaf
                ])
        });
    });
    const W = Math.max(...culms.map((c)=>Math.abs(c.x1))) * 2 + h * 0.35;
    return {
        h,
        culms,
        clusters,
        twigs,
        W
    };
}
const culmPath = (g, c, k = 1)=>{
    const w = c.w * k;
    g.beginPath();
    g.moveTo(c.x0 - w, 0);
    g.quadraticCurveTo(c.x0 - w, c.h * 0.5, c.x1 - w * 0.8, c.h);
    g.lineTo(c.x1 + w * 0.8, c.h);
    g.quadraticCurveTo(c.x0 + w, c.h * 0.5, c.x0 + w, 0);
    g.closePath();
    g.fill();
};
const bLeaf = (g, x, y, a, L)=>P2.fillLeaf(g, x, y, L, -Math.PI / 2 + a, 0.17);
export function bambooOutlineT(G, name) {
    return drawn((g)=>{
        for (const c of G.culms)culmPath(g, c);
        for (const [x, y, tx, ty, w] of G.twigs)fillLimb(g, x, y, (x + tx) / 2, (y + ty) / 2, tx, ty, w * 2, w * 1.2);
        for (const cl of G.clusters)for (const [a, L] of cl.leaves)bLeaf(g, cl.x, cl.y, a, L);
    }, {
        w: G.W * 1.3,
        h: G.h * 1.08,
        name
    });
}
export function paintBambooT(PAL, G, v = 0) {
    const C0 = [
        '#7f9a4a',
        '#86a04e',
        '#7a9446',
        '#839c4c'
    ][v % 4], C1 = shade(C0, -0.2), NODE = shade(C0, -0.38), LA = '#5e7c3a', LB = '#8fae58', LY = '#b8ac50';
    return (P)=>{
        P.fill(shade(LA, -0.2));
        P.felt(0.18);
        for (const tone of [
            0,
            1
        ])P.layer((g)=>G.culms.forEach((c)=>{
                if (c.tone === tone) culmPath(g, c, 0.94);
            }), tone ? C0 : C1, {
            lip: 0.6,
            shadow: 0.5
        });
        P.layer((g)=>G.culms.forEach((c)=>c.nodes.forEach((s)=>{
                    if (s * c.h > c.h * 0.97) return;
                    const x = c.x0 + (c.x1 - c.x0) * s * s, w = c.w * 1.15;
                    g.fillRect(x - w, c.h * s - c.h * 0.006, w * 2, c.h * 0.012);
                })), NODE, {
            lip: 0.5,
            shadow: 0.3
        });
        P.layer((g)=>G.culms.forEach((c)=>{
                const w = c.w * 0.3;
                g.beginPath();
                g.moveTo(c.x0 - c.w * 0.55, 0);
                g.quadraticCurveTo(c.x0 - c.w * 0.55, c.h * 0.5, c.x1 - c.w * 0.45, c.h * 0.97);
                g.lineTo(c.x1 - c.w * 0.45 + w, c.h * 0.97);
                g.quadraticCurveTo(c.x0 - c.w * 0.55 + w, c.h * 0.5, c.x0 - c.w * 0.55 + w, 0);
                g.closePath();
                g.fill();
            }), shade(C0, 0.2), {
            lip: 0.2,
            shadow: 0.1
        });
        P.layer((g)=>G.twigs.forEach(([x, y, tx, ty, w])=>fillLimb(g, x, y, (x + tx) / 2, (y + ty) / 2, tx, ty, w * 1.8, w)), C1, {
            lip: 0.3,
            shadow: 0.4
        });
        for (const [i, col] of [
            [
                0,
                shade(LA, -0.12)
            ],
            [
                1,
                LA
            ],
            [
                2,
                LB
            ],
            [
                4,
                LY
            ]
        ])P.layer((g)=>G.clusters.forEach((cl, ci)=>cl.leaves.forEach(([a, L], k)=>{
                    const pick = k === 1 && ci % 3 === 0 && !cl.tip ? 4 : !cl.tone ? 0 : (ci + k) % 3 === 2 ? 2 : 1;
                    if (pick === i) bLeaf(g, cl.x, cl.y, a, L * (pick === 4 ? 0.85 : 0.94));
                })), col, {
            lip: 0.15,
            shadow: 0.5
        });
        P.innerShade(shade(C1, -0.4), {
            alpha: 0.12,
            blurPx: 8
        });
    };
}
