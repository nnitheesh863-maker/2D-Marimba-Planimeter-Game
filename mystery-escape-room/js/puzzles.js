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
