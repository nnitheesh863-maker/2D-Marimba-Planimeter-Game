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

          <!-- Stained Glass Oculus -->
          <g transform="translate(600, 108)">
            <circle r="68" fill="#1d2238" stroke="#c89b54" stroke-width="8"/>
            <circle r="52" fill="#233b4a" opacity="0.75"/>
            <polygon points="0,-52 14,-14 52,0 14,14 0,52 -14,14 -52,0 -14,-14" fill="#e4b86a" opacity="0.45"/>
          </g>

          <!-- Left Towering Bookcase -->
          <g transform="translate(65, 95)">
            <rect width="310" height="420" fill="#241510" stroke="#4f3322" stroke-width="5"/>
            <g fill="#382218">
              <rect x="14" y="18" width="282" height="84"/>
              <rect x="14" y="116" width="282" height="84"/>
              <rect x="14" y="214" width="282" height="84"/>
              <rect x="14" y="312" width="282" height="84"/>
            </g>
            <!-- Books -->
            <g>
              <rect x="26" y="34" width="18" height="68" fill="#5c1f2e"/><rect x="48" y="28" width="16" height="74" fill="#1d3b42"/>
              <rect x="68" y="38" width="20" height="64" fill="#3a2f4d"/><rect x="94" y="32" width="18" height="70" fill="#6b4423"/>
              <!-- Glowing hidden book #1 -->
              <rect x="180" y="130" width="22" height="70" fill="#e4b86a" stroke="#fff3c4" stroke-width="2"/>
              <rect x="208" y="136" width="18" height="64" fill="#25364a"/>
              <rect x="230" y="128" width="20" height="72" fill="#4f2233"/>
              <rect x="52" y="230" width="22" height="68" fill="#284238"/>
              <rect x="80" y="226" width="18" height="72" fill="#593b21"/>
              <rect x="104" y="236" width="22" height="62" fill="#4a1e2e"/>
              <rect x="140" y="326" width="20" height="70" fill="#28374f"/>
              <rect x="166" y="334" width="18" height="62" fill="#634022"/>
            </g>
          </g>

          <!-- Right Towering Bookcase -->
          <g transform="translate(825, 95)">
            <rect width="310" height="420" fill="#241510" stroke="#4f3322" stroke-width="5"/>
            <g fill="#382218">
              <rect x="14" y="18" width="282" height="84"/>
              <rect x="14" y="116" width="282" height="84"/>
              <rect x="14" y="214" width="282" height="84"/>
              <rect x="14" y="312" width="282" height="84"/>
            </g>
            <g>
              <rect x="42" y="30" width="20" height="72" fill="#26433c"/><rect x="68" y="36" width="18" height="66" fill="#572634"/>
              <rect x="118" y="228" width="22" height="70" fill="#5eead4" opacity="0.82" stroke="#d9fff8" stroke-width="2"/>
              <rect x="146" y="234" width="18" height="64" fill="#3a283f"/>
              <rect x="170" y="224" width="20" height="74" fill="#613f20"/>
              <rect x="200" y="328" width="20" height="68" fill="#4d2430"/>
              <rect x="226" y="332" width="22" height="64" fill="#233745"/>
            </g>
          </g>

          <!-- Secret Rotating Bookshelf Door (Center) -->
          <g transform="translate(475, 200)">
            <rect x="-12" y="-12" width="274" height="318" rx="8" fill="#3b2619" stroke="#c89b54" stroke-width="4"/>
            <rect width="250" height="305" fill="#231510"/>
            <rect x="20" y="22" width="210" height="80" fill="#170f0c"/>
            <rect x="20" y="120" width="210" height="80" fill="#170f0c"/>
            <rect x="20" y="216" width="210" height="72" fill="#170f0c"/>
            <!-- Books silhouette -->
            <rect x="36" y="36" width="18" height="66" fill="#4e232c"/>
            <rect x="60" y="42" width="20" height="60" fill="#263847"/>
            <rect x="165" y="132" width="18" height="68" fill="#473355"/>
            <!-- Glowing Brass Cipher Lock -->
            <rect x="82" y="136" width="86" height="44" rx="8" fill="#120d17" stroke="#e4b86a" stroke-width="3"/>
            <text x="125" y="163" text-anchor="middle" fill="#ffd98a" font-family="JetBrains Mono,monospace" font-size="12" font-weight="700">CIPHER</text>
          </g>

          <!-- Reading Table with Banker Lamp & Tome -->
          <g transform="translate(410, 465)">
            <rect x="0" y="28" width="380" height="26" rx="4" fill="#4b2d1d" stroke="#22130c" stroke-width="2"/>
            <rect x="28" y="54" width="22" height="106" fill="#2d1a11"/>
            <rect x="330" y="54" width="22" height="106" fill="#2d1a11"/>
            <!-- Green banker lamp -->
            <rect x="40" y="18" width="44" height="10" rx="3" fill="#c89b54"/>
            <rect x="59" y="-22" width="6" height="40" fill="#c89b54"/>
            <path d="M36,-20 Q62,-44 88,-20 Z" fill="#10b981" stroke="#6ee7b7" stroke-width="2"/>
            <!-- Open ancient book -->
            <path d="M150,26 L210,16 L270,26 L270,10 L210,2 L150,10 Z" fill="#efe2c6" stroke="#b58d46" stroke-width="2"/>
            <line x1="210" y1="2" x2="210" y2="26" stroke="#785e3a" stroke-width="2"/>
            <!-- Floating Scroll / Book #3 -->
            <rect x="300" y="10" width="52" height="18" rx="4" fill="#a78bfa" stroke="#e9d5ff" stroke-width="1.5"/>
          </g>
        </svg>
      `,
      hotspots: [
        { id: 'l2_book_left', label: 'Gilded Folio (Book I)', icon: '📕', x: 21.5, y: 39, w: 9, h: 14, type: 'hidden' },
        { id: 'l2_book_right', label: 'Teal Grimoire (Book II)', icon: '📗', x: 80, y: 53, w: 9, h: 14, type: 'hidden' },
        { id: 'l2_book_table', label: 'Violet Ledger (Book III)', icon: '📘', x: 61.5, y: 70, w: 9, h: 10, type: 'hidden' },
        { id: 'l2_word_tome', label: 'Cipher Tome (Word Puzzle)', icon: '📜', x: 51.5, y: 70, w: 12, h: 12, type: 'puzzle' },
        { id: 'l2_secret_door', label: 'Rotating Bookshelf Lock', icon: '🚪', x: 50, y: 52, w: 20, h: 42, type: 'door' }
      ]
    },
    {
      id: 3,
      title: 'The Dark Laboratory',
      subtitle: 'Crack the sequence terminal and alchemical reagent equations to unlock the steel door.',
      objective: 'Solve the Chalkboard Sequence and open the 3-digit Reagent Safe.',
      timeLimit: 360,
      hints: [
        'For the sequence 2, 6, 12, 20, 30, look at the gaps: +4, +6, +8, +10... what comes next?',
        'Reagent math: 2C = 8 gives C=4; C+A = 11 gives A=7; A+2Z = 25 gives Z=9. The safe code is 479, and the sequence answer is 42.'
      ],
      svg: `
        <svg viewBox="0 0 1200 675" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="l3-wall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0f1720"/>
              <stop offset="100%" stop-color="#080c12"/>
            </linearGradient>
            <radialGradient id="l3-glow" cx="30%" cy="56%" r="36%">
              <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.22"/>
              <stop offset="100%" stop-color="#000" stop-opacity="0"/>
            </radialGradient>
          </defs>

          <rect width="1200" height="495" fill="url(#l3-wall)"/>
          <rect y="495" width="1200" height="180" fill="#11161c"/>
          <!-- Stone brick lines -->
          <g stroke="#1b2633" stroke-width="2" opacity="0.45">
            <line x1="0" y1="110" x2="1200" y2="110"/><line x1="0" y1="220" x2="1200" y2="220"/>
            <line x1="0" y1="330" x2="1200" y2="330"/><line x1="0" y1="440" x2="1200" y2="440"/>
          </g>
          <rect width="1200" height="675" fill="url(#l3-glow)"/>

          <!-- Slate Chalkboard (Sequence Puzzle) -->
          <g transform="translate(105, 115)">
            <rect x="-10" y="-10" width="380" height="205" rx="6" fill="#3a291f" stroke="#644a38" stroke-width="3"/>
            <rect width="360" height="185" fill="#102124"/>
            <text x="180" y="45" text-anchor="middle" fill="#99f6e4" font-family="JetBrains Mono,monospace" font-size="18" opacity="0.85">VOLTAGE SEQUENCE</text>
            <text x="180" y="102" text-anchor="middle" fill="#ffd98a" font-family="JetBrains Mono,monospace" font-size="26" font-weight="700">2, 6, 12, 20, 30, ?</text>
            <text x="180" y="148" text-anchor="middle" fill="#5eead4" font-family="JetBrains Mono,monospace" font-size="14" opacity="0.7">+4   +6   +8   +10  ...</text>
          </g>

          <!-- Copper Pipes -->
          <g stroke="#b87333" stroke-width="10" fill="none" opacity="0.65">
            <path d="M510 0 V140 H690 V0"/>
            <path d="M1080 0 V310 H980"/>
          </g>

          <!-- Riveted Steel Laboratory Door -->
          <g transform="translate(520, 175)">
            <rect x="-14" y="-12" width="188" height="332" rx="10" fill="#1f2933" stroke="#475569" stroke-width="5"/>
            <rect width="160" height="320" rx="4" fill="#27323f" stroke="#111827" stroke-width="3"/>
            <!-- Porthole window -->
            <circle cx="80" cy="110" r="36" fill="#0d1b24" stroke="#94a3b8" stroke-width="6"/>
            <circle cx="80" cy="110" r="24" fill="#14b8a6" opacity="0.22"/>
            <!-- Wheel Lock -->
            <circle cx="80" cy="212" r="28" fill="none" stroke="#e4b86a" stroke-width="6"/>
            <line x1="52" y1="212" x2="108" y2="212" stroke="#e4b86a" stroke-width="4"/>
            <line x1="80" y1="184" x2="80" y2="240" stroke="#e4b86a" stroke-width="4"/>
          </g>

          <!-- Lab Bench with Glowing Flasks -->
          <g transform="translate(95, 390)">
            <rect width="380" height="24" rx="4" fill="#2f3b47" stroke="#0f172a" stroke-width="2"/>
            <rect x="20" y="24" width="22" height="145" fill="#1d252e"/>
            <rect x="338" y="24" width="22" height="145" fill="#1d252e"/>
            <!-- Flask Crimson -->
            <path d="M75,-60 L75,-28 L48,0 L114,0 L87,-28 L87,-60 Z" fill="#f43f5e" opacity="0.82" stroke="#fda4af" stroke-width="2"/>
            <circle cx="81" cy="-16" r="5" fill="#ffe4e6" class="bubble-rise"/>
            <!-- Flask Amber -->
            <path d="M180,-72 L180,-34 L154,0 L218,0 L192,-34 L192,-72 Z" fill="#f59e0b" opacity="0.82" stroke="#fde68a" stroke-width="2"/>
            <circle cx="186" cy="-18" r="5" fill="#fef3c7" class="bubble-rise" style="animation-delay:-1s"/>
            <!-- Flask Azure -->
            <path d="M285,-64 L285,-30 L260,0 L322,0 L297,-30 L297,-64 Z" fill="#38bdf8" opacity="0.82" stroke="#bae6fd" stroke-width="2"/>
            <circle cx="291" cy="-14" r="5" fill="#e0f2fe" class="bubble-rise" style="animation-delay:-2s"/>
          </g>

          <!-- Wall Equation Plaque -->
          <g transform="translate(770, 145)">
            <rect width="290" height="150" rx="8" fill="#141e27" stroke="#5eead4" stroke-width="2.5"/>
            <text x="145" y="34" text-anchor="middle" fill="#5eead4" font-family="JetBrains Mono,monospace" font-size="14" font-weight="700">REAGENT EQUATIONS</text>
            <text x="145" y="68" text-anchor="middle" fill="#fda4af" font-family="JetBrains Mono,monospace" font-size="18">2 × Crimson = 8</text>
            <text x="145" y="98" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="18">Crimson + Amber = 11</text>
            <text x="145" y="128" text-anchor="middle" fill="#bae6fd" font-family="JetBrains Mono,monospace" font-size="18">Amber + 2 × Azure = 25</text>
          </g>

          <!-- Heavy Brass Combination Safe -->
          <g transform="translate(815, 365)">
            <rect width="190" height="195" rx="12" fill="#252c36" stroke="#c89b54" stroke-width="5"/>
            <rect x="20" y="20" width="150" height="155" rx="6" fill="#181f27" stroke="#475569" stroke-width="2"/>
            <circle cx="95" cy="96" r="40" fill="#11161d" stroke="#e4b86a" stroke-width="5"/>
            <circle cx="95" cy="96" r="14" fill="#e4b86a"/>
          </g>
        </svg>
      `,
      hotspots: [
        { id: 'l3_chalkboard', label: 'Sequence Chalkboard', icon: '⚡', x: 23.7, y: 31, w: 30, h: 28, type: 'puzzle' },
        { id: 'l3_equations', label: 'Reagent Formula Board', icon: '🧪', x: 76.2, y: 32.5, w: 24, h: 22, type: 'clue' },
        { id: 'l3_flasks', label: 'Bubbling Flasks', icon: '⚗️', x: 23.5, y: 56, w: 26, h: 16, type: 'clue' },
        { id: 'l3_safe', label: '3-Digit Lab Safe', icon: '🔐', x: 75.8, y: 68.5, w: 16, h: 28, type: 'puzzle' },
        { id: 'l3_door', label: 'Steel Laboratory Door', icon: '🚪', x: 50, y: 49, w: 14, h: 47, type: 'door' }
      ]
    },
    {
      id: 4,
      title: 'The Mystery Hall',
      subtitle: 'Complete the Memory Shrine, identify the Moon Portrait, and solve the Pattern Lock.',
      objective: 'Find the hidden objects, beat the Memory Match, and claim the Final Master Key.',
      timeLimit: 390,
      hints: [
        'Inspect the 4 Portraits and find the one featuring a Crescent Moon & Pocket Watch. Then match all 6 relic pairs at the Gilded Mirror.',
        'In the Pattern Lock, the repeating cycle is Moon → Star → Key. Pick the missing symbol to open the glass dome and claim the Final Key.'
      ],
      svg: `
        <svg viewBox="0 0 1200 675" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="l4-wall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#1b1224"/>
              <stop offset="100%" stop-color="#0d0913"/>
            </linearGradient>
            <radialGradient id="l4-spot" cx="50%" cy="62%" r="32%">
              <stop offset="0%" stop-color="#ffd98a" stop-opacity="0.28"/>
              <stop offset="100%" stop-color="#000" stop-opacity="0"/>
            </radialGradient>
          </defs>

          <rect width="1200" height="475" fill="url(#l4-wall)"/>
          <rect y="475" width="1200" height="200" fill="#17121f"/>
          <!-- Crimson carpet runner -->
          <polygon points="500,475 700,475 840,675 360,675" fill="#521626" stroke="#c89b54" stroke-width="4"/>
          <rect width="1200" height="675" fill="url(#l4-spot)"/>

          <!-- Vaulted Arch Exit -->
          <g transform="translate(505, 130)">
            <path d="M0 345 L0 95 A95 95 0 0 1 190 95 L190 345 Z" fill="#140d1d" stroke="#c89b54" stroke-width="7"/>
            <path d="M18 345 L18 98 A77 77 0 0 1 172 98 L172 345 Z" fill="#23162d" stroke="#6c4d24" stroke-width="3"/>
            <!-- Rune circle on door -->
            <circle cx="95" cy="185" r="34" fill="none" stroke="#a78bfa" stroke-width="3" stroke-dasharray="8 5"/>
            <text x="95" y="194" text-anchor="middle" fill="#e9d5ff" font-size="24">☾</text>
          </g>

          <!-- Left Portrait Gallery (Picture ID Puzzle) -->
          <g transform="translate(110, 145)">
            <rect width="265" height="220" rx="10" fill="#22172b" stroke="#e4b86a" stroke-width="4"/>
            <rect x="20" y="20" width="100" height="82" fill="#131020" stroke="#c89b54" stroke-width="2"/>
            <circle cx="70" cy="54" r="16" fill="#ffd98a" opacity="0.6"/>
            <rect x="145" y="20" width="100" height="82" fill="#131c2e" stroke="#5eead4" stroke-width="2"/>
            <text x="195" y="70" text-anchor="middle" fill="#bae6fd" font-size="30">☾</text>
            <rect x="20" y="118" width="100" height="82" fill="#261419" stroke="#c89b54" stroke-width="2"/>
            <text x="70" y="168" text-anchor="middle" fill="#fda4af" font-size="26">🌹</text>
            <rect x="145" y="118" width="100" height="82" fill="#16211d" stroke="#c89b54" stroke-width="2"/>
            <text x="195" y="168" text-anchor="middle" fill="#86efac" font-size="26">🕯️</text>
          </g>

          <!-- Right Gilded Memory Mirror -->
          <g transform="translate(835, 130)">
            <ellipse cx="120" cy="145" rx="102" ry="132" fill="#2e2038" stroke="#e4b86a" stroke-width="8"/>
            <ellipse cx="120" cy="145" rx="84" ry="112" fill="#131829" stroke="#5eead4" stroke-width="2" opacity="0.9"/>
            <path d="M70 85 L155 65 L120 140 Z" fill="#5eead4" opacity="0.1"/>
            <text x="120" y="154" text-anchor="middle" fill="#c2fff5" font-family="Cinzel,serif" font-size="16" letter-spacing="2">MEMORY</text>
          </g>

          <!-- Central Velvet Pedestal (Final Key under Pattern Dome) -->
          <g transform="translate(555, 455)">
            <rect x="-10" y="55" width="110" height="90" rx="6" fill="#2b1725" stroke="#c89b54" stroke-width="3"/>
            <rect x="-20" y="45" width="130" height="16" rx="4" fill="#6b1d33" stroke="#e4b86a" stroke-width="2"/>
            <!-- Glass Dome -->
            <path d="M4,45 A41,45 0 0 1 86,45 Z" fill="rgba(186,230,253,0.16)" stroke="#bae6fd" stroke-width="2"/>
            <text x="45" y="34" text-anchor="middle" fill="#ffd98a" font-size="26">🗝️</text>
          </g>

          <!-- Hidden Relic Candles (Left & Right) -->
          <g transform="translate(415, 365)">
            <rect width="20" height="75" fill="#d9cbb8"/>
            <ellipse cx="10" cy="-8" rx="7" ry="13" fill="#ffd98a" class="candle-flame"/>
          </g>
          <g transform="translate(765, 365)">
            <rect width="20" height="75" fill="#d9cbb8"/>
            <ellipse cx="10" cy="-8" rx="7" ry="13" fill="#ffd98a" class="candle-flame alt"/>
          </g>
        </svg>
      `,
      hotspots: [
        { id: 'l4_portraits', label: 'Portrait Gallery (Picture ID)', icon: '🖼️', x: 20.2, y: 38, w: 22, h: 33, type: 'puzzle' },
        { id: 'l4_mirror', label: 'Gilded Mirror (Memory Match)', icon: '🪞', x: 79.5, y: 40.5, w: 18, h: 39, type: 'puzzle' },
        { id: 'l4_pedestal', label: 'Key Pedestal (Pattern Lock)', icon: '🗝️', x: 50, y: 74, w: 12, h: 18, type: 'puzzle' },
        { id: 'l4_hidden_relic', label: 'Sconce Alcove (Hidden Object)', icon: '🪶', x: 35.4, y: 60, w: 8, h: 16, type: 'hidden' },
        { id: 'l4_door', label: 'Hallway Arch Door', icon: '🚪', x: 50, y: 41, w: 16, h: 35, type: 'door' }
      ]
    },
    {
      id: 5,
      title: 'The Final Escape',
      subtitle: 'Combine every clue from the manor to shatter all 3 seals on the Grand Exit Gate.',
      objective: 'Unlock the Clockwork Seal, Cipher Seal, and Master Keyhole to escape Blackwood Manor!',
      timeLimit: 360,
      hints: [
        'Open your Clue Journal (J) to review every discovery from Levels 1–4.',
        'Clock Seal: 3:15 • Cipher Seal: Password SHADE & Sequence 42 • Final Seal: Equip the Final Master Key and pick the Moon (☾) sigil.'
      ],
      svg: `
        <svg viewBox="0 0 1200 675" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="l5-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#1e2a47"/>
              <stop offset="55%" stop-color="#161428"/>
              <stop offset="100%" stop-color="#09070f"/>
            </linearGradient>
            <radialGradient id="l5-dawn" cx="50%" cy="22%" r="48%">
              <stop offset="0%" stop-color="#fde68a" stop-opacity="0.34"/>
              <stop offset="50%" stop-color="#38bdf8" stop-opacity="0.14"/>
              <stop offset="100%" stop-color="#000" stop-opacity="0"/>
            </radialGradient>
          </defs>

          <rect width="1200" height="675" fill="url(#l5-sky)"/>
          <rect width="1200" height="675" fill="url(#l5-dawn)"/>

          <!-- Grand Double Staircases -->
          <polygon points="0,330 340,460 340,675 0,675" fill="#18121f" stroke="#3b2b3d" stroke-width="3"/>
          <polygon points="1200,330 860,460 860,675 1200,675" fill="#18121f" stroke="#3b2b3d" stroke-width="3"/>
          <!-- Marble Floor -->
          <polygon points="340,460 860,460 1180,675 20,675" fill="#13101a" stroke="#c89b54" stroke-width="3"/>

          <!-- Sunrise Transom Window -->
          <g transform="translate(600, 175)">
            <path d="M-190,0 A190,140 0 0 1 190,0 Z" fill="#1c3554" stroke="#e4b86a" stroke-width="8"/>
            <path d="M-140,0 A140,102 0 0 1 140,0 Z" fill="#f59e0b" opacity="0.22"/>
            <line x1="0" y1="-140" x2="0" y2="0" stroke="#e4b86a" stroke-width="4"/>
            <line x1="-100" y1="-100" x2="0" y2="0" stroke="#e4b86a" stroke-width="3"/>
            <line x1="100" y1="-100" x2="0" y2="0" stroke="#e4b86a" stroke-width="3"/>
          </g>

          <!-- Colossal 3-Seal Grand Exit Gate -->
          <g transform="translate(425, 175)">
            <rect x="-18" y="-12" width="386" height="312" rx="8" fill="#2c221d" stroke="#e4b86a" stroke-width="6"/>
            <rect width="172" height="295" fill="#17121b" stroke="#4b372c" stroke-width="3"/>
            <rect x="178" y="0" width="172" height="295" fill="#17121b" stroke="#4b372c" stroke-width="3"/>
            <!-- 3 Glowing Seal Rings -->
            <circle cx="88" cy="118" r="24" fill="#0d111a" stroke="#ffd98a" stroke-width="4"/>
            <text x="88" y="124" text-anchor="middle" fill="#ffd98a" font-size="18">🕰️</text>
            <circle cx="175" cy="175" r="28" fill="#0d111a" stroke="#5eead4" stroke-width="4"/>
            <text x="175" y="182" text-anchor="middle" fill="#5eead4" font-size="18">🔐</text>
            <circle cx="262" cy="118" r="24" fill="#0d111a" stroke="#a78bfa" stroke-width="4"/>
            <text x="262" y="124" text-anchor="middle" fill="#e9d5ff" font-size="18">☾</text>
          </g>

          <!-- Clue Altar Pedestal (Left) -->
          <g transform="translate(185, 370)">
            <rect width="120" height="125" rx="8" fill="#221926" stroke="#c89b54" stroke-width="3"/>
            <rect x="20" y="18" width="80" height="58" fill="#120d17" stroke="#5eead4" stroke-width="2"/>
            <text x="60" y="52" text-anchor="middle" fill="#ffd98a" font-family="JetBrains Mono,monospace" font-size="12">CLUES</text>
          </g>

          <!-- Torches -->
          <g transform="translate(360, 265)">
            <rect width="14" height="55" fill="#523716"/>
            <ellipse cx="7" cy="-10" rx="10" ry="18" fill="#ffd98a" class="candle-flame"/>
          </g>
          <g transform="translate(826, 265)">
            <rect width="14" height="55" fill="#523716"/>
            <ellipse cx="7" cy="-10" rx="10" ry="18" fill="#ffd98a" class="candle-flame alt"/>
          </g>
        </svg>
      `,
      hotspots: [
        { id: 'l5_altar', label: 'Clue Summary Altar', icon: '📓', x: 20.5, y: 63, w: 12, h: 20, type: 'clue' },
        { id: 'l5_exit_gate', label: 'Grand 3-Seal Exit Gate', icon: '🚪', x: 50, y: 49, w: 32, h: 46, type: 'door' }
      ]
    }
  ];

  global.EscapeRooms = ROOMS;
})(window);
