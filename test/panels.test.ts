import { describe, expect, it } from 'vitest'
import { checkSvg, config, people } from './help.ts'
import { cleanConfig } from '../src/core/config.ts'
import { drawHero, drawPanel } from '../src/core/draw.ts'
import { drawAll } from '../src/core/files.ts'
import { OWN, types } from '../src/core/model.ts'
import { digest } from '../src/core/profile.ts'
import { cast } from '../src/maker/cast.ts'

describe.each(types().map(t => t.id))('%s', id => {
  const type = types().find(t => t.id === id)!

  it.each(Object.keys(people))('draws every panel for a %s profile', who => {
    const pictures = drawAll(config(id, who), people[who])
    expect(pictures.map(p => p.name)).toEqual(['cover', 'story', 'powers', 'gear', 'year', 'score', 'project-1', 'project-2', 'project-3', 'link-1', 'link-2', 'outro'])
    for (const p of pictures) {
      for (const file of [p.wide, p.phone]) if (file) { checkSvg(file.svg); expect(file.svg.length, `${p.name} is too big`).toBeLessThan(140_000); expect(file.h).toBeGreaterThan(40); expect(file.h).toBeLessThan(1100) }
      expect(p.alt.trim(), `${p.name} needs a description`).not.toBe('')
      expect(!!p.phone, p.name).toBe(!/project|link/.test(p.name))
    }
  })

  it('draws the same picture twice, so files only change when the numbers change', () => {
    const cfg = config(id, 'normal')
    expect(drawAll(cfg, people.normal).map(p => p.wide.svg)).toEqual(drawAll(cfg, people.normal).map(p => p.wide.svg))
  })

  it('has at least five main characters, each with an Arabic name, a role and a line', () => {
    expect(type.heroes.length).toBeGreaterThanOrEqual(5)
    for (const h of type.heroes) { expect(h.ar).toMatch(/[\u0600-\u06ff]/); expect(h.role).not.toBe(''); expect(h.line).not.toBe('') }
    expect(new Set(type.heroes.map(h => h.id)).size).toBe(type.heroes.length)
  })

  it('every starting look only uses options that exist', () => {
    for (const h of type.heroes) for (const o of type.options(h.id)) {
      expect(h.look[o.id], `${h.id} has no ${o.id}`).toBeTruthy()
      if (o.kind === 'choice') expect(o.choices!.map(x => x.id), `${h.id} ${o.id}`).toContain(h.look[o.id])
      else expect(h.look[o.id]).toMatch(/^#[0-9a-f]{6}$/i)
    }
  })

  it('draws every option of every character', () => {
    for (const h of type.heroes) for (const o of type.options(h.id)) for (const v of o.kind === 'color' ? ['#000000', '#ffffff'] : o.choices!.map(x => x.id))
      checkSvg(drawHero(cleanConfig({ type: id, hero: h.id, look: { ...h.look, [o.id]: v } }, people.normal), people.normal, 'happy'))
  })

  it('draws every palette, in every mood and with every kind of motion', () => {
    for (const p of type.palettes) for (const panel of config(id, 'normal').panels) for (const x of drawPanel(config(id, 'normal', { palette: p.id }), panel, people.normal)) checkSvg(x.wide.svg)
    for (const mood of ['cool', 'happy', 'fired', 'shock'] as const) checkSvg(drawHero(config(id, 'normal'), people.normal, mood))
    const still = drawAll(config(id, 'normal', { motion: 'off' }), people.normal)
    for (const x of still) { expect(x.wide.svg).not.toContain('@keyframes'); expect(x.wide.svg).not.toContain('<style') }
    for (const x of drawAll(config(id, 'normal'), people.normal)) if (x.wide.svg.includes('@keyframes')) expect(x.wide.svg).toContain('prefers-reduced-motion')
  })

  it('draws every scene behind every hero, and for every kind of person', () => {
    const cover = (scene: string | undefined, who: string, more: object = {}) => { const c = config(id, who, { panels: [{ kind: 'cover', scene }], ...more }); return drawPanel(c, c.panels[0], people[who])[0] }
    for (const { id: scene } of type.scenes ?? []) {
      const all = [...Object.keys(people).map(who => cover(scene, who)), ...Object.keys(people).map(who => cover(scene, who, { lang: 'ar', tagline: 'x'.repeat(40) })), ...type.palettes.map(p => cover(scene, 'normal', { palette: p.id })), ...type.heroes.map(h => cover(scene, 'normal', { hero: h.id })), ...cast().map(c => cover(scene, 'normal', { hero: OWN, own: c, look: c.look }))]
      for (const p of all) for (const x of [p.wide, p.phone!]) { checkSvg(x.svg); expect(x.svg.length, scene).toBeLessThan(140_000); expect(x.h).toBeLessThan(800) }
    }
    // A scene of another world, or one that is not there, is the normal cover.
    const first = cover(type.scenes?.[0].id, 'normal').wide.svg; for (const strange of [undefined, 'nope', '"><script>', type.scenes ? 'none' : 'rain']) expect(cover(strange, 'normal').wide.svg).toBe(first)
  })

  it('has all words in both languages', () => {
    const [en, ar] = [type.words.en, type.words.ar]
    expect(Object.keys(ar).sort()).toEqual(Object.keys(en).sort())
    expect(Object.keys(ar.score).sort()).toEqual(Object.keys(en.score).sort())
    expect(ar.months).toHaveLength(12); expect(en.months).toHaveLength(12)
    for (const w of [en, ar]) for (const v of [w.issue, w.powers, w.noPowers, w.gear, w.year, w.outro, w.outroNote, w.open, w.project]) expect(v.trim()).not.toBe('')
  })
})

describe('the rainy night', () => {
  const cover = (who: string, more: object = {}) => { const c = config('comic', who, { panels: [{ kind: 'cover', scene: 'rain' }], ...more }); return drawPanel(c, c.panels[0], people[who])[0] }
  it('has one drop for each day, and a long one for a busy day', () => {
    const { days } = digest(people.normal), drops = [...cover('normal', { motion: 'off' }).wide.svg.matchAll(/<g id="rain\d">(.*?)<\/g>/g)].flatMap(m => [...m[1].matchAll(/M[\d.-]+ [\d.-]+v([\d.]+)/g)].map(x => Number(x[1])))
    expect(drops).toHaveLength(days.length); expect(Math.max(...drops)).toBe(82); expect(drops.filter(v => v === 8)).toHaveLength(days.filter(v => !v).length)
  })
  it('says that every drop is a day, in both languages', () => { expect(cover('normal').alt).toContain('Every drop is a day.'); expect(cover('normal', { lang: 'ar' }).alt).toContain('كل قطرة مطر يوم'); expect(cover('zero').alt).toContain('Every hero starts at zero') })
  it('hangs the signs where nothing covers them', () => {
    const own = (look: object) => cover('normal', { hero: OWN, own: { name: 'A' }, look }).wide.svg, signs = (svg: string) => (svg.match(/stroke-width="4(\.5)?"[^>]*\/><(path|ellipse)[^>]*fill="none"/g) ?? []).length
    expect(signs(own({ sign: 'braces' }))).toBeLessThan(signs(own({})))
  })
})

describe('the ride through the year', () => {
  it('stops next to the sign of the best week, and never in front of it', () => {
    for (const week of [0, 1, 4, 13, 25, 26, 27, 40, 50, 52]) for (const best of [9, 411, 23456]) {
      const days = people.normal.days.map((d, i) => ({ ...d, count: i >= week * 7 && i < week * 7 + 7 ? best : (i * 5) % 4 })), profile = { ...people.normal, days }, cfg = cleanConfig({ type: 'cartoon', motion: 'off', panels: [{ kind: 'year' }] }, profile), [pic] = drawPanel(cfg, cfg.panels[0], profile)
      for (const { svg, w } of [pic.wide, pic.phone!]) {
        const sign = /translate\(([\d.]+) [\d.]+\)"><path d="M0 0V-40"[^>]*\/><path d="M0-42H(-?[\d.]+)/.exec(svg)!, cart = /translate\((-?[\d.]+) [\d.]+\)(?: rotate\((-?[\d.]+)\))?"><g transform="translate\(0 -7\)"/.exec(svg)!, at = Number(sign[1]), long = Number(sign[2]), x = Number(cart[1])
        expect(Math.sign(x - at), `week ${week}, ${w} wide`).toBe(Math.sign(long))
        expect(Math.abs(x - at), `week ${week}, best ${best}, ${w} wide`).toBeGreaterThan(Math.abs(long) + 28)
        expect(x).toBeGreaterThan(20); expect(x).toBeLessThan(w - 20)
      }
    }
  })
})
