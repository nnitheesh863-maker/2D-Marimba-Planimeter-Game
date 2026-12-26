/* ==========================================================================
   Mystery Escape Room — Procedural Web Audio Music & SFX Engine
   ========================================================================== */

(function (global) {
  let ctx = null;
  let enabled = true;
  let ambientNodes = null;
  let ambientTimer = null;

  function ensureContext() {
    if (!ctx) {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function startAmbience() {
    if (!enabled || ambientNodes) return;
    const ac = ensureContext();
    if (!ac) return;

    const master = ac.createGain();
    master.gain.setValueAtTime(0.001, ac.currentTime);
    master.gain.linearRampToValueAtTime(0.055, ac.currentTime + 1.8);

    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(290, ac.currentTime);

    // Subtle dark D-minor drone
    const freqs = [73.42, 110.0, 130.81];
    const oscs = freqs.map((f, idx) => {
      const o = ac.createOscillator();
      o.type = idx === 0 ? 'sawtooth' : 'sine';
      o.frequency.setValueAtTime(f, ac.currentTime);
      o.detune.setValueAtTime((idx - 1) * 6, ac.currentTime);
      const g = ac.createGain();
      g.gain.setValueAtTime(idx === 0 ? 0.28 : 0.42, ac.currentTime);
      o.connect(g);
      g.connect(filter);
      o.start();
      return o;
    });

    filter.connect(master);
    master.connect(ac.destination);
    ambientNodes = { master, filter, oscs };

    // Occasional distant music-box chime for eerie suspense
    const melody = [293.66, 329.63, 349.23, 440.0, 261.63, 220.0];
    ambientTimer = setInterval(() => {
      if (!enabled || !ctx || ctx.state !== 'running') return;
      if (Math.random() > 0.55) return;
      const note = melody[Math.floor(Math.random() * melody.length)];
      playTone(note, 0.025, 1.9, 'sine');
    }, 4200);
  }

  function stopAmbience() {
    if (ambientTimer) {
      clearInterval(ambientTimer);
      ambientTimer = null;
    }
    if (ambientNodes && ctx) {
      const { master, oscs } = ambientNodes;
      try {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
        master.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
        setTimeout(() => {
          oscs.forEach(o => { try { o.stop(); } catch (_) {} });
          master.disconnect();
        }, 560);
      } catch (_) {}
    }
    ambientNodes = null;
  }

  function playTone(freq, vol = 0.14, dur = 0.35, type = 'sine', delay = 0) {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.015);
