/* ==========================================================================
   G1700: Marimba Planimeter — Web Audio Marimba & Acoustic FX Synthesizer
   ========================================================================== */

(function (global) {
  let audioCtx = null;
  let muted = false;

  // C major pentatonic spread across two+ octaves so grid steps feel melodic rather than dissonant
  const SCALE = [
    261.63, 293.66, 329.63, 392.00, 440.00,
    523.25, 587.33, 659.25, 783.99, 880.00,
    1046.50, 1174.66, 1318.51
  ];

  function ensureAudio() {
    if (!audioCtx) {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }

  /**
   * Synthesizes a rosewood marimba bar strike using a warm sine fundamental
   * paired with a quick-decaying 4x triangle harmonic overtone.
   */
  function playMarimba(freq, vol = 0.22, dur = 0.48) {
    if (muted || !audioCtx || !Number.isFinite(freq) || freq <= 0) return;
    const safeVol = Math.max(0.002, Math.min(0.6, vol));
    const safeDur = Math.max(0.05, Math.min(2.0, dur));
    const now = audioCtx.currentTime;

    const osc1 = audioCtx.createOscillator();
    const g1 = audioCtx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    g1.gain.setValueAtTime(0.001, now);
    g1.gain.linearRampToValueAtTime(safeVol, now + 0.008);
    g1.gain.exponentialRampToValueAtTime(0.0008, now + safeDur);

    // 4th harmonic overtone for warm wooden marimba timbre
    const osc2 = audioCtx.createOscillator();
    const g2 = audioCtx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 4, now);
    g2.gain.setValueAtTime(0.001, now);
    g2.gain.linearRampToValueAtTime(safeVol * 0.2, now + 0.004);
    g2.gain.exponentialRampToValueAtTime(0.0005, now + 0.08);

    osc1.connect(g1);
    g1.connect(audioCtx.destination);
    osc2.connect(g2);
    g2.connect(audioCtx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + safeDur + 0.04);
    osc2.stop(now + 0.1);
  }

  function playChord(freqs, staggerMs = 55) {
    freqs.forEach((f, idx) => {
      setTimeout(() => {
        playMarimba(f, 0.2, 0.65);
        if (idx === freqs.length - 1) playMarimba(f * 2, 0.08, 0.45);
      }, idx * staggerMs);
    });
  }

  function playDampenerThud() {
    if (muted || !audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const g = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.22);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, now);
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(filter);
    filter.connect(g);
    g.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  function playBeatPulse(isOffBeat) {
    if (muted || !audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = isOffBeat ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(isOffBeat ? 210 : 440, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(isOffBeat ? 0.055 : 0.028, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.07);
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  function playUndo() {
    playMarimba(SCALE[2], 0.13, 0.18);
  }

  function playReset() {
    playChord([SCALE[3], SCALE[0]], 45);
  }

  function toggleMute() {
    ensureAudio();
    muted = !muted;
    return muted;
  }

  global.MarimbaAudio = {
    SCALE,
    ensureAudio,
    playMarimba,
    playChord,
    playDampenerThud,
    playBeatPulse,
    playUndo,
    playReset,
    toggleMute,
    isMuted: () => muted
  };
})(window);
