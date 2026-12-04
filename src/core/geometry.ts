/** A 2-D point in pixel space. */
export interface Point {
  readonly x: number;
  readonly y: number;
}

/** A width/height pair. */
export interface Size {
  readonly width: number;
  readonly height: number;
}

export function pt(x: number, y: number): Point {
  return { x, y };
}

/** Linear interpolation. */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

/** Distance between two points. */
export function distance(a: Point, b: Point): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}
