import type { Point } from './geometry.js';

/** Two decimals is sub-pixel at any realistic chart size and keeps markup small. */
function n(v: number): number {
  return Math.round(v * 100) / 100;
}

/** A straight-segment path through `points`, as an SVG `d` string. */
export function polylinePath(points: readonly Point[]): string {
  let d = '';
  points.forEach((p, i) => {
    d += `${i === 0 ? 'M' : 'L'}${n(p.x)},${n(p.y)}`;
  });
  return d;
}

/**
 * A Catmull-Rom smoothed path through `points`, expressed as cubic Béziers with
 * the classic 1/6 tangent. The control-point math is identical to every other
 * Drafter port, so curves match the Compose/Swift/Flutter output exactly.
 */
export function smoothPath(points: readonly Point[]): string {
  if (points.length < 3) return polylinePath(points);
  const at = (i: number) => points[Math.min(Math.max(i, 0), points.length - 1)] as Point;
  let d = `M${n(at(0).x)},${n(at(0).y)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    d +=
      `C${n(p1.x + (p2.x - p0.x) / 6)},${n(p1.y + (p2.y - p0.y) / 6)}` +
      ` ${n(p2.x - (p3.x - p1.x) / 6)},${n(p2.y - (p3.y - p1.y) / 6)}` +
      ` ${n(p2.x)},${n(p2.y)}`;
  }
  return d;
}

/**
 * Closes an open top edge (from {@link smoothPath} or {@link polylinePath})
 * down to `baseline` and back, producing the fillable area under a curve.
 */
export function areaPath(line: string, firstX: number, lastX: number, baseline: number): string {
  if (!line) return '';
  return `${line}L${n(lastX)},${n(baseline)}L${n(firstX)},${n(baseline)}Z`;
}

/** An open circular arc from angle `a0` to `a1` (radians, clockwise, 0 = +x). */
export function arcPath(cx: number, cy: number, r: number, a0: number, a1: number): string {
  const sweep = a1 - a0;
  if (Math.abs(sweep) >= Math.PI * 2 - 1e-6) {
    // SVG cannot draw a full turn as one arc: split it into two halves.
    const mid = a0 + sweep / 2;
    return arcPath(cx, cy, r, a0, mid) + arcTo(cx, cy, r, mid, a1);
  }
  return `M${n(cx + Math.cos(a0) * r)},${n(cy + Math.sin(a0) * r)}` + arcTo(cx, cy, r, a0, a1);
}

/**
 * A closed annular sector between radii `r0` (inner, 0 for a pie wedge) and
 * `r1` (outer), from angle `a0` to `a1` (radians, clockwise, 0 = +x).
 */
export function sectorPath(
  cx: number,
  cy: number,
  r0: number,
  r1: number,
  a0: number,
  a1: number
): string {
  if (Math.abs(a1 - a0) >= Math.PI * 2 - 1e-6) {
    const mid = (a0 + a1) / 2;
    return sectorPath(cx, cy, r0, r1, a0, mid) + sectorPath(cx, cy, r0, r1, mid, a1);
  }
  const outer = arcPath(cx, cy, r1, a0, a1);
  if (r0 <= 0) return `${outer}L${n(cx)},${n(cy)}Z`;
  return (
    `${outer}L${n(cx + Math.cos(a1) * r0)},${n(cy + Math.sin(a1) * r0)}` +
    arcTo(cx, cy, r0, a1, a0) +
    'Z'
  );
}

function arcTo(cx: number, cy: number, r: number, from: number, to: number): string {
  const large = Math.abs(to - from) > Math.PI ? 1 : 0;
  const clockwise = to > from ? 1 : 0;
  return `A${n(r)},${n(r)} 0 ${large} ${clockwise} ${n(cx + Math.cos(to) * r)},${n(cy + Math.sin(to) * r)}`;
}
