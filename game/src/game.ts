import { clearLines, collides, createBoard, merge, type Board } from './board.ts';
import { createPiece, randomType, rotateMatrix, type Piece } from './pieces.ts';

export class Game {
  board: Board = createBoard();
  piece: Piece = createPiece(randomType());
  over = false;
  dropInterval = 1000; // milliseconds between automatic drops
  private dropCounter = 0; // milliseconds since the last drop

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
    this.step();
    this.dropCounter = 0; // restart the gravity timer so we don't double-drop
  }

  // Called every frame with the number of milliseconds since the last frame
  update(deltaMs: number): void {
    if (this.over) return;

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
    clearLines(this.board);
    this.spawn();
  }

  private spawn(): void {
    this.piece = createPiece(randomType());
    // No room for the new piece? The stack has reached the top.
    if (collides(this.board, this.piece)) {
      this.over = true;
    }
  }
}
