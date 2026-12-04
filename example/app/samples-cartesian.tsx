import type { ReactNode } from 'react';
import {
  AreaChart,
  BarChart,
  BoxPlotChart,
  BubbleChart,
  CandlestickChart,
  DrafterColors,
  GroupedBarChart,
  HistogramChart,
  ScatterPlot,
  ScatterPlotValues,
  StackedBarChart,
  StepLineChart,
  StreamGraphChart,
  WaterfallChart,
  point,
  type Candle,
} from 'drafter-react';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
const quarters = ['Q1', 'Q2', 'Q3', 'Q4'];

const signups = [320, 410, 380, 560, 610, 540, 720].map((v, i) => point(v, months[i]));
const plans = [1, 1, 2, 2, 2, 3, 5].map((v, i) => point(v, months[i]));

const platforms = [
  { name: 'Android', color: DrafterColors.blue, values: [42, 58, 51, 66] },
  { name: 'iOS', color: DrafterColors.teal, values: [35, 40, 48, 59] },
  { name: 'Web', color: DrafterColors.violet, values: [18, 22, 30, 27] },
];

const genres = [
  { name: 'Rock', color: DrafterColors.blue, values: [12, 18, 15, 22, 28, 20, 16] },
  { name: 'Jazz', color: DrafterColors.teal, values: [8, 10, 14, 12, 9, 15, 18] },
  { name: 'Pop', color: DrafterColors.violet, values: [20, 16, 22, 30, 26, 24, 30] },
  { name: 'Folk', color: DrafterColors.amber, values: [5, 9, 7, 10, 14, 12, 8] },
];

const latencies = [
  112, 98, 131, 104, 87, 143, 120, 95, 109, 126, 101, 117, 92, 138, 106, 114, 99, 123, 151, 108, 96, 119,
  133, 103, 111, 89, 127, 116, 141, 100,
];

// A deterministic 20-session price walk.
const candles: Candle[] = Array.from({ length: 20 }, (_, i) => {
  const open = 100 + Math.sin(i * 0.7) * 9 + i * 1.4;
  const close = open + Math.cos(i * 1.3) * 5;
  return {
    label: `${i + 1}`,
    open,
    close,
    high: Math.max(open, close) + 2 + (i % 3),
    low: Math.min(open, close) - 2 - (i % 4),
  };
});

export const cartesianSamples: { title: string; chart: ReactNode }[] = [
  { title: 'Area', chart: <AreaChart points={signups} scheme="auto" label="Signups by month" /> },
  { title: 'Step line', chart: <StepLineChart points={plans} scheme="auto" label="Seats by month" /> },
  {
    title: 'Bar',
    chart: (
      <BarChart
        bars={[
          { label: 'Mon', value: 32 },
          { label: 'Tue', value: 47 },
          { label: 'Wed', value: 41 },
          { label: 'Thu', value: 58 },
          { label: 'Fri', value: 52 },
        ]}
        scheme="auto"
        label="Orders by weekday"
      />
    ),
  },
  { title: 'Grouped bar', chart: <GroupedBarChart series={platforms} categories={quarters} scheme="auto" /> },
  { title: 'Stacked bar', chart: <StackedBarChart series={platforms} categories={quarters} scheme="auto" /> },
  { title: 'Histogram', chart: <HistogramChart values={latencies} binCount={6} scheme="auto" /> },
  {
    title: 'Waterfall',
    chart: (
      <WaterfallChart
        initialValue={120}
        startLabel="Start"
        totalLabel="End"
        steps={[
          { label: 'Sales', value: 80, color: DrafterColors.green },
          { label: 'Refunds', value: -30, color: DrafterColors.coral },
          { label: 'Upsell', value: 45, color: DrafterColors.green },
          { label: 'Costs', value: -60, color: DrafterColors.coral },
        ]}
        scheme="auto"
      />
    ),
  },
  {
    title: 'Scatter',
    chart: (
      <ScatterPlot
        points={[
          { x: 1.2, y: 3.4 },
          { x: 2.5, y: 2.1 },
          { x: 3.1, y: 5.6 },
          { x: 4.4, y: 4.2 },
          { x: 5.0, y: 7.3 },
          { x: 6.3, y: 6.1 },
          { x: 7.1, y: 8.8 },
          { x: 8.6, y: 7.4 },
        ]}
        scheme="auto"
      />
    ),
  },
  {
    title: 'Scatter (raw values)',
    chart: (
      <ScatterPlotValues
        values={[
          [10, 22],
          [18, 30],
          [25, 27],
          [33, 41],
          [41, 38],
          [52, 55],
        ]}
        scheme="auto"
      />
    ),
  },
  {
    title: 'Bubble',
    chart: (
      <BubbleChart
        series={[
          [
            { x: 10, y: 20, size: 30 },
            { x: 25, y: 35, size: 55 },
            { x: 40, y: 15, size: 20 },
          ],
          [
            { x: 15, y: 40, size: 40, color: DrafterColors.teal },
            { x: 32, y: 26, size: 70, color: DrafterColors.teal },
            { x: 45, y: 42, size: 35, color: DrafterColors.violet },
          ],
        ]}
        scheme="auto"
      />
    ),
  },
  {
    title: 'Candlestick',
    chart: (
      <CandlestickChart
        candles={candles}
        movingAverages={[
          { period: 5, color: DrafterColors.amber },
          { period: 10, color: DrafterColors.violet },
        ]}
        scheme="auto"
      />
    ),
  },
  { title: 'Stream graph', chart: <StreamGraphChart series={genres} categories={months} scheme="auto" /> },
  {
    title: 'Box plot',
    chart: (
      <BoxPlotChart
        groups={[
          { label: 'API', min: 12, q1: 22, median: 30, q3: 41, max: 58 },
          { label: 'Web', min: 18, q1: 27, median: 36, q3: 44, max: 63, color: DrafterColors.teal },
          { label: 'Jobs', min: 8, q1: 19, median: 24, q3: 35, max: 49, color: DrafterColors.amber },
        ]}
        scheme="auto"
      />
    ),
  },
];
