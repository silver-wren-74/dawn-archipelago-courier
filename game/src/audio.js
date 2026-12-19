// Procedural engine hum and mission chimes — no audio files, no network.
export function makeAudio() {
  let ctx = null, osc = null, gain = null, muted = false;
  function ensure() {
    if (ctx) { ctx.resume(); return; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      osc = ctx.createOscillator(); osc.type = 'sawtooth';
      const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
      gain = ctx.createGain(); gain.gain.value = 0;
      osc.connect(filter).connect(gain).connect(ctx.destination); osc.start();
    } catch { ctx = null; }
  }
  return {
    start: ensure,
    engine(throttle, speed, flying) {
      if (!ctx || !osc) return;
      osc.frequency.value = 52 + throttle * 74 + speed * 0.12;
      gain.gain.value = muted || !flying ? 0 : 0.028 + throttle * 0.03;
    },
    chime(good = true) {
      if (!ctx || muted) return;
      const notes = good ? [784, 1047] : [330, 247];
      notes.forEach((freq, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = freq;
        g.gain.setValueAtTime(0.12, ctx.currentTime + i * 0.14);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.14 + 0.4);
        o.connect(g).connect(ctx.destination);
        o.start(ctx.currentTime + i * 0.14); o.stop(ctx.currentTime + i * 0.14 + 0.45);
      });
    },
    toggleMute() { muted = !muted; return muted; },
  };
}
