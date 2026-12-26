/* ==========================================================================
   Mystery Escape Room — Main Game Engine, Timer, Inventory & Persistence
   ========================================================================== */

(function (global) {
  const SAVE_KEY = 'blackwood_escape_save_v1';
  const ROOMS = global.EscapeRooms;
  const AudioFX = global.EscapeAudio;
  const Puzzles = global.EscapePuzzles;

  const DEFAULT_STATE = () => ({
    currentLevel: 1,
    unlockedLevel: 1,
    completedLevels: [],
    score: 0,
    bestScore: 0,
    timeLeft: ROOMS[0].timeLimit,
    hintsUsed: 0,
    hintsLeft: 5,
    mistakes: 0,
    inventory: [],
    selectedItem: null,
    clues: [],
    solvedHotspots: [],
    flags: {
      l1_boxSolved: false,
      l2_booksFound: 0,
      l2_wordSolved: false,
      l3_seqSolved: false,
      l3_safeSolved: false,
      l4_memorySolved: false,
      l4_portraitSolved: false,
      l4_patternSolved: false,
      finalSeals: { clock: false, cipher: false, key: false }
    },
    hintTier: {}
  });

  let state = loadSave();
  let mode = 'menu'; // 'menu' | 'playing' | 'paused' | 'ended'
  let timerId = null;

  // ---------- DOM CACHE ----------
  const menuScreen = document.getElementById('menu-screen');
  const gameScreen = document.getElementById('game-screen');
  const sceneArt = document.getElementById('scene-art');
  const hotspotsLayer = document.getElementById('hotspots-layer');
  const roomCurtain = document.getElementById('room-curtain');
  const toastContainer = document.getElementById('toast-container');

  const interactionModal = document.getElementById('interaction-modal');
  const modalKicker = document.getElementById('modal-kicker');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalFeedback = document.getElementById('modal-feedback');
  const modalFooter = document.getElementById('modal-footer');

  const journalModal = document.getElementById('journal-modal');
  const helpModal = document.getElementById('help-modal');
  const pauseModal = document.getElementById('pause-modal');
  const victoryModal = document.getElementById('victory-modal');
  const gameoverModal = document.getElementById('gameover-modal');

  // ---------- PERSISTENCE ----------
  function loadSave() {
    try {
      const raw = global.localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const base = DEFAULT_STATE();
        return {
          ...base,
          ...parsed,
          flags: {
            ...base.flags,
            ...(parsed.flags || {}),
            finalSeals: {
              ...base.flags.finalSeals,
              ...((parsed.flags && parsed.flags.finalSeals) || {})
            }
          },
          completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
          inventory: Array.isArray(parsed.inventory) ? parsed.inventory : [],
          clues: Array.isArray(parsed.clues) ? parsed.clues : [],
          solvedHotspots: Array.isArray(parsed.solvedHotspots) ? parsed.solvedHotspots : []
        };
      }
    } catch (_) {}
    return DEFAULT_STATE();
  }

  function persist() {
    if (state.score > state.bestScore) state.bestScore = state.score;
    try {
      global.localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function resetAllProgress() {
    const prevBest = state.bestScore || 0;
    state = DEFAULT_STATE();
    state.bestScore = prevBest;
    persist();
    renderMenu();
    showToast('info', 'All manor progress has been reset.');
  }

  // ---------- AMBIENT DUST PARTICLES ----------
  function initDustCanvas() {
    const canvas = document.getElementById('dust-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reduce = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    const motes = Array.from({ length: 42 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.9 + Math.random() * 2.1,
      vx: (Math.random() - 0.5) * 0.012,
      vy: -0.008 - Math.random() * 0.016,
      alpha: 0.16 + Math.random() * 0.36
    }));

    function resize() {
      canvas.width = global.innerWidth;
      canvas.height = global.innerHeight;
    }
    resize();
    global.addEventListener('resize', resize);

    let last = performance.now();
    function step(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      motes.forEach(m => {
        m.x = (m.x + m.vx * dt + 1) % 1;
        m.y = (m.y + m.vy * dt + 1) % 1;
        ctx.fillStyle = `rgba(255, 224, 160, ${m.alpha})`;
        ctx.beginPath();
        ctx.arc(m.x * canvas.width, m.y * canvas.height, m.r, 0, Math.PI * 2);
        ctx.fill();
      });
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // ---------- HELPERS ----------
  function getRoom(level = state.currentLevel) {
    return ROOMS[Math.max(0, Math.min(ROOMS.length - 1, level - 1))];
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function showToast(type, message) {
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    toastContainer.appendChild(el);
    setTimeout(() => el.remove(), 3100);
  }

  function addClue(id, roomLabel, title, text) {
    if (state.clues.some(c => c.id === id)) return false;
    state.clues.push({ id, roomLabel, title, text });
    addScore(40);
    persist();
    updateHUD();
    showToast('info', `Clue recorded: ${title}`);
    return true;
  }

  function addItem(item) {
    if (state.inventory.some(i => i.id === item.id)) return false;
    state.inventory.push({ ...item, used: false });
    addScore(60);
    AudioFX.playPickup();
    persist();
    renderInventory();
    showToast('success', `Collected: ${item.icon} ${item.name}`);
    return true;
  }

  function hasItem(id) {
    return state.inventory.some(i => i.id === id);
  }

  function markItemUsed(id) {
    const item = state.inventory.find(i => i.id === id);
    if (item) item.used = true;
    if (state.selectedItem === id) state.selectedItem = null;
    persist();
    renderInventory();
  }

  function markSolved(hotspotId) {
    if (!state.solvedHotspots.includes(hotspotId)) {
      state.solvedHotspots.push(hotspotId);
      persist();
      renderHotspots();
    }
  }

  function addScore(points) {
    state.score = Math.max(0, state.score + points);
    if (state.score > state.bestScore) state.bestScore = state.score;
    updateHUD();
  }

  // ---------- MODAL UTILITIES ----------
  function closeAllModals() {
    [interactionModal, journalModal, helpModal, pauseModal].forEach(m => m.classList.add('hidden'));
    if (mode === 'paused') {
      mode = 'playing';
      startTimerLoop();
    }
  }

  function openModal({ kicker, title, bodyNode, footerButtons = [] }) {
    modalKicker.textContent = kicker;
    modalTitle.textContent = title;
    modalBody.innerHTML = '';
    if (typeof bodyNode === 'string') modalBody.innerHTML = bodyNode;
    else modalBody.appendChild(bodyNode);

    modalFeedback.className = 'modal-feedback hidden';
    modalFeedback.textContent = '';

    modalFooter.innerHTML = '';
    footerButtons.forEach(cfg => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = cfg.cls || 'btn btn-ghost';
      btn.textContent = cfg.label;
      btn.addEventListener('click', cfg.onClick);
      modalFooter.appendChild(btn);
    });

    interactionModal.classList.remove('hidden');
  }

  function setModalFeedback(type, message) {
    modalFeedback.className = `modal-feedback ${type}`;
    modalFeedback.textContent = message;
  }

  function makePuzzleApi(onSuccessExtra) {
    return {
      feedback: (type, msg) => {
        if (type === 'error') AudioFX.playError();
        setModalFeedback(type, msg);
      },
      registerMistake: () => {
        state.mistakes += 1;
        addScore(-15);
        persist();
      },
      ...(onSuccessExtra || {})
    };
  }

  // ---------- SOUND UI ----------
  function syncSoundButtons() {
    const on = AudioFX.isEnabled();
    const menuBtn = document.getElementById('menu-sound-btn');
    const hudBtn = document.getElementById('hud-sound-btn');
    menuBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    menuBtn.querySelector('.btn-icon').textContent = on ? '🔊' : '🔇';
    menuBtn.querySelector('.btn-label').textContent = on ? 'Sound: On' : 'Sound: Off';
    hudBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    hudBtn.textContent = on ? '🔊' : '🔇';
  }

  // ---------- TIMER ----------
  function stopTimerLoop() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startTimerLoop() {
    stopTimerLoop();
    timerId = setInterval(() => {
      if (mode !== 'playing') return;
      state.timeLeft -= 1;
      if (state.timeLeft <= 30 && state.timeLeft > 0) AudioFX.playTick();
      updateHUD();
