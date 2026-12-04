import { useId } from 'react';
import { Chart, frameSize, type ChartFrameProps } from '../svg/Chart.js';
import { Label, formatTick } from '../svg/primitives.js';
import { RadialLayout } from '../core/scales.js';
import { arcPath } from '../core/paths.js';
import { DrafterColors, drafterPalette, theme } from '../core/colors.js';

const REVEAL_MS = 900;
const DEG = Math.PI / 180;
/** 240° sweep, opening downward: from 150° clockwise to 390°. */
const START = 150 * DEG;
const SWEEP = 240 * DEG;
/** Angular size of one painted step of the palette sweep. */
const STEP = 4 * DEG;

function channels(hex: string): [number, number, number] {
  const v = parseInt(hex.slice(1), 16);
  return [(v >> 16) & 0xff, (v >> 8) & 0xff, v & 0xff];
}

/**
 * The Drafter palette as a sweep gradient around the centre (0 = +x, clockwise),
 * wrapping back to the first colour. SVG has no conic gradient, so the arc is
 * painted in small steps of this function.
 */
function sweepColor(angle: number): string {
  const turn = (((angle / (Math.PI * 2)) % 1) + 1) % 1;
  const scaled = turn * drafterPalette.length;
  const i = Math.floor(scaled) % drafterPalette.length;
  const a = channels(drafterPalette[i] ?? DrafterColors.blue);
  const b = channels(drafterPalette[(i + 1) % drafterPalette.length] ?? DrafterColors.blue);
  const t = scaled - Math.floor(scaled);
  const mix = (k: 0 | 1 | 2) => Math.round(a[k] + (b[k] - a[k]) * t);
  return `rgb(${mix(0)},${mix(1)},${mix(2)})`;
}

function text(value: number): string {
  return Number.isFinite(value) ? formatTick(value) : '–';
}

export interface GaugeChartProps extends ChartFrameProps {
  readonly value: number;
  readonly min?: number;
  readonly max?: number;
  /** Text drawn under the value. (`label` is the frame's accessible name.) */
  readonly caption?: string;
  /** Knob ring colour. */
  readonly color?: string;
}

/** A 240° gauge: a palette-swept value arc over a faint track, with a riding knob. */
export function GaugeChart({
  value,
  min = 0,
  max = 100,
  caption = '',
  color = DrafterColors.teal,
  ...frame
}: GaugeChartProps) {
  const maskId = useId();
  const size = frameSize(frame);
  const layout = new RadialLayout(size, 0.82);
  const { x: cx, y: cy } = layout.center;
  const radius = layout.radius;
  const durationMs = frame.durationMs ?? REVEAL_MS;

  if (!(radius > 0)) return <Chart {...frame} durationMs={durationMs} />;

  const strokeWidth = radius * 0.16;
  const arcRadius = radius - strokeWidth / 2;
  const knobRadius = strokeWidth * 0.42;
  const span = max - min;
  const ratio = (value - min) / (span === 0 ? 1 : span);
  const fraction = Number.isFinite(ratio) ? Math.min(Math.max(ratio, 0), 1) : 0;
  const end = START + SWEEP * fraction;
  const valuePath = fraction > 0 ? arcPath(cx, cy, arcRadius, START, end) : '';
  const knob = layout.pointAt(end, arcRadius);

  // Paint a little past both ends so the round-capped mask has colour under its caps.
  const capAngle = strokeWidth / 2 / arcRadius;
  const steps: { from: number; to: number }[] = [];
  for (let a = START - capAngle; a < end + capAngle; a += STEP) {
    steps.push({ from: a, to: Math.min(a + STEP, end + capAngle) + 0.5 * DEG });
  }

  const valueFontSize = Math.min(Math.max(radius * 0.04, 22), 44);
  const valueH = valueFontSize * 1.2;
  const captionH = caption ? 13 * 1.2 : 0;
  const gap = 6;
  const blockTop = cy - (valueH + (caption ? captionH + gap : 0)) / 2;
  const endDistance = arcRadius + strokeWidth * 0.9;
  const minPt = layout.pointAt(START, endDistance);
  const maxPt = layout.pointAt(START + SWEEP, endDistance);

  return (
    <Chart {...frame} durationMs={durationMs}>
      <path
        d={arcPath(cx, cy, arcRadius, START, START + SWEEP)}
        fill="none"
        stroke={theme.grid}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {valuePath ? (
        <>
          <mask id={maskId} maskUnits="userSpaceOnUse" x={0} y={0} width={size.width} height={size.height}>
            <path
              className="d-trace"
              d={valuePath}
              pathLength={1}
              fill="none"
              stroke="#fff"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
            />
          </mask>
          <g mask={`url(#${maskId})`} fill="none" strokeWidth={strokeWidth + 1}>
            {steps.map((step, i) => (
              <path key={i} d={arcPath(cx, cy, arcRadius, step.from, step.to)} stroke={sweepColor((step.from + step.to) / 2)} />
            ))}
          </g>
          <g className="d-ride" style={{ offsetPath: `path("${valuePath}")` }}>
            <circle r={knobRadius} fill="#fff" stroke={color} strokeWidth={1.5} />
          </g>
        </>
      ) : (
        <circle cx={knob.x} cy={knob.y} r={knobRadius} fill="#fff" stroke={color} strokeWidth={1.5} />
      )}
      <Label
        text={text(value)}
        x={cx}
        y={blockTop + valueH / 2}
        color="currentColor"
        fontSize={valueFontSize}
        weight={700}
        h="center"
        v="center"
      />
      {caption ? (
        <g opacity={0.65}>
          <Label text={caption} x={cx} y={blockTop + valueH + gap + captionH / 2} color="currentColor" fontSize={13} h="center" v="center" />
        </g>
      ) : null}
      <Label text={text(min)} x={minPt.x} y={minPt.y} fontSize={12} h="center" v="center" />
      <Label text={text(max)} x={maxPt.x} y={maxPt.y} fontSize={12} h="center" v="center" />
    </Chart>
  );
}
