# Mystery Escape Room — Interactive Puzzle Adventure

A dark, atmospheric, 5-level browser escape room game set inside the abandoned **Blackwood Manor**, built with HTML5, CSS3, modular JavaScript, procedural Web Audio SFX, bespoke inline SVG room scenes, and `localStorage` auto-save.

## Project Structure

```text
mystery-escape-room/
├── index.html          # Main menu, HUD, room stage, inventory dock, modals
├── css/
│   └── styles.css      # Atmospheric dark theme, animations & responsive design
└── js/
    ├── audio.js        # Procedural Web Audio mystery ambience & SFX
    ├── scenes.js       # 5 bespoke SVG room scenes & hotspot layouts
    ├── puzzles.js      # Interactive puzzle engines (all 7 puzzle types)
    └── game.js         # State management, timer, clues, inventory & localStorage
```

## How to Run

Open `mystery-escape-room/index.html` directly in any modern browser, or serve it locally:

```bash
python -m http.server 4173
```

Then visit `http://localhost:4173/mystery-escape-room/`.

## Levels & Puzzle Solutions (Answer Key)

| Level | Room | Puzzle Types | Solution |
| :---: | :--- | :--- | :--- |
| **1** | The Locked Room | Hidden object, clues, 3-digit lockbox | Clock frozen at **3:15** → Safe code **`315`** → Equip **Brass Key** |
| **2** | The Secret Library | Hidden books, word arrangement, password | Unscramble **`LANTERN`** → Password **`SHADE`** |
| **3** | The Dark Laboratory | Number sequence, math equations, safe | Sequence **`42`** (`+4, +6, +8, +10, +12`) • Safe **`479`** (`C=4, A=7, Z=9`) |
| **4** | The Mystery Hall | Hidden object, picture ID, memory match, pattern | Portrait: **Crescent & Watch** (`☾`) • Match 6 pairs • Patterns: **`🗝️`**, **`●`** → Equip **Final Master Key** |
| **5** | The Final Escape | Combined multi-lock finale | Seal 1: **`3:15`** • Seal 2: **`SHADE`** + **`42`** • Seal 3: **Final Master Key** + **`☾`** |

## Controls & Features

- **Mouse / Touch**: Click glowing objects in the room, equip keys from the Inventory tray, and interact with puzzles.
- **`H`**: Use a Hint (-40 pts)
- **`J`**: Open the Clue Journal
- **`M`**: Toggle Sound & Mystery Ambience
- **`Esc`**: Close active modal or Pause / Resume game
- **Auto-Save**: Progress, clues, unlocked levels, and best score are saved automatically in `localStorage`.
