# drafter-react

Drafter charts for React and Next.js. 27 chart types, drawn as plain SVG.

**[Live gallery](https://androidpoet.github.io/drafter-react/)**

![The drafter-react gallery animating as it scrolls](art/demo.gif)

Every chart is a stateless component: no hooks that need the browser, no effects, no event handlers. That means it renders inside a **React Server Component**, arrives as HTML, animates with CSS, and adds no chart JavaScript to your bundle.

This is the web port of [Drafter](https://github.com/AndroidPoet/Drafter) (Compose Multiplatform), alongside [DrafterCharts](https://github.com/AndroidPoet/DrafterCharts) (SwiftUI) and [drafter](https://pub.dev/packages/drafter) (Flutter). Same palette, same Catmull-Rom curves, same reveal.

## Install

```sh
npm install drafter-react
```

Needs React 18 or newer. There are no other dependencies.

## Use it

```tsx
// app/page.tsx — a Server Component, no "use client"
import { LineChart, point } from 'drafter-react';

const revenue = [
  point(12, 'Jan'),
  point(19, 'Feb'),
  point(14, 'Mar'),
  point(27, 'Apr'),
];

export default function Page() {
  return <LineChart points={revenue} label="Revenue by month" />;
}
```

It works the same in a Client Component, in the Pages Router, in Vite, Remix or Astro. Nothing is Next-specific.

## Charts

| Family | Components |
| --- | --- |
| Line | `LineChart`, `GroupedLineChart`, `StackedLineChart`, `AreaChart`, `StepLineChart`, `StreamGraphChart` |
| Bar | `BarChart`, `GroupedBarChart`, `StackedBarChart`, `HistogramChart`, `WaterfallChart` |
| Points | `ScatterPlot`, `ScatterPlotValues`, `BubbleChart` |
| Statistical | `CandlestickChart`, `BoxPlotChart`, `BulletChart`, `Heatmap` |
| Radial | `PieChart`, `DonutChart`, `RadarChart`, `GaugeChart`, `PolarAreaChart`, `SunburstChart` |
| Hierarchy and flow | `TreemapChart`, `FunnelChart`, `SankeyChart`, `GanttChart` |

The gallery in [`example/`](example) renders all of them from one Server Component.

| Light | Dark |
| --- | --- |
| ![All charts, light theme](art/gallery-light.png) | ![All charts, dark theme](art/gallery-dark.png) |

## Props every chart takes

| Prop | Default | What it does |
| --- | --- | --- |
| `width`, `height` | `480`, `300` | The drawing box. The SVG scales down to its container (`max-width: 100%`). |
| `scheme` | `'light'` | `'light'`, `'dark'`, or `'auto'` to follow `prefers-color-scheme`. |
| `animate` | `true` | Play the entrance reveal. |
| `durationMs` | `1100` | Length of the reveal. |
| `label` | none | Accessible name for screen readers. |
| `className`, `style` | none | Passed to the `<svg>`. |

## Colours and theming

Colours are CSS colour strings, so anything CSS understands works:

```tsx
<LineChart points={revenue} color="var(--brand)" />
<BarChart bars={[{ label: 'A', value: 4, color: 'oklch(70% 0.15 200)' }]} />
```

Grid, label and surface colours come from three custom properties. Set them on any ancestor to match your design system, including class-based dark mode:

```css
:root {
  --drafter-grid: #edf0f5;
  --drafter-label: #9aa3b2;
  --drafter-surface: #ffffff; /* the card the chart sits on */
}
.dark {
  --drafter-grid: #2a2e37;
  --drafter-label: #8a92a2;
  --drafter-surface: #1b1e25;
}
```

Text inherits the page font.

## Animation

The reveal is CSS keyframes inside the SVG. It runs once when the chart enters the document, and it is skipped for visitors who set `prefers-reduced-motion`. To replay it in a Client Component, change the chart's `key`.

## Tooltips

Marks carry an SVG `<title>`, so hovering shows the browser's native tooltip and assistive tech can read the value. There is no JavaScript tooltip layer in this version.

## Build your own chart

The pieces the built-in charts use are exported: `Chart`, `Label`, `SmoothLine`, `ValueGrid`, `CategoryLabels`, `AreaGradient`, `VertexDot`, `RadialSweep`, and the path and scale helpers (`smoothPath`, `sectorPath`, `ChartBounds`, `RadialLayout`, `ChartAxis`).

## Develop

```sh
npm install
npm test          # unit tests + a server render of every gallery sample
npm run build     # emits dist/

cd example && npm install && npm run dev   # gallery on http://localhost:3210
```

## License

Apache-2.0
