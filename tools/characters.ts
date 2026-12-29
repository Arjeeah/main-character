/** Looks after the characters that people send. It checks every file in `characters/`, draws it in all worlds, and puts it into the library.
 *  npm run characters                       check, draw, and write everything that comes from these files
 *  npm run characters -- --report <folder>  the same, and a page with big pictures of the new ones */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { characterFile, cleanCharacter, cleanConfig, cleanLogin, drawHero, LAYERS, MOVES, NEW_NAME, OWN, OWN_MAX, OWN_OPTIONS, PLACES, ROLES, sampleProfile, slug, STYLES, types, type Character, type Mood } from '../src/index.ts'
import { isHex } from '../src/core/color.ts'
import { hash } from '../src/core/rand.ts'
import { BLANK } from '../src/maker/look.ts'

export interface Sent { file: string; text: string }
export interface Checked { good: Character[]; bad: { file: string; why: string[] }[] }

/** The most one file may weigh, and one picture of it. */
export const MOST = { file: 64_000, picture: 400_000 } as const
const MOODS: Mood[] = ['cool', 'happy', 'fired', 'shock'], KEYS = ['name', 'ar', 'role', 'line', 'by', 'look', 'layers'], LAYER = ['name', 'shapes', 'on', 'both', 'move', 'x', 'y', 'size', 'turn', 'grow'], SHAPE = ['d', 'color', 'style', 'line']
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v), list = (words: string[]) => words.join(', '), kb = (n: number) => `${Math.ceil(n / 1000)} KB`, profile = sampleProfile()
const setting = (c: Character, type: string) => cleanConfig({ type, hero: OWN, own: c, look: c.look, emblem: `{${[...c.name.replace(/^the /i, '')][0]?.toUpperCase() ?? 'M'}}` }, profile)

/** What is wrong with the words and the parts. An empty list is good. */
function read(raw: Record<string, unknown>): string[] {
  const why: string[] = [], strange = (o: Record<string, unknown>, known: string[]) => Object.keys(o).filter(k => !known.includes(k)), unknown = strange(raw, KEYS)
  if (unknown.length) why.push(`I do not know ${list(unknown)}. A file has only ${list(KEYS)}.`)
  for (const [key, what] of [['name', 'its name'], ['role', 'what it does'], ['line', 'what it says']] as const) {
    const v = raw[key]
    if (typeof v !== 'string' || !v.trim() || v.trim() === NEW_NAME) why.push(`Write ${what} (${key}).`)
    else if (v.trim().length > OWN_MAX[key]) why.push(`"${key}" has ${v.trim().length} letters. The most is ${OWN_MAX[key]}.`)
  }
  if (raw.ar !== undefined && (typeof raw.ar !== 'string' || raw.ar.length > OWN_MAX.name)) why.push(`"ar" is the name in Arabic. The most is ${OWN_MAX.name} letters.`)
  for (const key of ['name', 'ar', 'role', 'line']) if (/https?:|www\.|\.(com|net|org|io|dev|app)\b|@\w/i.test(String(raw[key] ?? ''))) why.push(`No links and no @names in "${key}".`)
  if (typeof raw.by !== 'string' || cleanLogin(raw.by) !== raw.by || !raw.by) why.push('Write your GitHub name (by), without @.')
  if (!isObject(raw.look)) why.push('The parts are missing (look).')
  else for (const [id, v] of Object.entries(raw.look)) {
    const o = OWN_OPTIONS.find(x => x.id === id)
    if (!o) why.push(`There is no part called "${id}".`)
    else if (o.kind === 'color' && !isHex(v)) why.push(`${id}: a color looks like #e5352b.`)
    else if (o.kind === 'choice' && !o.choices!.some(c => c.id === v)) why.push(`${id}: there is no "${v}". Choose one: ${list(o.choices!.map(c => c.id))}.`)
    else if (o.kind === 'range' && !(typeof v === 'number' && v >= o.min! && v <= o.max!)) why.push(`${id}: a number from ${o.min} to ${o.max}.`)
  }
  if (raw.layers === undefined) return why
  if (!Array.isArray(raw.layers) || raw.layers.length > LAYERS.most) return [...why, `"layers" is a list with at most ${LAYERS.most} drawings.`]
  raw.layers.forEach((x: unknown, i) => {
    const say = (text: string) => why.push(`Drawing ${i + 1}: ${text}`)
    if (!isObject(x) || !Array.isArray(x.shapes) || !x.shapes.length || x.shapes.length > LAYERS.shapes) return say(`it needs 1 to ${LAYERS.shapes} shapes.`)
    const odd = strange(x, LAYER)
    if (odd.length) say(`I do not know ${list(odd)}.`)
    if (x.on !== undefined && !Object.hasOwn(PLACES, String(x.on))) say(`"on" is one of ${list(Object.keys(PLACES))}.`)
    if (x.move !== undefined && !Object.hasOwn(MOVES, String(x.move))) say(`"move" is one of ${list(Object.keys(MOVES))}.`)
    for (const s of x.shapes) {
      if (!isObject(s) || typeof s.d !== 'string' || strange(s, SHAPE).length) { say(`a shape has only ${list(SHAPE)}.`); break }
      if (s.color !== undefined && !isHex(s.color) && !Object.hasOwn(ROLES, String(s.color))) { say(`a color is like #e5352b, or one of ${list(Object.keys(ROLES))}.`); break }
      if (s.style !== undefined && !Object.hasOwn(STYLES, String(s.style))) { say(`"style" is one of ${list(Object.keys(STYLES))}.`); break }
    }
  })
  const kept = cleanCharacter(raw).layers
  if (!why.length && (kept.length !== raw.layers.length || kept.some((x, i) => x.shapes.length !== (raw.layers as { shapes: unknown[] }[])[i].shapes.length))) why.push('A drawing has a line that I cannot read, or all of them together have too many points.')
  return why
}

/** How many parts, colors and sliders are different. */
const apart = (a: Record<string, string>, b: Record<string, string>): number => OWN_OPTIONS.filter(o => a[o.id] !== b[o.id]).length

/** Draws it in every world and every mood. */
function draws(c: Character): string[] {
  let big = 0
  for (const t of types()) for (const mood of MOODS) {
    try { const svg = drawHero(setting(c, t.id), profile, mood); big = Math.max(big, Buffer.byteLength(svg)); if (/NaN|undefined|Infinity/.test(svg)) return [`The picture is broken in the ${t.name} world.`] } catch (e) { return [`I cannot draw it in the ${t.name} world: ${(e as Error).message}`] }
  }
  return big > MOST.picture ? [`One picture weighs ${kb(big)}. The most is ${kb(MOST.picture)}. Use drawings with fewer points.`] : []
}

export function check(files: Sent[]): Checked {
  const good: Character[] = [], bad: Checked['bad'] = [], taken = new Map(types().flatMap(t => t.heroes.flatMap(h => [[h.id, h.name], [slug(h.name), h.name]] as const)))
  for (const { file, text } of files) {
    const no = (...why: string[]) => { if (why.length) bad.push({ file, why }); return !!why.length }
    if (Buffer.byteLength(text) > MOST.file) { no(`The file has ${kb(Buffer.byteLength(text))}. The most is ${kb(MOST.file)}.`); continue }
    let raw: unknown
    try { raw = JSON.parse(text.replace(/^\ufeff/, '')) } catch (e) { no(`This is not JSON. Paste the whole file from the studio again. (${(e as Error).message})`); continue }
    if (!isObject(raw)) { no('This is not a character. Paste the file from the studio.'); continue }
    if (no(...read(raw))) continue
    const c = cleanCharacter(raw), why: string[] = []
    if (file !== `${c.id}.json`) why.push(`Call the file ${c.id}.json, like its name.`)
    if (taken.has(c.id)) why.push(`There is already a character called ${taken.get(c.id)}. Give yours another name.`)
    const twin = good.find(x => apart(x.look, c.look) < 4 && x.layers.length === c.layers.length)
    if (twin) why.push(`It looks almost the same as ${twin.name}. Change more of it.`)
    if (apart(BLANK, c.look) + c.layers.length < 4) why.push('It is still the plain person. Change more of it.')
    if (no(...why, ...(why.length ? [] : draws(c)))) continue
    good.push(c); taken.set(c.id, c.name)
  }
  return { good, bad }
}

const esc = (s: string) => s.replace(/[&<>"]/g, x => `&#${x.charCodeAt(0)};`), line = (c: Character) => { const { layers, ...rest } = JSON.parse(characterFile(c)); return JSON.stringify({ id: c.id, ...rest, ...(layers && { layers }) }) }
const TILE: Record<string, string> = { comic: '#ffd12e', manga: '#f4f1e9', anime: '#3d57b0', cartoon: '#5fcdfb' }
/** A picture on a tile, so ink lines stay visible on GitHub's dark page. */
export const tile = (svg: string, type: string): string => svg.replace('</title>', `</title><clipPath id="tile"><rect width="400" height="440" rx="36"/></clipPath><g clip-path="url(#tile)"><rect width="400" height="440" fill="${TILE[type]}"/>`).replace(/<\/svg>\s*$/, '</g></svg>')
/** Always the same world for the same character. */
const worldOf = (c: Character): string => types()[hash(c.id) % types().length].id
const [FROM, TO] = ['<!-- characters:start -->', '<!-- characters:end -->']

function report(folder: string, news: Character[]): void {
  fs.mkdirSync(folder, { recursive: true })
  const cell = (c: Character, type: string, mood: Mood) => { const name = `${c.id}-${type}-${mood}.svg`; fs.writeFileSync(path.join(folder, name), drawHero(setting(c, type), profile, mood)); return `<img src="${name}" alt="${esc(`${c.name}, ${type}, ${mood}`)}">` }
  const rows = news.map(c => `<h1 dir="auto">${esc(c.name)}</h1><p dir="auto">by ${esc(c.by)} · ${esc(c.role)} · “${esc(c.line)}” · ${esc(c.ar)}</p>${types().map(t => `<section class="${t.id}">${MOODS.map(m => cell(c, t.id, m)).join('')}</section>`).join('')}`)
  fs.writeFileSync(path.join(folder, 'index.html'), `<!doctype html><meta charset="utf-8"><title>New characters</title><style>body{margin:24px;font:16px system-ui}section{display:grid;grid-template-columns:repeat(4,1fr)}img{width:100%;display:block}${Object.entries(TILE).map(([k, v]) => `.${k}{background:${v}}`).join('')}</style>${rows.join('')}\n`)
}

function main(args: string[]): void {
  const root = path.resolve(import.meta.dirname, '..'), at = (p: string) => path.join(root, p), names = fs.readdirSync(at('characters')).filter(f => !f.startsWith('.')).sort()
  const { good, bad } = check(names.map(file => ({ file, text: fs.readFileSync(at(`characters/${file}`), 'utf8') }))), old = new Map((JSON.parse(fs.readFileSync(at('src/maker/cast.json'), 'utf8')) as { id: string }[]).map(c => [c.id, JSON.stringify(c)]))
  const news = good.filter(c => old.get(c.id) !== line(c)), summary = [...bad.map(b => `### ${b.file} needs a change\n\n${b.why.map(w => `- ${w}`).join('\n')}`), ...(news.length ? [`### New or changed\n\n| Character | By | What it does | What it says | Drawings |\n|---|---|---|---|---|\n${news.map(c => `| ${[c.name, c.by, c.role, c.line].map(x => esc(x).replaceAll('|', '&#124;')).join(' | ')} | ${c.layers.length} |`).join('\n')}`] : []), `${good.length} characters are fine.`].join('\n\n')
  console.log(summary)
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`)
  const to = args.indexOf('--report')
  if (to >= 0 && news.length) report(path.resolve(args[to + 1] ?? 'pictures'), news)
  if (bad.length) { process.exitCode = 1; return }
  // Everything that comes from the files: the list for the library, the pictures and the README.
  fs.writeFileSync(at('src/maker/cast.json'), `[\n${good.map(line).join(',\n')}\n]\n`)
  fs.mkdirSync(at('docs/characters'), { recursive: true })
  for (const f of fs.readdirSync(at('docs/characters'))) if (f.endsWith('.svg')) fs.unlinkSync(at(`docs/characters/${f}`))
  for (const c of good) fs.writeFileSync(at(`docs/characters/${c.id}.svg`), tile(drawHero(setting(c, worldOf(c)), profile), worldOf(c)))
  const readme = fs.readFileSync(at('README.md'), 'utf8'), [a, b] = [readme.indexOf(FROM), readme.indexOf(TO)]
  if (a < 0 || b < a) throw new Error(`README.md needs the lines ${FROM} and ${TO}.`)
  fs.writeFileSync(at('README.md'), `${readme.slice(0, a + FROM.length)}\n<p>\n${good.map(c => `  <img src="docs/characters/${c.id}.svg" width="15%" alt="${esc(`${c.name} by ${c.by}: ${c.role.charAt(0).toLowerCase()}${c.role.slice(1)}`)}">`).join('\n')}\n</p>\n${readme.slice(b)}`)
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv.slice(2))
