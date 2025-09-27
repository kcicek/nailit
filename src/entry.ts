import { startGameLoop } from './app/bootstrap.js';

window.addEventListener('load', () => {
  const canvas = document.getElementById('game') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D not supported');
  startGameLoop(canvas, ctx);
});
// Removed stray fitView(world, canvas); line (undefined symbols) after refactor.
