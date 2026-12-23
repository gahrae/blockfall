import { collides, createBoard, type Board } from './board.ts';
import { createPiece, randomType, type Piece } from './pieces.ts';

export class Game {
  board: Board = createBoard();
  piece: Piece = createPiece(randomType());
  dropInterval = 1000; // milliseconds between automatic drops
  private dropCounter = 0; // milliseconds since the last drop

  // Try to move the piece. Returns true if it moved, false if it was blocked.
  move(dx: number, dy: number): boolean {
    const moved = { ...this.piece, x: this.piece.x + dx, y: this.piece.y + dy };
    if (collides(this.board, moved)) return false;
    this.piece = moved;
    return true;
  }

  softDrop(): void {
    this.move(0, 1);
    this.dropCounter = 0; // restart the gravity timer so we don't double-drop
  }

  // Called every frame with the number of milliseconds since the last frame
  update(deltaMs: number): void {
    this.dropCounter += deltaMs;
    if (this.dropCounter >= this.dropInterval) {
      this.dropCounter = 0;
      this.move(0, 1);
    }
  }
}
