import {
  addGarbageRow,
  collides,
  createBoard,
  findFullRows,
  merge,
  removeRows,
  type Board,
} from './board.ts';
import { createBag, createPiece, rotateMatrix, type Piece, type PieceType } from './pieces.ts';

// Points for clearing 1, 2, 3 or 4 lines at once (multiplied by the level)
const LINE_POINTS = [0, 100, 300, 500, 800];

// How long full rows flash before they disappear
const FLASH_MS = 150;

// How long a landed piece waits before it locks, and how many times
// moving or rotating can restart that wait (so nobody can stall forever)
const LOCK_DELAY_MS = 500;
const MAX_LOCK_RESETS = 15;

const GARBAGE_EVERY_MS = 10000; // a new garbage row every 10 seconds

// Things that happened, for main.ts to react to (for example with sounds)
export type GameEvent = 'move' | 'rotate' | 'lock' | 'clear' | 'gameover';

export class Game {
  board: Board = createBoard();
  piece: Piece;
  next: PieceType;
  score = 0;
  lines = 0;
  level = 1;
  over = false;
  paused = false;
  held: PieceType | null = null;
  canHold = true;
  clearing: { rows: number[]; timeLeft: number } | null = null; // rows flashing before removal
  events: GameEvent[] = []; // what happened since main.ts last looked
  private dropCounter = 0; // milliseconds since the last drop
  private lockTimer: number | null = null; // ms until the landed piece locks; null while falling
  private lockResets = 0;
  private garbageCounter = 0; // milliseconds since the last garbage row
  private bag: PieceType[] = [];

  constructor() {
    this.piece = createPiece(this.takeFromBag());
    this.next = this.takeFromBag();
  }

  // Milliseconds between automatic drops. Gets faster every level.
  get dropInterval(): number {
    return Math.max(50, 1000 * Math.pow(0.85, this.level - 1));
  }

  // Try to move the piece. Returns true if it moved, false if it was blocked.
  move(dx: number, dy: number): boolean {
    const moved = { ...this.piece, x: this.piece.x + dx, y: this.piece.y + dy };
    if (collides(this.board, moved)) return false;
    this.piece = moved;
    this.restartLockTimer();
    if (dx !== 0) this.events.push('move'); // sideways only, not every gravity step
    return true;
  }

  rotate(direction: 1 | -1): void {
    const shape = rotateMatrix(this.piece.shape, direction);

    // "Wall kicks": if the rotated piece doesn't fit where it is,
    // try nudging it sideways before giving up.
    const kicks = [0, -1, 1, -2, 2];
    for (const dx of kicks) {
      const candidate = { ...this.piece, shape, x: this.piece.x + dx };
      if (!collides(this.board, candidate)) {
        this.piece = candidate;
        this.restartLockTimer();
        this.events.push('rotate');
        return;
      }
    }
  }

  softDrop(): void {
    if (this.step()) this.score += 1; // 1 point per row soft-dropped
    this.dropCounter = 0; // restart the gravity timer so we don't double-drop
  }

  hardDrop(): void {
    const ghost = this.getGhost();
    this.score += (ghost.y - this.piece.y) * 2; // 2 points per row hard-dropped
    this.piece = ghost;
    this.lock();
    this.dropCounter = 0;
  }

  // Swap the current piece into the hold slot (once per piece)
  hold(): void {
    if (!this.canHold) return;

    const current = this.piece.type;
    if (this.held === null) {
      this.spawn(); // nothing held yet, so take the next piece
    } else {
      this.piece = createPiece(this.held);
      this.lockTimer = null; // the swapped-in piece starts falling afresh
      this.lockResets = 0;
    }
    this.held = current;
    this.canHold = false;
    this.dropCounter = 0;
  }

  // Is the piece resting on the floor or on landed blocks?
  private onGround(): boolean {
    return collides(this.board, { ...this.piece, y: this.piece.y + 1 });
  }

  // Moving or rotating a landed piece gives the player the full delay again
  private restartLockTimer(): void {
    if (this.lockTimer !== null && this.lockResets < MAX_LOCK_RESETS) {
      this.lockTimer = LOCK_DELAY_MS;
      this.lockResets++;
    }
  }

  // Where the piece would land if it dropped straight down right now
  getGhost(): Piece {
    let ghost = this.piece;
    while (!collides(this.board, { ...ghost, y: ghost.y + 1 })) {
      ghost = { ...ghost, y: ghost.y + 1 };
    }
    return ghost;
  }

  togglePause(): void {
    if (!this.over) this.paused = !this.paused;
  }

  // Called every frame with the number of milliseconds since the last frame
  update(deltaMs: number): void {
    if (this.over || this.paused) return;

    // While rows are flashing, count down instead of dropping
    if (this.clearing) {
      this.clearing.timeLeft -= deltaMs;
      if (this.clearing.timeLeft <= 0) {
        removeRows(this.board, this.clearing.rows);
        this.addLines(this.clearing.rows.length);
        this.clearing = null;
        this.spawn();
      }
      return;
    }

    // Every few seconds the floor rises
    this.garbageCounter += deltaMs;
    if (this.garbageCounter >= GARBAGE_EVERY_MS) {
      this.garbageCounter = 0;
      this.riseGarbage();
      if (this.over) return;
    }

    if (this.lockTimer !== null) {
      if (this.onGround()) {
        // Landed: count down to locking instead of dropping
        this.lockTimer -= deltaMs;
        if (this.lockTimer <= 0) this.lock();
        return;
      }
      this.lockTimer = null; // slid off a ledge, so it falls again
    }

    this.dropCounter += deltaMs;
    if (this.dropCounter >= this.dropInterval) {
      this.dropCounter = 0;
      this.step();
    }
  }

  private riseGarbage(): void {
    if (addGarbageRow(this.board)) {
      this.over = true; // the stack was pushed out of the top
      this.events.push('gameover');
      return;
    }
    // Everything moved up a row: lift the falling piece too if it now overlaps
    if (collides(this.board, this.piece)) {
      this.piece = { ...this.piece, y: this.piece.y - 1 };
    }
  }

  // Move down one row. If that's blocked, the piece has landed: start the
  // lock timer, and update() locks it when the time runs out.
  // Returns true if the piece moved.
  private step(): boolean {
    if (this.move(0, 1)) return true;
    this.lockTimer ??= LOCK_DELAY_MS; // start the timer, unless it's already running
    return false;
  }

  private lock(): void {
    merge(this.board, this.piece);
    const rows = findFullRows(this.board);
    this.events.push(rows.length > 0 ? 'clear' : 'lock');
    if (rows.length > 0) {
      // Flash the full rows first. update() removes them when time is up.
      this.clearing = { rows, timeLeft: FLASH_MS };
    } else {
      this.spawn();
    }
    this.canHold = true; // a new piece may be held again
  }

  private addLines(cleared: number): void {
    if (cleared === 0) return;
    this.score += LINE_POINTS[cleared] * this.level;
    this.lines += cleared;
    this.level = Math.floor(this.lines / 10) + 1; // level up every 10 lines
  }

  private takeFromBag(): PieceType {
    if (this.bag.length === 0) this.bag = createBag();
    return this.bag.pop()!;
  }

  private spawn(): void {
    this.piece = createPiece(this.next);
    this.next = this.takeFromBag();
    this.lockTimer = null; // a fresh piece starts falling
    this.lockResets = 0;
    // No room for the new piece? The stack has reached the top.
    if (collides(this.board, this.piece)) {
      this.over = true;
      this.events.push('gameover');
    }
  }
}
