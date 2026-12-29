/** Settings. Anything can come in (a hand-edited file, an old version); a complete, safe Config comes out. */
import { cleanLogin, list, object, text } from './clean.ts'
import { isHex } from './color.ts'
import { getType, OWN, types, type Config, type Link, type Panel, type PanelKind, type Project, type ScoreId, type TypeId } from './model.ts'
import type { Profile, Skill } from './profile.ts'
import { cleanLook, cleanOwn } from '../maker/character.ts'
import { ICONS } from '../types/shared/icons.ts'

export { cleanLogin }

export const KINDS: PanelKind[] = ['cover', 'story', 'powers', 'gear', 'year', 'score', 'projects', 'links', 'outro', 'words']
export const SCORES: ScoreId[] = ['total', 'active', 'best', 'bestWeek', 'streak', 'longest', 'issue', 'years', 'followers', 'stars']
const DEFAULT_KINDS: PanelKind[] = ['cover', 'story', 'powers', 'gear', 'year', 'score', 'projects', 'links', 'outro']

/** The most characters each text can have. The studio uses the same numbers for its fields. */
export const MAX = { name: 40, tagline: 40, emblem: 4, title: 40, note: 140, burst: 24, line: 150, skill: 24, tool: 20, project: 40, about: 160, tag: 24, label: 28, url: 400, words: 6000 } as const
export const MOST = { lines: 3, skills: 8, tools: 24, scores: 3, projects: 12, links: 12, panels: 30 } as const

/** Only links that work in a README: GitHub takes the address out of all others, also of phone numbers. "example.com" becomes "https://example.com". */
export function cleanUrl(v: unknown): string {
  let s = text(v, MAX.url)
  if (!s) return ''
  if (/^[^\s@/:]+@[^\s@/:]+\.[a-z]{2,}$/i.test(s)) s = 'mailto:' + s
  else if (!/^[a-z][a-z\d+.-]*:/i.test(s)) s = s.includes('.') ? 'https://' + s : ''
  try { const u = new URL(s); return (u.protocol === 'mailto:' ? u.pathname.includes('@') : /^https?:$/.test(u.protocol) && u.hostname.includes('.')) ? u.href : '' } catch { return '' }
}

/** Names with percentages. */
const shares = (v: unknown, say: (v: unknown, max: number) => string): Skill[] => list(v).map(object).map(s => ({ name: say(s.name, MAX.skill), share: Math.min(100, Math.max(0, Number(s.share) || 0)) }))

/** `typed` is for the draft in the studio: texts stay as they are typed, and half-filled cards stay too. */
export function cleanPanel(raw: unknown, id: string, typed = false): Panel | null {
  const r = object(raw), kind = r.kind as PanelKind
  const say = (v: unknown, max: number): string => (typed ? (typeof v === 'string' ? v.slice(0, max) : '') : text(v, max)), ready = <T,>(all: T[], ok: (x: T) => unknown): T[] => (typed ? all : all.filter(ok))
  if (!KINDS.includes(kind)) return null
  const p: Panel = { id, kind }
  const put = (key: 'title' | 'note' | 'burst', max: number) => { const v = say(r[key], max); if (v) p[key] = v }
  if (kind !== 'words' && kind !== 'links' && kind !== 'projects' && kind !== 'story' && kind !== 'score') { put('title', MAX.title); put('note', MAX.note) }
  if (kind === 'cover') { put('burst', MAX.burst); if (typeof r.scene === 'string' && /^[a-z]{1,16}$/.test(r.scene)) p.scene = r.scene }
  if (kind === 'story') { const l = list(r.lines).map(x => say(x, MAX.line)).slice(0, MOST.lines); if (l.some(Boolean)) p.lines = l }
  if (kind === 'powers') { const l = ready(shares(r.skills, say), s => s.name); if (l.length) p.skills = l.slice(0, MOST.skills) }
  if (kind === 'gear') p.tools = [...new Set(list(r.tools).map(x => text(x, MAX.tool)).filter(Boolean))].slice(0, MOST.tools)
  if (kind === 'score') { const l = [...new Set(list(r.scores))].filter((x): x is ScoreId => SCORES.includes(x as ScoreId)).slice(0, MOST.scores); if (l.length) p.scores = l }
  if (kind === 'projects') p.projects = ready(list(r.projects).map(object).map((x): Project => ({ name: say(x.name, MAX.project), text: say(x.text, MAX.about), url: typed ? say(x.url, MAX.url) : cleanUrl(x.url), tag: say(x.tag, MAX.tag), icon: text(x.icon, 24) in ICONS ? text(x.icon, 24) : '' })), x => x.name).slice(0, MOST.projects)
  if (kind === 'links') p.links = ready(list(r.links).map(object).map((x): Link => ({ icon: text(x.icon, 24) in ICONS ? text(x.icon, 24) : 'web', label: say(x.label, MAX.label), url: typed ? say(x.url, MAX.url) : cleanUrl(x.url) })), x => x.label && x.url).slice(0, MOST.links)
  if (kind === 'words') p.text = typeof r.text === 'string' ? r.text.slice(0, MAX.words) : ''
  return p
}

export const defaultPanels = (login = ''): unknown[] => DEFAULT_KINDS.map(kind =>
  kind === 'gear' ? { kind, tools: ['typescript', 'react', 'nodedotjs', 'laravel', 'flutter', 'docker', 'postgresql', 'git'] }
  : kind === 'links' ? { kind, links: login ? [{ icon: 'github', label: 'GitHub', url: `https://github.com/${login}` }] : [] }
  : { kind })

export function cleanConfig(raw: unknown, profile?: Pick<Profile, 'login' | 'name'>, typed = false): Config {
  const r = object(raw), type = getType(types().some(t => t.id === r.type) ? r.type : types()[0].id), hero = type.heroes.find(h => h.id === r.hero) ?? type.heroes[0]
  const login = cleanLogin(r.login) || cleanLogin(profile?.login), own = r.hero === OWN, given = object(r.look), look: Record<string, string> = own ? cleanLook(given) : { ...hero.look }
  if (!own) for (const o of type.options(hero.id)) {
    const v = given[o.id]
    if (o.kind === 'color' ? isHex(v) : o.choices!.some(ch => ch.id === v)) look[o.id] = v
  }
  const mine = object(r.colors), colors = Object.fromEntries(type.paints.flatMap(p => (isHex(mine[p.id]) ? [[p.id, mine[p.id].toLowerCase()]] : [])))
  const name = text(r.name, MAX.name) || text(profile?.name, MAX.name) || login || 'Your Name', seen = new Map<string, number>(), skills = shares(r.skills, text).filter(s => s.name && s.share).slice(0, MOST.skills)
  const panels = (Array.isArray(r.panels) ? r.panels : defaultPanels(login)).slice(0, MOST.panels).flatMap((p: unknown) => {
    const kind = String(object(p).kind), n = (seen.get(kind) ?? 0) + 1
    const made = cleanPanel(p, n === 1 ? kind : `${kind}-${n}`, typed)
    if (made) seen.set(kind, n)
    return made ? [made] : []
  })
  return {
    version: 1, login, type: type.id as TypeId, hero: own ? OWN : hero.id, ...(own && { own: cleanOwn(r.own, typed) }), palette: (type.palettes.find(p => p.id === r.palette) ?? type.palettes[0]).id, colors,
    lang: r.lang === 'ar' ? 'ar' : 'en', motion: r.motion === 'calm' || r.motion === 'off' ? r.motion : 'full',
    name, tagline: text(r.tagline, MAX.tagline), emblem: text(r.emblem, MAX.emblem) || `{${Array.from(name.trim())[0]?.toUpperCase() ?? 'A'}}`, ...(skills.length ? { skills } : {}), look, panels,
  }
}
