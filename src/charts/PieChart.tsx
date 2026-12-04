import { Chart, delay, frameSize, type ChartFrameProps } from '../svg/Chart.js';
import { Label, RadialSweep, formatTick } from '../svg/primitives.js';
import { RadialLayout } from '../core/scales.js';
import { arcPath, sectorPath } from '../core/paths.js';
import { paletteAt, theme } from '../core/colors.js';

const REVEAL_MS = 1100;
/** Slices with under this percent share get no label. */
const LABEL_THRESHOLD = 5;
/** The gap (radians) carved between donut arcs so they read as separate bands. */
const DONUT_GAP = (2 * Math.PI) / 180;
const TURN = Math.PI * 2;
const TOP = -Math.PI / 2;

/** One wedge of a {@link PieChart} / {@link DonutChart}. */
export interface PieSlice {
  readonly value: number;
  readonly label: string;
  /** Falls back to the i-th palette colour when omitted. */
  readonly color?: string;
}

interface ResolvedSlice {
  readonly label: string;
  readonly value: number;
  readonly color: string;
  readonly fraction: number;
  /** Angle (radians) where the slice starts; 12 o'clock, sweeping clockwise. */
  readonly start: number;
}

/** Resolve colours and angular layout. The total is floored at 1, like every Drafter port. */
function resolveSlices(slices: readonly PieSlice[]): ResolvedSlice[] {
  const values = slices.map((s) => (Number.isFinite(s.value) && s.value > 0 ? s.value : 0));
  const total = Math.max(values.reduce((a, b) => a + b, 0), 1);
  let before = 0;
  return slices.map((slice, i) => {
    const fraction = (values[i] ?? 0) / total;
    const start = TOP + before * TURN;
    before += fraction;
    return { label: slice.label, value: slice.value, color: slice.color ?? paletteAt(i), fraction, start };
  });
}

function sliceTitle(slice: ResolvedSlice): string {
  return `${slice.label ? `${slice.label}: ` : ''}${formatTick(slice.value)} (${Math.trunc(slice.fraction * 100)}%)`;
}

function SliceLabels({
  slices,
  layout,
  distance,
  color,
  durationMs,
}: {
  readonly slices: readonly ResolvedSlice[];
  readonly layout: RadialLayout;
  readonly distance: number;
  readonly color: string;
  readonly durationMs: number;
}) {
  return (
    <g className="d-fade" style={delay(durationMs * 0.7)}>
      {slices.map((slice, i) => {
        if (slice.fraction * 100 < LABEL_THRESHOLD) return null;
        const at = layout.pointAt(slice.start + (slice.fraction * TURN) / 2, distance);
        return (
          <Label
            key={i}
            text={`${Math.trunc(slice.fraction * 100)}%`}
            x={at.x}
            y={at.y}
            color={color}
            fontSize={13}
            weight={700}
            h="center"
            v="center"
          />
        );
      })}
    </g>
  );
}

export interface PieChartProps extends ChartFrameProps {
  readonly slices: readonly PieSlice[];
}

/** A pie chart that sweeps in clockwise from 12 o'clock, with percent labels. */
export function PieChart({ slices, ...frame }: PieChartProps) {
  const durationMs = frame.durationMs ?? REVEAL_MS;
  const layout = new RadialLayout(frameSize(frame), 0.7);
  const { x: cx, y: cy } = layout.center;
  const radius = layout.radius;
  const resolved = radius > 0 ? resolveSlices(slices) : [];

  return (
    <Chart {...frame} durationMs={durationMs}>
      <RadialSweep cx={cx} cy={cy} radius={radius}>
        {resolved.map((slice, i) => {
          if (slice.fraction <= 0) return null;
          const shared = {
            className: 'd-mark',
            fill: slice.color,
            stroke: theme.surface,
            strokeWidth: 1.75,
            strokeLinejoin: 'round' as const,
          };
          return slice.fraction >= 0.9999 ? (
            <circle key={i} cx={cx} cy={cy} r={radius} {...shared}>
              <title>{sliceTitle(slice)}</title>
            </circle>
          ) : (
            <path key={i} d={sectorPath(cx, cy, 0, radius, slice.start, slice.start + slice.fraction * TURN)} {...shared}>
              <title>{sliceTitle(slice)}</title>
            </path>
          );
        })}
      </RadialSweep>
      <SliceLabels slices={resolved} layout={layout} distance={radius * 0.7} color={theme.surface} durationMs={durationMs} />
    </Chart>
  );
}

export interface DonutChartProps extends ChartFrameProps {
  readonly slices: readonly PieSlice[];
  /** Hole radius as a fraction of the outer radius. Default 0.5. */
  readonly holeRadiusFraction?: number;
}

/** A donut of round-capped arcs with percent labels outside the ring. */
export function DonutChart({ slices, holeRadiusFraction = 0.5, ...frame }: DonutChartProps) {
  const durationMs = frame.durationMs ?? REVEAL_MS;
  const layout = new RadialLayout(frameSize(frame), 0.6);
  const { x: cx, y: cy } = layout.center;
  const outerRadius = layout.radius;
  const hole = Number.isFinite(holeRadiusFraction) ? Math.min(Math.max(holeRadiusFraction, 0), 0.95) : 0.5;
  const innerRadius = outerRadius * hole;
  const bandRadius = (outerRadius + innerRadius) / 2;
  const bandWidth = outerRadius - innerRadius;
  const resolved = outerRadius > 0 ? resolveSlices(slices) : [];

  return (
    <Chart {...frame} durationMs={durationMs}>
      <RadialSweep cx={cx} cy={cy} radius={outerRadius}>
        {resolved.map((slice, i) => {
          const sweep = slice.fraction * TURN - DONUT_GAP;
          if (sweep <= 0) return null;
          const start = slice.start + DONUT_GAP / 2;
          return (
            <path
              key={i}
              className="d-mark"
              d={arcPath(cx, cy, bandRadius, start, start + sweep)}
              fill="none"
              stroke={slice.color}
              strokeWidth={bandWidth}
              strokeLinecap="round"
            >
              <title>{sliceTitle(slice)}</title>
            </path>
          );
        })}
      </RadialSweep>
      <SliceLabels slices={resolved} layout={layout} distance={outerRadius * 1.22} color="currentColor" durationMs={durationMs} />
    </Chart>
  );
}
