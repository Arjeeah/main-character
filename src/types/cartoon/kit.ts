/** Cartoon building blocks: skies, hills, clouds, flowers, ribbons, signs and letters that jump. */
import { circle, ellipse, g, move, n, path, rect } from '../../core/svg.ts'
import { poly, roundRect, smooth, type P } from '../../core/pen.ts'
import { luminance, readable, shade, tint } from '../../core/color.ts'
import { capHeight, fit, isRtl, measure, write } from '../../core/letter.ts'
import type { Ctx, Mood } from '../../core/model.ts'
import { sparkle } from '../anime/kit.ts'
import { figure, INK } from './figure.ts'

export { INK }
export const CRAYONS = ['#ff6b5e', '#ffb52e', '#43c46b', '#3fb2f0', '#a07bf5', '#ff7db0', '#22bfa8', '#d9905c']
export const isNight = (c: Ctx): boolean => luminance(c.c.sky1) < 0.13

/** The hero. x is the middle, y is the ground. */
export const hero = (c: Ctx, x: number, y: number, scale: number, mood: Mood = 'cool'): string => g({ transform: move(x - 200 * scale, y - 418 * scale, scale) }, figure(c, mood))

/** A picture with round corners and a thick drawn border. */
export function show(c: Ctx, w: number, h: number, ...inside: string[]): string {
  const d = roundRect(6, 6, w - 12, h - 12, 28)
  return g({ 'clip-path': c.sheet.clip(path(d)) }, ...inside) + path(d, { fill: 'none', stroke: INK, 'stroke-width': 7 })
}

export const fill = (d: string, color: string, w = 6): string => path(d, { fill: color, stroke: INK, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' })
export const line = (d: string, w = 5, color = INK): string => path(d, { fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })

/** A smiling sun, or a sleepy moon at night. */
export function sun(c: Ctx, x: number, y: number, r: number): string {
  const k = c.c, night = isNight(c), face = line(`M${n(x - r * 0.5)} ${n(y - r * 0.02)}q${n(r * 0.17)} ${n(night ? r * 0.2 : -r * 0.24)} ${n(r * 0.34)} 0M${n(x + r * 0.16)} ${n(y - r * 0.02)}q${n(r * 0.17)} ${n(night ? r * 0.2 : -r * 0.24)} ${n(r * 0.34)} 0M${n(x - r * 0.22)} ${n(y + r * 0.3)}q${n(r * 0.22)} ${n(r * 0.24)} ${n(r * 0.44)} 0`, Math.max(2.4, r * 0.1))
  const cheeks = ellipse(x - r * 0.58, y + r * 0.26, r * 0.14, r * 0.1, { fill: '#ff8f6b', opacity: 0.7 }) + ellipse(x + r * 0.58, y + r * 0.26, r * 0.14, r * 0.1, { fill: '#ff8f6b', opacity: 0.7 })
  const turn = c.sheet.anim('turn', 'to{transform:rotate(360deg)}', '70s linear infinite', true, 'transform-box:fill-box;transform-origin:50% 50%')
  const rays = night ? circle(x, y, r * 1.5, { fill: k.sun, opacity: 0.18 }) : path(poly(Array.from({ length: 24 }, (_, i): P => { const a = (Math.PI * i) / 12, d = i % 2 ? r * 1.12 : r * 1.55; return [x + d * Math.cos(a), y + d * Math.sin(a)] })), { fill: k.sun, opacity: 0.55, class: turn, 'stroke-linejoin': 'round', stroke: k.sun, 'stroke-width': 4, 'stroke-opacity': 0.6 })
  return rays + circle(x, y, r, { fill: k.sun, stroke: INK, 'stroke-width': Math.max(4, r * 0.13) }) + face + cheeks
}

const CLOUD = 'M14 0C-16 0-20-32 8-36 8-62 44-70 56-48 72-74 112-62 108-34 136-34 136 0 108 0z'
export const cloud = (c: Ctx, x: number, y: number, scale: number, speed = 0): string =>
  g({ class: speed ? c.sheet.anim(`cl${speed}`, `50%{transform:translateX(${speed % 2 ? 22 : -26}px)}`, `${22 + speed * 7}s ease-in-out infinite`, true) : '' }, path(CLOUD, { fill: c.c.cloud, transform: move(x, y, scale) }))

export function sky(c: Ctx, w: number, h: number): string {
  const k = c.c, base = rect(0, 0, w, h, { fill: c.sheet.fade([[0, k.sky1], [1, k.sky2]]) })
  if (!isNight(c)) return base
  return base + path(Array.from({ length: Math.round((w * h) / 9000) }, () => sparkle(c.rnd.between(10, w - 10), c.rnd.between(10, h * 0.7), c.rnd.between(1.6, 5))).join(''), { fill: '#fff', opacity: 0.85, class: c.sheet.anim('wink', '50%{opacity:.4}', '3.4s ease-in-out infinite', true) })
}

/** A hill through points at equal distances. */
export function hill(w: number, h: number, ys: number[], color: string): string {
  const pts = ys.map((y, i): P => [-20 + ((w + 40) * i) / (ys.length - 1), y])
  return path(`${smooth(pts)}L${w + 20} ${h + 10}L-20 ${h + 10}z`, { fill: color })
}
export const trees = (c: Ctx, spots: [number, number, number][]): string => spots.map(([x, y, z]) => g({ transform: move(x, y, z) }, rect(-5, -26, 10, 30, { fill: shade(c.c.floor, 0.2) }), circle(0, -44, 25, { fill: c.c.hill3 }), circle(-9, -51, 9, { fill: tint(c.c.hill3, 0.25) }))).join('')

/** One flower for every week. Busy weeks grow taller. */
export function garden(c: Ctx, w: number, ground: (x: number) => number, tallest: number): string {
  const { s, rnd, sheet } = c, top = Math.max(1, s.bestWeek), colors = [c.c.pink, c.c.gold, '#ffffff', c.c.blue], stems: string[] = [], heads: string[] = []
  const bloom = (i: number) => sheet.def(`fl${i}`, id => `<g id="${id}"><g fill="${colors[i]}" stroke="${INK}" stroke-width="1.6">${[0, 72, 144, 216, 288].map(d => `<ellipse cx="0" cy="-7.4" rx="5" ry="6.6" transform="rotate(${d})"/>`).join('')}</g><circle r="4.4" fill="${i === 1 ? '#ff8f3a' : '#ffd23f'}" stroke="${INK}" stroke-width="1.6"/></g>`)
  s.weeks.forEach((v, i) => {
    const x = 22 + ((w - 44) * (i + 0.5)) / s.weeks.length, y = ground(x) + rnd.between(-3, 7), size = Math.sqrt(v / top), up = 9 + tallest * size, lean = rnd.between(-5, 5)
    stems.push(`M${n(x)} ${n(y)}q${n(-lean)} ${n(-up / 2)} ${n(lean)} ${n(-up)}M${n(x)} ${n(y - up * 0.3)}q${n(i % 2 ? 8 : -8)}-1 ${n(i % 2 ? 9 : -9)}-7`)
    if (v) heads.push(`<use href="#${bloom(i % 4)}" transform="${move(x + lean, y - up, 0.62 + 0.85 * size, rnd.between(0, 70))}"/>`)
  })
  return g({ class: sheet.anim('breeze', '50%{transform:skewX(2.4deg)}', '4.6s ease-in-out infinite', true, 'transform-box:fill-box;transform-origin:50% 100%') }, line(stems.join(''), 3.4, c.c.stem), ...heads)
}

interface Jump { x: number; y: number; size: number; anchor?: 'start' | 'middle' | 'end'; colors: string[]; edge?: number }
/** Letters with a white and a dark outline. Each letter has its own color and tilt. Joined scripts, like Arabic, stay in one piece. */
export function jumpy(c: Ctx, text: string, o: Jump): string {
  const font = 'bubble', total = measure(text, font, o.size), x0 = o.x - (o.anchor === 'middle' ? total / 2 : o.anchor === 'end' ? total : 0), alone = /^[\u0020-\u024f]+$/.test(text), all = Array.from(text), e = o.edge ?? 1
  const cells = (alone ? all.map((t, i) => ({ t, x: x0 + measure(all.slice(0, i + 1).join(''), font, o.size) - measure(t, font, o.size) / 2 })) : [{ t: text, x: x0 + total / 2 }]).filter(q => q.t.trim())
  const pass = (color: (i: number) => string, width: number, drop = 0) => cells.map((q, i) => write(c.sheet, q.t, { font, size: o.size, x: q.x, y: o.y + drop + (alone ? [-0.05, 0.035, -0.02, 0.05, 0][i % 5] * o.size : 0), turn: alone ? [-4, 3, -2, 4, -3][i % 5] : 0, anchor: 'middle', fill: color(i), ...(width ? { stroke: color(i), width } : {}) })).join('')
  return pass(() => INK, o.size * 0.24 * e, o.size * 0.05) + pass(() => INK, o.size * 0.24 * e) + pass(() => '#ffffff', o.size * 0.11 * e) + pass(i => o.colors[i % o.colors.length], 0)
}

/** Plain title: one color with a dark outline. */
export const label = (c: Ctx, text: string, x: number, y: number, size: number, o: { anchor?: 'start' | 'middle' | 'end'; fill?: string; edge?: string; turn?: number } = {}): string =>
  write(c.sheet, text, { font: 'bubble', size, x, y, anchor: o.anchor ?? 'middle', fill: o.fill ?? '#ffffff', stroke: o.edge ?? INK, width: size * 0.2, turn: o.turn })

/** A ribbon with text in the middle. Returns its width too. */
export function ribbon(c: Ctx, text: string, cx: number, cy: number, size: number, color: string, max = 9999): { w: number; svg: string } {
  const z = fit(text, 'bubble', size, max - size * 4), w = measure(text, 'bubble', z) + z * 1.7, h = z * 1.8, x = cx - w / 2, y = cy - h / 2
  const end = (side: 1 | -1) => { const e = side < 0 ? x : x + w; return `M${n(e - side * 16)} ${n(y + 8)}H${n(e + side * 26)}l${n(-side * 13)} ${n(h / 2)}l${n(side * 13)} ${n(h / 2)}H${n(e - side * 16)}z` }
  return { w: w + 52, svg: fill(end(-1) + end(1), shade(color, 0.28), 5) + fill(roundRect(x, y, w, h, 7), color, 5.5) + write(c.sheet, text, { font: 'bubble', size: z, x: cx, y: cy + capHeight('bubble', z) / 2, anchor: 'middle', fill: readable(color, INK) }) }
}

/** A round sticker with bumps on its edge. */
export function scallop(cx: number, cy: number, r: number, bumps: number): string {
  const pts = Array.from({ length: bumps }, (_, i): P => { const a = (Math.PI * 2 * i) / bumps - Math.PI / 2; return [cx + r * Math.cos(a), cy + r * Math.sin(a)] }), size = Math.PI * r / bumps * 1.06
  return `M${n(pts[0][0])} ${n(pts[0][1])}` + pts.map((_, i) => { const q = pts[(i + 1) % bumps]; return `A${n(size)} ${n(size)} 0 0 1 ${n(q[0])} ${n(q[1])}` }).join('') + 'z'
}

/** Doodles on a wall or a desk. */
export function doodles(c: Ctx, w: number, h: number, count: number, color: string): string {
  const { rnd } = c, d: string[] = []
  for (let i = 0; i < count; i++) {
    const x = rnd.between(14, w - 14), y = rnd.between(14, h - 14), kind = i % 4
    d.push(kind === 0 ? `M${n(x)} ${n(y)}q6-12 12 0t12 0 12 0` : kind === 1 ? `M${n(x)} ${n(y)}l7-13 7 13z` : kind === 2 ? `M${n(x - 6)} ${n(y)}h12M${n(x)} ${n(y - 6)}v12` : `M${n(x - 7)} ${n(y)}a7 7 0 1 0 14 0a7 7 0 1 0-14 0`)
  }
  return line(d.join(''), 3.4, color)
}
export { isRtl, sparkle }
