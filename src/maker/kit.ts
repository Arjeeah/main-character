/** The pen of the character maker. A part only says its shape and its color. The world decides about ink, shadows and light. */
import { contrast, isHex, mix, tint } from '../core/color.ts'
import { hash } from '../core/rand.ts'
import { at, move, n, path, type Sheet } from '../core/svg.ts'

/** Three tones of one color. `line` is its outline when that is not the normal ink. */
export interface Tone { base: string; dark: string; lite: string; line?: string }
/** Mixes two colors. A printed pattern cannot be mixed: it stays as it is. */
export const blend = (a: string, b: string, t: number): string => (isHex(a) && isHex(b) ? mix(a, b, t) : a)
export const lighter = (a: string, t: number): string => (isHex(a) ? tint(a, t) : a)
export const apart = (a: string, b: string): number => (isHex(a) && isHex(b) ? contrast(a, b) : 21)
export type Role = 'skin' | 'hair' | 'cloth' | 'metal' | 'light'

/** How one world draws. */
export interface Finish {
  ink: string
  /** Width of the outline, and of the lines inside a shape. */
  line: number; thin: number
  tone: (hex: string, role: Role) => Tone
  /** Printed dots over the shadows. */
  print?: string
  /** Real light around neon parts, or only ink and color. */
  glows: boolean
  white: string
  /** Color of the edge light, for worlds that do not use the colors of the character. */
  rim?: string
  font: string
}

export interface Solid {
  /** Width of the edge light. 0 is none. */
  rim?: number
  /** Your own shadow shape. Without it the shape throws one on itself. `false` is no shadow. */
  shadow?: string | false
  /** Drawn inside the shape and never outside of it. */
  inside?: () => void
  /** 1 is the normal outline, 0 is none. */
  line?: number
  fillRule?: 'evenodd'
}

type Attrs = Record<string, string | number | undefined | false>

export class Kit {
  readonly sheet: Sheet
  readonly f: Finish
  /** Colors of the light on the left and on the right edge. An empty text is no light. */
  readonly lights: [string, string]
  /** 1 is the normal outline. */
  readonly weight: number
  private out: string[] = []
  private flipped = false

  constructor(sheet: Sheet, f: Finish, lights: [string, string] = ['', ''], weight = 1) { this.sheet = sheet; this.f = f; this.lights = lights; this.weight = weight }

  add(...svg: string[]): void { this.out.push(...svg) }
  /** Everything drawn since the start, or by `draw`. */
  take(draw?: () => void): string {
    if (!draw) return this.out.join('')
    const before = this.out
    this.out = []; draw()
    const made = this.out.join('')
    this.out = before
    return made
  }
  group(attrs: Attrs, draw: () => void): void { const made = this.take(draw); if (made) this.add(`<g${at(attrs)}>${made}</g>`) }
  /** Draws the right side as given, and the left side as its mirror image. */
  both(draw: (side: 1 | -1) => void): void {
    this.group({ transform: 'scale(-1 1)' }, () => { this.flipped = !this.flipped; draw(-1); this.flipped = !this.flipped })
    draw(1)
  }

  private shape(d: string, rule?: string): [string, string] {
    const key = hash(d + (rule ?? '')).toString(36), id = this.sheet.def('s' + key, i => `<path id="${i}" d="${d}"${rule ? ` fill-rule="${rule}" clip-rule="${rule}"` : ''}/>`)
    return [id, this.sheet.def('k' + key, i => `<clipPath id="${i}"><use href="#${id}"/></clipPath>`)]
  }
  private edge(): string {
    const [a, b] = this.flipped ? [this.lights[1], this.lights[0]] : this.lights, key = `e${hash(a + b).toString(36)}`, stop = (o: number, c: string, z: number) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${z}"/>`
    return `url(#${this.sheet.def(key, i => `<linearGradient id="${i}">${a ? stop(0, a, 1) + stop(0.25, a, 0) : ''}${b ? stop(0.7, b, 0) + stop(1, b, 1) : ''}</linearGradient>`)})`
  }

  /** A shape with an outline, a shadow and light on its edges. */
  solid(d: string, tone: Tone, { rim = 8, shadow, inside, line = 1, fillRule }: Solid = {}): void {
    if (!d) return
    const { f } = this, [id, clip] = this.shape(d, fillRule), ink = tone.line ?? f.ink, wide = f.line * 2 * line * this.weight, use = (a: Attrs) => `<use href="#${id}"${at(a)}/>`
    if (wide) this.add(use({ fill: ink, stroke: ink, 'stroke-width': wide }))
    this.add(`<g clip-path="url(#${clip})">`)
    if (shadow === undefined) this.add(use({ fill: tone.dark }), f.print ? use({ fill: f.print, opacity: 0.32 }) : '', use({ fill: tone.base, transform: `translate(${this.flipped ? 7 : -7} -5)` }))
    else { this.add(use({ fill: tone.base })); if (shadow) this.add(path(shadow, { fill: tone.dark }), f.print ? path(shadow, { fill: f.print, opacity: 0.32 }) : '') }
    inside?.()
    if (rim && (this.lights[0] || this.lights[1])) this.add(use({ fill: 'none', stroke: this.edge(), 'stroke-width': rim, transform: 'translate(0 1.5)' }))
    this.add('</g>')
  }
  /** A line that is drawn more than once. Long ones are written down once and used again, so the file stays small. */
  private trace(d: string): (a: Attrs) => string {
    if (d.length < 240) return a => path(d, a)
    const [id] = this.shape(d)
    return a => `<use href="#${id}"${at(a)}/>`
  }
  /** Color without an outline. */
  flat(d: string, fill: string, opacity?: number): void { if (d && fill !== 'none') this.add(path(d, { fill, opacity })) }
  /** A drawn line. `w` = 1 is the normal width of the lines inside a shape. */
  line(d: string, w = 1, color = this.f.ink, opacity?: number): void { if (d) this.add(path(d, { fill: 'none', stroke: color, 'stroke-width': this.f.thin * w * this.weight, opacity })) }
  /** A cord: a thick line with an outline. */
  tube(d: string, tone: Tone, w: number): void {
    const draw = this.trace(d), s = (color: string, width: number, opacity?: number) => draw({ fill: 'none', stroke: color, 'stroke-width': width, opacity })
    this.add(s(tone.line ?? this.f.ink, w + this.f.line * 2 * this.weight), s(tone.dark, w), `<g transform="translate(${this.flipped ? 1.5 : -1.5} -1)">${s(tone.base, w * 0.72)}</g>`)
  }
  /** A tube of light. */
  neon(d: string, tone: Tone, w: number, strength = 1): void {
    const draw = this.trace(d), s = (color: string, width: number, opacity?: number) => draw({ stroke: color, 'stroke-width': width, 'stroke-opacity': opacity })
    this.add('<g fill="none">', ...(this.f.glows ? [s(tone.base, w * 4.6, 0.1 * strength), s(tone.base, w * 2.6, 0.2 * strength), s(tone.base, w)] : [s(tone.line ?? this.f.ink, w + this.f.line * 1.8 * this.weight), s(tone.base, w)]), s(tone.lite, w * 0.36), '</g>')
  }
  /** Soft light around a point. */
  halo(x: number, y: number, rx: number, ry: number, color: string, strength: number): void {
    if (!this.f.glows) return
    const id = this.sheet.def(`h${hash(color + strength).toString(36)}`, i => `<radialGradient id="${i}"><stop offset="0" stop-color="${color}" stop-opacity="${strength}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`)
    this.add(`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="url(#${id})"/>`)
  }
  /** Moves, sizes and turns what `draw` draws. */
  put(x: number, y: number, scale: number, turn: number, draw: () => void): void { this.group({ transform: move(x, y, scale, turn) }, draw) }
}

/** A path that is the same on both sides. Give the right half from top to bottom: a start and curves of six numbers. */
export function sym(start: [number, number], ...curves: number[][]): string {
  const pts: [number, number][] = [start], ends = curves.map(c => { const [a, b, d, e, x, y] = c; pts.push([a, b], [d, e], [x, y]); return c })
  const right = ends.map(c => `C${c.map(n).join(' ')}`).join(''), back = pts.slice(0, -1).reverse(), last = pts[pts.length - 1]
  let left = last[0] ? `L${n(-last[0])} ${n(last[1])}` : ''
  for (let i = 0; i < back.length; i += 3) left += `C${back.slice(i, i + 3).map(([x, y]) => `${n(-x)} ${n(y)}`).join(' ')}`
  return `M${n(start[0])} ${n(start[1])}${right}${left}z`
}
