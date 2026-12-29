/** A character of your own: its look, its story and its drawings. One small file that can be opened, sent and shared. */
import { cleanLogin } from '../core/clean.ts'
import { isHex } from '../core/color.ts'
import { hash, type Rand } from '../core/rand.ts'
import { HAIR, SKIN } from '../types/shared/parts.ts'
import { COVERS } from './hats.ts'
import { cleanLayers, type Layer } from './layers.ts'
import { BLANK, GROUPS, OWN_OPTIONS } from './look.ts'

/** What a character says about itself. */
export interface Own {
  name: string
  /** The name on Arabic pages. */
  ar: string
  role: string
  line: string
  /** GitHub name of the person who made it. */
  by: string
  /** Drawings of your own on the character. */
  layers: Layer[]
}
export interface Character extends Own { id: string; look: Record<string, string> }

export const OWN_MAX = { name: 28, role: 48, line: 90 } as const
export const NEW_NAME = 'My character'

/** A complete look. Unknown parts, colors and numbers become the ones of the plain person. */
export function cleanLook(raw: unknown): Record<string, string> {
  const given = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}, look = { ...BLANK }
  for (const o of OWN_OPTIONS) {
    const v = given[o.id]
    if (o.kind === 'color') { if (isHex(v)) look[o.id] = v.toLowerCase() }
    else if (o.kind === 'choice') { if (o.choices!.some(c => c.id === v)) look[o.id] = v as string }
    else { const x = typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN; if (Number.isFinite(x)) look[o.id] = String(Math.min(o.max!, Math.max(o.min!, Math.round(x)))) }
  }
  return look
}

/** `typed` is for the studio: texts stay as they are typed. */
export function cleanOwn(raw: unknown, typed = false): Own {
  const r = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  const say = (v: unknown, max: number): string => (typeof v !== 'string' ? '' : typed ? v.slice(0, max) : v.replace(/\s+/g, ' ').trim().slice(0, max)), name = say(r.name, OWN_MAX.name)
  return { name: name || (typed ? '' : NEW_NAME), ar: say(r.ar, OWN_MAX.name), role: say(r.role, OWN_MAX.role), line: say(r.line, OWN_MAX.line), by: cleanLogin(r.by), layers: cleanLayers(r.layers) }
}

/** A name for the file. Names without Latin letters get a number, so two of them never meet. */
export const slug = (name: string): string => name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z\d]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-$/, '') || `character-${hash(name).toString(36)}`
export const cleanCharacter = (raw: unknown, id = ''): Character => { const own = cleanOwn(raw); return { id: id || slug(own.name), ...own, look: cleanLook((raw as Record<string, unknown> | null)?.look) } }

/** The file: only what is different from the plain person, so people can read and review it. */
export function characterFile({ name, ar, role, line, by, look, layers }: Omit<Character, 'id'>): string {
  const own = Object.fromEntries(OWN_OPTIONS.filter(o => look[o.id] !== undefined && look[o.id] !== BLANK[o.id]).map(o => [o.id, o.kind === 'range' ? Number(look[o.id]) : look[o.id]]))
  return `${JSON.stringify({ name, ar, role, line, by, look: own, ...(layers.length && { layers }) }, null, 2)}\n`
}

/** Colors that look good together: clothes, second color, cloth, light. */
const SETS = [
  ['#1d2a50', '#e9e4d6', '#e5352b', '#ffc53d'], ['#17181e', '#434754', '#8f2a22', '#ff5a3c'], ['#5a3a99', '#1d2a50', '#ff7ab8', '#4ee28a'], ['#e9e4d6', '#17181e', '#14a89f', '#2fd6e0'], ['#2f6b46', '#e9e4d6', '#f7961e', '#c8f542'], ['#8f2a22', '#17181e', '#ffd12e', '#ffc53d'],
  ['#14a89f', '#17324a', '#ffd12e', '#ffffff'], ['#f7961e', '#1d2a50', '#ffffff', '#4f8dff'], ['#ff7ab8', '#5a3a99', '#2bb3dd', '#ff3d8a'], ['#3b4a6b', '#c9d2e3', '#e5352b', '#ff5a3c'], ['#c9b38a', '#5a4632', '#2f6b8f', '#ffc53d'], ['#22242c', '#ffffff', '#b86bff', '#b86bff'],
] as const
const FUR: Record<string, string[]> = { cat: ['#f3a34a', '#d8dbe4', '#4a4d5e', '#17171d', '#e8d3b0'], fox: ['#e8803a', '#e8b46a', '#d8dbe4', '#4a4d5e'], bear: ['#8a5533', '#5a3a28', '#e9e4d6', '#17171d'], bunny: ['#f7f4ec', '#d8c3a8', '#b9bcc4'], bird: ['#8a5533', '#6fb7ff', '#4a4d5e', '#e5c07a'], dragon: ['#8fd36a', '#e5352b', '#6fb7ff', '#5a3a99'], alien: ['#8fd36a', '#6fb7ff', '#b79cff'], robot: ['#8d93a6', '#d3d8e2', '#2f6fd0', '#ffd12e'], ghost: ['#ffffff', '#d9e6ff'], skull: ['#f4efe0'], shadow: ['#17120f'] }

/** A character nobody has seen before. The same `r` always makes the same one. */
export function surprise(r: Rand): Record<string, string> {
  const ids = Object.fromEntries(OWN_OPTIONS.map(o => [o.id, (o.choices ?? []).map(c => c.id)])), look: Record<string, string> = { ...BLANK }
  /** One of the list, or the first one: "nothing", or the normal one. */
  const maybe = (id: string, chance: number, not: string[] = []): string => { const [plain, ...rest] = ids[id].filter(x => !not.includes(x)); return (look[id] = r.chance(chance) ? r.pick(rest) : plain) }
  const slide = (id: string, by: number) => { const o = OWN_OPTIONS.find(x => x.id === id)!; look[id] = String(Math.min(o.max!, Math.max(o.min!, Math.round(Number(BLANK[id]) + r.between(-by, by))))) }
  const [suit, armor, cloth, glow] = r.pick(SETS), who = maybe('who', 0.42, ['none']), hairy = who === 'human' || who === 'alien' || who === 'robot'
  Object.assign(look, { suit, armor, cloth, glow, metal: r.pick(['#8d93a6', '#434754', '#d3d8e2', '#d9a83a']), skin: r.pick(who === 'human' ? SKIN : FUR[who] ?? SKIN), eye: r.pick(['#3f7fe0', '#22a6a1', '#4faa54', '#e2992b', '#8a4fd0', '#5a4a44', '#17120f']) })
  look.hairc = r.pick(HAIR); look.tips = r.chance(0.3) ? r.pick([...HAIR, glow]) : look.hairc
  look.hair = hairy ? r.pick(ids.hair.filter(x => x !== 'none')) : 'none'
  look.hatc = r.pick([cloth, suit, armor, cloth]); maybe('hat', 0.38)
  look.face = r.pick(ids.face); look.eyes = who === 'shadow' || who === 'skull' ? 'blaze' : r.chance(0.72) ? r.pick(['bright', 'small', 'sharp', 'sleepy', 'cat', 'dots', 'round']) : r.pick(ids.eyes)
  look.brows = r.pick(ids.brows); look.lashes = r.pick(ids.lashes); look.mouth = r.pick(ids.mouth); look.nose = r.pick(ids.nose.filter(x => x !== 'none'))
  maybe('ears', 0.12, ['none']); maybe('marks', 0.28); maybe('glasses', 0.26); if (who === 'human' && !COVERS.has(look.hat)) maybe('beard', 0.2)
  if (look.beard === 'none') maybe('mask', 0.14)
  look.outfit = r.pick(ids.outfit.filter(x => x !== 'none')); maybe('pattern', 0.3); maybe('neck', 0.42); maybe('badge', 0.62); look.arms = r.pick(ids.arms); maybe('hands', 0.4)
  maybe('hold', 0.36); maybe('behind', 0.34); maybe('sign', 0.3); maybe('effect', 0.3); maybe('friend', 0.28); look.friendc = r.pick(OWN_OPTIONS.find(o => o.id === 'friendc')!.swatches!)
  look.light = r.chance(0.4) ? r.pick(['left', 'right', 'both']) : 'none'; look.lighta = r.pick(['#ff5a3c', '#ff3d8a', '#4f8dff', '#b86bff']); look.lightb = glow
  for (const [id, by] of [['headsize', 7], ['headwide', 6], ['tilt', 5], ['shoulders', 9], ['jaw', 8], ['chin', 8], ['eyesize', 14], ['eyegap', 4], ['eyetilt', 6], ['browy', 4], ['browtilt', 9], ['browfat', 30], ['mouthw', 16], ['nosesize', 24], ['hairsize', 8], ['earsize', 16]] as const) slide(id, by)
  return cleanLook(look)
}
/** Changes only one group of parts. */
export const surpriseGroup = (look: Record<string, string>, group: string, r: Rand): Record<string, string> => { const fresh = surprise(r); return { ...look, ...Object.fromEntries((GROUPS.find(g => g.id === group)?.options ?? []).map(o => [o.id, fresh[o.id]])) } }
