import { Chart, frameSize, type ChartFrameProps } from '../svg/Chart.js';
import { Label, SmoothLine, VertexDot } from '../svg/primitives.js';
import { ChartBounds } from '../core/scales.js';
import { DrafterColors, theme } from '../core/colors.js';
import type { ChartPoint } from '../core/types.js';
import type { Point } from '../core/geometry.js';

const TICK_COUNT = 4;
const MAX_LABELS = 6;

export interface AreaChartProps extends ChartFrameProps {
  readonly points: readonly ChartPoint[];
  readonly color?: string;
}

/**
 * A smooth area chart: Catmull-Rom spline, a soft gradient fill fading to the
 * baseline, a left-to-right reveal and haloed vertex dots. The axis is
 * zero-anchored with four fixed ticks.
 */
export function AreaChart({ points, color = DrafterColors.blue, ...frame }: AreaChartProps) {
  const bounds = ChartBounds.insets(frameSize(frame), 40, 12, 16, 26);
  const values = points.map((p) => (Number.isFinite(p.value) ? p.value : 0));
  const max = Math.max(0, ...values) || 1;
  const pixels: Point[] =
    points.length < 2
      ? []
      : values.map((value, i) => ({
          x: bounds.left + (bounds.width * i) / (points.length - 1),
          y: bounds.bottom - (value / max) * bounds.height,
        }));
  const stride = Math.max(1, Math.ceil(pixels.length / MAX_LABELS));

  return (
    <Chart {...frame}>
      {Array.from({ length: TICK_COUNT + 1 }, (_, i) => {
        const y = bounds.bottom - (i / TICK_COUNT) * bounds.height;
        return (
          <g key={i}>
            <line x1={bounds.left} x2={bounds.right} y1={y} y2={y} stroke={theme.grid} />
            <Label text={formatAxis((max * i) / TICK_COUNT)} x={bounds.left - 8} y={y} h="end" v="center" />
          </g>
        );
      })}
      {pixels.map((p, i) =>
        i % stride === 0 ? (
          <Label key={i} text={points[i]?.label ?? ''} x={p.x} y={bounds.bottom + 14} h="center" v="center" />
        ) : null
      )}
      <SmoothLine points={pixels} color={color} baseline={bounds.bottom} strokeWidth={3.5} />
      <g className="d-wipe">
        {pixels.map((p, i) => (
          <VertexDot key={i} x={p.x} y={p.y} color={color} radius={3} className="d-mark">
            <title>{tooltip(points[i]?.label, values[i] ?? 0)}</title>
          </VertexDot>
        ))}
      </g>
    </Chart>
  );
}

/** Up to one fractional digit, trailing zero trimmed (3.0 → "3"). */
function formatAxis(value: number): string {
  return `${Math.round(value * 10) / 10}`;
}

function tooltip(label: string | undefined, value: number): string {
  return label ? `${label}: ${value}` : `${value}`;
}
