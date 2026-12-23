import { clearLines, collides, createBoard, merge, type Board } from './board.ts';
import { createBag, createPiece, rotateMatrix, type Piece, type PieceType } from './pieces.ts';

// Points for clearing 1, 2, 3 or 4 lines at once (multiplied by the level)
const LINE_POINTS = [0, 100, 300, 500, 800];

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
  private dropCounter = 0; // milliseconds since the last drop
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
    }
    this.held = current;
    this.canHold = false;
    this.dropCounter = 0;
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

    this.dropCounter += deltaMs;
    if (this.dropCounter >= this.dropInterval) {
      this.dropCounter = 0;
      this.step();
    }
  }

  // Move down one row. If that's blocked, the piece has landed: lock it.
  // Returns true if the piece moved.
  private step(): boolean {
    if (this.move(0, 1)) return true;
    this.lock();
    return false;
  }

  private lock(): void {
    merge(this.board, this.piece);
    const cleared = clearLines(this.board);
    this.addLines(cleared);
    this.spawn();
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
    // No room for the new piece? The stack has reached the top.
    if (collides(this.board, this.piece)) {
      this.over = true;
    }
  }
}
