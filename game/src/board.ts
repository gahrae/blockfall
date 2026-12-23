import { COLS, ROWS } from './constants.ts';
import type { Piece } from './pieces.ts';

// A cell is either empty (null) or holds the colour of the block that landed there
export type Cell = string | null;

// The board is a grid of rows: board[y][x]
export type Board = Cell[][];

function emptyRow(): Cell[] {
  return new Array<Cell>(COLS).fill(null);
}

export function createBoard(): Board {
  return Array.from({ length: ROWS }, () => emptyRow());
}

// Would this piece overlap a wall, the floor, or a block that has landed?
export function collides(board: Board, piece: Piece): boolean {
  for (let r = 0; r < piece.shape.length; r++) {
    for (let c = 0; c < piece.shape[r].length; c++) {
      if (piece.shape[r][c] === 0) continue; // empty part of the shape

      const x = piece.x + c;
      const y = piece.y + r;

      if (x < 0 || x >= COLS || y >= ROWS) return true; // outside the walls or below the floor
      if (y >= 0 && board[y][x] !== null) return true; // overlaps a landed block
    }
  }
  return false;
}
