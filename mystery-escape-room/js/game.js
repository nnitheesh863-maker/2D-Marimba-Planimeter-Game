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

      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        triggerGameOver();
      } else if (state.timeLeft % 5 === 0) {
        persist();
      }
    }, 1000);
  }

  // ---------- RENDER MENU ----------
  function renderMenu() {
    const strip = document.getElementById('menu-levels-strip');
    strip.innerHTML = '';

    ROOMS.forEach(room => {
      const unlocked = room.id <= state.unlockedLevel;
      const done = state.completedLevels.includes(room.id);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `menu-level-card ${done ? 'completed' : unlocked ? 'unlocked' : 'locked'}`;
      card.disabled = !unlocked;
      card.innerHTML = `
        <div class="ml-num"><span>LVL ${room.id}</span><span>${done ? '✓' : unlocked ? '▸' : '🔒'}</span></div>
        <div class="ml-name">${room.title}</div>
      `;
      card.addEventListener('click', () => {
        if (!unlocked) return;
        AudioFX.unlockAudio();
        AudioFX.playClick();
        enterGame(room.id);
      });
      strip.appendChild(card);
    });

    const hasProgress = state.unlockedLevel > 1 || state.completedLevels.length > 0 || state.clues.length > 0;
    const contBtn = document.getElementById('continue-game-btn');
    contBtn.classList.toggle('hidden', !hasProgress);
    document.getElementById('continue-level-num').textContent = String(state.currentLevel);

    document.getElementById('meta-progress').textContent = `${state.completedLevels.length} / ${ROOMS.length} Escaped`;
    document.getElementById('meta-best-score').textContent = String(state.bestScore);
    syncSoundButtons();
  }

  // ---------- RENDER GAMEPLAY ----------
  function updateHUD() {
    const room = getRoom();
    document.getElementById('hud-level-label').textContent = `LEVEL ${room.id} / ${ROOMS.length}`;
    document.getElementById('hud-room-name').textContent = room.title;
    document.getElementById('hud-timer').textContent = formatTime(state.timeLeft);
    document.getElementById('hud-timer-box').classList.toggle('warning', state.timeLeft <= 60);
    document.getElementById('hud-score').textContent = String(state.score);
    document.getElementById('hud-clues-count').textContent = `${state.clues.length}/5`;
    document.getElementById('hud-hints-left').textContent = String(state.hintsLeft);
    document.getElementById('objective-text').textContent = room.objective;
  }

  function renderInventory() {
    const slotsEl = document.getElementById('inventory-slots');
    slotsEl.innerHTML = '';

    if (state.inventory.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'inv-slot empty';
      empty.textContent = 'No items yet';
      slotsEl.appendChild(empty);
      document.getElementById('selected-item-hint').textContent = 'Collect keys & relics in the room';
      return;
    }

    state.inventory.forEach(item => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isSelected = state.selectedItem === item.id;
      btn.className = `inv-slot ${isSelected ? 'selected' : ''} ${item.used ? 'used' : ''}`;
      btn.innerHTML = `<span>${item.icon}</span><span>${item.name}</span>`;
      btn.title = item.desc || item.name;
      btn.addEventListener('click', () => {
        if (item.used) return;
        state.selectedItem = isSelected ? null : item.id;
        AudioFX.playClick();
        renderInventory();
      });
      slotsEl.appendChild(btn);
    });

    const active = state.inventory.find(i => i.id === state.selectedItem);
    document.getElementById('selected-item-hint').textContent = active
      ? `Equipped: ${active.icon} ${active.name}`
      : 'Click an item to equip it';
  }

  function renderLevelPills() {
    const pills = document.getElementById('hud-level-pills');
    pills.innerHTML = '';
    ROOMS.forEach(r => {
      const unlocked = r.id <= state.unlockedLevel;
      const done = state.completedLevels.includes(r.id);
      const active = r.id === state.currentLevel;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `lvl-pill ${active ? 'active' : ''} ${done ? 'completed' : ''} ${unlocked ? 'unlocked' : 'locked'}`;
      btn.disabled = !unlocked;
      btn.innerHTML = `<span>L${r.id}</span><span>${done ? '✓' : unlocked ? '•' : '🔒'}</span>`;
      btn.title = unlocked ? r.title : `Unlock Level ${r.id - 1} first`;
      btn.addEventListener('click', () => {
        if (!unlocked || r.id === state.currentLevel) return;
        AudioFX.playClick();
        loadRoom(r.id, true);
      });
      pills.appendChild(btn);
    });
  }

  function renderHotspots() {
    const room = getRoom();
    hotspotsLayer.innerHTML = '';
    room.hotspots.forEach(hs => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const solved = state.solvedHotspots.includes(hs.id);
      btn.className = `hotspot ${solved ? 'solved' : ''}`;
      btn.style.left = `${hs.x}%`;
      btn.style.top = `${hs.y}%`;
      btn.style.width = `${hs.w}%`;
      btn.style.height = `${hs.h}%`;
      btn.setAttribute('aria-label', hs.label);
      btn.innerHTML = `
        <span class="hotspot-label">${hs.label}${solved ? ' ✓' : ''}</span>
        <span class="hotspot-pin" aria-hidden="true">${solved ? '✓' : hs.icon}</span>
      `;
      btn.addEventListener('click', () => handleHotspot(hs));
      hotspotsLayer.appendChild(btn);
    });
  }

  function loadRoom(levelNum, withCurtain = true) {
    const room = getRoom(levelNum);
    state.currentLevel = room.id;
    state.timeLeft = room.timeLimit;
    persist();

    const applyScene = () => {
      sceneArt.innerHTML = room.svg;
      renderHotspots();
      renderInventory();
      renderLevelPills();
      updateHUD();
    };

    if (withCurtain) {
      document.getElementById('curtain-level').textContent = `LEVEL ${room.id} OF ${ROOMS.length}`;
      document.getElementById('curtain-title').textContent = room.title;
      document.getElementById('curtain-desc').textContent = room.subtitle;
      roomCurtain.classList.add('show');
      setTimeout(() => {
        applyScene();
        setTimeout(() => roomCurtain.classList.remove('show'), 520);
      }, 360);
    } else {
      applyScene();
    }
  }

  function enterGame(levelNum = state.currentLevel) {
    mode = 'playing';
    menuScreen.classList.remove('active');
    gameScreen.classList.add('active');
    victoryModal.classList.add('hidden');
    gameoverModal.classList.add('hidden');
    loadRoom(levelNum, true);
    startTimerLoop();
  }

  function returnToMenu() {
    mode = 'menu';
    stopTimerLoop();
    closeAllModals();
    victoryModal.classList.add('hidden');
    gameoverModal.classList.add('hidden');
    gameScreen.classList.remove('active');
    menuScreen.classList.add('active');
    renderMenu();
  }

  function completeLevel(levelNum) {
    AudioFX.playDoorUnlock();
    if (!state.completedLevels.includes(levelNum)) {
      state.completedLevels.push(levelNum);
      addScore(200 + Math.floor(state.timeLeft * 1.5));
    }
    if (levelNum < ROOMS.length) {
      state.unlockedLevel = Math.max(state.unlockedLevel, levelNum + 1);
      persist();
      showToast('success', `Level ${levelNum} cleared! Entering Level ${levelNum + 1}...`);
      setTimeout(() => loadRoom(levelNum + 1, true), 650);
    } else {
      triggerVictory();
    }
  }

  // ---------- HOTSPOT INTERACTIONS ----------
  function handleHotspot(hs) {
    if (mode !== 'playing') return;
    AudioFX.unlockAudio();

    switch (hs.id) {
      // ===== LEVEL 1: THE LOCKED ROOM =====
      case 'l1_clock': {
        AudioFX.playInspect();
        addClue('c_time', 'Level 1 • Parlor', 'Frozen Wall Clock', 'The antique hands are jammed rigidly at 3:15.');
        markSolved('l1_clock');
        openModal({
          kicker: 'CLUE DISCOVERED',
          title: 'Frozen Wall Clock',
          bodyNode: `<p>Thick dust coats the brass pendulum. Both hands are snapped permanently in place at <strong>3:15</strong>.</p><div class="clue-paper">"Remember this hour—every lock in Blackwood Manor obeys the moment time stopped: <strong>3 : 15</strong>."</div>`,
          footerButtons: [{ label: 'Close', cls: 'btn btn-primary', onClick: closeAllModals }]
        });
        break;
      }
      case 'l1_painting': {
        AudioFX.playInspect();
        markSolved('l1_painting');
        openModal({
          kicker: 'OBSERVATION',
          title: 'Oil Painting of the Manor',
          bodyNode: `<p>A faded landscape depicts Blackwood Manor beneath a crescent moon. Scratched into the gilded frame corner are the Roman numerals <strong>III</strong> and a tiny etched arrow pointing toward the writing desk.</p>`,
          footerButtons: [{ label: 'Back to Room', cls: 'btn btn-ghost', onClick: closeAllModals }]
        });
        break;
      }
      case 'l1_rug': {
        addItem({ id: 'wax_token', name: 'Wax Token', icon: '🪙', desc: 'A lucky manor crest coin found under the rug.' });
        markSolved('l1_rug');
        openModal({
          kicker: 'HIDDEN OBJECT FOUND',
          title: 'Beneath the Curled Rug',
          bodyNode: `<p>Peeling back the frayed crimson corner reveals a dusty <strong>Wax Token</strong> (+60 pts) and a scrap of linen reading:</p><div class="clue-paper">"The desk lockbox expects three digits from the silent clock on the wall."</div>`,
          footerButtons: [{ label: 'Pocket Token', cls: 'btn btn-primary', onClick: closeAllModals }]
        });
        break;
      }
      case 'l1_drawer': {
        AudioFX.playInspect();
        markSolved('l1_drawer');
        openModal({
          kicker: 'NOTE FOUND',
          title: 'Desk Drawer',
          bodyNode: `<p>Inside the rattling drawer lies a folded letter stained with candle wax:</p><div class="clue-paper">"I locked the spare Brass Key inside the desk box. Set its three dials to the hour the clock froze."</div>`,
          footerButtons: [{ label: 'Close', cls: 'btn btn-primary', onClick: closeAllModals }]
        });
        break;
      }
      case 'l1_lockbox': {
        if (state.flags.l1_boxSolved) {
          openModal({
            kicker: 'EMPTY BOX',
            title: 'Brass Lockbox',
            bodyNode: `<p>The box stands open. You already claimed the <strong>Brass Key</strong> inside.</p>`,
            footerButtons: [{ label: 'Close', cls: 'btn btn-ghost', onClick: closeAllModals }]
          });
          return;
        }
        const api = makePuzzleApi();
        const wrap = document.createElement('div');
        wrap.innerHTML = `<p>A heavy brass lockbox bolted to the desk. Set the <strong>3-digit combination</strong> from the room's clock clue to pop it open.</p>`;
        wrap.appendChild(Puzzles.createDialLock([0, 0, 0], code => {
          if (code === '315') {
            state.flags.l1_boxSolved = true;
            addItem({ id: 'brass_key', name: 'Brass Key', icon: '🔑', desc: 'Unlocks the main oak door in Level 1.' });
            markSolved('l1_lockbox');
            AudioFX.playSuccess();
            setModalFeedback('success', 'Click! The lid springs open and reveals the Brass Key! Equip it in your Inventory to unlock the oak door.');
            setTimeout(closeAllModals, 1400);
          } else {
            api.registerMistake();
            api.feedback('error', `Code ${code} didn't click. Check the frozen hands on the Wall Clock (H:MM).`);
          }
        }));
        openModal({
          kicker: 'COMBINATION LOCK',
          title: 'Brass Lockbox',
          bodyNode: wrap,
          footerButtons: [{ label: 'Close', cls: 'btn btn-ghost', onClick: closeAllModals }]
        });
        break;
      }
      case 'l1_door': {
        if (!hasItem('brass_key')) {
          AudioFX.playError();
          showToast('error', 'The oak door is locked! Find the hidden Brass Key first.');
          return;
        }
        if (state.selectedItem !== 'brass_key') {
          showToast('info', 'Equip the 🔑 Brass Key in your Inventory tray below, then click the door!');
          return;
        }
        markItemUsed('brass_key');
        markSolved('l1_door');
        completeLevel(1);
        break;
      }

      // ===== LEVEL 2: THE SECRET LIBRARY =====
      case 'l2_book_left':
      case 'l2_book_right':
      case 'l2_book_table': {
        if (state.solvedHotspots.includes(hs.id)) {
          showToast('info', 'You already collected this hidden volume.');
          return;
        }
        const meta = {
          l2_book_left: { id: 'book_1', name: 'Gilded Folio', icon: '📕', note: 'Scrambled letters inside cover: T • N • R' },
          l2_book_right: { id: 'book_2', name: 'Teal Grimoire', icon: '📗', note: 'Scrambled letters inside cover: A • E' },
          l2_book_table: { id: 'book_3', name: 'Violet Ledger', icon: '📘', note: 'Scrambled letters inside cover: L • N' }
        }[hs.id];
        state.flags.l2_booksFound += 1;
        addItem({ id: meta.id, name: meta.name, icon: meta.icon, desc: meta.note });
        markSolved(hs.id);
        openModal({
          kicker: `HIDDEN BOOK ${state.flags.l2_booksFound} / 3`,
          title: meta.name,
          bodyNode: `<p>You pull a glowing hidden book from its alcove!</p><div class="clue-paper">${meta.note}</div>${state.flags.l2_booksFound >= 3 ? '<p><strong>All 3 books found!</strong> Inspect the open <em>Cipher Tome</em> on the table to unscramble the word.</p>' : ''}`,
          footerButtons: [{ label: 'Keep Reading', cls: 'btn btn-primary', onClick: closeAllModals }]
        });
        break;
      }
      case 'l2_word_tome': {
        if (state.flags.l2_wordSolved) {
          openModal({
            kicker: 'CIPHER SOLVED',
            title: 'Cipher Tome',
            bodyNode: `<div class="clue-paper">Word: <strong>LANTERN</strong><br/>Secret Bookshelf Password: <strong>SHADE</strong></div>`,
            footerButtons: [{ label: 'Close', cls: 'btn btn-ghost', onClick: closeAllModals }]
          });
          return;
        }
        if (state.flags.l2_booksFound < 3) {
          showToast('info', `Find all 3 hidden books first (${state.flags.l2_booksFound}/3 found).`);
          return;
        }
        const api = makePuzzleApi({
          solveWord: () => {
            state.flags.l2_wordSolved = true;
            addClue('c_password', 'Level 2 • Library', 'Secret Password', 'LANTERN unlocked the hidden ledger revealing password: SHADE.');
            markSolved('l2_word_tome');
            AudioFX.playSuccess();
            addScore(150);
            openModal({
              kicker: 'SECRET REVEALED',
              title: 'Cipher Tome Unlocked!',
              bodyNode: `<p>The brass clasps spring open! Glowing ink reveals the secret password for the rotating bookshelf:</p><div class="clue-paper"><strong>SHADE</strong><br/><em>(Also saved to your Clue Journal for the Final Escape!)</em></div>`,
              footerButtons: [{ label: 'Use at Bookshelf', cls: 'btn btn-primary', onClick: closeAllModals }]
            });
          }
        });
        openModal({
          kicker: 'WORD ARRANGEMENT PUZZLE',
          title: 'The Cipher Tome',
          bodyNode: Puzzles.renderWordPuzzle(api),
          footerButtons: [{ label: 'Close', cls: 'btn btn-ghost', onClick: closeAllModals }]
        });
        break;
      }
      case 'l2_secret_door': {
        const api = makePuzzleApi();
        const wrap = document.createElement('div');
        wrap.innerHTML = `<p>The rotating bookcase bears a brass letter slot. Enter the <strong>secret password</strong> revealed by the Cipher Tome:</p>`;
        const row = document.createElement('div');
        row.className = 'puzzle-row';
        const inp = document.createElement('input');
        inp.className = 'puzzle-input';
        inp.placeholder = 'Enter password...';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-primary';
        btn.textContent = 'Unlock Passage';
        btn.addEventListener('click', () => {
          if (inp.value.trim().toUpperCase() === 'SHADE') {
            markSolved('l2_secret_door');
            closeAllModals();
            completeLevel(2);
          } else {
            api.registerMistake();
            api.feedback('error', state.flags.l2_wordSolved
              ? 'Not quite! Check your Clue Journal (J) for the exact 5-letter password.'
              : 'Collect the 3 hidden books and solve the Cipher Tome word puzzle to discover the password.');
          }
        });
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') btn.click(); });
        row.append(inp, btn);
        wrap.appendChild(row);
        openModal({
          kicker: 'PASSWORD LOCK',
          title: 'Rotating Bookshelf',
          bodyNode: wrap,
          footerButtons: [{ label: 'Close', cls: 'btn btn-ghost', onClick: closeAllModals }]
        });
        break;
      }

      // ===== LEVEL 3: THE DARK LABORATORY =====
      case 'l3_chalkboard': {
        if (state.flags.l3_seqSolved) {
          showToast('info', 'Voltage Sequence already stabilized (Answer: 42).');
          return;
        }
        const api = makePuzzleApi();
        const wrap = document.createElement('div');
        wrap.innerHTML = `
          <p>The generator terminal awaits the missing number to restore power to the laboratory door:</p>
          <div class="seq-pills">
            <span class="seq-pill">2</span><span class="seq-pill">6</span><span class="seq-pill">12</span>
            <span class="seq-pill">20</span><span class="seq-pill">30</span><span class="seq-pill missing">?</span>
          </div>
          <p style="font-size:13px;">Notice the gap between each pair: <strong>+4, +6, +8, +10...</strong></p>
        `;
        const row = document.createElement('div');
        row.className = 'puzzle-row';
        const inp = document.createElement('input');
        inp.type = 'number';
        inp.className = 'puzzle-input';
        inp.placeholder = 'Next number...';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-primary';
        btn.textContent = 'Energize Terminal';
        btn.addEventListener('click', () => {
          if (inp.value.trim() === '42') {
            state.flags.l3_seqSolved = true;
            addClue('c_seq', 'Level 3 • Laboratory', 'Voltage Sequence', 'Missing sequence value: 42 (2, 6, 12, 20, 30, 42).');
            markSolved('l3_chalkboard');
            addScore(130);
            AudioFX.playSuccess();
            setModalFeedback('success', 'Arcs of teal electricity surge! Terminal energized (42 saved to Clue Journal).');
            setTimeout(closeAllModals, 1200);
          } else {
            api.registerMistake();
            api.feedback('error', 'The dial sparks! Add +12 to 30 and try again.');
          }
        });
        row.append(inp, btn);
        wrap.appendChild(row);
        openModal({
          kicker: 'NUMBER SEQUENCE PUZZLE',
          title: 'Voltage Chalkboard Terminal',
          bodyNode: wrap,
          footerButtons: [{ label: 'Close', cls: 'btn btn-ghost', onClick: closeAllModals }]
        });
        break;
      }
      case 'l3_equations': {
        AudioFX.playInspect();
        markSolved('l3_equations');
        addClue('c_math', 'Level 3 • Laboratory', 'Reagent Safe Code', 'Crimson=4, Amber=7, Azure=9 → Combination 479.');
        openModal({
          kicker: 'MATHEMATICAL CLUE',
          title: 'Reagent Formula Board',
          bodyNode: `
            <p>Solve the flask equations in order <strong>Crimson → Amber → Azure</strong> for the 3-digit Brass Safe:</p>
            <div class="equation-board">
              <div>2 × Crimson = 8</div>
              <div>Crimson + Amber = 11</div>
              <div>Amber + 2 × Azure = 25</div>
            </div>
          `,
          footerButtons: [{ label: 'Got It', cls: 'btn btn-primary', onClick: closeAllModals }]
        });
        break;
      }
      case 'l3_flasks': {
        AudioFX.playInspect();
        markSolved('l3_flasks');
        openModal({
          kicker: 'OBSERVATION',
          title: 'Bubbling Reagent Flasks',
          bodyNode: `<p>Three glass flasks glow faintly from left to right: <strong>Crimson</strong>, <strong>Amber</strong>, and <strong>Azure</strong>. The same order unlocks the brass safe on the right.</p>`,
          footerButtons: [{ label: 'Close', cls: 'btn btn-ghost', onClick: closeAllModals }]
        });
        break;
      }
      case 'l3_safe': {
        if (state.flags.l3_safeSolved) {
          showToast('info', 'The Lab Safe is already unlocked (Code: 479).');
          return;
        }
        const api = makePuzzleApi();
        const wrap = document.createElement('div');
        wrap.innerHTML = `<p>Enter the <strong>3-digit code</strong> from the Reagent Formula Board (<strong>Crimson, Amber, Azure</strong>):</p>`;
        wrap.appendChild(Puzzles.createDialLock([0, 0, 0], code => {
          if (code === '479') {
            state.flags.l3_safeSolved = true;
            addItem({ id: 'lab_keycard', name: 'Brass Valve Key', icon: '🔧', desc: 'Unlocks the riveted steel laboratory door.' });
            markSolved('l3_safe');
            addScore(140);
            AudioFX.playSuccess();
            setModalFeedback('success', 'Safe opened! Claimed the Brass Valve Key. Equip it to unlock the steel door!');
            setTimeout(closeAllModals, 1300);
          } else {
            api.registerMistake();
            api.feedback('error', `Code ${code} jammed. Check: 2C=8, C+A=11, A+2Z=25.`);
          }
        }));
        openModal({
          kicker: 'MATH COMBINATION SAFE',
          title: '3-Digit Lab Safe',
          bodyNode: wrap,
          footerButtons: [{ label: 'Close', cls: 'btn btn-ghost', onClick: closeAllModals }]
        });
        break;
      }
      case 'l3_door': {
        if (!state.flags.l3_seqSolved) {
          AudioFX.playError();
          showToast('error', 'The magnetic bolt is dead! Solve the Sequence Chalkboard first.');
          return;
        }
        if (!hasItem('lab_keycard')) {
          AudioFX.playError();
          showToast('error', 'Unlock the 3-Digit Lab Safe to obtain the Brass Valve Key.');
          return;
        }
        if (state.selectedItem !== 'lab_keycard') {
          showToast('info', 'Equip the 🔧 Brass Valve Key from your Inventory, then click the door!');
          return;
        }
        markItemUsed('lab_keycard');
        markSolved('l3_door');
        completeLevel(3);
        break;
      }

      // ===== LEVEL 4: THE MYSTERY HALL =====
      case 'l4_hidden_relic': {
        addItem({ id: 'raven_feather', name: 'Raven Feather', icon: '🪶', desc: 'Hidden relic found beside the Mystery Hall sconce.' });
        markSolved('l4_hidden_relic');
        openModal({
          kicker: 'HIDDEN OBJECT FOUND',
          title: 'Sconce Alcove',
          bodyNode: `<p>Tucked behind the tall brass candlestick lies a silver-tipped <strong>Raven Feather</strong> (+60 pts) and a tiny ribbon noting:</p><div class="clue-paper">"Three trials guard the Final Key: Portrait, Mirror, and Pattern Pedestal."</div>`,
          footerButtons: [{ label: 'Collect', cls: 'btn btn-primary', onClick: closeAllModals }]
        });
        break;
      }
      case 'l4_portraits': {
        if (state.flags.l4_portraitSolved) {
          showToast('info', 'Moon Sigil already identified (☾ Crescent Moon).');
          return;
        }
        const api = makePuzzleApi({
          solvePortrait: () => {
            state.flags.l4_portraitSolved = true;
            addClue('c_sigil', 'Level 4 • Mystery Hall', 'True Manor Sigil', 'The Crescent Moon (☾) portrait revealed the true sigil of Blackwood Manor.');
            markSolved('l4_portraits');
            addScore(130);
            AudioFX.playSuccess();
            setModalFeedback('success', 'Correct! Behind the Crescent & Watch frame gleams the Moon Sigil (☾) — recorded in your Clue Journal!');
            setTimeout(closeAllModals, 1400);
          }
        });
        openModal({
          kicker: 'PICTURE IDENTIFICATION PUZZLE',
          title: 'Portrait Gallery',
          bodyNode: Puzzles.renderPortraitPuzzle(api),
          footerButtons: [{ label: 'Close', cls: 'btn btn-ghost', onClick: closeAllModals }]
        });
        break;
      }
      case 'l4_mirror': {
        if (state.flags.l4_memorySolved) {
          showToast('info', 'The Gilded Mirror memory seal is already awakened.');
          return;
        }
        const api = makePuzzleApi({
          solveMemory: () => {
            state.flags.l4_memorySolved = true;
            markSolved('l4_mirror');
            addScore(160);
            AudioFX.playSuccess();
            setModalFeedback('success', 'All 6 pairs matched! The mirror glass shimmers—now solve the Pattern Lock at the Key Pedestal.');
            setTimeout(closeAllModals, 1400);
          }
        });
        openModal({
          kicker: 'MEMORY MATCHING PUZZLE',
          title: 'Gilded Mirror',
          bodyNode: Puzzles.renderMemoryPuzzle(api),
          footerButtons: [{ label: 'Close', cls: 'btn btn-ghost', onClick: closeAllModals }]
        });
        break;
      }
      case 'l4_pedestal': {
        if (state.flags.l4_patternSolved) {
          showToast('info', 'You already claimed the Final Master Key!');
          return;
        }
        if (!state.flags.l4_memorySolved || !state.flags.l4_portraitSolved) {
          showToast('info', 'Solve the Portrait Gallery and Gilded Mirror puzzles first to unlock the Pattern Lock!');
          return;
        }
        const api = makePuzzleApi({
          solvePattern: () => {
            state.flags.l4_patternSolved = true;
            addItem({ id: 'final_key', name: 'Final Master Key', icon: '🗝️', desc: 'The ornate key to Blackwood Manor’s Grand Exit Gate.' });
            markSolved('l4_pedestal');
            addScore(180);
            AudioFX.playSuccess();
            setModalFeedback('success', 'The glass dome rises! You claimed the Final Master Key! Equip it to open the Hallway Arch.');
            setTimeout(closeAllModals, 1500);
          }
        });
        openModal({
          kicker: 'PATTERN RECOGNITION PUZZLE',
          title: 'Key Pedestal Lock',
          bodyNode: Puzzles.renderPatternPuzzle(api),
          footerButtons: [{ label: 'Close', cls: 'btn btn-ghost', onClick: closeAllModals }]
        });
        break;
      }
      case 'l4_door': {
        if (!hasItem('final_key')) {
          AudioFX.playError();
          showToast('error', 'The arch is sealed! Claim the Final Master Key from the pedestal.');
          return;
        }
        if (state.selectedItem !== 'final_key') {
          showToast('info', 'Equip the 🗝️ Final Master Key in your Inventory, then click the Hallway Arch!');
          return;
        }
        markSolved('l4_door');
        completeLevel(4);
        break;
      }

      // ===== LEVEL 5: THE FINAL ESCAPE =====
      case 'l5_altar': {
        openJournal();
        break;
      }
      case 'l5_exit_gate': {
        const api = makePuzzleApi({
          updateFinalSeal: sealName => {
            state.flags.finalSeals[sealName] = true;
            AudioFX.playSuccess();
            addScore(150);
            persist();
            const allOpen = Object.values(state.flags.finalSeals).every(Boolean);
            if (allOpen) {
              markSolved('l5_exit_gate');
              closeAllModals();
              completeLevel(5);
            } else {
              // Re-render modal to reflect newly opened seal
              openFinalGateModal();
            }
          }
        });
        openModal({
          kicker: 'THE FINAL ESCAPE',
          title: 'Grand 3-Seal Exit Gate',
          bodyNode: Puzzles.renderFinalGate(state, api),
          footerButtons: [
            { label: '📓 Open Clue Journal', cls: 'btn btn-ghost', onClick: () => { closeAllModals(); openJournal(); } },
            { label: 'Close', cls: 'btn btn-ghost', onClick: closeAllModals }
          ]
        });
        break;
      }
    }
  }

  function openFinalGateModal() {
    handleHotspot({ id: 'l5_exit_gate' });
  }

  // ---------- CLUE JOURNAL ----------
  function openJournal() {
    AudioFX.playInspect();
    const list = document.getElementById('journal-entries');
    list.innerHTML = '';
    if (state.clues.length === 0) {
      list.innerHTML = `<div class="journal-empty">No clues recorded yet. Click glowing objects inside the manor to discover clues!</div>`;
    } else {
      state.clues.forEach(c => {
        const card = document.createElement('div');
        card.className = 'journal-card';
        card.innerHTML = `<div class="j-room">${c.roomLabel}</div><h4>${c.title}</h4><p>${c.text}</p>`;
        list.appendChild(card);
      });
    }
    journalModal.classList.remove('hidden');
  }

  // ---------- HINTS ----------
  function triggerHint() {
    if (mode !== 'playing') return;
    if (state.hintsLeft <= 0) {
      showToast('error', 'No hints remaining! Review your Clue Journal (J).');
      return;
    }
    const room = getRoom();
    const tier = state.hintTier[room.id] || 0;
    const text = room.hints[Math.min(tier, room.hints.length - 1)];
    state.hintTier[room.id] = Math.min(tier + 1, room.hints.length - 1);
    state.hintsUsed += 1;
    state.hintsLeft -= 1;
    addScore(-40);
    AudioFX.playHint();
    persist();
    updateHUD();

    openModal({
      kicker: `MANOR WHISPER • HINT ${tier + 1}`,
      title: `${room.title} Hint`,
      bodyNode: `<div class="clue-paper">${text}</div><p style="font-size:12.5px;">Using a hint costs 40 points. Remaining hints: <strong>${state.hintsLeft}</strong></p>`,
      footerButtons: [{ label: 'Back to Escape', cls: 'btn btn-primary', onClick: closeAllModals }]
    });
  }

  // ---------- PAUSE / VICTORY / GAME OVER ----------
  function togglePause() {
    if (mode === 'playing') {
      mode = 'paused';
      stopTimerLoop();
      pauseModal.classList.remove('hidden');
    } else if (mode === 'paused') {
      mode = 'playing';
      pauseModal.classList.add('hidden');
      startTimerLoop();
    }
  }

  function calcRank() {
    if (state.score >= 1650 && state.hintsUsed <= 1) return 'S • Master Sleuth';
    if (state.score >= 1200) return 'A • Keen Investigator';
    if (state.score >= 800) return 'B • Brave Escapee';
    return 'C • Survivor';
  }

  function triggerVictory() {
    mode = 'ended';
    stopTimerLoop();
    persist();
    AudioFX.playVictory();

    const statsEl = document.getElementById('victory-stats');
    statsEl.innerHTML = `
      <div class="stat-tile"><span>Final Score</span><strong>${state.score}</strong></div>
      <div class="stat-tile"><span>Escape Rank</span><strong>${calcRank()}</strong></div>
      <div class="stat-tile"><span>Time Left</span><strong>${formatTime(state.timeLeft)}</strong></div>
      <div class="stat-tile"><span>Hints / Mistakes</span><strong>${state.hintsUsed} / ${state.mistakes}</strong></div>
    `;
    victoryModal.classList.remove('hidden');
  }

  function triggerGameOver() {
    mode = 'ended';
    stopTimerLoop();
    persist();
    AudioFX.playGameOver();

    const statsEl = document.getElementById('gameover-stats');
    statsEl.innerHTML = `
      <div class="stat-tile"><span>Reached Level</span><strong>${state.currentLevel} / 5</strong></div>
      <div class="stat-tile"><span>Score</span><strong>${state.score}</strong></div>
      <div class="stat-tile"><span>Clues Found</span><strong>${state.clues.length}</strong></div>
      <div class="stat-tile"><span>Mistakes</span><strong>${state.mistakes}</strong></div>
    `;
    gameoverModal.classList.remove('hidden');
  }

  function restartCurrentLevel() {
    const level = state.currentLevel;
    // Clear solved flags belonging strictly to the active room so it replays cleanly
    const prefix = `l${level}_`;
    state.solvedHotspots = state.solvedHotspots.filter(id => !id.startsWith(prefix));
    if (level === 1) {
      state.flags.l1_boxSolved = false;
      state.inventory = state.inventory.filter(i => i.id !== 'brass_key' && i.id !== 'wax_token');
    } else if (level === 2) {
      state.flags.l2_booksFound = 0;
      state.flags.l2_wordSolved = false;
      state.inventory = state.inventory.filter(i => !i.id.startsWith('book_'));
    } else if (level === 3) {
      state.flags.l3_seqSolved = false;
      state.flags.l3_safeSolved = false;
      state.inventory = state.inventory.filter(i => i.id !== 'lab_keycard');
    } else if (level === 4) {
      state.flags.l4_memorySolved = false;
      state.flags.l4_portraitSolved = false;
      state.flags.l4_patternSolved = false;
      state.inventory = state.inventory.filter(i => i.id !== 'final_key' && i.id !== 'raven_feather');
    } else if (level === 5) {
      state.flags.finalSeals = { clock: false, cipher: false, key: false };
    }
    state.selectedItem = null;
    closeAllModals();
    gameoverModal.classList.add('hidden');
    mode = 'playing';
    loadRoom(level, true);
    startTimerLoop();
    showToast('info', `Restarted Level ${level}.`);
  }

  // ---------- EVENT BINDINGS ----------
  document.getElementById('start-game-btn').addEventListener('click', () => {
    AudioFX.unlockAudio();
    AudioFX.playClick();
    enterGame(1);
  });
  document.getElementById('continue-game-btn').addEventListener('click', () => {
    AudioFX.unlockAudio();
    AudioFX.playClick();
    enterGame(state.currentLevel);
  });
  document.getElementById('how-to-play-btn').addEventListener('click', () => {
    AudioFX.unlockAudio();
    helpModal.classList.remove('hidden');
  });
  document.getElementById('help-close-btn').addEventListener('click', () => helpModal.classList.add('hidden'));
  document.getElementById('help-start-btn').addEventListener('click', () => {
    helpModal.classList.add('hidden');
    AudioFX.unlockAudio();
    enterGame(state.currentLevel);
  });
  document.getElementById('menu-sound-btn').addEventListener('click', () => { AudioFX.toggle(); syncSoundButtons(); });
  document.getElementById('hud-sound-btn').addEventListener('click', () => { AudioFX.toggle(); syncSoundButtons(); });
  document.getElementById('menu-reset-btn').addEventListener('click', () => {
    if (global.confirm('Reset all saved escape room progress and clues?')) resetAllProgress();
  });

  document.getElementById('hud-menu-btn').addEventListener('click', returnToMenu);
  document.getElementById('hud-hint-btn').addEventListener('click', triggerHint);
  document.getElementById('hud-journal-btn').addEventListener('click', openJournal);
  document.getElementById('journal-close-btn').addEventListener('click', () => journalModal.classList.add('hidden'));
  document.getElementById('modal-close-btn').addEventListener('click', closeAllModals);
  document.getElementById('hud-pause-btn').addEventListener('click', togglePause);
  document.getElementById('resume-btn').addEventListener('click', togglePause);
  document.getElementById('pause-restart-btn').addEventListener('click', restartCurrentLevel);
  document.getElementById('pause-menu-btn').addEventListener('click', returnToMenu);
  document.getElementById('hud-restart-btn').addEventListener('click', restartCurrentLevel);

  document.getElementById('victory-replay-btn').addEventListener('click', () => {
    resetAllProgress();
    enterGame(1);
  });
  document.getElementById('victory-menu-btn').addEventListener('click', returnToMenu);
  document.getElementById('gameover-retry-btn').addEventListener('click', restartCurrentLevel);
  document.getElementById('gameover-menu-btn').addEventListener('click', returnToMenu);

  // Close modal when clicking backdrop
  [interactionModal, journalModal, helpModal].forEach(backdrop => {
    backdrop.addEventListener('click', e => {
      if (e.target === backdrop) backdrop.classList.add('hidden');
    });
  });

  // Keyboard shortcuts
  global.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
      if (e.key === 'Escape') closeAllModals();
      return;
    }
    if (e.key === 'm' || e.key === 'M') {
      AudioFX.toggle();
      syncSoundButtons();
      return;
    }
    if (mode === 'menu') return;
    if (e.key === 'Escape') {
      if (!interactionModal.classList.contains('hidden')) closeAllModals();
      else if (!journalModal.classList.contains('hidden')) journalModal.classList.add('hidden');
      else if (!helpModal.classList.contains('hidden')) helpModal.classList.add('hidden');
      else togglePause();
    } else if ((e.key === 'h' || e.key === 'H') && mode === 'playing') {
      triggerHint();
    } else if ((e.key === 'j' || e.key === 'J') && mode === 'playing') {
      openJournal();
    }
  });

  // ---------- INIT ----------
  initDustCanvas();
  renderMenu();
})(window);
