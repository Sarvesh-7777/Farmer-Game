import { Game } from './src/Game.js';

const canvas = document.getElementById('game');
const game = new Game(canvas);

// keep keyboard focus on the canvas so arrows go to the game
const focusCanvas = () => canvas && canvas.focus();
focusCanvas();

document.getElementById('btnStart').addEventListener('click', () => { 
  focusCanvas(); 
  game.start(); 
});
document.getElementById('btnReset').addEventListener('click', () => { 
  focusCanvas(); 
  game.reset(); 
});

const btnLevelDown = document.getElementById('btnLevelDown');
const btnLevelUp   = document.getElementById('btnLevelUp');

btnLevelDown.addEventListener('click', () => { focusCanvas(); game.nudgeLevel(-1); });
btnLevelUp  .addEventListener('click', () => { focusCanvas(); game.nudgeLevel(+1); });
