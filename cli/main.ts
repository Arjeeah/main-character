#!/usr/bin/env node
/** The command. It opens the studio, makes a README without it, or draws an old one again. */
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import info from '../package.json' with { type: 'json' }
import { draw } from '../src/draw/run.ts'
import { cast, cleanCharacter, cleanLogin, FOLDER, OWN, types, type Character, type TypeId } from '../src/index.ts'
import { makeReadme } from './new.ts'
import { start } from './serve.ts'
import { findKey } from './server.ts'

const HELP = `main-character ${info.version}
Your GitHub README as a comic, manga, anime or cartoon, with you as the main character.

  main-character                      open the studio in your browser
  main-character new <github name>    make a README without the studio
      --type <world>                  ${types().map(t => t.id).join(', ')}
      --hero <character>              for example: --type anime --hero mage
      --character <file>              a character that you made in the studio
      --lang <en or ar>               language of the pictures
      --out <folder>                  where the files go (a folder with your name)
  main-character heroes               show all characters
  main-character draw [folder]        draw the README in this folder again

  --port <number>     port of the studio (5199)
  --no-open           do not open the browser
`
/** An answer for a person, not a crash. */
class Say extends Error {}

/** The built studio, both when installed (next to dist/lib) and when run from the source. */
function studioFolder(): string {
  const here = path.dirname(fileURLToPath(import.meta.url)), found = ['../studio', '../dist/studio'].map(p => path.resolve(here, p)).find(p => fs.existsSync(path.join(p, 'draw')))
  if (!found) throw new Say('The studio is not built yet. Run: npm run build')
  return found
}

async function studio(port: number, open: boolean): Promise<void> {
  const { server, url } = await start(studioFolder(), port)
  console.log(`The studio is open: ${url}\nPress Ctrl+C to close it.`)
  if (open) {
    const [cmd, args] = process.platform === 'darwin' ? ['open', [url]] as const : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] as const : ['xdg-open', [url]] as const
    spawn(cmd, args, { stdio: 'ignore', detached: true }).on('error', () => {}).unref()
  }
  for (const sign of ['SIGINT', 'SIGTERM'] as const) process.once(sign, () => { server.closeAllConnections(); server.close(() => process.exit(0)) })
}

/** The character file from the studio, or the settings of a whole README. */
async function open(file: string): Promise<Character> {
  let raw: Record<string, unknown> | null
  try { raw = JSON.parse(await fs.promises.readFile(file, 'utf8')) } catch (e) { throw new Say((e as NodeJS.ErrnoException).code === 'ENOENT' ? `There is no file ${path.resolve(file)}.` : `I cannot read ${file}. Choose the file that the studio saved for your character.`) }
  if (!raw || typeof raw !== 'object' || !('look' in raw)) throw new Say(`${file} is not a character. Choose the file that the studio saved for your character.`)
  return cleanCharacter('own' in raw && raw.own && typeof raw.own === 'object' ? { ...raw.own, look: raw.look } : raw)
}

async function make(who: string | undefined, o: { type?: string; hero?: string; character?: string; lang?: string; out?: string }): Promise<void> {
  const login = cleanLogin(who)
  if (!login) throw new Say('Tell me your GitHub name, for example: main-character new octocat')
  const type = types().find(t => t.id === (o.type ?? types()[0].id))
  if (!type) throw new Say(`There is no world called "${o.type}". Choose one: ${types().map(t => t.id).join(', ')}.`)
  const theirs = o.character ? await open(o.character) : type.heroes.some(h => h.id === o.hero) ? undefined : cast().find(c => c.id === o.hero)
  if (o.hero && !theirs && !type.heroes.some(h => h.id === o.hero)) throw new Say(`${type.name} has no character called "${o.hero}". Choose one: ${[...type.heroes, ...cast()].map(h => h.id).join(', ')}.`)
  if (o.lang && o.lang !== 'en' && o.lang !== 'ar') throw new Say('The language is en or ar.')
  const out = path.resolve(o.out ?? login)
  if (fs.existsSync(path.join(out, FOLDER, 'config.json'))) throw new Say(`There is already a main character in ${out}.\nTo draw it again: main-character draw "${out}"\nTo change it, open main-character/config.json in the studio.`)
  console.log(await makeReadme(out, { login, type: type.id as TypeId, hero: theirs ? OWN : o.hero, lang: o.lang, ...(theirs && { own: theirs, look: theirs.look }) }, await fs.promises.readFile(path.join(studioFolder(), 'draw', `${type.id}.mjs`), 'utf8'), await findKey()))
}

async function again(folder = '.'): Promise<void> {
  const at = [folder, path.join(folder, FOLDER)].map(f => path.resolve(f)).find(f => fs.existsSync(path.join(f, 'config.json')) && path.basename(f) === FOLDER)
  if (!at) throw new Say(`I cannot find ${FOLDER}/config.json in ${path.resolve(folder)}.`)
  process.env.GITHUB_TOKEN ||= await findKey()
  const { changed, removed } = await draw(at)
  console.log(changed.length || removed.length ? `Drew ${changed.length} file${changed.length === 1 ? '' : 's'}${removed.length ? `, removed ${removed.length}` : ''}.` : 'Nothing changed.')
}

export async function run(args: string[]): Promise<void> {
  let given
  try {
    given = parseArgs({ args, allowPositionals: true, options: { type: { type: 'string' }, hero: { type: 'string' }, character: { type: 'string' }, lang: { type: 'string' }, out: { type: 'string' }, port: { type: 'string' }, 'no-open': { type: 'boolean' }, help: { type: 'boolean', short: 'h' }, version: { type: 'boolean', short: 'v' } } })
  } catch (e) { throw new Say(`${(e as Error).message}\nSee: main-character --help`) }
  const { values: o, positionals: [what = 'studio', first] } = given, port = Number(o.port ?? 5199)
  if (o.help || what === 'help') return void console.log(HELP)
  if (o.version) return void console.log(info.version)
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Say('The port is a number from 1 to 65535.')
  if (what === 'studio') return studio(port, !o['no-open'])
  if (what === 'new') return make(first, o)
  if (what === 'draw') return again(first)
  if (what === 'heroes') {
    const line = (h: { id: string; name: string; role: string; by?: string }) => `  ${h.id.padEnd(22)}${h.name}, ${h.role.charAt(0).toLowerCase()}${h.role.slice(1)}${h.by ? ` (by ${h.by})` : ''}`
    return void console.log([...types().map(t => [t.id, ...t.heroes.map(line)]), ['from other people, for every world', ...cast().map(line)]].map(x => x.join('\n')).join('\n\n'))
  }
  throw new Say(`I do not know "${what}". See: main-character --help`)
}

run(process.argv.slice(2)).catch(e => { console.error(e instanceof Error ? e.message : e); process.exitCode = 1 })
