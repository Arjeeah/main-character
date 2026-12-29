/** Your own drawings on a character: shapes with a place, a color and a little life. They work in every world, like the other parts. */
import { isHex } from '../core/color.ts'
import { path } from '../core/svg.ts'
import type { Tone } from './kit.ts'
import type { Rig, Tones } from './rig.ts'
import { boxOf, grow, mapPath, readPath, shift, spin, times, writePath, type Box, type Matrix } from './shape.ts'

/** Where a drawing sits. It moves with the head or with the body. */
export const PLACES = { back: 'Behind the body', nape: 'Behind the head', body: 'On the clothes', skin: 'On the skin', head: 'Over the hair', front: 'In front of all' } as const
export type Place = keyof typeof PLACES
/** How it is drawn. */
export const STYLES = { shaded: 'With a shadow', flat: 'Flat', line: 'Only a line', light: 'Light' } as const
export type Style = keyof typeof STYLES
export const MOVES = { still: 'Still', sway: 'Swings', float: 'Floats', pulse: 'Glows', spin: 'Turns', blink: 'Blinks' } as const
export type Move = keyof typeof MOVES
/** Colors that follow the character. If you change its suit, a drawing in the color of the suit changes too. */
export const ROLES = { skin: 'Skin', hair: 'Hair', suit: 'Main color', armor: 'Second color', cloth: 'Scarf and cape', metal: 'Metal', hat: 'Hat', glow: 'Light', white: 'White' } as const
export type RoleId = keyof typeof ROLES

export interface Shape {
  /** SVG path data around 0, 0. */
  d: string
  /** A hex color, or the name of a color of the character. */
  color: string
  style: Style
  /** Outline: 1 is the normal one, 0 is none. For a line and for light it is the thickness. */
  line: number
}
/** One drawing: a few shapes that move, turn and grow together. */
export interface Layer {
  name: string
  shapes: Shape[]
  on: Place
  /** Also on the other side. */
  both: boolean
  move: Move
  x: number
  y: number
  /** In percent. */
  size: number
  turn: number
  /** The lines get thicker when the drawing gets bigger, like in a logo. If not, they always fit the lines of the character. */
  grow: boolean
}

/** How wide a line of 1 is in a drawing with `grow`. */
export const LINE_UNIT = 4.8
export const LAYERS = { most: 24, shapes: 60, d: 6000, all: 40_000, far: 420, name: 24, line: 12 } as const
/** Ready shapes to start with. Each is about 100 wide. */
export const SHAPES: Record<string, { name: string; d: string }> = {
  circle: { name: 'Circle', d: 'M-50 0a50 50 0 1 0 100 0 50 50 0 1 0-100 0z' }, square: { name: 'Square', d: 'M-44-44H44V44H-44z' }, triangle: { name: 'Triangle', d: 'M0-50 50 40H-50z' },
  star: { name: 'Star', d: 'M0-52 15-17 53-14 24 11 33 48 0 28-33 48-24 11-53-14-15-17z' }, heart: { name: 'Heart', d: 'M0 48C-60 8-54-42-21-42-9-42 0-30 0-22 0-30 9-42 21-42 54-42 60 8 0 48z' }, drop: { name: 'Drop', d: 'M0-56C16-26 36-6 36 18 36 40 20 54 0 54S-36 40-36 18C-36-6-16-26 0-56z' },
  bolt: { name: 'Lightning', d: 'M12-58-34 10H-4L-14 58 36-14H4z' }, leaf: { name: 'Leaf', d: 'M0 54C-44 30-44-22 0-56 44-22 44 30 0 54z' }, moon: { name: 'Moon', d: 'M18-50C-24-54-52-22-48 12-44 46-8 60 24 46-8 40-22 16-18-8-15-28 0-42 18-50z' },
  horn: { name: 'Horn', d: 'M-28 48C-34 6-14-34 34-56 24-20 28 18 30 44 12 54-12 56-28 48z' }, ear: { name: 'Ear', d: 'M-40 44C-34-8-16-40 6-58 32-34 44 4 42 40 18 52-16 54-40 44z' }, wing: { name: 'Wing', d: 'M-52 34C-36-22 4-54 58-52 50-38 44-30 34-24 44-22 48-20 52-16 40-4 28 2 16 4 24 8 28 12 30 16 6 32-24 38-52 34z' },
  gem: { name: 'Gem', d: 'M-28-36H28L52-8 0 50-52-8z' }, flame: { name: 'Flame', d: 'M4-60C10-34 40-22 38 14 36 40 18 54 0 54S-38 40-38 12C-38-6-28-16-22-28-18-18-14-14-8-12-12-30-6-48 4-60z' }, spike: { name: 'Spike', d: 'M0-58 20 46C8 54-8 54-20 46z' },
  ring: { name: 'Ring', d: 'M-50 0a50 50 0 1 0 100 0 50 50 0 1 0-100 0zM-30 0a30 30 0 1 1 60 0 30 30 0 1 1-60 0z' }, cross: { name: 'Plus', d: 'M-16-50H16V-16H50V16H16V50H-16V16H-50V-16H-16z' }, wave: { name: 'Wave', d: 'M-60 10C-44-22-24-22-8 0S28 24 60-10' },
}

const inside = (v: unknown, low: number, high: number, or: number): number => { const x = Number(v); return v !== null && v !== '' && Number.isFinite(x) ? Math.min(high, Math.max(low, Math.round(x * 10) / 10)) : or }
const known = <T extends string>(v: unknown, list: Record<T, unknown>, or: T): T => (typeof v === 'string' && Object.hasOwn(list, v) ? (v as T) : or)
/** Path data around its own middle, and where that middle was. */
export function centered(d: string): { d: string; x: number; y: number } {
  const segs = readPath(d), b = boxOf(segs), x = b.x + b.w / 2, y = b.y + b.h / 2
  return { d: writePath(mapPath(segs, (a, c) => [a - x, c - y])), x, y }
}

/** Anything can come in. Only safe drawings come out, and never so many that a picture gets heavy. */
export function cleanLayers(raw: unknown): Layer[] {
  let all = 0
  return (Array.isArray(raw) ? raw : []).slice(0, LAYERS.most).flatMap((r): Layer[] => {
    if (!r || typeof r !== 'object') return []
    const shapes = (Array.isArray(r.shapes) ? r.shapes : []).slice(0, LAYERS.shapes).flatMap((s: Record<string, unknown> | null): Shape[] => {
      if (!s || typeof s !== 'object' || typeof s.d !== 'string' || s.d.length > LAYERS.d * 3) return []
      const d = writePath(mapPath(readPath(s.d), (x, y) => [Math.min(2000, Math.max(-2000, x)), Math.min(2000, Math.max(-2000, y))]))
      if (!d || d.length > LAYERS.d || all + d.length > LAYERS.all) return []
      all += d.length
      return [{ d, color: isHex(s.color) ? s.color.toLowerCase() : known(s.color, ROLES, 'cloth'), style: known(s.style, STYLES, 'shaded'), line: inside(s.line, 0, LAYERS.line, 1) }]
    })
    if (!shapes.length) return []
    return [{
      name: typeof r.name === 'string' ? r.name.replace(/\s+/g, ' ').trim().slice(0, LAYERS.name) : '', shapes, on: known(r.on, PLACES, 'head'), both: r.both === true, move: known(r.move, MOVES, 'still'), x: inside(r.x, -LAYERS.far, LAYERS.far, 0), y: inside(r.y, -LAYERS.far, LAYERS.far, 0), size: inside(r.size, 5, 600, 100), turn: inside(r.turn, -180, 180, 0), grow: r.grow === true,
    }]
  })
}

/** The box around a drawing, in its own space. */
export const boxOfLayer = (x: Layer): Box => boxOf(x.shapes.flatMap(s => readPath(s.d)))
/** From the space of a drawing to its place on the character. */
export const matrixOf = (x: Pick<Layer, 'x' | 'y' | 'size' | 'turn'>): Matrix => times(shift(x.x, x.y), times(spin(x.turn), grow(x.size / 100)))

const LIFE: Record<Exclude<Move, 'still'>, [string, string]> = {
  sway: ['0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}', '3.4s ease-in-out infinite'], float: ['50%{transform:translateY(-12px)}', '3s ease-in-out infinite'], pulse: ['50%{opacity:.35}', '2.4s ease-in-out infinite'],
  spin: ['to{transform:rotate(360deg)}', '14s linear infinite'], blink: ['0%,90%,100%{transform:scaleY(1)}95%{transform:scaleY(.08)}', '4.6s ease-in infinite'],
}
const toneOf = (r: Rig, x: Shape): Tone => (isHex(x.color) ? r.tone(x.color, x.style === 'light' ? 'light' : 'cloth') : (r.t[x.color as keyof Tones] as Tone))

/** Draws the layers of one place. */
export function layers(r: Rig, on: Place): void {
  for (const x of r.own) {
    if (x.on !== on) continue
    const life = x.move === 'still' ? undefined : r.sheet.anim(`own${x.move}`, ...LIFE[x.move], x.move !== 'spin', 'transform-origin:0 0'), k = x.grow ? 1 : x.size / 100
    const one = () => r.put(x.x, x.y, x.size / 100, x.turn, () => r.group({ class: life }, () => x.shapes.forEach(s => {
      const tone = toneOf(r, s)
      if (s.style === 'line' && x.grow) r.add(path(s.d, { fill: 'none', stroke: tone.base, 'stroke-width': Math.max(0.2, s.line) * LINE_UNIT }))
      else if (s.style === 'line') r.line(s.d, (Math.max(0.2, s.line) * 1.6) / k, tone.base)
      else if (s.style === 'light') r.group({ 'stroke-linecap': 'round' }, () => r.neon(s.d, tone, (Math.max(0.2, s.line) * 8) / k))
      else r.solid(s.d, tone, { line: s.line / k, rim: s.style === 'flat' ? 0 : 7 / k, shadow: s.style === 'flat' ? false : undefined, fillRule: 'evenodd' })
    })))
    if (x.both) r.both(one); else one()
  }
}
