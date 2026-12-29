/** Text helpers used by more than one type. */
import { capHeight, inkOf, isRtl, measure, type Area } from '../../core/letter.ts'

/** Capital letters. Greek capitals lose their accents. */
export const up = (s: string): string => s.toLocaleUpperCase(/[\u0370-\u03ff]/.test(s) ? 'el' : 'en-US')

/** The description of a picture, for people who hear it. Each part ends, so the voice takes a breath between them. */
export const spoken = (...parts: (string | undefined)[]): string => parts.map(p => p?.trim() ?? '').filter(Boolean).map(p => (/[.!?…؟。！？:]$/.test(p) ? p : `${p}.`)).join(' ')

/** Splits a long name in two lines of similar length. */
export function twoLines(name: string, max = 11): string[] {
  const words = name.trim().split(/\s+/)
  if (name.length <= max || words.length < 2) return [name.trim()]
  let best = 1
  for (let i = 1; i < words.length; i++) {
    const gap = (k: number) => Math.abs(words.slice(0, k).join(' ').length - words.slice(k).join(' ').length)
    if (gap(i) < gap(best)) best = i
  }
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')]
}

const isLatin = (s: string) => /^[\u0000-\u024f]*$/.test(s)

export interface TitleLine {
  text: string; size: number; w: number; rtl: boolean
  /** The line the letters stand on, measured from the top of the box. */
  y: number
  /** How far the letters go above and below that line. Dots and tails count. */
  up: number; down: number
}
interface TitleOptions {
  split?: number; track?: number; gap?: number; most?: number
  /** Free space above and below the box. Dots and tails may use it. */
  room?: [number, number]
  /** Free space between two lines with dots and tails, as a part of the letter size. */
  clear?: number
  /** Where the lines are set. Without it, each line starts on its own side. */
  side?: 'start' | 'middle' | 'end'
}

/** Fits a name in a box, in one or two lines. */
export function titleLines(name: string, font: string, w: number, h: number, o: TitleOptions = {}): TitleLine[] {
  const two = setLines(twoLines(name, o.split ?? 11), font, w, h, o)
  if (two.length < 2 || isLatin(name)) return two
  // Two Arabic lines need a lot of height for dots and tails, so one line is often the bigger one.
  const one = setLines([name.trim()], font, w, h, o)
  return one[0].size * 1.1 >= Math.min(...two.map(r => r.size)) ? one : two
}

function setLines(texts: string[], font: string, w: number, h: number, o: TitleOptions): TitleLine[] {
  const gap = h * (o.gap ?? 0.12), each = (h - gap * (texts.length - 1)) / texts.length, cap = capHeight(font, 1000) / 1000, [above, below] = o.room ?? [h, h], tall = above + h + below
  const fits = texts.map(text => Math.min(o.most ?? 999, each / cap, (w / Math.max(1, measure(text, font, 1000, o.track))) * 1000))
  // Two lines of about the same length look better in the same size.
  const same = fits.length > 1 && Math.min(...fits) / Math.max(...fits) > 0.7 ? Math.min(...fits) : 0, inks = texts.map(t => inkOf(t, font, o.track))
  const place = (k: number) => {
    const rows = texts.map((text, i): TitleLine => { const size = (same || fits[i]) * k, far = (key: 'up' | 'down') => (Math.max(0, ...inks[i].map(a => a[key])) * size) / 1000; return { text, size, w: measure(text, font, size, o.track), y: 0, rtl: isRtl(text), up: far('up'), down: far('down') } })
    const steps = rows.slice(1).map((r, i) => Math.max(gap + r.size * cap, apart(rows[i], r, inks[i], inks[i + 1], w, o)))
    let y = (h - rows[0].size * cap - steps.reduce((t, v) => t + v, 0)) / 2 + rows[0].size * cap
    rows.forEach((r, i) => { r.y = y; y += steps[i] ?? 0 })
    return rows
  }
  const top = (rows: TitleLine[]) => rows[0].y - rows[0].up, end = (rows: TitleLine[]) => rows.at(-1)!.y + rows.at(-1)!.down
  let rows = place(1)
  // Too tall for the free space: smaller letters. A little too high or too low: move them.
  for (let i = 0, k = 1; i < 12 && end(rows) - top(rows) > tall + 0.5; i++) rows = place(k *= tall / (end(rows) - top(rows)))
  const move = end(rows) > h + below ? h + below - end(rows) : top(rows) < -above ? -above - top(rows) : 0
  for (const r of rows) r.y += move
  return rows
}

/** How far a line must be below the line before it, so that no dot or tail touches a letter of the other line. */
function apart(a: TitleLine, b: TitleLine, inkA: Area[], inkB: Area[], w: number, o: TitleOptions): number {
  const left = (r: TitleLine) => (o.side === 'middle' ? (w - r.w) / 2 : (o.side ?? (r.rtl ? 'end' : 'start')) === 'end' ? w - r.w : 0), clear = isLatin(a.text + b.text) ? 0 : Math.max(a.size, b.size) * (o.clear ?? 0.08)
  let need = 0
  for (const p of inkA) for (const q of inkB) {
    const [p1, p2] = [p.x1, p.x2].map(x => left(a) + (x * a.size) / 1000), [q1, q2] = [q.x1, q.x2].map(x => left(b) + (x * b.size) / 1000)
    if (p1 < q2 + clear && q1 < p2 + clear) need = Math.max(need, (p.down * a.size + q.up * b.size) / 1000 + clear)
  }
  return need
}
