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
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur + 0.04);
  }

  function playClick() {
    playTone(520, 0.06, 0.09, 'triangle');
  }

  function playInspect() {
    playTone(392, 0.08, 0.25, 'sine', 0);
    playTone(523.25, 0.06, 0.32, 'sine', 0.06);
  }

  function playPickup() {
    playTone(587.33, 0.1, 0.22, 'triangle', 0);
    playTone(783.99, 0.11, 0.28, 'sine', 0.08);
    playTone(1046.5, 0.09, 0.42, 'sine', 0.16);
  }

  function playSuccess() {
    playTone(293.66, 0.12, 0.42, 'triangle', 0);
    playTone(369.99, 0.12, 0.45, 'triangle', 0.08);
    playTone(440.0, 0.13, 0.5, 'sine', 0.16);
    playTone(587.33, 0.14, 0.75, 'sine', 0.24);
  }

  function playError() {
    playTone(165, 0.16, 0.22, 'sawtooth', 0);
    playTone(130, 0.14, 0.32, 'triangle', 0.09);
  }

  function playDoorUnlock() {
    // Low mechanical bolt slide + metallic ring
    playTone(110, 0.18, 0.35, 'sawtooth', 0);
    playTone(92, 0.16, 0.4, 'square', 0.16);
    playTone(440, 0.11, 0.55, 'triangle', 0.36);
    playTone(659.25, 0.1, 0.65, 'sine', 0.46);
  }

  function playHint() {
    playTone(659.25, 0.07, 0.4, 'sine', 0);
    playTone(493.88, 0.07, 0.45, 'sine', 0.12);
  }

  function playTick() {
    playTone(880, 0.035, 0.055, 'square');
  }

  function playVictory() {
    const notes = [293.66, 369.99, 440.0, 587.33, 739.99, 880.0];
    notes.forEach((n, i) => {
      playTone(n, 0.13, 0.85, i % 2 === 0 ? 'triangle' : 'sine', i * 0.11);
    });
  }

  function playGameOver() {
    const notes = [196.0, 174.61, 146.83, 110.0];
    notes.forEach((n, i) => {
      playTone(n, 0.15, 0.9, 'sawtooth', i * 0.26);
    });
  }

  function toggle() {
    enabled = !enabled;
    if (enabled) {
      ensureContext();
      startAmbience();
      playClick();
    } else {
      stopAmbience();
    }
    return enabled;
  }

  function unlockAudio() {
    if (!enabled) return;
    ensureContext();
    startAmbience();
  }

  global.EscapeAudio = {
    isEnabled: () => enabled,
    toggle,
    unlockAudio,
    playClick,
    playInspect,
    playPickup,
    playSuccess,
    playError,
    playDoorUnlock,
    playHint,
    playTick,
    playVictory,
    playGameOver
  };
})(window);
