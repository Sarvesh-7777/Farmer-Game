// src/Game.js
import { WIDTH, HEIGHT, TILE, State, clamp, aabb } from './util.js';
import { Farmer } from './Farmer.js';
import { Crop, CropPoints } from './Crop.js';
import { Scarecrow, Crow } from './Obstacle.js';
import { Input } from './Input.js';
import { AICompetitor } from './AICompetitor.js';

export class Game {
  constructor(canvas){
    if (!canvas){ throw new Error('Canvas #game not found'); }
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.state = State.MENU;

    // world
    this.player = new Farmer(WIDTH/2 - 17, HEIGHT - 80);
    this.crops = [];
    this.obstacles = [];
    this.enemies = [];

    // AI competitor
    this.ai = new AICompetitor(60, 60);
    this._aiScore = 0;
    this.CropPoints = CropPoints;

    // config (overridden by levels.json)
    this.config = { levels: [{ name: 'Level 1', goal: 15, spawnEvery: 1.0, crows: 0, aiSpeedMult: 0.8 }] };
    this.levelIndex = 0;

    // timing (counts UP from 0)
    this.lastTime = 0;
    this.elapsed = 0; // seconds

    // scoring & goal for the chosen level
    this.score = 0;
    this.goal = this.config.levels[0].goal;
    this.spawnEvery = this.config.levels[0].spawnEvery;

    // input
    this.input = new Input(this);

    // UI handles
    const get = id => document.getElementById(id);
    this.ui = {
      score:   get('score'),
      aiscore: get('aiscore'),
      time:    get('time'),
      goal:    get('goal'),
      status:  get('status'),
      level:   get('level'),
    };
    this.syncUI();

    // resize (kept for symmetry, fixed-size canvas)
    this._onResize = this.onResize.bind(this);
    window.addEventListener('resize', this._onResize);

    // RAF loop
    // Arrow keeps lexical `this` → inside tick, `this` is the Game instance,
  // so `this.update()` and `this.render()` work even when RAF calls it.
  // Q1(a): Arrow function preserves lexical `this` (Game), unlike a normal function that would default to window/global.

    this.tick = (ts) => {
      const dt = Math.min((ts - this.lastTime) / 1000, 0.033);
      this.lastTime = ts;
      this.update(dt);
      this.render();
      requestAnimationFrame(this.tick);
    };

    // load level presets
    this.loadConfig();
  }

  onResize(){ /* fixed canvas size; handle DPR here if desired */ }

  async loadConfig(){
    try{
      const res = await fetch('./levels.json');
      if (res.ok){
        const cfg = await res.json();
        this.config = cfg;
        this.levelIndex = 0;
        this.applyLevelPreset(0);  // sets goal/spawn/crows/AI handicap
        this.syncUI();
      }
    }catch(e){
      // keep defaults on error
    }
  }

  // ----- Lifecycle -----

  start(){
    if (this.state === State.MENU || this.state === State.GAME_OVER || this.state === State.WIN){
      // keep chosen level; just reset round state
      this.resetRoundStateOnly();
      this.state = State.PLAYING;
      if (this.ui.status) this.ui.status.textContent = 'Playing…';
      requestAnimationFrame(this.tick);
    } else if (this.state === State.PAUSED){
      this.state = State.PLAYING;
      if (this.ui.status) this.ui.status.textContent = 'Playing…';
    }
  }

  reset(){
    // full reset back to menu; keep selected level
    this.state = State.MENU;
    this.player = new Farmer(WIDTH/2 - 17, HEIGHT - 80);
    this.crops.length = 0;
    this.obstacles.length = 0;
    this.enemies.length = 0;
    this.score = 0;
    this._aiScore = 0;
    this.elapsed = 0;

    // static obstacles
    this.obstacles.push(new Scarecrow(200,220), new Scarecrow(650,160));
    this.applyLevelPreset(this.levelIndex);
    this.syncUI();
    if (this.ui.status) this.ui.status.textContent = 'Menu';
  }

  resetRoundStateOnly(){
    this.player = new Farmer(WIDTH/2 - 17, HEIGHT - 80);
    this.crops.length = 0;
    this.enemies.length = 0;
    this.score = 0;
    this._aiScore = 0;
    this.elapsed = 0;
    this.lastTime = performance.now();

    // re-place static obstacles
    this.obstacles.length = 0;
    this.obstacles.push(new Scarecrow(200,220), new Scarecrow(650,160));

    // re-apply level preset to spawn crows & AI handicap
    this.applyLevelPreset(this.levelIndex);
    this.syncUI();
  }

  togglePause(){
    if (this.state === State.PLAYING){
      this.state = State.PAUSED;
      if (this.ui.status) this.ui.status.textContent = 'Paused';
    } else if (this.state === State.PAUSED){
      this.state = State.PLAYING;
      if (this.ui.status) this.ui.status.textContent = 'Playing…';
    }
  }

  // ----- UI / Presets -----

  syncUI(){
    if (this.ui.score)   this.ui.score.textContent   = String(this.score);
    if (this.ui.aiscore) this.ui.aiscore.textContent = String(this._aiScore|0);
    if (this.ui.time)    this.ui.time.textContent    = this.elapsed.toFixed(1);
    if (this.ui.goal)    this.ui.goal.textContent    = String(this.goal);
    if (this.ui.level)   this.ui.level.textContent   = String(this.levelIndex + 1);
  }

  /** Apply goal, spawn speed, crows, and AI handicap for the selected preset. */
  applyLevelPreset(i){
    const L = this.config.levels?.[i];
    if (!L) return;
    this.levelIndex = i;
    this.goal = L.goal;
    this.spawnEvery = L.spawnEvery ?? 0.9;

    // re-spawn crows for difficulty
    this.enemies.length = 0;
    for (let c = 0; c < (L.crows || 0); c++){
      this.enemies.push(new Crow(100 + 120*c, 80 + 60*c));
    }

    // per-level AI handicap (speed multiplier)
    if (this.ai) this.ai.speedMult = L.aiSpeedMult ?? 0.8;

    this.syncUI();
  }

  /** Level ± buttons (allowed only in Menu before a round starts) */
  nudgeLevel(delta){
    if (this.state !== State.MENU){
      if (this.ui.status) this.ui.status.textContent = 'Finish or Reset to change level.';
      return;
    }
    const total = this.config.levels?.length || 1;
    const next = Math.max(0, Math.min(total - 1, this.levelIndex + delta));
    if (next === this.levelIndex) return;
    this.applyLevelPreset(next);
  }

  // ----- Gameplay -----

  spawnCrop(){
    const gx = Math.floor(Math.random() * ((WIDTH - 2*TILE)/TILE)) * TILE + TILE;
    const gy = Math.floor(Math.random() * ((HEIGHT - 2*TILE)/TILE)) * TILE + TILE;
    // weighted crop types
    const r = Math.random();
    const type = r < 0.6 ? 'wheat' : r < 0.9 ? 'pumpkin' : 'golden';
    this.crops.push(new Crop(gx, gy, type));
  }

  /** Stop round immediately if someone hits the goal */
  checkWinnerAndStop(){
    if (this.score >= this.goal && this._aiScore >= this.goal){
      this.state = State.WIN;
      if (this.ui.status) this.ui.status.textContent = 'Tie! Both hit the goal.';
      return true;
    } else if (this.score >= this.goal){
      this.state = State.WIN;
      if (this.ui.status) this.ui.status.textContent = 'You win! First to goal.';
      return true;
    } else if (this._aiScore >= this.goal){
      this.state = State.GAME_OVER;
      if (this.ui.status) this.ui.status.textContent = 'AI wins! First to goal.';
      return true;
    }
    return false;
  }

  update(dt){
    if (this.state !== State.PLAYING) return;

    // timer counts UP
    this.elapsed += dt;

    // player
    this.player.handleInput(this.input);
    this.player.update(dt, this);

    // spawn crops
    this._accumSpawn = (this._accumSpawn || 0) + dt;
    while (this._accumSpawn >= (this.spawnEvery || 0.9)){
      this._accumSpawn -= (this.spawnEvery || 0.9);
      this.spawnCrop();
    }

    // enemies & AI (AI may change _aiScore)
    this.enemies.forEach(e => e.update(dt, this));
    if (this.ai) this.ai.update(dt, this);

    // collect crops (player)
    const collected = this.crops.filter(c => aabb(this.player, c));
    if (collected.length){
      let gained = 0;
      collected.forEach(c => { c.dead = true; gained += (CropPoints[c.type] || 1); });
      this.score += gained;
      if (Math.random() < 0.25) this.player.boost(1.6, 4);
    }

    // cleanup + per-crop updates
    this.crops = this.crops.filter(c => !c.dead);
    this.crops.forEach(c => c.update(dt, this));

    // check winner
    if (this.checkWinnerAndStop()){
      this.syncUI();
      return;
    }

    // UI
    this.syncUI();
  }

  // ----- Rendering -----

  render(){
    const ctx = this.ctx; if (!ctx) return;
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    // === FIELD BACKGROUND (alternating crop rows) ===
    const rowH = 28;
    for (let y = 0; y < HEIGHT; y += rowH) {
      ctx.fillStyle = (Math.floor(y / rowH) % 2 === 0) ? '#e8f6dc' : '#dff0d5';
      ctx.fillRect(0, y, WIDTH, rowH);
    }

    // subtle grid (horizontal + vertical) — FIXED verticals
    ctx.strokeStyle = '#c7e0bd';
    ctx.lineWidth = 1;
    for (let y = rowH; y < HEIGHT; y += rowH) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WIDTH, y); ctx.stroke();
    }
    const colW = 30;
    for (let x = colW; x < WIDTH; x += colW) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, HEIGHT); ctx.stroke();
    }

    // === BORDER FENCE ===
    ctx.strokeStyle = '#a77a45';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, WIDTH - 4, HEIGHT - 4);
    ctx.fillStyle = '#8b5e34';
    for (let x = 12; x < WIDTH; x += 90) { ctx.fillRect(x - 2, 0, 4, 10); ctx.fillRect(x - 2, HEIGHT - 10, 4, 10); }
    for (let y = 12; y < HEIGHT; y += 70){ ctx.fillRect(0, y - 2, 10, 4); ctx.fillRect(WIDTH - 10, y - 2, 10, 4); }

    // === ENTITIES ===
    this.crops.forEach(c => c.draw(ctx));
    this.obstacles.forEach(o => o.draw(ctx));
    this.enemies.forEach(e => e.draw(ctx));
    if (this.ai) this.ai.draw(ctx);
    this.player.draw(ctx);

    // === TEXT OVERLAYS ===
    ctx.fillStyle = '#333';
    ctx.font = '16px system-ui, sans-serif';
    if (this.state === State.MENU)         ctx.fillText('Select Level (±), then press Start', 20, 28);
    else if (this.state === State.PAUSED)  ctx.fillText('Paused (press P to resume)', 20, 28);
    else if (this.state === State.GAME_OVER) ctx.fillText('Round over. Press Reset for Menu', 20, 28);
    else if (this.state === State.WIN)     ctx.fillText('Round over. Press Reset for Menu', 20, 28);
  }

  dispose(){
    this.input.dispose();
    window.removeEventListener('resize', this._onResize);
  }
}
