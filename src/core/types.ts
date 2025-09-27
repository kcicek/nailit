export type Vec2 = { x: number; y: number };
export type Segment = { a: Vec2; b: Vec2; owner: number | 'start' };
export type Player = { id: number; color: string; last: Vec2 };
export type World = { width: number; height: number; view: { scale: number; offsetX: number; offsetY: number } };
export type Obstacle = { kind: 'pebble' | 'rock'; pos: Vec2; radius: number };

export enum AimPhase { X, Y, Idle }
export type AimState = {
  phase: AimPhase;
  tX: number; tY: number;
  dirX: number; dirY: number;
  intended?: Vec2;
  devX?: number; devY?: number;
};
