import { Entity } from './Entity.js';

export class Scarecrow extends Entity {
  constructor(x,y){ super(x,y,26,46); }
  draw(ctx){
    const {x,y,w,h}=this;
    ctx.fillStyle='#9b7653';
    ctx.fillRect(x+w/2-3, y, 6, h);
    ctx.fillStyle='#c28e0e';
    ctx.beginPath(); ctx.arc(x+w/2, y+10, 10, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle='#6b4f2a'; ctx.lineWidth=4;
    ctx.beginPath(); ctx.moveTo(x, y+18); ctx.lineTo(x+w, y+18); ctx.stroke();
  }
}

export class Crow extends Entity {
  constructor(x,y){
    super(x,y,24,16);
    this.vx = (Math.random()<0.5?-1:1)*(120+Math.random()*60);
    this.vy = (Math.random()<0.5?-1:1)*(60+Math.random()*40);
  }
  update(dt, game){
    this.x += this.vx*dt; this.y += this.vy*dt;
    if (this.x<0||this.x>900-this.w) this.vx*=-1;
    if (this.y<0||this.y>540-this.h) this.vy*=-1;
    // collide with player → reduce nothing here (single round timing); could add effects if desired
  }
  draw(ctx){
    const {x,y,w,h}=this;
    ctx.fillStyle='#222';
    ctx.beginPath();
    ctx.ellipse(x+w/2,y+h/2, w/2, h/2, 0, 0, Math.PI*2);
    ctx.fill();
    ctx.fillRect(x+w/2, y+h/2-2, 10, 4);
  }
}
