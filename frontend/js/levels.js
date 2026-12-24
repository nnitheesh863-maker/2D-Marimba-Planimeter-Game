/* ==========================================================================
   G1700: Marimba Planimeter — 5-Level Progression & Amphitheater Definitions
   ========================================================================== */

(function (global) {
  const STORAGE_KEY = 'g1700_marimba_planimeter_progress_v1';

  /**
   * Level definitions use a 14x8 grid.
   * - `spawn` and `hintLoop` points sit on integer grid intersections.
   * - `nodes` sit at half-integer cell centers (e.g. 5.5, 3.5) so ray-casting is never ambiguous.
   */
  const LEVELS = [
    {
      id: 1,
      name: 'Duo Warmup',
      subtitle: 'Stage 1 • Easy Two-Node Intro',
      summary: '2 Nodes • 6 sq.u. • Calm Tide • Dampeners OFF',
      targetArea: 6,
      spawn: { x: 5, y: 2 },
      tideActive: false,
      tideInterval: 8.0,
      dampenersActive: false,
      nodes: [
        { x: 5.5, y: 3.5 },
        { x: 7.5, y: 3.5 }
      ],
      hintLoop: [
        { x: 5, y: 2 }, { x: 8, y: 2 }, { x: 8, y: 4 }, { x: 5, y: 4 }, { x: 5, y: 2 }
      ],
      dampeners: [
        { cx: 1.5, cy: 1.5, axis: 'x', range: 0, speed: 0, dormant: true },
        { cx: 12.5, cy: 6.5, axis: 'x', range: 0, speed: 0, dormant: true }
      ]
    },
    {
      id: 2,
      name: 'Harmonic Wing',
      subtitle: 'Stage 1 • Easy Diagonal Two-Node',
      summary: '2 Nodes • 8 sq.u. • Calm Tide • Dampeners OFF',
      targetArea: 8,
      spawn: { x: 4, y: 3 },
      tideActive: false,
      tideInterval: 8.0,
      dampenersActive: false,
      nodes: [
        { x: 4.5, y: 3.5 },
        { x: 7.5, y: 4.5 }
      ],
      hintLoop: [
        { x: 4, y: 3 }, { x: 8, y: 3 }, { x: 8, y: 5 }, { x: 4, y: 5 }, { x: 4, y: 3 }
      ],
      dampeners: [
        { cx: 1.5, cy: 6.5, axis: 'x', range: 0, speed: 0, dormant: true },
        { cx: 12.5, cy: 1.5, axis: 'x', range: 0, speed: 0, dormant: true }
      ]
    },
    {
      id: 3,
      name: 'Triad Harmony',
      subtitle: 'Stage 1 • Easy Three-Node Practice',
      summary: '3 Nodes • 9 sq.u. • Calm Tide • Dampeners OFF',
      targetArea: 9,
      spawn: { x: 5, y: 2 },
      tideActive: false,
      tideInterval: 8.0,
      dampenersActive: false,
      nodes: [
        { x: 5.5, y: 2.5 },
        { x: 6.5, y: 3.5 },
        { x: 7.5, y: 2.5 }
      ],
      hintLoop: [
        { x: 5, y: 2 }, { x: 8, y: 2 }, { x: 8, y: 5 }, { x: 5, y: 5 }, { x: 5, y: 2 }
      ],
      dampeners: [
        { cx: 1.5, cy: 1.5, axis: 'x', range: 0, speed: 0, dormant: true },
        { cx: 12.5, cy: 6.5, axis: 'x', range: 0, speed: 0, dormant: true }
      ]
    },
    {
      id: 4,
      name: 'Tidal Basin',
      subtitle: 'Stage 2 • Ebb & Flood Debut',
      summary: '3 Nodes • 12 sq.u. • Reversing Tide • 2 Dampeners',
      targetArea: 12,
      spawn: { x: 4, y: 2 },
      tideActive: true,
      tideInterval: 7.5,
      dampenersActive: true,
      nodes: [
        { x: 4.5, y: 2.5 },
        { x: 7.5, y: 2.5 },
        { x: 6.5, y: 4.5 }
      ],
      hintLoop: null,
      dampeners: [
        { cx: 6.5, cy: 1.0, axis: 'x', range: 2.6, speed: 1.0, phase: 0.4 },
        { cx: 10.0, cy: 4.0, axis: 'y', range: 2.1, speed: 1.05, phase: 1.3 }
      ]
    },
    {
      id: 5,
      name: 'Quartet Finale',
      subtitle: 'Stage 2 • 4-Node Amphitheater Finale',
      summary: '4 Nodes • 16 sq.u. • Fast Tide • 4 Dampeners',
      targetArea: 16,
      spawn: { x: 3, y: 2 },
      tideActive: true,
      tideInterval: 6.0,
      dampenersActive: true,
      nodes: [
        { x: 4.5, y: 2.5 },
        { x: 8.5, y: 2.5 },
        { x: 4.5, y: 5.5 },
        { x: 8.5, y: 5.5 }
      ],
      hintLoop: null,
      dampeners: [
        { cx: 6.5, cy: 4.0, axis: 'x', range: 0, speed: 0, phase: 0 },
        { cx: 6.5, cy: 1.0, axis: 'x', range: 3.4, speed: 1.18, phase: 0.5 },
        { cx: 6.5, cy: 7.0, axis: 'x', range: 3.4, speed: 1.18, phase: 2.1 },
        { cx: 10.5, cy: 4.0, axis: 'y', range: 2.4, speed: 1.05, phase: 1.4 }
      ]
    }
  ];

  // Persist unlocked level & cleared IDs locally; fall back cleanly if storage is blocked
  function loadProgress() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const currentLevel = Math.max(1, Math.min(LEVELS.length, Number(parsed.currentLevel) || 1));
        const cleared = Array.isArray(parsed.cleared)
          ? [...new Set(parsed.cleared.map(Number).filter(id => Number.isInteger(id) && id >= 1 && id <= LEVELS.length))]
          : [];
        return { currentLevel, cleared };
      }
    } catch (_) {}
    return { currentLevel: 1, cleared: [] };
  }

  function saveProgress(progress) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (_) {}
  }

  function resetProgress() {
    const fresh = { currentLevel: 1, cleared: [] };
    saveProgress(fresh);
    return fresh;
  }

  function getLevelById(id) {
    return LEVELS.find(lvl => lvl.id === Number(id)) || LEVELS[0];
  }

  function isLevelUnlocked(id, progress) {
    const levelId = Number(id);
    const maxUnlocked = progress && Number.isFinite(Number(progress.currentLevel))
      ? Number(progress.currentLevel)
      : 1;
    return levelId >= 1 && levelId <= maxUnlocked;
  }

  global.MarimbaLevels = {
    LEVELS,
    getLevelById,
    isLevelUnlocked,
    loadProgress,
    saveProgress,
    resetProgress
  };
})(window);
