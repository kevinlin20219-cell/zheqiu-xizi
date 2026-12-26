const VS = `attribute vec4 p; attribute vec3 t; varying vec3 v; void main() { gl_Position = p; v = t; }`;
const FS = `precision highp float; varying vec3 v; uniform sampler2D A, B; uniform vec4 S; uniform vec3 E, H; uniform vec4 K; uniform vec3 R;
void main() { if (v.x < -1.5) { gl_FragColor = vec4(v.y); return; } if (v.x < -.5) { gl_FragColor = vec4(mix(R, K.rgb, step(K.a, v.y)), 1.); return; } bool f = gl_FrontFacing; vec3 c = f ? texture2D(A, vec2(1. - v.x, v.y)).rgb : texture2D(B, vec2(v.x, v.y)).rgb;
  vec2 n = vec2(sin(v.z), cos(v.z)); if (!f) n = -n; float d = clamp(dot(n, S.xy) / S.y, 0., 1.04);
  c *= pow(vec3(mix(1., d, S.z)), H); c = mix(c, E, step(1. - S.w, v.x) * (1. - abs(n.y)) * .9); gl_FragColor = vec4(c, 1.); }`;
export function makeCurl({ root, stage, G, P, zOf, edge, rim, core, castCol, rightZ, before }) {
    const Q = P.curl, KC = P.cast, cv = document.createElement('canvas'), N = Q.seg, RIM = 2 * ((N + 1) * 2 + 4), DPR = Math.min(2, devicePixelRatio || 1);
    const RAYS = Array.from({
        length: KC.rays
    }, (_, i)=>{
        const r = Math.sqrt((i + 0.5) / KC.rays), a = i * 2.39996;
        return [
            KC.light[0] + KC.spread[0] * r * Math.cos(a),
            KC.light[1] + KC.spread[1] * r * Math.sin(a)
        ];
    });
    const sc = document.createElement('canvas'), s2 = sc.getContext('2d');
    sc.id = 'book-curl-cast';
    sc.style.cssText = `position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none;opacity:${KC.alpha};filter:blur(${KC.blur}px);`;
    root.insertBefore(sc, before);
    cv.id = 'book-curl';
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none;';
    root.insertBefore(cv, before);
    const gl = cv.getContext('webgl2', {
        antialias: true,
        stencil: true,
        alpha: true,
        premultipliedAlpha: true,
        preserveDrawingBuffer: true
    });
    if (!gl) return null;
    const sh = (type, src)=>{
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('book-curl：' + gl.getShaderInfoLog(s));
        return s;
    };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr);
    gl.useProgram(pr);
    const buf = gl.createBuffer(), data = new Float32Array(Math.max((N + 1) * 2 + RIM, (N + 1) * 2 * KC.rays) * 7);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    for (const [name, n, o] of [
        [
            'p',
            4,
            0
        ],
        [
            't',
            3,
            16
        ]
    ]){
        const l = gl.getAttribLocation(pr, name);
        gl.enableVertexAttribArray(l);
        gl.vertexAttribPointer(l, n, gl.FLOAT, false, 28, o);
    }
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic'), tex = [
        0,
        1
    ].map((i)=>{
        const t = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        for (const w of [
            gl.TEXTURE_WRAP_S,
            gl.TEXTURE_WRAP_T
        ])gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
        if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
        gl.uniform1i(gl.getUniformLocation(pr, 'AB'[i]), i);
        return t;
    });
    gl.uniform4f(gl.getUniformLocation(pr, 'S'), Q.light[0], Q.light[1], Q.tone, Q.edge / G.pw);
    gl.uniform3f(gl.getUniformLocation(pr, 'E'), ...edge);
    gl.uniform4f(gl.getUniformLocation(pr, 'K'), ...rim, Q.rim);
    gl.uniform3f(gl.getUniformLocation(pr, 'R'), ...core);
    gl.uniform3f(gl.getUniformLocation(pr, 'H'), ...Q.warm);
    gl.frontFace(gl.CW);
    const ready = [
        false,
        false
    ];
    let prev = 0, dir = 1, seen = '';
    const setFace = (i, canvas)=>{
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, tex[i]);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
        gl.generateMipmap(gl.TEXTURE_2D);
        ready[i] = true;
    };
    const at = (M, x, y, z)=>{
        const q = M.transformPoint(new DOMPoint(x, y, z)), w = 1 - q.z / P.persp;
        return [
            G.vw / 2 + q.x / w,
            G.vh / 2 + q.y / w,
            w
        ];
    };
    const shape = (deg, bend = 1)=>{
        const a = deg * Math.PI / 180, B = bend * Math.min(Q.bend * Math.PI / 180 * Math.sin(a) ** Q.pow, a * 0.95, (Math.PI - a) * 0.95), M = new DOMMatrix(stage.style.transform || ''), out = [];
        let x = 0, z = zOf(deg);
        for(let i = 0; i <= N; i++){
            const u = i / N, f = a + dir * B * (1 - 2 * u);
            if (i) {
                const m = a + dir * B * (1 - 2 * (i - 0.5) / N);
                x -= Math.cos(m) * G.pw / N;
                z += Math.sin(m) * G.pw / N;
            }
            out.push([
                ...[
                    -G.ph / 2,
                    G.ph / 2
                ].map((y)=>{
                    return at(M, x, y, z);
                }),
                f,
                x,
                z,
                u
            ]);
        }
        return out;
    };
    function cast(S, M, W, H) {
        const w = W >> 1, h = H >> 1, clampTo = (v, m)=>Math.max(-m, Math.min(m, v));
        let k = 0;
        for (const [lx, ly] of RAYS)for (const s of S){
            const lift = (z0)=>Math.max(0, s[4] - z0);
            let up = lift(rightZ), x = s[3] + lx * up, z = rightZ;
            if (x < 0) {
                up = lift(0);
                x = Math.min(0, s[3] + lx * up);
                z = 0;
            }
            const a = (1 - KC.far * Math.min(1, up / G.pw)) / KC.rays;
            for (const y0 of [
                -1,
                1
            ]){
                const [X, Y, q] = at(M, clampTo(x, G.pw), clampTo(y0 * G.ph / 2 + ly * up, G.ph / 2), z + 0.6);
                data.set([
                    (X / G.vw * 2 - 1) * q,
                    (1 - Y / G.vh * 2) * q,
                    0,
                    q,
                    -2,
                    a,
                    0
                ], k);
                k += 7;
            }
        }
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
        gl.viewport(0, 0, w, h);
        gl.clearColor(0, 0, 0, 0);
        gl.clearStencil(0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.enable(gl.STENCIL_TEST);
        gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
        RAYS.forEach((_, j)=>{
            gl.stencilFunc(gl.NOTEQUAL, j + 1, 255);
            gl.drawArrays(gl.TRIANGLE_STRIP, j * (N + 1) * 2, (N + 1) * 2);
        });
        gl.disable(gl.STENCIL_TEST);
        gl.disable(gl.BLEND);
        gl.viewport(0, 0, W, H);
        if (sc.width !== w || sc.height !== h) {
            sc.width = w;
            sc.height = h;
        }
        s2.globalCompositeOperation = 'copy';
        s2.drawImage(cv, 0, H - h, w, h, 0, 0, w, h);
        s2.globalCompositeOperation = 'source-in';
        s2.fillStyle = castCol;
        s2.fillRect(0, 0, w, h);
    }
    function draw(deg) {
        seen = stage.style.transform;
        if (deg !== prev) dir = deg > prev ? 1 : -1;
        prev = deg;
        const on = ready[0] && ready[1] && deg > Q.from && deg < 180 - Q.from;
        cv.style.display = sc.style.display = on ? 'block' : 'none';
        if (!on) return false;
        const W = Math.round(G.vw * DPR), H = Math.round(G.vh * DPR);
        if (cv.width !== W || cv.height !== H) {
            cv.width = W;
            cv.height = H;
            gl.viewport(0, 0, W, H);
        }
        const S = shape(deg), M = new DOMMatrix(stage.style.transform || '');
        cast(S, M, W, H);
        let k = 0;
        const put = ([x, y, w], u, v, f)=>{
            data.set([
                (x / G.vw * 2 - 1) * w,
                (1 - y / G.vh * 2) * w,
                0,
                w,
                u,
                v,
                f
            ], k);
            k += 7;
        };
        const tk = Q.thick * G.pw * Math.min(1, Math.sin(deg * Math.PI / 180) * 2.5), off = (s, y, d)=>{
            const q = tk * Math.min(1, s[5] / 0.1), e = s[5] === 1 ? tk * Q.lip : 0;
            return at(M, s[3] + Math.sin(s[2]) * q * d - Math.cos(s[2]) * e, y, s[4] + Math.cos(s[2]) * q * d + Math.sin(s[2]) * e);
        }, strips = [];
        for (const d of [
            -1,
            1
        ]){
            for (const list of [
                S.map((s)=>[
                        s,
                        1
                    ]),
                [
                    [
                        S[N],
                        0
                    ],
                    [
                        S[N],
                        1
                    ]
                ]
            ]){
                strips.push([
                    k / 7,
                    list.length * 2
                ]);
                for (const [s, j] of list){
                    put(s[j], -1, 0, 0);
                    put(off(s, (j - 0.5) * G.ph, d), -1, 1, 0);
                }
            }
        }
        const face = k / 7;
        S.forEach((s, i)=>{
            for (const j of [
                0,
                1
            ])put(s[j], i / N, j, s[2]);
        });
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        for (const [a, n] of strips)gl.drawArrays(gl.TRIANGLE_STRIP, a, n);
        gl.drawArrays(gl.TRIANGLE_STRIP, face, (N + 1) * 2);
        return true;
    }
    return {
        cv,
        sc,
        setFace,
        draw,
        shape,
        get late () {
            return seen !== stage.style.transform;
        }
    };
}
