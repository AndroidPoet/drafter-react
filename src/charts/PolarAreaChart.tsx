import { Chart, delay, frameSize, type ChartFrameProps } from '../svg/Chart.js';
import { Label, formatTick } from '../svg/primitives.js';
import { RadialLayout } from '../core/scales.js';
import { sectorPath } from '../core/paths.js';
import { paletteAt, theme } from '../core/colors.js';

const REVEAL_MS = 900;
const RINGS = 4;
const LABEL_OFFSET = 14;
const TOP = -Math.PI / 2;

/** One equal-angle wedge whose radius encodes its value. */
export interface PolarSlice {
  readonly label: string;
  readonly value: number;
  readonly color?: string;
}

export interface PolarAreaChartProps extends ChartFrameProps {
  readonly slices: readonly PolarSlice[];
}

/** A polar area (coxcomb) chart: equal angles, value-scaled radii, grown from the centre. */
export function PolarAreaChart({ slices, ...frame }: PolarAreaChartProps) {
  const durationMs = frame.durationMs ?? REVEAL_MS;
  const layout = new RadialLayout(frameSize(frame), 0.72);
  const { x: cx, y: cy } = layout.center;
  const maxRadius = layout.radius;
  const count = slices.length;

  if (count === 0 || !(maxRadius > 0)) return <Chart {...frame} durationMs={durationMs} />;

  const values = slices.map((s) => (Number.isFinite(s.value) && s.value > 0 ? s.value : 0));
  const maxVal = Math.max(...values, 0.0001);
  const sweep = (Math.PI * 2) / count;

  return (
    <Chart {...frame} durationMs={durationMs}>
      <g fill="none" stroke={theme.grid}>
        {Array.from({ length: RINGS }, (_, ring) => (
          <circle key={ring} cx={cx} cy={cy} r={(maxRadius * (ring + 1)) / RINGS} />
        ))}
        {slices.map((_, i) => {
          const end = layout.pointAt(TOP + i * sweep, maxRadius);
          return <line key={i} x1={cx} y1={cy} x2={end.x} y2={end.y} />;
        })}
      </g>
      {slices.map((slice, i) => {
        const radius = ((values[i] ?? 0) / maxVal) * maxRadius;
        if (!(radius > 0)) return null;
        const start = TOP + i * sweep;
        return (
          <g key={i} className="d-pop" style={delay((i * durationMs * 0.4) / count)}>
            {/* Invisible ring: keeps the group's box centred so it grows from the chart centre. */}
            <circle cx={cx} cy={cy} r={radius} fill="none" />
            <path
              className="d-mark"
              d={sectorPath(cx, cy, 0, radius, start, start + sweep)}
              fill={slice.color ?? paletteAt(i)}
              fillOpacity={0.7}
              stroke="#fff"
              strokeOpacity={0.55}
              strokeWidth={1.25}
            >
              <title>{`${slice.label}: ${formatTick(values[i] ?? 0)}`}</title>
            </path>
          </g>
        );
      })}
      {slices.map((slice, i) => {
        const at = layout.pointAt(TOP + (i + 0.5) * sweep, maxRadius + LABEL_OFFSET);
        return <Label key={i} text={slice.label} x={at.x} y={at.y} h="center" v="center" />;
      })}
    </Chart>
  );
}
