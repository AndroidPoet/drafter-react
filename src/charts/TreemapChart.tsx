import { useId } from 'react';
import { Chart, delay, frameSize, type ChartFrameProps } from '../svg/Chart.js';
import { Label } from '../svg/primitives.js';
import { paletteAt } from '../core/colors.js';

const REVEAL_MS = 900;
const GAP = 4;
const CORNER = 8;

/** One tile; its area is proportional to `value`. */
export interface TreemapItem {
  readonly label: string;
  readonly value: number;
  /** Falls back to the palette (by descending value) when omitted. */
  readonly color?: string;
}

interface Rect {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

interface Tile {
  readonly item: TreemapItem;
  readonly rect: Rect;
}

function sum(items: readonly TreemapItem[]): number {
  return items.reduce((a, b) => a + b.value, 0);
}

/** The worst tile aspect ratio if `row` were laid along a side of `sideLength`. */
function worstAspectRatio(
  row: readonly TreemapItem[],
  sideLength: number,
  rowSum: number,
  rectArea: number,
  total: number
): number {
  if (rowSum <= 0 || sideLength <= 0) return Number.MAX_VALUE;
  const thickness = (rectArea * (rowSum / total)) / sideLength;
  if (thickness <= 0) return Number.MAX_VALUE;
  let worst = 0;
  for (const item of row) {
    const length = (rectArea * (item.value / total)) / thickness;
    if (length > 0) worst = Math.max(worst, thickness / length, length / thickness);
  }
  return worst;
}

function placeRow(row: readonly TreemapItem[], rowRect: Rect, horizontal: boolean, out: Tile[]): void {
  const rowTotal = sum(row);
  if (rowTotal <= 0) return;
  let cursor = horizontal ? rowRect.left : rowRect.top;
  for (const item of row) {
    const frac = item.value / rowTotal;
    if (horizontal) {
      const width = rowRect.width * frac;
      out.push({ item, rect: { ...rowRect, left: cursor, width } });
      cursor += width;
    } else {
      const height = rowRect.height * frac;
      out.push({ item, rect: { ...rowRect, top: cursor, height } });
      cursor += height;
    }
  }
}

/** Squarified treemap layout (Bruls et al.): greedily grow a row while aspect ratios improve. */
function squarify(items: readonly TreemapItem[], rect: Rect, out: Tile[]): void {
  const first = items[0];
  if (!first || rect.width <= 0 || rect.height <= 0) return;
  if (items.length === 1) {
    out.push({ item: first, rect });
    return;
  }
  const total = sum(items);
  if (total <= 0) return;

  const horizontal = rect.width >= rect.height;
  const sideLength = horizontal ? rect.height : rect.width;
  const rectArea = rect.width * rect.height;

  let rowEnd = 1;
  let rowSum = first.value;
  let bestRatio = worstAspectRatio(items.slice(0, 1), sideLength, rowSum, rectArea, total);
  while (rowEnd < items.length) {
    const candidateSum = rowSum + (items[rowEnd]?.value ?? 0);
    const ratio = worstAspectRatio(items.slice(0, rowEnd + 1), sideLength, candidateSum, rectArea, total);
    if (ratio > bestRatio) break;
    bestRatio = ratio;
    rowSum = candidateSum;
    rowEnd += 1;
  }

  const row = items.slice(0, rowEnd);
  const rest = items.slice(rowEnd);
  const fraction = rowSum / total;
  if (horizontal) {
    const rowWidth = rect.width * fraction;
    placeRow(row, { ...rect, width: rowWidth }, false, out);
    squarify(rest, { ...rect, left: rect.left + rowWidth, width: rect.width - rowWidth }, out);
  } else {
    const rowHeight = rect.height * fraction;
    placeRow(row, { ...rect, height: rowHeight }, true, out);
    squarify(rest, { ...rect, top: rect.top + rowHeight, height: rect.height - rowHeight }, out);
  }
}

function formatValue(value: number): string {
  return `${Math.round(value * 10) / 10}`;
}

export interface TreemapChartProps extends ChartFrameProps {
  readonly items: readonly TreemapItem[];
}

/** A squarified treemap of rounded gradient tiles that pop in largest-first. */
export function TreemapChart({ items, ...frame }: TreemapChartProps) {
  const gradientId = useId();
  const durationMs = frame.durationMs ?? REVEAL_MS;
  const size = frameSize(frame);
  const inset = Math.min(size.width, size.height) * 0.04;

  const sorted = items
    .filter((item) => Number.isFinite(item.value) && item.value > 0)
    .sort((a, b) => b.value - a.value);
  const tiles: Tile[] = [];
  squarify(sorted, { left: inset, top: inset, width: size.width - inset * 2, height: size.height - inset * 2 }, tiles);

  return (
    <Chart {...frame} durationMs={durationMs}>
      {tiles.map(({ item, rect }, index) => {
        const x = rect.left + GAP;
        const y = rect.top + GAP;
        const width = rect.width - GAP * 2;
        const height = rect.height - GAP * 2;
        if (width <= 1 || height <= 1) return null;
        const cx = x + width / 2;
        const cy = y + height / 2;
        const showLabel = width >= 48 && height >= 32;
        const twoLines = height >= 48;
        const color = item.color ?? paletteAt(index);
        const box = { x, y, width, height, rx: Math.min(CORNER, width / 2, height / 2) };
        return (
          <g key={index} className="d-pop" style={delay((index / tiles.length) * 0.4 * durationMs)}>
            <g className="d-mark">
              <linearGradient id={`${gradientId}-${index}`} x1={0} y1={0} x2={0} y2={1}>
                <stop offset={0} stopColor={color} />
                <stop offset={1} stopColor={color} stopOpacity={0.78} />
              </linearGradient>
              <rect {...box} fill={`url(#${gradientId}-${index})`} stroke="#fff" strokeOpacity={0.12} />
              {showLabel ? (
                <>
                  <Label
                    text={item.label}
                    x={cx}
                    y={twoLines ? cy - 7 : cy}
                    color="#fff"
                    fontSize={13}
                    weight={600}
                    h="center"
                    v="center"
                  />
                  {twoLines ? (
                    <g opacity={0.85}>
                      <Label text={formatValue(item.value)} x={cx} y={cy + 9} color="#fff" h="center" v="center" />
                    </g>
                  ) : null}
                </>
              ) : null}
              <title>{`${item.label}: ${formatValue(item.value)}`}</title>
            </g>
          </g>
        );
      })}
    </Chart>
  );
}
