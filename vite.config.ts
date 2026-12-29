import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { helper } from './cli/server.ts'
import { credits, packDraw, TYPE_IDS } from './tools/pack-draw.ts'

/** Gives the studio its helper, and puts the four daily programs and the credits next to the built studio. */
function mainCharacter(): Plugin {
  const packs = new Map<string, Promise<string>>()
  const pack = (type: string) => { const made = packs.get(type) ?? packDraw(type); packs.set(type, made); made.catch(() => packs.delete(type)); return made }
  const draw = async (type: string) => ((TYPE_IDS as readonly string[]).includes(type) ? pack(type) : null)
  return {
    name: 'main-character',
    configureServer(server) { server.middlewares.use('/credits.txt', (_, res) => { res.setHeader('content-type', 'text/plain; charset=utf-8'); res.end(credits()) }); server.middlewares.use(helper(draw)); server.watcher.on('change', file => { if (file.includes('/src/')) packs.clear() }) },
    configurePreviewServer(server) { server.middlewares.use(helper(draw)) },
    async generateBundle() { this.emitFile({ type: 'asset', fileName: 'credits.txt', source: credits() }); for (const type of TYPE_IDS) this.emitFile({ type: 'asset', fileName: `draw/${type}.mjs`, source: await packDraw(type) }) },
  }
}

export default defineConfig({
  root: 'studio', base: './', plugins: [react(), mainCharacter()],
  server: { host: '127.0.0.1', port: 5199, strictPort: true, fs: { allow: ['..'] } },
  build: { outDir: '../dist/studio', emptyOutDir: true, target: 'es2023', chunkSizeWarningLimit: 4000 },
})
