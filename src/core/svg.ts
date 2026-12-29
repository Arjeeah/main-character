/** Small helpers for writing SVG, and the Sheet that one picture is drawn on. */

export type Motion = 'full' | 'calm' | 'off'

/** One decimal is enough for a README and keeps files small. */
export const n = (v: number): string => String(Math.round(v * 10) / 10 || 0)

// Characters that are not allowed in XML at all, even when escaped.
const ILLEGAL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]|[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g
const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

/** Makes any user text safe inside SVG, HTML and attributes. */
export const esc = (s: string): string => s.replace(ILLEGAL, '').replace(/[&<>"']/g, c => ENTITIES[c])

type Attrs = Record<string, string | number | undefined | false>
/** `{fill:'red', x: 1.234}` becomes ` fill="red" x="1.2"`. Empty values are left out. */
export const at = (a: Attrs): string =>
  Object.entries(a).map(([k, v]) => (v === undefined || v === false || v === '' ? '' : ` ${k}="${typeof v === 'number' ? n(v) : v}"`)).join('')

export const g = (attrs: Attrs, ...inside: string[]): string => `<g${at(attrs)}>${inside.join('')}</g>`
export const path = (d: string, attrs: Attrs = {}): string => `<path d="${d}"${at(attrs)}/>`
export const rect = (x: number, y: number, w: number, h: number, attrs: Attrs = {}): string =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0, w))}" height="${n(Math.max(0, h))}"${at(attrs)}/>`
export const circle = (x: number, y: number, r: number, attrs: Attrs = {}): string => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}"${at(attrs)}/>`
export const ellipse = (x: number, y: number, rx: number, ry: number, attrs: Attrs = {}): string =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}"${at(attrs)}/>`
export const move = (x: number, y: number, scale = 1, turn = 0): string =>
  `translate(${n(x)} ${n(y)})${turn ? ` rotate(${n(turn)})` : ''}${scale !== 1 ? ` scale(${Math.round(scale * 1000) / 1000})` : ''}`

/** One picture: it collects shared shapes, letters and motion while panels draw on it. */
export class Sheet {
  readonly w: number
  readonly h: number
  readonly motion: Motion
  private defs = new Map<string, string>()
  private css = new Map<string, string>()
  private count = 0

  constructor(w: number, h: number, motion: Motion = 'full') {
    this.w = w; this.h = h; this.motion = motion
  }

  /** Adds something to <defs> once. Returns its id. */
  def(id: string, make: (id: string) => string): string {
    if (!this.defs.has(id)) this.defs.set(id, make(id))
    return id
  }

  /** A fresh id, for clips and gradients used in one place. */
  id(prefix = 'i'): string { return prefix + (this.count++).toString(36) }

  clip(shape: string): string {
    const id = this.id('c')
    this.defs.set(id, `<clipPath id="${id}">${shape}</clipPath>`)
    return `url(#${id})`
  }

  mask(inside: string): string {
    const id = this.id('m')
    this.defs.set(id, `<mask id="${id}">${inside}</mask>`)
    return `url(#${id})`
  }

  /** Straight gradient. Stops are [place, color, opacity?]. */
  fade(stops: [number, string, number?][], x1 = 0, y1 = 0, x2 = 0, y2 = 1): string {
    const id = this.id('f')
    this.defs.set(id, `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stopList(stops)}</linearGradient>`)
    return `url(#${id})`
  }

  /** Round gradient. */
  glow(stops: [number, string, number?][], cx = 0.5, cy = 0.5, r = 0.5): string {
    const id = this.id('r')
    this.defs.set(id, `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stopList(stops)}</radialGradient>`)
    return `url(#${id})`
  }

  /** Printed dots, as in old comics and manga. */
  tone(color: string, step: number, r: number, turn = 45): string {
    const id = `t${step}_${n(r)}_${turn}_${color.replace(/\W/g, '')}`.replace(/\./g, '-')
    this.def(id, i => `<pattern id="${i}" width="${step}" height="${step}" patternUnits="userSpaceOnUse" patternTransform="rotate(${turn})"><circle cx="${step / 2}" cy="${step / 2}" r="${n(r)}" fill="${color}"/></pattern>`)
    return `url(#${id})`
  }

  /**
   * Adds motion and returns the class name to use.
   * `gentle` motion also runs in calm mode. Loud motion (shakes, flashes, bounces) only runs in full mode.
   */
  anim(name: string, frames: string, how: string, gentle = false, extra = ''): string {
    if (this.motion === 'off' || (this.motion === 'calm' && !gentle)) return ''
    this.css.set(name, `@keyframes ${name}{${frames}}.${name}{animation:${name} ${how};${extra}}`)
    return name
  }

  render(body: string, title: string, desc = ''): string {
    const motionOff = this.css.size ? '@media (prefers-reduced-motion:reduce){*{animation:none!important}}' : ''
    const style = this.css.size ? `<style>${[...this.css.values()].join('')}${motionOff}</style>` : ''
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(this.w)} ${n(this.h)}" width="${n(this.w)}" height="${n(this.h)}" role="img" aria-labelledby="t${desc ? ' d' : ''}">`
      + `<title id="t">${esc(title)}</title>${desc ? `<desc id="d">${esc(desc)}</desc>` : ''}`
      + (this.defs.size ? `<defs>${[...this.defs.values()].join('')}</defs>` : '') + style + body + '</svg>'
  }
}

const stopList = (stops: [number, string, number?][]) =>
  stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('')
