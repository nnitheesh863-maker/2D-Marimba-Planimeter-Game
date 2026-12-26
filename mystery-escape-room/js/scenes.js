/* ==========================================================================
   Mystery Escape Room — Bespoke SVG Room Scenes & Hotspot Definitions
   ViewBox: 1200 x 675 (16:9). Hotspot coordinates are in percentages (0-100).
   ========================================================================== */

(function (global) {
  const ROOMS = [
    {
      id: 1,
      title: 'The Locked Room',
      subtitle: 'Search the abandoned chamber for clues and a hidden key to unlock the door.',
      objective: 'Find the hidden Brass Key inside the room and unlock the oak door.',
      timeLimit: 300,
      hints: [
        'Inspect the frozen Wall Clock and the Desk Drawer to discover how the Brass Lockbox opens.',
        'The Wall Clock is frozen at 3:15 — enter 315 into the Desk Lockbox to claim the Brass Key, then equip it and click the Locked Door.'
      ],
      svg: `
        <svg viewBox="0 0 1200 675" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="l1-wall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#191322"/>
              <stop offset="100%" stop-color="#0f0b15"/>
            </linearGradient>
            <linearGradient id="l1-floor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#221713"/>
              <stop offset="100%" stop-color="#0d0807"/>
            </linearGradient>
            <radialGradient id="l1-lamp-glow" cx="50%" cy="22%" r="45%">
              <stop offset="0%" stop-color="#ffca72" stop-opacity="0.34"/>
              <stop offset="55%" stop-color="#d97736" stop-opacity="0.1"/>
              <stop offset="100%" stop-color="#000" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="l1-moon" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#7dd3fc" stop-opacity="0.28"/>
              <stop offset="100%" stop-color="#7dd3fc" stop-opacity="0"/>
            </linearGradient>
          </defs>

          <!-- Walls & Floor -->
          <rect width="1200" height="480" fill="url(#l1-wall)"/>
          <rect y="480" width="1200" height="195" fill="url(#l1-floor)"/>
          <!-- Side perspective walls -->
          <polygon points="0,0 130,65 130,480 0,675" fill="#120d1a"/>
          <polygon points="1200,0 1070,65 1070,480 1200,675" fill="#120d1a"/>
          <!-- Wainscoting -->
          <rect x="130" y="340" width="940" height="140" fill="#171014" stroke="#2d201c" stroke-width="2"/>
          <g stroke="#2a1d19" stroke-width="2">
            <line x1="130" y1="340" x2="1070" y2="340"/>
            <rect x="155" y="362" width="140" height="96" fill="none"/>
            <rect x="315" y="362" width="140" height="96" fill="none"/>
            <rect x="745" y="362" width="140" height="96" fill="none"/>
            <rect x="905" y="362" width="140" height="96" fill="none"/>
          </g>
          <!-- Floor planks -->
          <g stroke="#2f2018" stroke-width="1.5" opacity="0.55">
            <line x1="0" y1="530" x2="1200" y2="530"/>
            <line x1="0" y1="590" x2="1200" y2="590"/>
            <line x1="250" y1="480" x2="100" y2="675"/>
            <line x1="600" y1="480" x2="600" y2="675"/>
            <line x1="950" y1="480" x2="1100" y2="675"/>
          </g>

          <!-- Hanging Lantern -->
          <g class="lamp-sway">
            <line x1="600" y1="0" x2="600" y2="110" stroke="#785e3a" stroke-width="4"/>
            <polygon points="576,110 624,110 636,158 564,158" fill="#2d201a" stroke="#e4b86a" stroke-width="2"/>
            <ellipse cx="600" cy="138" rx="16" ry="18" fill="#ffd98a" opacity="0.88" class="candle-flame"/>
            <polygon points="564,158 636,158 620,174 580,174" fill="#1e1512" stroke="#b58d46" stroke-width="2"/>
          </g>
          <rect width="1200" height="675" fill="url(#l1-lamp-glow)"/>

          <!-- Arched Window + Moonlight -->
          <g>
            <path d="M180 280 L180 150 A65 65 0 0 1 310 150 L310 280 Z" fill="#152436" stroke="#4a3829" stroke-width="8"/>
            <circle cx="268" cy="148" r="24" fill="#e2f1ff" opacity="0.85"/>
            <line x1="245" y1="86" x2="245" y2="280" stroke="#36271d" stroke-width="5"/>
            <line x1="180" y1="190" x2="310" y2="190" stroke="#36271d" stroke-width="5"/>
            <polygon points="180,280 310,280 510,590 120,590" fill="url(#l1-moon)"/>
          </g>

          <!-- Frozen Wall Clock (3:15) -->
          <g transform="translate(465, 195)">
            <circle r="48" fill="#1d1410" stroke="#c89b54" stroke-width="6"/>
            <circle r="39" fill="#efe3cb"/>
            <g stroke="#2a1d14" stroke-width="2.5">
              <line x1="0" y1="-35" x2="0" y2="-28"/>
              <line x1="35" y1="0" x2="28" y2="0"/>
              <line x1="0" y1="35" x2="0" y2="28"/>
              <line x1="-35" y1="0" x2="-28" y2="0"/>
            </g>
            <!-- Hour hand pointing to 3 -->
            <line x1="0" y1="0" x2="22" y2="0" stroke="#1b120d" stroke-width="4.5" stroke-linecap="round"/>
            <!-- Minute hand pointing to 15 (also 3) -->
            <line x1="0" y1="0" x2="31" y2="1" stroke="#7f1d1d" stroke-width="2.8" stroke-linecap="round"/>
            <circle r="4" fill="#b58d46"/>
          </g>

          <!-- Locked Oak Door -->
          <g transform="translate(530, 185)">
            <rect x="-14" y="-12" width="168" height="308" rx="8" fill="#2c1d16" stroke="#4f3728" stroke-width="4"/>
            <rect width="140" height="295" rx="4" fill="#3a2318" stroke="#1f120d" stroke-width="3"/>
            <rect x="20" y="24" width="100" height="106" fill="#2e1b12" stroke="#5b3a29" stroke-width="2"/>
            <rect x="20" y="154" width="100" height="114" fill="#2e1b12" stroke="#5b3a29" stroke-width="2"/>
            <!-- Brass Lock Plate -->
            <circle cx="116" cy="148" r="10" fill="#e4b86a" stroke="#523716" stroke-width="2"/>
            <rect x="114" y="148" width="4" height="9" rx="1" fill="#170f0b"/>
            <text x="70" y="85" text-anchor="middle" fill="#c89b54" font-family="Cinzel,serif" font-size="14" opacity="0.7">III</text>
          </g>

          <!-- Framed Painting -->
          <g transform="translate(790, 130)">
            <rect x="-10" y="-10" width="180" height="128" rx="4" fill="#8b6533" stroke="#e4b86a" stroke-width="3"/>
            <rect width="160" height="108" fill="#161224"/>
            <circle cx="115" cy="36" r="16" fill="#f6e7c8" opacity="0.8"/>
            <path d="M0 108 L45 58 L88 85 L125 46 L160 108 Z" fill="#221d38"/>
            <rect x="16" y="72" width="16" height="36" fill="#0d0a14"/>
          </g>

          <!-- Vintage Writing Desk & Drawer & Lockbox -->
          <g transform="translate(745, 365)">
            <!-- Desk top -->
            <rect x="0" y="25" width="250" height="22" rx="3" fill="#4b2f21" stroke="#24150e" stroke-width="2"/>
            <!-- Legs -->
            <rect x="14" y="47" width="18" height="118" fill="#321e15"/>
            <rect x="218" y="47" width="18" height="118" fill="#321e15"/>
            <!-- Drawer -->
            <rect x="36" y="49" width="178" height="44" fill="#3d2519" stroke="#1e110c" stroke-width="2"/>
            <circle cx="125" cy="71" r="6" fill="#e4b86a"/>
            <!-- Brass Lockbox on desk -->
            <rect x="28" y="-12" width="84" height="37" rx="4" fill="#2c241b" stroke="#e4b86a" stroke-width="2.5"/>
            <rect x="61" y="0" width="18" height="13" rx="2" fill="#e4b86a"/>
            <!-- Candle on desk -->
            <rect x="192" y="-18" width="14" height="43" fill="#eee0c5"/>
            <ellipse cx="199" cy="-26" rx="6" ry="11" fill="#ffd98a" class="candle-flame alt"/>
            <rect x="184" y="21" width="30" height="6" rx="2" fill="#c89b54"/>
          </g>

          <!-- Persian Rug with curled corner -->
          <g transform="translate(220, 520)">
            <polygon points="40,0 520,0 590,110 -30,110" fill="#4f1c24" stroke="#b58d46" stroke-width="4"/>
            <polygon points="75,18 485,18 536,92 24,92" fill="none" stroke="#d4a95c" stroke-width="2" stroke-dasharray="10 6"/>
            <!-- Curled corner hint -->
            <polygon points="-30,110 38,110 12,72" fill="#2d1016" stroke="#c89b54" stroke-width="2"/>
            <circle cx="4" cy="100" r="6" fill="#ffd98a" opacity="0.65"/>
          </g>
        </svg>
      `,
      hotspots: [
        { id: 'l1_clock', label: 'Wall Clock', icon: '🕰️', x: 38.8, y: 29, w: 10, h: 16, type: 'clue' },
        { id: 'l1_painting', label: 'Oil Painting', icon: '🖼️', x: 72.5, y: 27, w: 16, h: 20, type: 'clue' },
        { id: 'l1_rug', label: 'Curled Rug', icon: '🪤', x: 24, y: 89, w: 14, h: 14, type: 'hidden' },
        { id: 'l1_drawer', label: 'Desk Drawer', icon: '🗄️', x: 72.5, y: 65, w: 15, h: 10, type: 'clue' },
        { id: 'l1_lockbox', label: 'Brass Lockbox', icon: '🔒', x: 67.8, y: 54, w: 9, h: 9, type: 'puzzle' },
        { id: 'l1_door', label: 'Locked Oak Door', icon: '🚪', x: 50, y: 49, w: 14, h: 45, type: 'door' }
      ]
    },
    {
      id: 2,
      title: 'The Secret Library',
      subtitle: 'Search hidden books, unscramble the cipher word, and unlock the rotating bookshelf.',
      objective: 'Find the 3 hidden books, solve the Word Puzzle, and enter the Secret Password.',
      timeLimit: 330,
      hints: [
        'Inspect the Left Shelf, Right Shelf, and Reading Table to collect all 3 glowing books and unlock the Word Puzzle.',
        'Unscramble the letters to form LANTERN. Its secret ledger reveals the password SHADE for the Bookcase Lock.'
      ],
      svg: `
        <svg viewBox="0 0 1200 675" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="l2-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#15121d"/>
              <stop offset="100%" stop-color="#0b0910"/>
            </linearGradient>
            <radialGradient id="l2-green" cx="50%" cy="68%" r="42%">
              <stop offset="0%" stop-color="#34d399" stop-opacity="0.28"/>
              <stop offset="100%" stop-color="#000" stop-opacity="0"/>
            </radialGradient>
          </defs>

          <rect width="1200" height="675" fill="url(#l2-bg)"/>
          <!-- Floor -->
          <polygon points="0,505 1200,505 1200,675 0,675" fill="#1b1210"/>
          <rect width="1200" height="675" fill="url(#l2-green)"/>

