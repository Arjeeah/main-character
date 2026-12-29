/**
 * Arabic writing: letters change shape by their neighbors, and lines run right to left.
 * This covers names and short sentences. Vowel marks are left out because they need marks placed by the font.
 */
const DUAL = 'بتثجحخسشصضطظعغفقكلمنهيئپچگکی', RIGHT = 'اأإآدذرزوؤةىژ', JOINER = 'ـ'
const MARKS = /[\u064b-\u065f\u0670\u06d6-\u06ed]/g
const MIRROR: Record<string, string> = { '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{', '<': '>', '>': '<', '«': '»', '»': '«' }

const isDual = (c = '') => c !== '' && DUAL.includes(c), isRight = (c = '') => c !== '' && RIGHT.includes(c)
export const isArabic = (c: string): boolean => /[\u0600-\u06ff]/.test(c)
export const hasArabic = (s: string): boolean => /[\u0620-\u064a\u066e-\u06d3]/.test(s)
/** True when a line should start on the right side. */
export const isRtl = (s: string): boolean => {
  const first = s.match(/[\u0620-\u064a\u066e-\u06d3]|\p{L}/u)
  return !!first && isArabic(first[0])
}

/** One letter to draw. `key` is its name in the letter file, `level` is odd for right to left. */
export interface Cell { key: string; level: number; arabic: boolean }

/** Splits text into drawable letters, joins Arabic, and puts them in left-to-right drawing order. */
export function arrange(text: string, split: (s: string) => string[]): Cell[] {
  if (!hasArabic(text)) return split(text).map(key => ({ key, level: 0, arabic: isArabic(key) }))
  const chars = split(text.replace(MARKS, '')), base = isRtl(text) ? 1 : 0
  const cells: Cell[] = []
  const joinsNext = (c?: string) => isDual(c) || c === JOINER, joinsPrev = (c?: string) => isDual(c) || isRight(c) || c === JOINER
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i], next = chars[i + 1], before = joinsNext(chars[i - 1])
    if (c === 'ل' && next && 'اأإآ'.includes(next)) { cells.push({ key: c + next + (before ? 3 : 0), level: 1, arabic: true }); i++; continue }
    if (isDual(c)) cells.push({ key: c + (before ? (joinsPrev(next) ? 2 : 3) : joinsPrev(next) ? 1 : 0), level: 1, arabic: true })
    else if (isRight(c)) cells.push({ key: c + (before ? 3 : 0), level: 1, arabic: true })
    else cells.push({ key: c, level: strength(c), arabic: isArabic(c) })
  }
  // 18,013 and 3.5 stay in one piece, and a number after a Latin word belongs to that word.
  for (let i = 1; i < cells.length - 1; i++) if (/[.,:/]/.test(cells[i].key) && cells[i - 1].level === NUMBER && cells[i + 1].level === NUMBER) cells[i].level = NUMBER
  for (let i = 0, strong = base; i < cells.length; i++) {
    if (cells[i].level === NUMBER && strong === 0) cells[i].level = 0
    else if (cells[i].level < 2) strong = cells[i].level
  }
  // Numbers read left to right inside right-to-left text. Spaces and signs follow what is around them.
  for (let i = 0; i < cells.length; i++) {
    if (cells[i].level !== NEUTRAL) continue
    let j = i
    while (j < cells.length && cells[j].level === NEUTRAL) j++
    const [a, b] = [side(cells[i - 1], base), side(cells[j], base)], level = a === b ? a : base
    for (; i < j; i++) { cells[i].level = level; if (level === 1) cells[i].key = MIRROR[cells[i].key] ?? cells[i].key }
  }
  for (const c of cells) if (c.level === NUMBER) c.level = 2; else if (c.level === 0 && base === 1) c.level = 2
  if (base === 0) for (let i = 0; i < cells.length; i++) if (cells[i].level === 2 && !near(cells, i)) cells[i].level = 0
  for (let level = Math.max(...cells.map(c => c.level)); level > 0; level--)
    for (let i = 0; i < cells.length; i++) {
      if (cells[i].level < level) continue
      let j = i
      while (j < cells.length && cells[j].level >= level) j++
      cells.splice(i, j - i, ...cells.slice(i, j).reverse())
      i = j
    }
  return cells
}

const NEUTRAL = 9, NUMBER = 8
const strength = (c: string) => (isArabic(c) && !/[٠-٩،؛؟]/.test(c) ? 1 : /[0-9٠-٩]/.test(c) ? NUMBER : /\p{L}/u.test(c) ? 0 : NEUTRAL)
const side = (c: Cell | undefined, base: number) => (!c ? base : c.level === 1 ? 1 : c.level === NUMBER ? (base ? 1 : 0) : c.level === 0 ? 0 : base)
/** Is this number inside a right-to-left part of a left-to-right line? */
const near = (cells: Cell[], i: number) => {
  let a = i, b = i
  while (a > 0 && cells[a].level === 2) a--
  while (b < cells.length - 1 && cells[b].level === 2) b++
  return cells[a].level === 1 && cells[b].level === 1
}
