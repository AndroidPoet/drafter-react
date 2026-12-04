import { useId } from 'react';
import { Chart, frameSize, type ChartFrameProps } from '../svg/Chart.js';
import { Label, formatTick } from '../svg/primitives.js';
import { paletteAt } from '../core/colors.js';
import type { Size } from '../core/geometry.js';

const REVEAL_MS = 900;

/** A node, placed in an explicit `column` (0 = leftmost). */
export interface SankeyNode {
  readonly id: string;
  readonly label: string;
  readonly column: number;
  readonly color?: string;
}

/** A flow of `value` between two node ids. */
export interface SankeyLink {
  readonly from: string;
  readonly to: string;
  readonly value: number;
}

interface PlacedNode {
  readonly label: string;
  readonly x: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
  readonly color: string;
  readonly throughput: number;
  readonly labelX: number;
  readonly labelY: number;
}

interface Band {
  readonly d: string;
  readonly startX: number;
  readonly endX: number;
  readonly fromColor: string;
  readonly toColor: string;
  readonly title: string;
}

function layoutSankey(
  size: Size,
  nodes: readonly SankeyNode[],
  rawLinks: readonly SankeyLink[]
): { nodes: PlacedNode[]; bands: Band[] } {
  const inset = 0.08;
  const chartLeft = size.width * inset;
  const chartTop = size.height * inset;
  const chartWidth = size.width * (1 - inset * 2);
  const chartHeight = size.height * (1 - inset * 2);
  if (nodes.length === 0 || !(chartWidth > 0) || !(chartHeight > 0)) return { nodes: [], bands: [] };

  const ids = new Set(nodes.map((n) => n.id));
  const links = rawLinks.filter(
    (l) => ids.has(l.from) && ids.has(l.to) && Number.isFinite(l.value) && l.value > 0
  );

  const inflow = new Map<string, number>();
  const outflow = new Map<string, number>();
  for (const link of links) {
    outflow.set(link.from, (outflow.get(link.from) ?? 0) + link.value);
    inflow.set(link.to, (inflow.get(link.to) ?? 0) + link.value);
  }
  const throughput = (id: string) => Math.max(inflow.get(id) ?? 0, outflow.get(id) ?? 0);

  const columns = new Map<number, { node: SankeyNode; color: string }[]>();
  nodes.forEach((node, i) => {
    const column = Number.isFinite(node.column) ? node.column : 0;
    const entry = { node, color: node.color ?? paletteAt(i) };
    const group = columns.get(column);
    if (group) group.push(entry);
    else columns.set(column, [entry]);
  });
  const columnKeys = [...columns.keys()].sort((a, b) => a - b);
  const maxColumn = columnKeys[columnKeys.length - 1] ?? 0;

  const nodeWidth = Math.min(Math.max(chartWidth * 0.045, 6), 26);
  const verticalGap = Math.max(chartHeight * 0.04, 6);
  let maxSum = 1;
  let maxCount = 0;
  for (const group of columns.values()) {
    maxSum = Math.max(maxSum, group.reduce((a, e) => a + throughput(e.node.id), 0));
    maxCount = Math.max(maxCount, group.length);
  }
  const valueToPx = Math.max(chartHeight - Math.max(maxCount - 1, 0) * verticalGap, 1) / maxSum;

  const placed = new Map<string, PlacedNode>();
  for (const key of columnKeys) {
    const group = [...(columns.get(key) ?? [])].sort((a, b) =>
      a.node.label < b.node.label ? -1 : a.node.label > b.node.label ? 1 : 0
    );
    const heights = group.map((e) => Math.max(throughput(e.node.id) * valueToPx, 2));
    const stackHeight = heights.reduce((a, b) => a + b, 0) + Math.max(group.length - 1, 0) * verticalGap;
    const x =
      maxColumn <= 0
        ? chartLeft + (chartWidth - nodeWidth) / 2
        : chartLeft + (chartWidth - nodeWidth) * (key / maxColumn);
    let cursorY = chartTop + (chartHeight - stackHeight) / 2;
    group.forEach((entry, i) => {
      const height = heights[i] ?? 2;
      // Keep edge-column labels inside the frame (text width is estimated).
      const half = (entry.node.label.length * 6) / 2;
      const lower = Math.min(half + 2, size.width / 2);
      const upper = Math.max(size.width - half - 2, size.width / 2);
      placed.set(entry.node.id, {
        label: entry.node.label,
        x,
        top: cursorY,
        width: nodeWidth,
        height,
        color: entry.color,
        throughput: throughput(entry.node.id),
        labelX: Math.min(Math.max(x + nodeWidth / 2, lower), upper),
        labelY: cursorY - 4,
      });
      cursorY += height + verticalGap;
    });
  }

  const outOffset = new Map<string, number>();
  const inOffset = new Map<string, number>();
  const bands: Band[] = [];
  for (const link of links) {
    const from = placed.get(link.from);
    const to = placed.get(link.to);
    if (!from || !to) continue;
    const fromThickness = from.height * (link.value / Math.max(from.throughput, 0.0001));
    const toThickness = to.height * (link.value / Math.max(to.throughput, 0.0001));
    const out = outOffset.get(link.from) ?? 0;
    const into = inOffset.get(link.to) ?? 0;
    outOffset.set(link.from, out + fromThickness);
    inOffset.set(link.to, into + toThickness);

    const startX = from.x + from.width;
    const endX = to.x;
    const startTop = from.top + out;
    const startBottom = startTop + fromThickness;
    const endTop = to.top + into;
    const endBottom = endTop + toThickness;
    const midX = (startX + endX) / 2;
    const r = (v: number) => Math.round(v * 100) / 100;
    bands.push({
      d:
        `M${r(startX)},${r(startTop)}C${r(midX)},${r(startTop)} ${r(midX)},${r(endTop)} ${r(endX)},${r(endTop)}` +
        `L${r(endX)},${r(endBottom)}C${r(midX)},${r(endBottom)} ${r(midX)},${r(startBottom)} ${r(startX)},${r(startBottom)}Z`,
      startX,
      endX,
      fromColor: from.color,
      toColor: to.color,
      title: `${from.label} → ${to.label}: ${formatTick(link.value)}`,
    });
  }
  return { nodes: [...placed.values()], bands };
}

export interface SankeyChartProps extends ChartFrameProps {
  readonly nodes: readonly SankeyNode[];
  readonly links: readonly SankeyLink[];
}

/** A Sankey diagram: node bars per column joined by gradient flow bands. */
export function SankeyChart({ nodes, links, ...frame }: SankeyChartProps) {
  const gradientId = useId();
  const durationMs = frame.durationMs ?? REVEAL_MS;
  const layout = layoutSankey(frameSize(frame), nodes, links);

  return (
    <Chart {...frame} durationMs={durationMs}>
      <g className="d-wipe">
        {layout.bands.map((band, i) => (
          <g key={i} className="d-mark">
            <linearGradient
              id={`${gradientId}-${i}`}
              gradientUnits="userSpaceOnUse"
              x1={band.startX}
              y1={0}
              x2={band.endX}
              y2={0}
            >
              <stop offset={0} stopColor={band.fromColor} stopOpacity={0.5} />
              <stop offset={1} stopColor={band.toColor} stopOpacity={0.5} />
            </linearGradient>
            <path d={band.d} fill={`url(#${gradientId}-${i})`} />
            <title>{band.title}</title>
          </g>
        ))}
      </g>
      {layout.nodes.map((node, i) => (
        <g key={i} className="d-pop">
          <rect
            className="d-mark"
            x={node.x}
            y={node.top}
            width={node.width}
            height={node.height}
            rx={Math.min(node.width / 2.5, node.height / 2)}
            fill={node.color}
            stroke="#fff"
            strokeOpacity={0.25}
          >
            <title>{`${node.label}: ${formatTick(node.throughput)}`}</title>
          </rect>
        </g>
      ))}
      <g className="d-fade">
        {layout.nodes.map((node, i) => (
          <Label key={i} text={node.label} x={node.labelX} y={node.labelY} h="center" v="bottom" />
        ))}
      </g>
    </Chart>
  );
}
