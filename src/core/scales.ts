import type { Point, Size } from './geometry.js';

/** Axis tick helpers shared by every cartesian chart. */
export const ChartAxis = {
  /**
   * A "nice" grid step for a max value, chosen on a log-magnitude basis so ticks
   * land on 1/2/5 multiples.
   */
  gridStep(maxValue: number): number {
    if (!(maxValue > 0) || !Number.isFinite(maxValue)) return 1;
    const magnitude = Math.floor(Math.log(maxValue) / Math.LN10);
    const base = Math.pow(10, magnitude);
    if (maxValue / base > 5) return base * 2;
    if (maxValue / base > 2) return base;
    return base / 2;
  },

  /** Evenly spaced tick values from 0..max, inclusive, with `count` steps. */
  ticks(max: number, count: number): number[] {
    if (count <= 0) return [];
    const out: number[] = [];
    for (let i = 0; i <= count; i++) out.push((max * i) / count);
    return out;
  },
};

/** The inset plotting rectangle for a cartesian chart (line/bar/scatter). */
export class ChartBounds {
  private constructor(
    readonly left: number,
    readonly top: number,
    readonly width: number,
    readonly height: number
  ) {}

  /** Insets `size` by a fractional `padding` on every edge (default 10%). */
  static padded(size: Size, padding = 0.1): ChartBounds {
    return new ChartBounds(
      size.width * padding,
      size.height * padding,
      size.width * (1 - padding * 2),
      size.height * (1 - padding * 2)
    );
  }

  /** Insets `size` by explicit edge insets (use when axis labels need room). */
  static insets(size: Size, left: number, top: number, right: number, bottom: number): ChartBounds {
    return new ChartBounds(left, top, size.width - left - right, size.height - top - bottom);
  }

  get right(): number {
    return this.left + this.width;
  }
  get bottom(): number {
    return this.top + this.height;
  }
}

/** Center + radius for a radial chart (pie/gauge/radar/polar/sunburst). */
export class RadialLayout {
  readonly center: Point;
  readonly radius: number;

  /** `scale` is the fraction of `min(width,height)/2` the radius fills. */
  constructor(size: Size, scale = 0.8) {
    this.center = { x: size.width / 2, y: size.height / 2 };
    this.radius = (Math.min(size.width, size.height) / 2) * scale;
  }

  /**
   * The point on a ray at `angle` (radians, 0 = +x, clockwise as y grows down)
   * at the given `distance` from center.
   */
  pointAt(angle: number, distance: number): Point {
    return {
      x: this.center.x + Math.cos(angle) * distance,
      y: this.center.y + Math.sin(angle) * distance,
    };
  }
}

/**
 * Pads or truncates `labels` to exactly `count` entries, so a mismatched label
 * array can never drive a different number of columns than the data.
 */
export function normalizedLabels(labels: readonly string[], count: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < count; i++) out.push(labels[i] ?? '');
  return out;
}
