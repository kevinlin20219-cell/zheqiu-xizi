// 背景音乐（出口第 2 轮，用户：选一个主题背景音乐，体现江南水乡、秋色西湖；路过人文景点换成对应的主题乐段，比如雷峰塔换白娘子许仙）。
// 全部用 Web Audio 程序合成（不下载音频，旋律都是本项目自己写的五声音阶小曲，不引用现成曲目）。参数和曲谱在 src/config/sound.json music。
// 乐器：筝（拨弦：几个泛音各自衰减 + 起音轻微上滑 + 长音揉弦）、箫 / 笛（正弦 + 弱泛音 + 气声 + 延迟颤音）、二胡（锯齿波过滤 + 颤音 + 滑音）、
// 低鼓、木鱼。整体过一层程序生成的混响（水乡的空）。
// 曲谱（简谱）：1–7 音级（1 = key），' 高八度、, 低八度；时值 _ 半拍、= 四分之一拍、每个 - 加一拍、. 附点；0 休止；| 小节线（只为好读）。
// 每段曲子 voices：[{ inst, notes }]（同时起、各自循环到最长那条的长度），可选 arp：按每小节根音 bass 弹筝分解和弦；一遍完歇 gap 拍再起。
// 区域：zones 里每段曲子对应的地标；走进 r 以内换过去（离开 r × leave 才换回主题），两段之间交叉淡变 fade 秒。

const SEMI = { 1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11 };

export function parseScore(src, key, bpm) {   // → [[startBeat, beats, hz | 0]]，startBeat 从 0 起
  const out = []; let b = 0;
  for (const tok of src.split(/\s+/)) {
    if (!tok || tok === '|') continue;
    const m = /^([0-7])([',]*)([_=]*)(-*)(\.?)$/.exec(tok);
    if (!m) throw new Error(`曲谱记号认不出：${tok}`);
    let d = m[3] === '_' ? 0.5 : m[3] === '=' ? 0.25 : m[3] === '__' ? 0.25 : 1; d += m[4].length; if (m[5]) d *= 1.5;
    const oct = (m[2].match(/'/g) || []).length - (m[2].match(/,/g) || []).length;
    out.push([b, d, m[1] === '0' ? 0 : key * 2 ** ((SEMI[m[1]] + 12 * oct) / 12)]); b += d;
  }
  return { notes: out, beats: b, spb: 60 / bpm };
}

export function createMusic(SND, ambient, zones) {
  const M = SND.music, log = [];
  let ctx = null, out = null, wet = null, noise = null, on = M.on !== false, muted = false, cur = null, started = false, clock = 0;
  const pieces = new Map();   // id → { def, bus, voices, arp, t0, len, alive }

  const g = (v) => { const n = ctx.createGain(); n.gain.value = v; return n; };
  const osc = (type, f) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; return o; };
  const env = (gn, t, a, peak, hold, rel) => { gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(peak, t + a); if (hold > 0) gn.gain.setValueAtTime(peak, t + a + hold); gn.gain.setTargetAtTime(0, t + a + Math.max(0, hold), rel / 3); };
  function vibrato(param, f, t, rate, depth, delay) { const l = osc('sine', rate), d = g(0); l.connect(d); d.connect(param); d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(f * depth, t + delay + 0.3); l.start(t); return l; }

  const INST = {
    zheng(f, t, dur, vel, bus) {   // 筝：泛音各自衰减（高的衰得快）、起音从微高处落下、长音揉弦
      const Z = M.inst.zheng, end = t + Math.min(dur + Z.ring, Z.maxRing), sum = g(vel * Z.gain); sum.connect(bus);
      Z.partials.forEach(([k, a], i) => { const o = osc(i ? 'sine' : 'triangle', f * k), e = g(0); o.frequency.setValueAtTime(f * k * Z.pluckBend, t); o.frequency.exponentialRampToValueAtTime(f * k, t + 0.035);
        e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(a, t + 0.004); e.gain.setTargetAtTime(0, t + 0.004, Z.decay / (1 + i * Z.decayK));
        o.connect(e); e.connect(sum); if (dur > Z.rouAfter) vibrato(o.frequency, f * k, t + Z.rouAfter, Z.rou[0], Z.rou[1], 0).stop(end); o.start(t); o.stop(end); });
    },
    xiao(f, t, dur, vel, bus, o2 = M.inst.xiao) {   // 箫（o2 = 笛参数时就是笛）：正弦 + 弱泛音、气声、延迟颤音
      const X = o2, sec = dur, e = g(0), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = X.lp; e.connect(lp); lp.connect(bus);
      env(e, t, X.attack, vel * X.gain, Math.max(0, sec - X.attack - X.release * 0.5), X.release);
      const end = t + sec + X.release * 1.5;
      for (const [k, a] of X.partials) { const o = osc('sine', f * k), pa = g(a); o.connect(pa); pa.connect(e); vibrato(o.frequency, f * k, t, X.vib[0], X.vib[1], X.vib[2]).stop(end); o.start(t); o.stop(end); }
      const n = ctx.createBufferSource(); n.buffer = noise; n.loop = true; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 1.2; const ne = g(0);
      n.connect(bp); bp.connect(ne); ne.connect(bus); env(ne, t, X.attack * 0.6, vel * X.breath, Math.max(0, sec * 0.3), X.release); n.start(t, Math.random()); n.stop(end);
    },
    dizi(f, t, dur, vel, bus) { INST.xiao(f, t, dur, vel, bus, M.inst.dizi); },
    erhu(f, t, dur, vel, bus, from = 0) {   // 二胡：锯齿波 → 低通 → 共鸣峰；颤音；从上一个音滑过来
      const E = M.inst.erhu, o = osc('sawtooth', f), lp = ctx.createBiquadFilter(), pk = ctx.createBiquadFilter(), e = g(0), end = t + dur + E.release * 1.5;
      lp.type = 'lowpass'; lp.frequency.value = E.lp; pk.type = 'peaking'; pk.frequency.value = E.formant[0]; pk.Q.value = E.formant[1]; pk.gain.value = E.formant[2];
      if (from) { o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(f, t + E.slide); }
      o.connect(lp); lp.connect(pk); pk.connect(e); e.connect(bus); env(e, t, E.attack, vel * E.gain, Math.max(0, dur - E.attack - E.release * 0.5), E.release);
      vibrato(o.frequency, f, t, E.vib[0], E.vib[1], E.vib[2]).stop(end); o.start(t); o.stop(end);
    },
    drum(f, t, dur, vel, bus) { const D = M.inst.drum, o = osc('sine', D.hz[0]), e = g(0); o.frequency.setValueAtTime(D.hz[0], t); o.frequency.exponentialRampToValueAtTime(D.hz[1], t + D.decay); o.connect(e); e.connect(bus);
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vel * D.gain, t + 0.005); e.gain.setTargetAtTime(0, t + 0.005, D.decay / 3); o.start(t); o.stop(t + D.decay * 2); },
    muyu(f, t, dur, vel, bus) { const W = M.inst.muyu, n = ctx.createBufferSource(); n.buffer = noise; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = W.hz; bp.Q.value = W.q; const e = g(0);
      n.connect(bp); bp.connect(e); e.connect(bus); e.gain.setValueAtTime(vel * W.gain, t); e.gain.setTargetAtTime(0, t, W.decay / 3); n.start(t, Math.random()); n.stop(t + W.decay * 2); },
  };

  function build() {
    ctx = ambient.ctx; if (!ctx) return false;
    const sr = ctx.sampleRate, len = Math.round(sr * 2), nb = ctx.createBuffer(1, len, sr), d = nb.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; noise = nb;
    out = g(0); out.connect(ctx.destination); out.gain.setTargetAtTime(on && !muted ? M.gain : 0, ctx.currentTime, M.fadeIn / 3);
    const R = M.reverb, ir = ctx.createBuffer(2, Math.round(sr * R.sec), sr);   // 混响：两声道衰减噪声冲激
    for (let c = 0; c < 2; c++) { const ch = ir.getChannelData(c); for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ch.length, R.decay); }
    const cv = ctx.createConvolver(); cv.buffer = ir; wet = g(R.wet); wet.connect(cv); cv.connect(out);
    return true;
  }
  function piece(id) {
    if (pieces.has(id)) return pieces.get(id);
    const P = M.pieces[id], spb = 60 / P.bpm, key = M.key * 2 ** ((P.transpose || 0) / 12);
    const voices = P.voices.map((v) => ({ ...v, ...parseScore(v.notes, key * 2 ** ((v.oct || 0)), P.bpm), i: 0, rep: 0 }));
    const bars = P.arp ? P.arp.bass.trim().split(/\s+/).filter((t) => t !== '|').map((t) => parseScore(t, key / 2, P.bpm).notes[0][2]) : [];
    const len = Math.max(...voices.map((v) => v.beats), bars.length * P.meter) + (P.gap || 0);
    const bus = g(0); bus.connect(out); bus.connect(wet);
    const p = { id, P, spb, voices, bars, len, bus, t0: 0, ai: 0, rep: 0, alive: false };
    pieces.set(id, p); return p;
  }
  function begin(p, t) { p.t0 = t + 0.1; p.rep = 0; p.ai = 0; for (const v of p.voices) { v.i = 0; v.rep = 0; v.last = 0; } p.alive = true; }
  function schedule(p, until) {   // 把 until 之前该响的音排进去（循环：rep 遍后整段重头）
    for (const v of p.voices) for (;;) {
      if (v.i >= v.notes.length) { v.i = 0; v.rep++; }
      const [b, d, hz] = v.notes[v.i], t = p.t0 + (v.rep * p.len + b) * p.spb; if (t > until) break; v.i++;
      if (hz && t >= ctx.currentTime - 0.05) { { const args = [hz, t, d * p.spb * (v.legato || 0.95), v.vel ?? 1, p.bus]; if (v.inst === 'erhu') args.push(v.last); INST[v.inst](...args); } log.push({ t: clock, kind: 'note', piece: p.id, inst: v.inst }); }
      if (hz) v.last = hz;
    }
    if (p.bars.length) { const A = p.P.arp, step = A.step, per = p.P.meter / step, n = p.bars.length * per;
      for (;;) { const k = p.ai % n, rep = Math.floor(p.ai / n), bar = Math.floor(k / per), j = k % per, t = p.t0 + (rep * p.len + k * step) * p.spb; if (t > until) break; p.ai++;
        const root = p.bars[bar], deg = A.pattern[j % A.pattern.length]; if (deg == null || deg < 0) continue;
        const hz = root * 2 ** (([0, 2, 4, 7, 9][deg % 5] + 12 * Math.floor(deg / 5)) / 12);   // 五声音阶里往上数 deg 级
        if (t >= ctx.currentTime - 0.05) INST.zheng(hz, t, step * p.spb * 2, A.vel * (j === 0 ? 1 : 0.75), p.bus); } }
  }
  function switchTo(id) {
    if (id === cur) return; const t = ctx.currentTime, prev = cur && pieces.get(cur); cur = id;
    if (prev) { prev.bus.gain.cancelScheduledValues(t); prev.bus.gain.setTargetAtTime(0, t, M.fade / 3); prev.dying = t + M.fade * 1.5; }
    const p = piece(id); p.dying = 0; if (!p.alive) begin(p, t); p.bus.gain.cancelScheduledValues(t); p.bus.gain.setTargetAtTime(M.pieces[id].level ?? 1, t, M.fade / 3);
    log.push({ t: clock, kind: 'piece', id }); return M.pieces[id].name;
  }

  /** 每帧：x、z 主角位置；返回新换上的曲名（没换为 null） */
  function update(dt, x, z) {
    clock += dt; if (!started || !ctx) return null;
    let want = M.theme, best = Infinity;
    for (const zn of zones) { const d = Math.hypot(zn.x - x, zn.z - z), r = zn.piece === cur ? zn.r * M.leave : zn.r; if (d < r && d / zn.r < best) { best = d / zn.r; want = zn.piece; } }
    const name = want !== cur ? switchTo(want) : null;
    const until = ctx.currentTime + M.lookahead;
    for (const p of pieces.values()) { if (!p.alive) continue; if (p.dying && ctx.currentTime > p.dying) { p.alive = false; continue; } schedule(p, until); }
    return name;
  }
  function start() { if (started) return; if (!ctx && !build()) return; started = true; log.push({ t: clock, kind: 'start' }); }
  const level = () => (on && !muted ? M.gain : 0);
  function setMuted(m) { muted = m; if (ctx) out.gain.setTargetAtTime(level(), ctx.currentTime, 0.05); }
  function toggle() { on = !on; if (ctx) out.gain.setTargetAtTime(level(), ctx.currentTime, 0.3); log.push({ t: clock, kind: on ? 'on' : 'off' }); return on; }
  return { start, update, setMuted, toggle, log, get on() { return on; }, get current() { return cur; }, get started() { return started; } };
}
