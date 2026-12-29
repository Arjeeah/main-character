import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { checkSvg, people } from './help.ts'
import { cleanConfig, drawAll, drawHero, types } from '../src/index.ts'
import { Home, settings } from '../studio/Home.tsx'
import { resized } from '../studio/save.ts'
import { askMe, dropMine, first, forget, loadProfile, reduce, reshape, restore, save, shelve, theirs, toDraft, toHero, toOwn, toWorld, type Answer, type Body, type Draft, type State } from '../studio/state.ts'
import { fits, fromLine, join, rebase } from '../studio/Draw.tsx'
import { cast, cleanLook, cleanOwn, OWN, SHAPES, surprise, type Layer, type Place } from '../src/index.ts'
import { Rand } from '../src/core/rand.ts'
import { matrixOf } from '../src/maker/layers.ts'
import { placeOf } from '../src/maker/rig.ts'
import { apply, readPath, times } from '../src/maker/shape.ts'

const type = (s: State, name: string, at: number): State => reduce(s, { do: 'edit', change: d => ({ ...d, name }), tag: 'name', at })
afterEach(() => vi.unstubAllGlobals())

describe('the way back', () => {
  it('typing one word is one step, a pause makes a new one', () => {
    let s = first()
    for (const [name, at] of [['A', 1000], ['Al', 1200], ['Ali', 1500], ['Ali B', 9000]] as const) s = type(s, name, at)
    expect(s.past).toHaveLength(2)
    s = reduce(s, { do: 'undo' }); expect(s.draft.name).toBe('Ali'); s = reduce(s, { do: 'undo' }); expect(s.draft.name).toBe(''); expect(reduce(s, { do: 'undo' })).toBe(s)
  })
  it('does not grow without an end', () => { let s = first(); for (let i = 0; i < 200; i++) s = type(s, `n${i}`, i * 5000); expect(s.past.length).toBeLessThanOrEqual(61) })
  it('nothing changed means no step', () => { const s = first(); expect(reduce(s, { do: 'edit', change: d => d, at: 1 })).toBe(s) })
})

describe('worlds', () => {
  it('your words and panels stay, and each world remembers its character', () => {
    let d: Draft = { ...toDraft({ type: 'comic', name: 'Noor' }, people.normal), hero: 'debugger', colors: { bg: '#0b7a5a' } }
    const panels = d.panels
    d = toWorld(d, 'anime'); expect(d).toMatchObject({ type: 'anime', name: 'Noor', colors: {} }); expect(d.panels).toBe(panels)
    d = { ...d, palette: 'neon' }; d = toWorld(d, 'comic'); expect(d).toMatchObject({ hero: 'debugger', colors: { bg: '#0b7a5a' } }); expect(toWorld(d, 'anime').palette).toBe('neon')
  })
  it('every world the draft goes through gives clean settings', () => { let d = toDraft({}, people.normal); for (const t of ['manga', 'anime', 'cartoon', 'comic'] as const) { d = toWorld(d, t); const c = cleanConfig(d, people.normal); expect(c.type).toBe(t); expect(c.hero).toBe(d.hero); expect(c.panels).toHaveLength(d.panels.length) } })
})

describe('characters you made', () => {
  const body = (name: string, look: object = {}): Body => ({ own: cleanOwn({ name }, true), look: cleanLook(look) }), names = (d: Draft) => shelve(d).mine.map(m => m.own.name)
  it('none is lost when you become somebody else', () => {
    let d = toOwn(toDraft({}, people.normal), body('One')); const one = d.chosen
    d = toOwn(d, body('Two')); d = toHero(d, 'debugger'); expect(d).toMatchObject({ hero: 'debugger', chosen: '' }); expect(d.own).toBeUndefined(); expect(names(d)).toEqual(['One', 'Two'])
    d = toOwn(d, d.mine[0], one); d = reshape(d, now => ({ own: { ...now.own, name: 'One and a half' } })); expect(d.chosen).toBe(one); expect(names(d)).toEqual(['One and a half', 'Two']); expect(names(toOwn(d, d.mine[1], d.mine[1].key))).toEqual(['One and a half', 'Two'])
  })
  it('a character of somebody else becomes your copy when you change it', () => {
    const [c] = cast(), d = toOwn(toDraft({}, people.normal), { own: c, look: c.look }, theirs(c.id)); expect(names(d)).toEqual([]); expect(reshape(d, now => now)).toBe(d)
    const mine = reshape(d, now => ({ look: { ...now.look, suit: '#123456' } })); expect(mine.chosen).not.toBe(d.chosen); expect(mine.own!.by).toBe(''); expect(reshape(d, now => ({ own: { ...now.own, by: 'octo' } })).own!.by).toBe('octo'); expect(names(mine)).toEqual([c.name]); expect(cast()[0]).toBe(c); expect(c.look.suit).not.toBe('#123456')
  })
  it('delete takes one away, and undo brings it back', () => {
    let s = first(); const edit = (change: (d: Draft) => Draft, at: number) => { s = reduce(s, { do: 'edit', change, at }) }
    edit(d => toOwn(d, body('One')), 1); edit(d => toOwn(d, body('Two')), 5000); const two = s.draft.chosen; edit(d => dropMine(d, two), 9000)
    expect(s.draft.hero).not.toBe(OWN); expect(names(s.draft)).toEqual(['One']); s = reduce(s, { do: 'undo' }); expect(s.draft.own!.name).toBe('Two'); expect(names(s.draft)).toEqual(['One', 'Two'])
    const { key } = shelve(s.draft).mine[0]; edit(d => dropMine(d, key), 20000); expect(s.draft.own!.name).toBe('Two'); expect(names(s.draft)).toEqual(['Two'])
  })
  it('goes with you into every world, and is drawn there', () => {
    let d = toOwn(toDraft({ type: 'comic', palette: 'midnight' }, people.normal), body('One', surprise(new Rand(5))))
    for (const t of ['manga', 'anime', 'cartoon', 'comic'] as const) { d = toWorld(d, t); const c = cleanConfig(d, people.normal); expect(c).toMatchObject({ type: t, hero: OWN }); expect(c.own!.name).toBe('One'); expect(c.look).toEqual(d.look); checkSvg(drawHero(c, people.normal)) }
    expect(d.palette).toBe('midnight'); d = toHero(d, 'cache'); d = toWorld(d, 'anime'); expect(d.hero).toBe(OWN); expect(d.own!.name).toBe('One'); expect(toWorld(d, 'comic')).toMatchObject({ hero: OWN })
  })
  it('stays when you open other settings, and comes in only once', () => {
    let s = first(); s = reduce(s, { do: 'edit', change: d => toOwn(d, body('One')), at: 1 })
    const other = reduce(s, { do: 'open', draft: toDraft({ type: 'manga', hero: 'rival' }, s.profile) }); expect(other.draft.hero).toBe('rival'); expect(names(other.draft)).toEqual(['One'])
    const same = reduce(s, { do: 'open', draft: toDraft(cleanConfig(s.draft, s.profile), s.profile) }); expect(same.draft.own!.name).toBe('One'); expect(names(same.draft)).toEqual(['One'])
  })
  it('is there again tomorrow, and strange things in the memory do no harm', () => {
    const kept = new Map<string, string>(); vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) })
    let s = first(); s = reduce(s, { do: 'edit', change: d => toOwn(toOwn(d, body('One')), body('Two')), at: 1 }); save(s); const back = restore().draft; expect(back.chosen).toBe(s.draft.chosen); expect(names(back)).toEqual(['One', 'Two'])
    kept.set('main-character', JSON.stringify({ draft: { hero: 'own', own: 5, look: 'x', chosen: 7, mine: [null, 1, { key: 'a' }, { key: 'a' }, { key: 'b', own: { name: '<b>' }, look: { hat: 'nope' } }], kept: 4 } })); const odd = restore().draft; expect(odd.mine.map(m => m.key)).toEqual(['a', 'b']); expect(odd.mine[1].look.hat).toBe('none'); expect(cleanConfig(odd, people.normal).hero).toBe(OWN)
  })
})

describe('drawings', () => {
  const at = (cfg: ReturnType<typeof cleanConfig>, x: Layer) => { const m = times(placeOf(cfg, x.on), matrixOf(x)); return x.shapes.flatMap(s => readPath(s.d).flatMap(([, ...v]) => Array.from({ length: v.length / 2 }, (_, i) => apply(m, Number(v[2 * i]), Number(v[2 * i + 1]))))) }
  const star = (more: Partial<Layer> = {}): Layer => ({ name: '', shapes: [{ d: SHAPES.star.d, color: 'cloth', style: 'shaded', line: 1 }], on: 'body', both: false, move: 'still', x: 20, y: 90, size: 80, turn: 25, grow: false, ...more })
  const near = (a: number[][], b: number[][], most: number) => { expect(b).toHaveLength(a.length); a.forEach((p, i) => { expect(Math.hypot(p[0] - b[i][0], p[1] - b[i][1])).toBeLessThan(most) }) }
  it('do not jump when they go to another place, or become one', () => {
    for (const t of types()) { const cfg = cleanConfig({ type: t.id, hero: OWN, own: { name: 'A' }, look: { headsize: 112, tilt: 8 } }, people.normal)
      for (const on of ['back', 'nape', 'skin', 'head', 'front', 'body'] as Place[]) near(at(cfg, star()), at(cfg, rebase(cfg, star(), on)), 1.4)
      const above = star({ on: 'head', x: -30, y: -60, size: 140, turn: -40 }), one = join(cfg, star(), above); near([...at(cfg, star()), ...at(cfg, above)], at(cfg, one), 0.4); expect(one.shapes).toHaveLength(2)
    }
  })
  it('keep the width of their lines when they become one', () => { const cfg = cleanConfig({ hero: OWN, own: { name: 'A' } }, people.normal), line = (a: Partial<Layer>, b: Partial<Layer>) => join(cfg, star(a), star(b)).shapes[1].line; expect(line({}, {})).toBe(1); expect(line({}, { grow: true, size: 200 })).toBe(2); expect(line({ grow: true, size: 200 }, {})).toBe(0.5); expect(line({ grow: true, size: 50 }, { grow: true, size: 100 })).toBe(2) })
  it('a line from the paper is a drawing, and too many do not fit', () => { const one = fromLine({ d: 'M0 0L20 20', x: 1.234, y: 2, on: 'head', closed: false }, 3); expect(one).toMatchObject({ name: 'Drawing 3', x: 1.2, on: 'head' }); expect(one.shapes[0].style).toBe('line'); expect(fits([one])).toBe(true); expect(fits(Array.from({ length: 25 }, () => one))).toBe(false) })
})

describe('your profile', () => {
  const mine = { ...people.normal, login: 'octo-dev', name: 'Octo' }, link = (s: State) => s.draft.panels.find(p => p.kind === 'links')!.links!.map(l => l.url)
  it('puts your name where the example had its own', () => {
    const start = first(); expect(start.draft.login).toBe(''); expect(link(start)).toEqual(['https://github.com/your-name'])
    const s = reduce(start, { do: 'profile', profile: mine }); expect(s.draft.login).toBe('octo-dev'); expect(link(s)).toEqual(['https://github.com/octo-dev']); expect(JSON.stringify(cleanConfig(s.draft, s.profile))).not.toContain('your-name')
    expect(link(reduce(s, { do: 'profile', profile: { ...mine, login: 'other' } }))).toEqual(['https://github.com/other'])
  })
  it('does not touch the links of a settings file', () => {
    const draft = toDraft({ type: 'manga', login: 'octo-dev', panels: [{ kind: 'links', links: [{ icon: 'github', label: 'A friend', url: 'https://github.com/your-name' }, { icon: 'github', label: 'Me', url: 'https://github.com/octo-dev' }] }] }, people.normal)
    expect(link(reduce(reduce(first(), { do: 'open', draft }), { do: 'profile', profile: mine }))).toEqual(['https://github.com/your-name', 'https://github.com/octo-dev'])
  })
  it('a settings file with another name never shows your numbers, and undo brings all of it back', () => {
    const you = type(reduce(first(), { do: 'profile', profile: people.normal }), 'Me', 1), draft = toDraft({ type: 'manga', login: 'octo-dev', name: 'Octo' }, you.profile)
    const open = reduce(you, { do: 'open', draft }); expect(open.profile.sample).toBe(true); expect(open.loaded).toBe(false)
    const read = reduce(open, { do: 'profile', profile: mine }); expect(read.profile).toBe(mine); expect(read.draft.name).toBe('Octo')
    for (const s of [open, read]) { const back = reduce(s, { do: 'undo' }); expect(back.draft).toBe(you.draft); expect(back.profile).toBe(people.normal); expect(back.loaded).toBe(true) }
    const own = reduce(you, { do: 'open', draft: toDraft({ type: 'manga', login: people.normal.login.toUpperCase() }, you.profile) }); expect(own.profile).toBe(people.normal); expect(own.loaded).toBe(true)
  })
  it('a late answer never lands on the draft of another person', () => {
    const you = reduce(first(), { do: 'profile', profile: people.normal, was: '' }), open = (s: State, login: string) => reduce(s, { do: 'open', draft: toDraft({ type: 'manga', login }, s.profile) }), answer = (s: State, login: string, was = login) => reduce(s, { do: 'profile', profile: { ...mine, login }, was })
    expect(you.draft.login).toBe(people.normal.login)
    // Two files one after the other, a file and then undo, and a name that is the same with other letters.
    const two = open(open(you, 'friend'), 'octo-dev'); expect(answer(two, 'friend')).toBe(two); expect(answer(two, 'Octo-Dev').loaded).toBe(true)
    const back = reduce(open(you, 'friend'), { do: 'undo' }); expect(answer(back, 'friend')).toBe(back)
  })
  it('giving your name keeps the way back, and no step of it takes your name away', () => {
    let s = first(); for (let i = 0; i < 5; i++) s = type(s, `n${i}`, i * 5000)
    s = reduce(s, { do: 'profile', profile: mine, was: '' }); expect(s.past).toHaveLength(5)
    for (const name of ['n3', 'n2', 'n1', 'n0', '']) { s = reduce(s, { do: 'undo' }); expect(s.draft.name).toBe(name); expect(s.draft.login).toBe('octo-dev'); expect(s.profile).toBe(mine); expect(link(s)).toEqual(['https://github.com/octo-dev']) }
    // Fresh numbers stay fresh, and a file of another person in the history stays as it was.
    const fresh = reduce(type(s, 'x', 99999), { do: 'profile', profile: { ...mine, total: 999 }, was: 'octo-dev' }); expect(reduce(fresh, { do: 'undo' }).profile.total).toBe(999)
    const other = reduce(reduce(fresh, { do: 'open', draft: toDraft({ login: 'friend' }, mine) }), { do: 'profile', profile: { ...mine, login: 'friend', total: 5 }, was: 'friend' }); expect(reduce(other, { do: 'undo' }).profile.total).toBe(999)
  })
  it('languages with private repos counted stay fresh, and go away when you do not want them', () => {
    const open = [{ name: 'HTML', share: 100 }], list = (name: string) => [{ name, share: 99.6 }], read = (s: State, more: Partial<Answer>) => reduce(s, { do: 'profile', profile: { ...mine, skills: open }, ...more })
    let s = read(first(), { privateToo: true, counted: list('PHP') }); expect(s.draft.skills).toEqual([{ name: 'PHP', share: 100 }]); s = read(s, { privateToo: true, counted: list('Rust') }); expect(s.draft.skills).toEqual([{ name: 'Rust', share: 100 }])
    const kept = new Map<string, string>(); vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) }); save(s); s = restore(); expect(s.draft.skills).toEqual([{ name: 'Rust', share: 100 }])
    // A settings file keeps them, also for someone who cannot count them again. Another person does not get them.
    const file = toDraft(JSON.parse(settings(s, cleanConfig(s.draft, s.profile))), mine), again = reduce(first(), { do: 'open', draft: file }); expect(read(again, { privateToo: true }).draft.skills).toEqual([{ name: 'Rust', share: 100 }]); expect(reduce(again, { do: 'profile', profile: { ...mine, login: 'friend' }, privateToo: true }).draft.skills).toBeUndefined()
    s = read(s, {}); expect(s.draft.skills).toBeUndefined(); expect(JSON.stringify(s)).not.toContain('Rust')
  })
  it('the daily drawing shows the same languages as the studio, in every world and in a panel you add later', () => {
    const profile = { ...mine, skills: [{ name: 'HTML', share: 100 }] }
    let s = reduce(first(), { do: 'profile', profile, privateToo: true, counted: [{ name: 'Rust', share: 71 }, { name: 'Dart', share: 29 }] })
    s = reduce(s, { do: 'edit', at: 1, change: d => ({ ...d, panels: [{ id: 'powers', kind: 'powers', key: 'a' }, { id: 'powers', kind: 'powers', key: 'b', skills: [{ name: 'Maps', share: 80 }] }] }) })
    for (const t of types()) {
      const cfg = cleanConfig(toWorld(s.draft, t.id), s.profile), [all, own] = drawAll(cfg, s.profile).map(p => p.alt); expect(all).toContain('Rust'); expect(all).not.toContain('HTML'); expect(own).toContain('Maps'); expect(own).not.toContain('Rust')
      // The daily run only has the settings file and the public profile.
      expect(drawAll(cleanConfig(JSON.parse(settings(s, cfg))), profile)).toEqual(drawAll(cfg, s.profile))
    }
  })
  it('settings saved before you gave a name hold no example person, and become yours later', () => {
    const start = type(first(), '', 1), raw = JSON.parse(settings(start, cleanConfig(start.draft, start.profile))); expect(raw).toMatchObject({ login: '', name: '', emblem: '' })
    const named = type(first(), ' Noor ', 1); expect(JSON.parse(settings(named, cleanConfig(named.draft, named.profile)))).toMatchObject({ login: '', name: 'Noor' })
    // Opened before and after the name is known.
    const later = reduce(reduce(first(), { do: 'open', draft: toDraft(raw, first().profile) }), { do: 'profile', profile: mine, was: '' }), known = reduce(reduce(first(), { do: 'profile', profile: mine }), { do: 'open', draft: toDraft(raw, mine) })
    for (const s of [later, known]) { const c = cleanConfig(s.draft, s.profile); expect(c).toMatchObject({ login: 'octo-dev', name: 'Octo', emblem: '{O}' }); expect(link(s)).toEqual(['https://github.com/octo-dev']); expect(s.loaded).toBe(true); expect(settings(s, c)).toBe(`${JSON.stringify(c, null, 2)}\n`) }
  })
  it('fills the first link', () => expect(link(reduce(first(), { do: 'profile', profile: people.normal }))).toEqual([`https://github.com/${people.normal.login}`]))
  it('keeps the links you made', () => { const s = first(), mine = { ...s, draft: { ...s.draft, panels: s.draft.panels.map(p => (p.kind === 'links' ? { ...p, links: [{ icon: 'web', label: 'Mine', url: 'https://example.com/' }] } : p)) } }; expect(reduce(mine, { do: 'profile', profile: people.normal }).draft.panels.find(p => p.kind === 'links')!.links![0].label).toBe('Mine') })
  it('waits until it knows who is signed in', async () => {
    const asked: string[] = []; vi.stubGlobal('fetch', async (u: string) => { asked.push(u); return new Response(JSON.stringify({ profile: mine, counted: [{ name: 'Rust', share: 100 }] })) })
    const got = await loadProfile('octo-dev', new Promise(yes => setTimeout(() => yes({ helper: true, login: 'octo-dev', key: true }), 20)), true)
    expect(asked).toEqual(['api/profile/octo-dev?private=1']); expect(got.counted).toEqual([{ name: 'Rust', share: 100 }]); expect(got.privateToo).toBe(true); expect(got.profile.login).toBe('octo-dev')
  })
  it('tells what went wrong', async () => {
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ problem: 'missing', message: 'There is no GitHub user called zz.' })))
    await expect(loadProfile('zz', { helper: true, login: '', key: false }, false)).rejects.toMatchObject({ code: 'missing', message: 'There is no GitHub user called zz.' })
    vi.stubGlobal('fetch', async () => { throw new Error('off') })
    await expect(loadProfile('zz', { helper: true, login: '', key: false }, false)).rejects.toMatchObject({ code: 'network' })
  })
})

describe('take it home', () => {
  const page = (home?: string, login = 'octo-dev') => { const s = reduce(first(), { do: 'profile', profile: { ...people.normal, login, home } }); return renderToStaticMarkup(createElement(Home, { s, cfg: cleanConfig(s.draft, s.profile), onName() {} })) }
  it('leads to the right branch of your own repo', () => {
    expect(page()).toContain('https://github.com/new?name=octo-dev'); expect(page()).toContain('https://github.com/octo-dev/octo-dev/upload/main"'); expect(page()).toContain('/new/main?filename=.github%2Fworkflows%2Fmain-character.yml&amp;value=')
    const old = page('master'); expect(old).not.toContain('github.com/new?name='); expect(old).toContain('/upload/master"'); expect(old).toContain('/new/master?filename='); expect(old).toContain('You already have it')
  })
  it('asks for the name first', () => { const s = first(), html = renderToStaticMarkup(createElement(Home, { s, cfg: cleanConfig(s.draft, s.profile), onName() {} })); expect(html).toContain('Add your GitHub name first'); expect(html).not.toContain('/upload/') })
})

describe('the profile picture', () => {
  it('gets a new size and stays a correct file', () => {
    for (const t of types()) { const big = resized(drawHero(cleanConfig({ type: t.id }, people.normal), people.normal), 1000, 1100); checkSvg(big); expect(big).toMatch(/^<svg [^>]*viewBox="0 0 400 440" width="1000" height="1100"/) }
  })
})

describe('memory', () => {
  const shelf = () => { const kept = new Map<string, string>(); vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) }); return kept }
  it('comes back as it was, with texts exactly as typed', () => {
    shelf()
    const s = reduce(reduce(first(), { do: 'profile', profile: people.normal }), { do: 'edit', change: d => ({ ...toWorld(d, 'cartoon'), name: 'Noor ' }), at: 1 })
    save(s); const back = restore()
    expect(back.loaded).toBe(true); expect(back.profile).toEqual(s.profile); expect(back.draft.name).toBe('Noor '); expect(back.draft.type).toBe('cartoon'); expect(back.draft.kept.comic).toEqual(s.draft.kept.comic)
    expect(back.draft.panels.map(({ key, ...p }) => p)).toEqual(s.draft.panels.map(({ key, ...p }) => p))
    forget(); expect(restore().loaded).toBe(false)
  })
  it('half-filled cards and links are still there after a reload', () => {
    shelf()
    const projects = [{ name: '', text: 'I typed this first ', url: 'exam', tag: '', icon: '' }], links = [{ icon: 'web', label: 'My blog', url: 'myblog' }]
    save(reduce(first(), { do: 'edit', at: 1, change: d => ({ ...d, tagline: 'Maps ', panels: d.panels.map(p => (p.kind === 'projects' ? { ...p, projects } : p.kind === 'links' ? { ...p, links } : p)) }) }))
    const { draft, profile } = restore(); expect(draft.tagline).toBe('Maps '); expect(draft.panels.find(p => p.kind === 'projects')!.projects).toEqual(projects); expect(draft.panels.find(p => p.kind === 'links')!.links).toEqual(links)
    // They are not drawn before they are ready, and every panel keeps its place.
    const c = cleanConfig(draft, profile); expect(c.panels.find(p => p.kind === 'projects')!.projects).toEqual([]); expect(c.panels.map(p => p.kind)).toEqual(draft.panels.map(p => p.kind))
  })
  it('broken or refused storage gives a fresh start', () => {
    const kept = shelf()
    for (const bad of ['{', 'null', '5', '{"draft":7,"loaded":true}', '{"draft":{"type":"x","panels":{}},"profile":[]}']) { kept.set('main-character', bad); expect(cleanConfig(restore().draft).panels.length, bad).toBeGreaterThan(0) }
    vi.stubGlobal('localStorage', { getItem() { throw new Error('no') }, setItem() { throw new Error('no') } }); expect(restore().loaded).toBe(false); expect(() => save(first())).not.toThrow()
  })
})

describe('the website', () => {
  it('has no helper, so it does not ask for one', async () => {
    const ask = vi.fn(async () => new Response('{"helper":true,"login":"octo-dev","key":true}', { headers: { 'content-type': 'application/json' } })), at = (hostname: string) => vi.stubGlobal('location', { hostname })
    vi.stubGlobal('fetch', ask); at('arjeeah.github.io')
    expect(await askMe()).toEqual({ helper: false, login: '', key: false }); expect(ask).not.toHaveBeenCalled()
    for (const here of ['localhost', '127.0.0.1', '[::1]']) { at(here); expect(await askMe(), here).toEqual({ helper: true, login: 'octo-dev', key: true }) }
  })
})
