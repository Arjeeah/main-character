/** What the studio remembers: your draft, your profile, and the way back. */
import { cleanConfig, cleanLook, cleanOwn, cleanProfile, fetchProfile, getType, OWN, ProfileProblem, sampleProfile, type Config, type Own, type Panel, type Profile, type Skill, type TypeId } from '../src/index.ts'

export type DraftPanel = Panel & { key: string }
type Kept = Pick<Config, 'hero' | 'palette' | 'colors' | 'look'> & { chosen?: string }
/** A character you made: its story and its look. */
export interface Mine { key: string; own: Own; look: Record<string, string> }
export type Body = Omit<Mine, 'key'>
/** Like the settings, but with texts exactly as typed. */
export interface Draft extends Omit<Config, 'panels'> {
  panels: DraftPanel[]
  /** Your character in each world, so you can look around and come back. */
  kept: Partial<Record<TypeId, Kept>>
  /** The characters you made. The one you are now lives in `own` and `look`, and comes here when you choose another one. */
  mine: Mine[]
  /** Which of them you are now, or `cast:` and the id of one that somebody else made. */
  chosen: string
}
/** A step back brings the numbers back too, because the name in an older draft can be another one. */
export type Snap = { draft: Draft; profile: Profile; loaded: boolean }
export interface State extends Snap { past: Snap[]; tag: string; at: number }
const snap = ({ draft, profile, loaded }: State): Snap => ({ draft, profile, loaded })
const sameName = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase()

/** So many characters fit on the shelf. */
export const SHELF = 24
let made = 0
export const newKey = (): string => `${Date.now().toString(36)}-${(made++).toString(36)}`
const typed = (raw: unknown, key: string): string => { const v = (raw as Record<string, unknown> | null)?.[key]; return typeof v === 'string' ? v : '' }

export function toDraft(raw: unknown, profile: Profile): Draft {
  const cfg = cleanConfig(raw, profile, true), { kept, mine } = (raw ?? {}) as Partial<Draft>, seen = new Set<string>()
  const all = (Array.isArray(mine) ? mine : []).slice(0, SHELF * 2).flatMap((m): Mine[] => { if (!m || typeof m.key !== 'string' || seen.has(m.key)) return []; seen.add(m.key); return [{ key: m.key, own: cleanOwn(m.own, true), look: cleanLook(m.look) }] })
  // Texts that were never typed stay empty, so they follow the profile.
  return { ...cfg, name: typed(raw, 'name'), tagline: typed(raw, 'tagline'), emblem: typed(raw, 'emblem'), login: typed(raw, 'login'), panels: cfg.panels.map(p => ({ ...p, key: newKey() })), kept: kept && typeof kept === 'object' ? kept : {}, mine: all, chosen: cfg.hero === OWN ? typed(raw, 'chosen') || newKey() : '' }
}

/** What GitHub said about a person. `counted` are the languages with private repos counted: only the owner can get them, and only when they want to (`privateToo`). */
export interface Answer { profile: Profile; privateToo?: boolean; counted?: Skill[] }

const page = (login: string): string => `https://github.com/${login}`
/** Puts a person into a draft. */
function fill(x: Snap, { profile, privateToo, counted }: Answer): Snap {
  // The link to your own profile follows your name. At first it belongs to the example.
  const { draft } = x, old = page(draft.login || sampleProfile().login)
  const panels = draft.panels.map(p => (p.kind !== 'links' ? p : { ...p, links: p.links?.length ? p.links.map(l => (l.url === old ? { ...l, url: page(profile.login) } : l)) : [{ icon: 'github', label: 'GitHub', url: page(profile.login) }] }))
  // Not everybody who opens your settings can count your private repos. Then the old percentages stay.
  const skills = privateToo ? counted?.map(s => ({ ...s, share: Math.round(s.share) })) ?? (sameName(draft.login, profile.login) ? draft.skills : undefined) : undefined
  return { profile, loaded: true, draft: { ...draft, login: profile.login, panels, skills } }
}

export type Action =
  | { do: 'edit'; change: (d: Draft) => Draft; tag?: string; at: number }
  | { do: 'undo' }
  /** `was` is the name in the draft when GitHub was asked. */
  | ({ do: 'profile'; was?: string } & Answer)
  | { do: 'open'; draft: Draft }
  | { do: 'fresh' }

/** Typing in one field is one step back, not one for each letter. */
const SAME = 1200
export function reduce(s: State, a: Action): State {
  if (a.do === 'edit') {
    const draft = a.change(s.draft)
    if (draft === s.draft) return s
    const more = !!a.tag && a.tag === s.tag && a.at - s.at < SAME
    return { ...s, draft, past: more ? s.past : [...s.past.slice(-60), snap(s)], tag: a.tag ?? '', at: a.at }
  }
  if (a.do === 'undo') return s.past.length ? { ...s, ...s.past[s.past.length - 1], past: s.past.slice(0, -1), tag: '' } : s
  if (a.do === 'open') {
    // Another file never takes away the characters you made.
    const past = [...s.past.slice(-60), snap(s)], { mine } = shelve(s.draft), again = a.draft.hero === OWN ? mine.find(m => same(m, a.draft)) : undefined, draft = { ...a.draft, mine: [...mine, ...a.draft.mine.filter(m => !mine.some(x => x.key === m.key))], chosen: again?.key ?? a.draft.chosen }
    // Settings without a name become yours. Settings with another name must not show your numbers: the example stays until GitHub answers.
    if (!draft.login && s.loaded) return { ...s, ...fill({ ...snap(s), draft }, { profile: s.profile, privateToo: true, counted: s.draft.skills }), past, tag: '' }
    return { ...s, draft, past, tag: '', ...(!!draft.login && !sameName(draft.login, s.profile.login) && { profile: sampleProfile(), loaded: false }) }
  }
  if (a.do === 'fresh') return first()
  // GitHub can be slow. In the meantime the draft of another person can be on the table, and it must not get these numbers.
  if (a.was !== undefined && !sameName(a.was, s.draft.login)) return s
  // Your name is not a change that you want to take back, so the steps before it get it too.
  return { ...s, ...fill(snap(s), a), past: s.past.map(x => (sameName(x.draft.login, s.draft.login) ? fill(x, a) : x)), tag: '' }
}

/** Characters of other people are not yours before you change them. */
const THEIRS = 'cast:'
const same = (a: Body, b: Pick<Draft, 'own' | 'look'>): boolean => JSON.stringify([a.own, a.look]) === JSON.stringify([b.own, b.look])
/** Puts the character you are now next to your other ones, so it is not lost when you become somebody else. */
export function shelve(d: Draft): Draft {
  if (d.hero !== OWN || !d.own || d.chosen.startsWith(THEIRS)) return d
  const now = { key: d.chosen, own: d.own, look: d.look }
  return { ...d, mine: d.mine.some(m => m.key === now.key) ? d.mine.map(m => (m.key === now.key ? now : m)) : [...d.mine, now] }
}
/** One of the ready characters of this world. */
export function toHero(d: Draft, id: string): Draft {
  const { own: _, ...rest } = shelve(d), { heroes } = getType(d.type), hero = heroes.find(h => h.id === id) ?? heroes[0]
  return { ...rest, hero: hero.id, look: { ...hero.look }, chosen: '' }
}
/** One that people made: you, or somebody else. Without a key it is a new one. */
export const toOwn = (d: Draft, { own, look }: Body, chosen = newKey()): Draft => ({ ...shelve(d), hero: OWN, own, look, chosen })
export const theirs = (id: string): string => THEIRS + id
/** A change to your own character. When you change the character of somebody else, it becomes your copy. */
export function reshape(d: Draft, change: (now: Body) => Partial<Body>): Draft {
  if (d.hero !== OWN || !d.own) return d
  const own = d.own, next = change({ own, look: d.look }), copy = d.chosen.startsWith(THEIRS)
  if ((next.own ?? own) === own && (next.look ?? d.look) === d.look) return d
  // The copy is yours, so the name of the other person goes away. Except when you just wrote your own name.
  const now = next.own ?? own, fresh = copy && now.by === own.by ? { ...now, by: '' } : now
  return { ...d, own: fresh, look: next.look ?? d.look, chosen: copy ? newKey() : d.chosen }
}
export function dropMine(d: Draft, key: string): Draft {
  const now = shelve(d)
  return { ...(d.chosen === key ? toHero(now, '') : now), mine: now.mine.filter(m => m.key !== key) }
}

/** Another world: your words and panels stay. A ready character changes, but one that you made goes with you. */
export function toWorld(d: Draft, type: TypeId): Draft {
  if (d.type === type) return d
  const def = getType(type), kept = { ...d.kept, [d.type]: { hero: d.hero, palette: d.palette, colors: d.colors, look: d.look, chosen: d.chosen } }, back = kept[type]
  const next = { ...d, type, palette: back?.palette ?? def.palettes[0].id, colors: { ...back?.colors }, kept }
  if (d.hero === OWN) return next
  const mine = back?.hero === OWN ? d.mine.find(m => m.key === back.chosen) : undefined, ready = back && back.hero !== OWN ? back : undefined
  return mine ? toOwn(next, mine, mine.key) : { ...next, hero: ready?.hero ?? def.heroes[0].id, look: { ...(ready?.look ?? def.heroes[0].look) } }
}

const PLACE = 'main-character'
export const first = (): State => { const profile = sampleProfile(); return { draft: toDraft({}, profile), past: [], tag: '', at: 0, profile, loaded: false } }

export function restore(): State {
  try {
    const saved = JSON.parse(localStorage.getItem(PLACE) ?? 'null')
    if (!saved) return first()
    const loaded = saved.loaded === true, profile = loaded ? cleanProfile(saved.profile) : sampleProfile()
    return { ...first(), draft: toDraft(saved.draft, profile), profile, loaded }
  } catch { return first() }
}
/** Private windows can refuse storage. The studio works without it. */
export const save = (s: State): void => { try { localStorage.setItem(PLACE, JSON.stringify({ draft: s.draft, profile: s.profile, loaded: s.loaded })) } catch { /* nothing to do */ } }

export const forget = (): void => { try { localStorage.removeItem(PLACE) } catch { /* nothing to do */ } }

export interface Me { helper: boolean; login: string; key: boolean }
/** Only a page on this computer can have the helper. The website does not ask for one: that would be an error in its console. */
const HERE = ['localhost', '127.0.0.1', '[::1]']
/** Asks the helper on this computer who is signed in. */
export async function askMe(): Promise<Me> {
  try {
    const res = HERE.includes(location.hostname) ? await fetch('api/me') : null, me = res?.ok && res.headers.get('content-type')?.includes('json') ? await res.json() : null
    if (me?.helper) return { helper: true, login: String(me.login ?? ''), key: !!me.key }
  } catch { /* no helper */ }
  return { helper: false, login: '', key: false }
}

export async function loadProfile(login: string, who: Me | Promise<Me>, privateToo: boolean): Promise<Answer> {
  const me = await who
  if (!me.helper) return { profile: await fetchProfile(login, { browser: true }), privateToo }
  const answer = await fetch(`api/profile/${encodeURIComponent(login)}${privateToo ? '?private=1' : ''}`).then(r => r.json()).catch(() => ({ problem: 'network', message: 'The studio helper does not answer. Is it still running?' }))
  if (answer.problem) throw new ProfileProblem(answer.problem, answer.message)
  return { profile: cleanProfile(answer.profile), privateToo, ...(Array.isArray(answer.counted) && { counted: answer.counted }) }
}
