/** The shapes every type, character and panel is made of. */
import { against } from './color.ts'
import type { Motion, Sheet } from './svg.ts'
import type { Profile, Skill, Stats } from './profile.ts'
import type { Rand } from './rand.ts'
import type { Own } from '../maker/character.ts'

export type TypeId = 'comic' | 'manga' | 'anime' | 'cartoon' | 'sketch'
export type Lang = 'en' | 'ar'
export type { Motion }

/** Something the user can change on a character. The studio builds its controls from this list. */
export interface Option {
  id: string
  name: string
  /** A range is a slider. Its value is a number written as text. */
  kind: 'color' | 'choice' | 'range'
  choices?: { id: string; name: string }[]
  swatches?: string[]
  min?: number
  max?: number
  step?: number
}

/** A main character: a name, a voice, and a starting look the user can change. */
export interface Hero {
  id: string
  name: string
  /** The name on Arabic pages. */
  ar: string
  role: string
  line: string
  look: Record<string, string>
}

export interface Palette { id: string; name: string; c: Record<string, string> }

/** A page color people can change by hand. */
export interface Paint {
  /** The palette color it changes. */
  id: string
  name: string
  /** The color it has to be readable with: a hex color, or the id of another page color. */
  on?: string
  /** How different the two have to be. 4.5 is enough for words. */
  least?: number
  /** Colors that follow this one, like the light side of a hill. */
  also?: (color: string) => Record<string, string>
}

export type PanelKind = 'cover' | 'story' | 'powers' | 'gear' | 'year' | 'score' | 'projects' | 'links' | 'outro' | 'words'
export interface Project { name: string; text: string; url: string; tag: string; icon: string }
export interface Link { icon: string; label: string; url: string }
export type ScoreId = 'total' | 'active' | 'best' | 'bestWeek' | 'streak' | 'longest' | 'issue' | 'years' | 'followers' | 'stars'

/** One panel of the README. Empty texts mean: use the words of the chosen type. */
export interface Panel {
  id: string
  kind: PanelKind
  title?: string
  note?: string
  burst?: string
  /** What is behind the hero on the cover: the id of a scene of this type. */
  scene?: string
  lines?: string[]
  skills?: Skill[]
  tools?: string[]
  scores?: ScoreId[]
  projects?: Project[]
  links?: Link[]
  text?: string
}

export interface Config {
  version: 1
  login: string
  type: TypeId
  /** The id of a character of this type, or `own`. */
  hero: string
  /** Your own character: its story and its drawings. What it looks like is in `look`. */
  own?: Own
  palette: string
  /** Page colors changed by hand, on top of the palette. */
  colors: Record<string, string>
  lang: Lang
  motion: Motion
  name: string
  tagline: string
  emblem: string
  /** Your languages with private repos counted, in percent. The daily run cannot see those repos, so the studio writes this down. Without it, the languages come fresh from your public repos. */
  skills?: Skill[]
  look: Record<string, string>
  panels: Panel[]
}

export type Mood = 'cool' | 'happy' | 'fired' | 'shock'

/** Everything a panel needs while it draws. */
export interface Ctx {
  sheet: Sheet
  w: number
  phone: boolean
  cfg: Config
  panel: Panel
  profile: Profile
  s: Stats
  /** Palette colors. */
  c: Record<string, string>
  look: Record<string, string>
  words: Words
  rnd: Rand
}

/** What a panel returns. `alt` is read aloud to people who cannot see the picture. */
export interface Art { h: number; body: string; alt: string; w?: number }

/** The voice of a type, in one language. The user can replace each of them. */
export interface Words {
  tagline: string
  issue: string
  /** With its forms, see `wordFor`. */
  contributions: string
  coverNote: (s: Stats, scene?: string) => string
  story: (p: Profile, s: Stats) => string[]
  powers: string
  /** Shown when no languages are known yet. */
  noPowers: string
  gear: string
  year: string
  yearNote: (s: Stats) => string
  /** Words under a number. They can have more than one form, see `wordFor`. */
  score: Record<ScoreId, string>
  shout: string[]
  project: string
  open: string
  outro: string
  outroNote: string
  months: string[]
}

export interface TypeDef {
  id: TypeId
  name: string
  pitch: string
  palettes: Palette[]
  paints: Paint[]
  heroes: Hero[]
  /** What can be behind the hero on the cover. The first one is the normal one. */
  scenes?: { id: string; name: string }[]
  /** What can be changed on this character. */
  options: (hero: string) => Option[]
  words: Record<Lang, Words>
  /** Draws the character in a box of 400 by 440. */
  figure: (c: Ctx, mood?: Mood) => string
  panels: {
    cover: (c: Ctx) => Art
    story: (c: Ctx) => Art
    powers: (c: Ctx) => Art
    gear: (c: Ctx) => Art
    year: (c: Ctx) => Art
    score: (c: Ctx) => Art
    project: (c: Ctx, item: Project, i: number) => Art
    link: (c: Ctx, item: Link, i: number) => Art
    outro: (c: Ctx) => Art
  }
}

/** The id of a character people made themselves. It lives in every type. */
export const OWN = 'own'

const registry = new Map<TypeId, TypeDef>()
export const addType = (t: TypeDef): void => { registry.set(t.id, t) }
export const types = (): TypeDef[] => [...registry.values()]
export const getType = (id: string): TypeDef => {
  const t = registry.get(id as TypeId) ?? registry.values().next().value
  if (!t) throw new Error('No type is loaded')
  return t
}

/** The main character of these settings, also when people made it themselves. */
export function heroOf({ type, hero: id, own, look }: Pick<Config, 'type' | 'hero' | 'own' | 'look'>): Hero {
  if (id === OWN && own) return { id, name: own.name, ar: own.ar || own.name, role: own.role, line: own.line, look }
  const { heroes } = getType(type)
  return heroes.find(h => h.id === id) ?? heroes[0]
}

/** The palette with the user's own colors on top. */
export function pageColors(cfg: Pick<Config, 'type' | 'palette' | 'colors'>): Record<string, string> {
  const type = getType(cfg.type), c = { ...(type.palettes.find(p => p.id === cfg.palette) ?? type.palettes[0]).c }, own = cfg.colors
  if (!Object.keys(own).length) return c
  const safe = (p: Paint) => { const v = own[p.id] ?? c[p.id]; return p.on ? against(v, p.on.startsWith('#') ? p.on : c[p.on], p.least) : v }
  // Followers first: a color the user picked always wins over one that only follows.
  for (const p of type.paints) if (own[p.id]) Object.assign(c, p.also?.(safe(p)))
  for (const p of type.paints) c[p.id] = safe(p)
  return c
}

export const num = (v: number): string => Math.round(v).toLocaleString('en-US')
/** The numbers of a score panel. If you did not choose, a run that just ended gives its place to your longest one. */
export const scoresOf = (panel: Pick<Panel, 'scores'>, s: Stats): ScoreId[] => (panel.scores?.length ? panel.scores : (['best', s.streak > 1 ? 'streak' : 'longest', 'active'] as ScoreId[])).slice(0, 3)
export const scoreOf = (s: Stats, id: ScoreId): number => (id === 'best' ? s.best.count : s[id])
/**
 * The right form of a word after a number. Write the forms with a bar between them.
 * English has two: `day|days`. Arabic has three: `يوم|أيام|يوما`, the second for 3 to 10, the third for 11 to 99.
 */
export function wordFor(n: number, forms: string): string {
  const f = forms.split('|'), r = Math.round(n) % 100
  return f.length < 3 ? f[Math.round(n) === 1 ? 0 : f.length - 1] : f[r < 3 ? 0 : r <= 10 ? 1 : 2]
}
export const counted = (n: number, forms: string): string => `${num(n)} ${wordFor(n, forms)}`
