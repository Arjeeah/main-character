/** Packs the daily draw program of one type into a single file that needs nothing but Node. */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const TYPE_IDS = ['comic', 'manga', 'anime', 'cartoon', 'sketch'] as const

/** The letters and logos inside have owners. Their names and licences travel with every copy. */
export const credits = (): string => fs.readFileSync(path.join(ROOT, 'CREDITS.md'), 'utf8')

export async function packDraw(type: string): Promise<string> {
  if (!(TYPE_IDS as readonly string[]).includes(type)) throw new Error(`Unknown type ${type}`)
  const made = await build({
    root: ROOT, configFile: false, logLevel: 'error', publicDir: false,
    build: {
      write: false, target: 'node20', minify: true, copyPublicDir: false, ssr: true,
      rollupOptions: { input: path.join(ROOT, `src/draw/${type}.ts`), external: [/^node:/], output: { format: 'es', entryFileNames: `${type}.mjs`, codeSplitting: false } as object },
    },
    ssr: { noExternal: true },
  })
  const files = (Array.isArray(made) ? made : [made]).flatMap(m => ('output' in m ? m.output : []))
  if (files.length !== 1 || files[0].type !== 'chunk') throw new Error(`Expected one file for ${type}, got ${files.length}`)
  return `// main-character: draws this README again every day. Settings are in config.json, next to this file.\n// ${JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).homepage}\n// MIT licence. The credits for letters and logos are at the end of this file.\n${files[0].code}\n/*\n${credits().replaceAll('*/', '* /')}*/\n`
}
