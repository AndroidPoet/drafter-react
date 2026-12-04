/**
 * The Drafter data model — small, explicit value types shared by every chart.
 * Colours are CSS colour strings.
 */

/** A single labeled data point: one label bound to one value. */
export interface ChartPoint {
  readonly label: string;
  readonly value: number;
}

/** Build a labeled point, or an unlabeled one when `label` is omitted. */
export function point(value: number, label = ''): ChartPoint {
  return { label, value };
}

/**
 * A named, colored series of values for multi-series charts (grouped/stacked
 * lines and bars, stream graphs). The colour is bound to the series, so there
 * is no separate `colors` array to fall out of sync.
 */
export interface ChartSeries {
  readonly name?: string;
  readonly color: string;
  readonly values: readonly number[];
}

/** A single bar with an optional explicit colour (falls back to the palette). */
export interface BarItem {
  readonly label: string;
  readonly value: number;
  readonly color?: string;
}

/** A single waterfall step: a labeled incremental change with optional colour. */
export interface WaterfallStep {
  readonly label: string;
  readonly value: number;
  readonly color?: string;
}

/** A single scatter point with an optional explicit colour. */
export interface ScatterPoint {
  readonly x: number;
  readonly y: number;
  readonly color?: string;
}

/** A radar series: a colour bound to a set of axis → value readings. */
export interface RadarSeries {
  readonly color: string;
  readonly values: Readonly<Record<string, number>>;
}

/** Max of a value list, or 0 when empty. */
export function maxValue(values: readonly number[]): number {
  let m = 0;
  for (const v of values) if (v > m) m = v;
  return m;
}

/** A missing, NaN or infinite reading counts as 0, so it can never reach the markup. */
export function finite(value: number | undefined): number {
  return value !== undefined && Number.isFinite(value) ? value : 0;
}
