import { Chart, delay, frameSize, type ChartFrameProps } from '../svg/Chart.js';
import { Label, RadialSweep, formatTick } from '../svg/primitives.js';
import { RadialLayout } from '../core/scales.js';
import { sectorPath } from '../core/paths.js';
import { paletteAt } from '../core/colors.js';

const REVEAL_MS = 900;
/** Segments narrower than this (radians) get no label. */
const LABEL_THRESHOLD = (18 * Math.PI) / 180;
const TURN = Math.PI * 2;
const TOP = -Math.PI / 2;

/** A root category, optionally split into children on the outer ring. */
export interface SunburstNode {
  readonly label: string;
  readonly value: number;
  /** Children inherit their root's colour (lightened) when omitted. */
  readonly color?: string;
  readonly children?: readonly SunburstNode[];
}

interface Segment {
  readonly inner: number;
  readonly outer: number;
  readonly start: number;
  readonly sweep: number;
  readonly color: string;
  readonly tinted: boolean;
  readonly label: string;
  readonly value: number;
}

function positive(value: number): number {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

function buildSegments(roots: readonly SunburstNode[], hole: number, mid: number, outer: number): Segment[] {
  const total = Math.max(roots.reduce((a, b) => a + positive(b.value), 0), 0.0001);
  const segments: Segment[] = [];
  let before = 0;
  roots.forEach((root, i) => {
    const rootFraction = positive(root.value) / total;
    const rootColor = root.color ?? paletteAt(i);
    segments.push({
      inner: hole,
      outer: mid,
      start: TOP + before * TURN,
      sweep: rootFraction * TURN,
      color: rootColor,
      tinted: false,
      label: root.label,
      value: root.value,
    });
    const children = root.children ?? [];
    const childTotal = Math.max(children.reduce((a, b) => a + positive(b.value), 0), 0.0001);
    let childBefore = 0;
    for (const child of children) {
      const childFraction = positive(child.value) / childTotal;
      segments.push({
        inner: mid,
        outer,
        start: TOP + (before + childBefore * rootFraction) * TURN,
        sweep: childFraction * rootFraction * TURN,
        color: child.color ?? rootColor,
        tinted: true,
        label: child.label,
        value: child.value,
      });
      childBefore += childFraction;
    }
    before += rootFraction;
  });
  return segments.filter((s) => s.sweep > 0);
}

export interface SunburstChartProps extends ChartFrameProps {
  readonly roots: readonly SunburstNode[];
}

/** A two-ring sunburst: roots on the inner ring, their children on the outer one. */
export function SunburstChart({ roots, ...frame }: SunburstChartProps) {
  const durationMs = frame.durationMs ?? REVEAL_MS;
  const layout = new RadialLayout(frameSize(frame), 0.92);
  const { x: cx, y: cy } = layout.center;
  const maxRadius = layout.radius;
  const segments = maxRadius > 0 ? buildSegments(roots, maxRadius * 0.22, maxRadius * 0.6, maxRadius) : [];

  return (
    <Chart {...frame} durationMs={durationMs}>
      <RadialSweep cx={cx} cy={cy} radius={maxRadius}>
        {segments.map((s, i) => {
          const d = sectorPath(cx, cy, s.inner, s.outer, s.start, s.start + s.sweep);
          return (
            <g key={i} className="d-mark">
              <path d={d} fill={s.color} />
              {/* Children read as a lighter tint of their root. */}
              <path d={d} fill="#fff" fillOpacity={s.tinted ? 0.3 : 0} stroke="#fff" strokeOpacity={0.5} />
              <title>{`${s.label}: ${formatTick(s.value)}`}</title>
            </g>
          );
        })}
      </RadialSweep>
      <g className="d-fade" style={delay(durationMs * 0.7)}>
        {segments.map((s, i) => {
          if (s.sweep < LABEL_THRESHOLD) return null;
          const at = layout.pointAt(s.start + s.sweep / 2, (s.inner + s.outer) / 2);
          return <Label key={i} text={s.label} x={at.x} y={at.y} color="currentColor" h="center" v="center" />;
        })}
      </g>
    </Chart>
  );
}
