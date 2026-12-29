/** Lettering: measures, wraps, fits and draws text as shapes. */
import { arrange, hasArabic, isRtl } from './arabic.ts'
import { at, esc, n, type Sheet } from './svg.ts'

export interface Pack { from: string; licence: string; cap: number; g: Record<string, [number, string]>; k: Record<string, number> }

const packs = new Map<string, { pack: Pack; arabic?: string; code: string }>()
/** Makes a letter file available. `arabic` names the file to use for Arabic letters. */
export function addLetters(id: string, pack: unknown, arabic?: string): void {
  if (!packs.has(id)) packs.set(id, { pack: pack as Pack, arabic, code: id.slice(0, 2) })
}
const need = (id: string) => { const f = packs.get(id); if (!f) throw new Error(`Letters "${id}" are not loaded`); return f }

// Signs that most lettering fonts do not have.
const SIGNS: Record<string, [number, string]> = {
  '★': [820, 'M410-760L503-508 772-498 560-333 634-74 410-224 186-74 260-333 48-498 317-508Z'],
  '♥': [800, 'M400-60C120-270 60-400 60-510 60-630 150-700 240-700 310-700 370-660 400-600 430-660 490-700 560-700 650-700 740-630 740-510 740-400 680-270 400-60Z'],
  '→': [900, 'M60-400H560V-560L840-330 560-100V-260H60Z'], '←': [900, 'M840-400H340V-560L60-330 340-100V-260H840Z'],
  '▶': [760, 'M100-640L680-340 100-40Z'], '▼': [760, 'M80-560L680-560 380-60Z'],
  '✓': [820, 'M60-330L190-450 330-300 630-690 760-590 340-70Z'], '×': [620, 'M80-460L170-550 310-410 450-550 540-460 400-320 540-180 450-90 310-230 170-90 80-180 220-320Z'],
  '♪': [560, 'M200-700L500-760V-600L270-550V-150C270-60 200-20 130-20 70-20 30-50 30-100 30-160 90-200 160-200 175-200 190-198 200-195Z'],
}
// Letters with a stroke have no accent to take off, so name their plain form.
const PLAIN: Record<string, string> = { ł: 'l', Ł: 'L', đ: 'd', Đ: 'D', ı: 'i', ø: 'o', Ø: 'O', œ: 'o', Œ: 'O', æ: 'a', Æ: 'A', ß: 's' }
const segmenter = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter() : null
const split = (s: string): string[] => /^[\u0020-\u024f\u0600-\u06ff]*$/.test(s) ? Array.from(s) : segmenter ? Array.from(segmenter.segment(s), x => x.segment) : Array.from(s)

interface Item { key: string; font: string; x: number; scale: number; adv: number; d: string; system?: boolean }
interface Line { items: Item[]; w: number }

// Chinese, Korean, Cyrillic, Greek, Hebrew, Hindi and many more are not in our letter files. The computer of the reader draws them.
const SYSTEM = 'font-weight="800" font-family="system-ui,-apple-system,\'Segoe UI\',\'Noto Sans\',sans-serif"', SYSTEM_SIZE = 0.92
/** About how much place such a letter needs. The real letters are stretched to this width, so nothing can run out of its box. */
function systemArea(key: string): Area {
  const letters = (key.match(/\p{L}|\p{N}/gu) ?? []).length, joined = (key.match(/[\u094d\u09cd\u0a4d\u0acd\u0b4d\u0bcd\u0c4d\u0ccd\u0d4d]/g) ?? []).length, signs = (key.match(/\p{Mc}/gu) ?? []).length
  if (/[\u0370-\u052f\u1f00-\u1fff]|^[\u0000-\u036f]/.test(key)) return { x1: 0, x2: /[ІЇЈіїјιίϊΙΊiljtIJ.,:;'!|]/.test(key) ? 330 : /[ЖМФШЩЮЫжмфшщюыΩωΜMWmw@]/.test(key) ? 810 : /\p{Lu}/u.test(key) ? 660 : 570, up: 690, down: /[рруцщдфβγζηµμξρφχψςjgpqyQ,;]/.test(key) ? 200 : 20 }
  if (/[\u0590-\u05ff]/.test(key)) return { x1: 0, x2: /[וןיז]/.test(key) ? 360 : 580, up: 640, down: /[ךןףץק]/.test(key) ? 200 : 20 }
  if (/[\u0900-\u109f\u1780-\u17ff]/.test(key)) return { x1: 0, x2: 560 * Math.max(1, letters - joined * 0.6) + 260 * signs, up: 860, down: 250 }
  return { x1: 0, x2: 950, up: 800, down: 110 }
}

const cache = new Map<string, Line>()
/** Places the letters of one line. All numbers are for a font size of 1000. */
function line(text: string, font: string, track: number): Line {
  const id = `${font}|${track}|${text}`, hit = cache.get(id)
  if (hit) return hit
  const main = need(font), items: Item[] = []
  let x = 0, last = ''
  for (const cell of arrange(text, split)) {
    let key = cell.key, from = font, pack = main.pack, scale = 1, glyph = cell.arabic ? undefined : pack.g[key]
    if (cell.arabic && main.arabic) {
      from = main.arabic; pack = need(from).pack; glyph = pack.g[key]
      // Arabic letters are drawn smaller inside their box, so bring them up to the height of the Latin capitals.
      scale = Math.min(1.36, (main.pack.cap * 0.98) / pack.cap)
    }
    glyph ??= SIGNS[key]
    if (!glyph && key.length <= 2) { const plain = PLAIN[key] ?? key.normalize('NFD')[0]; if (plain !== key && main.pack.g[plain]) { glyph = main.pack.g[plain]; key = plain } }
    const adv = (glyph ? glyph[0] : key === ' ' ? 280 : systemArea(key).x2) * scale
    if (last && glyph && from === font) x += main.pack.k[last + key] ?? 0
    items.push({ key, font: SIGNS[cell.key] && glyph === SIGNS[cell.key] ? '*' : from, x, scale, adv, d: glyph?.[1] ?? '', system: !glyph && key.trim() !== '' })
    x += adv + (cell.arabic ? 0 : track)
    last = from === font && glyph ? key : ''
  }
  const made = { items, w: Math.max(0, x - (items.length && track ? track : 0)) }
  if (cache.size > 4000) cache.clear()
  cache.set(id, made)
  return made
}

export const measure = (text: string, font: string, size: number, track = 0): number => (line(text, font, track).w * size) / 1000
/** Height of the capital letters. */
export const capHeight = (font: string, size: number): number => (need(font).pack.cap * size) / 1000

/** Where one letter really is: from x1 to x2, `up` above and `down` below the line it stands on. Dots and tails count. */
export interface Area { x1: number; x2: number; up: number; down: number }
const areas = new Map<string, Area>()
/** The place of every letter of a line, at a font size of 1000. x is measured from the left end of the line. */
export function inkOf(text: string, font: string, track = 0): Area[] {
  return line(text, font, track).items.filter(i => i.d || i.system).map(i => {
    if (i.system) { const a = systemArea(i.key); return { ...a, x1: i.x, x2: i.x + a.x2 } }
    const id = `${i.font} ${i.key}`
    let a = areas.get(id)
    if (!a) { const made: Area = { x1: Infinity, x2: -Infinity, up: 0, down: 0 }; reshape(i.d, (x, y) => { made.x1 = Math.min(made.x1, x); made.x2 = Math.max(made.x2, x); made.up = Math.max(made.up, -y); made.down = Math.max(made.down, y); return [x, y] }); areas.set(id, a = made) }
    return { x1: i.x + a.x1 * i.scale, x2: i.x + a.x2 * i.scale, up: a.up * i.scale, down: a.down * i.scale }
  })
}

/** How far a line goes above and below the line it stands on, at a font size of 1. */
export const reach = (text: string, font: string): { up: number; down: number } => { const all = inkOf(text, font); return { up: Math.max(0, ...all.map(a => a.up)) / 1000, down: Math.max(0, ...all.map(a => a.down)) / 1000 } }

export interface Ink {
  font: string; size: number; x: number; y: number
  anchor?: 'start' | 'middle' | 'end'
  fill?: string; stroke?: string; width?: number; track?: number; turn?: number; skew?: number; cls?: string; opacity?: number
}

/** Draws one line. `y` is the line the letters stand on. */
export function write(sheet: Sheet, text: string, ink: Ink): string {
  const { items, w } = line(text, ink.font, ink.track ?? 0), s = ink.size / 1000
  if (!items.length) return ''
  const shift = ink.anchor === 'middle' ? -w / 2 : ink.anchor === 'end' ? -w : 0
  let out = '', run = ''
  let scale = 1, done = -1
  const flush = () => { if (run) out += scale === 1 ? run : `<g transform="scale(${n(scale * 100) === '100' ? 1 : Math.round(scale * 1000) / 1000})">${run}</g>`; run = '' }
  for (const [at, i] of items.entries()) {
    if (at <= done) continue
    if (i.scale !== scale) { flush(); scale = i.scale }
    const x = Math.round((i.x + shift) / i.scale)
    if (i.system) {
      // Letters that follow each other stay one text, so the computer can join and order them the right way.
      for (done = at; items[done + 1]?.system || (items[done + 1]?.key === ' ' && items[done + 2]?.system);) done++
      run += systemText(items.slice(at, done + 1).map(q => q.key).join(''), x, 0, 1000, items[done].x + items[done].adv - i.x)
    } else if (i.d) run += `<use href="#${letterId(sheet, i)}"${x ? ` x="${x}"` : ''}/>`
  }
  flush()
  const place = `translate(${n(ink.x)} ${n(ink.y)})${ink.turn ? ` rotate(${n(ink.turn)})` : ''}${ink.skew ? ` skewX(${n(ink.skew)})` : ''} scale(${Math.round(s * 1e5) / 1e5})`
  // The outline is drawn for the whole line first. Otherwise the outline of each letter would cover the letter before it.
  const edge = ink.stroke ? `<g${at({ fill: ink.stroke, stroke: ink.stroke, 'stroke-width': (ink.width ?? 3) / s, 'stroke-linejoin': 'round' })}>${out}</g>` : ''
  return `<g transform="${place}"${at({ class: ink.cls, fill: ink.fill, opacity: ink.opacity })}>${edge}${out}</g>`
}

/** One line in the letters of the reader's computer. */
export const systemText = (text: string, x: number, y: number, size: number, w: number): string =>
  `<text x="${n(x)}" y="${n(y)}" font-size="${n(size * SYSTEM_SIZE)}" textLength="${n(w)}" lengthAdjust="spacingAndGlyphs" ${SYSTEM}>${esc(text)}</text>`
/** The width of a line when the reader's computer draws all of it. */
export const systemWidth = (text: string, size: number): number => (split(text).reduce((t, c) => t + (c === ' ' ? 280 : systemArea(c).x2), 0) * size) / 1000
/** False when a letter of this line is not in our letter files. */
export const hasShapes = (text: string, font: string): boolean => !line(text, font, 0).items.some(i => i.system)

function letterId(sheet: Sheet, i: Item): string {
  const code = i.font === '*' ? 's' : need(i.font).code
  return sheet.def(code + Array.from(i.key, c => c.codePointAt(0)!.toString(36)).join(''), id => `<path id="${id}" d="${i.d}"/>`)
}

/**
 * A line as one shape, for titles. `bend` moves every point, so letters can arch, lean or bulge.
 * It gets pixels from the left end of the line and the baseline.
 */
export function outline(text: string, font: string, size: number, track = 0, bend?: (x: number, y: number) => [number, number]): { d: string; w: number } {
  const { items, w } = line(text, font, track), s = size / 1000
  const d = items.map(i => i.d ? reshape(i.d, (x, y) => { const px = (i.x + x * i.scale) * s, py = y * i.scale * s; return bend ? bend(px, py) : [px, py] }, !!bend) : '').join('')
  return { d, w: w * s }
}

/** Runs every point of a path through `fn`. Straight sides become curves when `soft` is on, so they can bend. */
export function reshape(d: string, fn: (x: number, y: number) => [number, number], soft = false): string {
  let out = '', cx = 0, cy = 0, sx = 0, sy = 0
  const put = (letter: string, ...v: number[]) => { out += letter + v.map((x, i) => { const t = n(x); return i && !t.startsWith('-') ? ' ' + t : t }).join('') }
  const side = (x: number, y: number) => {
    const [ax, ay] = fn(cx, cy), [bx, by] = fn(x, y)
    if (soft && Math.hypot(x - cx, y - cy) > 60) { const [mx, my] = fn((cx + x) / 2, (cy + y) / 2); put('Q', 2 * mx - (ax + bx) / 2, 2 * my - (ay + by) / 2, bx, by) } else put('L', bx, by)
  }
  for (const [, letter, rest] of d.matchAll(/([MLHVQCZ])([^MLHVQCZ]*)/g)) {
    const v = (rest.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number)
    if (letter === 'M') { [cx, cy] = [sx, sy] = [v[0], v[1]]; put('M', ...fn(cx, cy)); for (let i = 2; i < v.length; i += 2) { side(v[i], v[i + 1]); [cx, cy] = [v[i], v[i + 1]] } }
    else if (letter === 'L') for (let i = 0; i < v.length; i += 2) { side(v[i], v[i + 1]); [cx, cy] = [v[i], v[i + 1]] }
    else if (letter === 'H') { side(v[0], cy); cx = v[0] }
    else if (letter === 'V') { side(cx, v[0]); cy = v[0] }
    else if (letter === 'Q') { put('Q', ...fn(v[0], v[1]), ...fn(v[2], v[3])); [cx, cy] = [v[2], v[3]] }
    else if (letter === 'C') { put('C', ...fn(v[0], v[1]), ...fn(v[2], v[3]), ...fn(v[4], v[5])); [cx, cy] = [v[4], v[5]] }
    else { if (Math.hypot(sx - cx, sy - cy) > 1) side(sx, sy); out += 'z'; [cx, cy] = [sx, sy] }
  }
  return out
}

/** Breaks text into lines of about equal length that fit `max` pixels. */
export function wrap(text: string, font: string, size: number, max: number): string[] {
  const words = text.trim().split(/\s+/).flatMap(w => measure(w, font, size) <= max ? [w] : chop(w, font, size, max))
  const fill = (limit: number) => {
    const lines: string[] = []
    for (const w of words) {
      const last = lines[lines.length - 1]
      if (last !== undefined && measure(`${last} ${w}`, font, size) <= limit) lines[lines.length - 1] = `${last} ${w}`
      else lines.push(w)
    }
    return lines
  }
  const best = fill(max)
  if (best.length < 2) return best
  // Narrow the box while the number of lines stays the same: no lonely last word.
  let [lo, hi] = [max / 2, max]
  for (let i = 0; i < 7; i++) { const mid = (lo + hi) / 2; if (fill(mid).length <= best.length) hi = mid; else lo = mid }
  return fill(hi)
}
function chop(word: string, font: string, size: number, max: number): string[] {
  const out: string[] = []
  let part = ''
  for (const c of split(word)) { if (part && measure(part + c, font, size) > max) { out.push(part); part = '' } part += c }
  return part ? [...out, part] : out
}

/** Largest size, up to `size`, at which one line fits `max` pixels. */
export const fit = (text: string, font: string, size: number, max: number, track = 0): number => {
  const w = measure(text, font, size, track)
  return w > max ? (size * max) / w : size
}

export interface Block { lines: string[]; size: number; lead: number; w: number; h: number; rtl: boolean; font: string }
/** Wraps text, and makes it smaller when it needs more than `most` lines. Very long text ends with dots. */
export function block(text: string, font: string, size: number, max: number, most = 9, least = 0.62, lead = 1.2): Block {
  let s = size, lines = wrap(text, font, s, max)
  while (lines.length > most && s > size * least) { s *= 0.94; lines = wrap(text, font, s, max) }
  if (lines.length > most) {
    lines = lines.slice(0, most)
    let end = lines[most - 1]
    while (end.length > 1 && measure(end + '…', font, s) > max) end = end.slice(0, -1).trimEnd()
    lines[most - 1] = end + '…'
  }
  const w = Math.max(0, ...lines.map(l => measure(l, font, s)))
  return { lines, size: s, lead: s * lead, w, h: capHeight(font, s) + (lines.length - 1) * s * lead, rtl: isRtl(text), font }
}

/** Draws a block with its top left corner at x, y. Right-to-left text lines up on the right side of `box`. */
export function writeBlock(sheet: Sheet, b: Block, x: number, y: number, ink: Partial<Ink> & { box?: number } = {}): string {
  const box = ink.box ?? b.w, anchor = ink.anchor ?? (b.rtl ? 'end' : 'start'), top = y + capHeight(b.font, b.size)
  const px = anchor === 'middle' ? x + box / 2 : anchor === 'end' ? x + box : x
  return b.lines.map((l, i) => write(sheet, l, { ...ink, font: b.font, size: b.size, x: px, y: top + i * b.lead, anchor })).join('')
}
export { hasArabic, isRtl }
