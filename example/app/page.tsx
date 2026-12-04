import type { ReactNode } from 'react';
import { cartesianSamples } from './samples-cartesian';
import { radialSamples } from './samples-radial';
import { DrafterColors, GroupedLineChart, LineChart, StackedLineChart, point } from 'drafter-react';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
const revenue = [12, 19, 14, 27, 23, 34, 30].map((v, i) => point(v, months[i]));
const series = [
  { name: 'Android', color: DrafterColors.blue, values: [10, 16, 13, 22, 19, 27, 24] },
  { name: 'iOS', color: DrafterColors.teal, values: [6, 9, 12, 11, 17, 15, 21] },
  { name: 'Web', color: DrafterColors.violet, values: [3, 5, 4, 8, 7, 11, 9] },
];

// A Server Component: every chart below is plain SVG in the HTML response.
export default function Gallery() {
  return (
    <main>
      <header>
        <h1>drafter-react</h1>
        <p>
          27 chart types for React and Next.js, drawn as plain SVG. This page is one Server Component: the charts
          arrive as HTML and animate with CSS.
        </p>
        <pre>npm install drafter-react</pre>
        <nav>
          <a href="https://github.com/AndroidPoet/drafter-react">GitHub</a>
          <a href="https://www.npmjs.com/package/drafter-react">npm</a>
        </nav>
      </header>
      <div className="grid">
        {[...cartesianSamples, ...radialSamples].map((sample) => (
          <Card key={sample.title} title={sample.title}>
            {sample.chart}
          </Card>
        ))}
        <Card title="Line">
          <LineChart points={revenue} scheme="auto" label="Revenue by month" />
        </Card>
        <Card title="Grouped line">
          <GroupedLineChart series={series} categories={months} scheme="auto" />
        </Card>
        <Card title="Stacked line">
          <StackedLineChart series={series} categories={months} scheme="auto" />
        </Card>
      </div>
    </main>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      {children}
    </section>
  );
}
