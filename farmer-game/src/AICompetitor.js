import { Entity } from './Entity.js';
import { clamp } from './util.js';

export class AICompetitor extends Entity {
  constructor(x, y) {
    super(x, y, 34, 34);
    // Make raw speeds lower than player (player base was 260)
    this.baseSpeed = 170;      // slower base
    this.maxBoost  = 20;       // tiny boost
    this.maxCap    = 210;      // hard cap under player top
    this.speedMult = 0.80;     // gets overridden by level (Game.applyLevelPreset)

    // “Brain” timing
    this.thinkEvery = 0.25;    // retarget every 250ms (not every frame)
    this._thinkAcc  = 0;
    this._target = null;

    // Don’t chain pickups instantly
    this.pickupCooldown = 0.5; // seconds between successful pickups
    this._pickupTimer   = 0;
  }

  // choose nearest crop but only every thinkEvery seconds
  _retarget(game) {
    const crops = game.crops;
    if (!crops.length) { this._target = null; return; }
    let t = null, bestD2 = Infinity;
    for (const c of crops) {
      const dx = (c.x - this.x), dy = (c.y - this.y);
      const d2 = dx*dx + dy*dy;
      if (d2 < bestD2) { bestD2 = d2; t = c; }
    }
    this._target = t;
  }

  update(dt, game) {
    // timers
    this._thinkAcc += dt;
    this._pickupTimer = Math.max(0, this._pickupTimer - dt);

    // retarget on cadence
    if (this._thinkAcc >= this.thinkEvery) {
      this._thinkAcc = 0;
      this._retarget(game);
    }
    const target = this._target;
    if (!target) return;

    // movement toward target
    const dx = target.x - this.x, dy = target.y - this.y;
    const dist = Math.hypot(dx, dy) || 1;

    // soft braking near target so it doesn't overshoot
    const near = Math.min(1, dist / 120);           // 0..1
    let speed = (this.baseSpeed + Math.min(this.maxBoost, dist * 0.15)) * this.speedMult * near;
    speed = Math.min(speed, this.maxCap);

    const vx = (dx / dist) * speed;
    const vy = (dy / dist) * speed;

    const oldX = this.x, oldY = this.y;
    this.x = clamp(this.x + vx * dt, 0, game.canvas.width - this.w);
    this.y = clamp(this.y + vy * dt, 0, game.canvas.height - this.h);

    // simple obstacle bump reaction
    const hit = game.obstacles.some(o => (
      this.x < o.x+o.w && this.x+this.w > o.x && this.y < o.y+o.h && this.y+this.h > o.y
    ));
    if (hit){
      this.x = oldX; this.y = oldY;
      // small perpendicular nudge to get unstuck
      this.y = clamp(this.y + (Math.random() < 0.5 ? -1 : 1) * 60 * dt,
                     0, game.canvas.height - this.h);
    }

    // pickup (respect cooldown)
    if (this._pickupTimer <= 0) {
      const grabbed = game.crops.find(c => (
        this.x < c.x+c.w && this.x+this.w > c.x &&
        this.y < c.y+c.h && this.y+this.h > c.y
      ));
      if (grabbed) {
        grabbed.dead = true;
        game._aiScore = (game._aiScore||0) + (game.CropPoints?.[grabbed.type] ?? 1);
        this._pickupTimer = this.pickupCooldown; // enforce delay before next pickup
      }
    }
  }

  draw(ctx){
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(this.x, this.y, this.w, this.h);
  }
}
