// Uncharted Waters: Legend of the Seven Seas - Web Audio Synthesizer
window.UW = window.UW || {};

UW.Audio = (function () {
  let ctx = null;
  let muted = false;

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function playTone(freq, dur, type = 'sine', vol = 0.08, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function playCoin() {
    playTone(1318.5, 0.12, 'triangle', 0.07, 0);
    playTone(1760.0, 0.18, 'triangle', 0.06, 0.06);
  }

  function playBell() {
    playTone(587.3, 0.65, 'sine', 0.09, 0);
    playTone(1174.6, 0.45, 'sine', 0.04, 0.02);
  }

  function playFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => playTone(n, 0.28, 'triangle', 0.08, i * 0.11));
  }

  function playCannon() {
    const c = ensureCtx();
    if (!c) return;
    const len = Math.floor(c.sampleRate * 0.35);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.08));
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(240, c.currentTime);
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.28, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.35);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  return { playCoin, playBell, playFanfare, playCannon, toggleMute, isMuted: () => muted };
})();
