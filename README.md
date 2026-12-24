# Marimba Planimeter (G1700)

A trace-driven arcade puzzle game set inside glowing percussion amphitheaters. Instead of just dodging obstacles, you steer a mallet-mounted planimeter wheel across wooden marimba bars—drawing closed loops around resonant brass nodes to match exact grid areas while timing your moves around reversing tides and off-beat acoustic dampeners.

Every step across the grid strikes a real-time synthesized marimba note, turning each calibration loop into a short musical phrase.

## How the Game Works

- **Enclose the Nodes**: Each level places brass planimeter hubs inside specific grid cells. Whatever polygon you trace has to surround every active node.
- **Hit the Exact Area**: As you move along grid lines, the planimeter integrates your live enclosed square units using the Shoelace formula. Close the loop back at your starting anchor only when your area matches the target.
- **Tide Currents (Levels 4–5)**: Water currents alternate between **Flood** (`▶`) and **Ebb** (`◀`), nudging idle cursors along the grid and pushing you to adjust routes quickly.
- **Off-Beat Acoustic Dampeners (Levels 4–5)**: Dampener rings telegraph softly on the downbeat (safe to cross) and slam active on the off-beat (`&`), breaking your unclosed trace and costing a resonance heart if you get caught inside.

## 5-Level Progression

Levels 1–3 provide a smooth, easy practice ramp with guide arrows and calm tides, while Levels 4–5 introduce reversing currents and off-beat dampeners. Only your current active level (and any levels you've already cleared) can be played—upcoming amphitheaters stay sealed until you unlock them in order:

| Level | Name | Nodes | Target Area | Tide Currents | Off-Beat Dampeners |
| :---: | :--- | :---: | :---: | :---: | :---: |
| **01** | Duo Warmup | 2 | `6 sq.u.` | Calm | Off (Practice) |
| **02** | Harmonic Wing | 2 | `8 sq.u.` | Calm | Off (Practice) |
| **03** | Triad Harmony | 3 | `9 sq.u.` | Calm | Off (Practice) |
| **04** | Tidal Basin | 3 | `12 sq.u.` | Reversing (7.5s) | 2 Active |
| **05** | Quartet Finale | 4 | `16 sq.u.` | Reversing (6.0s) | 4 Active |

## Controls

- **Move / Trace**: `Arrow Keys` / `W A S D`, or **Click & Drag** across grid intersections
- **Lift / Drop Trace Pen**: `Space` (useful for repositioning in Levels 4–5 without leaving a trail)
- **Undo Last Step**: `Backspace`
- **Instant Restart**: `R`
- **Return to 3D Menu**: `Escape` (closes the guide modal first when open)
- **Arrow-Guided Walkthrough**: `H` (or click **How to Play**)

## Project Layout

```text
2D-Marimba-Planimeter-Game/
├── index.html                  # Main entry page
├── marimbaplanimeter.html      # Mirror entry page
├── vercel.json                 # Zero-config static hosting rules for Vercel
└── frontend/
    ├── css/
    │   └── styles.css          # Theme tokens, 5-level progression UI, responsive layout
    └── js/
        ├── threeScene.js       # 3D WebGL loading & landing amphitheater (Three.js + bloom)
        ├── audio.js            # Web Audio marimba synthesizer & beat SFX
        ├── levels.js           # 5-level grid definitions & localStorage unlock state
        ├── guide.js            # Interactive 4-step SVG arrow walkthrough
        └── game.js             # 2D Canvas planimeter engine, collisions & GSAP transitions
```

## Running Locally & Deploying

Because `threeScene.js` uses ES modules with an import map, serve the folder over a local HTTP server rather than opening it directly as `file://`:

```bash
python -m http.server 4173
```

Then open `http://localhost:4173/`. To deploy on Vercel, connect this repository (or run `vercel --prod`)—`vercel.json` configures static output directly from the repository root with clean URLs enabled.

## Tips for Higher Scores

- Wait on a downbeat (`1`, `2`, `3`, `4`) before stepping through a dampener's patrol corridor—dampeners only trigger collisions on the off-beats (`&`).
- Keep an eye on the live area badge next to your mallet; as soon as it turns emerald green, follow the return arrow straight back to your start anchor.
- Remaining resonance hearts award bonus points at the end of every stage.
- Visual feedback includes beveled rosewood marimba tiles, harmonic strike ripples, a 2-bone jointed brass planimeter arm, tidal wave ribbons, and a glowing 3D Three.js amphitheater intro.
- Accessibility features include `prefers-reduced-motion` support across CSS and WebGL animations, keyboard-navigable walkthrough controls with focus restoration, and ARIA live/pressed state annotations.
