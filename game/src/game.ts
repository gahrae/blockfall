import { createBoard, type Board } from './board.ts';
import { createPiece, randomType, type Piece } from './pieces.ts';

export class Game {
  board: Board = createBoard();
  piece: Piece = createPiece(randomType());
}
