import { Chart, frameSize, type ChartFrameProps } from '../svg/Chart.js';
import { Label } from '../svg/primitives.js';
import { DrafterColors } from '../core/colors.js';

const REVEAL_MS = 900;

/** One bullet row: a measured value against a target, over qualitative ranges. */
export interface BulletMetric {
  readonly label: string;
  readonly value: number;
  readonly target: number;
  /** Upper bounds of the qualitative bands (e.g. poor / ok / good). */
  readonly ranges: readonly number[];
  readonly color?: string;
}

function finite(value: number): number {
  return Number.isFinite(value) ? Math.max(value, 0) : 0;
}

function formatValue(value: number): string {
  return `${Math.round(value * 10) / 10}`;
}

export interface BulletChartProps extends ChartFrameProps {
  readonly metrics: readonly BulletMetric[];
}

/** Bullet charts: a value bar, a target tick and shaded ranges per metric. */
export function BulletChart({ metrics, ...frame }: BulletChartProps) {
  const durationMs = frame.durationMs ?? REVEAL_MS;
  const size = frameSize(frame);
  if (metrics.length === 0) return <Chart {...frame} durationMs={durationMs} />;

  const chartLeft = size.width * 0.1;
  const chartTop = size.height * 0.1;
  const chartWidth = size.width * 0.8;
  const rowSlot = (size.height * 0.8) / metrics.length;
  const rowHeight = rowSlot * 0.55;
  const gutter = chartWidth * 0.28;
  const trackLeft = chartLeft + gutter;
  const trackWidth = chartWidth - gutter;

  return (
    <Chart {...frame} durationMs={durationMs}>
      {metrics.map((metric, index) => {
        const rowTop = chartTop + rowSlot * index + (rowSlot - rowHeight) / 2;
        const rowCenterY = rowTop + rowHeight / 2;
        const value = finite(metric.value);
        const target = finite(metric.target);
        const ranges = metric.ranges.map(finite).sort((a, b) => a - b);
        const max = Math.max(value, target, ...ranges) || 1;
        const toX = (v: number) => trackLeft + (v / max) * trackWidth;
        const measureHeight = rowHeight * 0.42;
        const color = metric.color ?? DrafterColors.indigo;
        const targetX = toX(target);
        return (
          <g key={index} className="d-mark">
            {/* Qualitative range bands, each darker than the one before. */}
            {ranges.map((end, r) => {
              const start = toX(r === 0 ? 0 : ranges[r - 1] ?? 0);
              return (
                <rect
                  key={r}
                  x={start}
                  y={rowTop}
                  width={Math.max(toX(end) - start, 0)}
                  height={rowHeight}
                  rx={4}
                  fill="currentColor"
                  fillOpacity={0.06 + 0.07 * r}
                />
              );
            })}
            <rect
              className="d-grow-right"
              x={trackLeft}
              y={rowCenterY - measureHeight / 2}
              width={Math.max(toX(value) - trackLeft, 0)}
              height={measureHeight}
              rx={measureHeight / 2}
              fill={color}
            />
            <line x1={targetX} x2={targetX} y1={rowTop - 2} y2={rowTop + rowHeight + 2} stroke="currentColor" strokeWidth={2} />
            <Label
              text={metric.label.length > 8 ? `${metric.label.substring(0, 7)}…` : metric.label}
              x={chartLeft}
              y={rowCenterY}
              v="center"
            />
            <Label text={formatValue(value)} x={chartLeft + chartWidth} y={rowTop - 1} color={color} h="end" v="bottom" />
            <title>{`${metric.label}: ${formatValue(value)} (target ${formatValue(target)})`}</title>
          </g>
        );
      })}
    </Chart>
  );
}
