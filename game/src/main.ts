import './style.css';
import { Game } from './game.ts';
import { draw, drawPreview } from './render.ts';
import { COLS } from './constants.ts';
import { playSound } from './sound.ts';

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

// Our own key repeat for the left and right arrows (often called DAS,
// "delayed auto shift"): move once, wait SHIFT_DELAY_MS, then keep
// moving every SHIFT_REPEAT_MS for as long as the key is held.
const SHIFT_DELAY_MS = 150;
const SHIFT_REPEAT_MS = 40;
const heldArrows = new Set<string>();
let shiftDir = 0; // -1 = left, 1 = right, 0 = not shifting
let shiftTimer = 0;
let shiftRepeating = false;

function startShift(dir: number): void {
  shiftDir = dir;
  shiftTimer = 0;
  shiftRepeating = false;
  if (dir !== 0 && !game.clearing) game.move(dir, 0);
}

// Called every frame, like game.update()
function updateShift(deltaMs: number): void {
  if (shiftDir === 0 || game.over || game.paused || game.clearing) return;
  shiftTimer += deltaMs;
  const wait = shiftRepeating ? SHIFT_REPEAT_MS : SHIFT_DELAY_MS;
  if (shiftTimer >= wait) {
    shiftTimer = 0;
    shiftRepeating = true;
    game.move(shiftDir, 0);
  }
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
  if (game.paused || game.clearing) return; // ignore everything else while paused or flashing

  switch (event.code) {
    case 'ArrowLeft':
    case 'ArrowRight':
      // Ignore the operating system's repeats: updateShift() does our own
      if (!event.repeat) {
        heldArrows.add(event.code);
        startShift(event.code === 'ArrowLeft' ? -1 : 1);
      }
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

document.addEventListener('keyup', (event) => {
  if (!heldArrows.delete(event.code)) return; // not an arrow we were tracking
  const releasedDir = event.code === 'ArrowLeft' ? -1 : 1;
  if (releasedDir !== shiftDir) return; // let go of the other arrow: keep going

  // Still holding the opposite arrow? Shift that way instead.
  if (heldArrows.has('ArrowLeft')) startShift(-1);
  else if (heldArrows.has('ArrowRight')) startShift(1);
  else startShift(0);
});

// Pause automatically if you click away from the game
window.addEventListener('blur', () => {
  if (!game.paused) game.togglePause();
  // We won't hear keyup while the window is in the background, so forget the arrows
  heldArrows.clear();
  startShift(0);
});

// ---------- Touch and mouse gestures on the board ----------
// Tap to rotate, drag sideways to move, drag down to soft drop,
// and flick down quickly to hard drop.
interface Gesture {
  startY: number;
  startTime: number;
  lastX: number; // where the finger was when we last moved the piece
  lastY: number;
  moved: boolean;
}
let gesture: Gesture | null = null;

// The width of one board cell in screen pixels
function cellSize(): number {
  return canvas.getBoundingClientRect().width / COLS;
}

canvas.addEventListener('pointerdown', (event) => {
  canvas.setPointerCapture(event.pointerId); // keep getting events if the finger leaves the board
  gesture = {
    startY: event.clientY,
    startTime: event.timeStamp,
    lastX: event.clientX,
    lastY: event.clientY,
    moved: false,
  };
});

canvas.addEventListener('pointermove', (event) => {
  if (!gesture || game.over || game.paused || game.clearing) return;
  const cell = cellSize();

  // One column for every cell-width the finger travels sideways...
  while (event.clientX - gesture.lastX >= cell) {
    game.move(1, 0);
    gesture.lastX += cell;
    gesture.moved = true;
  }
  while (gesture.lastX - event.clientX >= cell) {
    game.move(-1, 0);
    gesture.lastX -= cell;
    gesture.moved = true;
  }
  // ...and one row for every cell-height it travels down
  while (event.clientY - gesture.lastY >= cell) {
    game.softDrop();
    gesture.lastY += cell;
    gesture.moved = true;
  }
});

canvas.addEventListener('pointerup', (event) => {
  if (!gesture) return;
  const distance = event.clientY - gesture.startY;
  const speed = distance / (event.timeStamp - gesture.startTime); // pixels per millisecond
  const wasTap = !gesture.moved;
  gesture = null;

  if (game.over) {
    if (wasTap) game = new Game(); // tap to play again
  } else if (game.paused) {
    if (wasTap) game.togglePause(); // tap to resume
  } else if (game.clearing) {
    // rows are flashing: ignore input until they're gone
  } else if (wasTap) {
    game.rotate(1);
  } else if (distance > cellSize() * 2 && speed > 1) {
    game.hardDrop(); // a quick flick down
  }
});

canvas.addEventListener('pointercancel', () => {
  gesture = null;
});

let lastTime = 0;

function loop(time: number): void {
  const deltaMs = time - lastTime;
  lastTime = time;

  updateShift(deltaMs);
  game.update(deltaMs);
  // Play a sound for everything that happened since the last frame
  for (const event of game.events) playSound(event);
  game.events = [];
  draw(ctx, game);
  drawPreview(nextCtx, game.next);
  drawPreview(holdCtx, game.held, !game.canHold);
  updateStats();

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
