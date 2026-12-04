import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // The gallery samples import the package by name; point that at the source.
  resolve: { alias: { 'drafter-react': fileURLToPath(new URL('./src/index.ts', import.meta.url)) } },
  esbuild: { jsx: 'automatic' },
  test: { include: ['test/**/*.test.{ts,tsx}'] },
});
