import './style.css';
import { createBoard } from './board.ts';
import { drawBoard } from './render.ts';

const canvas = document.querySelector<HTMLCanvasElement>('#board')!;
const ctx = canvas.getContext('2d')!;

const board = createBoard();

// Temporary test blocks, just to prove drawing works
board[19][0] = '#ff5fa2';
board[19][1] = '#7c5cff';
board[18][0] = '#2ee6c5';

drawBoard(ctx, board);
