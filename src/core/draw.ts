/** From settings and a profile to finished pictures. */
import { getType, heroOf, OWN, pageColors, type Art, type Config, type Ctx, type Panel, type PanelKind } from './model.ts'
import { digest, type Profile, type Stats } from './profile.ts'
import { hash, Rand } from './rand.ts'
import { Sheet } from './svg.ts'
import { sink } from '../maker/rig.ts'

export const FOLDER = 'main-character'
/** Where this project lives. Every file that people get tells it, so they find the guide again. */
export const HOME = 'https://github.com/Arjeeah/main-character'
export const WIDE = 880, PHONE = 440, CARD = 415

export interface Picture {
  panel: string
  kind: PanelKind
  /** File name without folder and ending. */
  name: string
  alt: string
  url?: string
  wide: { svg: string; w: number; h: number }
  phone?: { svg: string; w: number; h: number }
}

/** Draws one panel. Most panels give one picture; projects and links give one for each card or button. */
export function drawPanel(cfg: Config, panel: Panel, profile: Profile, s: Stats = digest(profile)): Picture[] {
  const type = getType(cfg.type), colors = pageColors(cfg)
  if (cfg.skills) profile = { ...profile, skills: cfg.skills }
  const words = { ...type.words[cfg.lang] }
  words.tagline ||= heroName(cfg)
  const paint = (w: number, phone: boolean, make: (c: Ctx) => Art, title = '') => {
    const sheet = new Sheet(w, 100, cfg.motion)
    const c: Ctx = { sheet, w, phone, cfg, panel, profile, s, c: colors, look: lookOf(cfg), words, rnd: new Rand(hash(cfg.login + panel.id)) }
    const art = make(c), size = { w: art.w ?? w, h: art.h }
    return { alt: art.alt, svg: Object.assign(sheet, size).render(art.body, title || art.alt), ...size }
  }
  const pair = (make: (c: Ctx) => Art): Picture[] => {
    const wide = paint(WIDE, false, make), phone = paint(PHONE, true, make)
    return [{ panel: panel.id, kind: panel.kind, name: panel.id, alt: wide.alt, wide: { svg: wide.svg, w: wide.w, h: wide.h }, phone: { svg: phone.svg, w: phone.w, h: phone.h } }]
  }
  const each = <T extends { url: string }>(items: T[], w: number, name: string, make: (c: Ctx, item: T, i: number) => Art): Picture[] => items.map((item, i) => {
    const one = paint(w, false, c => make(c, item, i))
    return { panel: panel.id, kind: panel.kind, name: `${name}-${i + 1}`, alt: one.alt, url: item.url || undefined, wide: { svg: one.svg, w: one.w, h: one.h } }
  })
  if (panel.kind === 'words') return []
  if (panel.kind === 'projects') return each(panel.projects ?? [], CARD, panel.id.replace('projects', 'project'), type.panels.project)
  if (panel.kind === 'links') return each(panel.links ?? [], CARD, panel.id.replace('links', 'link'), type.panels.link)
  return pair(type.panels[panel.kind])
}

/** The name of the character, in the language of the pictures. */
export function heroName(cfg: Config): string {
  const hero = heroOf(cfg)
  return cfg.lang === 'ar' ? hero.ar : hero.name
}
/** Panels ask for some colors of a character by the names of their own world. A character of your own answers to all of them. */
function lookOf({ hero, look, type }: Config): Record<string, string> {
  if (hero !== OWN) return look
  const { skin, cloth, suit, hat, hatc, hair, hairc } = look, covered = ['hood', 'hijab', 'cap', 'helmet'].includes(hat)
  return { skin, cloth, suit, spot: cloth, trim: cloth, accent: cloth, main: covered ? hatc : suit, head: covered ? hat : hair === 'none' ? 'bald' : 'hair', hair: type === 'anime' ? hair : hairc, hairc: covered ? hatc : hairc, neck: 'none', halo: look.sign === 'none' ? '' : look.sign, wind: look.neck === 'flow' ? 'flow' : '' }
}

/** Only the character, on nothing. Used for choosing, and for stickers. */
export function drawHero(cfg: Config, profile: Profile, mood: 'cool' | 'happy' | 'fired' | 'shock' = 'cool', s: Stats = digest(profile)): string {
  const type = getType(cfg.type), sheet = new Sheet(400, 440, cfg.motion)
  const c: Ctx = { sheet, w: 400, phone: false, cfg, panel: { id: 'hero', kind: 'cover' }, profile, s, c: pageColors(cfg), look: lookOf(cfg), words: type.words[cfg.lang], rnd: new Rand(hash(cfg.login)) }
  const art = type.figure(c, mood), down = sink(cfg)
  return sheet.render(down ? `<g transform="translate(0 ${down})">${art}</g>` : art, heroName(cfg))
}
