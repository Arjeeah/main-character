/** Runs in the user's own repo, once a day: reads the settings, asks GitHub for the numbers, draws everything again. */
import { isUtf8 } from 'node:buffer'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { cleanConfig } from '../core/config.ts'
import { FOLDER, type Picture } from '../core/draw.ts'
import { drawAll, pictureFiles } from '../core/files.ts'
import { fetchProfile } from '../core/github.ts'
import type { Config } from '../core/model.ts'
import { cleanProfile } from '../core/profile.ts'
import { newReadme, readmePart, updateReadme } from '../core/readme.ts'

/** Only our own picture names, so other files in the folder are never touched. */
const OURS = /^(cover|story|powers|gear|year|score|projects?|links?|outro)(-\d+)*(-phone)?\.svg$/

/** What the README of a folder becomes: its `name` and `next` text, or `why` it stays as it is. A README that is already there belongs to the user. */
export function nextReadme(root: string, cfg: Config, pictures: Picture[]): { name: string; next?: string; why?: string } {
  // GitHub also shows "readme.md". A second README next to it would hide one of the two.
  const names = fs.existsSync(root) ? fs.readdirSync(root) : [], name = names.includes('README.md') ? 'README.md' : names.find(n => /^readme\.md$/i.test(n)) ?? 'README.md'
  const bytes = names.includes(name) ? fs.readFileSync(path.join(root, name)) : Buffer.alloc(0)
  if (!isUtf8(bytes)) return { name, why: `${name} is not saved as UTF-8, so I did not change it. Save it as UTF-8 and run me again.` }
  const old = bytes.toString(), next = old.trim() ? updateReadme(old, readmePart(cfg, pictures)) : newReadme(cfg, pictures)
  return next === null ? { name, why: `${name} has no "main-character:start" and "main-character:end" lines, so I did not change it.` } : { name, next }
}

export async function draw(folder: string, args: string[] = []): Promise<{ changed: string[]; removed: string[] }> {
  const root = path.dirname(folder), read = (p: string) => (fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null)
  const text = read(path.join(folder, 'config.json'))
  if (text === null) throw new Error(`I cannot find ${FOLDER}/config.json.`)
  let raw: any
  // Some editors put an invisible mark at the start of a file.
  try { raw = JSON.parse(text.replace(/^\ufeff/, '')) } catch (e) { throw new Error(`${FOLDER}/config.json is not valid JSON: ${(e as Error).message}`) }
  const from = args.indexOf('--profile'), cfg = cleanConfig(raw)
  if (raw?.type && raw.type !== cfg.type) throw new Error(`This draw.mjs draws "${cfg.type}", but config.json asks for "${raw.type}". Take a new ZIP from the studio.`)
  if (!cfg.login) throw new Error(`There is no GitHub name in ${FOLDER}/config.json. Write yours like this: "login": "octocat"`)
  const profile = from >= 0 ? cleanProfile(JSON.parse(fs.readFileSync(args[from + 1], 'utf8'))) : await fetchProfile(cfg.login, { token: process.env.GITHUB_TOKEN, pauses: [3000, 15000, 45000] })
  // An example year must never replace real numbers.
  if (profile.sample && from < 0) throw new Error('GitHub did not give the calendar. Nothing was changed.')
  const pictures = drawAll(cfg, profile), files = pictureFiles(pictures), changed: string[] = [], removed: string[] = []
  const save = (file: string, data: string) => { const to = path.join(root, file); if (read(to) === data) return; fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, data); changed.push(file) }
  for (const f of files) save(`${path.basename(folder)}/${path.basename(f.path)}`, f.data as string)
  const wanted = new Set(files.map(f => path.basename(f.path)))
  for (const name of fs.readdirSync(folder)) if (OURS.test(name) && !wanted.has(name)) { fs.unlinkSync(path.join(folder, name)); removed.push(name) }
  const { name, next, why } = nextReadme(root, cfg, pictures)
  if (next === undefined) console.warn(why)
  else save(name, next)
  return { changed, removed }
}

/** Started as a program. */
export async function main(url: string): Promise<void> {
  try {
    const { changed, removed } = await draw(path.dirname(fileURLToPath(url)), process.argv.slice(2))
    console.log(changed.length || removed.length ? `Drew ${changed.length} file${changed.length === 1 ? '' : 's'}${removed.length ? `, removed ${removed.length}` : ''}.` : 'Nothing changed today.')
  } catch (e) { console.error(e instanceof Error ? e.message : e); process.exitCode = 1 }
}
