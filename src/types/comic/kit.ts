/** Comic building blocks: inked frames, captions, balloons, sound words and the big title. */
import { luminance } from '../../core/color.ts'
import { g, move, n, path, rect } from '../../core/svg.ts'
import { balloon as oval, burst, pointer, poly, type P } from '../../core/pen.ts'
import { block, capHeight, fit, hasArabic, hasShapes, isRtl, measure, outline, systemText, systemWidth, write, writeBlock } from '../../core/letter.ts'
import type { Ctx } from '../../core/model.ts'
import { Rand } from '../../core/rand.ts'
import { titleLines, twoLines, up } from '../shared/text.ts'
import { INK } from './figure.ts'

export { INK, up }
/** Colors that need dark letters. Everything else gets white letters with an ink line. */
export const light = (hex: string): boolean => luminance(hex) > 0.5

/** A panel with an ink line, and a thin paper line outside it so it also stands out in dark mode. */
export function frame(c: Ctx, pts: P[], fill: string, ...inside: string[]): string {
  const d = poly(pts), clip = c.sheet.clip(`<path d="${d}"/>`)
  return path(d, { fill: c.c.paper, stroke: c.c.paper, 'stroke-width': 13, 'stroke-linejoin': 'round' }) + g({ 'clip-path': clip }, path(d, { fill }), ...inside) + path(d, { fill: 'none', stroke: INK, 'stroke-width': 5.5, 'stroke-linejoin': 'round' })
}

export interface Note { max?: number; size?: number; fill?: string; ink?: string; turn?: number; lines?: number; pad?: number; font?: string; min?: number }
/** The square box that tells the story. x and y are its top left corner. */
export function caption(c: Ctx, text: string, x: number, y: number, o: Note = {}): { svg: string; w: number; h: number } {
  const size = o.size ?? 20, pad = o.pad ?? size * 0.62, b = block(up(text), o.font ?? 'kalam', size, o.max ?? 300, o.lines ?? 3, 0.6, 1.16)
  const w = Math.max(o.min ?? 0, b.w + pad * 2), h = b.h + pad * 1.9
  return { w, h, svg: g({ transform: move(x, y, 1, o.turn ?? 0) }, rect(4, 4, w, h, { fill: INK }), rect(0, 0, w, h, { fill: o.fill ?? c.c.note, stroke: INK, 'stroke-width': 3 }), writeBlock(c.sheet, b, pad, pad * 0.95, { fill: o.ink ?? INK, box: w - pad * 2 })) }
}

/** Speech balloon around a center. `to` is where the speaker is. */
export function balloon(c: Ctx, text: string, cx: number, cy: number, o: Note & { to?: P; loud?: boolean } = {}): { svg: string; w: number; h: number } {
  const size = o.size ?? 20, b = block(up(text), 'kalam', size, o.max ?? 220, o.lines ?? 4, 0.6, 1.14)
  const w = b.w * 1.2 + size * 2.1, h = b.h * 1.32 + size * 2, [x, y] = [cx - w / 2, cy - h / 2]
  const parts = [oval(x, y, w, h, 0.72), ...(o.to ? [pointer(cx, cy, w, h, o.to, Math.min(34, w * 0.2))] : [])]
  const both = (a: Record<string, string | number>) => parts.map(d => path(d, a)).join('')
  return { w, h, svg: both({ fill: INK, stroke: INK, 'stroke-width': 7, 'stroke-linejoin': 'round' }) + both({ fill: o.fill ?? '#fff' }) + writeBlock(c.sheet, b, cx - b.w / 2, cy - b.h / 2, { anchor: 'middle', box: b.w, fill: o.ink ?? INK }) }
}

/** POW. A star, a second star, and a word with a thick line. */
export function boom(c: Ctx, word: string, cx: number, cy: number, r: number, o: { fill?: string; star?: string; ink?: string; turn?: number; seed?: number; flat?: number; sub?: string } = {}): string {
  const flat = o.flat ?? (o.sub ? 0.92 : 0.7), seed = o.seed ?? 4, text = up(word), size = fit(text, 'bangers', r * (o.sub ? 0.7 : 0.86), r * (o.sub ? 1 : 1.32)), low = capHeight('bangers', size) / 2
  const pop = c.sheet.anim('pop', '50%{transform:scale(1.055) rotate(1.2deg)}', '1.6s ease-in-out infinite', false, 'transform-box:fill-box;transform-origin:center')
  const star = burst(0, 0, r, r * flat, 13, 0.66, new Rand(seed)), core = burst(0, 0, r * 0.8, r * flat * 0.8, 13, 0.7, new Rand(seed))
  const sub = o.sub ? up(o.sub) : '', subSize = sub ? fit(sub, 'kalam', r * 0.25, r * 0.94) : 0, lift = sub ? r * 0.13 : 0
  return g({ transform: move(cx, cy) }, g({ class: pop },
    path(star, { fill: INK, transform: 'translate(4 5)' }), path(star, { fill: o.star ?? c.c.hot, stroke: INK, 'stroke-width': 4, 'stroke-linejoin': 'round' }), path(core, { fill: o.fill ?? c.c.sun }),
    g({ transform: `rotate(${o.turn ?? -8})` }, write(c.sheet, text, { font: 'bangers', size, x: 0, y: low - lift, anchor: 'middle', fill: o.ink ?? '#fff', stroke: INK, width: size * 0.15, track: 20 }),
      sub ? write(c.sheet, sub, { font: 'kalam', size: subSize, x: 0, y: low + subSize * 0.72, anchor: 'middle', fill: INK }) : '')))
}

/** The name of the comic: deep, bent letters that fill the box. `room` is free space below the box, for Arabic dots and tails. */
export function masthead(c: Ctx, name: string, x: number, y: number, w: number, h: number, room: number, color = c.c.hot): string {
  // Bending makes the letters up to 12% taller.
  const tall = 1.12, arabic = hasArabic(name) ? titleLines(up(name), 'anton', w, h / tall, { room: [0, room / tall] }) : null, lines = arabic?.map(r => r.text) ?? twoLines(up(name) || 'HERO')
  const gap = h * 0.07, each = (h - gap * (lines.length - 1)) / lines.length, cap = capHeight('anton', 1), widest = Math.max(1, ...(arabic ?? []).map(r => r.w))
  let d = ''
  lines.forEach((text, i) => {
    const rtl = isRtl(text), full = Math.max(measure(text, 'anton', 1000), 1) / 1000, size = arabic?.[i].size ?? Math.min(each / (cap * tall), w / full), wide = full * size, sx = Math.min(1.32, w / (arabic ? widest : wide)), real = wide * sx
    const x0 = x + (rtl ? w - real : 0), base = y + (arabic ? arabic[i].y * tall : (i + 1) * each + i * gap)
    d += outline(text, 'anton', size, 0, (px, py) => { const t = (px * sx) / Math.max(real, 1), u = rtl ? 1 - t : t; return [x0 + px * sx - py * 0.1, base + py * (0.86 + 0.26 * u) - Math.sin(t * Math.PI) * each * 0.03] }).d
  })
  // A name that our letters cannot write, for example in Chinese or Russian, is written by the computer of the reader.
  const id = lines.every(t => hasShapes(t, 'anton')) ? c.sheet.def('mast', i => `<path id="${i}" d="${d}"/>`) : c.sheet.def('mast', i => {
    const sizes = lines.map(t => Math.min(each / 0.84, w / Math.max(0.01, systemWidth(t, 1)))), z = Math.min(...sizes)
    return `<g id="${i}">${lines.map((t, k) => systemText(t, x, y + (k + 1) * each + k * gap - z * 0.1, z, systemWidth(t, z))).join('')}</g>`
  })
  const use = (dx: number, dy: number, a: string) => `<use href="#${id}"${dx || dy ? ` transform="translate(${n(dx)} ${n(dy)})"` : ''} ${a}/>`
  const deep = Math.max(5, Math.min(11, each * 0.09)), steps = Math.ceil(deep / 1.5)
  return g({ 'stroke-linejoin': 'round' }, use(deep + 1, deep + 1, `fill="${INK}" stroke="${INK}" stroke-width="12"`),
    ...Array.from({ length: steps }, (_, k) => use((deep * (steps - k)) / steps, (deep * (steps - k)) / steps, `fill="${c.c.dark}" stroke="${c.c.dark}" stroke-width="6"`)),
    use(0, 0, `fill="${INK}" stroke="${INK}" stroke-width="11"`), use(0, 0, `fill="${color}" stroke="#fff" stroke-width="4" paint-order="stroke"`))
}

/** Turning sunbeams behind a hero. */
export function beams(c: Ctx, d: string, x: number, y: number, fill: string): string {
  const spin = c.sheet.anim('spin', 'to{transform:rotate(360deg)}', '140s linear infinite', true)
  return g({ transform: move(x, y) }, path(d, { fill, class: spin }))
}
