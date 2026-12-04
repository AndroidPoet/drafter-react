import type { ReactNode } from 'react';
import {
  BulletChart,
  DonutChart,
  DrafterColors,
  FunnelChart,
  GanttChart,
  GaugeChart,
  Heatmap,
  PieChart,
  PolarAreaChart,
  RadarChart,
  SankeyChart,
  SunburstChart,
  TreemapChart,
} from 'drafter-react';

const platforms = [
  { label: 'Android', value: 46 },
  { label: 'iOS', value: 31 },
  { label: 'Web', value: 15 },
  { label: 'Desktop', value: 8 },
];

// A deterministic year of activity, so server renders are stable.
const contributions = Array.from({ length: 364 }, (_, i) => ({
  date: new Date(2026, 0, 1 + i),
  count: (i * 7 + (i % 5) * 3) % 13 < 5 ? 0 : (i * 11) % 12,
}));

export const radialSamples: { title: string; chart: ReactNode }[] = [
  { title: 'Pie', chart: <PieChart slices={platforms} scheme="auto" label="Sessions by platform" /> },
  { title: 'Donut', chart: <DonutChart slices={platforms} scheme="auto" label="Sessions by platform" /> },
  {
    title: 'Radar',
    chart: (
      <RadarChart
        scheme="auto"
        series={[
          { color: DrafterColors.blue, values: { Speed: 0.9, Design: 0.7, Docs: 0.5, Tests: 0.8, DX: 0.75 } },
          { color: DrafterColors.coral, values: { Speed: 0.55, Design: 0.9, Docs: 0.8, Tests: 0.45, DX: 0.6 } },
        ]}
      />
    ),
  },
  { title: 'Gauge', chart: <GaugeChart value={72} caption="Crash-free %" scheme="auto" /> },
  {
    title: 'Polar area',
    chart: (
      <PolarAreaChart
        scheme="auto"
        slices={[
          { label: 'Mon', value: 12 },
          { label: 'Tue', value: 19 },
          { label: 'Wed', value: 9 },
          { label: 'Thu', value: 24 },
          { label: 'Fri', value: 16 },
          { label: 'Sat', value: 7 },
        ]}
      />
    ),
  },
  {
    title: 'Sunburst',
    chart: (
      <SunburstChart
        scheme="auto"
        roots={[
          { label: 'Mobile', value: 60, children: [{ label: 'Android', value: 36 }, { label: 'iOS', value: 24 }] },
          { label: 'Web', value: 25, children: [{ label: 'Wasm', value: 10 }, { label: 'JS', value: 15 }] },
          { label: 'Desktop', value: 15, children: [{ label: 'macOS', value: 9 }, { label: 'Linux', value: 6 }] },
        ]}
      />
    ),
  },
  {
    title: 'Treemap',
    chart: (
      <TreemapChart
        scheme="auto"
        items={[
          { label: 'Kotlin', value: 42, color: DrafterColors.violet },
          { label: 'Swift', value: 24, color: DrafterColors.coral },
          { label: 'Dart', value: 16, color: DrafterColors.teal },
          { label: 'TypeScript', value: 12, color: DrafterColors.blue },
          { label: 'Rust', value: 6, color: DrafterColors.amber },
        ]}
      />
    ),
  },
  {
    title: 'Funnel',
    chart: (
      <FunnelChart
        scheme="auto"
        stages={[
          { label: 'Visits', value: 12000 },
          { label: 'Sign-ups', value: 5400 },
          { label: 'Trials', value: 2100 },
          { label: 'Paid', value: 760 },
        ]}
      />
    ),
  },
  {
    title: 'Sankey',
    chart: (
      <SankeyChart
        scheme="auto"
        nodes={[
          { id: 'organic', label: 'Organic', column: 0 },
          { id: 'ads', label: 'Ads', column: 0 },
          { id: 'landing', label: 'Landing', column: 1 },
          { id: 'docs', label: 'Docs', column: 1 },
          { id: 'signup', label: 'Sign-up', column: 2 },
          { id: 'bounce', label: 'Bounce', column: 2 },
        ]}
        links={[
          { from: 'organic', to: 'landing', value: 30 },
          { from: 'organic', to: 'docs', value: 20 },
          { from: 'ads', to: 'landing', value: 25 },
          { from: 'landing', to: 'signup', value: 28 },
          { from: 'landing', to: 'bounce', value: 27 },
          { from: 'docs', to: 'signup', value: 14 },
          { from: 'docs', to: 'bounce', value: 6 },
        ]}
      />
    ),
  },
  { title: 'Heatmap', chart: <Heatmap contributions={contributions} scheme="auto" height={110} /> },
  {
    title: 'Gantt',
    chart: (
      <GanttChart
        scheme="auto"
        tasks={[
          { name: 'Research', startMonth: 0, duration: 2 },
          { name: 'Design', startMonth: 1, duration: 3 },
          { name: 'Build', startMonth: 3, duration: 5 },
          { name: 'Beta', startMonth: 7, duration: 2 },
          { name: 'Launch', startMonth: 9, duration: 1 },
        ]}
      />
    ),
  },
  {
    title: 'Bullet',
    chart: (
      <BulletChart
        scheme="auto"
        metrics={[
          { label: 'Revenue', value: 270, target: 250, ranges: [150, 225, 300] },
          { label: 'Profit', value: 22, target: 26, ranges: [20, 25, 30], color: DrafterColors.teal },
          { label: 'NPS', value: 61, target: 70, ranges: [35, 60, 100], color: DrafterColors.amber },
        ]}
      />
    ),
  },
];
