import { Chart, frameSize, type ChartFrameProps } from '../svg/Chart.js';
import { Label } from '../svg/primitives.js';
import { ChartBounds } from '../core/scales.js';
import { DrafterColors, theme } from '../core/colors.js';

const GRID_LINES = 5;

/** A single box-and-whisker group: five-number summary plus a draw colour. */
export interface BoxGroup {
  readonly label: string;
  readonly min: number;
  readonly q1: number;
  readonly median: number;
  readonly q3: number;
  readonly max: number;
  /** Defaults to the Drafter violet. */
  readonly color?: string;
}

export interface BoxPlotChartProps extends ChartFrameProps {
  readonly groups: readonly BoxGroup[];
}

/**
 * A box-and-whisker chart: whiskers, translucent boxes and median lines, each
 * group growing out from its median on the reveal.
 */
export function BoxPlotChart({ groups: input, ...frame }: BoxPlotChartProps) {
  const size = frameSize(frame);
  // 10% inset, but the left inset is floored so y labels never clip.
  const bounds = ChartBounds.insets(
    size,
    Math.max(size.width * 0.1, 34),
    size.height * 0.1,
    size.width * 0.1,
    size.height * 0.1
  );
  const groups = input.filter((g) => [g.min, g.q1, g.median, g.q3, g.max].every(Number.isFinite));
  if (groups.length === 0) return <Chart {...frame} />;

  const globalMin = Math.min(...groups.map((g) => g.min));
  const globalMax = Math.max(...groups.map((g) => g.max));
  const range = Math.max(globalMax - globalMin, 0.0001);
  const yFor = (value: number) => bounds.bottom - ((value - globalMin) / range) * bounds.height;
  const columnWidth = bounds.width / groups.length;
  const boxWidth = Math.min(columnWidth * 0.45, 70);
  const capHalf = boxWidth * 0.3;

  return (
    <Chart {...frame}>
      {Array.from({ length: GRID_LINES + 1 }, (_, i) => {
        const fraction = i / GRID_LINES;
        const y = bounds.bottom - fraction * bounds.height;
        return (
          <g key={i}>
            <line x1={bounds.left} x2={bounds.right} y1={y} y2={y} stroke={theme.grid} />
            <Label text={formatAxis(globalMin + fraction * range)} x={bounds.left - 8} y={y} h="end" v="center" />
          </g>
        );
      })}
      {groups.map((group, index) => {
        const color = group.color ?? DrafterColors.violet;
        const centerX = bounds.left + columnWidth * (index + 0.5);
        const boxLeft = centerX - boxWidth / 2;
        const yMin = yFor(group.min);
        const yMax = yFor(group.max);
        const yMedian = yFor(group.median);
        const yQ1 = yFor(group.q1);
        const yQ3 = yFor(group.q3);
        const boxTop = Math.min(yQ1, yQ3);
        const boxHeight = Math.abs(yQ1 - yQ3);
        // The group scales about its median, measured from the top of its box.
        const top = Math.min(yMin, yMax, boxTop);
        return (
          <g key={index}>
            <g className="d-mark">
            <g className="d-grow-up" style={{ transformOrigin: `50% ${yMedian - top}px` }}>
              <path
                d={
                  `M${centerX},${yMax}V${yMin}` +
                  `M${centerX - capHalf},${yMax}H${centerX + capHalf}` +
                  `M${centerX - capHalf},${yMin}H${centerX + capHalf}`
                }
                fill="none"
                stroke={color}
                strokeWidth={1.5}
              />
              <rect
                x={boxLeft}
                y={boxTop}
                width={boxWidth}
                height={boxHeight}
                rx={Math.min(6, boxHeight / 2)}
                fill={color}
                fillOpacity={0.35}
                stroke={color}
                strokeWidth={1.5}
              />
            </g>
            <line x1={boxLeft} x2={boxLeft + boxWidth} y1={yMedian} y2={yMedian} stroke={color} strokeWidth={2.5} />
            <title>
              {`${group.label ? `${group.label} · ` : ''}min ${formatAxis(group.min)}, Q1 ${formatAxis(group.q1)}, median ${formatAxis(group.median)}, Q3 ${formatAxis(group.q3)}, max ${formatAxis(group.max)}`}
            </title>
            </g>
            <Label text={group.label} x={centerX} y={bounds.bottom + 8} h="center" />
          </g>
        );
      })}
    </Chart>
  );
}

/** Up to one fractional digit, trailing zero trimmed (3.0 → "3"). */
function formatAxis(value: number): string {
  return `${Math.round(value * 10) / 10}`;
}
