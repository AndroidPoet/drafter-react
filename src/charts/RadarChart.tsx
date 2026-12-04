import { Chart, delay, frameSize, type ChartFrameProps } from '../svg/Chart.js';
import { Label, VertexDot, formatTick } from '../svg/primitives.js';
import { RadialLayout } from '../core/scales.js';
import { polylinePath } from '../core/paths.js';
import { theme } from '../core/colors.js';
import type { RadarSeries } from '../core/types.js';

const RING_COUNT = 5;

/** Axis labels in a stable order: the first non-empty series' sorted keys, then any extras. */
function orderedAxisLabels(series: readonly RadarSeries[]): string[] {
  const labels: string[] = [];
  const seen = new Set<string>();
  for (const entry of series) {
    for (const key of Object.keys(entry.values).sort()) {
      if (!seen.has(key)) {
        seen.add(key);
        labels.push(key);
      }
    }
  }
  return labels;
}

function axisAngle(index: number, count: number): number {
  return (index * 2 * Math.PI) / count - Math.PI / 2;
}

export interface RadarChartProps extends ChartFrameProps {
  /** Each series maps axis name → reading in 0..1 (1 reaches the outer ring). */
  readonly series: readonly RadarSeries[];
}

/** A radar (spider) chart: translucent polygons that grow out from the centre. */
export function RadarChart({ series, ...frame }: RadarChartProps) {
  const durationMs = frame.durationMs ?? 1100;
  const layout = new RadialLayout(frameSize(frame));
  const { center, radius } = layout;
  const axisLabels = orderedAxisLabels(series);
  const axisCount = axisLabels.length;

  if (axisCount < 3 || !(radius > 0)) return <Chart {...frame} />;

  return (
    <Chart {...frame}>
      <g fill="none" stroke={theme.grid}>
        {Array.from({ length: RING_COUNT }, (_, ring) => (
          <circle key={ring} cx={center.x} cy={center.y} r={(radius * (ring + 1)) / RING_COUNT} />
        ))}
        {axisLabels.map((_, i) => {
          const end = layout.pointAt(axisAngle(i, axisCount), radius);
          return <line key={i} x1={center.x} y1={center.y} x2={end.x} y2={end.y} />;
        })}
      </g>
      {axisLabels.map((label, i) => {
        const at = layout.pointAt(axisAngle(i, axisCount), radius * 1.1);
        return <Label key={i} text={label} x={at.x} y={at.y} fontSize={12} h="center" v="center" />;
      })}
      {series.map((entry, si) => {
        const readings = axisLabels.map((label) => {
          const raw = entry.values[label] ?? 0;
          return Number.isFinite(raw) ? Math.max(raw, 0) : 0;
        });
        const vertices = readings.map((value, i) => layout.pointAt(axisAngle(i, axisCount), radius * value));
        const reach = radius * Math.max(1, ...readings);
        return (
          <g key={si} className="d-pop" style={delay((si * durationMs) / 8)}>
            {/* Invisible ring: keeps the group's box centred so it grows from the chart centre. */}
            <circle cx={center.x} cy={center.y} r={reach} fill="none" />
            <path
              d={`${polylinePath(vertices)}Z`}
              fill={entry.color}
              fillOpacity={0.22}
              stroke={entry.color}
              strokeOpacity={0.9}
              strokeWidth={1.75}
              strokeLinejoin="round"
            />
            {vertices.map((p, i) => (
              <VertexDot key={i} x={p.x} y={p.y} color={entry.color} radius={2.8} className="d-mark">
                <title>{`${axisLabels[i] ?? ''}: ${formatTick(readings[i] ?? 0)}`}</title>
              </VertexDot>
            ))}
          </g>
        );
      })}
    </Chart>
  );
}
