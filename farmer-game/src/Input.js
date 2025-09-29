export class Input {
  constructor(game){
    this.game = game;
    this.keys = new Set();
    // We use .bind so we can later remove the exact same function with removeEventListener.
    // If we used an inline arrow in addEventListener, we couldn't remove it cleanly.
    this._onKeyDown = this.onKeyDown.bind(this);
    this._onKeyUp   = this.onKeyUp.bind(this);
    window.addEventListener('keydown', this._onKeyDown, { passive:false });
    window.addEventListener('keyup', this._onKeyUp, { passive:false });
  }
  onKeyDown(e){
    const block = ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '];
    if (block.includes(e.key)) e.preventDefault();
    if (e.key === 'p' || e.key === 'P') this.game.togglePause();
    this.keys.add(e.key);
  }
 
  onKeyUp(e){ this.keys.delete(e.key); }
  dispose(){
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
  }
}
