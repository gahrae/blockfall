import './style.css';
import { Game } from './game.ts';
import { draw, drawPreview } from './render.ts';

const canvas = document.querySelector<HTMLCanvasElement>('#board')!;
const ctx = canvas.getContext('2d')!;
const nextCtx = document.querySelector<HTMLCanvasElement>('#next')!.getContext('2d')!;
const holdCtx = document.querySelector<HTMLCanvasElement>('#hold')!.getContext('2d')!;

let game = new Game();

const scoreEl = document.querySelector<HTMLElement>('#score')!;
const linesEl = document.querySelector<HTMLElement>('#lines')!;
const levelEl = document.querySelector<HTMLElement>('#level')!;
const bestEl = document.querySelector<HTMLElement>('#best')!;

const BEST_KEY = 'blockfall-best';
let best = Number(localStorage.getItem(BEST_KEY)) || 0;

function updateStats(): void {
  if (game.score > best) {
    best = game.score;
    localStorage.setItem(BEST_KEY, String(best));
  }
  scoreEl.textContent = game.score.toLocaleString();
  linesEl.textContent = String(game.lines);
  levelEl.textContent = String(game.level);
  bestEl.textContent = best.toLocaleString();
}

document.addEventListener('keydown', (event) => {
  if (game.over) {
    if (event.code === 'Enter') game = new Game(); // start a fresh game
    return;
  }

  if (event.code === 'KeyP' || event.code === 'Escape') {
    game.togglePause();
    return;
  }
  if (game.paused) return; // ignore everything else while paused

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
    case 'Space':
      game.hardDrop();
      break;
    case 'KeyC':
    case 'ShiftLeft':
    case 'ShiftRight':
      game.hold();
      break;
    default:
      return; // not one of our keys, so let the browser handle it
  }
  event.preventDefault(); // stop the arrow keys from scrolling the page
});

// Pause automatically if you click away from the game
window.addEventListener('blur', () => {
  if (!game.paused) game.togglePause();
});

let lastTime = 0;

function loop(time: number): void {
  const deltaMs = time - lastTime;
  lastTime = time;

  game.update(deltaMs);
  draw(ctx, game);
  drawPreview(nextCtx, game.next);
  drawPreview(holdCtx, game.held, !game.canHold);
  updateStats();

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
