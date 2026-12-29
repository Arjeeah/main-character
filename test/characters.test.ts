/** Characters that people send: the checker, the files that are in, and the way there from the studio. */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { checkSvg, people } from './help.ts'
import { BLANK, cast, characterFile, cleanCharacter, cleanConfig, drawHero, HOME, LAYERS, OWN, SHAPES, slug, surprise, type Character } from '../src/index.ts'
import { Rand } from '../src/core/rand.ts'
import { idea } from '../studio/ideas.ts'
import { placeFor, sendPage } from '../studio/share.ts'
import { check, MOST } from '../tools/characters.ts'

const ROOT = path.resolve(import.meta.dirname, '..'), read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8')
const good = { name: 'Test Pilot', ar: 'طيار الاختبار', role: 'Flies what nobody tested', line: 'It works on my plane.', by: 'octo-dev', look: { who: 'robot', suit: '#e5352b', hat: 'goggles', jaw: 4, behind: 'jet' } }
const say = (more: object, file = 'test-pilot.json'): string => check([{ file, text: JSON.stringify({ ...good, ...more }) }]).bad.flatMap(b => b.why).join(' | ')
const layer = (more: object = {}) => ({ name: 'Star', shapes: [{ d: SHAPES.star.d, color: 'cloth', style: 'shaded', line: 1 }], on: 'head', both: false, move: 'still', x: 0, y: 0, size: 60, turn: 0, grow: false, ...more })

describe('the characters that are in', () => {
  const files = fs.readdirSync(path.join(ROOT, 'characters')).filter(f => !f.startsWith('.')).sort(), { good: fine, bad } = check(files.map(file => ({ file, text: read(`characters/${file}`) })))
  it('all pass the check', () => { expect(bad).toEqual([]); expect(fine.length).toBeGreaterThan(0) })
  it('are in the library, in the pictures and in the README (if not: npm run characters)', () => {
    expect(cast()).toEqual(fine)
    for (const c of fine) { expect(read('README.md'), c.id).toContain(`docs/characters/${c.id}.svg`); checkSvg(read(`docs/characters/${c.id}.svg`)) }
    expect(fs.readdirSync(path.join(ROOT, 'docs/characters')).sort()).toEqual(fine.map(c => `${c.id}.svg`))
  })
})

describe('the check', () => {
  it('lets a good file in, also when an editor changed the spaces', () => {
    expect(say({})).toBe(''); const text = characterFile(cleanCharacter(good))
    for (const x of [text, text.trim(), text.replaceAll('\n', '\r\n'), `\ufeff${text}`]) expect(check([{ file: 'test-pilot.json', text: x }]).good.map(c => c.id)).toEqual(['test-pilot'])
  })
  it('says in plain words what to change', () => {
    for (const [more, words] of [
      [{ name: '' }, 'Write its name'], [{ name: 'My character' }, 'Write its name'], [{ role: ' ' }, 'Write what it does'], [{ line: 5 }, 'Write what it says'], [{ line: 'x'.repeat(200) }, 'has 200 letters'], [{ line: 'See https://x.y' }, 'No links'], [{ role: 'Ask @octocat' }, 'no @names'],
      [{ by: '' }, 'GitHub name'], [{ by: '@octo-dev' }, 'GitHub name'], [{ by: undefined }, 'GitHub name'], [{ script: 1 }, 'I do not know script'], [{ look: undefined }, 'parts are missing'], [{ look: [] }, 'parts are missing'],
      [{ look: { ...good.look, wings: 'big' } }, 'no part called "wings"'], [{ look: { ...good.look, hat: 'sombrero' } }, 'there is no "sombrero"'], [{ look: { ...good.look, suit: 'red' } }, 'a color looks like'], [{ look: { ...good.look, jaw: 99 } }, 'a number from -12 to 14'], [{ look: { ...good.look, jaw: '4' } }, 'a number from'],
      [{ look: {} }, 'still the plain person'], [{ name: 'The Tireless', by: 'octo-dev' }, 'Call the file the-tireless.json'], [{ layers: {} }, 'is a list'], [{ layers: [{}] }, 'Drawing 1: it needs'], [{ layers: [layer({ on: 'moon' })] }, '"on" is one of'], [{ layers: [layer({ move: 'jumps' })] }, '"move" is one of'], [{ layers: [layer({ href: 'x' })] }, 'I do not know href'],
      [{ layers: [layer({ shapes: [{ d: 'M0 0L9 9', color: 'url(#x)' }] })] }, 'a color is like'], [{ layers: [layer({ shapes: [{ d: 'M0 0L9 9', style: 'big' }] })] }, '"style" is one of'], [{ layers: [layer({ shapes: [{ d: 'M0 0L9 9', onclick: 'x' }] })] }, 'a shape has only'], [{ layers: [layer({ shapes: [{ d: 'hello' }] })] }, 'I cannot read'], [{ layers: Array.from({ length: LAYERS.most + 1 }, () => layer()) }, `at most ${LAYERS.most}`],
    ] as [object, string][]) expect(say(more), JSON.stringify(more).slice(0, 80)).toContain(words)
    for (const [text, words] of [['', 'not JSON'], ['{', 'not JSON'], ['[]', 'not a character'], ['null', 'not a character'], [`{"name":"${'x'.repeat(MOST.file)}"}`, 'The most is']]) expect(check([{ file: 'a.json', text }]).bad[0].why.join()).toContain(words)
  })
  it('wants one name and one look for each', () => {
    const two = (a: object, b: object, names: string[]) => check([a, b].map((x, i) => ({ file: names[i], text: JSON.stringify({ ...good, ...x }) }))).bad
    expect(two({}, { name: 'TEST  pilot!' }, ['test-pilot.json', 'test-pilot.json'])[0].why.join()).toContain('already a character called Test Pilot')
    expect(two({}, { name: 'Other' }, ['test-pilot.json', 'other.json'])[0].why.join()).toContain('almost the same as Test Pilot')
    expect(two({}, { name: 'Other', look: { ...good.look, who: 'cat', hat: 'crown', suit: '#17181e', arms: 'hips' } }, ['test-pilot.json', 'other.json'])).toEqual([])
    expect(say({ name: 'The Code Mage' }, 'the-code-mage.json')).toContain('already a character called The Code Mage'); expect(say({ name: 'Mage' }, 'mage.json')).toContain('already a character called')
  })
  it('stops a picture that is too heavy', () => {
    const zig = (n: number) => `M0 0${Array.from({ length: n }, (_, i) => `L${(i * 37) % 200} ${(i * 53) % 200}`).join('')}`
    expect(say({ layers: Array.from({ length: 6 }, () => layer({ both: true, shapes: Array.from({ length: 8 }, () => ({ d: zig(80), color: 'cloth', style: 'light', line: 1 })) })) })).toMatch(/^$|weighs/)
    expect(say({ layers: Array.from({ length: 20 }, () => layer({ shapes: [{ d: zig(560), color: 'cloth', style: 'flat', line: 1 }] })) })).toMatch(/weighs|points|The most is/)
  })
  it('lets in whatever people can make in the studio', () => {
    const files = Array.from({ length: 24 }, (_, i) => { const r = new Rand(9000 + i), c = { ...idea(r), by: 'octo-dev', name: `Seed ${i}`, look: surprise(r), layers: [layer({ on: r.pick(['back', 'nape', 'body', 'skin', 'head', 'front']), turn: i * 7 })] }; return { file: `seed-${i}.json`, text: characterFile(cleanCharacter(c)) } })
    expect(check(files).bad).toEqual([])
  })
})

describe('sending', () => {
  const c = (more: object = {}): Character => cleanCharacter({ ...good, ...more })
  it('the page on GitHub gets the file, and it passes the check', () => {
    const { url, filled } = sendPage(c()), at = new URL(url); expect(filled).toBe(true); expect(at.origin + at.pathname).toBe(`${HOME}/new/main`)
    expect(at.searchParams.get('filename')).toBe('characters/test-pilot.json'); expect(check([{ file: 'test-pilot.json', text: at.searchParams.get('value')! }]).good).toEqual([c()])
  })
  it('a big one goes through the clipboard instead', () => { const big = sendPage(c({ layers: [layer({ shapes: [{ d: `M0 0${'L12.5 13.5L1 2'.repeat(400)}`, color: 'cloth', style: 'flat', line: 1 }] })] })); expect(big.filled).toBe(false); expect(big.url).toBe(`${HOME}/new/main?filename=characters%2Ftest-pilot.json`) })
  it('every name becomes a safe file name', () => {
    for (const name of ['../../etc/passwd', 'ÀÉÎ Õü', 'مبرمج الليل', '漢字', '😀', 'a'.repeat(28), '--', 'CON', 'x.y/z']) { const id = slug(name); expect(id, name).toMatch(/^[a-z\d]+(-[a-z\d]+)*$/); expect(placeFor(id)).toMatch(/^characters\/[a-z\d-]+\.json$/) }
    expect(slug('مبرمج الليل')).not.toBe(slug('مبرمج النهار')); expect(say({ name: 'مبرمج الليل', ar: '' }, `${slug('مبرمج الليل')}.json`)).toBe('')
  })
  it('the file has only what is different, and brings everything back', () => { const file = characterFile(c()); expect(Object.keys(JSON.parse(file).look).sort()).toEqual(['behind', 'hat', 'jaw', 'suit', 'who']); expect(cleanCharacter(JSON.parse(file))).toEqual(c()); expect(cleanCharacter({ look: {} }).look).toEqual(BLANK) })
})

describe('the command', () => {
  const run = (...args: string[]) => execFileSync(process.execPath, ['--disable-warning=ExperimentalWarning', path.join(ROOT, 'cli/main.ts'), ...args], { encoding: 'utf8', stdio: 'pipe' })
  it('shows the characters of other people too', () => { const said = run('heroes'); for (const c of cast()) { expect(said).toContain(c.id); expect(said).toContain(`(by ${c.by})`) } })
  it('tells you when a file is not a character', () => { for (const [file, words] of [['nope.json', 'There is no file'], ['package.json', 'is not a character'], ['README.md', 'I cannot read']]) expect(() => run('new', 'octocat', '--character', path.join(ROOT, file))).toThrow(words) })
  it('makes a README with one of them', () => { for (const c of cast()) checkSvg(drawHero(cleanConfig({ type: 'comic', hero: OWN, own: c, look: c.look }, people.normal), people.normal)) })
})
