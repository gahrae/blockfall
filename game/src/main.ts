import './style.css';
import { Game } from './game.ts';
import { draw } from './render.ts';

const canvas = document.querySelector<HTMLCanvasElement>('#board')!;
const ctx = canvas.getContext('2d')!;

let game = new Game();

const scoreEl = document.querySelector<HTMLElement>('#score')!;
const linesEl = document.querySelector<HTMLElement>('#lines')!;
const levelEl = document.querySelector<HTMLElement>('#level')!;

function updateStats(): void {
  scoreEl.textContent = game.score.toLocaleString();
  linesEl.textContent = String(game.lines);
  levelEl.textContent = String(game.level);
}

document.addEventListener('keydown', (event) => {
  if (game.over) {
    if (event.code === 'Enter') game = new Game(); // start a fresh game
    return;
  }

  switch (event.code) {
    case 'ArrowLeft':
      game.move(-1, 0);
      break;
    case 'ArrowRight':
      game.move(1, 0);
      break;
    case 'ArrowDown':
      game.softDrop();
      break;
    case 'ArrowUp':
    case 'KeyX':
      game.rotate(1);
      break;
    case 'KeyZ':
      game.rotate(-1);
      break;
    default:
      return; // not one of our keys, so let the browser handle it
  }
  event.preventDefault(); // stop the arrow keys from scrolling the page
});

let lastTime = 0;

function loop(time: number): void {
  const deltaMs = time - lastTime;
  lastTime = time;

  game.update(deltaMs);
  draw(ctx, game);
  updateStats();

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
