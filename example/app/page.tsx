import { Reveal } from './Reveal';
import { allSamples } from './samples';

// A Server Component: every chart below is plain SVG in the HTML response.
// Reveal is the only client code; it starts each chart as it scrolls into view.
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
        {allSamples.map((sample, i) => (
          <Reveal key={sample.title} className="card" delayMs={(i % 3) * 90}>
            <h2>{sample.title}</h2>
            {sample.chart}
          </Reveal>
        ))}
      </div>
    </main>
  );
}
