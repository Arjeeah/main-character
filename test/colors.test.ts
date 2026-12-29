import { describe, expect, it } from 'vitest'
import { checkSvg, config, people } from './help.ts'
import { against, contrast, isHex, luminance } from '../src/core/color.ts'
import { cleanConfig } from '../src/core/config.ts'
import { drawAll } from '../src/core/files.ts'
import { pageColors, types } from '../src/core/model.ts'
import { iconColor, ICONS } from '../src/types/shared/icons.ts'

const WILD = ['#000000', '#ffffff', '#ffff00', '#00ff88', '#ff00ff', '#123456', '#808080', '#7a7a7a']

describe('page colors changed by hand', () => {
  for (const t of types()) {
    it(`${t.id}: every color has a name and is part of every palette`, () => {
      expect(t.paints.length).toBeGreaterThan(2)
      expect(new Set(t.paints.map(p => p.name)).size).toBe(t.paints.length)
      for (const palette of t.palettes) for (const p of t.paints) expect(palette.c[p.id], `${palette.id} ${p.id}`).toMatch(/^#[0-9a-f]{6}$/)
    })
    it(`${t.id}: without own colors a palette stays as it is`, () => { for (const p of t.palettes) expect(pageColors({ type: t.id, palette: p.id, colors: {} })).toEqual(p.c) })
    it(`${t.id}: words stay readable with any color, alone and together`, () => {
      const check = (colors: Record<string, string>) => {
        const c = pageColors(cleanConfig({ type: t.id, colors }))
        for (const p of t.paints) if (p.on) expect(contrast(c[p.id], p.on.startsWith('#') ? p.on : c[p.on]), `${p.id} ${JSON.stringify(colors)}`).toBeGreaterThanOrEqual((p.least ?? 4.5) - 0.05)
        if (t.id === 'manga') expect(contrast(c.ink, c.paper)).toBeGreaterThanOrEqual(4.5)
      }
      for (const v of WILD) { for (const p of t.paints) check({ [p.id]: v }); check(Object.fromEntries(t.paints.map(p => [p.id, v]))) }
    })
    it(`${t.id}: pictures with wild colors are still correct files`, () => {
      for (const v of WILD.slice(0, 5)) for (const p of drawAll(config(t.id, 'normal', { colors: Object.fromEntries(t.paints.map(x => [x.id, v])) }), people.normal)) { checkSvg(p.wide.svg); if (p.phone) checkSvg(p.phone.svg) }
    })
  }
  it('keeps only colors that exist and are colors', () => {
    expect(cleanConfig({ type: 'comic', colors: { bg: '#ABCDEF', hot: 'red', __proto__: '#000000', nope: '#111111' } }).colors).toEqual({ bg: '#abcdef' })
    expect(cleanConfig({ type: 'comic', colors: 'x' }).colors).toEqual({})
  })
  it('a color picked by hand wins over one that only follows', () => {
    const at = (colors: Record<string, string>) => pageColors({ type: 'comic', palette: 'sunday', colors })
    expect(at({ bg: '#0b7a5a' }).dot).not.toBe('#f7961e'); expect(at({ bg: '#0b7a5a', dot: '#ff0000' }).dot).toBe('#ff0000')
  })
  it('shows every logo on every tile, also on dark ones', () => {
    const tiles = types().flatMap(t => t.palettes.flatMap(p => Object.values(p.c))).filter(isHex).concat(WILD)
    for (const bg of tiles) for (const id of Object.keys(ICONS)) expect(contrast(iconColor(id, bg), bg), `${id} on ${bg}`).toBeGreaterThan(luminance(bg) > 0.3 ? 1.9 : 2.6)
    expect(iconColor('docker', '#8f2a22')).toBe('#ffffff'); expect(iconColor('react', '#8f2a22')).toBe(ICONS.react.c)
  })
  it('moves a color only as far as it has to', () => { expect(against('#ffffff', '#000000')).toBe('#ffffff'); expect(contrast(against('#777777', '#808080'), '#808080')).toBeGreaterThanOrEqual(4.5) })
})
