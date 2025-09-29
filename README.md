# Farmer Harvest — HW2 (Graduate)
A modular ES6 JavaScript mini‑game where you race an AI farmer to harvest a fixed goal of crops. You select one **Level** (1–5) *before starting*; the timer counts **up from 0** and the round ends the moment either player reaches the goal.

## How to Run
1. Open a terminal in this project folder (where `index.html` lives).
2. Start a static server (pick one):
   - **Windows (Python):** `py -m http.server 8080`
   - **macOS/Linux (Python):** `python3 -m http.server 8080`
   - **VS Code:** use *Live Server* extension.
3. Go to `http://localhost:8080/index.html`

## How to Play
- Choose a **Level** with the ± buttons while on **Menu** (before starting).  
  - Level goals (fixed per level): **15, 30, 45, 60, 100**.  
  - Levels also tune spawn rate, number of crows, and AI handicap.
- Press **Start** → timer begins at **0.0s**. First to goal **wins** and round **stops**.
- Move with **← → ↑ ↓**. Press **P** to pause/resume. **Reset** returns to Menu.

## Features Implemented (Grad)
-  **ES6 module refactor**: `src/` classes (`Game`, `Farmer`, `Crop`, `Obstacle`, `AICompetitor`, `Input`, `util`).
-  **AI competitor** with per‑level speed handicap, retarget cadence, and pickup cooldown.
-  **Level presets** (fixed goals 15/30/45/60/100) configured via `levels.json` (+ spawn rate, crows, AI speed multiplier).
-  **Timer counts up**; first to goal ends the round (no mid‑round level ups).
-  **Crops with points**: wheat=1, pumpkin=3, golden=5; occasional speed boost power‑up.
-  **Obstacles and crows** (moving enemies).
- **Improved field rendering** (crop rows, grid, fence). 
-  **Accessibility & UX**: canvas gets focus; arrow keys don’t scroll the page.

## Where I used Arrow Functions, `this`, and `bind`
- **Arrow functions**
  - RAF loop: `this.tick = (ts) => { ... }` keeps lexical `this`.
  - Array callbacks: `crops.forEach(...)`, `filter`, etc.
- **`bind` to preserve context**
  - Keyboard handlers in `Input`:  
    `this._onKeyDown = this.onKeyDown.bind(this);`  
    `this._onKeyUp   = this.onKeyUp.bind(this);`
- **Understanding `this`**
  - In class instance methods (`Game.update`, `Farmer.update`), `this` refers to the instance.  
  - In event listeners & timers, we either use arrow functions (lexical `this`) or `.bind(this)` to avoid losing context.

## File Map
```
index.html
style.css
main.js
levels.json
src/
  ├─ Game.js
  ├─ Farmer.js
  ├─ Crop.js
  ├─ Obstacle.js
  ├─ AICompetitor.js
  ├─ Input.js
  └─ util.js
sprites/
  └─ farmer.png   
```
## Notes
- The AI is intentionally slower than the player. Tune per‑level handicap via `aiSpeedMult` in `levels.json`.
- To demo quickly, set Level 1 (goal 15) and reduce `spawnEvery` temporarily.
