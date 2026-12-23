import { describe, expect, it } from 'vitest';
import { clearLines, collides, createBoard } from './board.ts';
import { COLS, ROWS } from './constants.ts';
import { createPiece } from './pieces.ts';

describe('collides', () => {
  // A new T piece sits in columns 3-5, with its flat side on row 1
  it('is false for a new piece on an empty board', () => {
    expect(collides(createBoard(), createPiece('T'))).toBe(false);
  });

  it('is true past the left wall', () => {
    const piece = { ...createPiece('T'), x: -1 };
    expect(collides(createBoard(), piece)).toBe(true);
  });

  it('is true past the right wall', () => {
    const piece = { ...createPiece('T'), x: COLS - 2 };
    expect(collides(createBoard(), piece)).toBe(true);
  });

  it('is true below the floor', () => {
    const piece = { ...createPiece('T'), y: ROWS - 1 };
    expect(collides(createBoard(), piece)).toBe(true);
  });

  it('is true when it overlaps a landed block', () => {
    const board = createBoard();
    board[1][4] = '#fff';
    expect(collides(board, createPiece('T'))).toBe(true);
  });

  it('ignores the empty cells of the shape', () => {
    const board = createBoard();
    board[0][3] = '#fff'; // the top-left corner of the T's grid is empty
    expect(collides(board, createPiece('T'))).toBe(false);
  });
});

describe('clearLines', () => {
  it('clears two full rows at once', () => {
    const board = createBoard();
    board[19].fill('#fff');
    board[18].fill('#fff');
    expect(clearLines(board)).toBe(2);
    expect(board[19].every((cell) => cell === null)).toBe(true);
  });

  it('moves the rows above down', () => {
    const board = createBoard();
    board[19].fill('#fff');
    board[18][0] = '#abc';
    expect(clearLines(board)).toBe(1);
    expect(board[19][0]).toBe('#abc');
    expect(board.length).toBe(ROWS);
  });

  it('leaves a row with a gap alone', () => {
    const board = createBoard();
    board[19].fill('#fff');
    board[19][3] = null;
    expect(clearLines(board)).toBe(0);
    expect(board[19][0]).toBe('#fff');
  });
});
