import './style.css';
import { Game } from './game.ts';
import { draw } from './render.ts';

const canvas = document.querySelector<HTMLCanvasElement>('#board')!;
const ctx = canvas.getContext('2d')!;

const game = new Game();
draw(ctx, game);
