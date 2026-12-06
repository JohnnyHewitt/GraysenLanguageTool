import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  outDir: 'dist',
  clean: true,
  // @glt/shared ships TypeScript source, so bundle it into the server output.
  noExternal: ['@glt/shared'],
});
