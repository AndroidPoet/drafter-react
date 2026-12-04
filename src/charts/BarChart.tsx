import { useId, type ReactNode } from 'react';
import { Chart, frameSize, type ChartFrameProps } from '../svg/Chart.js';
import { Label } from '../svg/primitives.js';
import { normalizedLabels } from '../core/scales.js';
import { DrafterColors, paletteAt, theme } from '../core/colors.js';
import type { BarItem, ChartSeries, WaterfallStep } from '../core/types.js';
import type { Size } from '../core/geometry.js';

const EPS = 1e-6;
const INNER_SPACING = 4;
const Y_STEPS = 5;
/** Minimum horizontal room one x label needs before labels are thinned out. */
const LABEL_ROOM = 44;

// ---------------------------------------------------------------------------
// Shared layout & rendering
// ---------------------------------------------------------------------------

/** The plot box shared by every bar variant: 15% side padding, 70% tall. */
interface BarLayout {
  readonly left: number;
  readonly bottom: number;
  readonly width: number;
  readonly height: number;
}

function barLayout(size: Size): BarLayout {
  return {
    left: size.width * 0.15,
    bottom: size.height * 0.85,
    width: size.width * 0.7,
    height: size.height * 0.7,
  };
}

/** One finished bar in pixel space. */
interface BarRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly r: number;
  readonly color: string;
  readonly title: string;
}

/** Bar width and the gap between groups, from a fractional gap budget. */
function spacing(chartWidth: number, count: number, gapBudget = 0.1): [barWidth: number, gap: number] {
  if (count <= 0 || chartWidth <= 0) return [0, 0];
  const totalGap = chartWidth * gapBudget;
  return [Math.max((chartWidth - totalGap) / count, 0), Math.max(totalGap / (count + 1), 0)];
}

function finite(value: number | undefined): number {
  return value !== undefined && Number.isFinite(value) ? value : 0;
}

/** Up to one fractional digit, trailing zero trimmed (3.0 → "3"). */
function formatNumber(value: number): string {
  return `${Math.round(value * 10) / 10}`;
}

/** Y-axis ticks keep one decimal so the column of labels aligns ("3.0"). */
function formatAxis(value: number): string {
  return (Math.trunc(value * 10) / 10).toFixed(1);
}

/**
 * The frame every bar variant shares: baseline axis, a 5-step value grid with
 * labels, and x labels centred under each group (thinned and truncated so they
 * never collide).
 */
function BarFrame({
  frame,
  size,
  layout,
  max,
  labels,
  groupWidth,
  slot,
  children,
}: {
  readonly frame: ChartFrameProps;
  readonly size: Size;
  readonly layout: BarLayout;
  readonly max: number;
  readonly labels: readonly string[];
  readonly groupWidth: number;
  readonly slot: number;
  readonly children?: ReactNode;
}) {
  if (labels.length === 0) return <Chart {...frame} />;
  const stride = slot > 0 ? Math.max(1, Math.ceil(LABEL_ROOM / slot)) : 1;
  return (
    <Chart {...frame}>
      {Array.from({ length: Y_STEPS + 1 }, (_, i) => {
        const y = layout.bottom - (i / Y_STEPS) * layout.height;
        return (
          <g key={i}>
            <line x1={layout.left} x2={size.width} y1={y} y2={y} stroke={theme.grid} />
            <Label text={formatAxis((max * i) / Y_STEPS)} x={layout.left - 8} y={y} h="end" v="center" />
          </g>
        );
      })}
      <line
        x1={layout.left}
        x2={layout.left + layout.width}
        y1={layout.bottom}
        y2={layout.bottom}
        stroke={theme.grid}
        strokeWidth={1.5}
      />
      {labels.map((label, i) =>
        i % stride === 0 ? (
          <Label
            key={i}
            text={label.length > 8 ? `${label.slice(0, 7)}…` : label}
            x={layout.left + i * slot + groupWidth / 2}
            y={layout.bottom + 7}
            h="center"
          />
        ) : null
      )}
      {children}
    </Chart>
  );
}

/**
 * Rounded bars with a soft top-to-bottom gradient (`color` → `color` at 72%).
 * By default the whole set grows up from the baseline together; with
 * `fromOwnTop` each bar grows downward from its own top (waterfall).
 */
function GradientBars({ rects, fromOwnTop = false }: { readonly rects: readonly BarRect[]; readonly fromOwnTop?: boolean }) {
  const baseId = useId();
  const colors = [...new Set(rects.map((r) => r.color))];
  const bars = rects.map((rect, i) => {
    if (!(rect.width > 0) || !(rect.height > 0)) return null;
    const radius = Math.min(rect.r, rect.width / 2, rect.height / 2);
    const bar = (
      <rect
        key={i}
        className="d-mark"
        x={rect.x}
        y={rect.y}
        width={rect.width}
        height={rect.height}
        rx={radius}
        fill={`url(#${baseId}-${colors.indexOf(rect.color)})`}
      >
        <title>{rect.title}</title>
      </rect>
    );
    return fromOwnTop ? (
      <g key={i} className="d-grow-down">
        {bar}
      </g>
    ) : (
      bar
    );
  });
  return (
    <>
      <defs>
        {colors.map((color, k) => (
          <linearGradient key={k} id={`${baseId}-${k}`} x1={0} y1={0} x2={0} y2={1}>
            <stop offset={0} stopColor={color} />
            <stop offset={1} stopColor={color} stopOpacity={0.72} />
          </linearGradient>
        ))}
      </defs>
      {fromOwnTop ? bars : <g className="d-grow-up">{bars}</g>}
    </>
  );
}

function groupCount(series: readonly ChartSeries[]): number {
  return series.reduce((n, s) => Math.max(n, s.values.length), 0);
}

function tooltip(parts: readonly (string | undefined)[], value: number): string {
  const head = parts.filter(Boolean).join(' · ');
  return head ? `${head}: ${formatNumber(value)}` : formatNumber(value);
}

// ---------------------------------------------------------------------------
// Simple
// ---------------------------------------------------------------------------

export interface BarChartProps extends ChartFrameProps {
  readonly bars: readonly BarItem[];
}

/** A simple bar chart: one rounded, gradient-filled bar per `BarItem`. */
export function BarChart({ bars, ...frame }: BarChartProps) {
  const size = frameSize(frame);
  const layout = barLayout(size);
  const max = Math.max(...bars.map((b) => finite(b.value)), EPS);
  const [barWidth, gap] = spacing(layout.width, bars.length);
  const slot = barWidth + gap;
  const rects: BarRect[] = bars.map((bar, i) => {
    const inset = barWidth * 0.16;
    const width = barWidth - inset * 2;
    const height = (finite(bar.value) / max) * layout.height;
    return {
      x: layout.left + i * slot + inset,
      y: layout.bottom - height,
      width,
      height,
      r: width * 0.4,
      color: bar.color ?? paletteAt(i),
      title: tooltip([bar.label], finite(bar.value)),
    };
  });

  return (
    <BarFrame
      frame={frame}
      size={size}
      layout={layout}
      max={max}
      labels={bars.map((b) => b.label)}
      groupWidth={barWidth}
      slot={slot}
    >
      <GradientBars rects={rects} />
    </BarFrame>
  );
}

// ---------------------------------------------------------------------------
// Grouped
// ---------------------------------------------------------------------------

export interface GroupedBarChartProps extends ChartFrameProps {
  readonly series: readonly ChartSeries[];
  readonly categories?: readonly string[];
}

/** A grouped bar chart: side-by-side bars for each category. */
export function GroupedBarChart({ series, categories = [], ...frame }: GroupedBarChartProps) {
  const size = frameSize(frame);
  const layout = barLayout(size);
  const count = groupCount(series);
  const labels = normalizedLabels(categories, count);
  const perGroup = Math.max(series.length, 1);
  const max = Math.max(...series.flatMap((s) => s.values.map(finite)), EPS);

  const [groupSpan, gap] = spacing(layout.width, count);
  const barWidth = Math.max((groupSpan - (perGroup - 1) * INNER_SPACING) / perGroup, 0);
  const groupWidth = barWidth * perGroup + (perGroup - 1) * INNER_SPACING;
  const slot = groupWidth + gap;

  const rects: BarRect[] = [];
  for (let index = 0; index < count; index++) {
    series.forEach((item, k) => {
      const value = finite(item.values[index]);
      const height = (value / max) * layout.height;
      rects.push({
        x: layout.left + index * slot + k * (barWidth + INNER_SPACING),
        y: layout.bottom - height,
        width: barWidth,
        height,
        r: barWidth * 0.3,
        color: item.color,
        title: tooltip([item.name, labels[index]], value),
      });
    });
  }

  return (
    <BarFrame frame={frame} size={size} layout={layout} max={max} labels={labels} groupWidth={groupWidth} slot={slot}>
      <GradientBars rects={rects} />
    </BarFrame>
  );
}

// ---------------------------------------------------------------------------
// Stacked
// ---------------------------------------------------------------------------

export interface StackedBarChartProps extends ChartFrameProps {
  readonly series: readonly ChartSeries[];
  readonly categories?: readonly string[];
}

/** A stacked bar chart: each category's bar stacks its series segments vertically. */
export function StackedBarChart({ series, categories = [], ...frame }: StackedBarChartProps) {
  const size = frameSize(frame);
  const layout = barLayout(size);
  const count = groupCount(series);
  const labels = normalizedLabels(categories, count);
  const totals = Array.from({ length: count }, (_, i) =>
    series.reduce((sum, s) => sum + finite(s.values[i]), 0)
  );
  const max = Math.max(...totals, EPS);
  // Stacked bars get a wider 20% gap budget for extra breathing room.
  const [barWidth, gap] = spacing(layout.width, count, 0.2);
  const slot = barWidth + gap;

  const segments: ReactNode[] = [];
  for (let index = 0; index < count; index++) {
    let bottom = layout.bottom;
    series.forEach((level, k) => {
      const value = finite(level.values[index]);
      const height = (value / max) * layout.height;
      bottom -= height;
      if (!(height > 0) || !(barWidth > 0)) return;
      // Square, solid segments so a stack reads as one continuous bar.
      segments.push(
        <rect
          key={`${index}-${k}`}
          className="d-mark"
          x={layout.left + index * slot}
          y={bottom}
          width={barWidth}
          height={height}
          fill={level.color}
        >
          <title>{tooltip([level.name, labels[index]], value)}</title>
        </rect>
      );
    });
  }

  return (
    <BarFrame frame={frame} size={size} layout={layout} max={max} labels={labels} groupWidth={barWidth} slot={slot}>
      <g className="d-grow-up">{segments}</g>
    </BarFrame>
  );
}

// ---------------------------------------------------------------------------
// Histogram
// ---------------------------------------------------------------------------

/** Bins raw `values` into `binCount` buckets, returning range labels and counts. */
function binValues(values: readonly number[], binCount: number): { labels: string[]; freqs: number[] } {
  const bins = Math.trunc(binCount);
  const data = values.filter(Number.isFinite);
  if (!(bins > 0)) return { labels: [], freqs: [] };
  const min = data.length === 0 ? 0 : Math.min(...data);
  const max = data.length === 0 ? 0 : Math.max(...data);
  const binSize = max > min ? (max - min) / bins : 1;
  const freqs = new Array<number>(bins).fill(0);
  for (const value of data) {
    const index = Math.min(Math.max(Math.trunc((value - min) / binSize), 0), bins - 1);
    freqs[index] = (freqs[index] ?? 0) + 1;
  }
  const labels = freqs.map((_, i) => `${formatNumber(min + i * binSize)}-${formatNumber(min + (i + 1) * binSize)}`);
  return { labels, freqs };
}

export interface HistogramChartProps extends ChartFrameProps {
  readonly values: readonly number[];
  readonly binCount: number;
  readonly color?: string;
}

/** A histogram: bins raw `values` into a frequency-distribution bar chart. */
export function HistogramChart({ values, binCount, color = DrafterColors.blue, ...frame }: HistogramChartProps) {
  const size = frameSize(frame);
  const layout = barLayout(size);
  const { labels, freqs } = binValues(values, binCount);
  const max = Math.max(...freqs, 0) || 1;
  const [barWidth, gap] = spacing(layout.width, labels.length);
  const slot = barWidth + gap;
  const rects: BarRect[] = freqs.map((freq, i) => {
    const height = (freq / max) * layout.height;
    return {
      x: layout.left + i * slot,
      y: layout.bottom - height,
      width: barWidth,
      height,
      r: barWidth * 0.2,
      color,
      title: tooltip([labels[i]], freq),
    };
  });

  return (
    <BarFrame frame={frame} size={size} layout={layout} max={max} labels={labels} groupWidth={barWidth} slot={slot}>
      <GradientBars rects={rects} />
    </BarFrame>
  );
}

// ---------------------------------------------------------------------------
// Waterfall
// ---------------------------------------------------------------------------

interface WaterfallColumn {
  readonly start: number;
  readonly end: number;
  readonly label: string;
  readonly color?: string;
  readonly title: string;
}

export interface WaterfallChartProps extends ChartFrameProps {
  readonly steps: readonly WaterfallStep[];
  readonly initialValue?: number;
  /** Draw a leading bar at the initial value. */
  readonly startLabel?: string;
  /** Draw a trailing bar at the final running total. */
  readonly totalLabel?: string;
}

/** A waterfall chart: bars span the running total's change from an initial value. */
export function WaterfallChart({ steps, initialValue = 0, startLabel, totalLabel, ...frame }: WaterfallChartProps) {
  const size = frameSize(frame);
  const layout = barLayout(size);

  // Optional Start bar, one column per step, optional Total bar.
  const columns: WaterfallColumn[] = [];
  let running = finite(initialValue);
  if (startLabel != null) {
    columns.push({ start: 0, end: running, label: startLabel, title: tooltip([startLabel], running) });
  }
  for (const step of steps) {
    const start = running;
    const change = finite(step.value);
    running += change;
    columns.push({
      start,
      end: running,
      label: step.label,
      color: step.color,
      title: `${step.label ? `${step.label}: ` : ''}${change >= 0 ? '+' : ''}${formatNumber(change)}`,
    });
  }
  if (totalLabel != null) {
    columns.push({ start: 0, end: running, label: totalLabel, title: tooltip([totalLabel], running) });
  }

  const max = Math.max(...columns.flatMap((c) => [Math.abs(c.start), Math.abs(c.end)]), EPS);
  const [barWidth, gap] = spacing(layout.width, columns.length);
  const slot = barWidth + gap;
  const yFor = (value: number) => layout.bottom - (value / max) * layout.height;

  const rects: BarRect[] = columns.map((column, index) => {
    const yStart = yFor(column.start);
    const yEnd = yFor(column.end);
    return {
      x: layout.left + index * slot,
      y: Math.min(yStart, yEnd),
      width: barWidth,
      height: Math.abs(yEnd - yStart),
      r: barWidth * 0.2,
      color: column.color ?? paletteAt(index),
      title: column.title,
    };
  });

  return (
    <BarFrame
      frame={frame}
      size={size}
      layout={layout}
      max={max}
      labels={columns.map((c) => c.label)}
      groupWidth={barWidth}
      slot={slot}
    >
      {/* Connectors carry each running total across the gap to the next bar. */}
      <g className="d-fade">
        {columns.map((column, index) => {
          const next = rects[index + 1];
          if (!next) return null;
          const y = yFor(column.end);
          return (
            <line
              key={index}
              x1={next.x - gap}
              x2={next.x}
              y1={y}
              y2={y}
              stroke={theme.label}
              strokeOpacity={0.55}
              strokeWidth={1.5}
            />
          );
        })}
      </g>
      <GradientBars rects={rects} fromOwnTop />
    </BarFrame>
  );
}
