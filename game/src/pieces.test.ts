import { describe, expect, it } from 'vitest';
import { rotateMatrix } from './pieces.ts';

const T = [
  [0, 1, 0],
  [1, 1, 1],
  [0, 0, 0],
];

describe('rotateMatrix', () => {
  it('turns a T clockwise', () => {
    expect(rotateMatrix(T, 1)).toEqual([
      [0, 1, 0],
      [0, 1, 1],
      [0, 1, 0],
    ]);
  });

  it('turns a T counter-clockwise', () => {
    expect(rotateMatrix(T, -1)).toEqual([
      [0, 1, 0],
      [1, 1, 0],
      [0, 1, 0],
    ]);
  });

  it('undoes a clockwise turn with a counter-clockwise one', () => {
    expect(rotateMatrix(rotateMatrix(T, 1), -1)).toEqual(T);
  });

  it('gets back to the start after four turns', () => {
    let shape = T;
    for (let i = 0; i < 4; i++) shape = rotateMatrix(shape, 1);
    expect(shape).toEqual(T);
  });

  it('does not change the matrix it was given', () => {
    const copy = T.map((row) => [...row]);
    rotateMatrix(T, 1);
    expect(T).toEqual(copy);
  });
});
