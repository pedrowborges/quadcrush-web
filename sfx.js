// Quadcrush site: 8-bit sounds made with Web Audio (no files).
// Silent until the visitor's first click or key (browsers require it); the speaker button turns them off and on.
(() => {
  let ctx = null, on = true;
  try { on = localStorage.getItem("quadcrush-sound") !== "off"; } catch (e) {}
  const unlock = () => {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
  };
  addEventListener("pointerdown", unlock, { capture: true });
  addEventListener("keydown", unlock, { capture: true });

  function tone(freq, dur, { type = "square", vol = .05, freq2 = null, at = 0 } = {}) {
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (freq2) o.frequency.exponentialRampToValueAtTime(freq2, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + .02);
  }
  function noise(dur, vol = .08, at = 0) {
    const n = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    let v = 0; for (let i = 0; i < n; i++) { if (i % 6 === 0) v = Math.random() * 2 - 1; d[i] = v * (1 - i / n); }
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g).connect(ctx.destination); s.start(ctx.currentTime + at);
  }
  const seq = (notes, step, opts) => notes.forEach((f, i) => tone(f, step * .95, { ...opts, at: i * step }));
  const SCALE = [392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319, 1568];

  const SOUNDS = {
    link: (i = 0) => tone(SCALE[Math.min(i, SCALE.length - 1)], .09),
    back: () => tone(330, .06, { vol: .03 }),
    close: () => seq([784, 1047, 1319], .05),
    clear: () => { tone(300, .12, { freq2: 700 }); noise(.08, .03); },
    square: () => { noise(.35, .09); seq([523, 659, 784, 1047, 1319], .07, { vol: .06 }); },
    land: () => tone(120, .05, { type: "triangle", vol: .08 }),
    click: () => tone(440, .05, { vol: .04 }),
    blip: () => tone(1200, .03, { vol: .015 }),
    rip: () => { noise(.3, .1); tone(200, .3, { freq2: 900, vol: .03 }); },
    flip: () => tone(500, .08, { freq2: 900, vol: .04 }),
    epic: () => seq([659, 784, 988, 1319], .07),
    boss: () => { tone(110, .35, { type: "sawtooth", freq2: 60, vol: .07 }); noise(.12, .04); },
    hit: (i = 0) => { tone(150 + i * 45, .14, { freq2: 60, vol: .08 }); noise(.07, .07); },
    dare: () => seq([523, 523, 784, 1047], .08),
  };
  window.SFX = {
    play(name, arg) { if (on && ctx && ctx.state === "running" && SOUNDS[name]) SOUNDS[name](arg); },
    get on() { return on; },
    toggle() { on = !on; try { localStorage.setItem("quadcrush-sound", on ? "on" : "off"); } catch (e) {} return on; },
  };
})();
