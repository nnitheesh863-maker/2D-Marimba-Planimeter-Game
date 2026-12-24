/* ==========================================================================
   G1700: Marimba Planimeter — 2D Gameplay Engine & 5-Level Progression Lock
   ========================================================================== */

(function (global) {
  const hasGSAP = typeof global.gsap !== 'undefined';
  const AudioFX = global.MarimbaAudio;
  const { LEVELS, isLevelUnlocked, loadProgress, saveProgress, resetProgress } = global.MarimbaLevels;
  const Guide = global.MarimbaGuide;

  const loadingScreen = document.getElementById('loading-screen');
  const landingScreen = document.getElementById('landing-screen');
  const gameScreen = document.getElementById('game-screen');
  const loaderFill = document.getElementById('loader-fill');
  const loaderPct = document.getElementById('loader-pct');
  const loaderStatus = document.getElementById('loader-status');
  const canvasFrame = document.getElementById('canvas-frame');
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const gameOverlay = document.getElementById('game-overlay');

  const COLS = 14;
  const ROWS = 8;
  const CELL = 48;
  const LOGICAL_W = 960;
  const LOGICAL_H = 540;
  const GX = (LOGICAL_W - COLS * CELL) / 2;
  const GY = 88;
  let canvasDpr = 1;

  function applyCanvasDPR() {
    canvasDpr = Math.min(global.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_W * canvasDpr;
    canvas.height = LOGICAL_H * canvasDpr;
  }
  applyCanvasDPR();
  global.addEventListener('resize', applyCanvasDPR);
  const BAR_COLORS = ['#ff3b6b', '#ff8c42', '#ffd166', '#00f5d4', '#38bdf8', '#a855f7', '#ff5d73', '#ffd166'];

  let progress = loadProgress();
  let lastHudKey = '';

  const state = {
    active: false,
    paused: false,
    levelIdx: 0,
    score: 0,
    resonance: 3,
    maxResonance: 3,
    showArrows: true,
    penDown: true,
    cursor: { x: 4, y: 2 },
    visualPos: { x: 4, y: 2 },
    wheelAngle: 0,
    path: [],
    lockedTerritories: [],
    barGlows: Array.from({ length: ROWS }, () => Array(COLS).fill(0)),
    particles: [],
    ripples: [],
    motes: Array.from({ length: 28 }, (_, i) => ({
      x: Math.random() * LOGICAL_W,
      y: Math.random() * LOGICAL_H,
      r: 1 + (i % 3) * 0.8,
      spd: 8 + (i % 5) * 4,
      phase: i * 0.7
    })),
    tidePhase: 'CALM',
    tideTimer: 7.0,
    tideDriftMeter: 0,
    beatTimer: 0,
    beatInterval: 0.62,
    beatStep: 0,
    offBeatActive: false,
    invulnTimer: 0,
    feedbackMsg: '',
    feedbackColor: '#ffd166',
    feedbackTimer: 0,
    dragging: false,
    elapsed: 0
  };

  // ---------------- POLYGON & PLANIMETER GEOMETRY ----------------
  // Shoelace formula returns exact integer grid squares for axis-aligned boundary loops
  function computePolygonArea(pts) {
    if (!pts || pts.length < 3) return 0;
    let sum = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      sum += a.x * b.y - b.x * a.y;
    }
    return Math.abs(sum) / 2;
  }

  // Half-integer node coordinates ensure horizontal ray-casting never grazes grid vertices
  function pointInPoly(px, py, pts) {
    if (!pts || pts.length < 3) return false;
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i].x, yi = pts[i].y;
      const xj = pts[j].x, yj = pts[j].y;
      const intersect = ((yi > py) !== (yj > py)) &&
        (px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-12) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function getLevel() {
    return LEVELS[state.levelIdx];
  }

  // ---------------- LANDING: 5-LEVEL SELECTOR (CURRENT SHOWN, OTHERS BLOCKED) ----------------
  function renderLevelGrid() {
    const gridEl = document.getElementById('levels-grid');
    const currentLvlObj = LEVELS[progress.currentLevel - 1] || LEVELS[0];

    // Update hero summary stats & primary CTA
    document.getElementById('hero-current-badge').textContent = `Level ${currentLvlObj.id} / ${LEVELS.length}`;
    document.getElementById('hero-cleared-badge').textContent = `${progress.cleared.length} / ${LEVELS.length}`;
    document.getElementById('play-current-btn').textContent = `▶ Play Level ${currentLvlObj.id}: ${currentLvlObj.name}`;

    gridEl.innerHTML = '';

    LEVELS.forEach((lvl, idx) => {
      const isCurrent = lvl.id === progress.currentLevel;
      const isCleared = progress.cleared.includes(lvl.id) && !isCurrent;
      const isBlocked = !isLevelUnlocked(lvl.id, progress);

      const card = document.createElement('button');
      card.type = 'button';
      card.className = `level-card ${isCurrent ? 'is-current' : isCleared ? 'is-cleared' : 'is-blocked'}`;
      card.setAttribute('aria-disabled', isBlocked ? 'true' : 'false');

      const badgeClass = isCurrent ? 'current' : isCleared ? 'cleared' : 'blocked';
      const badgeText = isCurrent ? 'CURRENT' : isCleared ? '✓ CLEARED' : '🔒 BLOCKED';

      card.innerHTML = `
        <div class="level-card-top">
          <span class="level-num">LVL 0${lvl.id}</span>
          <span class="level-badge ${badgeClass}">${badgeText}</span>
        </div>
        <div>
          <div class="level-name">${isBlocked ? 'Sealed Amphitheater' : lvl.name}</div>
          <div class="level-meta">${isBlocked ? 'Locked behind prior stage' : lvl.summary}</div>
        </div>
        ${isBlocked ? `
          <div class="level-block-shield">
            <span class="shield-icon">🔒</span>
            <span class="shield-label">BLOCKED</span>
            <span class="shield-sub">Clear Level ${lvl.id - 1} to unlock</span>
          </div>
        ` : ''}
      `;

      card.addEventListener('click', () => {
        AudioFX.ensureAudio();
        if (isBlocked) {
          AudioFX.playDampenerThud();
          if (hasGSAP) {
            global.gsap.fromTo(card, { x: -5 }, { x: 0, duration: 0.3, ease: 'elastic.out(1.2, 0.3)' });
          }
          return;
        }
        startGame(idx);
      });

      gridEl.appendChild(card);
    });
  }

  // ---------------- 3D LOADING -> 3D LANDING CHOREOGRAPHY ----------------
  function runLoadingSequence() {
    const progressObj = { val: 0 };
    const milestones = [
      { at: 15, text: 'Igniting neon marimba resonators...' },
      { at: 45, text: 'Calibrating brass planimeter wheel...' },
      { at: 75, text: 'Syncing Ebb & Flood tidal harmonics...' },
      { at: 95, text: 'Preparing 5 Amphitheater Levels...' }
    ];
    let mIdx = 0;

    if (hasGSAP) {
      const tl = global.gsap.timeline();
      tl.fromTo('#loader-card', { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55, ease: 'power3.out' });
      tl.to(progressObj, {
        val: 100,
        duration: 2.0,
        ease: 'power2.inOut',
        onUpdate: () => {
          const p = Math.round(progressObj.val);
          loaderPct.textContent = p + '%';
          loaderFill.style.width = p + '%';
          if (mIdx < milestones.length && p >= milestones[mIdx].at) {
            loaderStatus.textContent = milestones[mIdx].text;
            if (global.__strikeThreeBar) global.__strikeThreeBar(mIdx * 4 + 2);
            mIdx++;
          }
        },
        onComplete: transitionToLanding
      });
    } else {
      loaderPct.textContent = '100%';
      loaderFill.style.width = '100%';
      setTimeout(transitionToLanding, 650);
    }
  }

  function transitionToLanding() {
    renderLevelGrid();
    if (global.__setThreeMode) global.__setThreeMode('landing');

    landingScreen.classList.remove('hidden-layer');

    const reduceMotion = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (hasGSAP && !reduceMotion) {
      const tl = global.gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.to(loadingScreen, {
        autoAlpha: 0,
        duration: 0.45,
        onComplete: () => {
          loadingScreen.classList.add('hidden-layer');
        }
      })
        .fromTo(landingScreen, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45 }, '<0.1')
        .fromTo('#hero-card', { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55 }, '<0.08')
        .fromTo('.level-card', { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45, stagger: 0.05 }, '<0.12');
    } else {
      loadingScreen.classList.add('hidden-layer');
      loadingScreen.style.opacity = '';
      loadingScreen.style.visibility = '';
      landingScreen.style.opacity = '1';
      landingScreen.style.visibility = 'visible';
    }
  }

  // ---------------- GAMEPLAY LIFECYCLE ----------------
  function setFeedback(msg, color = '#ffd166', dur = 2.2) {
    state.feedbackMsg = msg;
    state.feedbackColor = color;
    state.feedbackTimer = dur;
  }

  function spawnParticles(px, py, color, count = 16) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 145;
      state.particles.push({
        x: px,
        y: py,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2 + Math.random() * 3.5,
        color,
        life: 1
      });
    }
  }

  function triggerShake() {
    if (hasGSAP) {
      global.gsap.fromTo(canvasFrame, { x: -7 }, { x: 0, duration: 0.34, ease: 'elastic.out(1.2, 0.3)' });
    }
  }

  function hideOverlay() {
    gameOverlay.classList.add('hidden-layer');
  }

  function showOverlay(title, desc, stats, buttons) {
    state.paused = true;
    document.getElementById('ov-title').textContent = title;
    document.getElementById('ov-desc').innerHTML = desc;
    document.getElementById('ov-stats').innerHTML = stats.map(s => `<span class="stat-pill">${s}</span>`).join('');

    const actEl = document.getElementById('ov-actions');
    actEl.innerHTML = '';
    buttons.forEach(b => {
      const btn = document.createElement('button');
      btn.className = b.cls || 'btn-primary';
      btn.textContent = b.label;
      btn.addEventListener('click', b.onClick);
      actEl.appendChild(btn);
    });

    gameOverlay.classList.remove('hidden-layer');
    if (hasGSAP) {
      global.gsap.fromTo(gameOverlay, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 });
      global.gsap.fromTo('#overlay-box', { scale: 0.9, y: 16, autoAlpha: 0 }, { scale: 1, y: 0, autoAlpha: 1, duration: 0.32, ease: 'back.out(1.5)' });
    }
  }

  function loadLevel(levelIdx, resetScore = false) {
    state.levelIdx = levelIdx;
    if (resetScore) state.score = 0;

    const lvl = getLevel();
    state.resonance = state.maxResonance;
    state.cursor = { x: lvl.spawn.x, y: lvl.spawn.y };
    state.visualPos = { x: lvl.spawn.x, y: lvl.spawn.y };
    state.penDown = true;
    state.path = [{ x: lvl.spawn.x, y: lvl.spawn.y }];
    state.lockedTerritories = [];
    state.barGlows = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    state.particles = [];
    state.ripples = [];
    state.wheelAngle = 0;
    state.dragging = false;
    state.tidePhase = lvl.tideActive ? 'FLOOD' : 'CALM';
    state.tideTimer = lvl.tideInterval;
    state.tideDriftMeter = 0;
    state.beatTimer = 0;
    state.beatStep = 0;
    state.offBeatActive = false;
    state.invulnTimer = 0;
    state.paused = false;
    state.active = true;

    hideOverlay();
    setFeedback(
      lvl.tideActive
        ? `Level ${lvl.id}: Enclose ${lvl.targetArea} sq.u. — watch Ebb/Flood tides & off-beat dampeners!`
        : `Level ${lvl.id}: Trace around all ${lvl.nodes.length} brass nodes to enclose ${lvl.targetArea} sq.u.!`,
      '#00f5d4',
      3.0
    );
    updateHUD();
  }

  function startGame(levelIdx) {
    AudioFX.ensureAudio();
    if (global.__setThreeMode) global.__setThreeMode('paused');

    landingScreen.classList.add('hidden-layer');
    gameScreen.classList.remove('hidden-layer');

    if (hasGSAP) {
      global.gsap.fromTo(gameScreen, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, ease: 'power2.out' });
    } else {
      gameScreen.style.opacity = 1;
      gameScreen.style.visibility = 'visible';
    }

    loadLevel(levelIdx, true);
    AudioFX.playChord([AudioFX.SCALE[0], AudioFX.SCALE[2], AudioFX.SCALE[3], AudioFX.SCALE[5]], 60);
  }

  function returnToLanding() {
    state.active = false;
    state.paused = false;
    state.dragging = false;
    gameScreen.classList.add('hidden-layer');
    landingScreen.classList.remove('hidden-layer');
    renderLevelGrid();
    if (global.__setThreeMode) global.__setThreeMode('landing');
    if (hasGSAP) {
      global.gsap.fromTo(landingScreen, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.42 });
    }
  }

  // ---------------- TRACING & EVALUATION ----------------
  function playGridPitch(vx, vy) {
    const idx = (vx + (ROWS - vy)) % AudioFX.SCALE.length;
    AudioFX.playMarimba(AudioFX.SCALE[idx], 0.22, 0.42);
    const cx = Math.min(COLS - 1, Math.max(0, vx));
    const cy = Math.min(ROWS - 1, Math.max(0, vy));
    state.barGlows[cy][cx] = 1;
    state.ripples.push({
      x: GX + vx * CELL,
      y: GY + vy * CELL,
      r: 8,
      color: BAR_COLORS[(cy + cx) % BAR_COLORS.length],
      life: 1
    });
  }

  function togglePen() {
    state.penDown = !state.penDown;
    if (state.penDown) {
      state.path = [{ x: state.cursor.x, y: state.cursor.y }];
      setFeedback('Trace Pen DOWN — Anchor set!', '#00f5d4', 1.4);
    } else {
      state.path = [];
      setFeedback('Trace Pen UP — Reposition freely (Space to anchor)', '#cbb6c8', 1.5);
    }
    AudioFX.playMarimba(AudioFX.SCALE[state.penDown ? 7 : 3], 0.14, 0.22);
    updateHUD();
  }

  function undoStep() {
    if (!state.active || state.paused || state.path.length <= 1) return;
    state.path.pop();
    const top = state.path[state.path.length - 1];
    state.cursor.x = top.x;
    state.cursor.y = top.y;
    if (hasGSAP) {
      global.gsap.to(state.visualPos, { x: top.x, y: top.y, duration: 0.085, ease: 'power2.out', overwrite: 'auto' });
    } else {
      state.visualPos.x = top.x;
      state.visualPos.y = top.y;
    }
    AudioFX.playUndo();
    updateHUD();
  }

  function stepCursor(dx, dy, fromTide = false) {
    if (!state.active || state.paused) return;
    const nx = Math.max(0, Math.min(COLS, state.cursor.x + dx));
    const ny = Math.max(0, Math.min(ROWS, state.cursor.y + dy));
    if (nx === state.cursor.x && ny === state.cursor.y) return;

    if (!fromTide) state.tideDriftMeter = Math.max(0, state.tideDriftMeter - 0.35);

    state.cursor.x = nx;
    state.cursor.y = ny;
    state.wheelAngle += (dx !== 0 ? dx : dy) * 0.85;
    playGridPitch(nx, ny);

    if (hasGSAP) {
      global.gsap.to(state.visualPos, { x: nx, y: ny, duration: 0.085, ease: 'power2.out', overwrite: 'auto' });
    } else {
      state.visualPos.x = nx;
      state.visualPos.y = ny;
    }

    if (!state.penDown) {
      updateHUD();
      return;
    }

    if (state.path.length === 0) {
      state.path.push({ x: nx, y: ny });
      updateHUD();
      return;
    }

    // Stepping onto the immediate previous vertex cleanly backtracks one step instead of self-intersecting
    if (state.path.length >= 2) {
      const prev = state.path[state.path.length - 2];
      if (prev.x === nx && prev.y === ny) {
        state.path.pop();
        updateHUD();
        return;
      }
    }

    // Returning to the start anchor with at least 4 vertices closes the polygon for calibration
    const start = state.path[0];
    if (nx === start.x && ny === start.y && state.path.length >= 4) {
      evaluateClosedLoop();
      return;
    }

    const hitIdx = state.path.findIndex(p => p.x === nx && p.y === ny);
    if (hitIdx > 0) {
      setFeedback('Trace crossed itself — trimmed loop back!', '#f4a261', 1.4);
      state.path = state.path.slice(0, hitIdx + 1);
      updateHUD();
      return;
    }

    state.path.push({ x: nx, y: ny });
    updateHUD();
  }

  function evaluateClosedLoop() {
    const lvl = getLevel();
    const poly = state.path;
    const area = computePolygonArea(poly);
    const enclosedNodes = lvl.nodes.filter(n => pointInPoly(n.x, n.y, poly)).length;

    if (enclosedNodes < lvl.nodes.length) {
      AudioFX.playDampenerThud();
      setFeedback(`Only ${enclosedNodes}/${lvl.nodes.length} nodes enclosed! Surround ALL brass nodes.`, '#ff85a3', 2.4);
      state.path = [{ x: state.cursor.x, y: state.cursor.y }];
      updateHUD();
      return;
    }

    if (area !== lvl.targetArea) {
      AudioFX.playDampenerThud();
      setFeedback(`Enclosed ${area} sq.u. — need exact ${lvl.targetArea} sq.u.!`, '#f4a261', 2.4);
      state.path = [{ x: state.cursor.x, y: state.cursor.y }];
      updateHUD();
      return;
    }

    // EXACT AREA ENCLOSED — UNLOCK NEXT LEVEL
    state.lockedTerritories.push([...poly]);
    const pts = (lvl.tideActive ? 650 : 450) + state.resonance * 50;
    state.score += pts;

    if (!progress.cleared.includes(lvl.id)) {
      progress.cleared.push(lvl.id);
    }
    if (lvl.id >= progress.currentLevel && lvl.id < LEVELS.length) {
      progress.currentLevel = lvl.id + 1;
    }
    saveProgress(progress);

    AudioFX.playChord([AudioFX.SCALE[0], AudioFX.SCALE[2], AudioFX.SCALE[3], AudioFX.SCALE[5], AudioFX.SCALE[7]], 65);
    spawnParticles(GX + state.cursor.x * CELL, GY + state.cursor.y * CELL, '#4ade80', 26);
    spawnParticles(GX + state.cursor.x * CELL, GY + state.cursor.y * CELL, '#00f5d4', 20);
    updateHUD();

    if (state.levelIdx + 1 < LEVELS.length) {
      const nextLvl = LEVELS[state.levelIdx + 1];
      showOverlay(
        `✨ Level ${lvl.id} Cleared!`,
        `Exact <b>${lvl.targetArea} sq.u.</b> calibrated! <b>Level ${nextLvl.id}: ${nextLvl.name}</b> is now unlocked.`,
        [`+${pts} pts`, `Score: ${state.score}`],
        [
          {
            label: `▶ Next: Level ${nextLvl.id}`,
            onClick: () => loadLevel(state.levelIdx + 1, false)
          },
          {
            label: '🏠 3D Menu',
            cls: 'btn-ghost',
            onClick: returnToLanding
          }
        ]
      );
    } else {
      showOverlay(
        '🏆 All 5 Amphitheater Levels Mastered!',
        'You conquered every mallet-pitch planimeter stage across calm intros, reversing Ebb & Flood tides, and off-beat acoustic dampeners!',
        [`Final Score: ${state.score}`, `5 / 5 Cleared`],
        [
          {
            label: '▶ Replay Level 5',
            onClick: () => loadLevel(4, false)
          },
          {
            label: '🏠 3D Menu',
            cls: 'btn-secondary',
            onClick: returnToLanding
          }
        ]
      );
    }
  }

  function updateHUD() {
    const lvl = getLevel();
    const liveArea = state.path.length >= 3 ? computePolygonArea(state.path) : 0;
    const enclosed = state.path.length >= 3
      ? lvl.nodes.filter(n => pointInPoly(n.x, n.y, state.path)).length
      : 0;
    const tideDisplay = lvl.tideActive ? `${state.tidePhase}:${state.tideTimer.toFixed(1)}` : 'CALM';
    const hudKey = `${lvl.id}|${liveArea}|${enclosed}|${tideDisplay}|${state.offBeatActive}|${state.resonance}|${state.score}`;
    if (hudKey === lastHudKey) return;
    lastHudKey = hudKey;

    document.getElementById('hud-stage').textContent = `Level ${lvl.id}/${LEVELS.length} • ${lvl.name}`;

    const areaBadge = document.getElementById('hud-area');
    areaBadge.textContent = `Area: ${liveArea} / ${lvl.targetArea} sq.u.`;
    areaBadge.className = 'hud-badge ' + (liveArea === lvl.targetArea && enclosed === lvl.nodes.length ? 'emerald' : '');

    const nodeBadge = document.getElementById('hud-nodes');
    nodeBadge.textContent = `Nodes: ${enclosed} / ${lvl.nodes.length}`;
    nodeBadge.className = 'hud-badge ' + (enclosed === lvl.nodes.length ? 'emerald' : '');

    const tideBadge = document.getElementById('hud-tide');
    if (!lvl.tideActive) {
      tideBadge.textContent = '🌊 Tide: CALM';
    } else {
      const arrow = state.tidePhase === 'FLOOD' ? '▶' : '◀';
      tideBadge.textContent = `🌊 ${state.tidePhase} ${arrow} ${state.tideTimer.toFixed(1)}s`;
    }

    const dampBadge = document.getElementById('hud-dampener');
    if (!lvl.dampenersActive) {
      dampBadge.textContent = '🥁 Dampeners: OFF';
      dampBadge.className = 'hud-badge';
    } else {
      dampBadge.textContent = state.offBeatActive ? '🥁 OFF-BEAT: ACTIVE!' : '🥁 Beat: Telegraph';
      dampBadge.className = 'hud-badge ' + (state.offBeatActive ? 'crimson' : '');
    }

    document.getElementById('hud-res').textContent = `♥ ${state.resonance}/${state.maxResonance}`;
    document.getElementById('hud-score').textContent = `★ ${state.score}`;
  }

  // ---------------- INPUT HANDLING ----------------
  function pointerToVertex(evt) {
    const rect = canvas.getBoundingClientRect();
    const px = ((evt.clientX - rect.left) / rect.width) * LOGICAL_W;
    const py = ((evt.clientY - rect.top) / rect.height) * LOGICAL_H;
    return {
      vx: Math.max(0, Math.min(COLS, Math.round((px - GX) / CELL))),
      vy: Math.max(0, Math.min(ROWS, Math.round((py - GY) / CELL)))
    };
  }

  function walkTowardVertex(tx, ty) {
    let guard = 24;
    while ((state.cursor.x !== tx || state.cursor.y !== ty) && guard-- > 0) {
      if (state.paused || !state.active) break;
      const beforeLen = state.path.length;
      const dx = tx - state.cursor.x;
      const dy = ty - state.cursor.y;
      if (Math.abs(dx) >= Math.abs(dy) && dx !== 0) stepCursor(Math.sign(dx), 0);
      else if (dy !== 0) stepCursor(0, Math.sign(dy));
      // Stop walking if the step just closed or reset a loop
      if (state.paused || (beforeLen >= 4 && state.path.length <= 1)) break;
    }
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (!state.active || state.paused) return;
    AudioFX.ensureAudio();
    state.dragging = true;
    const { vx, vy } = pointerToVertex(e);
    if (!state.penDown) {
      state.penDown = true;
      state.cursor = { x: vx, y: vy };
      state.visualPos = { x: vx, y: vy };
      state.path = [{ x: vx, y: vy }];
      playGridPitch(vx, vy);
      updateHUD();
    } else if (Math.abs(vx - state.cursor.x) + Math.abs(vy - state.cursor.y) <= 16) {
      walkTowardVertex(vx, vy);
    }
  });

  global.addEventListener('pointermove', (e) => {
    if (!state.dragging || !state.active || state.paused) return;
    const { vx, vy } = pointerToVertex(e);
    if (vx !== state.cursor.x || vy !== state.cursor.y) walkTowardVertex(vx, vy);
  });

  global.addEventListener('pointerup', () => {
    state.dragging = false;
  });

  global.addEventListener('keydown', (e) => {
    if (Guide.handleKey(e.code)) return;
    if (e.code === 'KeyH') { Guide.open(0); return; }
    if (!state.active) return;
    if (e.code === 'KeyR') { AudioFX.ensureAudio(); loadLevel(state.levelIdx, false); return; }
    if (e.code === 'Escape') { returnToLanding(); return; }
    if (state.paused) {
      if (e.code === 'Enter' && !gameOverlay.classList.contains('hidden-layer')) {
        const primaryBtn = document.querySelector('#ov-actions button');
        if (primaryBtn) primaryBtn.click();
      }
      return;
    }

    AudioFX.ensureAudio();
    if (['ArrowUp', 'KeyW'].includes(e.code)) { e.preventDefault(); stepCursor(0, -1); }
    else if (['ArrowDown', 'KeyS'].includes(e.code)) { e.preventDefault(); stepCursor(0, 1); }
    else if (['ArrowLeft', 'KeyA'].includes(e.code)) { e.preventDefault(); stepCursor(-1, 0); }
    else if (['ArrowRight', 'KeyD'].includes(e.code)) { e.preventDefault(); stepCursor(1, 0); }
    else if (e.code === 'Space') { e.preventDefault(); togglePen(); }
    else if (e.code === 'Backspace') { e.preventDefault(); undoStep(); }
  });

  // UI Event Bindings
  function syncMuteUI() {
    const m = AudioFX.isMuted();
    const landingMute = document.getElementById('landing-mute-btn');
    const hudMute = document.getElementById('hud-mute-btn');
    landingMute.textContent = m ? '🔇 Sound OFF' : '🔊 Sound ON';
    landingMute.setAttribute('aria-pressed', m ? 'true' : 'false');
    hudMute.textContent = m ? '🔇 Muted' : '🔊 Sound';
    hudMute.setAttribute('aria-pressed', m ? 'true' : 'false');
  }

  document.getElementById('landing-mute-btn').addEventListener('click', () => { AudioFX.toggleMute(); syncMuteUI(); });
  document.getElementById('hud-mute-btn').addEventListener('click', () => { AudioFX.toggleMute(); syncMuteUI(); });

  document.getElementById('play-current-btn').addEventListener('click', () => startGame(progress.currentLevel - 1));
  document.getElementById('open-guide-btn').addEventListener('click', () => Guide.open(0));
  document.getElementById('landing-guide-btn').addEventListener('click', () => Guide.open(0));
  document.getElementById('hud-guide-btn').addEventListener('click', () => Guide.open(0));

  document.getElementById('reset-progress-btn').addEventListener('click', () => {
    AudioFX.ensureAudio();
    progress = resetProgress();
    state.score = 0;
    renderLevelGrid();
    AudioFX.playReset();
  });

  document.getElementById('hud-restart-btn').addEventListener('click', () => {
    AudioFX.ensureAudio();
    loadLevel(state.levelIdx, false);
  });
  document.getElementById('hud-menu-btn').addEventListener('click', returnToLanding);
  document.getElementById('hud-arrows-btn').addEventListener('click', () => {
    state.showArrows = !state.showArrows;
    const arrowsBtn = document.getElementById('hud-arrows-btn');
    arrowsBtn.textContent = state.showArrows ? '➜ Arrows: ON' : '➜ Arrows: OFF';
    arrowsBtn.setAttribute('aria-pressed', state.showArrows ? 'true' : 'false');
  });

  document.getElementById('t-up').addEventListener('click', () => { AudioFX.ensureAudio(); stepCursor(0, -1); });
  document.getElementById('t-down').addEventListener('click', () => { AudioFX.ensureAudio(); stepCursor(0, 1); });
  document.getElementById('t-left').addEventListener('click', () => { AudioFX.ensureAudio(); stepCursor(-1, 0); });
  document.getElementById('t-right').addEventListener('click', () => { AudioFX.ensureAudio(); stepCursor(1, 0); });
  document.getElementById('t-undo').addEventListener('click', () => { AudioFX.ensureAudio(); undoStep(); });
  document.getElementById('t-pen').addEventListener('click', () => { AudioFX.ensureAudio(); togglePen(); });

  Guide.init(() => {
    if (gameScreen.classList.contains('hidden-layer')) startGame(progress.currentLevel - 1);
  });

  // ---------------- UPDATE & CANVAS RENDER LOOP ----------------
  let lastTime = performance.now();

  function getDampenerWorldPos(d) {
    const offset = d.range ? Math.sin(state.elapsed * d.speed + (d.phase || 0)) * d.range : 0;
    const gx = d.axis === 'x' ? d.cx + offset : d.cx;
    const gy = d.axis === 'y' ? d.cy + offset : d.cy;
    return { gx, gy, px: GX + gx * CELL, py: GY + gy * CELL };
  }

  function update(dt) {
    state.elapsed += dt;

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (state.barGlows[r][c] > 0.01) state.barGlows[r][c] *= 0.91;
        else state.barGlows[r][c] = 0;
      }
    }

    state.particles.forEach(p => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt * 1.8;
    });
    state.particles = state.particles.filter(p => p.life > 0);

    state.ripples.forEach(rp => {
      rp.r += dt * 78;
      rp.life -= dt * 1.9;
    });
    state.ripples = state.ripples.filter(rp => rp.life > 0);

    if (!state.active || state.paused) return;
    if (state.feedbackTimer > 0) state.feedbackTimer -= dt;
    if (state.invulnTimer > 0) state.invulnTimer -= dt;

    const lvl = getLevel();

    // Alternate between Flood (+x) and Ebb (-x) currents and drift idle cursors one cell per cycle
    if (lvl.tideActive) {
      state.tideTimer -= dt;
      if (state.tideTimer <= 0) {
        state.tidePhase = state.tidePhase === 'FLOOD' ? 'EBB' : 'FLOOD';
        state.tideTimer = lvl.tideInterval;
        AudioFX.playMarimba(state.tidePhase === 'FLOOD' ? AudioFX.SCALE[8] : AudioFX.SCALE[3], 0.16, 0.5);
        setFeedback(`🌊 Tide Reversed → ${state.tidePhase} CURRENT!`, '#38bdf8', 2.0);
      }

      state.tideDriftMeter += dt / 2.35;
      if (state.tideDriftMeter >= 1) {
        state.tideDriftMeter = 0;
        stepCursor(state.tidePhase === 'FLOOD' ? 1 : -1, 0, true);
      }
    }

    // Half-beat metronome: even steps = safe telegraph, odd steps = off-beat dampener activation
    state.beatTimer += dt;
    if (state.beatTimer >= state.beatInterval * 0.5) {
      state.beatTimer -= state.beatInterval * 0.5;
      state.beatStep = (state.beatStep + 1) % 8;
      const isOffBeat = state.beatStep % 2 === 1;
      state.offBeatActive = lvl.dampenersActive && isOffBeat;
      if (lvl.dampenersActive) AudioFX.playBeatPulse(isOffBeat);
    }

    if (lvl.dampenersActive && state.offBeatActive && state.invulnTimer <= 0) {
      const mx = GX + state.visualPos.x * CELL;
      const my = GY + state.visualPos.y * CELL;
      const hitRadius = CELL * 0.78;

      for (const d of lvl.dampeners) {
        const dp = getDampenerWorldPos(d);
        if (Math.hypot(mx - dp.px, my - dp.py) < hitRadius) {
          state.resonance -= 1;
          state.invulnTimer = 1.4;
          AudioFX.playDampenerThud();
          triggerShake();
          spawnParticles(mx, my, '#ff3b6b', 22);

          if (state.resonance <= 0) {
            state.resonance = 0;
            updateHUD();
            showOverlay(
              '💥 Resonance Dampened!',
              'An active <b>off-beat acoustic dampener</b> shattered your planimeter resonance.',
              [`Level ${lvl.id}: ${lvl.name}`, `Score: ${state.score}`],
              [
                { label: '↻ Instant Retry (R)', onClick: () => loadLevel(state.levelIdx, false) },
                { label: '🏠 3D Menu', cls: 'btn-ghost', onClick: returnToLanding }
              ]
            );
            return;
          } else {
            state.path = [{ x: state.cursor.x, y: state.cursor.y }];
            setFeedback(`🥁 Off-Beat Dampener Hit! (${state.resonance}/${state.maxResonance} ♥ left)`, '#ff3b6b', 2.2);
          }
          break;
        }
      }
    }

    updateHUD();
  }

  function drawArrowSegment(x1, y1, x2, y2, color, headLen = 10) {
    const ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - headLen * Math.cos(ang - Math.PI / 6), y2 - headLen * Math.sin(ang - Math.PI / 6));
    ctx.lineTo(x2 - headLen * Math.cos(ang + Math.PI / 6), y2 - headLen * Math.sin(ang + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function draw() {
    const lvl = getLevel();
    ctx.setTransform(canvasDpr, 0, 0, canvasDpr, 0, 0);

    const bgGrad = ctx.createRadialGradient(480, 260, 40, 480, 270, 560);
    bgGrad.addColorStop(0, '#22122b');
    bgGrad.addColorStop(1, '#0c0611');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Warm & cyan overhead amphitheater spotlight beams
    ctx.save();
    const beam1 = ctx.createLinearGradient(240, 0, 360, LOGICAL_H);
    beam1.addColorStop(0, 'rgba(0, 245, 212, 0.08)');
    beam1.addColorStop(1, 'rgba(0, 245, 212, 0)');
    ctx.fillStyle = beam1;
    ctx.beginPath();
    ctx.moveTo(220, 0); ctx.lineTo(310, 0); ctx.lineTo(490, LOGICAL_H); ctx.lineTo(130, LOGICAL_H);
    ctx.closePath();
    ctx.fill();

    const beam2 = ctx.createLinearGradient(720, 0, 600, LOGICAL_H);
    beam2.addColorStop(0, 'rgba(255, 209, 102, 0.08)');
    beam2.addColorStop(1, 'rgba(255, 209, 102, 0)');
    ctx.fillStyle = beam2;
    ctx.beginPath();
    ctx.moveTo(650, 0); ctx.lineTo(740, 0); ctx.lineTo(830, LOGICAL_H); ctx.lineTo(470, LOGICAL_H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Acoustic amphitheater arches & ambient luminous dust motes
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 245, 212, 0.08)';
    ctx.lineWidth = 2;
    for (let r = 1; r <= 5; r++) {
      ctx.beginPath();
      ctx.arc(480, 485, 140 + r * 90, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
    state.motes.forEach((m, idx) => {
      const my = ((m.y - state.elapsed * m.spd) % LOGICAL_H + LOGICAL_H) % LOGICAL_H;
      const mx = m.x + Math.sin(state.elapsed * 0.9 + m.phase) * 14;
      ctx.fillStyle = idx % 2 === 0 ? 'rgba(0, 245, 212, 0.28)' : 'rgba(255, 209, 102, 0.28)';
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // Alternate between Flood (+x) and Ebb (-x) currents and drift idle cursors one cell per cycle
    if (lvl.tideActive) {
      const dir = state.tidePhase === 'FLOOD' ? 1 : -1;
      ctx.save();
      // Flowing sinusoidal tidal wave ribbons
      ctx.strokeStyle = state.tidePhase === 'FLOOD' ? 'rgba(56, 189, 248, 0.14)' : 'rgba(0, 245, 212, 0.14)';
      ctx.lineWidth = 3;
      for (let w = 0; w < 3; w++) {
        const baseY = GY + (w + 1) * (ROWS * CELL * 0.25);
        ctx.beginPath();
        for (let px = 0; px <= COLS * CELL; px += 16) {
          const wy = baseY + Math.sin(px * 0.025 - state.elapsed * 3.2 * dir + w) * 7;
          if (px === 0) ctx.moveTo(GX + px, wy);
          else ctx.lineTo(GX + px, wy);
        }
        ctx.stroke();
      }
      ctx.strokeStyle = state.tidePhase === 'FLOOD' ? 'rgba(56, 189, 248, 0.24)' : 'rgba(0, 245, 212, 0.24)';
      ctx.lineWidth = 2;
      for (let row = 0; row < ROWS; row++) {
        const sy = GY + row * CELL + CELL * 0.5;
        const shift = ((state.elapsed * 75 * dir + row * 90) % (COLS * CELL) + COLS * CELL) % (COLS * CELL);
        const sx = GX + shift;
        drawArrowSegment(sx - 18 * dir, sy, sx + 18 * dir, sy, ctx.strokeStyle, 7);
      }
      ctx.restore();
    }

    const previewPoly = state.path.length >= 3 ? state.path : null;
    const previewArea = previewPoly ? computePolygonArea(previewPoly) : 0;
    const previewNodes = previewPoly ? lvl.nodes.filter(n => pointInPoly(n.x, n.y, previewPoly)).length : 0;
    const isExactReady = previewArea === lvl.targetArea && previewNodes === lvl.nodes.length;

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const x = GX + c * CELL;
        const glow = state.barGlows[r][c];
        const y = GY + r * CELL + glow * 3;
        const insidePreview = previewPoly ? pointInPoly(c + 0.5, r + 0.5, previewPoly) : false;

        // Rosewood marimba bar tile with bevel highlight & brass resonator pins
        ctx.fillStyle = insidePreview
          ? (isExactReady ? 'rgba(74, 222, 128, 0.28)' : 'rgba(0, 245, 212, 0.16)')
          : 'rgba(42, 22, 52, 0.68)';
        ctx.beginPath();
        ctx.roundRect(x + 3, y + 3, CELL - 6, CELL - 6, 7);
        ctx.fill();

        // Top specular edge
        ctx.fillStyle = 'rgba(255, 247, 237, 0.07)';
        ctx.fillRect(x + 7, y + 5, CELL - 14, 3);

        // Subtle brass pin dots
        ctx.fillStyle = 'rgba(255, 209, 102, 0.25)';
        ctx.beginPath();
        ctx.arc(x + 10, y + CELL * 0.5, 1.5, 0, Math.PI * 2);
        ctx.arc(x + CELL - 10, y + CELL * 0.5, 1.5, 0, Math.PI * 2);
        ctx.fill();

        if (glow > 0.04) {
          ctx.save();
          ctx.shadowColor = BAR_COLORS[(r + c) % BAR_COLORS.length];
          ctx.shadowBlur = 14 * glow;
          ctx.fillStyle = BAR_COLORS[(r + c) % BAR_COLORS.length];
          ctx.globalAlpha = glow * 0.58;
          ctx.beginPath();
          ctx.roundRect(x + 3, y + 3, CELL - 6, CELL - 6, 7);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    ctx.strokeStyle = 'rgba(0, 245, 212, 0.18)';
    ctx.lineWidth = 1.5;
    for (let c = 0; c <= COLS; c++) {
      ctx.beginPath(); ctx.moveTo(GX + c * CELL, GY); ctx.lineTo(GX + c * CELL, GY + ROWS * CELL); ctx.stroke();
    }
    for (let r = 0; r <= ROWS; r++) {
      ctx.beginPath(); ctx.moveTo(GX, GY + r * CELL); ctx.lineTo(GX + COLS * CELL, GY + r * CELL); ctx.stroke();
    }

    if (state.showArrows && lvl.hintLoop && state.lockedTerritories.length === 0) {
      ctx.save();
      ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 6]);
      ctx.lineDashOffset = -state.elapsed * 28;
      for (let i = 0; i < lvl.hintLoop.length - 1; i++) {
        const a = lvl.hintLoop[i];
        const b = lvl.hintLoop[i + 1];
        drawArrowSegment(GX + a.x * CELL, GY + a.y * CELL, GX + b.x * CELL, GY + b.y * CELL, 'rgba(255, 209, 102, 0.42)', 8);
      }
      ctx.restore();
    }

    // Calibrated locked territories
    state.lockedTerritories.forEach((poly) => {
      if (poly.length < 3) return;
      ctx.save();
      ctx.fillStyle = 'rgba(74, 222, 128, 0.25)';
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#4ade80';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      poly.forEach((pt, idx) => {
        const px = GX + pt.x * CELL;
        const py = GY + pt.y * CELL;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Harmonic tethers connecting enclosed planimeter nodes
    const enclosedPts = previewPoly ? lvl.nodes.filter(n => pointInPoly(n.x, n.y, previewPoly)) : [];
    if (enclosedPts.length >= 2) {
      ctx.save();
      ctx.strokeStyle = isExactReady ? 'rgba(74, 222, 128, 0.55)' : 'rgba(255, 209, 102, 0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      enclosedPts.forEach((n, idx) => {
        const nx = GX + n.x * CELL;
        const ny = GY + n.y * CELL;
        if (idx === 0) ctx.moveTo(nx, ny);
        else ctx.lineTo(nx, ny);
      });
      ctx.stroke();
      ctx.restore();
    }

    // Brass Planimeter Nodes
    lvl.nodes.forEach((n, idx) => {
      const nx = GX + n.x * CELL;
      const ny = GY + n.y * CELL;
      const enclosed = previewPoly ? pointInPoly(n.x, n.y, previewPoly) : false;
      const pulse = 1 + Math.sin(state.elapsed * 3.5 + idx) * 0.08;

      ctx.save();
      ctx.translate(nx, ny);
      ctx.scale(pulse, pulse);
      ctx.shadowColor = enclosed ? '#4ade80' : '#ffd166';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fillStyle = enclosed ? 'rgba(74, 222, 128, 0.25)' : 'rgba(255, 209, 102, 0.18)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = enclosed ? '#4ade80' : '#ffd166';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fillStyle = enclosed ? '#4ade80' : '#ffd166';
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#fff7ed';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`N${idx + 1}`, 0, -19);
      ctx.restore();
    });

    // Off-Beat Acoustic Dampeners
    lvl.dampeners.forEach((d) => {
      const dp = getDampenerWorldPos(d);
      ctx.save();
      if (d.dormant) {
        ctx.beginPath();
        ctx.arc(dp.px, dp.py, 16, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(150, 140, 165, 0.16)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(180, 170, 195, 0.45)';
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.fillStyle = '#cbb6c8';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('OFF', dp.px, dp.py + 3);
      } else {
        const active = state.offBeatActive;
        const fieldR = active ? CELL * 0.78 : CELL * 0.52;
        if (active) {
          ctx.shadowColor = '#ff3b6b';
          ctx.shadowBlur = 18;
          const shockR = fieldR + ((state.elapsed * 45) % 18);
          ctx.beginPath();
          ctx.arc(dp.px, dp.py, shockR, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255, 59, 107, 0.38)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(dp.px, dp.py, fieldR, 0, Math.PI * 2);
        ctx.fillStyle = active ? 'rgba(255, 59, 107, 0.36)' : 'rgba(255, 59, 107, 0.09)';
        ctx.fill();
        ctx.lineWidth = active ? 3 : 1.5;
        ctx.strokeStyle = active ? '#ff3b6b' : 'rgba(255, 133, 163, 0.5)';
        if (!active) ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.beginPath();
        ctx.arc(dp.px, dp.py, 12, 0, Math.PI * 2);
        ctx.fillStyle = active ? '#ff3b6b' : '#59162f';
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('✕', dp.px, dp.py + 3.5);
      }
      ctx.restore();
    });

    // Boundary Trace Path
    if (state.path.length > 0) {
      const start = state.path[0];
      const sx = GX + start.x * CELL;
      const sy = GY + start.y * CELL;

      if (state.path.length >= 2) {
        ctx.save();
        ctx.strokeStyle = isExactReady ? '#4ade80' : '#00f5d4';
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = isExactReady ? '#4ade80' : '#00f5d4';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        state.path.forEach((pt, idx) => {
          const px = GX + pt.x * CELL;
          const py = GY + pt.y * CELL;
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
        ctx.restore();
      }

      const cur = state.path[state.path.length - 1];
      if (state.path.length >= 3 && (cur.x !== start.x || cur.y !== start.y)) {
        ctx.save();
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 2.5;
        drawArrowSegment(
          GX + cur.x * CELL,
          GY + cur.y * CELL,
          sx,
          sy,
          isExactReady ? '#4ade80' : 'rgba(255, 209, 102, 0.6)',
          9
        );
        ctx.restore();
      }

      const anchorPulse = 10 + Math.sin(state.elapsed * 5) * 2.5;
      ctx.save();
      ctx.beginPath();
      ctx.arc(sx, sy, anchorPulse, 0, Math.PI * 2);
      ctx.strokeStyle = isExactReady ? '#4ade80' : '#ffd166';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }

    // Planimeter 2-Bone Jointed Brass Arm & Mallet Wheel
    const mx = GX + state.visualPos.x * CELL;
    const my = GY + state.visualPos.y * CELL;
    const anchorNode = lvl.nodes[0];
    const ax = GX + anchorNode.x * CELL;
    const ay = GY + anchorNode.y * CELL;
    const dxArm = mx - ax;
    const dyArm = my - ay;
    const distArm = Math.max(1, Math.hypot(dxArm, dyArm));
    const linkLen = Math.max(distArm * 0.54, 110);
    const hArm = Math.sqrt(Math.max(0, linkLen * linkLen - (distArm * 0.5) * (distArm * 0.5)));
    const ex = ax + dxArm * 0.5 - (dyArm / distArm) * hArm;
    const ey = ay + dyArm * 0.5 + (dxArm / distArm) * hArm;

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.55)';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(ex, ey);
    ctx.lineTo(mx, my);
    ctx.stroke();

    // Brass elbow hinge pin
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(ex, ey, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const blinkSkip = state.invulnTimer > 0 && Math.floor(state.elapsed * 16) % 2 === 0;
    if (!blinkSkip) {
      ctx.save();
      ctx.translate(mx, my);
      ctx.save();
      ctx.rotate(state.wheelAngle);
      ctx.strokeStyle = '#00f5d4';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.moveTo(-15, 0); ctx.lineTo(15, 0);
      ctx.moveTo(0, -15); ctx.lineTo(0, 15);
      ctx.stroke();

      // Vernier dial notches around the brass wheel rim
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 1.5;
      for (let t = 0; t < 8; t++) {
        const ang = (t * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * 12, Math.sin(ang) * 12);
        ctx.lineTo(Math.cos(ang) * 17, Math.sin(ang) * 17);
        ctx.stroke();
      }
      ctx.restore();

      ctx.beginPath();
      ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
      ctx.fillStyle = state.penDown ? '#fff7ed' : '#cbb6c8';
      ctx.shadowColor = state.penDown ? '#00f5d4' : 'transparent';
      ctx.shadowBlur = 16;
      ctx.fill();
      ctx.restore();

      if (state.path.length >= 3) {
        ctx.save();
        const bx = Math.min(LOGICAL_W - 118, mx + 16);
        const by = Math.max(GY + 4, my - 30);
        ctx.fillStyle = isExactReady ? 'rgba(19, 41, 27, 0.94)' : 'rgba(18, 10, 24, 0.92)';
        ctx.strokeStyle = isExactReady ? '#4ade80' : '#00f5d4';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(bx, by, 102, 22, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isExactReady ? '#4ade80' : '#00f5d4';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${previewArea}/${lvl.targetArea} • ${previewNodes}/${lvl.nodes.length}N`, bx + 51, by + 15);
        ctx.restore();
      } else if (!state.penDown) {
        ctx.save();
        const bx = Math.min(LOGICAL_W - 92, mx + 16);
        const by = Math.max(GY + 4, my - 30);
        ctx.fillStyle = 'rgba(28, 15, 34, 0.92)';
        ctx.strokeStyle = '#cbb6c8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(bx, by, 76, 22, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#cbb6c8';
        ctx.font = 'bold 10.5px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('PEN UP', bx + 38, by + 15);
        ctx.restore();
      }
    }

    state.particles.forEach(p => {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    state.ripples.forEach(rp => {
      ctx.globalAlpha = Math.max(0, rp.life * 0.55);
      ctx.strokeStyle = rp.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 15px Cinzel, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`G1700 • LEVEL ${lvl.id}: ${lvl.name.toUpperCase()}`, GX, 42);

    ctx.fillStyle = '#cbb6c8';
    ctx.font = '13px Space Grotesk, sans-serif';
    ctx.fillText(`Target Exact Area: ${lvl.targetArea} sq.u.  •  Enclose all ${lvl.nodes.length} Brass Nodes`, GX, 64);

    if (state.feedbackTimer > 0 && state.feedbackMsg) {
      ctx.fillStyle = 'rgba(14, 8, 18, 0.88)';
      ctx.strokeStyle = state.feedbackColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(GX + 110, 492, 452, 30, 999);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = state.feedbackColor;
      ctx.font = 'bold 12.5px Space Grotesk, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(state.feedbackMsg, 480, 511);
    } else {
      const labels = ['1', '&', '2', '&', '3', '&', '4', '&'];
      labels.forEach((lbl, idx) => {
        const bx = 340 + idx * 40;
        const by = 506;
        const active = state.beatStep === idx;
        const isOff = idx % 2 === 1;
        ctx.beginPath();
        ctx.arc(bx, by, active ? 11 : 8, 0, Math.PI * 2);
        ctx.fillStyle = active
          ? (isOff && lvl.dampenersActive ? '#ff3b6b' : '#00f5d4')
          : 'rgba(255,255,255,0.08)';
        ctx.fill();
        ctx.fillStyle = active ? '#0d0611' : '#cbb6c8';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(lbl, bx, by + 3.5);
      });
    }
    ctx.restore();
  }

  function frame(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    update(dt);
    if (!gameScreen.classList.contains('hidden-layer')) draw();
    requestAnimationFrame(frame);
  }

  runLoadingSequence();
  requestAnimationFrame(frame);
})(window);
