import { Chart, frameSize, type ChartFrameProps } from '../svg/Chart.js';
import { Label } from '../svg/primitives.js';
import { ChartAxis, ChartBounds } from '../core/scales.js';
import { paletteAt, theme } from '../core/colors.js';
import type { ScatterPoint } from '../core/types.js';

const DOT_RADIUS = 4.2;

export interface ScatterPlotProps extends ChartFrameProps {
  readonly points: readonly ScatterPoint[];
}

/** A cartesian scatter plot with axis labels and haloed dots that pop in. */
export function ScatterPlot({ points, ...frame }: ScatterPlotProps) {
  const size = frameSize(frame);
  // 10% inset, but the left inset is floored so y labels never clip when small.
  const bounds = ChartBounds.insets(
    size,
    Math.max(size.width * 0.1, 34),
    size.height * 0.1,
    size.width * 0.1,
    size.height * 0.1
  );
  const data = points.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
  const maxX = Math.max(0, ...data.map((p) => p.x));
  const maxY = Math.max(0, ...data.map((p) => p.y));
  if (!(maxX > 0) || !(maxY > 0)) return <Chart {...frame} />;

  return (
    <Chart {...frame}>
      <path
        d={`M${bounds.left},${bounds.top}V${bounds.bottom}H${bounds.right}`}
        fill="none"
        stroke={theme.grid}
        strokeWidth={1.5}
      />
      {ChartAxis.ticks(maxY, 4).map((value) => (
        <Label
          key={`y${value}`}
          text={formatAxis(value)}
          x={bounds.left - 7}
          y={bounds.bottom - (value / maxY) * bounds.height}
          h="end"
          v="center"
        />
      ))}
      {ChartAxis.ticks(maxX, 4).map((value) => (
        <Label
          key={`x${value}`}
          text={formatAxis(value)}
          x={bounds.left + (value / maxX) * bounds.width}
          y={bounds.bottom + 6}
          h="center"
        />
      ))}
      {data.map((p, i) => {
        const cx = bounds.left + (p.x / maxX) * bounds.width;
        const cy = bounds.bottom - (p.y / maxY) * bounds.height;
        const color = p.color ?? paletteAt(i);
        return (
          <g key={i} className="d-pop">
            <g className="d-mark">
              <circle cx={cx} cy={cy} r={DOT_RADIUS * 2} fill={color} fillOpacity={0.16} />
              <circle cx={cx} cy={cy} r={DOT_RADIUS} fill={color} stroke={theme.surface} strokeWidth={1.2} />
              <title>{`${formatAxis(p.x)}, ${formatAxis(p.y)}`}</title>
            </g>
          </g>
        );
      })}
    </Chart>
  );
}

export interface ScatterPlotValuesProps extends ChartFrameProps {
  /** Raw `[x, y]` pairs, coloured from the palette by position. */
  readonly values: ReadonlyArray<readonly [number, number]>;
}

/** Convenience for raw `[x, y]` pairs. */
export function ScatterPlotValues({ values, ...frame }: ScatterPlotValuesProps) {
  return <ScatterPlot points={values.map(([x, y]) => ({ x, y }))} {...frame} />;
}

/** Up to one fractional digit, trailing zero trimmed (3.0 → "3"). */
function formatAxis(value: number): string {
  return `${Math.round(value * 10) / 10}`;
}
