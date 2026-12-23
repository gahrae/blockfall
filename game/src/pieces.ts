import { COLS } from './constants.ts';

// The seven piece types, named after the letter each one looks like
export type PieceType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';

// A shape is a small square grid: 1 = block, 0 = empty
export type Matrix = number[][];

export interface Piece {
  type: PieceType;
  shape: Matrix;
  x: number; // board column of the shape's top-left corner
  y: number; // board row of the shape's top-left corner
}

export const SHAPES: Record<PieceType, Matrix> = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  O: [
    [1, 1],
    [1, 1],
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0],
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0],
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0],
  ],
};

export const COLORS: Record<PieceType, string> = {
  I: '#ff5fa2',
  O: '#ffb547',
  T: '#7c5cff',
  S: '#2ee6c5',
  Z: '#ff6b6b',
  J: '#4cc9f0',
  L: '#b8f35a',
};

export const PIECE_TYPES = Object.keys(SHAPES) as PieceType[];

// A shuffled "bag" holding each of the seven pieces exactly once.
// Dealing pieces from bags means you never wait too long for any piece.
export function createBag(): PieceType[] {
  const bag = [...PIECE_TYPES];
  // Fisher-Yates shuffle
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

export function createPiece(type: PieceType): Piece {
  // Copy the shape so that rotating this piece never changes SHAPES itself
  const shape = SHAPES[type].map((row) => [...row]);
  return {
    type,
    shape,
    x: Math.floor((COLS - shape[0].length) / 2), // centred
    y: 0,
  };
}

// Return a rotated copy of a square matrix.
// direction 1 = clockwise, -1 = counter-clockwise
export function rotateMatrix(matrix: Matrix, direction: 1 | -1): Matrix {
  const n = matrix.length;
  return matrix.map((_row, r) =>
    matrix.map((_cell, c) =>
      direction === 1 ? matrix[n - 1 - c][r] : matrix[c][n - 1 - r],
    ),
  );
}
