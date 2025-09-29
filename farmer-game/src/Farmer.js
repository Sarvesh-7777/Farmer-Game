import { Entity } from './Entity.js';
import { WIDTH, HEIGHT, clamp } from './util.js';

export class Farmer extends Entity {
  constructor(x,y){
    super(x,y,34,34);
    this.baseSpeed = 260;
    this.speed = this.baseSpeed;
    this.vx=0; this.vy=0;
    this.color = '#8b5a2b';
    this.powerTimer = 0;

    // optional sprite sheet (4x4). Falls back to shapes if not present.
    this.sprite = new Image();
    this.sprite.src = 'sprites/farmer.png';
    this.row = 0; this.col = 0; this.fps = 10; this._anim = 0;
  }
  handleInput(input){
    const L=input.keys.has('ArrowLeft'), R=input.keys.has('ArrowRight');
    const U=input.keys.has('ArrowUp'),   D=input.keys.has('ArrowDown');
    this.vx = (R - L) * this.speed;
    this.vy = (D - U) * this.speed;
  }
  update(dt, game){
    if (this.powerTimer > 0){
      this.powerTimer = Math.max(0, this.powerTimer - dt);
      if (this.powerTimer === 0) this.speed = this.baseSpeed;
    }
    const oldX=this.x, oldY=this.y;
    this.x = clamp(this.x + this.vx*dt, 0, WIDTH - this.w);
    this.y = clamp(this.y + this.vy*dt, 0, HEIGHT - this.h);
    const hit = game.obstacles.some(o => (this.x < o.x+o.w && this.x+this.w > o.x && this.y < o.y+o.h && this.y+this.h > o.y));
    if (hit){ this.x=oldX; this.y=oldY; }

    // animation state
    const moving = Math.abs(this.vx) + Math.abs(this.vy) > 0.1;
    if (moving){
      if (Math.abs(this.vx) > Math.abs(this.vy)) this.row = (this.vx > 0) ? 2 : 1;
      else this.row = (this.vy > 0) ? 0 : 3;
      this._anim += dt * this.fps; this.col = Math.floor(this._anim) % 4;
    } else { this.col = 0; this._anim = 0; }
  }
  draw(ctx){
    const frameCols=4, frameRows=4;
    const sw = this.sprite.width / frameCols || 0;
    const sh = this.sprite.height / frameRows || 0;
    if (this.sprite.complete && sw && sh){
      const sx = this.col * sw, sy = this.row * sh;
      ctx.drawImage(this.sprite, sx, sy, sw, sh, this.x, this.y, this.w, this.h);
    } else {
      ctx.fillStyle=this.color; ctx.fillRect(this.x,this.y,this.w,this.h);
      ctx.fillStyle='#c28e0e';
      ctx.fillRect(this.x+4,this.y-6,this.w-8,8);
      ctx.fillRect(this.x+10,this.y-18,this.w-20,12);
    }
    if (this.powerTimer>0){
      ctx.strokeStyle='#daa520'; ctx.lineWidth=3;
      ctx.strokeRect(this.x-3,this.y-3,this.w+6,this.h+6);
    }
  }
  boost(mult=1.6, seconds=4){ this.speed=this.baseSpeed*mult; this.powerTimer=seconds; }
}
