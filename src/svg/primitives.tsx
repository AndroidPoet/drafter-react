import { useId, type CSSProperties, type ReactNode } from 'react';
import type { Point } from '../core/geometry.js';
import { areaPath, polylinePath, smoothPath } from '../core/paths.js';
import { ChartAxis, normalizedLabels, type ChartBounds } from '../core/scales.js';
import { theme } from '../core/colors.js';

export type HAlign = 'start' | 'center' | 'end';
export type VAlign = 'top' | 'center' | 'bottom';

const ANCHOR = { start: 'start', center: 'middle', end: 'end' } as const;
const BASELINE = { top: 'text-before-edge', center: 'central', bottom: 'text-after-edge' } as const;

export interface LabelProps {
  readonly text: string;
  readonly x: number;
  readonly y: number;
  readonly color?: string;
  readonly fontSize?: number;
  readonly weight?: 400 | 500 | 600 | 700;
  readonly h?: HAlign;
  readonly v?: VAlign;
  readonly className?: string;
  readonly style?: CSSProperties;
}

/** A chart label anchored at `(x, y)` by `h`/`v`. */
export function Label({
  text,
  x,
  y,
  color = theme.label,
  fontSize = 11,
  weight = 400,
  h = 'start',
  v = 'top',
  className,
  style,
}: LabelProps) {
  if (!text) return null;
  return (
    <text
      x={x}
      y={y}
      fill={color}
      fontSize={fontSize}
      fontWeight={weight}
      textAnchor={ANCHOR[h]}
      dominantBaseline={BASELINE[v]}
      className={className}
      style={style}
    >
      {text}
    </text>
  );
}

/**
 * A soft vertical gradient fading from `color` at `topAlpha` to transparent,
 * with Drafter's `[a, a*0.45, 0]` stops. Reference it as `fill="url(#id)"`.
 */
export function AreaGradient({
  id,
  color,
  top,
  bottom,
  topAlpha = 0.32,
}: {
  readonly id: string;
  readonly color: string;
  readonly top: number;
  readonly bottom: number;
  readonly topAlpha?: number;
}) {
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={0} y1={top} x2={0} y2={bottom}>
      <stop offset={0} stopColor={color} stopOpacity={topAlpha} />
      <stop offset={0.5} stopColor={color} stopOpacity={topAlpha * 0.45} />
      <stop offset={1} stopColor={color} stopOpacity={0} />
    </linearGradient>
  );
}

/** A filled dot with a surface-coloured halo — marks line vertices. */
export function VertexDot({
  x,
  y,
  color,
  radius,
  className,
  style,
  children,
}: {
  readonly x: number;
  readonly y: number;
  readonly color: string;
  readonly radius: number;
  readonly className?: string;
  readonly style?: CSSProperties;
  /** Typically a `<title>` for the hover tooltip. */
  readonly children?: ReactNode;
}) {
  return (
    <g className={className} style={style}>
      <circle cx={x} cy={y} r={radius * 1.7} fill={theme.surface} />
      <circle cx={x} cy={y} r={radius} fill={color} />
      {children}
    </g>
  );
}

export interface SmoothLineProps {
  readonly points: readonly Point[];
  readonly color: string;
  /** The y the gradient fill closes down to. */
  readonly baseline: number;
  readonly strokeWidth?: number;
  readonly fill?: boolean;
  /** The leading-edge dot that rides the line as it traces in. */
  readonly endDot?: boolean;
  readonly smooth?: boolean;
}

/**
 * One line series: a traced stroke, an optional gradient area wiped in from the
 * left, and a dot that rides the leading edge — Drafter's signature reveal,
 * done entirely in CSS.
 */
export function SmoothLine({
  points,
  color,
  baseline,
  strokeWidth = 4,
  fill = true,
  endDot = true,
  smooth = true,
}: SmoothLineProps) {
  const gradientId = useId();
  const first = points[0];
  const last = points[points.length - 1];
  if (!first || !last || points.length < 2) return null;

  const line = smooth ? smoothPath(points) : polylinePath(points);
  const top = points.reduce((min, p) => Math.min(min, p.y), Infinity);

  return (
    <g>
      {fill ? (
        <>
          <defs>
            <AreaGradient id={gradientId} color={color} top={top} bottom={baseline} />
          </defs>
          <path
            className="d-wipe"
            d={areaPath(line, first.x, last.x, baseline)}
            fill={`url(#${gradientId})`}
          />
        </>
      ) : null}
      <path
        className="d-trace"
        d={line}
        pathLength={1}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {endDot ? (
        <g className="d-ride" style={{ offsetPath: `path("${line}")` }}>
          <circle r={strokeWidth * 1.5} fill={theme.surface} />
          <circle r={strokeWidth * 0.95} fill={color} />
        </g>
      ) : null}
    </g>
  );
}

const HUB = 2;

/**
 * Reveals its children with a clockwise sweep around `(cx, cy)`, the radial
 * counterpart of the line trace: a masked stroke as wide as the radius, traced
 * in. `startAngle` is in radians (0 = +x); the default starts at 12 o'clock.
 */
export function RadialSweep({
  cx,
  cy,
  radius,
  startAngle = -Math.PI / 2,
  children,
}: {
  readonly cx: number;
  readonly cy: number;
  readonly radius: number;
  readonly startAngle?: number;
  readonly children?: ReactNode;
}) {
  const maskId = useId();
  // Slightly oversized so the mask edge never antialiases against the artwork.
  const reach = radius + 4;
  return (
    <>
      <mask id={maskId} maskUnits="userSpaceOnUse" x={cx - reach} y={cy - reach} width={reach * 2} height={reach * 2}>
        {/* A stroke exactly as wide as its diameter collapses at the centre and
            renders stray wedges mid-sweep, so the hub is a plain dot instead. */}
        <circle cx={cx} cy={cy} r={HUB + 0.5} fill="#fff" />
        <circle
          className="d-trace"
          cx={cx}
          cy={cy}
          r={(reach + HUB) / 2}
          pathLength={1}
          fill="none"
          stroke="#fff"
          strokeWidth={reach - HUB}
          transform={`rotate(${(startAngle * 180) / Math.PI} ${cx} ${cy})`}
        />
      </mask>
      <g mask={`url(#${maskId})`}>{children}</g>
    </>
  );
}

/** Faint horizontal grid lines at "nice" steps of `max`, with value labels. */
export function ValueGrid({ bounds, max }: { readonly bounds: ChartBounds; readonly max: number }) {
  if (!(max > 0)) return null;
  const step = ChartAxis.gridStep(max);
  const rows = Array.from({ length: Math.trunc(max / step) + 1 }, (_, i) => i * step);
  return (
    <g>
      {rows.map((value) => {
        const y = bounds.bottom - (value / max) * bounds.height;
        return (
          <g key={value}>
            <line x1={bounds.left} x2={bounds.right} y1={y} y2={y} stroke={theme.grid} />
            <Label text={formatTick(value)} x={bounds.left - 8} y={y} h="end" v="center" />
          </g>
        );
      })}
    </g>
  );
}

/**
 * X-axis labels for point-anchored series (first label on the left edge, last
 * on the right), thinned so at most ~6 are drawn.
 */
export function CategoryLabels({
  bounds,
  categories,
  count,
}: {
  readonly bounds: ChartBounds;
  readonly categories: readonly string[];
  readonly count: number;
}) {
  if (count < 2) return null;
  const labels = normalizedLabels(categories, count);
  const stride = Math.max(1, Math.ceil(count / 6));
  return (
    <g>
      {labels.map((label, i) =>
        i % stride === 0 ? (
          <Label
            key={i}
            text={label}
            x={bounds.left + (i * bounds.width) / (count - 1)}
            y={bounds.bottom + 16}
            h="center"
            v="center"
          />
        ) : null
      )}
    </g>
  );
}

/** Compact tick text: integers stay integers, fractions keep up to 2 decimals. */
export function formatTick(value: number): string {
  return `${Math.round(value * 100) / 100}`;
}
