/** Manga building blocks: the page, ink frames, balloons, narration, sound letters and speed lines. */
import { g, move, path, rect } from '../../core/svg.ts'
import { balloon as oval, burst, flick, pointer, poly, type P } from '../../core/pen.ts'
import { luminance } from '../../core/color.ts'
import { block, writeBlock, write } from '../../core/letter.ts'
import type { Ctx } from '../../core/model.ts'
import { up } from '../shared/text.ts'
import { grey } from './grey.ts'

export { up }

/** Dark or light letters for a color. */
export const on = (c: Ctx, hex: string): string => (luminance(hex) > 0.4 ? c.c.ink : '#ffffff')
export const tone = (c: Ctx, step: number, r: number): string => c.sheet.tone(c.c.ink, step, r)
export const dots = (c: Ctx, step: number, r: number): string => grey(c.sheet, step, r, c.c.ink, c.c.paper)

/** The sheet of paper. Pictures under each other read as one long page. */
export const page = (c: Ctx, w: number, h: number, ...inside: string[]): string => rect(0, 0, w, h, { fill: c.c.page }) + inside.join('')

export function frame(c: Ctx, pts: P[], fill: string, ...inside: string[]): string {
  const d = poly(pts), clip = c.sheet.clip(`<path d="${d}"/>`)
  return g({ 'clip-path': clip }, path(d, { fill }), ...inside) + path(d, { fill: 'none', stroke: c.c.line ?? c.c.ink, 'stroke-width': 4.5, 'stroke-linejoin': 'miter' })
}

interface Say { max?: number; size?: number; lines?: number; to?: P; loud?: boolean; dark?: boolean; seed?: number }
/** Speech. `loud` gives it spikes. */
export function speech(c: Ctx, text: string, cx: number, cy: number, o: Say = {}): { svg: string; w: number; h: number } {
  const size = o.size ?? 19, b = block(up(text), 'comic', size, o.max ?? 180, o.lines ?? 5, 0.62, 1.22), k = o.loud ? 1.42 : 1.22
  const w = b.w * k + size * 1.9, h = b.h * (o.loud ? 1.6 : 1.3) + size * 2, ink = c.c.ink, fill = o.dark ? ink : '#ffffff', edge = o.dark ? c.c.paper : ink
  const body = o.loud ? burst(cx, cy, w / 2 + 10, h / 2 + 10, 17, 0.84, c.rnd) : oval(cx - w / 2, cy - h / 2, w, h, 0.62)
  const parts = [body, ...(o.to ? [pointer(cx, cy, w, h, o.to, Math.min(28, w * 0.2), 0.14)] : [])]
  const both = (a: Record<string, string | number>) => parts.map(d => path(d, a)).join('')
  return { w, h, svg: both({ fill: edge, stroke: edge, 'stroke-width': 6.4, 'stroke-linejoin': 'round' }) + both({ fill }) + writeBlock(c.sheet, b, cx - b.w / 2, cy - b.h / 2, { anchor: 'middle', box: b.w, fill: o.dark ? '#ffffff' : ink }) }
}

/** The narrator. */
export function note(c: Ctx, text: string, x: number, y: number, o: { max?: number; size?: number; lines?: number; dark?: boolean; pad?: number; font?: string; fill?: string; min?: number } = {}): { svg: string; w: number; h: number } {
  const size = o.size ?? 19, pad = o.pad ?? size * 0.6, b = block(up(text), o.font ?? 'comic', size, o.max ?? 300, o.lines ?? 3, 0.62, 1.24), w = Math.max(o.min ?? 0, b.w + pad * 2), h = b.h + pad * 1.9
  const fill = o.fill ?? (o.dark ? c.c.ink : '#ffffff')
  return { w, h, svg: g({ transform: move(x, y) }, rect(0, 0, w, h, { fill, stroke: c.c.ink, 'stroke-width': 3.4 }), writeBlock(c.sheet, b, pad, pad * 0.95, { box: w - pad * 2, fill: on(c, fill.startsWith('#') ? fill : '#ffffff') })) }
}

/** Big sound letters. `down` puts them under each other. */
export function sound(c: Ctx, text: string, x: number, y: number, size: number, o: { turn?: number; fill?: string; edge?: string; down?: boolean; still?: boolean } = {}): string {
  const edge = o.edge ?? c.c.ink, shake = o.still ? '' : c.sheet.anim('shake', '0%{transform:none}50%{transform:translate(2px,-2px)}', '.36s steps(1) infinite'), letters = o.down ? Array.from(text) : [text]
  return g({ class: shake }, ...letters.map((t, i) =>
    write(c.sheet, t, { font: 'dela', size: size * (i % 2 ? 0.88 : 1), x: x + (i % 2 ? size * 0.12 : 0), y: y + i * size * 0.98, anchor: 'middle', turn: (o.turn ?? 0) + (o.down ? (i % 2 ? -8 : 8) : 0), fill: o.fill ?? '#ffffff', stroke: edge, width: size * 0.2 })))
}

/** Lines that rush past, from the right side of a box to the left. */
export function rush(c: Ctx, x: number, y: number, w: number, h: number, count: number, o: { left?: boolean; most?: number } = {}): string {
  let d = ''
  for (let i = 0; i < count; i++) {
    const yy = y + (h * (i + c.rnd.next())) / count, len = w * c.rnd.between(0.15, o.most ?? 0.9)
    d += o.left ? flick(x, yy, x + len, yy, 0, c.rnd.between(1.4, 5)) : flick(x + w, yy, x + w - len, yy, 0, c.rnd.between(1.4, 5))
  }
  return d
}

/** The frightened bug. It has a small part in every chapter. */
export function bug(c: Ctx, x: number, y: number, scale = 1): string {
  const ink = c.c.ink, shiver = c.sheet.anim('shiver', '0%{transform:none}50%{transform:translateX(2.4px)}', '.22s steps(1) infinite'), drip = c.sheet.anim('drip', '0%{transform:none;opacity:0}20%{opacity:1}80%,100%{transform:translateY(20px);opacity:0}', '1.9s ease-in infinite')
  const drop = 'M0-14C-6-4-8 2-2 6S8 2 6-4z'
  return g({ transform: move(x, y, scale), stroke: ink, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
    g({ class: shiver }, path('M-45 16-67 28M-43 30-59 46M47 16 69 28M45 30 61 46M-19-42C-25-60-35-66-47-64M19-42C25-60 35-66 47-64', { fill: 'none', 'stroke-width': 5 }), path('M-52 4C-52-24-26-42 0-42S52-24 52 4 28 50 0 50-52 32-52 4z', { fill: '#ffffff', 'stroke-width': 4.5 }), path('M0-42C25-42 52-22 52 4 52 30 25 50 0 50 23 32 35-6 0-42z', { fill: tone(c, 5, 1.2), stroke: 'none' }),
      path('M-33-2a15 15 0 1 0 30 0a15 15 0 1 0-30 0M3-2a15 15 0 1 0 30 0a15 15 0 1 0-30 0', { fill: '#ffffff', 'stroke-width': 3.5 }), path('M-16 0h0M16 0h0', { 'stroke-width': 7.5 }), path('M-13 26Q-7 20-1 26T11 26M-35-16-19-25M35-16 19-25', { fill: 'none', 'stroke-width': 3.5 })),
    path(drop, { transform: 'translate(62 -32)', fill: '#ffffff', 'stroke-width': 2.8, class: '' }), g({ class: drip }, path(drop, { transform: 'translate(-60 -22) scale(.9)', fill: '#ffffff', 'stroke-width': 2.8 })))
}
