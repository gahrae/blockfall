import { COLS, ROWS } from './constants.ts';
import { COLORS, type Piece } from './pieces.ts';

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

// Copy a landed piece's blocks into the board so they stay there
export function merge(board: Board, piece: Piece): void {
  piece.shape.forEach((row, r) => {
    row.forEach((value, c) => {
      const y = piece.y + r;
      if (value && y >= 0) {
        board[y][piece.x + c] = COLORS[piece.type];
      }
    });
  });
}

// Which rows are completely full? Returns their row numbers, top to bottom.
export function findFullRows(board: Board): number[] {
  const rows: number[] = [];
  board.forEach((row, y) => {
    if (row.every((cell) => cell !== null)) rows.push(y);
  });
  return rows;
}

// Remove the given rows and add the same number of empty rows at the top
export function removeRows(board: Board, rows: number[]): void {
  // Remove from the bottom up, so the row numbers still to remove stay correct
  for (const y of [...rows].sort((a, b) => b - a)) {
    board.splice(y, 1);
  }
  for (let i = 0; i < rows.length; i++) {
    board.unshift(emptyRow());
  }
}

// Remove every full row. Returns how many rows were cleared.
export function clearLines(board: Board): number {
  const rows = findFullRows(board);
  removeRows(board, rows);
  return rows.length;
}

// The colour of garbage blocks
const GARBAGE_COLOR = '#5b5675';

// Push every row up by one and add a grey "garbage" row with one random gap
// at the bottom. Returns true if that pushed blocks off the top of the board.
export function addGarbageRow(board: Board): boolean {
  const top = board.shift()!;
  const gap = Math.floor(Math.random() * COLS);
  board.push(Array.from({ length: COLS }, (_, x) => (x === gap ? null : GARBAGE_COLOR)));
  return top.some((cell) => cell !== null);
}
