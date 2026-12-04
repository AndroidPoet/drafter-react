import { useId } from 'react';
import { Chart, frameSize, type ChartFrameProps } from '../svg/Chart.js';
import { CategoryLabels, ValueGrid, VertexDot } from '../svg/primitives.js';
import { ChartBounds } from '../core/scales.js';
import { areaPath, polylinePath } from '../core/paths.js';
import { DrafterColors } from '../core/colors.js';
import { maxValue, type ChartPoint } from '../core/types.js';
import type { Point } from '../core/geometry.js';

export interface StepLineChartProps extends ChartFrameProps {
  readonly points: readonly ChartPoint[];
  readonly color?: string;
}

/** A stepped (stair) single-series line chart with a soft gradient fill and reveal. */
export function StepLineChart({ points, color = DrafterColors.teal, ...frame }: StepLineChartProps) {
  const gradientId = useId();
  const bounds = ChartBounds.padded(frameSize(frame));
  const values = points.map((p) => (Number.isFinite(p.value) ? p.value : 0));
  const max = maxValue(values);
  const count = values.length;

  const pixels: Point[] =
    max > 0
      ? values.map((value, i) => ({
          x: count === 1 ? bounds.left + bounds.width / 2 : bounds.left + (i / (count - 1)) * bounds.width,
          y: bounds.bottom - (value / max) * bounds.height,
        }))
      : [];
  // Horizontal to the next x at the prior y, then vertical to the next y.
  const stairs = pixels.flatMap((p, i) => {
    const prev = pixels[i - 1];
    return prev ? [{ x: p.x, y: prev.y }, p] : [p];
  });
  const first = pixels[0];
  const last = pixels[pixels.length - 1];
  const line = polylinePath(stairs);
  const top = pixels.reduce((min, p) => Math.min(min, p.y), bounds.bottom);

  return (
    <Chart {...frame}>
      <ValueGrid bounds={bounds} max={max} />
      <CategoryLabels bounds={bounds} categories={points.map((p) => p.label)} count={count} />
      {first && last && pixels.length >= 2 ? (
        <>
          <defs>
            <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1={0} y1={top} x2={0} y2={bounds.bottom}>
              <stop offset={0} stopColor={color} stopOpacity={0.22} />
              <stop offset={1} stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <path
            className="d-wipe"
            d={areaPath(line, first.x, last.x, bounds.bottom)}
            fill={`url(#${gradientId})`}
          />
          <path
            className="d-trace"
            d={line}
            pathLength={1}
            fill="none"
            stroke={color}
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : null}
      <g className="d-wipe">
        {pixels.map((p, i) => (
          <VertexDot key={i} x={p.x} y={p.y} color={color} radius={3} className="d-mark">
            <title>{points[i]?.label ? `${points[i]?.label}: ${values[i]}` : `${values[i]}`}</title>
          </VertexDot>
        ))}
      </g>
    </Chart>
  );
}
