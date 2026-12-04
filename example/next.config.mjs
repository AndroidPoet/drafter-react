import path from 'node:path';
import { fileURLToPath } from 'node:url';

// The library is linked from the parent folder, so tracing starts there.
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

export default {
  outputFileTracingRoot: root,
  turbopack: { root },
};
