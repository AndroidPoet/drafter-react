import path from 'node:path';
import { fileURLToPath } from 'node:url';

// The library is linked from the parent folder, so tracing starts there.
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

export default {
  // The gallery is one static page; GitHub Pages serves it from /drafter-react.
  output: 'export',
  basePath: process.env.PAGES_BASE_PATH ?? '',
  outputFileTracingRoot: root,
  turbopack: { root },
};
