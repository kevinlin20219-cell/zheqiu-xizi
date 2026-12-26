const rngOf = (seed)=>{
    let a = seed >>> 0;
    return ()=>{
        a = a + 0x6d2b79f5 >>> 0;
        let t = Math.imul(a ^ a >>> 15, 1 | a);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
};
const lerp = (a, b, t)=>a + (b - a) * t;
const pick = (r, v)=>Array.isArray(v) ? lerp(v[0], v[1], r()) : v;
export function createAmbient(SND, { seed = 4 } = {}) {
    const A = SND.ambient, B = SND.bell, r = rngOf(seed);
    let ctx = null, opened = false, master = null, muted = false, noiseBuf = null;
    const L = {};
    const log = [];
    let tSwell = {
        water: 0,
        wind: 0,
        city: 0,
        insects: 0
    }, tBird = 1.5, clock = 0;
    const biquad = (type, f, q = 0.7)=>{
        const b = ctx.createBiquadFilter();
        b.type = type;
        b.frequency.value = f;
        b.Q.value = q;
        return b;
    };
    const gain = (v)=>{
        const g = ctx.createGain();
        g.gain.value = v;
        return g;
    };
    const loop = ()=>{
        const s = ctx.createBufferSource();
        s.buffer = noiseBuf;
        s.loop = true;
        s.start(0, r() * noiseBuf.duration);
        return s;
    };
    function layer(name, chain) {
        const level = gain(0), swell = gain(1);
        let n = loop();
        for (const f of chain){
            n.connect(f);
            n = f;
        }
        n.connect(swell);
        swell.connect(level);
        level.connect(master);
        L[name] = {
            level,
            swell
        };
    }
    function build() {
        const sr = ctx.sampleRate, len = Math.round(sr * 3), nb = ctx.createBuffer(1, len, sr), d = nb.getChannelData(0), rn = rngOf(seed * 31 + 7);
        for(let i = 0; i < len; i++)d[i] = rn() * 2 - 1;
        noiseBuf = nb;
        master = gain(0);
        master.connect(ctx.destination);
        master.gain.setTargetAtTime(muted ? 0 : SND.master, ctx.currentTime, SND.fadeIn / 3);
        layer('water', [
            biquad('lowpass', A.water.lp),
            biquad('bandpass', A.water.bp[0], A.water.bp[1])
        ]);
        layer('wind', [
            biquad('bandpass', A.wind.bp[0], A.wind.bp[1])
        ]);
        layer('city', [
            biquad('lowpass', A.city.lp),
            biquad('bandpass', A.city.bp[0], A.city.bp[1])
        ]);
        layer('insects', [
            biquad('bandpass', A.insects.bp[0], A.insects.bp[1])
        ]);
        {
            const o = ctx.createOscillator(), dep = gain(A.insects.am[1] / 2);
            o.frequency.value = A.insects.am[0];
            o.connect(dep);
            dep.connect(L.insects.swell.gain);
            o.start();
            L.insects.swell.gain.value = 1 - A.insects.am[1] / 2;
        }
    }
    function make() {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        ctx = new AC();
        build();
        return true;
    }
    function prepare() {
        if (!ctx && make()) ctx.suspend();
    }
    function unlock() {
        if (!ctx && !make()) return null;
        if (!opened) {
            opened = true;
            log.push({
                t: clock,
                kind: 'start'
            });
        }
        if (ctx.state === 'suspended') ctx.resume();
        return ctx;
    }
    const live = ()=>ctx && ctx.state === 'running';
    function chirp(level) {
        const C = A.birds, n = Math.round(pick(r, C.notes)), f0 = pick(r, C.hz);
        let t = ctx.currentTime + 0.02;
        for(let i = 0; i < n; i++){
            const o = ctx.createOscillator(), v = ctx.createOscillator(), vd = gain(f0 * C.vib[1]), g = gain(0), dur = pick(r, C.dur), f = f0 * (1 + (r() - 0.5) * 0.25);
            o.type = 'sine';
            o.frequency.setValueAtTime(f * 0.86, t);
            o.frequency.exponentialRampToValueAtTime(f * 1.12, t + dur);
            v.frequency.value = C.vib[0];
            v.connect(vd);
            vd.connect(o.frequency);
            g.gain.setValueAtTime(0, t);
            g.gain.linearRampToValueAtTime(C.gain * level, t + 0.012);
            g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
            const p = ctx.createStereoPanner();
            p.pan.value = (r() - 0.5) * 0.8;
            o.connect(g);
            g.connect(p);
            p.connect(master);
            o.start(t);
            v.start(t);
            o.stop(t + dur + 0.05);
            v.stop(t + dur + 0.05);
            t += dur + 0.04 + r() * 0.08;
        }
        log.push({
            t: clock,
            kind: 'bird',
            n
        });
    }
    function magpie(level = 1) {
        log.push({
            t: clock,
            kind: 'magpie'
        });
        if (!live() || muted) return false;
        const O = SND.magpie, n = Math.round(pick(r, O.notes));
        let t = ctx.currentTime + 0.03;
        const bp = ctx.createBiquadFilter(), g = gain(0), p = ctx.createStereoPanner();
        bp.type = 'bandpass';
        bp.frequency.value = O.band;
        bp.Q.value = O.q;
        p.pan.value = (r() - 0.5) * 0.6;
        const o = ctx.createOscillator(), og = gain(1 - O.noise), ns = loop(), ng = gain(O.noise);
        o.type = 'sawtooth';
        o.connect(og);
        og.connect(bp);
        ns.connect(ng);
        ng.connect(bp);
        bp.connect(g);
        g.connect(p);
        p.connect(master);
        g.gain.setValueAtTime(0, t);
        for(let i = 0; i < n; i++){
            const d = pick(r, O.dur), f = pick(r, O.hz);
            o.frequency.setValueAtTime(f, t);
            o.frequency.exponentialRampToValueAtTime(f * O.drop, t + d);
            g.gain.setValueAtTime(0, t);
            g.gain.linearRampToValueAtTime(O.gain * level, t + d * 0.15);
            g.gain.exponentialRampToValueAtTime(O.gain * level * 0.3, t + d * 0.7);
            g.gain.linearRampToValueAtTime(0, t + d);
            t += d + pick(r, O.gap);
        }
        o.start(ctx.currentTime);
        o.stop(t + 0.1);
        ns.stop(t + 0.1);
        return true;
    }
    function bell() {
        log.push({
            t: clock,
            kind: 'bell'
        });
        if (!live()) return false;
        for(let k = 0; k < B.strikes; k++){
            const t0 = ctx.currentTime + 0.05 + k * B.gap;
            for (const [ratio, decay] of B.partials)for (const dt of [
                0,
                B.beat * ratio * 0.5
            ]){
                const o = ctx.createOscillator(), g = gain(0), amp = B.gain / B.partials.length / Math.sqrt(ratio);
                o.frequency.value = B.f0 * ratio + dt;
                g.gain.setValueAtTime(0, t0);
                g.gain.linearRampToValueAtTime(amp, t0 + B.strike);
                g.gain.exponentialRampToValueAtTime(1e-4, t0 + B.strike + decay);
                o.connect(g);
                g.connect(master);
                o.start(t0);
                o.stop(t0 + B.strike + decay + 0.1);
            }
        }
        return true;
    }
    function update(dt, mix, night) {
        clock += dt;
        if (!live()) return;
        const now = ctx.currentTime, X = A.xfade / 3, day = 1 - night;
        const set = (name, v)=>L[name].level.gain.setTargetAtTime(v, now, X);
        set('water', A.water.gain * mix.water);
        set('wind', A.wind.gain * mix.wind);
        set('city', A.city.gain * mix.city * lerp(1, 0.55, night));
        set('insects', A.insects.gain * Math.max(0, night - 0.3) / 0.7);
        for (const k of Object.keys(tSwell)){
            tSwell[k] -= dt;
            if (tSwell[k] > 0) continue;
            const C = A[k], per = k === 'water' ? C.swell : k === 'wind' ? C.gust : k === 'insects' ? [
                1.5,
                4
            ] : [
                2,
                5
            ];
            tSwell[k] = pick(r, per);
            if (k === 'insects') continue;
            const lo = k === 'wind' ? 1 - C.depth : k === 'city' ? 1 - C.murmur : 1 - C.lfo[1];
            L[k].swell.gain.setTargetAtTime(lerp(lo, 1, r()), now, tSwell[k] / 2.5);
        }
        tBird -= dt;
        if (tBird <= 0) {
            tBird = pick(r, A.birds.every);
            const lv = mix.birds * day;
            if (lv > 0.05 && r() < Math.min(1, lv)) chirp(Math.min(1, lv));
        }
    }
    function setMuted(m) {
        muted = m;
        log.push({
            t: clock,
            kind: m ? 'mute' : 'unmute'
        });
        if (ctx) master.gain.setTargetAtTime(m ? 0 : SND.master, ctx.currentTime, 0.05);
    }
    return {
        prepare,
        unlock,
        update,
        bell,
        magpie,
        setMuted,
        log,
        get ctx () {
            return ctx;
        },
        get muted () {
            return muted;
        },
        levels: ()=>Object.fromEntries(Object.entries(L).map(([k, v])=>[
                    k,
                    v.level.gain.value
                ]))
    };
}
