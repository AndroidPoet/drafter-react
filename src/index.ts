/**
 * drafter-react — Drafter charts for React and Next.js.
 *
 * Every chart is a stateless SVG component: it renders in a Server Component,
 * animates with CSS alone and ships no client JavaScript.
 */

// Core (pure, framework-free)
export { DrafterColors, drafterPalette, paletteAt, theme } from './core/colors.js';
export * from './core/geometry.js';
export * from './core/scales.js';
export * from './core/paths.js';
export * from './core/types.js';

// Host + shared rendering primitives, for building custom charts
export { Chart, frameSize, delay } from './svg/Chart.js';
export type { ChartFrameProps } from './svg/Chart.js';
export * from './svg/primitives.js';

// Charts
export * from './charts/LineChart.js';
export * from './charts/AreaChart.js';
export * from './charts/StepLineChart.js';
export * from './charts/BarChart.js';
export * from './charts/ScatterPlot.js';
export * from './charts/BubbleChart.js';
export * from './charts/CandlestickChart.js';
export * from './charts/StreamGraphChart.js';
export * from './charts/BoxPlotChart.js';
export * from './charts/PieChart.js';
export * from './charts/RadarChart.js';
export * from './charts/GaugeChart.js';
export * from './charts/PolarAreaChart.js';
export * from './charts/SunburstChart.js';
export * from './charts/TreemapChart.js';
export * from './charts/FunnelChart.js';
export * from './charts/SankeyChart.js';
export * from './charts/Heatmap.js';
export * from './charts/GanttChart.js';
export * from './charts/BulletChart.js';
