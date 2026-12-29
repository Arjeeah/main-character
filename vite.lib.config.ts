import { defineConfig } from 'vite'

// The library for other projects (`import { drawPanel } from 'main-character'`), the React parts, and the command.
export default defineConfig({
  publicDir: false,
  build: {
    outDir: 'dist/lib', emptyOutDir: true, target: 'node20', minify: false,
    lib: { entry: { index: 'src/index.ts', react: 'src/react.ts', cli: 'cli/main.ts' }, formats: ['es'] },
    rollupOptions: { external: [/^react/, /^node:/] },
  },
})
