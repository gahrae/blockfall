import { COLS, ROWS } from './constants.ts';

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
