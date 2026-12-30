/** Characters people make themselves: every part, in every world, with anything that can come in. */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { checkSvg, config, people } from './help.ts'
import { cleanConfig } from '../src/core/config.ts'
import { drawHero, drawPanel, heroName } from '../src/core/draw.ts'
import { configText, drawAll } from '../src/core/files.ts'
import { getType, heroOf, OWN, types, type Config, type TypeId } from '../src/core/model.ts'
import { Rand } from '../src/core/rand.ts'
import { Sheet } from '../src/core/svg.ts'
import { characterFile, cleanCharacter, cleanLook, cleanOwn, NEW_NAME, OWN_MAX, slug, surprise, surpriseGroup } from '../src/maker/character.ts'
import { centered, cleanLayers, LAYERS, MOVES, PLACES, ROLES, SHAPES, STYLES } from '../src/maker/layers.ts'
import { BLANK, DARK_MODE, GROUPS, OWN_OPTIONS } from '../src/maker/look.ts'
import { placeOf, rise, sink } from '../src/maker/rig.ts'
import { apply, boxOf, inverse, readPath, thin, times, writePath } from '../src/maker/shape.ts'

const WORLDS = types().map(t => t.id), MOODS = ['cool', 'happy', 'fired', 'shock'] as const
const mine = (type: TypeId, look: Record<string, string>, more: object = {}): Config => config(type, 'normal', { hero: OWN, look, own: { name: 'Test' }, ...more })
const star = ({ d, color, style, line, ...more }: Record<string, unknown> = {}) => ({ name: 'Star', shapes: [{ d: d ?? SHAPES.star.d, color: color ?? 'cloth', style: style ?? 'shaded', line: line ?? 1 }], on: 'head', both: false, move: 'still', x: 0, y: -120, size: 60, turn: 0, ...more })
afterEach(() => { vi.restoreAllMocks() })

describe('parts', () => {
  it('every option has a name, and the plain person uses only things that exist', () => {
    expect(new Set(OWN_OPTIONS.map(o => o.id)).size).toBe(OWN_OPTIONS.length)
    expect(Object.keys(BLANK).sort()).toEqual(OWN_OPTIONS.map(o => o.id).sort())
    for (const look of [BLANK, DARK_MODE]) expect(cleanLook(look)).toEqual(look)
    for (const o of OWN_OPTIONS) { expect(o.name).not.toBe(''); if (o.kind === 'choice') { expect(o.choices!.length).toBeGreaterThan(1); expect(new Set(o.choices!.map(c => c.name)).size).toBe(o.choices!.length) } if (o.kind === 'range') expect(o.max!).toBeGreaterThan(o.min!) }
  })
  it.each(WORLDS)('draws every choice, color and slider in the %s world', type => {
    for (const look of [BLANK, DARK_MODE]) for (const o of OWN_OPTIONS) for (const v of o.kind === 'color' ? ['#000000', '#ffffff'] : o.kind === 'range' ? [String(o.min), String(o.max)] : o.choices!.map(c => c.id)) checkSvg(drawHero(mine(type, { ...look, [o.id]: v }), people.normal, 'happy'))
  }, 60_000)
  it.each(WORLDS)('draws every kind of head with every mood and every hat in the %s world', type => {
    const ids = (id: string) => OWN_OPTIONS.find(o => o.id === id)!.choices!.map(c => c.id)
    for (const who of ids('who')) { for (const mood of MOODS) checkSvg(drawHero(mine(type, { ...BLANK, who }), people.normal, mood)); for (const hat of ids('hat')) checkSvg(drawHero(mine(type, { ...BLANK, who, hat, hair: 'long' }), people.normal)) }
    for (const eyes of ids('eyes')) for (const mood of MOODS) checkSvg(drawHero(mine(type, { ...BLANK, eyes }), people.normal, mood))
  }, 60_000)
  it.each(WORLDS)('a surprise is always a complete character, and fits every panel of the %s world', type => {
    for (let seed = 0; seed < 14; seed++) {
      const look = surprise(new Rand(seed))
      expect(cleanLook(look)).toEqual(look)
      for (const p of drawAll(mine(type, look, { motion: seed % 3 ? 'full' : 'off' }), people[Object.keys(people)[seed % 7]])) for (const file of [p.wide, p.phone]) if (file) { checkSvg(file.svg); expect(file.svg.length, `${seed} ${p.name}`).toBeLessThan(190_000) }
    }
  }, 60_000)
  it('the same seed makes the same character, another one makes another', () => {
    expect(surprise(new Rand(7))).toEqual(surprise(new Rand(7)))
    expect(new Set(Array.from({ length: 60 }, (_, i) => JSON.stringify(surprise(new Rand(i))))).size).toBe(60)
  })
  it('a surprise in one group leaves the others alone', () => {
    for (const x of GROUPS) { const look = surpriseGroup(DARK_MODE, x.id, new Rand(3)), inside = new Set(x.options.map(o => o.id)); for (const o of OWN_OPTIONS) if (!inside.has(o.id)) expect(look[o.id]).toBe(DARK_MODE[o.id]) }
  })
  it('two parts of a picture never use one name for different movements', () => {
    const seen = new WeakMap<Sheet, Map<string, string>>(), real = Sheet.prototype.anim, wrong = new Set<string>()
    vi.spyOn(Sheet.prototype, 'anim').mockImplementation(function (this: Sheet, name, frames, how, gentle, extra) {
      const all = seen.get(this) ?? new Map<string, string>(), css = `${frames}|${how}|${extra ?? ''}`
      seen.set(this, all)
      if ((all.get(name) ?? css) !== css) wrong.add(name)
      all.set(name, css)
      return real.call(this, name, frames, how, gentle, extra)
    })
    const own = { name: 'T', layers: Object.keys(MOVES).map(move => star({ move })) }
    for (const type of WORLDS) for (const o of ['effect', 'friend', 'behind', 'hat', 'hold', 'neck', 'eyes', 'arms', 'hair', 'glasses', 'who']) for (const c of OWN_OPTIONS.find(x => x.id === o)!.choices!) for (const kind of ['cover', 'outro', 'score'] as const) { const cfg = mine(type, { ...DARK_MODE, hat: 'none', mask: 'none', [o]: c.id }, { own }); drawPanel(cfg, { id: kind, kind }, people.normal) }
    expect([...wrong]).toEqual([])
  }, 60_000)
})

describe('where a character stands', () => {
  it('its eyes are where every panel expects them', () => {
    for (const type of WORLDS) expect(apply(placeOf({ type, look: BLANK }, 'skin'), 0, 0)[1]).toBeCloseTo({ comic: 148, manga: 202, anime: 202, cartoon: 155, sketch: 202 }[type], 0)
  })
  it('nothing on the head is cut', () => {
    const top = (cfg: Config, high: number) => apply(placeOf(cfg, 'head'), 0, -high)[1] + sink(cfg)
    for (const type of WORLDS) for (const [part, high] of [['bunny', 264], ['fox', 230]] as const) expect(top(mine(type, { ...BLANK, who: part, headsize: '130' }), high)).toBeGreaterThanOrEqual(7)
    for (const type of WORLDS) expect(top(mine(type, BLANK, { own: { name: 'T', layers: [star({ y: -250, size: 100 })] } }), 300)).toBeGreaterThanOrEqual(7)
  })
  it('the ready characters are never moved', () => { for (const t of types()) for (const h of t.heroes) { const cfg = cleanConfig({ type: t.id, hero: h.id }); expect(sink(cfg)).toBe(0); expect(rise(cfg, 200, 1)).toBe(0) } })
  it('finds the way back from the picture to a drawing', () => {
    for (const type of WORLDS) for (const on of Object.keys(PLACES) as (keyof typeof PLACES)[]) { const m = placeOf({ type, look: { ...BLANK, tilt: '9', shoulders: '110', headwide: '92' } }, on), [x, y] = apply(times(inverse(m), m), 31, -47); expect(x).toBeCloseTo(31, 6); expect(y).toBeCloseTo(-47, 6) }
  })
})

describe('path data', () => {
  const same = (d: string) => writePath(readPath(d))
  it('reads every command, relative ones too', () => {
    expect(same('M10 20 30 40h5v-5H0V0z')).toBe('M10 20L30 40 35 40 35 35 0 35 0 0z')
    expect(same('m10,20 5 5l1-1z m1 1 2 2')).toBe('M10 20L15 25 16 24zM11 21L13 23')
    expect(same('M0 0c1 2 3 4 5 6s7 8 9 10')).toBe('M0 0C1 2 3 4 5 6C7 8 12 14 14 16')
    expect(same('M0 0Q3 3 6 0T12 0')).toBe('M0 0C2 2 4 2 6 0C8 -2 10 -2 12 0')
    expect(same('M1.5.5-1e1 2')).toBe('M1.5 0.5L-10 2')
  })
  it('turns arcs into curves that end where the arc ends', () => {
    const segs = readPath('M-50 0a50 50 0 1 0 100 0 50 50 0 1 0-100 0z'), b = boxOf(segs)
    expect(segs.filter(s => s[0] === 'C').length).toBe(4)
    expect(b.x).toBeCloseTo(-50, 1); expect(b.w).toBeCloseTo(100, 1); expect(b.y).toBeCloseTo(-50, 0); expect(b.h).toBeCloseTo(100, 0)
    expect(same('M0 0a5 5 0 01 10 0')).toBe(same('M0 0A5 5 0 0 1 10 0'))
    expect(same('M0 0A0 5 0 0 1 10 0')).toBe('M0 0L10 0')
  })
  it('stops at the first mistake and keeps what came before', () => {
    expect(same('M0 0L10 10L5')).toBe('M0 0L10 10'); expect(same('L5 5')).toBe(''); expect(same('')).toBe(''); expect(same('M0 0 5 5 x"><script>')).toBe('M0 0L5 5'); expect(same('M0 0L1e999 0')).toBe('')
  })
  it('a move that draws nothing goes away, and its closing too', () => { expect(same('M0 0z')).toBe(''); expect(same('M0 0M5 5L6 6z')).toBe('M5 5L6 6z'); expect(same('M1 1L2 2zM3 3z')).toBe('M1 1L2 2z') })
  it('puts a drawing around its own middle', () => { const c = centered('M10 10H30V50H10z'); expect(c).toEqual({ d: 'M-10 -20L10 -20 10 20 -10 20z', x: 20, y: 30 }) })
  it('makes a hand-drawn line light without changing its form', () => {
    const pts = Array.from({ length: 200 }, (_, i): [number, number] => [i, Math.sin(i / 20) * 40]), few = thin(pts)
    expect(few.length).toBeLessThan(60); expect(few[0]).toEqual(pts[0]); expect(few.at(-1)).toEqual(pts.at(-1))
  })
})

describe('your own drawings', () => {
  it.each(WORLDS)('draws every place, style, movement and color in the %s world', type => {
    const all = [...Object.keys(PLACES).map(on => star({ on })), ...Object.keys(STYLES).flatMap(style => [star({ style }), star({ style, both: true, line: 0, turn: 30 })]), ...Object.keys(MOVES).map(move => star({ move })), ...Object.keys(ROLES).map(color => star({ color })), ...Object.values(SHAPES).map(x => star({ d: x.d }))]
    for (const x of all) checkSvg(drawHero(mine(type, BLANK, { own: { name: 'T', layers: [x] } }), people.normal))
    expect(drawHero(mine(type, BLANK, { own: { name: 'T', layers: [star()] } }), people.normal)).not.toBe(drawHero(mine(type, BLANK), people.normal))
  })
  it('lets nothing in that is not a drawing', () => {
    expect(cleanLayers('x')).toEqual([]); expect(cleanLayers([null, 5, {}, { shapes: 5 }, { shapes: [null, 5, {}, { d: 5 }, { d: '' }, { d: '<script>' }, { d: 'M0 0' }] }])).toEqual([])
    const [bad] = cleanLayers([{ ...star({ d: 'M0 0L10 10"/><script>alert(1)</script>', color: 'url(#x)', style: '__proto__', line: 99 }), name: `<b>${'x'.repeat(99)}`, on: 'constructor', move: 'toString', x: 'NaN', y: 1e9, size: -5, turn: 9999, both: 'yes', extra: 1 }])
    expect(bad).toEqual({ name: `<b>${'x'.repeat(21)}`, shapes: [{ d: 'M0 0L10 10', color: 'cloth', style: 'shaded', line: LAYERS.line }], on: 'head', both: false, move: 'still', x: 0, y: LAYERS.far, size: 5, turn: 180, grow: false })
    checkSvg(drawHero(mine('comic', BLANK, { own: { name: '"><script>', layers: [bad] } }), people.normal))
  })
  it('has an end, so a picture never gets too heavy', () => {
    const long = `M0 0${Array.from({ length: 900 }, (_, i) => `L${(i * 7) % 97} ${(i * 13) % 89}`).join('')}`
    expect(cleanLayers(Array.from({ length: 60 }, () => star())).length).toBe(LAYERS.most)
    expect(cleanLayers([star({ d: `${long}${long}` })])).toEqual([])
    expect(cleanLayers([{ ...star(), shapes: Array.from({ length: 60 }, () => star().shapes[0]) }])[0].shapes.length).toBe(LAYERS.shapes)
    const many = cleanLayers(Array.from({ length: 24 }, (_, i) => star({ d: long.replace('M0 0', `M${i} 0`), style: 'light' })))
    expect(many.reduce((n, x) => n + x.shapes[0].d.length, 0)).toBeLessThanOrEqual(LAYERS.all)
    for (const p of drawAll(mine('manga', BLANK, { own: { name: 'T', layers: many } }), people.normal)) expect(p.wide.svg.length, p.name).toBeLessThan(260_000)
  })
})

describe('the settings with a character of your own', () => {
  it('keeps it in every world, and through the file', () => {
    for (const type of WORLDS) {
      const cfg = mine(type, DARK_MODE, { own: { name: 'Dark Mode', ar: 'الوضع الليلي', role: 'Hunts bugs', line: 'Light attracts bugs.', by: 'arjeeah', layers: [star()] } }), back = cleanConfig(JSON.parse(configText(cfg)))
      expect(back).toEqual(cfg); expect(heroOf(back).role).toBe('Hunts bugs'); expect(heroName(back)).toBe('Dark Mode'); expect(heroName({ ...back, lang: 'ar' })).toBe('الوضع الليلي')
      expect(drawAll(back, people.normal).map(p => p.wide.svg)).toEqual(drawAll(cfg, people.normal).map(p => p.wide.svg))
    }
  })
  it('without an Arabic name the other one is used', () => { expect(heroName(cleanConfig({ hero: OWN, own: { name: 'Zed' }, lang: 'ar' }))).toBe('Zed') })
  it('is complete, whatever comes in', () => {
    for (const raw of [{}, { own: null }, { own: 5, look: 7 }, { own: { name: 5, layers: {} }, look: { who: 'x', skin: 'red', tilt: 'a', headsize: 9e9 } }]) { const cfg = cleanConfig({ hero: OWN, ...raw }); expect(cfg.hero).toBe(OWN); expect(cfg.own!.name).toBe(NEW_NAME); expect(Object.keys(cfg.look).sort()).toEqual(Object.keys(BLANK).sort()); for (const p of drawAll(cfg, people.empty)) checkSvg(p.wide.svg) }
    expect(cleanLook({ headsize: 9e9, tilt: '-99', jaw: '', chin: null, nosey: '3.6' })).toMatchObject({ headsize: '130', tilt: '-14', jaw: '0', chin: '0', nosey: '4' })
  })
  it('a ready character has no own story', () => { expect(cleanConfig({ type: 'comic', own: { name: 'X' } }).own).toBeUndefined() })
  it('the type only draws its own characters, or yours', () => { for (const t of types()) expect(heroOf({ type: t.id, hero: 'nobody', look: {} })).toBe(getType(t.id).heroes[0]) })
})

describe('the file of a character', () => {
  it('has only what is different, and comes back the same', () => {
    const c = cleanCharacter({ name: 'Dark Mode', role: 'Hunts bugs at night', line: 'Light attracts bugs.', by: 'Arjeeah', look: DARK_MODE, layers: [star()] }, 'dark-mode'), text = characterFile(c), raw = JSON.parse(text)
    expect(raw.look.nose).toBeUndefined(); expect(raw.look.hat).toBe('hood'); expect(raw.id).toBeUndefined()
    expect(cleanCharacter(raw, 'dark-mode')).toEqual(c); expect(characterFile(cleanCharacter(raw))).toBe(text)
  })
  it('numbers are written as numbers', () => { expect(JSON.parse(characterFile(cleanCharacter({ name: 'X', look: { tilt: 5 } }))).look).toEqual({ tilt: 5 }) })
  it('makes a good file name', () => { expect(slug('Dark Mode')).toBe('dark-mode'); expect(slug('  Ünï—Çødé!! ')).toBe('uni-c-de'); expect(slug('../../etc/passwd')).toBe('etc-passwd'); expect(slug('الوضع الليلي')).toMatch(/^character-[a-z\d]+$/); expect(slug('الوضع')).not.toBe(slug('الليلي')); expect(slug('x'.repeat(90)).length).toBe(40) })
  it('texts have an end', () => { const own = cleanOwn({ name: 'x'.repeat(99), role: 'y'.repeat(99), line: 'z'.repeat(999), by: 'not a name!' }); expect([own.name.length, own.role.length, own.line.length, own.by]).toEqual([OWN_MAX.name, OWN_MAX.role, OWN_MAX.line, '']) })
})
