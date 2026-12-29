export function createTouch({ T, ink, shade, font, edge, guide, picker, hud, map, act, onStart, onFast }) {
    const css = (e, o)=>Object.assign(e.style, o), root = document.documentElement;
    const api = {
        on: false,
        dir: null,
        gen: 0,
        words,
        update () {},
        start
    };
    function words(t) {
        if (api.on) for (const [a, b] of T.words)t = t.split(a).join(b);
        return t;
    }
    function start() {
        if (api.on) return;
        api.on = true;
        root.style.touchAction = 'none';
        for (const e of [
            'gesturestart',
            'contextmenu'
        ])addEventListener(e, (v)=>v.preventDefault(), {
            passive: false
        });
        addEventListener('pointerup', onStart);
        guide.style.display = 'none';
        const layer = document.createElement('div');
        layer.id = 'lake-touch';
        css(layer, {
            position: 'fixed',
            inset: '0',
            zIndex: 8,
            pointerEvents: 'none',
            userSelect: 'none',
            webkitUserSelect: 'none',
            webkitTouchCallout: 'none',
            font: `15px ${font}`,
            color: ink(T.alpha),
            textShadow: `0 1px 0 ${shade(T.shadow)}`
        });
        const disc = (parent)=>{
            const e = document.createElement('div');
            css(e, {
                position: 'absolute',
                boxSizing: 'border-box',
                borderRadius: '50%',
                border: `1.5px solid ${ink(T.line)}`,
                background: shade(T.fill),
                display: 'grid',
                placeItems: 'center',
                textAlign: 'center',
                lineHeight: '1.25',
                touchAction: 'none',
                whiteSpace: 'pre'
            });
            parent.appendChild(e);
            return e;
        };
        const S = T.stick, pad = document.createElement('div');
        pad.id = 'lake-stick';
        css(pad, {
            position: 'absolute',
            pointerEvents: 'auto',
            touchAction: 'none'
        });
        layer.appendChild(pad);
        const base = disc(pad), knob = disc(base), say = document.createElement('div');
        say.textContent = S.hint;
        css(say, {
            position: 'absolute',
            whiteSpace: 'nowrap',
            textAlign: 'center',
            transition: 'opacity .6s'
        });
        pad.appendChild(say);
        knob.style.background = ink(S.knobAlpha);
        let id = null, R = 1, fast = false, from = 0;
        const setFast = (v)=>{
            if (v === fast) return;
            fast = v;
            base.style.borderColor = ink(v ? T.onAlpha : T.line);
            onFast(v);
        };
        const release = ()=>{
            id = null;
            api.dir = null;
            setFast(false);
            knob.style.transform = '';
        };
        const move = (e)=>{
            const b = base.getBoundingClientRect();
            let x = (e.clientX - b.left - b.width / 2) / R, y = (e.clientY - b.top - b.height / 2) / R;
            const l = Math.hypot(x, y), k = l > 1 ? 1 / l : 1;
            knob.style.transform = `translate(${(x * k * R).toFixed(1)}px,${(y * k * R).toFixed(1)}px)`;
            if (l < S.dead) {
                api.dir = null;
                setFast(false);
                return;
            }
            x /= l;
            y /= l;
            const a = Math.atan2(y, x);
            if (!api.dir || Math.abs(Math.atan2(Math.sin(a - from), Math.cos(a - from))) > S.regrab * Math.PI / 180) {
                api.gen++;
                from = a;
            }
            api.dir = [
                x,
                y
            ];
            setFast(l > (fast ? S.fastOff : S.fastOn));
            say.style.opacity = 0;
        };
        pad.addEventListener('pointerdown', (e)=>{
            if (id !== null) return;
            id = e.pointerId;
            try {
                pad.setPointerCapture(id);
            } catch  {}
            e.preventDefault();
            move(e);
        });
        pad.addEventListener('pointermove', (e)=>{
            if (e.pointerId === id) move(e);
        });
        for (const n of [
            'pointerup',
            'pointercancel',
            'lostpointercapture'
        ])pad.addEventListener(n, (e)=>{
            if (e.pointerId === id) release();
        });
        addEventListener('blur', release);
        document.addEventListener('visibilitychange', ()=>{
            if (document.hidden) release();
        });
        const btns = T.buttons.map((q)=>{
            const e = disc(layer);
            e.dataset.act = q.id;
            e.setAttribute('role', 'button');
            css(e, {
                pointerEvents: 'auto',
                cursor: 'pointer',
                transition: 'opacity .25s'
            });
            let pid = null;
            const press = (v)=>{
                e.style.background = v ? ink(T.pressAlpha) : shade(T.fill);
            };
            e.addEventListener('pointerdown', (v)=>{
                pid = v.pointerId;
                press(true);
                v.preventDefault();
            });
            e.addEventListener('pointercancel', ()=>{
                pid = null;
                press(false);
            });
            e.addEventListener('pointerup', (v)=>{
                if (v.pointerId !== pid) return;
                pid = null;
                press(false);
                const b = e.getBoundingClientRect();
                if (Math.hypot(v.clientX - b.left - b.width / 2, v.clientY - b.top - b.height / 2) <= b.width * 0.6) act(q.id);
            });
            return {
                q,
                e,
                text: null,
                lit: null
            };
        });
        api.update = (s)=>{
            say.style.visibility = s.map[1] ? 'hidden' : '';
            for (const b of btns){
                const [lit, k] = s[b.q.id], text = b.q.text[k || 0];
                if (text !== b.text) {
                    b.text = text;
                    b.e.textContent = text;
                    b.e.setAttribute('aria-label', text.replace('\n', ''));
                }
                if (lit !== b.lit) {
                    b.lit = lit;
                    b.e.style.opacity = lit ? 1 : T.dim;
                    b.e.style.borderColor = ink(lit ? T.onAlpha : T.line);
                }
            }
        };
        api.lit = ()=>Object.fromEntries(btns.map((b)=>[
                    b.q.id,
                    [
                        b.lit,
                        b.text
                    ]
                ]));
        map.style.pointerEvents = 'auto';
        map.addEventListener('pointerup', ()=>act('map'));
        for (const b of picker.querySelectorAll('button'))css(b, {
            padding: T.pickPad,
            margin: '-10px 0',
            touchAction: 'manipulation'
        });
        const ar = map.width / map.height;
        const fit = ()=>{
            const k = Math.max(T.scale[0], Math.min(T.scale[1], Math.min(innerWidth, innerHeight) / T.scaleAt)), D = S.size * k, K = D * S.knob, B = T.button * k, g = T.gap * k, m = edge + T.margin * k, reach = S.reach * k;
            R = (D - K) / 2;
            css(pad, {
                left: '0',
                bottom: '0',
                width: `${m + D + reach}px`,
                height: `${m + D + reach}px`
            });
            css(base, {
                left: `${m}px`,
                bottom: `${m}px`,
                width: `${D}px`,
                height: `${D}px`
            });
            css(knob, {
                position: 'relative',
                width: `${K}px`,
                height: `${K}px`
            });
            css(say, {
                left: `${m}px`,
                width: `${D}px`,
                bottom: `${m + D + 6}px`,
                fontSize: `${T.font * k}px`
            });
            for (const { q, e } of btns)css(e, {
                width: `${B}px`,
                height: `${B}px`,
                right: `${m + q.at[0] * (B + g)}px`,
                bottom: `${m + q.at[1] * (B + g)}px`,
                fontSize: `${T.font * k}px`
            });
            const h = Math.min(innerHeight * 0.86, innerWidth * 0.94 / ar);
            css(map, {
                height: `${h}px`,
                width: `${h * ar}px`
            });
            const narrow = innerWidth < T.narrow;
            css(hud, {
                top: `${narrow ? edge + T.lineH * 1.5 : edge - 4}px`,
                whiteSpace: 'pre-line',
                maxWidth: narrow ? `${innerWidth - 2 * edge}px` : '56vw',
                lineHeight: `${T.lineH}px`
            });
        };
        addEventListener('resize', fit);
        fit();
        document.body.appendChild(layer);
    }
    if (matchMedia('(pointer: coarse)').matches) start();
    else addEventListener('pointerdown', function first(e) {
        if (e.pointerType !== 'touch') return;
        removeEventListener('pointerdown', first, true);
        start();
    }, true);
    return api;
}
