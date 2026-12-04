import { Chart, delay, frameSize, type ChartFrameProps } from '../svg/Chart.js';
import { Label } from '../svg/primitives.js';
import { ChartAxis } from '../core/scales.js';
import { DrafterColors, theme } from '../core/colors.js';

/** A single bubble: position (`x`, `y`), relative `size`, and a fill colour. */
export interface BubbleDatum {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  /** Defaults to the Drafter blue. */
  readonly color?: string;
}

export interface BubbleChartProps extends ChartFrameProps {
  /** Groups of bubbles; they pop in as one staggered cascade. */
  readonly series: ReadonlyArray<readonly BubbleDatum[]>;
}

/** Longest total stagger, so a large data set never drags the entrance out. */
const MAX_CASCADE_MS = 900;

/** A bubble chart with magnitude-based axes and a staggered reveal. */
export function BubbleChart({ series, ...frame }: BubbleChartProps) {
  const size = frameSize(frame);
  const originX = 40;
  const originY = size.height - 20;
  const chartWidth = size.width - 60;
  const chartHeight = size.height - 60;
  const all = series
    .flat()
    .filter((b) => Number.isFinite(b.x) && Number.isFinite(b.y) && Number.isFinite(b.size));
  if (!(chartWidth > 0) || !(chartHeight > 0)) return <Chart {...frame} />;

  const xRange = Math.max(niceCeil(Math.max(0, ...all.map((b) => b.x))), 0.0001);
  const yRange = Math.max(niceCeil(Math.max(0, ...all.map((b) => b.y))), 0.0001);
  const maxSize = Math.max(0, ...all.map((b) => b.size));
  const scale = Math.min(chartWidth, chartHeight) / 6;
  const stagger = all.length > 1 ? Math.min(80, MAX_CASCADE_MS / (all.length - 1)) : 0;

  return (
    <Chart {...frame}>
      {gridValues(xRange).map((value) => {
        const x = originX + (value / xRange) * chartWidth;
        return (
          <g key={`x${value}`}>
            <line x1={x} x2={x} y1={originY} y2={originY - chartHeight} stroke={theme.grid} />
            <Label text={`${Math.trunc(value)}`} x={x} y={originY + 12} fontSize={12} h="center" v="center" />
          </g>
        );
      })}
      {gridValues(yRange).map((value) => {
        const y = originY - (value / yRange) * chartHeight;
        return (
          <g key={`y${value}`}>
            <line x1={originX} x2={originX + chartWidth} y1={y} y2={y} stroke={theme.grid} />
            <Label text={`${Math.trunc(value)}`} x={originX - 6} y={y} fontSize={12} h="end" v="center" />
          </g>
        );
      })}
      <path
        d={`M${originX},${originY - chartHeight}V${originY}H${originX + chartWidth}`}
        fill="none"
        stroke={theme.label}
      />
      {maxSize > 0
        ? all.map((bubble, i) => {
            const color = bubble.color ?? DrafterColors.blue;
            const radius = (bubble.size / maxSize) * scale;
            if (!(radius > 0)) return null;
            return (
              <g key={i} className="d-pop" style={delay(i * stagger)}>
                <circle
                  className="d-mark"
                  cx={originX + (bubble.x / xRange) * chartWidth}
                  cy={originY - (bubble.y / yRange) * chartHeight}
                  r={radius}
                  fill={color}
                  fillOpacity={0.3}
                  stroke={color}
                  strokeOpacity={0.9}
                  strokeWidth={1.75}
                >
                  <title>{`${bubble.x}, ${bubble.y} · size ${bubble.size}`}</title>
                </circle>
              </g>
            );
          })
        : null}
    </Chart>
  );
}

/** Round a value up to a tidy axis bound (10s, then 25s, then 50s). */
function niceCeil(value: number): number {
  const step = value <= 50 ? 10 : value <= 100 ? 25 : 50;
  return Math.ceil(value / step) * step;
}

function gridValues(range: number): number[] {
  const step = ChartAxis.gridStep(range);
  return Array.from({ length: Math.max(Math.trunc(range / step), 0) + 1 }, (_, i) => i * step);
}
