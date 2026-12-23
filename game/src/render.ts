import { BLOCK_SIZE, COLS, ROWS } from './constants.ts';
import type { Board } from './board.ts';
import type { Game } from './game.ts';
import { COLORS, type Piece } from './pieces.ts';

const BOARD_BG = '#0a0816';
const GRID_LINE = 'rgba(255, 255, 255, 0.05)';

// Draw one square block with its top-left corner at pixel (px, py)
export function drawCell(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  size: number,
  color: string,
): void {
  ctx.fillStyle = color;
  ctx.fillRect(px + 1, py + 1, size - 2, size - 2);

  // A lighter strip along the top and a darker one along the bottom
  // give each block a little bit of depth
  const edge = Math.max(2, Math.floor(size / 6));
  ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.fillRect(px + 1, py + 1, size - 2, edge);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(px + 1, py + size - 1 - edge, size - 2, edge);
}

function drawGrid(ctx: CanvasRenderingContext2D): void {
  ctx.strokeStyle = GRID_LINE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 1; x < COLS; x++) {
    ctx.moveTo(x * BLOCK_SIZE + 0.5, 0);
    ctx.lineTo(x * BLOCK_SIZE + 0.5, ROWS * BLOCK_SIZE);
  }
  for (let y = 1; y < ROWS; y++) {
    ctx.moveTo(0, y * BLOCK_SIZE + 0.5);
    ctx.lineTo(COLS * BLOCK_SIZE, y * BLOCK_SIZE + 0.5);
  }
  ctx.stroke();
}

export function drawBoard(ctx: CanvasRenderingContext2D, board: Board): void {
  // Background
  ctx.fillStyle = BOARD_BG;
  ctx.fillRect(0, 0, COLS * BLOCK_SIZE, ROWS * BLOCK_SIZE);
  drawGrid(ctx);

  // Every block that has already landed
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const cell = board[y][x];
      if (cell !== null) {
        drawCell(ctx, x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, cell);
      }
    }
  }
}

export function drawPiece(ctx: CanvasRenderingContext2D, piece: Piece): void {
  const color = COLORS[piece.type];
  piece.shape.forEach((row, r) => {
    row.forEach((value, c) => {
      if (value) {
        const px = (piece.x + c) * BLOCK_SIZE;
        const py = (piece.y + r) * BLOCK_SIZE;
        drawCell(ctx, px, py, BLOCK_SIZE, color);
      }
    });
  });
}

// Darken the board and show a message on top of it
export function drawOverlay(
  ctx: CanvasRenderingContext2D,
  title: string,
  subtitle: string,
): void {
  const { width, height } = ctx.canvas;
  ctx.fillStyle = 'rgba(10, 8, 22, 0.75)';
  ctx.fillRect(0, 0, width, height);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 32px system-ui, sans-serif';
  ctx.fillText(title, width / 2, height / 2 - 10);

  ctx.fillStyle = '#8b87a8';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(subtitle, width / 2, height / 2 + 24);
}

// Draw one complete frame of the game
export function draw(ctx: CanvasRenderingContext2D, game: Game): void {
  drawBoard(ctx, game.board);
  drawPiece(ctx, game.piece);

  if (game.over) {
    drawOverlay(ctx, 'GAME OVER', 'Press Enter to play again');
  }
}
