import { Vec2, World } from '../core/types.js';

export function fitView(world: World, canvas: HTMLCanvasElement) {
  const w = canvas.width, h = canvas.height;
  const sx = w / world.width, sy = h / world.height;
  const s = Math.min(sx, sy);
  world.view.scale = s;
  world.view.offsetX = (w - world.width * s) / 2;
  world.view.offsetY = (h - world.height * s) / 2;
}
export function worldToScreen(world: World, p: Vec2): Vec2 {
  return { x: world.view.offsetX + p.x * world.view.scale, y: world.view.offsetY + p.y * world.view.scale };
}
export function screenToWorld(world: World, p: Vec2): Vec2 {
  return { x: (p.x - world.view.offsetX) / world.view.scale, y: (p.y - world.view.offsetY) / world.view.scale };
}