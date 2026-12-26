/* ==========================================================================
   Mystery Escape Room — Interactive Puzzle Renderers (All 7 Puzzle Types)
   ========================================================================== */

(function (global) {
  function createDialLock(digits, onSubmit) {
    const state = digits.map(() => 0);
    const wrap = document.createElement('div');
    const dials = document.createElement('div');
    dials.className = 'dial-group';

    state.forEach((_, idx) => {
      const unit = document.createElement('div');
      unit.className = 'dial-unit';

      const up = document.createElement('button');
      up.type = 'button';
      up.className = 'dial-btn';
      up.textContent = '▲';
      up.setAttribute('aria-label', `Increase digit ${idx + 1}`);

      const val = document.createElement('div');
      val.className = 'dial-val';
      val.textContent = '0';

      const down = document.createElement('button');
      down.type = 'button';
      down.className = 'dial-btn';
      down.textContent = '▼';
      down.setAttribute('aria-label', `Decrease digit ${idx + 1}`);

      up.addEventListener('click', () => {
        state[idx] = (state[idx] + 1) % 10;
        val.textContent = String(state[idx]);
        global.EscapeAudio.playClick();
      });
      down.addEventListener('click', () => {
        state[idx] = (state[idx] + 9) % 10;
        val.textContent = String(state[idx]);
        global.EscapeAudio.playClick();
      });

      unit.append(up, val, down);
      dials.appendChild(unit);
    });

    const row = document.createElement('div');
    row.className = 'puzzle-row';
    row.style.justifyContent = 'center';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-primary';
    btn.textContent = 'Unlock Combination';
    btn.addEventListener('click', () => onSubmit(state.join('')));
    row.appendChild(btn);

    wrap.append(dials, row);
    return wrap;
  }

  function renderWordPuzzle(api) {
    const scrambled = ['T', 'N', 'R', 'A', 'E', 'L', 'N'];
    const answer = 'LANTERN';
    let picked = [];

    const container = document.createElement('div');
    container.innerHTML = `
      <p>The Cipher Tome's brass letters glow dimly. Arrange the scrambled tiles to solve the riddle:</p>
      <div class="clue-paper">"I have no voice yet banish the dark, hanging in the hall where shadows embark."</div>
    `;

    const targetBox = document.createElement('div');
    targetBox.className = 'word-target';
    const bankBox = document.createElement('div');
    bankBox.className = 'word-bank';

    function redraw() {
      targetBox.innerHTML = '';
      for (let i = 0; i < answer.length; i++) {
        const slot = document.createElement('button');
        slot.type = 'button';
        slot.className = 'letter-tile ' + (picked[i] ? 'slot-filled' : '');
        slot.textContent = picked[i] ? picked[i].ch : '';
        slot.setAttribute('aria-label', picked[i] ? `Remove ${picked[i].ch}` : 'Empty letter slot');
        slot.addEventListener('click', () => {
          if (!picked[i]) return;
          picked.splice(i, 1);
          global.EscapeAudio.playClick();
          redraw();
        });
        targetBox.appendChild(slot);
      }

      bankBox.innerHTML = '';
      scrambled.forEach((ch, idx) => {
        const used = picked.some(p => p.idx === idx);
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = 'letter-tile';
        tile.textContent = ch;
        tile.disabled = used;
        tile.addEventListener('click', () => {
          if (picked.length >= answer.length) return;
          picked.push({ ch, idx });
          global.EscapeAudio.playClick();
          redraw();
        });
        bankBox.appendChild(tile);
      });
    }

    const actions = document.createElement('div');
    actions.className = 'puzzle-row';
    actions.style.justifyContent = 'center';

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'btn btn-ghost';
    clearBtn.textContent = 'Clear';
    clearBtn.addEventListener('click', () => {
      picked = [];
      redraw();
    });

    const submitBtn = document.createElement('button');
    submitBtn.type = 'button';
    submitBtn.className = 'btn btn-primary';
    submitBtn.textContent = 'Verify Word';
    submitBtn.addEventListener('click', () => {
      const guess = picked.map(p => p.ch).join('');
      if (guess.length < answer.length) {
        api.feedback('error', `Place all ${answer.length} letters before verifying.`);
        return;
      }
      if (guess === answer) {
        api.solveWord();
      } else {
        api.registerMistake();
        api.feedback('error', `"${guess}" doesn't match the riddle. Think of a hanging flame that lights a dark hall.`);
      }
    });

    actions.append(clearBtn, submitBtn);
    container.append(targetBox, bankBox, actions);
    redraw();
    return container;
  }

  function renderMemoryPuzzle(api) {
    const symbols = ['🗝️', '☾', '🕯️', '🪶', '⏳', '🧭'];
    const deck = [...symbols, ...symbols]
      .map(sym => ({ sym, sort: Math.random(), matched: false }))
      .sort((a, b) => a.sort - b.sort);

    let flipped = [];
    let locked = false;
    let matches = 0;

    const wrap = document.createElement('div');
    const info = document.createElement('p');
    info.innerHTML = 'Match all <strong>6 pairs</strong> of haunted manor relics reflected in the Gilded Mirror to awaken its secret clue.';
    const status = document.createElement('div');
    status.className = 'hidden-chips';
    const counter = document.createElement('span');
    counter.className = 'obj-chip';
    counter.textContent = 'Matches: 0 / 6';
    status.appendChild(counter);

    const grid = document.createElement('div');
    grid.className = 'memory-grid';

    deck.forEach((card, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'memory-card';
      btn.textContent = '✦';
      btn.setAttribute('aria-label', `Mirror card ${idx + 1}`);

      btn.addEventListener('click', () => {
        if (locked || card.matched || flipped.some(f => f.idx === idx)) return;
        global.EscapeAudio.playClick();
        btn.classList.add('flipped');
        btn.textContent = card.sym;
        flipped.push({ idx, btn, card });

        if (flipped.length === 2) {
          locked = true;
          const [a, b] = flipped;
          if (a.card.sym === b.card.sym) {
            a.card.matched = true;
            b.card.matched = true;
            a.btn.classList.add('matched');
            b.btn.classList.add('matched');
            matches += 1;
            counter.textContent = `Matches: ${matches} / 6`;
            global.EscapeAudio.playPickup();
            flipped = [];
            locked = false;

            if (matches === symbols.length) {
              api.solveMemory();
            }
          } else {
            global.EscapeAudio.playError();
            setTimeout(() => {
              a.btn.classList.remove('flipped');
              b.btn.classList.remove('flipped');
              a.btn.textContent = '✦';
              b.btn.textContent = '✦';
              flipped = [];
              locked = false;
            }, 680);
          }
        }
      });

      grid.appendChild(btn);
    });

    wrap.append(info, status, grid);
    return wrap;
  }

  function renderPortraitPuzzle(api) {
    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <p>Four dusty portraits line the western wall. A gilded plaque beneath them whispers:</p>
      <div class="clue-paper">"Seek the heirloom hidden beneath the <strong>Crescent Moon</strong> where midnight watches silently."</div>
    `;

    const portraits = [
      {
        id: 'sun',
        label: 'The Golden Sun',
        svg: `<svg viewBox="0 0 160 112"><rect width="160" height="112" fill="#1b1510"/><circle cx="80" cy="56" r="24" fill="#fbbf24"/><g stroke="#fde68a" stroke-width="3"><line x1="80" y1="16" x2="80" y2="26"/><line x1="80" y1="86" x2="80" y2="96"/><line x1="40" y1="56" x2="50" y2="56"/><line x1="110" y1="56" x2="120" y2="56"/></g></svg>`
      },
      {
        id: 'moon',
        label: 'Crescent & Watch',
        svg: `<svg viewBox="0 0 160 112"><rect width="160" height="112" fill="#101829"/><circle cx="80" cy="36" r="19" fill="#bae6fd"/><circle cx="88" cy="32" r="16" fill="#101829"/><circle cx="80" cy="80" r="18" fill="#1e293b" stroke="#e4b86a" stroke-width="3"/><line x1="80" y1="80" x2="80" y2="69" stroke="#ffd98a" stroke-width="2"/><line x1="80" y1="80" x2="89" y2="82" stroke="#ffd98a" stroke-width="2"/></svg>`
      },
      {
        id: 'rose',
        label: 'Crimson Rose',
        svg: `<svg viewBox="0 0 160 112"><rect width="160" height="112" fill="#231218"/><circle cx="80" cy="48" r="20" fill="#e11d48"/><circle cx="80" cy="48" r="10" fill="#fda4af" opacity="0.6"/><rect x="77" y="68" width="6" height="32" fill="#15803d"/></svg>`
      },
      {
        id: 'candle',
        label: 'The Lone Candle',
        svg: `<svg viewBox="0 0 160 112"><rect width="160" height="112" fill="#151b18"/><rect x="70" y="48" width="20" height="50" fill="#efe2c6"/><ellipse cx="80" cy="34" rx="9" ry="16" fill="#ffd98a"/></svg>`
      }
    ];

    const grid = document.createElement('div');
    grid.className = 'portrait-grid';
    portraits.forEach(p => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'portrait-card';
      card.innerHTML = `${p.svg}<span>${p.label}</span>`;
      card.addEventListener('click', () => {
        if (p.id === 'moon') {
          api.solvePortrait();
        } else {
          api.registerMistake();
          api.feedback('error', `"${p.label}" is just dust and canvas. Re-read the plaque carefully.`);
        }
      });
      grid.appendChild(card);
    });

    wrap.appendChild(grid);
    return wrap;
  }

  function renderPatternPuzzle(api) {
    const stages = [
      {
        seq: ['☾', '✦', '🗝️', '☾', '✦', '?'],
        options: ['🗝️', '🕯️', '🌹', '☾'],
        answer: '🗝️',
        prompt: 'Sequence 1 of 2: Complete the repeating astral cycle.'
      },
      {
        seq: ['▲', '◆', '●', '▲', '◆', '?'],
        options: ['▲', '◆', '●', '✦'],
        answer: '●',
        prompt: 'Sequence 2 of 2: Align the final geometric ward to lift the glass dome.'
      }
    ];

    let stageIdx = 0;
    const wrap = document.createElement('div');

    function draw() {
      const s = stages[stageIdx];
      wrap.innerHTML = `<p><strong>${s.prompt}</strong></p>`;
      const seqEl = document.createElement('div');
      seqEl.className = 'pattern-seq';
      s.seq.forEach(sym => {
        const box = document.createElement('div');
        box.className = 'pattern-box ' + (sym === '?' ? 'unknown' : '');
        box.textContent = sym;
        seqEl.appendChild(box);
      });

      const optsEl = document.createElement('div');
      optsEl.className = 'pattern-options';
      s.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pattern-opt';
        btn.textContent = opt;
        btn.addEventListener('click', () => {
          if (opt === s.answer) {
            global.EscapeAudio.playPickup();
            if (stageIdx + 1 < stages.length) {
              stageIdx += 1;
              api.feedback('success', 'First ward unlocked! One pattern remains.');
              draw();
            } else {
              api.solvePattern();
            }
          } else {
            api.registerMistake();
            api.feedback('error', `"${opt}" breaks the rhythm. Look at the repeating order of three symbols.`);
          }
        });
        optsEl.appendChild(btn);
      });

      wrap.append(seqEl, optsEl);
    }

    draw();
    return wrap;
  }

  function renderFinalGate(state, api) {
    const seals = state.flags.finalSeals || { clock: false, cipher: false, key: false };
    let pickedSigil = null;

    const wrap = document.createElement('div');
    wrap.innerHTML = `<p>Three iron seals bind Blackwood Manor's front gate. Check your <strong>Clue Journal (J)</strong> to recall every discovery.</p>`;

    const locks = document.createElement('div');
    locks.className = 'final-locks';

    // Seal 1: Clockwork Seal (3:15)
    const c1 = document.createElement('div');
    c1.className = `lock-card ${seals.clock ? 'unlocked' : ''}`;
    c1.innerHTML = `<div class="lock-head"><span>1. Clockwork Seal (Level 1 Clue)</span><span>${seals.clock ? '✓ UNLOCKED' : '🔒 SEALED'}</span></div>`;
    if (!seals.clock) {
      const p = document.createElement('p');
      p.textContent = 'Set the frozen time from The Locked Room (format H:MM):';
      const row = document.createElement('div');
      row.className = 'puzzle-row';
      const inp = document.createElement('input');
      inp.className = 'puzzle-input';
      inp.placeholder = 'e.g. 1:00';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-secondary';
      btn.textContent = 'Verify Time';
      btn.addEventListener('click', () => {
        const clean = inp.value.trim().replace(/\s+/g, '');
        if (clean === '3:15' || clean === '03:15' || clean === '315') {
          seals.clock = true;
          api.updateFinalSeal('clock');
        } else {
          api.registerMistake();
          api.feedback('error', 'The gears resist. Recall the hour the parlor clock froze.');
        }
      });
      row.append(inp, btn);
      c1.append(p, row);
    }

    // Seal 2: Cipher Seal (SHADE + 42)
    const c2 = document.createElement('div');
    c2.className = `lock-card ${seals.cipher ? 'unlocked' : ''}`;
    c2.innerHTML = `<div class="lock-head"><span>2. Cipher & Voltage Seal (Levels 2 & 3)</span><span>${seals.cipher ? '✓ UNLOCKED' : '🔒 SEALED'}</span></div>`;
    if (!seals.cipher) {
      const p = document.createElement('p');
      p.textContent = 'Enter the secret library password and the missing lab sequence number:';
      const row = document.createElement('div');
      row.className = 'puzzle-row';
      const pw = document.createElement('input');
      pw.className = 'puzzle-input';
      pw.placeholder = 'PASSWORD';
      const num = document.createElement('input');
      num.className = 'puzzle-input';
      num.placeholder = 'NUMBER';
      num.style.maxWidth = '120px';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-secondary';
      btn.textContent = 'Crack Seal';
      btn.addEventListener('click', () => {
        if (pw.value.trim().toUpperCase() === 'SHADE' && num.value.trim() === '42') {
          seals.cipher = true;
          api.updateFinalSeal('cipher');
        } else {
          api.registerMistake();
          api.feedback('error', 'Incorrect seal values. Check Level 2 password & Level 3 voltage sequence in your journal.');
        }
      });
      row.append(pw, num, btn);
      c2.append(p, row);
    }

    // Seal 3: Master Key + Moon Sigil
    const c3 = document.createElement('div');
    c3.className = `lock-card ${seals.key ? 'unlocked' : ''}`;
    c3.innerHTML = `<div class="lock-head"><span>3. Master Key & Moon Sigil (Level 4)</span><span>${seals.key ? '✓ UNLOCKED' : '🔒 SEALED'}</span></div>`;
    if (!seals.key) {
      const hasKey = state.inventory.some(i => i.id === 'final_key');
      const keyEquipped = state.selectedItem === 'final_key';
      const p = document.createElement('p');
      p.innerHTML = hasKey
        ? (keyEquipped ? 'Final Master Key equipped! Select the true Manor Sigil:' : 'Click the <strong>Final Master Key</strong> in your Inventory below, or press the button below after choosing the sigil.')
        : 'You must collect the Final Master Key from Level 4 first.';

      const sigils = document.createElement('div');
      sigils.className = 'sigil-choices';
      ['☀️', '☾', '🌹', '🕯️'].forEach(sym => {
        const sb = document.createElement('button');
        sb.type = 'button';
        sb.className = 'sigil-btn';
        sb.textContent = sym;
        sb.addEventListener('click', () => {
          pickedSigil = sym;
          sigils.querySelectorAll('.sigil-btn').forEach(x => x.classList.remove('selected'));
          sb.classList.add('selected');
          global.EscapeAudio.playClick();
        });
        sigils.appendChild(sb);
      });

      const row = document.createElement('div');
      row.className = 'puzzle-row';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-primary';
      btn.textContent = 'Turn Final Master Key';
      btn.addEventListener('click', () => {
        if (!hasKey) {
          api.feedback('error', 'Missing the Final Master Key from Level 4!');
          return;
        }
        if (pickedSigil === '☾') {
          seals.key = true;
          api.updateFinalSeal('key');
        } else {
          api.registerMistake();
          api.feedback('error', 'Choose the crescent symbol revealed by the Mystery Hall portrait & arch.');
        }
      });
      row.appendChild(btn);
      c3.append(p, sigils, row);
    }

    locks.append(c1, c2, c3);
    wrap.appendChild(locks);
    return wrap;
  }

  global.EscapePuzzles = {
    createDialLock,
    renderWordPuzzle,
    renderMemoryPuzzle,
    renderPortraitPuzzle,
    renderPatternPuzzle,
    renderFinalGate
  };
})(window);
