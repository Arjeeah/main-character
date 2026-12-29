/** Anime building blocks: painted skies, clouds, power lines, towns, light and windows. */
import { circle, g, move, n, path, rect } from '../../core/svg.ts'
import { dot, roundRect } from '../../core/pen.ts'
import { mix } from '../../core/color.ts'
import { write, type Ink } from '../../core/letter.ts'
import type { Ctx } from '../../core/model.ts'
import type { Rand } from '../../core/rand.ts'

/** A picture with round corners. Everything inside is cut to its shape. */
export function still(c: Ctx, x: number, y: number, w: number, h: number, ...inside: string[]): string {
  return g({ 'clip-path': c.sheet.clip(`<path d="${roundRect(x, y, w, h, 14)}"/>`) }, ...inside)
}

export function sky(c: Ctx, w: number, h: number, o: { sun?: [number, number, number]; night?: boolean } = {}): string {
  const k = c.c, [a, b, d] = o.night ? [k.n1, k.n2, k.n3] : [k.sky1, k.sky2, k.sky3]
  const sun = o.sun ? circle(o.sun[0], o.sun[1], o.sun[2] * 4.4, { fill: c.sheet.glow([[0, k.sun, 0.9], [0.24, k.sun, 0.42], [1, k.sun, 0]]) }) + circle(o.sun[0], o.sun[1], o.sun[2], { fill: k.sun }) : ''
  return rect(0, 0, w, h, { fill: c.sheet.fade([[0, a], [0.55, b], [1, d]]) }) + sun
}

/** One big summer cloud with a flat bottom. (x, y) is the left end of the bottom. */
export function cloudShape(x: number, y: number, w: number, h: number, r: Rand): string {
  const count = Math.max(5, Math.round(w / 46)), pts: [number, number][] = []
  for (let i = 0; i <= count; i++) { const t = i / count; pts.push([x + w * t, y - h * Math.pow(Math.sin(Math.PI * Math.min(0.97, Math.max(0.03, t * r.between(0.96, 1.04)))), 0.8) * r.between(0.72, 1.06)]) }
  pts[0][1] = pts[count][1] = y
  return `M${n(x)} ${n(y)}` + pts.slice(1).map((p, i) => { const q = pts[i], size = Math.hypot(p[0] - q[0], p[1] - q[1]) * r.between(0.52, 0.62); return `A${n(size)} ${n(size)} 0 0 1 ${n(p[0])} ${n(p[1])}` }).join('') + `Q${n(x + w * 0.5)} ${n(y + h * 0.1)} ${n(x)} ${n(y)}z`
}
export function cloud(c: Ctx, x: number, y: number, w: number, h: number, speed = ''): string {
  const k = c.c, r = c.rnd, body = cloudShape(x, y, w, h, r), light = cloudShape(x + w * 0.05, y - h * 0.2, w * 0.86, h * 0.86, r), clip = c.sheet.clip(`<path d="${body}"/>`)
  return g({ class: speed }, path(body, { fill: k.shade }), g({ 'clip-path': clip }, path(light, { fill: k.cloud }), rect(x, y - h * 0.34, w, h * 0.5, { fill: c.sheet.fade([[0, k.shade, 0], [1, k.shade]]), opacity: 0.8 })))
}
export const drift = (c: Ctx, name: string, px: number, time: number): string => c.sheet.anim(name, `50%{transform:translateX(${px}px)}`, `${time}s ease-in-out infinite`, true)

/** Roofs and windows far away. */
export function town(c: Ctx, w: number, y: number, h: number, fill: string, light = ''): string {
  let d = `M-10 ${n(y + h)}`, on = '', x = -10
  while (x < w + 10) {
    const bw = c.rnd.between(34, 78), top = y + h * c.rnd.between(0.1, 0.62), kind = c.rnd.int(0, 2)
    d += kind === 0 ? `V${n(top)}l${n(bw / 2)} ${n(-h * 0.2)} ${n(bw / 2)} ${n(h * 0.2)}` : kind === 1 ? `V${n(top)}h${n(bw * 0.7)}v${n(-h * 0.12)}h${n(bw * 0.12)}v${n(h * 0.12)}h${n(bw * 0.18)}` : `V${n(top)}h${n(bw)}`
    if (light) for (let q = x + 8; q < x + bw - 8; q += 13) for (let e = top + 9; e < y + h - 6; e += 13) if (c.rnd.chance(0.32)) on += `M${n(q)} ${n(e)}h5v6h-5z`
    x += bw
  }
  return path(`${d}V${n(y + h)}z`, { fill }) + (on ? path(on, { fill: light }) : '')
}

/** The pole and wires of every anime street. */
export function wires(x: number, y: number, h: number, w: number, fill: string, left = true): string {
  const side = left ? -1 : 1, far = left ? -20 : w + 20
  const wire = [0, 18, 50, 68].map((dy, i) => `M${n(x + side * (i % 2 ? 8 : 34))} ${n(y + dy)}Q${n((x + far) / 2)} ${n(y + dy + 62)} ${far} ${n(y + dy - 34)}`).join('') + [0, 18, 50].map((dy, i) => `M${n(x - side * (i % 2 ? 8 : 34))} ${n(y + dy)}Q${n(x - side * 160)} ${n(y + dy + 40)} ${n(x - side * 420)} ${n(y + dy - 6)}`).join('')
  return path(wire, { fill: 'none', stroke: fill, 'stroke-width': 1.7 }) + path(`M${n(x - 4)} ${n(y - 22)}h8l3 ${n(h)}h-14zM${n(x - 42)} ${n(y)}h84v6h-84zM${n(x - 42)} ${n(y + 50)}h84v6h-84zM${n(x - 38)} ${n(y - 9)}h6v10h-6zM${n(x + 32)} ${n(y - 9)}h6v10h-6zM${n(x - 38)} ${n(y + 41)}h6v10h-6zM${n(x + 32)} ${n(y + 41)}h6v10h-6zM${n(x + 5)} ${n(y + 72)}h15v26h-15z`, { fill })
}

/** One falling petal for every day with work. Busy days have bigger petals. */
export function petals(c: Ctx, w: number, h: number, keep: (x: number, y: number) => boolean = () => true): string {
  const { s, rnd } = c, top = Math.max(1, s.best.count), sets = ['', '', '']
  s.days.forEach((v, i) => {
    if (!v) return
    const x = rnd.between(6, w - 6), y = rnd.between(6, h - 6), size = 2 + 7.5 * Math.sqrt(v / top), a = rnd.between(0, 6.283), [ux, uy] = [Math.cos(a) * size, Math.sin(a) * size]
    if (!keep(x, y)) return
    sets[i % 3] += `M${n(x)} ${n(y)}q${n(ux * 0.5 - uy * 0.62)} ${n(uy * 0.5 + ux * 0.62)} ${n(ux)} ${n(uy)}q${n(-ux * 0.5 + uy * 0.62)} ${n(-uy * 0.5 - ux * 0.62)} ${n(-ux)} ${n(-uy)}z`
  })
  return sets.map((d, i) => path(d, { fill: i === 1 ? mix(c.c.petal, '#ffffff', 0.5) : c.c.petal, opacity: 0.92, class: c.sheet.anim(`fall${i}`, `50%{transform:translate(${[-14, 10, -8][i]}px,${[16, 20, 12][i]}px)}`, `${[9, 12, 15][i]}s ease-in-out infinite`, true) })).join('')
}

/** White letters with a soft dark edge, so they read on any sky. */
export const glowText = (c: Ctx, text: string, ink: Ink, edge = c.c.deep): string =>
  g({ opacity: 0.32 }, write(c.sheet, text, { ...ink, y: ink.y + Math.max(2, ink.size * 0.05), fill: edge, stroke: edge, width: Math.max(3, ink.size * 0.1) })) + write(c.sheet, text, ink)

/** Letters under each other, as on a film poster. */
export const upright = (c: Ctx, text: string, x: number, y: number, size: number, fill: string, font = 'mincho', edge?: string): string =>
  Array.from(text).map((t, i) => write(c.sheet, t, { font, size, x, y: y + i * size * 1.12, anchor: 'middle', fill, ...(edge ? { stroke: edge, width: size * 0.18 } : {}) })).join('')

/** Glass window of a game: dark, with a thin light line and bright corners. */
export function glass(c: Ctx, x: number, y: number, w: number, h: number, o: { opacity?: number } = {}): string {
  const k = c.c, e = 20
  return path(roundRect(x, y, w, h, 12), { fill: k.panel, 'fill-opacity': o.opacity ?? 0.86, stroke: k.accent, 'stroke-width': 2, 'stroke-opacity': 0.55 }) + path(roundRect(x + 6, y + 6, w - 12, h - 12, 8), { fill: 'none', stroke: '#fff', 'stroke-opacity': 0.16, 'stroke-width': 1.4 })
    + path(`M${n(x)} ${n(y + e)}V${n(y + 12)}q0-12 12-12h${e - 12}M${n(x + w - e)} ${n(y)}h${e - 12}q12 0 12 12v${e - 12}M${n(x + w)} ${n(y + h - e)}v${e - 12}q0 12-12 12h-${e - 12}M${n(x + e)} ${n(y + h)}h-${e - 12}q-12 0-12-12v-${e - 12}`, { fill: 'none', stroke: k.gold, 'stroke-width': 3.6, 'stroke-linecap': 'round' })
}
export const sparkle = (x: number, y: number, r: number): string => `M${n(x)} ${n(y - r)}Q${n(x + r * 0.14)} ${n(y - r * 0.14)} ${n(x + r)} ${n(y)}Q${n(x + r * 0.14)} ${n(y + r * 0.14)} ${n(x)} ${n(y + r)}Q${n(x - r * 0.14)} ${n(y + r * 0.14)} ${n(x - r)} ${n(y)}Q${n(x - r * 0.14)} ${n(y - r * 0.14)} ${n(x)} ${n(y - r)}z`
export const dust = (r: Rand, count: number, x: number, y: number, w: number, h: number, size = 1.6): string => Array.from({ length: count }, () => dot(x + r.next() * w, y + r.next() * h, r.between(0.6, size))).join('')
export { move }
