import { allSamples } from '../samples';
import { Reel } from './Reel';
import './reel.css';

export const metadata = { title: 'drafter-react reel' };

// The charts are still rendered on the server; the client part only decides
// which one is on screen.
export default function ReelPage() {
  return (
    <Reel
      slides={[
        {
          key: 'intro',
          node: (
            <div className="reel-card-text">
              <h1>drafter-react</h1>
              <p>Charts for React and Next.js.</p>
              <p>Plain SVG. Server Components. CSS animation.</p>
            </div>
          ),
        },
        ...allSamples.map((sample) => ({ key: sample.title, title: sample.title, node: sample.chart })),
        {
          key: 'outro',
          node: (
            <div className="reel-card-text">
              <pre>npm install drafter-react</pre>
              <p>github.com/AndroidPoet/drafter-react</p>
            </div>
          ),
        },
      ]}
    />
  );
}
