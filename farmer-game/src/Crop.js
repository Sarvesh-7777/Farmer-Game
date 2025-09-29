import { Entity } from './Entity.js';

export const CropPoints = { wheat:1, pumpkin:3, golden:5 };

export class Crop extends Entity {
  constructor(x,y,type='wheat'){
    super(x,y,20,26);
    this.type=type;
    this.sway = Math.random()*Math.PI*2;
  }
  update(dt){ this.sway += dt*2; }
  draw(ctx){
    const {x,y,w,h} = this;
    // stem
    ctx.strokeStyle = '#2f7d32'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x+w/2, y+h);
    ctx.quadraticCurveTo(x+w/2+Math.sin(this.sway)*3, y+h/2, x+w/2, y);
    ctx.stroke();
    // head by type 
    if (this.type==='wheat'){
      ctx.fillStyle = '#d9a441';
      ctx.beginPath(); ctx.ellipse(x+w/2,y,8,6,0,0,Math.PI*2); ctx.fill();
    } else if (this.type==='pumpkin'){
      ctx.fillStyle = '#dd6b20';
      ctx.beginPath(); ctx.ellipse(x+w/2,y+2,9,8,0,0,Math.PI*2); ctx.fill();
    } else {
      ctx.fillStyle = '#ffd54f';
      ctx.beginPath(); ctx.ellipse(x+w/2,y,9,9,0,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle = '#ffb300'; ctx.stroke();
    }
  }
}
