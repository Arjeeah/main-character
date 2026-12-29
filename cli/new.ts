/** Makes a README without the studio. */
import fs from 'node:fs'
import path from 'node:path'
import { nextReadme } from '../src/draw/run.ts'
import { allFiles, cleanConfig, drawAll, fetchProfile, FOLDER, heroOf, readmePart, type Own, type TypeId } from '../src/index.ts'

export interface Wish { login: string; type: TypeId; hero?: string; lang?: string; own?: Partial<Own>; look?: Record<string, string> }

/** Writes everything into the folder `out` and tells what it did. `code` is the daily program of the type, `key` is a GitHub key or empty. */
export async function makeReadme(out: string, wish: Wish, code: string, key = ''): Promise<string> {
  const profile = await fetchProfile(wish.login, { token: key || undefined })
  // Nobody should put a made-up year on their profile without knowing it.
  if (profile.sample) throw new Error('GitHub did not show me your year, so I made nothing. Try again in a few minutes, or sign in first: gh auth login')
  const cfg = cleanConfig(wish, profile), files = allFiles(cfg, profile, code), pictures = drawAll(cfg, profile), { name, next } = nextReadme(out, cfg, pictures)
  files[files.findIndex(f => f.path === 'README.md')] = next === undefined ? { path: `${FOLDER}/readme-part.md`, data: readmePart(cfg, pictures) + '\n' } : { path: name, data: next }
  for (const f of files) { const to = path.join(out, f.path); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, f.data) }
  const note = next === undefined ? `\nYou already have a ${name}, so I did not touch it.\nCopy the text of ${FOLDER}/readme-part.md into it, where you want the pictures.` : ''
  return `${heroOf(cfg).name} is ready: ${files.length} files in ${out}${note}\n\nPut them in your repo ${cfg.login}/${cfg.login} on GitHub. They draw themselves again every day.\nTo change anything, run "main-character" and open main-character/config.json there.`
}
