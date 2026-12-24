/* ==========================================================================
   G1700: Marimba Planimeter — Arrow-Guided Interactive "How to Play"
   ========================================================================== */

(function (global) {
  const hasGSAP = typeof global.gsap !== 'undefined';

  // Four visual lessons pairing animated SVG callout arrows with concise player callouts
  const GUIDE_STEPS = [
    {
      pill: 'STEP 1 OF 4 • ENCLOSE BRASS NODES',
      title: 'Locate & Surround All Planimeter Nodes',
      desc: 'Each grid stage holds resonant brass Planimeter Nodes inside cells. Your traced boundary loop MUST enclose every active node.',
      callouts: [
        { arr: '↘', text: 'Glowing Brass Hubs = Planimeter Nodes that must sit INSIDE your loop.' },
        { arr: '★', text: 'Levels 1–3 are easy practice (2–3 nodes); Levels 4–5 add tides & dampeners.' }
      ],
      svg: `
        <defs>
          <marker id="arrGold" markerWidth="10" markerHeight="10" refX="7" refY="3.5" orient="auto">
            <polygon points="0 0, 8 3.5, 0 7" fill="#ffd166" />
          </marker>
        </defs>
        <rect width="480" height="300" fill="#0d0611"/>
        <g stroke="rgba(0,245,212,0.18)" stroke-width="1.5">
          ${Array.from({ length: 9 }, (_, i) => `<line x1="${60 + i * 45}" y1="45" x2="${60 + i * 45}" y2="255"/>`).join('')}
          ${Array.from({ length: 7 }, (_, i) => `<line x1="60" y1="${45 + i * 35}" x2="420" y2="${45 + i * 35}"/>`).join('')}
        </g>
        <rect x="150" y="115" width="180" height="70" rx="4" fill="rgba(0,245,212,0.14)" stroke="#00f5d4" stroke-width="3" stroke-dasharray="8 6" class="arrow-flow"/>
        <circle cx="172.5" cy="150" r="13" fill="#ffd166" stroke="#fff7ed" stroke-width="2.5"/>
        <circle cx="307.5" cy="150" r="13" fill="#ffd166" stroke="#fff7ed" stroke-width="2.5"/>
        <path d="M 92 66 Q 130 92 162 132" fill="none" stroke="#ffd166" stroke-width="3" marker-end="url(#arrGold)" class="arrow-bounce"/>
        <rect x="26" y="34" width="128" height="30" rx="8" fill="#1d1024" stroke="#ffd166"/>
        <text x="90" y="53" text-anchor="middle" fill="#ffd166" font-size="12" font-weight="bold" font-family="monospace">NODE #1 (ENCLOSE)</text>
        <path d="M 380 68 Q 345 96 318 132" fill="none" stroke="#ffd166" stroke-width="3" marker-end="url(#arrGold)" class="arrow-bounce"/>
        <rect x="322" y="34" width="132" height="30" rx="8" fill="#1d1024" stroke="#ffd166"/>
        <text x="388" y="53" text-anchor="middle" fill="#ffd166" font-size="12" font-weight="bold" font-family="monospace">NODE #2 (ENCLOSE)</text>
      `
    },
    {
      pill: 'STEP 2 OF 4 • TRACE THE BOUNDARY',
      title: 'Trace Along Grid Bars & Close Loop',
      desc: 'Steer the Mallet Wheel with Arrow Keys / WASD or Mouse Click-and-Drag. Follow the glowing arrows back to your Start Anchor!',
      callouts: [
        { arr: '→ ↓ ← ↑', text: 'Every grid step strikes a wooden bar & plays its marimba pitch.' },
        { arr: '◎', text: 'Return to the pulsing Start Anchor ring to close & calibrate.' }
      ],
      svg: `
        <defs>
          <marker id="arrCyan" markerWidth="10" markerHeight="10" refX="7" refY="3.5" orient="auto">
            <polygon points="0 0, 8 3.5, 0 7" fill="#00f5d4" />
          </marker>
        </defs>
        <rect width="480" height="300" fill="#0d0611"/>
        <g stroke="rgba(0,245,212,0.18)" stroke-width="1.5">
          ${Array.from({ length: 9 }, (_, i) => `<line x1="${60 + i * 45}" y1="45" x2="${60 + i * 45}" y2="255"/>`).join('')}
          ${Array.from({ length: 7 }, (_, i) => `<line x1="60" y1="${45 + i * 35}" x2="420" y2="${45 + i * 35}"/>`).join('')}
        </g>
        <circle cx="172.5" cy="150" r="10" fill="#ffd166" opacity="0.75"/>
        <circle cx="307.5" cy="150" r="10" fill="#ffd166" opacity="0.75"/>
        <path d="M 150 115 L 330 115" stroke="#00f5d4" stroke-width="4" marker-end="url(#arrCyan)" class="arrow-flow"/>
        <path d="M 330 115 L 330 185" stroke="#00f5d4" stroke-width="4" marker-end="url(#arrCyan)" class="arrow-flow"/>
        <path d="M 330 185 L 150 185" stroke="#00f5d4" stroke-width="4" marker-end="url(#arrCyan)" class="arrow-flow"/>
        <path d="M 150 185 L 150 124" stroke="#4ade80" stroke-width="4" marker-end="url(#arrCyan)" class="arrow-flow"/>
        <circle cx="150" cy="115" r="10" fill="none" stroke="#4ade80" stroke-width="3"/>
        <rect x="64" y="54" width="168" height="28" rx="8" fill="#0d2624" stroke="#00f5d4"/>
        <text x="148" y="72" text-anchor="middle" fill="#b5fff4" font-size="12" font-weight="bold" font-family="monospace">START &amp; CLOSE HERE</text>
        <rect x="130" y="218" width="220" height="32" rx="8" fill="#1d1024" stroke="#ffd166"/>
        <text x="240" y="238" text-anchor="middle" fill="#ffd166" font-size="12" font-weight="bold" font-family="monospace">ARROWS / WASD / MOUSE DRAG</text>
      `
    },
    {
      pill: 'STEP 3 OF 4 • EXACT AREA CALIBRATION',
      title: 'Match the Exact Target Area',
      desc: 'The planimeter dial computes enclosed grid squares in real time. Close the loop ONLY when Live Area equals the Target Area!',
      callouts: [
        { arr: '↗', text: 'Watch the Area HUD & Mallet Readout (e.g., 8 / 8 sq.u.).' },
        { arr: '✓', text: 'When Emerald Green lights up, follow the green return arrow home!' }
      ],
      svg: `
        <defs>
          <marker id="arrEm" markerWidth="10" markerHeight="10" refX="7" refY="3.5" orient="auto">
            <polygon points="0 0, 8 3.5, 0 7" fill="#4ade80" />
          </marker>
        </defs>
        <rect width="480" height="300" fill="#0d0611"/>
        <rect x="120" y="30" width="240" height="44" rx="12" fill="#13291b" stroke="#4ade80" stroke-width="2"/>
        <text x="240" y="57" text-anchor="middle" fill="#4ade80" font-size="16" font-weight="bold" font-family="monospace">AREA: 8 / 8 sq.u. ✓ EXACT!</text>
        <g transform="translate(105, 105)">
          ${Array.from({ length: 8 }, (_, k) => {
            const c = k % 4, r = Math.floor(k / 4);
            return `<rect x="${c * 65}" y="${r * 55}" width="62" height="52" rx="6" fill="rgba(74,222,128,0.22)" stroke="#4ade80" stroke-width="2"/>
                    <text x="${c * 65 + 31}" y="${r * 55 + 31}" text-anchor="middle" fill="#fff7ed" font-size="13" font-family="monospace">${k + 1}</text>`;
          }).join('')}
        </g>
        <path d="M 356 112 Q 350 86 300 76" fill="none" stroke="#4ade80" stroke-width="3" marker-end="url(#arrEm)" class="arrow-bounce"/>
        <text x="240" y="255" text-anchor="middle" fill="#cbb6c8" font-size="13" font-family="sans-serif">Any polygon works if Area = Target &amp; all Nodes are enclosed!</text>
      `
    },
    {
      pill: 'STEP 4 OF 4 • TIDES & OFF-BEAT DAMPENERS',
      title: 'Unlock Levels 4–5: Tides & Dampeners',
      desc: 'Levels 1–3 are safe practice with guide arrows. In Levels 4–5, Ebb/Flood currents reverse and Off-Beat Dampeners pulse on every "AND" beat.',
      callouts: [
        { arr: '⇄', text: 'FLOOD ▶ & EBB ◀ reverse periodically — counter-steer or ride the drift.' },
        { arr: '🥁', text: 'Dampeners telegraph on downbeats (SAFE) and slam active on off-beats (AVOID!).' }
      ],
      svg: `
        <defs>
          <marker id="arrCrim" markerWidth="10" markerHeight="10" refX="7" refY="3.5" orient="auto">
            <polygon points="0 0, 8 3.5, 0 7" fill="#ff3b6b" />
          </marker>
          <marker id="arrTide" markerWidth="10" markerHeight="10" refX="7" refY="3.5" orient="auto">
            <polygon points="0 0, 8 3.5, 0 7" fill="#38bdf8" />
          </marker>
        </defs>
        <rect width="480" height="300" fill="#0d0611"/>
        <path d="M 60 72 L 210 72" stroke="#38bdf8" stroke-width="4" marker-end="url(#arrTide)" class="arrow-flow"/>
        <text x="135" y="54" text-anchor="middle" fill="#38bdf8" font-size="13" font-weight="bold" font-family="monospace">FLOOD CURRENT ▶</text>
        <path d="M 420 72 L 270 72" stroke="#00f5d4" stroke-width="4" marker-end="url(#arrTide)" class="arrow-flow"/>
        <text x="345" y="54" text-anchor="middle" fill="#00f5d4" font-size="13" font-weight="bold" font-family="monospace">◀ EBB CURRENT</text>
        <circle cx="240" cy="170" r="52" fill="rgba(255,59,107,0.18)" stroke="#ff3b6b" stroke-width="3" stroke-dasharray="6 4"/>
        <circle cx="240" cy="170" r="22" fill="#ff3b6b"/>
        <text x="240" y="175" text-anchor="middle" fill="#fff" font-size="12" font-weight="bold" font-family="monospace">OFF-BEAT</text>
        <path d="M 110 170 L 176 170" stroke="#ff3b6b" stroke-width="3" marker-end="url(#arrCrim)" class="arrow-bounce"/>
        <text x="72" y="165" text-anchor="middle" fill="#ff85a3" font-size="12" font-weight="bold" font-family="monospace">AVOID WHEN</text>
        <text x="72" y="182" text-anchor="middle" fill="#ff85a3" font-size="12" font-weight="bold" font-family="monospace">PULSING!</text>
        <rect x="90" y="246" width="300" height="28" rx="8" fill="#1d1024" stroke="#ffd166"/>
        <text x="240" y="264" text-anchor="middle" fill="#ffd166" font-size="12" font-weight="bold" font-family="monospace">BEAT: 1  [&amp;]  2  [&amp;]  3  [&amp;]  4  [&amp;]</text>
      `
    }
  ];

  let stepIdx = 0;
  let onStartCallback = null;
  let lastFocusedEl = null;

  // Renders the active walkthrough card, SVG diagram, and step indicator dots
  function render() {
    const s = GUIDE_STEPS[stepIdx];
    document.getElementById('guide-step-pill').textContent = s.pill;
    document.getElementById('guide-title').textContent = s.title;
    document.getElementById('guide-desc').textContent = s.desc;
    const svgEl = document.getElementById('guide-svg');
    svgEl.innerHTML = s.svg;
    svgEl.style.filter = 'drop-shadow(0 0 8px rgba(0, 245, 212, 0.28))';
    document.getElementById('guide-callouts').innerHTML = s.callouts
      .map(c => `<div class="guide-callout"><span class="arr-badge">${c.arr}</span><span>${c.text}</span></div>`)
      .join('');

    const dotsEl = document.getElementById('guide-dots');
    dotsEl.innerHTML = GUIDE_STEPS.map((_, i) =>
      `<button type="button" class="guide-dot ${i === stepIdx ? 'active' : ''}" data-step="${i}" aria-label="Step ${i + 1} of ${GUIDE_STEPS.length}" ${i === stepIdx ? 'aria-current="step"' : ''}></button>`
    ).join('');

    dotsEl.querySelectorAll('.guide-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        stepIdx = Number(dot.dataset.step);
        render();
      });
    });

    document.getElementById('guide-prev-btn').style.visibility = stepIdx === 0 ? 'hidden' : 'visible';
    document.getElementById('guide-next-btn').textContent =
      stepIdx === GUIDE_STEPS.length - 1 ? '▶ Play Current Level' : 'Next ▶';

    if (hasGSAP) {
      global.gsap.fromTo('#guide-svg', { scale: 0.96, autoAlpha: 0.45 }, { scale: 1, autoAlpha: 1, duration: 0.25, ease: 'power2.out' });
    }
  }

  function open(step = 0) {
    const modal = document.getElementById('guide-modal');
    lastFocusedEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    stepIdx = step;
    render();
    modal.classList.remove('hidden-layer');
    modal.setAttribute('aria-hidden', 'false');
    if (hasGSAP) {
      global.gsap.fromTo(modal, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.22 });
      global.gsap.fromTo('#guide-card', { y: 20, scale: 0.95, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.3, ease: 'back.out(1.4)' });
    }
    const closeBtn = document.getElementById('guide-close-btn');
    if (closeBtn) closeBtn.focus();
  }

  function close() {
    const modal = document.getElementById('guide-modal');
    const finishClose = () => {
      modal.classList.add('hidden-layer');
      modal.setAttribute('aria-hidden', 'true');
      if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
        lastFocusedEl.focus();
      }
      lastFocusedEl = null;
    };
    if (hasGSAP) {
      global.gsap.to(modal, {
        autoAlpha: 0,
        duration: 0.18,
        onComplete: finishClose
      });
    } else {
      finishClose();
    }
  }

  function init(startFn) {
    onStartCallback = startFn;
    const modal = document.getElementById('guide-modal');
    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });
    document.getElementById('guide-close-btn').addEventListener('click', close);
    document.getElementById('guide-prev-btn').addEventListener('click', () => {
      if (stepIdx > 0) { stepIdx--; render(); }
    });
    document.getElementById('guide-next-btn').addEventListener('click', () => {
      if (stepIdx < GUIDE_STEPS.length - 1) {
        stepIdx++;
        render();
      } else {
        close();
        if (onStartCallback) onStartCallback();
      }
    });
  }

  function handleKey(code) {
    const modal = document.getElementById('guide-modal');
    if (modal.classList.contains('hidden-layer')) return false;
    if (code === 'ArrowRight' && stepIdx < GUIDE_STEPS.length - 1) { stepIdx++; render(); }
    else if (code === 'Enter') {
      if (stepIdx < GUIDE_STEPS.length - 1) { stepIdx++; render(); }
      else { close(); if (onStartCallback) onStartCallback(); }
    }
    else if (code === 'ArrowLeft' && stepIdx > 0) { stepIdx--; render(); }
    else if (code === 'Escape') close();
    return true;
  }

  global.MarimbaGuide = { init, open, close, handleKey };
})(window);
