import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { paperTextures, paperMaterial, makeCard, crossCard, WalkField, fitShadow, hinge, paperLights, enableSoftShadows, PaperPost, PAPER_LIGHT, setPrintScale, cardClips } from 'papercraft/lib/paperkit-3d.js';
import { PaperSound, FLAP, hashSeed, renderOffline, encodeWav16 } from 'papercraft/lib/paper-sound.js';
import { windSway } from 'papercraft/lib/paper-motion.js';
export const MOODS = {
    golden: {
        key: '#ffc890',
        ki: 3.4,
        dir: [
            -0.85,
            0.52,
            0.5
        ],
        fill: '#b9bcd8',
        fi: 0.8,
        sky: '#ffe6c8',
        skyG: '#8a7a70',
        si: 0.4,
        leak: '#8f5034',
        post: {
            exposure: 0.86,
            tint: [
                1.02,
                0.99,
                0.98
            ],
            saturation: 1.0,
            haze: '#e6c08a'
        }
    },
    dusk: {
        key: '#ffb38a',
        ki: 3.2,
        dir: [
            -0.866,
            0.45,
            0.5
        ],
        fill: '#6f63a8',
        fi: 1.3,
        sky: '#a898d0',
        skyG: '#5a4a78',
        si: 1.0,
        leak: '#6a4a8a',
        glow: 1.1,
        lamp: 6,
        post: {
            exposure: 1.0,
            tint: [
                1.02,
                0.97,
                1.0
            ],
            saturation: 0.95,
            haze: '#c98fa0',
            hazeStart: 24,
            hazeEnd: 80,
            hazeAmount: 0.4,
            vignette: 0.12,
            vignetteColor: '#1a1430',
            shadowTint: '#1e2050'
        }
    },
    night: {
        key: '#c8d6ff',
        ki: 1.6,
        fill: '#7890d0',
        fi: 0.7,
        sky: '#3a56b0',
        skyG: '#22243a',
        si: 0.85,
        leak: '#26368a',
        wrap: 0.4,
        glow: 1.4,
        lamp: 4.5,
        post: {
            exposure: 0.95,
            tint: [
                0.98,
                0.98,
                1.03
            ],
            saturation: 1.12,
            haze: '#0e1a44',
            hazeStart: 14,
            hazeEnd: 55,
            hazeAmount: 0.9,
            vignette: 0.12,
            vignetteColor: '#0a0c24',
            shadowTint: '#141c48',
            shadowLift: 0.04
        }
    }
};
export function createHarness({ bounds = {
    x0: -64,
    x1: 64,
    z0: -62,
    z1: 38
}, ground = '#d9d2c2', view: view0 = {}, testView = {
    dist: 38,
    target: [
        3,
        1.5,
        -6
    ]
}, heroHeight = 3.6, light = {}, lens = {}, walk: walkOpts = {
    step: 0.75,
    radius: 0.6
}, moods = MOODS, play = false, focus = null, mood = null, stock = '#f7f0e2', walkArea = null, camBox = null, paper: paperOpts = {}, size = null, aspect = null, subject = null, rotate = false, autoOpen = true, flapVoicing = null, roam = false, crossTurn = 24, pixelBudget = 1920 * 1200, print = null } = {}) {
    const T0 = performance.now();
    const printLog = new Map();
    let printN = 0, printMs = 0, printPx = 0;
    const callSite = ()=>{
        const lim = Error.stackTraceLimit;
        Error.stackTraceLimit = 30;
        const st = new Error().stack || '';
        Error.stackTraceLimit = lim;
        const own = [];
        for (const ln of st.split('\n').slice(1)){
            if (/\/lib\/|\/examples\/|harness\.js|<anonymous>/.test(ln)) continue;
            const m = ln.match(/at (?:(.*?) \()?([^()\s]*?):(\d+):\d+\)?\s*$/);
            if (m) own.push({
                fn: m[1] ? m[1].replace(/^Object\./, '') : '',
                at: m[2].split('/').pop().split('?')[0] + ':' + m[3]
            });
            if (own.length === 2) break;
        }
        const f = own.length > 1 && /^(popup|place|put|add)$/.test(own[0].fn) ? own[1] : own[0];
        return f ? (f.fn ? f.fn + ' ' : '') + f.at : 'other';
    };
    P2.onPrint((ms, w, h)=>{
        const k = callSite(), e = printLog.get(k) || {
            at: k,
            prints: 0,
            ms: 0,
            px: 0
        };
        e.prints++;
        e.ms += ms;
        e.px += w * h;
        printLog.set(k, e);
        printN++;
        printMs += ms;
        printPx += w * h;
    });
    const Q = new URLSearchParams(location.search);
    const flags = {
        TEST: Q.has('test'),
        MOOD: Q.get('mood') || mood || 'day',
        WALK: Q.has('walk') || play && !Q.has('still') && !Q.has('test'),
        DIAG: Q.get('diag')
    };
    flags.ROAM = flags.WALK || roam || Q.has('roam');
    if (Q.has('capture')) document.getElementById('hint')?.remove();
    const renderer = new THREE.WebGLRenderer({
        antialias: false,
        powerPreference: 'high-performance'
    });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.BasicShadowMap;
    document.body.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(ground);
    const view = {
        yaw: 0,
        pitch: 47,
        dist: 66,
        fov: 26,
        ...view0
    };
    view.tyaw = view.yaw;
    view.tpitch = view.pitch;
    if (flags.TEST) view.dist = testView.dist;
    if (Q.get('closer')) view.closer = Number(Q.get('closer'));
    const SS = Math.max(1, Number(Q.get('ss')) || 1);
    const pair = (s, re)=>{
        const m = re.exec(String(s ?? ''));
        return m ? [
            Number(m[1]),
            Number(m[2])
        ] : null;
    };
    const SIZE = pair(Q.get('size'), /^(\d+)x(\d+)$/i) || size;
    const ASPECT = (()=>{
        const p = pair(Q.get('aspect') ?? aspect, /^([\d.]+)\s*[:x/]\s*([\d.]+)$/i);
        return p ? p[0] / p[1] : typeof aspect === 'number' ? aspect : null;
    })();
    function frameBox() {
        if (SIZE) {
            const k = Math.min(1, innerWidth / SIZE[0], innerHeight / SIZE[1]);
            return {
                w: SIZE[0],
                h: SIZE[1],
                cw: SIZE[0] * k,
                ch: SIZE[1] * k,
                pr: SS
            };
        }
        let pr = Math.min(3, Math.min(devicePixelRatio, 2) * SS);
        const PB = Q.has('pb') ? Number(Q.get('pb')) : pixelBudget;
        if (PB > 0 && SS === 1) {
            const cw = ASPECT ? Math.min(innerWidth, innerHeight * ASPECT) : innerWidth, ch = ASPECT ? cw / ASPECT : innerHeight;
            pr = Math.min(pr, Math.max(1, Math.sqrt(PB / (cw * ch))));
        }
        if (ASPECT) {
            const cw = Math.min(innerWidth, innerHeight * ASPECT), ch = cw / ASPECT;
            return {
                w: Math.round(cw),
                h: Math.round(ch),
                cw,
                ch,
                pr
            };
        }
        return {
            w: innerWidth,
            h: innerHeight,
            cw: innerWidth,
            ch: innerHeight,
            pr
        };
    }
    const REF = 16 / 9, rad = THREE.MathUtils.degToRad;
    const lensFor = (a, closer = view.closer ?? 1.33)=>{
        const z = a < 1 ? Math.min(1 / a, Math.max(1, closer) ** (Math.log(1 / a) / Math.log(REF))) : 1;
        const ty0 = Math.tan(rad(view.fov / 2)), ty = a >= 1 ? ty0 : ty0 / a / z, wide = ty * a / (ty0 * REF);
        return {
            aspect: a,
            fovY: THREE.MathUtils.radToDeg(2 * Math.atan(ty)),
            wide,
            tall: ty / ty0,
            lat: Math.min(1, a / REF) * Math.min(1, wide),
            mag: z
        };
    };
    const box0 = frameBox();
    let LENS = lensFor(box0.w / box0.h);
    const FOLLOW = view.follow || [
        -9.3,
        -9
    ];
    const placeOn = (cam, t, yawDeg, pitchDeg)=>{
        const yaw = rad(yawDeg), pit = rad(pitchDeg);
        cam.position.set(t.x + Math.sin(yaw) * Math.cos(pit) * view.dist, t.y + Math.sin(pit) * view.dist, t.z + Math.cos(yaw) * Math.cos(pit) * view.dist);
        cam.lookAt(t);
        cam.updateMatrixWorld();
    };
    const subj = subject || (focus ? [
        focus[0],
        focus[2]
    ] : null);
    const yawR = ()=>{
        const yaw = rad(view.yaw);
        return [
            Math.cos(yaw),
            -Math.sin(yaw)
        ];
    };
    const _aim = new THREE.PerspectiveCamera(), _p = new THREE.Vector3();
    function liftFor(L, s, t, y) {
        _aim.fov = L.fovY;
        _aim.aspect = L.aspect;
        _aim.updateProjectionMatrix();
        const yaw = rad(view.yaw), fx = -Math.sin(yaw), fz = -Math.cos(yaw), t2 = new THREE.Vector3();
        const f = (d)=>{
            placeOn(_aim, t2.set(t.x + fx * d, t.y, t.z + fz * d), view.yaw, view.pitch);
            return _p.copy(s).project(_aim).y - y;
        };
        let d0 = 0, d1 = 2, f0 = f(d0), f1 = f(d1);
        for(let i = 0; i < 6 && Math.abs(f1) > 1e-4 && Math.abs(f1 - f0) > 1e-9; i++){
            const d2 = d1 - f1 * (d1 - d0) / (f1 - f0);
            d0 = d1;
            f0 = f1;
            d1 = d2;
            f1 = f(d1);
        }
        return d1;
    }
    const liftY = (L, y0)=>{
        const w = Math.min(1, (1 - L.aspect) / (1 - 9 / 16));
        return view.subjectY ?? y0 + (0.15 - y0) * w;
    };
    const lifted = (L, s, t)=>{
        _aim.fov = L.fovY;
        _aim.aspect = L.aspect;
        _aim.updateProjectionMatrix();
        placeOn(_aim, t, view.yaw, view.pitch);
        const d = liftFor(L, s, t, liftY(L, _p.copy(s).project(_aim).y)), yaw = rad(view.yaw);
        return t.set(t.x - Math.sin(yaw) * d, t.y, t.z - Math.cos(yaw) * d);
    };
    function aimed(L) {
        const t = new THREE.Vector3(...flags.TEST ? testView.target : view0.target || [
            2,
            1.5,
            -6
        ]);
        if (!subj || flags.TEST) return t;
        const [rx, rz] = yawR(), side = (subj[0] - t.x) * rx + (subj[subj.length - 1] - t.z) * rz, k = side * (1 - L.lat);
        t.set(t.x + rx * k, t.y, t.z + rz * k);
        return L.aspect < 1 ? lifted(L, new THREE.Vector3(subj[0], subj.length > 2 ? subj[1] : 1.8, subj[subj.length - 1]), t) : t;
    }
    function followFor(L) {
        const kd = view.dist / 66, fo = [
            FOLLOW[0] * L.lat,
            FOLLOW[1]
        ];
        if (L.aspect >= 1) return fo;
        const t = lifted(L, new THREE.Vector3(0, 1.8, 0), new THREE.Vector3(fo[0] * kd, 1.5, fo[1] * kd));
        return [
            t.x / kd,
            t.z / kd
        ];
    }
    const target = aimed(LENS);
    const camera = new THREE.PerspectiveCamera(LENS.fovY, LENS.aspect, 5, 600);
    const PRINT = Number(Q.get('res')) || print || Math.min(2.5, Math.max(1, (SIZE ? LENS.mag * Math.min(...SIZE) : 1080) / (2 * view.dist * Math.tan(rad(view.fov / 2))) / 35.4));
    setPrintScale(PRINT);
    const frame = {
        w: box0.w,
        h: box0.h,
        aspect: LENS.aspect,
        fovY: LENS.fovY,
        wide: LENS.wide,
        tall: LENS.tall,
        lat: LENS.lat,
        mag: LENS.mag,
        printScale: PRINT,
        size: SIZE
    };
    const paper = paperTextures(renderer, {
        color: stock,
        seed: 4,
        unitsPerTile: 5,
        fibres: 1.5,
        mottle: 0.08,
        normalStrength: 3,
        ...paperOpts
    });
    function placeCamera(yawDeg, pitchDeg) {
        placeOn(camera, target, yawDeg, pitchDeg);
    }
    placeCamera(view.yaw, view.pitch);
    const cam2 = rotate && !SIZE && !ASPECT ? (()=>{
        const L2 = lensFor(1 / LENS.aspect), c = new THREE.PerspectiveCamera(L2.fovY, L2.aspect, 5, 600);
        placeOn(c, aimed(L2), view.yaw, view.pitch);
        return c;
    })() : null;
    const _v = new THREE.Vector3();
    const _ray = new THREE.Raycaster(), _pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hitOn = (cam, sx, sy)=>{
        _ray.setFromCamera({
            x: sx,
            y: sy
        }, cam);
        const p = new THREE.Vector3();
        return _ray.ray.intersectPlane(_pl, p) ? p : null;
    };
    const groundAt = (sx, sy)=>{
        camera.updateMatrixWorld();
        return hitOn(camera, sx, sy);
    };
    const inCam = (cam, x, z, m, y)=>{
        _v.set(x, y, z).project(cam);
        return Math.abs(_v.x) < 1 + 2 * m && _v.y > -1 - m && _v.y < 1 + m;
    };
    const inFrame = (x, z, m = 0.12, y = 1)=>inCam(camera, x, z, m, y) || cam2 !== null && inCam(cam2, x, z, m, y);
    const sharpAt = (x, z, y = 1)=>{
        _v.set(x, y, z).project(camera);
        const s = _v.y * LENS.tall;
        return s > -0.95 && s < 0.7;
    };
    const FO = followFor(LENS);
    const reachFor = (L, t)=>{
        if (!camBox && !walkArea) return null;
        const kd = view.dist / 66, [fx, fz] = followFor(L).map((v)=>v * kd);
        let R = camBox || {
            x0: walkArea.x0 + fx,
            x1: walkArea.x1 + fx,
            z0: walkArea.z0 + fz,
            z1: walkArea.z1 + fz
        };
        if (camBox && L.wide < 1) {
            const lost = view.dist * Math.tan(rad(view.fov / 2)) * REF * (1 - L.wide), [rx, rz] = yawR();
            R = {
                x0: R.x0 - Math.abs(rx) * lost,
                x1: R.x1 + Math.abs(rx) * lost,
                z0: R.z0 - Math.abs(rz) * lost,
                z1: R.z1 + Math.abs(rz) * lost
            };
        }
        return {
            x0: Math.min(R.x0, t.x),
            x1: Math.max(R.x1, t.x),
            z0: Math.min(R.z0, t.z),
            z1: Math.max(R.z1, t.z)
        };
    };
    const reachR = reachFor(LENS, target);
    const inReach = (x, z, m = 0.12, y = 1)=>{
        if (!reachR) return inFrame(x, z, m, y);
        const nx = Math.max(1, Math.ceil((reachR.x1 - reachR.x0) / 6)), nz = Math.max(1, Math.ceil((reachR.z1 - reachR.z0) / 6));
        for(let i = 0; i <= nx; i++)for(let j = 0; j <= nz; j++)if (inFrame(x - (reachR.x0 + (reachR.x1 - reachR.x0) * i / nx - target.x), z - (reachR.z0 + (reachR.z1 - reachR.z0) * j / nz - target.z), m, y)) return true;
        return false;
    };
    const AREA0 = (bounds.x1 - bounds.x0) * (bounds.z1 - bounds.z0);
    for (const a of [
        9 / 16,
        16 / 9,
        2.39
    ]){
        const L = lensFor(a, 1), t = aimed(L), c = new THREE.PerspectiveCamera(L.fovY, a, 5, 600);
        placeOn(c, t, view.yaw, view.pitch);
        const R = reachFor(L, t), offs = R ? [
            [
                R.x0 - t.x,
                R.z0 - t.z
            ],
            [
                R.x1 - t.x,
                R.z1 - t.z
            ]
        ] : [
            [
                0,
                0
            ]
        ];
        for (const [sx, sy] of [
            [
                -1,
                -1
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
                1,
                1
            ],
            [
                0,
                1
            ]
        ]){
            const p = hitOn(c, sx * 1.1, sy * 1.1);
            if (!p || p.distanceTo(c.position) > 400) continue;
            for (const [ox, oz] of offs)bounds = {
                x0: Math.min(bounds.x0, p.x + ox - 6),
                x1: Math.max(bounds.x1, p.x + ox + 6),
                z0: Math.min(bounds.z0, p.z + oz - 6),
                z1: Math.max(bounds.z1, p.z + oz + 6)
            };
        }
    }
    function printGround(draw, { ppu = 22, seed = 20 } = {}) {
        const G = bounds, gw = G.x1 - G.x0, gd = G.z1 - G.z0, W = Math.round(gw * ppu), H = Math.round(gd * ppu), rnd = P2.rng(seed);
        const k = Math.min(PRINT, 16000 / Math.max(W, H), Math.sqrt(1.2e8 / (W * H))), dens = gw * gd / AREA0;
        const c = document.createElement('canvas');
        c.width = Math.round(W * k);
        c.height = Math.round(H * k);
        const g = c.getContext('2d');
        g.setTransform(k, 0, 0, k, 0, 0);
        const X = (x)=>(x - G.x0) * ppu, Z = (z)=>(z - G.z0) * ppu;
        g.fillStyle = ground;
        g.fillRect(0, 0, W, H);
        const washes = (cols, { scales = [
            [
                60,
                180,
                460,
                0.3
            ],
            [
                200,
                50,
                150,
                0.2
            ],
            [
                700,
                10,
                34,
                0.12
            ]
        ] } = {})=>{
            for (const [n0, r0, r1, a] of scales)for(let i = 0, n = Math.round(n0 * dens); i < n; i++){
                const x = rnd() * W, y = rnd() * H, r = r0 + rnd() * (r1 - r0), col = cols[Math.floor(rnd() * cols.length)];
                const gr = g.createRadialGradient(x, y, 0, x, y, r);
                gr.addColorStop(0, P2.rgba(col, a * 0.6));
                gr.addColorStop(0.78, P2.rgba(col, a));
                gr.addColorStop(0.9, P2.rgba(P2.shade(col, -0.15), a * 1.2));
                gr.addColorStop(1, P2.rgba(col, 0));
                g.fillStyle = gr;
                g.fillRect(x - r, y - r, 2 * r, 2 * r);
            }
        };
        const torn = (pts, fill, fringe = 'rgba(255,248,230,0.7)')=>{
            const out = [];
            for(let i = 0; i < pts.length; i++){
                const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % pts.length], L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(L / 0.18));
                for(let k = 0; k < n; k++){
                    const t = k / n, j = (rnd() - 0.5) * 0.12 + Math.sin((x0 + z0 + t * L) * 1.7) * 0.05;
                    out.push([
                        x0 + (x1 - x0) * t + j,
                        z0 + (z1 - z0) * t + j
                    ]);
                }
            }
            g.beginPath();
            out.forEach(([x, z], i)=>i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)));
            g.closePath();
            g.fillStyle = fill;
            g.fill();
            g.strokeStyle = fringe;
            g.lineWidth = 0.15 * ppu;
            g.stroke();
        };
        const band = (fx, half, z0 = G.z0, z1 = G.z1)=>{
            const L = [], R = [];
            for(let z = z0; z <= z1; z += 0.4){
                const w = half(z), dx = fx(z + 0.2) - fx(z - 0.2), n = Math.hypot(dx, 0.4);
                L.push([
                    fx(z) - w * 0.4 / n,
                    z + w * dx / n
                ]);
                R.push([
                    fx(z) + w * 0.4 / n,
                    z - w * dx / n
                ]);
            }
            return [
                ...L,
                ...R.reverse()
            ];
        };
        const ribbon = (fx, w, col, z0 = G.z0, z1 = G.z1, wob = 0)=>{
            g.strokeStyle = col;
            g.lineWidth = w * ppu;
            g.lineCap = 'round';
            g.lineJoin = 'round';
            g.beginPath();
            for(let z = z0; z <= z1; z += 0.5)(z === z0 ? g.moveTo : g.lineTo).call(g, X(fx(z) + wob * (Math.sin(z * 1.1 + w) * 0.6 + Math.sin(z * 2.7) * 0.4)), Z(z));
            g.stroke();
        };
        const bandOf = (pts, half)=>{
            const Lf = [], Rt = [];
            pts.forEach(([x, z], i)=>{
                const [ax, az] = pts[Math.max(0, i - 1)], [bx, bz] = pts[Math.min(pts.length - 1, i + 1)], tx = bx - ax, tz = bz - az, n = Math.hypot(tx, tz) || 1;
                const w = typeof half === 'function' ? half(i / Math.max(1, pts.length - 1)) : half;
                Lf.push([
                    x - tz / n * w,
                    z + tx / n * w
                ]);
                Rt.push([
                    x + tz / n * w,
                    z - tx / n * w
                ]);
            });
            return [
                ...Lf,
                ...Rt.reverse()
            ];
        };
        const water = (pts, { colors = [
            '#8fa7ad',
            '#6d8a92'
        ], rim = '#e8e2d4', rimPts = null, deepPts = null, edge = 'torn', inset = 0.62, marks = 'ripples', markColor = 'rgba(250,244,228,0.8)', flow = 0, foam = null, density = 1 } = {})=>{
            let cxw = 0, czw = 0;
            for (const [x, z] of pts){
                cxw += x / pts.length;
                czw += z / pts.length;
            }
            const about = (k)=>pts.map(([x, z])=>[
                        cxw + (x - cxw) * k,
                        czw + (z - czw) * k
                    ]);
            const inside = (x, z, poly = pts)=>{
                let c = false;
                for(let i = 0, j = poly.length - 1; i < poly.length; j = i++){
                    const [xi, zi] = poly[i], [xj, zj] = poly[j];
                    if (zi > z !== zj > z && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c;
                }
                return c;
            };
            const fill = (poly, col)=>{
                if (edge === 'torn') {
                    torn(poly, col);
                    return;
                }
                g.fillStyle = col;
                g.beginPath();
                poly.forEach(([x, z], i)=>i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)));
                g.closePath();
                g.fill();
                g.strokeStyle = 'rgba(40,28,18,0.35)';
                g.lineWidth = 0.06 * ppu;
                g.stroke();
            };
            if (rim) fill(rimPts || about(1.07), rim);
            fill(pts, colors[0]);
            if (colors[1]) fill(deepPts || about(inset), P2.rgba(colors[1], 0.55));
            let bx0 = Infinity, bx1 = -Infinity, bz0 = Infinity, bz1 = -Infinity;
            for (const [x, z] of pts){
                bx0 = Math.min(bx0, x);
                bx1 = Math.max(bx1, x);
                bz0 = Math.min(bz0, z);
                bz1 = Math.max(bz1, z);
            }
            const area = (bx1 - bx0) * (bz1 - bz0), N = Math.round(area * 0.35 * density);
            g.lineCap = 'round';
            for(let k = 0; k < N && marks !== 'none'; k++){
                const x = bx0 + rnd() * (bx1 - bx0), z = bz0 + rnd() * (bz1 - bz0);
                if (!inside(x, z) || rim && !inside(x, z, about(0.9)) && !rimPts) continue;
                g.strokeStyle = markColor;
                g.lineWidth = (marks === 'cracks' ? 0.05 : 0.11) * ppu;
                g.beginPath();
                if (marks === 'cracks') {
                    let px = x, pz = z;
                    g.moveTo(X(px), Z(pz));
                    for(let s = 0; s < 4; s++){
                        px += (rnd() - 0.5) * 1.6;
                        pz += (rnd() - 0.5) * 1.6;
                        g.lineTo(X(px), Z(pz));
                    }
                } else {
                    const a = flow + (rnd() - 0.5) * 0.5, l = 0.5 + rnd() * 1.1;
                    g.moveTo(X(x - Math.cos(a) * l / 2), Z(z - Math.sin(a) * l / 2));
                    g.lineTo(X(x + Math.cos(a) * l / 2), Z(z + Math.sin(a) * l / 2));
                }
                g.stroke();
            }
            if (foam) {
                g.strokeStyle = foam;
                g.lineWidth = 0.14 * ppu;
                g.setLineDash([
                    0.9 * ppu,
                    0.6 * ppu
                ]);
                g.beginPath();
                about(0.96).forEach(([x, z], i)=>i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)));
                g.closePath();
                g.stroke();
                g.setLineDash([]);
            }
            return (x, z)=>inside(x, z);
        };
        const line = (pts, w, col)=>{
            g.strokeStyle = col;
            g.lineWidth = w * ppu;
            g.lineCap = 'round';
            g.lineJoin = 'round';
            g.beginPath();
            pts.forEach(([x, z], i)=>i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)));
            g.stroke();
        };
        const drifts = (fn, { n = 9000, inside = 0.5, outside = 0.005, threshold = 0.68 } = {})=>{
            const mask = P2.tileNoise(256, 9, rnd), at = (x, y)=>mask[(Math.floor(y / H * 256) & 255) * 256 + (Math.floor(x / W * 256) & 255)];
            for(let k = 0, N = Math.round(n * dens); k < N; k++){
                const x = rnd() * W, y = rnd() * H;
                if (rnd() > (at(x, y) > threshold ? inside : outside)) continue;
                fn(x, y);
            }
        };
        draw({
            g,
            W,
            H,
            ppu,
            X,
            Z,
            rnd,
            washes,
            torn,
            band,
            ribbon,
            bandOf,
            line,
            drifts,
            water
        });
        g.globalCompositeOperation = 'multiply';
        g.fillStyle = g.createPattern(paper.sheet, 'repeat');
        g.fillRect(0, 0, W, H);
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
        const mat = paperMaterial({
            map: tex,
            normalMap: paper.normalMap.clone(),
            normalScale: 0.9
        });
        mat.normalMap.repeat.set((G.x1 - G.x0) / 5, (G.z1 - G.z0) / 5);
        mat.normalMap.needsUpdate = true;
        const sheet = new THREE.Mesh(new THREE.PlaneGeometry(G.x1 - G.x0, G.z1 - G.z0), mat);
        sheet.rotation.x = -Math.PI / 2;
        sheet.position.set((G.x0 + G.x1) / 2, 0, (G.z0 + G.z1) / 2);
        sheet.receiveShadow = true;
        const farMap = paper.map.clone();
        farMap.repeat.set(160, 160);
        farMap.needsUpdate = true;
        const beyond = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), paperMaterial({
            color: ground,
            map: farMap
        }));
        beyond.rotation.x = -Math.PI / 2;
        beyond.position.y = -0.02;
        beyond.receiveShadow = true;
        scene.add(sheet, beyond);
        return sheet;
    }
    const hinges = [], walk = new WalkField(walkOpts), spots = {}, lamps = [], glowers = [];
    if (walkArea) walk.block((x, z)=>x < walkArea.x0 || x > walkArea.x1 || z < walkArea.z0 || z > walkArea.z1);
    const Z_NEAR = bounds.z1 - 13;
    const lean0 = P2.rng(7);
    let leanOwn = null;
    const lean = ()=>(leanOwn || lean0)();
    const turn = P2.rng(11);
    let seedN = 1;
    const DEG = Math.PI / 180;
    const autoYaw = (x, z, kind, angle = 90)=>{
        const phi = Math.atan2(camera.position.x - x, camera.position.z - z);
        if (!kind) return phi + (turn() - 0.5) * 2 * 14 * DEG;
        if (kind === 'quarter') return phi - (90 - angle / 2) * DEG + (turn() - 0.5) * 2 * 10 * DEG;
        const base = kind === 'full' ? crossTurn : 24;
        return phi + (turn() < 0.5 ? -1 : 1) * (base + (turn() - 0.5) * (base > 30 ? 12 : 16)) * DEG;
    };
    const CROSS = {
        full: {},
        half: {
            halves: 'back',
            second: {
                scale: 0.8
            }
        },
        'half-front': {
            halves: 'front'
        },
        quarter: {
            main: 'right',
            halves: 'front'
        }
    };
    function popup(pts, paint, { x = 0, z = 0, yaw = null, cross = false, second = null, angle = 90, sway = 0, scale = 1, node = null, height = 0, edge = 0.08, self = false, parent = null, order = null, solid = 0, level = false, wx = x, wz = z, base = 0, effects = null, holes = null, res = 1, materials = null, sight = null } = {}) {
        const box = pts ? P2.bbox(pts) : {
            h: height
        };
        const sharp = effects ?? (parent || flags.TEST || flags.ROAM || sharpAt(x, z) ? 1 : 0);
        const opts = {
            paint,
            paper,
            seed: seedN++,
            thickness: 0.08,
            edgeWidth: edge / scale,
            pxPerUnit: (sharp ? 40 : 28) * res / scale,
            effects: sharp,
            materials
        };
        const kind = cross === true ? 'full' : cross || null;
        if (kind && !CROSS[kind]) throw new Error(`popup: cross must be true, 'full', 'half', 'half-front' or 'quarter' (got ${cross})`);
        if (yaw === null) yaw = node || parent ? 0 : autoYaw(x, z, kind, angle);
        const card = node || (kind ? crossCard(pts, {
            ...opts,
            ...holes ? {
                holes
            } : {},
            ...CROSS[kind],
            angle,
            second: {
                ...CROSS[kind].second || {},
                ...second || {}
            }
        }) : makeCard(pts, {
            ...opts,
            holes
        }));
        card.scale.setScalar(scale);
        const size = Math.min(1, box.h * scale / 12);
        const h = hinge(card, {
            at: new THREE.Vector3(x, parent ? 0.01 : 0.02 + (z - bounds.z0) * 0.0006, z),
            yaw,
            open: 0,
            size,
            ...self ? {
                flat: 0,
                rest: 0
            } : {
                rest: level ? 0 : (lean() - 0.5) * 0.07
            }
        });
        h.order = order ?? (Z_NEAR - z) / 5 + lean() * 0.4;
        h.swayAmp = sway;
        h.size = size;
        h.x = x;
        h.z = z;
        h.jit = lean() * 0.035;
        h.id = hinges.length;
        h.sight = sight ?? !!node;
        hinges.push(h);
        (parent || scene).add(h.group);
        if (solid) walk.solid(wx, wz, solid * scale, {
            base
        });
        return h;
    }
    function stack(x, z, layers, { yaw = null, ...o } = {}) {
        const y0 = yaw ?? autoYaw(x, z, null), nx = Math.sin(y0), nz = Math.cos(y0);
        return layers.map((L)=>popup(L.pts, L.paint, {
                ...o,
                x: x + nx * (L.d || 0) + nz * (L.dx || 0),
                z: z + nz * (L.d || 0) - nx * (L.dx || 0),
                yaw: y0 + (L.yaw || 0),
                scale: (o.scale ?? 1) * (L.scale ?? 1)
            }));
    }
    function dome(x, z, { r = 3, h = r, n = 5, paint = null, ...o } = {}) {
        const layers = [];
        for(let i = 0; i < n; i++){
            const d = -r + (2 * i + 1) * r / n, k = Math.sqrt(Math.max(0, 1 - (d / r) ** 2)), w = r * k, hh = h * k, pts = [];
            for(let s = 0; s <= 16; s++){
                const a = Math.PI * s / 16;
                pts.push([
                    -Math.cos(a) * w,
                    Math.sin(a) * hh
                ]);
            }
            layers.push({
                pts,
                paint: Array.isArray(paint) ? paint[i % paint.length] : paint,
                d
            });
        }
        return stack(x, z, layers, o);
    }
    const printed = (pts, paint, { res = 1, cross = false, holes = null, edge = 0.08, edgeColor = null, maxPx = 2048, tooth = 0.45, seed = null } = {})=>makeCard(pts, {
            ...edgeColor ? {
                edgeColor
            } : {},
            paint,
            paper,
            seed: seed ?? seedN++,
            thickness: 0.08,
            edgeWidth: edge,
            maxPx,
            tooth,
            pxPerUnit: 40 * res,
            effects: 1,
            back: cross ? 'mirror' : 'kraft',
            holes
        }).material;
    const cardOpts = (x, z, scale = 1, parent = null, res = 1)=>{
        const sharp = parent || flags.TEST || flags.ROAM || sharpAt(x, z) ? 1 : 0;
        return {
            paper,
            thickness: 0.08,
            edgeWidth: 0.08 / scale,
            pxPerUnit: (sharp ? 40 : 28) * res / scale,
            effects: sharp,
            seed: seedN++ * 31
        };
    };
    const lamp = (x, y, z, k = 1, dist = 10)=>lamps.push([
            x,
            y,
            z,
            k,
            dist
        ]);
    const glowing = (group)=>{
        glowers.push(group);
        group.traverse((o)=>o.userData.setGlow?.(0.35));
    };
    const H = {
        THREE,
        P2,
        flags,
        renderer,
        scene,
        camera,
        paper,
        view,
        target,
        walk,
        hinges,
        spots,
        bounds,
        frame,
        heroHeight,
        groundAt,
        stack,
        dome,
        leanBy: (r)=>{
            leanOwn = r;
        },
        printSeed: ()=>seedN,
        printGround,
        popup,
        printed,
        cardOpts,
        inFrame,
        inReach,
        walkArea,
        sharpAt,
        lamp,
        glowing,
        hero: null,
        heroStride: null,
        stepHooks: [],
        onStep: (fn)=>H.stepHooks.push(fn),
        renderHooks: [],
        restartHooks: [],
        onRestart: (fn)=>H.restartHooks.push(fn),
        heroTurn: 'yaw',
        setHero: (h, { stride = null, turn = 'yaw', step = null, surface = null, steps = true } = {})=>{
            H.hero = h;
            H.heroStride = stride;
            H.heroTurn = turn;
            H.heroStep = step || heroHeight / 3;
            H.heroSurface = surface;
            H.heroSteps = steps;
        },
        cameraController: null,
        setCameraController: (fn)=>{
            H.cameraController = fn;
        },
        musicRenderer: null,
        setMusicRenderer: (fn)=>{
            H.musicRenderer = fn;
        },
        cues: [],
        cue: (t, fn)=>{
            H.cues.push({
                t,
                fn,
                done: false
            });
        },
        fold: ()=>{
            throw new Error('papercraft harness: H.fold() works after H.start(): call it from H.cue(t, fn) or a step hook');
        },
        mixMood: ()=>{
            throw new Error('papercraft harness: H.mixMood() works after H.start(): call it from H.cue(t, fn), a step hook or the camera controller');
        },
        setOpen: ()=>{
            throw new Error('papercraft harness: H.setOpen() works after H.start(): call it from H.cue(t, fn) or a step hook');
        },
        recordFlap: ()=>{},
        recordStep: ()=>{},
        start
    };
    function start() {
        const hero = H.hero;
        const L = {
            target: new THREE.Vector3(-1, 0, -12),
            keyDir: [
                -0.8,
                0.95,
                0.55
            ],
            key: '#ffdcb2',
            keyIntensity: 3.0,
            fill: '#f2dcc2',
            fillIntensity: 0.8,
            fillDir: [
                0.45,
                0.5,
                1.0
            ],
            sky: '#fff0da',
            ground: '#b39a78',
            skyIntensity: 0.42,
            shadowExtent: 50,
            distance: 100,
            mapSize: 4096,
            leak: '#a0602c',
            softness: 0.26,
            maxPenumbra: 1.4,
            ...light
        };
        const lights = paperLights(scene, L);
        PAPER_LIGHT.leak.value.set(L.leak);
        enableSoftShadows(lights.key, {
            softness: L.softness,
            maxPenumbra: L.maxPenumbra
        });
        const post = new PaperPost(renderer, scene, camera, {
            haze: '#d8bf8e',
            hazeStart: 34,
            hazeEnd: 95,
            hazeAmount: 0.3,
            focusBand: 0.3,
            ramp: 0.3,
            maxBlur: 18,
            tint: [
                1.03,
                0.985,
                0.98
            ],
            saturation: 0.96,
            greenDesat: 0.3,
            exposure: 0.82,
            contrast: 1.18,
            vignette: 0.03,
            ...lens
        });
        H.post = post;
        H.lights = lights;
        const DAY = {
            key: L.key,
            ki: L.keyIntensity,
            dir: L.keyDir,
            fill: L.fill,
            fi: L.fillIntensity,
            sky: L.sky,
            skyG: L.ground,
            si: L.skyIntensity,
            leak: L.leak,
            wrap: PAPER_LIGHT.wrap.value,
            glow: 0.35,
            lamp: 0,
            post: {}
        };
        const post0 = {
            ...post.o,
            tint: [
                ...post.o.tint
            ]
        }, postTouched = new Set(), lampLights = [];
        const _ma = new THREE.Color(), _mb = new THREE.Color(), _mc = new THREE.Color(), _da = new THREE.Vector3(), _db = new THREE.Vector3();
        const mixCol = (out, a, b, k)=>{
            _ma.set(a);
            _mb.set(b);
            return out.copy(_ma).lerp(_mb, k);
        };
        const moodOf = (m)=>{
            if (typeof m === 'string' && m !== 'day' && !moods[m]) throw new Error(`papercraft harness: no mood "${m}" (have: day, ${Object.keys(moods).join(', ')})`);
            const o = typeof m === 'string' ? moods[m] : m, r = {
                ...DAY
            };
            for(const key in o || {})if (o[key] != null) r[key] = o[key];
            return r;
        };
        let glowSet = null, glowN = -1, glowNow = null, moodMixed = false;
        function mixMood(a, b = a, k = 0) {
            moodMixed = true;
            const A = moodOf(a), B = moodOf(b), lerp = THREE.MathUtils.lerp;
            k = THREE.MathUtils.clamp(+k || 0, 0, 1);
            mixCol(lights.key.color, A.key, B.key, k);
            lights.key.intensity = lerp(A.ki, B.ki, k);
            mixCol(lights.fill.color, A.fill, B.fill, k);
            lights.fill.intensity = lerp(A.fi, B.fi, k);
            mixCol(lights.sky.color, A.sky, B.sky, k);
            mixCol(lights.sky.groundColor, A.skyG, B.skyG, k);
            lights.sky.intensity = lerp(A.si, B.si, k);
            _da.set(...A.dir).normalize().lerp(_db.set(...B.dir).normalize(), k).normalize();
            lights.key.position.copy(lights.key.target.position).addScaledVector(_da, L.distance);
            mixCol(PAPER_LIGHT.leak.value, A.leak, B.leak, k);
            PAPER_LIGHT.wrap.value = lerp(A.wrap, B.wrap, k);
            const diag = flags.DIAG === 'key', glow = lerp(A.glow, B.glow, k), lamp = diag ? 0 : lerp(A.lamp, B.lamp, k);
            if (!diag && (glow !== glowNow || glowN !== glowers.length)) {
                if (glowN !== glowers.length) {
                    glowSet = [];
                    for (const gr of glowers)gr.traverse((o)=>{
                        if (o.userData.setGlow) glowSet.push(o.userData.setGlow);
                    });
                    glowN = glowers.length;
                }
                for (const fn of glowSet)fn(glow);
                glowNow = glow;
            }
            if (!diag && (A.lamp > 0 || B.lamp > 0)) for(let i = lampLights.length; i < lamps.length; i++){
                const [x, y, z, kk, d] = lamps[i], P = new THREE.PointLight('#ffb070', 0, d, 1.0);
                P.position.set(x, y, z);
                P.userData.k = kk;
                scene.add(P);
                lampLights.push(P);
            }
            for (const P of lampLights)P.intensity = lamp * P.userData.k;
            for (const key of new Set([
                ...Object.keys(A.post || {}),
                ...Object.keys(B.post || {}),
                ...postTouched
            ])){
                const va = A.post?.[key] ?? post0[key], vb = B.post?.[key] ?? post0[key];
                post.o[key] = typeof va === 'number' ? lerp(va, vb, k) : Array.isArray(va) ? va.map((v, i)=>lerp(v, vb[i], k)) : k <= 0 || va === vb ? va : k >= 1 ? vb : '#' + mixCol(_mc, va, vb, k).getHexString();
                postTouched.add(key);
            }
            post.apply();
            if (diag) {
                lights.fill.intensity = 0;
                lights.sky.intensity = 0;
                PAPER_LIGHT.leak.value.set('#000000');
            }
        }
        H.mixMood = mixMood;
        H.lampLights = lampLights;
        const MOOD0 = moods[flags.MOOD] ? flags.MOOD : 'day';
        if (MOOD0 !== 'day') mixMood(MOOD0);
        else if (flags.DIAG === 'key') {
            lights.fill.intensity = 0;
            lights.sky.intensity = 0;
            PAPER_LIGHT.leak.value.set('#000000');
        }
        moodMixed = false;
        const sound = new PaperSound({
            flap: flapVoicing || FLAP
        });
        H.sound = sound;
        const flapEvents = [], _sp = new THREE.Vector3();
        let time = 0;
        const spatialFor = (obj)=>{
            if (!obj) return {
                pan: 0,
                distance: 0
            };
            obj.getWorldPosition(_sp);
            const distance = Math.hypot(_sp.x - target.x, _sp.z - target.z) * 0.45;
            _sp.project(camera);
            return {
                pan: THREE.MathUtils.clamp(_sp.x, -1, 1),
                distance
            };
        };
        H.recordFlap = (ev = {})=>{
            const e = {
                t: time,
                kind: 'flap',
                size: ev.size ?? 0.5,
                up: ev.up !== false,
                pan: ev.pan ?? 0,
                distance: ev.distance ?? 0,
                seed: ev.seed ?? hashSeed('flap', flapEvents.length),
                key: ev.key ?? null
            };
            flapEvents.push(e);
            sound.flap(e);
        };
        H.recordStep = (ev = {})=>{
            const e = {
                t: time,
                kind: 'step',
                surface: ev.surface ?? 'grass',
                foot: ev.foot ?? 0,
                pan: ev.pan ?? 0,
                seed: ev.seed ?? hashSeed('step', flapEvents.length)
            };
            flapEvents.push(e);
            sound.step(e);
        };
        let up = false;
        const fold = (h, open = true, delay = 0)=>{
            h.onStart = (hh)=>{
                const sp = spatialFor(hh.group);
                H.recordFlap({
                    size: hh.size,
                    up: open,
                    key: hh.id,
                    pan: sp.pan,
                    distance: sp.distance,
                    seed: hashSeed('hinge', hh.id, open ? 1 : 0)
                });
            };
            h.set(open ? 1 : 0, delay);
        };
        function setOpen(open) {
            up = open;
            const maxOrder = hinges.length ? Math.max(...hinges.map((h)=>h.order)) : 0;
            for (const h of hinges){
                const k = open ? h.order : maxOrder - h.order;
                fold(h, open, 0.1 + k * (open ? 0.09 : 0.045) + h.jit);
            }
        }
        H.fold = fold;
        H.setOpen = setOpen;
        let drag = null;
        renderer.domElement.addEventListener('pointerdown', (e)=>{
            drag = {
                x: e.clientX,
                y: e.clientY,
                moved: 0
            };
            sound.unlock();
        });
        addEventListener('keydown', ()=>sound.unlock());
        addEventListener('pointermove', (e)=>{
            if (!drag || H.cameraController) return;
            drag.moved += Math.abs(e.movementX) + Math.abs(e.movementY);
            view.tyaw = THREE.MathUtils.clamp(view.tyaw - e.movementX * 0.15, -12, 12);
            view.tpitch = THREE.MathUtils.clamp(view.tpitch + e.movementY * 0.12, 40, 55);
        });
        addEventListener('pointerup', ()=>{
            if (drag && drag.moved < 6 && autoOpen && !H.cameraController) setOpen(!up);
            drag = null;
        });
        const KEYS = {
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
        const keys = new Set(), heroPos = new THREE.Vector3(), camOff = new THREE.Vector3(), shadowAt = new THREE.Vector3().copy(target);
        const HERO0 = new THREE.Vector3(), TARGET0 = new THREE.Vector3().copy(target);
        const SPEED = 1.9 * heroHeight, ACCEL = 28 * heroHeight, TURN = 13, LEAN = 3.5 * Math.PI / 180, LEAN_W = 2 * Math.PI * 3.4, LEAN_Z = 0.75, ROLL = 4 * Math.PI / 180;
        let facing = 1, moved = false;
        let walked = 0, gait = 0;
        let stepN = 0, stepAcc = 0;
        let heading = 0, heading0 = 0, yawRate = 0, lean = 0, leanV = 0;
        const vel = new THREE.Vector3();
        let looking = false;
        let steering = null;
        const DIST0 = view.dist;
        if (flags.WALK && hero) {
            addEventListener('keydown', (e)=>{
                if (!KEYS[e.code] || e.metaKey || e.ctrlKey || e.altKey) return;
                keys.add(e.code);
                e.preventDefault();
            });
            addEventListener('keyup', (e)=>keys.delete(e.code));
            addEventListener('blur', ()=>keys.clear());
            document.addEventListener('visibilitychange', ()=>{
                if (document.hidden) keys.clear();
            });
        }
        const ZN = {
            stillR: 1.0,
            stillUp: 0.4,
            stillDown: 0.6,
            hardR: 2.2,
            hardUp: 1.1,
            hardDown: 1.4,
            leadAfter: [
                0.35,
                1.1
            ],
            leadTau: 0.7,
            leadRate: 1.2,
            smoothTime: 0.28,
            lookAhead: 1.0,
            lookAheadSouth: 2.4
        };
        const zc = new THREE.Vector3(), zPrev = new THREE.Vector3(), zDir = new THREE.Vector2(), goal = new THREE.Vector3(), prevGoal = new THREE.Vector3(), tVel = new THREE.Vector3();
        let walkT = 0, zoneLive = false;
        const sm = (a, b, x)=>{
            const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
            return t * t * (3 - 2 * t);
        };
        const frameAt = (cx, cz)=>{
            const kd = view.dist / 66;
            goal.set(cx + FO[0] * kd, 1.5 + heroPos.y * 0.5, cz + FO[1] * kd);
            if (reachR) {
                goal.x = THREE.MathUtils.clamp(goal.x, reachR.x0, reachR.x1);
                goal.z = THREE.MathUtils.clamp(goal.z, reachR.z0, reachR.z1);
            }
            return goal;
        };
        function zoneStep(dt, centre = false) {
            const p = heroPos, k = view.dist / 10.8;
            if (!zoneLive) {
                if (centre) zc.copy(p);
                else {
                    const kd = view.dist / 66;
                    zc.set(target.x - FO[0] * kd, 0, target.z - FO[1] * kd);
                }
                zPrev.copy(p);
                zDir.set(0, 0);
                walkT = 0;
                zoneLive = true;
            }
            const yaw = THREE.MathUtils.degToRad(view.yaw), ux = -Math.sin(yaw), uz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
            let oR = (p.x - zc.x) * rx + (p.z - zc.z) * rz, oU = (p.x - zc.x) * ux + (p.z - zc.z) * uz;
            const dR = (p.x - zPrev.x) * rx + (p.z - zPrev.z) * rz, dU = (p.x - zPrev.x) * ux + (p.z - zPrev.z) * uz;
            zPrev.copy(p);
            const kr = k * Math.min(1, LENS.wide);
            const sR = ZN.stillR * kr, hR = ZN.hardR * kr, sU = (oU >= 0 ? ZN.stillUp : ZN.stillDown) * k, hU = (oU >= 0 ? ZN.hardUp : ZN.hardDown) * k;
            const v = Math.hypot(vel.x, vel.z);
            if (v > 0.2 * SPEED && dt > 0) {
                const nx = vel.x / v, nz = vel.z / v, a = 1 - Math.exp(-dt / 0.35);
                if (zDir.lengthSq() < 0.01) zDir.set(nx, nz);
                else {
                    zDir.x += (nx - zDir.x) * a;
                    zDir.y += (nz - zDir.y) * a;
                }
                walkT = (nx * zDir.x + nz * zDir.y) / (zDir.length() || 1) > 0.7 ? walkT + dt : Math.max(0, walkT - 3 * dt);
            } else walkT = 0;
            const w = sm(ZN.leadAfter[0], ZN.leadAfter[1], walkT - dt * 0.5);
            const fR = dR * oR > 0 ? sm(sR, hR, Math.abs(oR - dR * 0.5)) : 0, fU = dU * oU > 0 ? sm(sU, hU, Math.abs(oU - dU * 0.5)) : 0;
            let mR = dR * Math.max(fR, w), mU = dU * Math.max(fU, w);
            oR -= mR;
            oU -= mU;
            if (w > 0 && dt > 0) {
                const nx = vel.x / v, nz = vel.z / v, down = Math.max(0, -(nx * ux + nz * uz));
                const look = (ZN.lookAhead + (ZN.lookAheadSouth - ZN.lookAhead) * down) * k + v * ZN.smoothTime;
                const lR = Math.max(-(hR - 0.1 * k), Math.min(hR - 0.1 * k, -(nx * rx + nz * rz) * look));
                const lU = Math.max(-(ZN.hardDown - 0.1) * k, Math.min((ZN.hardUp - 0.1) * k, -(nx * ux + nz * uz) * look));
                const gR = oR - lR, gU = oU - lU, g = Math.hypot(gR, gU);
                if (g > 1e-5) {
                    const d = Math.min(g * (1 - Math.exp(-dt / ZN.leadTau)), ZN.leadRate * v * dt) * w;
                    mR += gR / g * d;
                    mU += gU / g * d;
                    oR -= gR / g * d;
                    oU -= gU / g * d;
                }
            }
            const hU2 = (oU >= 0 ? ZN.hardUp : ZN.hardDown) * k;
            if (Math.abs(oR) > hR) mR += oR - Math.sign(oR) * hR;
            if (Math.abs(oU) > hU2) mU += oU - Math.sign(oU) * hU2;
            zc.x += mR * rx + mU * ux;
            zc.z += mR * rz + mU * uz;
            return frameAt(zc.x, zc.z);
        }
        const damp = (ax, g, omega, e, dt)=>{
            const d = target[ax] - g, tmp = (tVel[ax] + omega * d) * dt;
            tVel[ax] = (tVel[ax] - omega * tmp) * e;
            target[ax] = g + (d + tmp) * e;
        };
        function camFollow(dt) {
            const fresh = !zoneLive, gl = zoneStep(dt);
            if (fresh) prevGoal.copy(gl);
            const omega = 2 / ZN.smoothTime, e = Math.exp(-omega * dt);
            damp('x', (gl.x + prevGoal.x) * 0.5, omega, e, dt);
            damp('y', (gl.y + prevGoal.y) * 0.5, omega, e, dt);
            damp('z', (gl.z + prevGoal.z) * 0.5, omega, e, dt);
            prevGoal.copy(gl);
        }
        const follow = (now)=>{
            zoneLive = false;
            zoneStep(0, true);
            camOff.copy(goal);
            if (now) {
                target.copy(camOff);
                prevGoal.copy(camOff);
                tVel.set(0, 0, 0);
            }
            return camOff;
        };
        const AS = {
            delay: 0.4,
            release: 0.6,
            pitchMax: 10,
            yawMax: 14,
            ease: 0.8,
            interval: 0.1,
            rethink: 1.2,
            far: 1.3
        }, AS_H = [
            0.35,
            0.65,
            0.95
        ];
        let aYaw = 0, aPitch = 0, aYawV = 0, aPitchV = 0, gYaw = 0, gPitch = 0, occT = 0, clearT = 0, checkT = 0, heldT = 0, blockers = null, blockersT = -9;
        const _bb = new THREE.Box3();
        const sightBlockers = ()=>hinges.filter((h)=>h.sight && h !== hero && _bb.setFromObject(h.group).max.y - _bb.min.y >= 0.9 * heroHeight).flatMap((h)=>{
                const m = [];
                h.group.traverse((o)=>{
                    if (o.isMesh && !o.isInstancedMesh) m.push(o);
                });
                return m;
            });
        const _rc = new THREE.Raycaster(), _ro = new THREE.Vector3(), _rd = new THREE.Vector3(), _rcam = new THREE.Vector3();
        function assistBlocked(yawOff, pitchOff) {
            if (!blockers || Math.abs(time - blockersT) > 2) {
                blockers = sightBlockers();
                blockersT = time;
            }
            const yaw = (view.yaw + yawOff) * DEG, pit = Math.min(80, view.pitch + pitchOff) * DEG;
            _rcam.set(target.x + Math.sin(yaw) * Math.cos(pit) * view.dist, target.y + Math.sin(pit) * view.dist, target.z + Math.cos(yaw) * Math.cos(pit) * view.dist);
            let n = 0;
            for (const f of AS_H){
                _ro.set(heroPos.x, heroPos.y + heroHeight * f, heroPos.z);
                _rd.subVectors(_rcam, _ro);
                const l = _rd.length() || 1;
                _rd.divideScalar(l);
                _rc.set(_ro, _rd);
                _rc.far = l - camera.near;
                if (_rc.intersectObjects(blockers, false).length) n++;
            }
            return n;
        }
        function assistPick(baseN) {
            const P = AS.pitchMax, Y = AS.yawMax, f = AS.far;
            const cand = [
                [
                    0,
                    P * 0.5
                ],
                [
                    Y * 0.5,
                    0
                ],
                [
                    -Y * 0.5,
                    0
                ],
                [
                    0,
                    P
                ],
                [
                    Y,
                    0
                ],
                [
                    -Y,
                    0
                ],
                [
                    Y * 0.5,
                    P * 0.5
                ],
                [
                    -Y * 0.5,
                    P * 0.5
                ],
                [
                    Y,
                    P
                ],
                [
                    -Y,
                    P
                ]
            ];
            let best = -1, bestN = baseN;
            for(let i = 0; i < cand.length; i++){
                if (view.pitch + cand[i][1] > 62) continue;
                const n = assistBlocked(cand[i][0], cand[i][1]);
                if (n < bestN) {
                    bestN = n;
                    best = i;
                    if (!n) break;
                }
            }
            if (bestN >= 1) for (const c of [
                [
                    0,
                    P * f
                ],
                [
                    Y * f,
                    P
                ],
                [
                    -Y * f,
                    P
                ],
                [
                    Y * f,
                    P * f
                ],
                [
                    -Y * f,
                    P * f
                ]
            ]){
                if (view.pitch + c[1] > 62) continue;
                const n = assistBlocked(c[0], c[1]);
                if (n < bestN) {
                    bestN = n;
                    best = cand.length;
                    cand.push(c);
                    if (!n) break;
                }
            }
            const L = Math.min(7, view.pitch - 40);
            if (bestN >= 2 && L > 0) for (const c of [
                [
                    0,
                    -L
                ],
                [
                    Y,
                    -L
                ],
                [
                    -Y,
                    -L
                ],
                [
                    Y * f,
                    -L
                ],
                [
                    -Y * f,
                    -L
                ]
            ]){
                const n = assistBlocked(c[0], c[1]);
                if (n < bestN) {
                    bestN = n;
                    best = cand.length;
                    cand.push(c);
                    if (!n) break;
                }
            }
            if (best >= 0) {
                gYaw = cand[best][0];
                gPitch = cand[best][1];
                heldT = 0;
            }
        }
        function updateAssist(dt, force = false) {
            checkT -= dt;
            heldT += dt;
            if (checkT <= 0 || force) {
                const st = force ? 0 : AS.interval;
                checkT = AS.interval;
                const baseN = assistBlocked(0, 0), hidden = baseN >= 2;
                if (hidden) {
                    occT += st;
                    clearT = 0;
                } else {
                    clearT += st;
                    occT = 0;
                }
                if (gYaw === 0 && gPitch === 0) {
                    if (hidden && (force || occT >= AS.delay)) assistPick(baseN);
                } else if (!hidden) {
                    if (clearT >= AS.release) {
                        gYaw = 0;
                        gPitch = 0;
                    }
                } else if (heldT > AS.rethink && assistBlocked(gYaw, gPitch) >= 2) {
                    const py = gYaw, pp = gPitch;
                    gYaw = 0;
                    gPitch = 0;
                    assistPick(baseN);
                    if (gYaw === 0 && gPitch === 0) {
                        gYaw = py;
                        gPitch = pp;
                        heldT = 0;
                    }
                }
            }
            if (force) {
                aYaw = gYaw;
                aPitch = gPitch;
                aYawV = 0;
                aPitchV = 0;
                return;
            }
            if (dt <= 0) return;
            const om = 2 / AS.ease, e = Math.exp(-om * dt);
            let d = aYaw - gYaw, tmp = (aYawV + om * d) * dt;
            aYawV = (aYawV - om * tmp) * e;
            aYaw = gYaw + (d + tmp) * e;
            d = aPitch - gPitch;
            tmp = (aPitchV + om * d) * dt;
            aPitchV = (aPitchV - om * tmp) * e;
            aPitch = gPitch + (d + tmp) * e;
        }
        const assistOff = ()=>{
            aYaw = aPitch = aYawV = aPitchV = gYaw = gPitch = 0;
            occT = clearT = checkT = heldT = 0;
            blockers = null;
        };
        const sync = ()=>{
            if (hero) hero.group.position.set(heroPos.x, heroPos.y + 0.02, heroPos.z);
        };
        const wrapA = (a)=>Math.atan2(Math.sin(a), Math.cos(a));
        const pose = (dt)=>{
            if (!hero) return;
            const node = hero.pivot.children[0];
            if (H.heroTurn === 'flip') {
                hero.pivot.scale.x += (facing - hero.pivot.scale.x) * (1 - Math.exp(-dt * 14));
                return;
            }
            hero.group.rotation.y = heading;
            if (node) {
                node.rotation.x = lean;
                node.rotation.z = -Math.max(-ROLL, Math.min(ROLL, 0.035 * yawRate));
            }
        };
        function walkStep(dt) {
            const ridden = H.heroDrive?.(dt);
            if (ridden) {
                heroPos.set(ridden.x, ridden.y, ridden.z);
                yawRate = 0;
                heading = wrapA(ridden.heading);
                vel.set(0, 0, 0);
                lean = leanV = 0;
                moved = true;
                walked += ridden.step || 0;
                gait += ((ridden.gait || 0) - gait) * (1 - Math.exp(-dt * 10));
                H.heroStride?.(walked, gait);
                sync();
                pose(dt);
                if (looking) return;
                camFollow(dt);
                if (target.distanceTo(shadowAt) > 2) {
                    shadowAt.copy(target);
                    fitShadow(lights, shadowAt);
                }
                return;
            }
            let ix = 0, iz = 0;
            for (const c of keys){
                ix += KEYS[c][0];
                iz += KEYS[c][1];
            }
            if (steering) [ix, iz] = steering;
            const il = Math.hypot(ix, iz), wx = il ? ix / il : 0, wz = il ? iz / il : 0;
            if (il && !moved) {
                moved = true;
                if (focus && !focusAt) {
                    focusFrom.copy(post.focus);
                    focusBlend = 0;
                }
            }
            const SPD = SPEED * (H.speedScale || 1);
            const dvx = wx * SPD - vel.x, dvz = wz * SPD - vel.z, dvl = Math.hypot(dvx, dvz), maxDv = ACCEL * dt;
            if (dvl <= maxDv) vel.set(wx * SPD, 0, wz * SPD);
            else {
                vel.x += dvx / dvl * maxDv;
                vel.z += dvz / dvl * maxDv;
            }
            const sp = Math.hypot(vel.x, vel.z);
            let dh = 0;
            if (il || sp > 0.05) {
                const want = il ? Math.atan2(wx, wz) : Math.atan2(vel.x, vel.z);
                dh = wrapA(want - heading) * (1 - Math.exp(-TURN * dt));
                heading = wrapA(heading + dh);
            }
            yawRate += (dh / Math.max(dt, 1e-4) - yawRate) * (1 - Math.exp(-20 * dt));
            const x0 = heroPos.x, z0 = heroPos.z;
            if (sp > 1e-4) {
                walk.move(heroPos, vel.x * dt, vel.z * dt);
                if (vel.x) facing = Math.sign(vel.x);
            }
            const d = Math.hypot(heroPos.x - x0, heroPos.z - z0);
            walked += d;
            if (sp > 1e-4 && dt > 0 && d < sp * dt * 0.98) vel.set((heroPos.x - x0) / dt, 0, (heroPos.z - z0) / dt);
            gait += ((d > 1e-4 ? 1 : 0) - gait) * (1 - Math.exp(-dt * 10));
            if (H.heroSteps && d > 1e-4) {
                stepAcc += d / (H.heroStep * (H.strideScale || 1));
                const n = Math.floor(stepAcc);
                if (n !== stepN) {
                    stepN = n;
                    const s = walk.surface(heroPos.x, heroPos.z);
                    H.recordStep({
                        surface: H.heroSurface ? H.heroSurface(heroPos.x, heroPos.z, s) : s && s.y > 0.15 ? 'wood' : 'grass',
                        foot: n & 1,
                        pan: spatialFor(hero.group).pan * 0.6
                    });
                }
            }
            const leanTo = LEAN * Math.min(1, sp / SPD), ln = Math.max(1, Math.ceil(dt * 240)), lh = dt / ln;
            for(let i = 0; i < ln; i++){
                leanV += (LEAN_W * LEAN_W * (leanTo - lean) - 2 * LEAN_Z * LEAN_W * leanV) * lh;
                lean += leanV * lh;
            }
            H.heroStride?.(walked, gait);
            sync();
            pose(dt);
            if (!moved || looking) return;
            camFollow(dt);
            updateAssist(dt);
            if (target.distanceTo(shadowAt) > 2) {
                shadowAt.copy(target);
                fitShadow(lights, shadowAt);
            }
        }
        const camCtx = {
            camera,
            target,
            post,
            lights,
            fitShadow,
            view,
            frame,
            shadowAt,
            setFocus: (x, y, z)=>post.focus.set(x, y, z)
        };
        function step(dt) {
            time += dt;
            for (const h of hinges){
                h.update(dt);
                h.sway = h.swayAmp ? windSway(time, h.x, h.z, {
                    amp: 1.6 * h.swayAmp * (H.windK ?? 1),
                    heroHeight,
                    phase: H.windVary ? h.windPh ??= (Math.sin(h.x * 12.9898 + h.z * 78.233) * 43758.5453 % 1 + 1) * 3.1416 : 0,
                    hz: H.windVary ? 0.6 * (0.8 + 0.4 * (h.windPh / 6.283185307 % 1)) : 0.6
                }) * (H.windVary ? Math.max(0, Math.min(1, h.p ?? 1)) : 1) : 0;
            }
            if (hero) {
                hero.pivot.rotation.y = Math.sin(time * 0.7) * 0.05;
                if (!moved) {
                    const s = walk.surface(heroPos.x, heroPos.z);
                    if (s) heroPos.y = s.y;
                    sync();
                }
                if (flags.WALK) walkStep(dt);
            }
            if (focusBlend < 1) focusBlend = Math.min(1, focusBlend + dt / 0.6);
            for (const c of H.cues)if (!c.done && time >= c.t) {
                c.done = true;
                c.fn(time);
            }
            for (const fn of H.stepHooks)fn(time, dt);
            if (H.cameraController && !looking) {
                post.focus.copy(target);
                H.cameraController(time, dt, camCtx);
                camera.updateMatrixWorld();
            } else {
                view.yaw += (view.tyaw - view.yaw) * (1 - Math.exp(-dt * 6));
                view.pitch += (view.tpitch - view.pitch) * (1 - Math.exp(-dt * 6));
                placeCamera(view.yaw + aYaw + Math.sin(time * 0.21) * 0.5, view.pitch + aPitch + Math.sin(time * 0.17) * 0.3);
            }
        }
        let focusAt = null;
        let focusBlend = 1;
        const focusFrom = new THREE.Vector3(), _fg = new THREE.Vector3();
        function render() {
            const kd = view.dist / 66;
            if (focusAt) post.focus.copy(focusAt);
            else if (!H.cameraController) {
                if (focus && !moved) post.focus.set(...focus);
                else if (hero) {
                    _fg.set(hero.group.position.x - 3 * kd, 1.8 + hero.group.position.y, hero.group.position.z - 4 * kd);
                    if (focusBlend < 1) {
                        const e = focusBlend * focusBlend * (3 - 2 * focusBlend);
                        post.focus.lerpVectors(focusFrom, _fg, e);
                    } else post.focus.copy(_fg);
                } else {
                    post.focus.copy(target);
                }
            }
            post.render(time);
            for (const fn of H.renderHooks)fn(time);
        }
        const SAFE = {
            meta: [
                0.14,
                0.06,
                0.35,
                0.06
            ],
            tiktok: [
                0.125,
                0.111,
                0.344,
                0.111
            ],
            shorts: [
                0.15,
                0.178,
                0.35,
                0.044
            ],
            all: [
                0.15,
                0.178,
                0.35,
                0.111
            ]
        };
        function drawSafe(b) {
            const id = Q.get('safe');
            if (!id) return;
            let el = document.getElementById('papercraft-safe');
            if (!el) {
                el = document.createElement('div');
                el.id = 'papercraft-safe';
                el.style.cssText = 'position:absolute;pointer-events:none;z-index:5';
                document.body.appendChild(el);
            }
            Object.assign(el.style, {
                left: (innerWidth - b.cw) / 2 + 'px',
                top: (innerHeight - b.ch) / 2 + 'px',
                width: b.cw + 'px',
                height: b.ch + 'px'
            });
            const box = ([t, r, bo, l], css)=>`<div style="position:absolute;top:${t * 100}%;right:${r * 100}%;bottom:${bo * 100}%;left:${l * 100}%;${css}"></div>`;
            el.innerHTML = box(SAFE[id] || SAFE.all, 'border:2px solid rgba(255,70,60,0.9)') + [
                0.148,
                0.125,
                0.219
            ].map((c)=>box([
                    c,
                    0,
                    c,
                    0
                ], 'border-top:1px dashed rgba(255,255,255,0.85);border-bottom:1px dashed rgba(255,255,255,0.85)')).join('');
        }
        function resize() {
            const b = frameBox(), el = renderer.domElement;
            renderer.setPixelRatio(b.pr);
            renderer.setSize(b.w, b.h, false);
            Object.assign(el.style, {
                position: 'absolute',
                width: b.cw + 'px',
                height: b.ch + 'px',
                left: (innerWidth - b.cw) / 2 + 'px',
                top: (innerHeight - b.ch) / 2 + 'px'
            });
            const L = lensFor(b.w / b.h), shape = Math.abs(L.aspect - LENS.aspect) > 1e-3;
            LENS = L;
            camera.aspect = L.aspect;
            camera.fov = L.fovY;
            camera.updateProjectionMatrix();
            [FO[0], FO[1]] = followFor(L);
            if (shape) {
                TARGET0.copy(aimed(L));
                if (!moved && !looking) {
                    target.copy(TARGET0);
                    placeCamera(view.yaw, view.pitch);
                }
            }
            post.setSize(b.w, b.h);
            post.bandScale = 1 / L.tall;
            post.magnify = L.mag;
            Object.assign(frame, {
                w: b.w,
                h: b.h,
                aspect: L.aspect,
                fovY: L.fovY,
                wide: L.wide,
                tall: L.tall,
                lat: L.lat,
                mag: L.mag
            });
            drawSafe(b);
        }
        addEventListener('resize', resize);
        resize();
        if (autoOpen) setOpen(true);
        if (hero) {
            heroPos.set(hero.group.position.x, 0, hero.group.position.z);
            HERO0.copy(heroPos);
            heading = heading0 = hero.group.rotation.y;
            if (!subj && !flags.TEST && LENS.lat < 0.99) {
                _v.copy(hero.group.position).setY(1.8).project(camera);
                if (Math.abs(_v.x) > 0.8 || Math.abs(_v.y) > 0.9) console.warn(`papercraft: the hero is at the edge of this ${frame.w}x${frame.h} frame: give createHarness a subject: [x, z] (his start) so a narrow frame swings toward him (references/formats.md)`);
            }
            if (walkArea && (heroPos.x < walkArea.x0 || heroPos.x > walkArea.x1 || heroPos.z < walkArea.z0 || heroPos.z > walkArea.z1)) console.warn('papercraft: the hero starts outside walkArea: he cannot move');
        }
        if (H.cameraController) {
            post.focus.copy(target);
            H.cameraController(0, 0, camCtx);
            camera.updateMatrixWorld();
        }
        let last = performance.now(), auto = true;
        renderer.setAnimationLoop((now)=>{
            if (!auto) return;
            step(Math.min(0.05, Math.max(0, (now - last) / 1000)));
            last = now;
            render();
        });
        function restart() {
            time = 0;
            flapEvents.length = 0;
            for (const h of hinges)h.reset(0);
            for (const c of H.cues)c.done = false;
            if (moodMixed) {
                mixMood(MOOD0);
                moodMixed = false;
            }
            if (hero) {
                heroPos.copy(HERO0);
                sync();
                facing = 1;
                hero.pivot.scale.x = 1;
                heading = heading0;
                yawRate = 0;
                lean = 0;
                leanV = 0;
                vel.set(0, 0, 0);
                walked = 0;
                gait = 0;
                stepN = 0;
                steering = null;
                H.heroStride?.(0, 0);
                pose(0);
            }
            moved = false;
            looking = false;
            view.dist = DIST0;
            assistOff();
            for (const fn of H.restartHooks)fn();
            target.copy(TARGET0);
            zoneLive = false;
            tVel.set(0, 0, 0);
            keys.clear();
            focusAt = null;
            focusBlend = 1;
            if (shadowAt.distanceTo(TARGET0) > 0.01) {
                shadowAt.copy(TARGET0);
                fitShadow(lights, shadowAt);
            }
            if (autoOpen) setOpen(true);
            if (H.cameraController) {
                post.focus.copy(target);
                H.cameraController(0, 0, camCtx);
                camera.updateMatrixWorld();
            }
        }
        function walkPath(points, o) {
            if (!hero) return {
                reached: 0,
                of: points.length,
                stuck: 'no-hero',
                blockedBy: null,
                y: 0,
                on: 'none',
                heights: []
            };
            moved = true;
            focusBlend = 1;
            const r = walk.route(heroPos, points, o);
            sync();
            follow(true);
            assistOff();
            updateAssist(0, true);
            const tr = r.trace, ta = tr[Math.max(0, tr.length - 8)], tz = tr[tr.length - 1];
            if (points.length) facing = Math.sign(points[points.length - 1][0] - tr[0][0]) || facing;
            if (ta && tz && Math.hypot(tz[0] - ta[0], tz[2] - ta[2]) > 1e-3) heading = Math.atan2(tz[0] - ta[0], tz[2] - ta[2]);
            if (H.heroTurn === 'flip') hero.pivot.scale.x = facing;
            else pose(0);
            return {
                reached: r.reached,
                of: points.length,
                stuck: r.stuck || null,
                blockedBy: r.blockedBy || null,
                y: +heroPos.y.toFixed(2),
                on: r.on ? r.on.name || r.on.userData?.name || 'structure' : 'page',
                heights: r.trace.filter((_, i)=>i % 15 === 0).map((q)=>+q[1].toFixed(2))
            };
        }
        function look(x, z, dist = 30, y = null) {
            const s = walk.surface(x, z);
            y ??= (s && s.y < 10 ? s.y : 0) + 1.5;
            view.dist = dist;
            target.set(x, y, z);
            focusAt = new THREE.Vector3(x, y, z);
            looking = true;
            assistOff();
            placeCamera(view.yaw, view.pitch);
            camera.updateMatrixWorld();
            shadowAt.copy(target);
            fitShadow(lights, shadowAt);
        }
        function walkMap(x0, z0, x1, z1, cell = 1) {
            const rows = [];
            for(let z = z0; z <= z1 + 1e-6; z += cell){
                let row = '';
                for(let x = x0; x <= x1 + 1e-6; x += cell){
                    if (hero && Math.abs(x - heroPos.x) <= cell / 2 && Math.abs(z - heroPos.z) <= cell / 2) {
                        row += 'H';
                        continue;
                    }
                    const s = walk.surface(x, z);
                    row += !s ? '#' : s.y >= 10 ? '^' : s.y < 0.15 ? '.' : String(Math.min(9, Math.max(1, Math.round(s.y))));
                }
                rows.push(row);
            }
            return rows.join('\n');
        }
        function clips(n = 24) {
            if (!hero) return [];
            const found = new Map(), stride = H.heroStride, keep = [
                walked,
                gait
            ];
            const scan = (at)=>{
                for (const c of cardClips(hero.group)){
                    const k = `${c.a} / ${c.b}`;
                    if (!found.has(k)) found.set(k, {
                        ...c,
                        at
                    });
                }
            };
            if (stride) stride(0, 0);
            scan('standing');
            if (stride) for(let i = 0; i < n; i++){
                const w = i / n * 4.8;
                stride(w, 1);
                scan(`walking ${w.toFixed(1)}`);
            }
            if (stride) stride(keep[0], keep[1]);
            return [
                ...found.values()
            ];
        }
        const heroClips = clips();
        if (heroClips.length) console.warn(`papercraft: the hero's cards cut into each other (${heroClips.length}): ${heroClips.slice(0, 6).map((c)=>`${c.a} / ${c.b} ${c.kind} (${c.at})`).join('; ')}. Layer them apart: references/mechanisms.md section 12`);
        const buildMs = Math.round(performance.now() - T0);
        if (buildMs > 6000 * PRINT * PRINT) {
            const top = [
                ...printLog.values()
            ].sort((a, b)=>b.ms - a.ms).slice(0, 4).map((e)=>`${e.at} ${e.prints}x ${Math.round(e.ms)} ms`).join('; ');
            console.warn(`papercraft: the build took ${(buildMs / 1000).toFixed(1)} s, ${printN} prints ${(printMs / 1000).toFixed(1)} s (${(printPx / 1e6).toFixed(1)} Mpx). Slowest: ${top}. __papercraft.printStats(); trims: references/three-js.md section 9`);
        }
        const bytesToBase64 = (bytes)=>{
            let bin = '';
            for(let i = 0; i < bytes.length; i += 0x8000)bin += String.fromCharCode(...bytes.subarray(i, Math.min(i + 0x8000, bytes.length)));
            return btoa(bin);
        };
        window.__papercraft = {
            step (sec, fps = 60) {
                auto = false;
                const n = Math.max(1, Math.round(sec * fps));
                for(let i = 0; i < n; i++)step(sec / n);
                render();
                return time;
            },
            restart,
            resume () {
                last = performance.now();
                auto = true;
            },
            toggle: ()=>setOpen(!up),
            setOpen,
            post,
            scene,
            camera,
            pieces: hinges.length,
            walk,
            view,
            target,
            heroPos,
            get time () {
                return time;
            },
            get flapEvents () {
                return flapEvents;
            },
            async renderAudio (durationSec, { sampleRate = 48000, spacing = 0.55, spacingJitter = 0.2, falloff = 9, groupWindow = 0.5, flap = null, from = 0 } = {}) {
                const dur = Math.max(0.25, durationSec || time || 4);
                const startOff = Math.max(0, from || 0);
                const evs = startOff > 0 ? flapEvents.filter((e)=>e.t >= startOff && e.t < startOff + dur).map((e)=>({
                        ...e,
                        t: e.t - startOff
                    })) : flapEvents;
                let paperWavB64 = null, musicWavB64 = null;
                if (evs.length) {
                    const pBuf = await renderOffline(evs, dur, {
                        sampleRate,
                        spacing,
                        spacingJitter,
                        falloff,
                        groupWindow,
                        flap: flap || flapVoicing || FLAP
                    });
                    paperWavB64 = bytesToBase64(encodeWav16(pBuf));
                }
                if (H.musicRenderer) {
                    const mBuf = await H.musicRenderer(dur, sampleRate, startOff);
                    if (mBuf) musicWavB64 = bytesToBase64(encodeWav16(mBuf));
                }
                return {
                    sampleRate,
                    duration: dur,
                    from: startOff,
                    flapCount: evs.length,
                    paperWavB64,
                    musicWavB64
                };
            },
            steer: (x, z)=>{
                steering = x == null || !x && !z ? null : [
                    x / Math.hypot(x, z),
                    z / Math.hypot(x, z)
                ];
            },
            place: (x, z)=>{
                if (!hero) return null;
                const s = walk.surface(x, z);
                if (!s) return null;
                heroPos.set(x, s.y, z);
                sync();
                moved = true;
                follow(true);
                focusBlend = 1;
                assistOff();
                updateAssist(0, true);
                return s.y;
            },
            walkPath,
            walkMap,
            look,
            spots,
            buildMs,
            frame,
            clips,
            hasHero: !!hero,
            ready: true,
            sight: ()=>!hero ? {
                    plain: 0,
                    now: 0,
                    yaw: 0,
                    pitch: 0,
                    blockers: 0
                } : {
                    plain: assistBlocked(0, 0),
                    now: assistBlocked(aYaw, aPitch),
                    yaw: +aYaw.toFixed(1),
                    pitch: +aPitch.toFixed(1),
                    blockers: blockers ? blockers.length : 0
                },
            printStats (n = 10) {
                const top = [
                    ...printLog.values()
                ].sort((a, b)=>b.ms - a.ms).slice(0, n).map((e)=>({
                        at: e.at,
                        prints: e.prints,
                        ms: Math.round(e.ms),
                        each: +(e.ms / e.prints).toFixed(1),
                        mpx: +(e.px / 1e6).toFixed(2)
                    }));
                return {
                    buildMs,
                    prints: printN,
                    printMs: Math.round(printMs),
                    mpx: +(printPx / 1e6).toFixed(1),
                    top
                };
            },
            cards () {
                scene.updateMatrixWorld(true);
                let n = 0;
                const v = new THREE.Vector3();
                scene.traverse((o)=>{
                    if (!o.isMesh || o.isInstancedMesh || !o.visible) return;
                    for(let q = o; q; q = q.parent)if (q.name === 'life') return;
                    if (o.geometry && o.geometry.type === 'PlaneGeometry' && o.parent === scene) return;
                    v.setFromMatrixPosition(o.matrixWorld).project(camera);
                    if (Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && v.z < 1) n++;
                });
                return n;
            }
        };
    }
    return H;
}
