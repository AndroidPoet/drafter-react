import { Chart, frameSize, type ChartFrameProps } from '../svg/Chart.js';
import { Label } from '../svg/primitives.js';
import { ChartBounds } from '../core/scales.js';
import { smoothPath } from '../core/paths.js';
import { DrafterColors, theme } from '../core/colors.js';
import type { Point } from '../core/geometry.js';

/** One candle: a label plus the open / high / low / close prices. */
export interface Candle {
  readonly label: string;
  readonly open: number;
  readonly high: number;
  readonly low: number;
  readonly close: number;
}

/**
 * A simple moving-average overlay (the classic MA5 / MA10 / MA20 study): the
 * trailing average of closing prices over `period` candles, drawn as a smooth
 * line in `color`.
 */
export interface MovingAverage {
  readonly period: number;
  readonly color: string;
}

export interface CandlestickChartProps extends ChartFrameProps {
  readonly candles: readonly Candle[];
  readonly movingAverages?: readonly MovingAverage[];
}

const Y_STEPS = 4;
const LEGEND_FONT = 12;

/**
 * A candlestick (K-line) chart with high-low wicks, open-close bodies and
 * optional moving-average overlays. Candles grow out from their body centre
 * while the moving averages trace in left to right.
 */
export function CandlestickChart({ candles: input, movingAverages = [], ...frame }: CandlestickChartProps) {
  const size = frameSize(frame);
  // 10% inset, but the left inset is floored so price labels never clip.
  const bounds = ChartBounds.insets(
    size,
    Math.max(size.width * 0.1, 34),
    size.height * 0.1,
    size.width * 0.1,
    size.height * 0.1
  );
  const candles = input.filter((c) => [c.open, c.high, c.low, c.close].every(Number.isFinite));
  if (candles.length === 0) return <Chart {...frame} />;

  const minLow = Math.min(...candles.map((c) => c.low));
  const maxHigh = Math.max(...candles.map((c) => c.high));
  const range = Math.max(maxHigh - minLow, 0.0001);
  const yFor = (value: number) => bounds.bottom - ((value - minLow) / range) * bounds.height;
  const slot = bounds.width / candles.length;
  const centerXFor = (index: number) => bounds.left + slot * (index + 0.5);
  const bodyWidth = Math.max(slot * 0.6, 2);
  const labelEvery = Math.max(1, Math.trunc(candles.length / 8));

  let legendX = bounds.left + 4;

  return (
    <Chart {...frame}>
      {Array.from({ length: Y_STEPS + 1 }, (_, i) => {
        const value = minLow + range * (i / Y_STEPS);
        const y = yFor(value);
        return (
          <g key={i}>
            <line x1={bounds.left} x2={bounds.right} y1={y} y2={y} stroke={theme.grid} />
            <Label text={formatPrice(value)} x={bounds.left - 8} y={y} fontSize={12} h="end" v="center" />
          </g>
        );
      })}
      <path
        d={`M${bounds.left},${bounds.top}V${bounds.bottom}H${bounds.right}`}
        fill="none"
        stroke={theme.grid}
        strokeWidth={1.5}
      />
      {candles.map((candle, index) => {
        const color = candle.close >= candle.open ? DrafterColors.green : DrafterColors.coral;
        const bodyTopValue = Math.max(candle.open, candle.close);
        const bodyBottomValue = Math.min(candle.open, candle.close);
        const centerX = centerXFor(index);
        const centerY = yFor((bodyTopValue + bodyBottomValue) / 2);
        const bodyHeight = Math.max(yFor(bodyBottomValue) - yFor(bodyTopValue), 2);
        const bodyTop = centerY - bodyHeight / 2;
        const highY = yFor(candle.high);
        const lowY = yFor(candle.low);
        // The glyph scales about its body centre, measured from the top of its box.
        const boxTop = Math.min(highY, lowY, bodyTop - 2);
        return (
          <g key={index}>
            <g className="d-grow-up" style={{ transformOrigin: `50% ${centerY - boxTop}px` }}>
              <g className="d-mark">
                <line x1={centerX} x2={centerX} y1={highY} y2={lowY} stroke={color} strokeOpacity={0.9} strokeWidth={1.5} />
                {/* Soft translucent halo behind the body. */}
                <rect
                  x={centerX - bodyWidth / 2 - 2}
                  y={bodyTop - 2}
                  width={bodyWidth + 4}
                  height={bodyHeight + 4}
                  rx={3}
                  fill={color}
                  fillOpacity={0.18}
                />
                <rect
                  x={centerX - bodyWidth / 2}
                  y={bodyTop}
                  width={bodyWidth}
                  height={bodyHeight}
                  rx={Math.min(3, bodyWidth / 2, bodyHeight / 2)}
                  fill={color}
                />
                <title>
                  {`${candle.label ? `${candle.label} · ` : ''}O ${formatPrice(candle.open)} H ${formatPrice(candle.high)} L ${formatPrice(candle.low)} C ${formatPrice(candle.close)}`}
                </title>
              </g>
            </g>
            {index % labelEvery === 0 ? (
              <Label text={candle.label} x={centerX} y={bounds.bottom + 6} fontSize={12} h="center" />
            ) : null}
          </g>
        );
      })}
      {movingAverages.map((ma, i) => {
        const period = Math.trunc(ma.period);
        if (!(period > 0) || period > candles.length) return null;
        const points: Point[] = [];
        for (let end = period - 1; end < candles.length; end++) {
          const window = candles.slice(end - period + 1, end + 1);
          const mean = window.reduce((sum, c) => sum + c.close, 0) / period;
          points.push({ x: centerXFor(end), y: yFor(mean) });
        }
        if (points.length < 2) return null;
        return (
          <path
            key={i}
            className="d-trace"
            d={smoothPath(points)}
            pathLength={1}
            fill="none"
            stroke={ma.color}
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      })}
      {/* Compact legend (MAn in each line's colour), top-left inside the plot. */}
      {movingAverages.map((ma, i) => {
        const text = `MA${ma.period}`;
        const x = legendX;
        legendX += text.length * LEGEND_FONT * 0.62 + 10;
        return <Label key={i} text={text} x={x} y={bounds.top + 2} color={ma.color} fontSize={LEGEND_FONT} />;
      })}
    </Chart>
  );
}

/** One fractional digit, trailing zero trimmed (3.0 → "3"). */
function formatPrice(value: number): string {
  return `${Math.round(value * 10) / 10}`;
}
