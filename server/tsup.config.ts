import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  outDir: 'dist',
  clean: true,
  platform: 'node',
  target: 'node22',
  // Bundle every dependency so the deployed server is one file and Azure never runs npm install.
  noExternal: [/.*/],
  // Bundled CommonJS packages (express) call require(); give the ESM bundle one.
  banner: {
    js: "import { createRequire as __glt_createRequire } from 'node:module'; const require = __glt_createRequire(import.meta.url);",
  },
});
