import { useId } from 'react';
import { Chart, delay, frameSize, type ChartFrameProps } from '../svg/Chart.js';
import { Label, formatTick } from '../svg/primitives.js';
import { paletteAt } from '../core/colors.js';

const REVEAL_MS = 900;
/** The narrowest a band may get, as a fraction of the chart width. */
const MIN_WIDTH_FRACTION = 0.12;

/** One stage of the funnel, widest value at the top. */
export interface FunnelStage {
  readonly label: string;
  readonly value: number;
  readonly color?: string;
}

export interface FunnelChartProps extends ChartFrameProps {
  readonly stages: readonly FunnelStage[];
}

/** A funnel of tapering bands, each narrowing to the width of the next stage. */
export function FunnelChart({ stages, ...frame }: FunnelChartProps) {
  const shadeId = useId();
  const durationMs = frame.durationMs ?? REVEAL_MS;
  const size = frameSize(frame);
  const count = stages.length;

  const chartTop = size.height * 0.08;
  const chartWidth = size.width * 0.8;
  const chartHeight = size.height * 0.84;
  const centerX = size.width / 2;
  const gap = chartHeight * 0.02;
  const bandHeight = count > 0 ? (chartHeight - gap * (count - 1)) / count : 0;

  const values = stages.map((s) => (Number.isFinite(s.value) && s.value > 0 ? s.value : 0));
  const max = Math.max(...values, 0) || 1;
  const halfWidth = (value: number) => (chartWidth * (MIN_WIDTH_FRACTION + (1 - MIN_WIDTH_FRACTION) * (value / max))) / 2;

  const labelHeight = 13 * 1.2;
  const valueHeight = 11 * 1.2;

  return (
    <Chart {...frame} durationMs={durationMs}>
      {bandHeight > 0
        ? stages.map((stage, i) => {
            const value = values[i] ?? 0;
            const top = chartTop + i * (bandHeight + gap);
            const bottom = top + bandHeight;
            const topHalf = halfWidth(value);
            const bottomHalf = halfWidth(values[i + 1] ?? value);
            const d =
              `M${centerX - topHalf},${top}L${centerX + topHalf},${top}` +
              `L${centerX + bottomHalf},${bottom}L${centerX - bottomHalf},${bottom}Z`;
            const color = stage.color ?? paletteAt(i);
            const textTop = top + bandHeight / 2 - (labelHeight + valueHeight + 2) / 2;
            return (
              <g key={i} className="d-pop" style={delay((i * durationMs * 0.4) / count)}>
                <g className="d-mark">
                  <linearGradient id={`${shadeId}-${i}`} x1={0} y1={0} x2={0} y2={1}>
                    <stop offset={0} stopColor={color} stopOpacity={0.95} />
                    <stop offset={1} stopColor={color} stopOpacity={0.7} />
                  </linearGradient>
                  <path d={d} fill={`url(#${shadeId}-${i})`} />
                  <line
                    x1={centerX - topHalf}
                    x2={centerX + topHalf}
                    y1={top}
                    y2={top}
                    stroke="#fff"
                    strokeOpacity={0.22}
                    strokeWidth={1.25}
                  />
                  <Label text={stage.label} x={centerX} y={textTop + labelHeight / 2} color="#fff" fontSize={13} h="center" v="center" />
                  <g opacity={0.8}>
                    <Label
                      text={formatTick(value)}
                      x={centerX}
                      y={textTop + labelHeight + 2 + valueHeight / 2}
                      color="#fff"
                      h="center"
                      v="center"
                    />
                  </g>
                  <title>{`${stage.label}: ${formatTick(value)}`}</title>
                </g>
              </g>
            );
          })
        : null}
    </Chart>
  );
}
