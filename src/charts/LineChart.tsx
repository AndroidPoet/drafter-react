import { useId } from 'react';
import { Chart, frameSize, type ChartFrameProps } from '../svg/Chart.js';
import { AreaGradient, CategoryLabels, SmoothLine, ValueGrid, VertexDot } from '../svg/primitives.js';
import { ChartBounds } from '../core/scales.js';
import { areaPath, smoothPath } from '../core/paths.js';
import { DrafterColors } from '../core/colors.js';
import { finite, maxValue, type ChartPoint, type ChartSeries } from '../core/types.js';
import type { Point } from '../core/geometry.js';

export interface LineChartProps extends ChartFrameProps {
  readonly points: readonly ChartPoint[];
  readonly color?: string;
}

/** A smooth single-series line chart with a soft gradient fill and reveal. */
export function LineChart({ points, color = DrafterColors.blue, ...frame }: LineChartProps) {
  const bounds = ChartBounds.padded(frameSize(frame));
  const max = maxValue(points.map((p) => p.value));
  const pixels = toPixels(points.map((p) => p.value), points.length, max, bounds);

  return (
    <Chart {...frame}>
      <ValueGrid bounds={bounds} max={max} />
      <CategoryLabels bounds={bounds} categories={points.map((p) => p.label)} count={points.length} />
      <SmoothLine points={pixels} color={color} baseline={bounds.bottom} />
    </Chart>
  );
}

export interface GroupedLineChartProps extends ChartFrameProps {
  readonly series: readonly ChartSeries[];
  readonly categories?: readonly string[];
}

/** Overlaid multi-series smooth lines with vertex dots revealed as they trace. */
export function GroupedLineChart({ series, categories = [], ...frame }: GroupedLineChartProps) {
  const bounds = ChartBounds.padded(frameSize(frame));
  const max = maxValue(series.flatMap((s) => s.values));
  const count = pointCount(series);

  return (
    <Chart {...frame}>
      <ValueGrid bounds={bounds} max={max} />
      <CategoryLabels bounds={bounds} categories={categories} count={count} />
      {series.map((line, li) => {
        const pixels = toPixels(line.values, count, max, bounds);
        return (
          <g key={li}>
            <SmoothLine
              points={pixels}
              color={line.color}
              baseline={bounds.bottom}
              strokeWidth={3.5}
              fill={false}
              endDot={false}
            />
            <g className="d-wipe">
              {pixels.map((p, i) => (
                <VertexDot key={i} x={p.x} y={p.y} color={line.color} radius={3.5} className="d-mark">
                  <title>{tooltip(line.name, categories[i], finite(line.values[i]))}</title>
                </VertexDot>
              ))}
            </g>
          </g>
        );
      })}
    </Chart>
  );
}

export interface StackedLineChartProps extends ChartFrameProps {
  readonly series: readonly ChartSeries[];
  readonly categories?: readonly string[];
}

/** Stacked filled areas that grow up from the baseline. */
export function StackedLineChart({ series, categories = [], ...frame }: StackedLineChartProps) {
  const gradientId = useId();
  const bounds = ChartBounds.padded(frameSize(frame));
  const count = pointCount(series);

  // cumulative[k][i] = sum of series 0..k at x-index i.
  const cumulative: number[][] = [];
  series.forEach((s, k) => {
    cumulative.push(
      Array.from({ length: count }, (_, i) => (cumulative[k - 1]?.[i] ?? 0) + finite(s.values[i]))
    );
  });
  const max = maxValue(cumulative[cumulative.length - 1] ?? []);

  return (
    <Chart {...frame}>
      <ValueGrid bounds={bounds} max={max} />
      <CategoryLabels bounds={bounds} categories={categories} count={count} />
      {/* Back-to-front: the tallest band first, so each one shows above the next. */}
      {series
        .map((band, k) => {
          const pixels = toPixels(cumulative[k] ?? [], count, max, bounds);
          const first = pixels[0];
          const last = pixels[pixels.length - 1];
          if (!first || !last) return null;
          const line = smoothPath(pixels);
          const id = `${gradientId}-${k}`;
          return (
            <g key={k} className="d-grow-up">
              <defs>
                <AreaGradient id={id} color={band.color} top={bounds.top} bottom={bounds.bottom} topAlpha={0.85} />
              </defs>
              <path d={areaPath(line, first.x, last.x, bounds.bottom)} fill={`url(#${id})`} />
              <path
                d={line}
                fill="none"
                stroke={band.color}
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          );
        })
        .reverse()}
    </Chart>
  );
}

function pointCount(series: readonly ChartSeries[]): number {
  return series.reduce((n, s) => Math.max(n, s.values.length), 0);
}

/** Evenly spaced pixel points for `count` columns; missing values read as 0. */
function toPixels(values: readonly number[], count: number, max: number, bounds: ChartBounds): Point[] {
  if (count < 2 || !(max > 0)) return [];
  return Array.from({ length: count }, (_, i) => ({
    x: bounds.left + (i * bounds.width) / (count - 1),
    y: bounds.bottom - (finite(values[i]) / max) * bounds.height,
  }));
}

function tooltip(name: string | undefined, category: string | undefined, value: number): string {
  const subject = [name, category].filter(Boolean).join(' · ');
  return subject ? `${subject}: ${value}` : `${value}`;
}
