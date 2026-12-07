# Marimba Planimeter (G1700)

A trace-driven arcade puzzle game set inside glowing percussion amphitheaters. Instead of just dodging obstacles, you steer a mallet-mounted planimeter wheel across wooden marimba bars—drawing closed loops around resonant brass nodes to match exact grid areas while timing your moves around reversing tides and off-beat acoustic dampeners.

Every step across the grid strikes a real-time synthesized marimba note, turning each calibration loop into a short musical phrase.

## How the Game Works

- **Enclose the Nodes**: Each level places brass planimeter hubs inside specific grid cells. Whatever polygon you trace has to surround every active node.
- **Hit the Exact Area**: As you move along grid lines, the planimeter integrates your live enclosed square units using the Shoelace formula. Close the loop back at your starting anchor only when your area matches the target.
- **Tide Currents (Levels 3–5)**: Water currents alternate between **Flood** (`▶`) and **Ebb** (`◀`), nudging idle cursors along the grid and pushing you to adjust routes quickly.
- **Off-Beat Acoustic Dampeners (Levels 3–5)**: Dampener rings telegraph softly on the downbeat (safe to cross) and slam active on the off-beat (`&`), breaking your unclosed trace and costing a resonance heart if you get caught inside.

## 5-Level Progression

Only your current active level (and any levels you've already cleared) can be played—upcoming amphitheaters stay sealed until you unlock them in order:

| Level | Name | Nodes | Target Area | Tide Currents | Off-Beat Dampeners |
| :---: | :--- | :---: | :---: | :---: | :---: |
| **01** | Duo Warmup | 2 | `8 sq.u.` | Calm | Off (Practice) |
| **02** | Harmonic Wing | 2 | `12 sq.u.` | Calm | Off (Practice) |
| **03** | Triad Tideway | 3 | `10 sq.u.` | Reversing (7.0s) | 2 Active |
| **04** | Syncopated Basin | 3 | `14 sq.u.` | Reversing (6.0s) | 3 Active |
| **05** | Quartet Finale | 4 | `16 sq.u.` | Reversing (5.5s) | 4 Active |
