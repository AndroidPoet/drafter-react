import type { ReactNode } from 'react';
import Link from 'next/link';
import { allSamples } from './samples';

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
          <Link href="/reel">Play the reel</Link>
          <a href="https://github.com/AndroidPoet/drafter-react">GitHub</a>
          <a href="https://www.npmjs.com/package/drafter-react">npm</a>
        </nav>
      </header>
      <div className="grid">
        {allSamples.map((sample) => (
          <Card key={sample.title} title={sample.title}>
            {sample.chart}
          </Card>
        ))}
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
