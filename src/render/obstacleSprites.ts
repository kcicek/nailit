import type { Obstacle } from '../core/types.js';
import { world } from '../game/state.js';

// Simple image cache
const images: Record<string, HTMLImageElement> = {};
let loaded = false;
let pending: Promise<void> | null = null;

function loadOnce(): Promise<void> {
  if (loaded) return Promise.resolve();
  if (pending) return pending;
  // Using static relative paths; ensure assets folder is served (place alongside index.html or copy during build).
  // Use absolute-style paths relative to server root (index.html at root) so nested imports resolve predictably.
  const sources: Record<string, string> = {
    pebble: '/src/assets/pebble.svg',
    rock: '/src/assets/rock.svg',
  };
  const tasks = Object.entries(sources).map(([k, src]) => new Promise<void>((res) => {
    const img = new Image();
    img.onload = () => { images[k] = img; res(); };
    img.onerror = () => { console.warn('[obstacles] Failed to load', src); res(); };
    img.src = src;
  }));
  pending = Promise.all(tasks).then(() => { loaded = true; });
  return pending;
}

export async function ensureObstacleSprites() { await loadOnce(); }

export function drawObstacleSprite(ctx: CanvasRenderingContext2D, o: Obstacle) {
  const img = images[o.kind];
  if (!img) return; // not loaded yet
  const sp = { x: world.view.offsetX + o.pos.x * world.view.scale, y: world.view.offsetY + o.pos.y * world.view.scale };
  const r = o.radius * world.view.scale;
  const size = r * 2;
  ctx.save();
  ctx.translate(sp.x - r, sp.y - r);
  ctx.drawImage(img, 0, 0, size, size);
  ctx.restore();
}
