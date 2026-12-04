import { useId } from 'react';
import { Chart, frameSize, type ChartFrameProps } from '../svg/Chart.js';
import { Label } from '../svg/primitives.js';
import { smoothPath } from '../core/paths.js';
import type { ChartSeries } from '../core/types.js';

export interface StreamGraphChartProps extends ChartFrameProps {
  readonly series: readonly ChartSeries[];
  readonly categories?: readonly string[];
}

const MAX_LABELS = 6;

/**
 * A stream graph (themeriver): stacked series flow as smooth bands centred on
 * the chart midline and grow symmetrically outward from it as they reveal.
 * `categories` supplies the optional x-axis labels.
 */
export function StreamGraphChart({ series, categories = [], ...frame }: StreamGraphChartProps) {
  const baseId = useId();
  const size = frameSize(frame);
  // Only sample the indices every series actually has.
  const count = series.length === 0 ? 0 : Math.min(...series.map((s) => s.values.length));
  const valueAt = (s: ChartSeries, i: number) => {
    const value = s.values[i];
    return value !== undefined && Number.isFinite(value) ? Math.max(value, 0) : 0;
  };

  // 8% horizontal inset; a small vertical inset keeps the labels readable.
  const chartLeft = size.width * 0.08;
  const chartWidth = size.width * 0.84;
  const chartTop = size.height * 0.06;
  const chartHeight = size.height * 0.84;
  const centerY = chartTop + chartHeight / 2;

  const totals = Array.from({ length: Math.max(count, 0) }, (_, i) =>
    series.reduce((sum, s) => sum + valueAt(s, i), 0)
  );
  const maxTotal = Math.max(0, ...totals);
  if (count < 2 || !(maxTotal > 0)) return <Chart {...frame} />;

  // The tallest stack fills ~80% of the available height.
  const yScale = (chartHeight * 0.8) / maxTotal;
  const xs = totals.map((_, i) => chartLeft + (i * chartWidth) / (count - 1));
  const colors = [...new Set(series.map((s) => s.color))];
  const stride = Math.max(1, Math.ceil(categories.length / MAX_LABELS));

  // Walk top → bottom: each series stacks below the previous one.
  let above = totals.map(() => 0);
  const bands = series.map((s, k) => {
    const top = xs.map((x, i) => ({ x, y: centerY + ((above[i] ?? 0) - (totals[i] ?? 0) / 2) * yScale }));
    above = above.map((sum, i) => sum + valueAt(s, i));
    const bottom = xs.map((x, i) => ({ x, y: centerY + ((above[i] ?? 0) - (totals[i] ?? 0) / 2) * yScale }));
    const topEdge = smoothPath(top);
    // Top edge left → right, bottom edge right → left, closed.
    const outline = `${topEdge}L${smoothPath(bottom.reverse()).slice(1)}Z`;
    return (
      <g key={k} className="d-mark">
        <path d={outline} fill={`url(#${baseId}-${colors.indexOf(s.color)})`} />
        {/* A thin light edge separates neighbouring bands. */}
        <path d={topEdge} fill="none" stroke="#fff" strokeOpacity={0.22} strokeLinecap="round" strokeLinejoin="round" />
        {s.name ? <title>{s.name}</title> : null}
      </g>
    );
  });

  return (
    <Chart {...frame}>
      <defs>
        {colors.map((color, k) => (
          <linearGradient key={k} id={`${baseId}-${k}`} x1={0} y1={0} x2={0} y2={1}>
            <stop offset={0} stopColor={color} stopOpacity={0.99} />
            <stop offset={1} stopColor={color} stopOpacity={0.97} />
          </linearGradient>
        ))}
      </defs>
      {/* The stack is symmetric about the midline, so it grows from its own centre. */}
      <g className="d-grow-up" style={{ transformOrigin: '50% 50%' }}>
        {bands}
      </g>
      {categories.map((label, i) => {
        const x = xs[i];
        return x !== undefined && i % stride === 0 ? (
          <Label key={i} text={label} x={x} y={chartTop + chartHeight + 12} fontSize={12} h="center" v="center" />
        ) : null;
      })}
    </Chart>
  );
}
