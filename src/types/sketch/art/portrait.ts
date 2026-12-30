/**
 * The hero portrait: an ORIGINAL character, working name Sable (a quiet crew boss: side-parted black hair in loose locks,
 * a scar through one brow, a long black coat and a rolled white scarf). Bust, front view, in a box of 400 by 440.
 * Drawn like a dense, scratchy sketch page: the face is built from hundreds of thin overlapping pen strokes out of a
 * seeded loop, outlines are gone over two or three times, nothing is a pattern fill.
 * Anchors: face center x = 200, eye line y = 202, chin (200, 304), coat reaches both bottom corners.
 */
import { circle, ellipse, g, n, path, type Sheet } from '../../../core/svg.ts'
import { flick, locks, stroke, type P } from '../../../core/pen.ts'
import { Rand } from '../../../core/rand.ts'
import type { Ink } from './kit.ts'

type Curve = [number, number, number, number, number, number, number, number]
/** A lock of hair: root, tip, sideways bend, width at the root. */
type Lock = [number, number, number, number, number, number]
/** A hatch mark: where it starts and how long it is. */
type Mark = [number, number, number]

const MIRROR = 'matrix(-1 0 0 1 400 0)'

// Head: FACE is the skin (filled, and the clip of all face hatching). The jaw is broken on the right.
const FACE = 'M126 170C125 194 127 218 133 238C138 254 158 284 187 300Q200 307 213 300C242 284 262 254 267 238C273 218 275 194 274 170C273 146 258 122 236 110H164C142 122 127 146 126 170z'
const FACE_LINES: Curve[] = [
  [126.5, 172, 125.5, 194, 127, 218, 133, 238], [132.5, 236, 138, 254, 158, 284, 187, 300], [186, 299.5, 194, 304.5, 206, 304.5, 214, 299.5],
  [273.5, 172, 274.6, 186, 274.2, 200, 272.5, 214], [270.3, 224, 268, 236, 259, 256, 249, 269], [245.5, 273.5, 236, 284, 224, 294, 213, 300],
]
const NOSE: Curve[] = [[205, 229, 206.5, 238, 208.5, 246, 204, 252], [196.5, 251.5, 199, 253.8, 202, 253.8, 204.5, 251.8]]
const NOSTRILS: Curve[] = [[192.5, 254.4, 194, 256.8, 196.5, 257, 198.2, 255.4], [207.5, 254.4, 206, 256.8, 203.5, 257, 201.8, 255.4]]
const MOUTH: Curve[] = [[185, 272.4, 194, 273.2, 206, 273, 215, 272.2], [192, 281.5, 197, 283, 203, 283, 208, 281.5]]
const EAR = 'M128 198C120 187 109 195 112 213C113 226 119 240 130 245.5z'
const EAR_LINES: Curve[] = [[128, 198, 120, 187, 109, 195, 112, 213], [112, 211, 113, 226, 119, 240, 130, 245.5], [125, 205, 118, 202, 116.5, 214, 121, 227]]

// Left eye and brow (the right ones are mirrors): wide open; each lid is several strokes laid over each other.
const WIDE = 'M137 202C142 196.5 150 193.5 160 193.5C171 194 180 200 186 208.5C179 212.5 169 214 159 213.5C149 213 141 208.5 137 202z'
const UPPER_LID: Curve[] = [[134, 203.5, 141, 196.5, 150, 193.5, 161, 193.5], [156, 193.6, 168, 193.6, 179, 199, 186.5, 208.8]]
const LID_AGAIN: Curve[] = [[138, 201, 146, 195.5, 160, 192.6, 174, 196], [150, 194.6, 162, 193.2, 176, 197.4, 184, 205.6], [137.5, 202, 135, 200, 133, 198.5, 131, 197.8]]
const LOWER_LID: Curve[] = [[137, 202, 141, 208.5, 149, 213, 159, 213.5], [155, 213.6, 166, 214.2, 178, 212.4, 186, 208.5], [142, 207.5, 150, 212.6, 160, 214.4, 170, 213.6]]
const BROW = 'M188 186.8L186.8 190C172 187.6 154 185.4 134 183.5C152 181.8 172 182.8 188 186.8z'

// Hair: a cap on the skull, then separate locks. TOP lies combed away from the part with its tips past the cap, BACK goes behind
// the right ear, FRINGE crosses the forehead (every second lock is only a bundle of strokes), SIDE hangs at the temples.
const HAIRLINE = 'L291 196C288 188 280 180 272 172C266 146 250 124 228 114C204 108 160 118 140 142C132 152 128 162 127 172z'
const TOP: Lock[] = [
  [206, 78, 142, 80, 10, 14], [200, 86, 120, 106, 12, 16], [190, 96, 104, 138, 14, 18], [176, 104, 100, 170, 12, 18],
  [234, 84, 266, 86, -8, 12], [240, 92, 290, 118, -10, 15], [246, 104, 300, 152, -10, 16], [222, 90, 206, 60, -4, 10], [228, 92, 240, 68, 3, 9],
]
const BACK: Lock[] = [[274, 136, 304, 212, -8, 24], [281, 158, 298, 246, -5, 18], [284, 172, 291, 262, -2, 13]]
const FRINGE: Lock[] = [[226, 104, 205, 197, 8, 13], [216, 102, 188, 186, 9, 12], [206, 100, 171, 190, 10, 12], [196, 100, 154, 181, 10, 12], [184, 102, 139, 193, 10, 13], [170, 106, 126, 206, 9, 14]]
const SIDE: Lock[] = [[234, 112, 262, 150, -6, 9], [236, 112, 271, 184, -7, 9], [122, 146, 96, 222, 7, 22], [122, 158, 105, 250, 5, 19], [125, 150, 118, 263, 3, 15], [129, 148, 125, 240, -3, 11]]
const STRANDS: Lock[] = [[148, 86, 116, 104, -3, 3], [284, 150, 311, 190, -4, 3.5], [110, 186, 86, 214, 3, 3], [236, 72, 268, 62, -3, 3], [262, 96, 297, 102, -4, 3], [132, 106, 101, 130, 4, 3]]

// Scarf: a thick roll around the neck (WRAP), one end hanging down the front (TAIL), the dark gap between jaw and roll (HOLLOW).
const WRAP = 'M130 246C140 262 170 304 200 316C230 304 260 262 270 246C290 250 305 272 306 298C307 324 288 346 262 357L257 364C250 367 243 369 236 370C214 378 186 378 164 370C124 356 93 330 94 298C95 272 110 250 130 246z'
const TAIL = 'M156 352L214 362L220 446H148z'
const HOLLOW = 'M130 246H270V324H130z'
const NECK = 'M163 268H237V324H163z'
const SCARF_EDGE: Curve[] = [
  [130, 246, 140, 262, 170, 304, 200, 316], [200, 316, 230, 304, 260, 262, 270, 246], [270, 246, 290, 250, 305, 272, 306, 298], [306, 298, 307, 324, 288, 346, 262, 357],
  [257, 364, 250, 368, 243, 369, 236, 370], [236, 370, 214, 378, 186, 378, 164, 370], [164, 370, 124, 356, 93, 330, 94, 298], [94, 298, 95, 272, 110, 250, 130, 246],
  [157, 366, 154, 390, 151, 418, 148, 446], [214, 373, 217, 394, 219, 420, 220, 446],
]
const SCARF_FOLDS: Curve[] = [
  [104, 274, 140, 318, 204, 350, 259, 362], [214, 345, 244, 336, 272, 310, 289, 268], [100, 304, 114, 332, 138, 350, 166, 360],
  [146, 284, 152, 296, 152, 308, 146, 320], [250, 290, 246, 302, 250, 314, 258, 324], [182, 322, 186, 334, 184, 346, 178, 356],
  [122, 262, 126, 278, 124, 292, 116, 304], [280, 264, 276, 280, 280, 294, 288, 304], [200, 340, 204, 350, 202, 362, 196, 372],
  [178, 376, 176, 396, 174, 420, 172, 446], [198, 378, 199, 398, 201, 422, 202, 446],
]
const COAT = 'M0 440V380C22 354 60 336 104 324H296C340 336 378 354 400 380V440z'
const COAT_SEAMS: Curve[] = [[52, 346, 47, 378, 43, 410, 40, 446], [348, 346, 353, 378, 357, 410, 360, 446], [238, 372, 236, 396, 233, 420, 231, 446], [76, 356, 68, 382, 64, 410, 66, 446], [324, 356, 332, 382, 336, 410, 334, 446]]

/** One pen stroke along a cubic curve: pointed at both ends, `w` thick in the middle, wobbly. `off` also moves its ends, for a line gone over again. */
function nib(r: Rand, [x0, y0, x1, y1, x2, y2, x3, y3]: Curve, w: number, off = 0): string {
  const j = () => r.between(-0.7 - off, 0.7 + off), e = () => (off ? r.between(-off, off) : 0)
  const [sx, sy, ax, ay, bx, by, ex, ey] = [x0 + e(), y0 + e(), x1 + j(), y1 + j(), x2 + j(), y2 + j(), x3 + e(), y3 + e()]
  const len = Math.hypot(ex - sx, ey - sy) || 1, ox = (-(ey - sy) / len) * (w / 1.5), oy = ((ex - sx) / len) * (w / 1.5)
  return `M${n(sx)} ${n(sy)}C${n(ax + ox)} ${n(ay + oy)} ${n(bx + ox)} ${n(by + oy)} ${n(ex)} ${n(ey)}C${n(bx - ox)} ${n(by - oy)} ${n(ax - ox)} ${n(ay - oy)} ${n(sx)} ${n(sy)}z`
}

/** Hand hatching: one thin stroke per mark, each with its own small error in angle and length. */
const scratch = (r: Rand, marks: Mark[], deg: number): string => marks.map(([x, y, len]) => {
  const a = ((deg + r.between(-9, 9)) * Math.PI) / 180, l = len * r.between(0.65, 1.3)
  return `M${n(x)} ${n(y)}l${n(Math.cos(a) * l)} ${n(Math.sin(a) * l)}`
}).join('')

/** `count` hatch marks spread along a line, each a little off it. */
const row = (r: Rand, x0: number, y0: number, x1: number, y1: number, count: number, len: number): Mark[] => Array.from({ length: count }, (_, i) => {
  const t = (i + r.between(0.1, 0.9)) / count
  return [x0 + (x1 - x0) * t + r.between(-1.2, 1.2), y0 + (y1 - y0) * t + r.between(-1.2, 1.2), len]
})

/** A point on a lock at t (0 root, 1 tip, more is past the tip), pushed sideways by `side` of its half width there. */
function onLock([x0, y0, x1, y1, bend, w]: Lock, t: number, side: number): P {
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, u = 1 - t, off = side * (w / 2) * u * (1 + 0.6 * t)
  const cx = (x0 + x1) / 2 + nx * bend, cy = (y0 + y1) / 2 + ny * bend
  return [u * u * x0 + 2 * u * t * cx + t * t * x1 + nx * off, u * u * y0 + 2 * u * t * cy + t * t * y1 + ny * off]
}

/** Thin strands that follow one lock. `spread` over 1 lets them leave its sides, `reach` over 1 lets them run past its tip, `span` is how long they are. */
const hairs = (r: Rand, l: Lock, count: number, spread: number, reach: number, span: number): string => Array.from({ length: count }, () => {
  const a = r.between(0, 0.45), b = Math.min(reach, a + r.between(span * 0.5, span)), side = r.between(-spread, spread)
  const [xa, ya] = onLock(l, a, side), [xb, yb] = onLock(l, b, side), [xm, ym] = onLock(l, (a + b) / 2, side)
  return `M${n(xa)} ${n(ya)}Q${n(2 * xm - (xa + xb) / 2)} ${n(2 * ym - (ya + yb) / 2)} ${n(xb)} ${n(yb)}`
}).join('')

/** Broader tapered white streaks on one lock: the first hugs an edge. */
const streaks = (r: Rand, l: Lock, count: number): string => Array.from({ length: count }, (_, i) => {
  const a = r.between(0.08, 0.55), b = Math.min(0.94, a + r.between(0.14, 0.32)), side = i ? r.between(-0.5, 0.5) : 0.72
  const [xa, ya] = onLock(l, a, side), [xb, yb] = onLock(l, b, side)
  return stroke(xa, ya, xb, yb, l[4] * (b - a) ** 2, r.between(0.9, 1.5))
}).join('')

/** The cap of hair on the skull: a slightly ragged top edge, then the hairline. */
function cap(r: Rand): string {
  const top: P[] = []
  for (let i = 0; i <= 24; i++) {
    const a = Math.PI * (1 + i / 24), lift = i % 2 ? r.between(0.5, 3.5) : r.between(-1, 1)
    top.push([200 + (92 + lift) * Math.cos(a), 170 + (106 + lift) * Math.sin(a)])
  }
  return locks(top, 0.2) + HAIRLINE
}

/** How much pen the face gets at a point (0 to 1): most at its sides and along the jaw, under the fringe and around the eyes, least on the ridge of the nose. */
function tone(x: number, y: number): number {
  const half = y < 220 ? 74 : Math.max(8, 74 - 0.0098 * (y - 220) ** 2), side = Math.min(1, Math.abs(x - 200) / half)
  const near = (cx: number, cy: number, rad: number) => Math.max(0, 1 - Math.hypot(x - cx, y - cy) / rad)
  const v = 0.07 + 0.75 * side ** 2.4 + 0.22 * near(161, 176, 34) + 0.22 * near(239, 176, 34) + (y < 182 && x < 224 ? 0.18 : 0)
  return Math.abs(x - 200) < 9 && y > 196 && y < 252 ? v * 0.25 : Math.abs(x - 200) < 28 && y > 215 ? v * 0.45 : v
}

/** The strokes that build the face: long, nearly upright, bowed with the form and leaning along the jaw low down; then a level band across the forehead. */
function faceStrokes(r: Rand, tries: number): string {
  let d = ''
  for (let i = 0; i < tries; i++) {
    const x = r.between(124, 276), y = r.between(112, 290), keep = r.next(), side = (x - 200) / 74, stop = r.between(254, 268)
    const len = Math.abs(side) < 0.4 && y < 250 ? Math.min(r.between(25, 60), Math.max(10, stop - y)) : r.between(25, 45 + 35 * Math.abs(side))   // strokes down the middle stop above the mouth
    const lean = -side * (0.04 + Math.max(0, y + len / 2 - 215) / 110) + r.between(-0.07, 0.07), bow = side * r.between(1, 5)
    if (keep < tone(x, y)) d += `M${n(x)} ${n(y)}q${n((lean * len) / 2 + bow)} ${n(len / 2)} ${n(lean * len)} ${n(len)}`
  }
  for (let i = 0; i < 9; i++) { const len = r.between(14, 42); d += `M${n(r.between(130, 240))} ${n(r.between(148, 181))}q${n(len / 2)} ${n(r.between(-4.5, -1))} ${n(len)} ${n(r.between(-4, 4))}` }
  return d
}

/** Short strokes around one eye that follow its shape: some between lid and brow, most below it. `flip` puts them on the right eye. */
function socket(r: Rand, flip: boolean): string {
  let d = ''
  for (let i = 0; i < 20; i++) {
    const below = i % 4 > 0, a0 = ((below ? r.between(6, 148) : r.between(196, 330)) * Math.PI) / 180, a1 = a0 + r.between(0.25, 0.6), off = below ? r.between(2.5, 14) : r.between(3, 8)
    const at = (a: number, o: number) => { const x = 161.5 + (25 + o) * Math.cos(a); return `${n(flip ? 400 - x : x)} ${n(203.5 + (9.5 + o) * Math.sin(a))}` }
    d += `M${at(a0, off)}Q${at((a0 + a1) / 2, off + r.between(0.5, 2))} ${at(a1, off + r.between(-1, 1))}`
  }
  return d
}

/** The extra shadow of the second mood: upright strokes (one long and ragged, one short, per step) and two slanted layers, none evenly spaced. */
function gloom(r: Rand): string {
  let d = ''
  for (let x = 126; x < 275; x += 2.6) {
    const xa = x + r.between(-0.9, 0.9), xb = x + r.between(-0.9, 0.9)
    d += `M${n(xa)} ${n(r.between(100, 118))}L${n(xa + r.between(-3, 3))} ${n(r.between(204, 262))}M${n(xb)} ${n(r.between(100, 130))}L${n(xb + r.between(-3, 3))} ${n(r.between(168, 218))}`
  }
  for (let x = 128; x < 350; x += 2.6) { const s = r.between(100, 124), e = r.between(190, 246), x0 = x + r.between(-1.2, 1.2); d += `M${n(x0)} ${n(s)}L${n(x0 - (e - s) * r.between(0.42, 0.58))} ${n(e)}` }
  for (let x = 60; x < 270; x += 3.4) { const s = r.between(100, 124), e = r.between(170, 214), x0 = x + r.between(-1.5, 1.5); d += `M${n(x0)} ${n(s)}L${n(x0 + (e - s) * r.between(0.4, 0.6))} ${n(e)}` }
  return d
}

/** `look` holds the choices of the character: hair, eyes, scar, scarf and coat. Without it he is the inspector. */
export function portrait(sheet: Sheet, k: Ink, mood: 'calm' | 'shadow' = 'calm', look: Record<string, string> = {}): string {
  const dark = mood === 'shadow', r = new Rand(7), pale = look.hair === 'white', plain = look.eyes === 'dark'
  const [scarfFill, scarfLine] = look.scarf === 'black' ? [k.ink, k.paper] : [k.paper, k.ink], [coatFill, coatLine] = look.coat === 'white' ? [k.paper, k.ink] : [k.ink, k.paper]
  /** Hair: black, or left white with a pen line around every lock. */
  const lock = (...d: string[]) => path(d.join(''), pale ? { fill: k.paper, stroke: k.ink, 'stroke-width': 1, 'stroke-linejoin': 'round' } : { fill: k.ink })
  const ink = (...d: string[]) => path(d.join(''), { fill: k.ink })
  const white = (...d: string[]) => path(d.join(''), { fill: k.paper })
  const pen = (d: string, w = 0.8, color = k.ink, clip?: string) => path(d, { fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', 'clip-path': clip })
  /** Each curve drawn `times` over, a little off each time. */
  const sketch = (curves: Curve[], w = 1.3, times = 2, color = k.ink) => path(curves.flatMap(c => Array.from({ length: times }, () => nib(r, c, w, times > 1 ? 1.1 : 0))).join(''), { fill: color })
  const hatch = (marks: Mark[], deg = 118, w = 0.8, color = k.ink) => pen(scratch(r, marks, deg), w, color)
  const both = (s: string) => s + g({ transform: MIRROR }, s)
  const inFace = sheet.clip(path(FACE)), inEye = sheet.clip(path(WIDE))
  const jawY = (x: number) => 303.5 - 0.0175 * (x - 200) ** 2, rollY = (x: number) => 316 - 0.1255 * Math.abs(x - 200) ** 1.49

  // Coat: plain black, white seam and fold lines, a few white scratches beside the folds.
  const coat = path(COAT, { fill: coatFill, stroke: k.ink, 'stroke-width': 1.2 }) + sketch(COAT_SEAMS, 1.2, 1, coatLine)
    + hatch([...row(r, 62, 354, 54, 392, 7, 10), ...row(r, 86, 370, 76, 420, 7, 8), ...row(r, 342, 354, 350, 392, 7, 10), ...row(r, 318, 370, 328, 420, 7, 8), ...row(r, 246, 380, 250, 430, 6, 7)], 118, 0.8, coatLine)

  // Neck: only a crescent shows between jaw and scarf, hatched twice over.
  const chin: Mark[] = []
  for (let x = 164; x < 242; x += 1.5) { const y = jawY(x) + 1.5; chin.push([x + r.between(-0.6, 0.6), y + r.between(0, 3), (rollY(x) - y) * r.between(0.5, 1.1)]) }
  const neck = ink(HOLLOW) + white(NECK) + hatch(chin) + hatch(chin.filter((_, i) => i % 2 === 0), 72)

  // Scarf: the hanging end first, then the roll over it; edges gone over three times, fold lines twice, hatching in two directions inside the folds.
  const lines = (m: Mark[], deg = 118) => hatch(m, deg, 0.8, scarfLine)
  const scarf = path(TAIL, { fill: scarfFill }) + lines([...row(r, 160, 374, 212, 380, 17, 10), ...row(r, 181, 388, 177, 438, 8, 6), ...row(r, 214, 390, 217, 438, 7, 5), ...row(r, 161, 392, 156, 438, 5, 5)])
    + path(WRAP, { fill: scarfFill, stroke: k.ink, 'stroke-width': 0.7 }) + sketch(SCARF_EDGE, 1.3, 2, scarfLine) + sketch(SCARF_FOLDS, 1.2, 2, scarfLine)
    + lines([...row(r, 114, 290, 250, 364, 27, 10), ...row(r, 222, 344, 284, 292, 16, 9), ...row(r, 142, 266, 197, 319, 14, 7), ...row(r, 205, 319, 260, 266, 14, 7),
      ...row(r, 106, 318, 160, 363, 12, 7), ...row(r, 264, 360, 298, 318, 8, 7), ...row(r, 100, 286, 112, 262, 4, 6), ...row(r, 296, 270, 300, 300, 5, 6)])
    + lines([...row(r, 120, 296, 240, 362, 17, 7), ...row(r, 150, 276, 196, 318, 8, 5), ...row(r, 208, 320, 256, 274, 8, 5)], 68)

  // Hair behind the right ear, then both ears.
  const back = lock(...BACK.map(l => flick(...l))) + pen(BACK.map(l => hairs(r, l, 6, 1.35, 1.16, 0.9)).join('')) + pen(BACK.map(l => hairs(r, l, 4, 0.6, 0.9, 0.45)).join(''), 0.9, k.paper)
  const ears = both(white(EAR) + sketch(EAR_LINES.slice(0, 2), 1.2, 2) + sketch(EAR_LINES.slice(2), 1, 1) + hatch(row(r, 124, 208, 122, 232, 8, 5)))

  // Face: skin, then the strokes that build it (under an extra layered shadow in the second mood), the sockets, nose and mouth by hatching, the outline three times over.
  const build = (dark ? pen(gloom(r), 1.25, k.ink, inFace) : '') + pen(faceStrokes(r, 320), 0.8, k.ink, inFace) + pen(socket(r, false) + socket(r, true))
  const features = hatch([...row(r, 190, 252.5, 210, 252.5, 14, 4.5), ...row(r, 190, 275, 210, 275, 12, 4.5), ...row(r, 188, 283, 212, 283, 12, 4.5), ...row(r, 212.5, 224, 214, 250, 8, 4)], 100)
    + sketch(NOSE, 1.3, 2) + sketch(NOSTRILS, 2.2, 1) + sketch(MOUTH.slice(0, 1), 1.3, 3) + sketch(MOUTH.slice(1), 1, 1)
  const face = white(FACE) + build + features + sketch(FACE_LINES, 1.2, 3)

  // Eyes, the same in both moods: wide and white, an iris of offset rings and short spokes, a small pupil; lids of several strokes; brow with a few hairs.
  const ring = (w: number) => ({ fill: 'none', stroke: k.ink, 'stroke-width': w })
  let spokes = ''
  for (let i = 0; i < 12; i++) { const a = ((i * 30 + r.between(-10, 10)) * Math.PI) / 180, r0 = r.between(3.6, 4.8), r1 = r.between(6.2, 7.8); spokes += `M${n(161.5 + r0 * Math.cos(a))} ${n(203.2 + r0 * Math.sin(a))}L${n(161.5 + r1 * Math.cos(a))} ${n(203.2 + r1 * Math.sin(a))}` }
  const iris = plain ? circle(161.5, 203.2, 8.8, { fill: k.ink }) : [circle(161.5, 203.2, 8.6, ring(1)), circle(162, 203.7, 9.3, ring(0.6)), circle(161.1, 202.9, 7.6, ring(0.6)), pen(spokes, 0.5), circle(161.5, 203.2, 2.6, { fill: k.ink })].join('')
  const lids = sketch(UPPER_LID, 2, 1) + sketch(LID_AGAIN, 1.4, 1) + sketch(LOWER_LID, 1.1, 1), brow = ink(BROW) + hatch(row(r, 142, 185, 186, 188.5, 9, 4.5), 250)
  // He is alive: the eyes look to one side and the other and blink (in the dark mood they only tremble), and the wind moves his hair.
  const alive = (art: string, name: string, frames: string, how: string, extra = '') => { const cls = sheet.anim(name, frames, how, true, extra); return cls ? `<g class="${cls}">${art}</g>` : art }
  const dart = (to: number) => `0%,36%{transform:none}39%,55%{transform:translateX(${to}px)}58%,62%{transform:none}65%,80%{transform:translateX(${-to}px)}83%,100%{transform:none}`
  // The right eye is drawn mirrored, so its iris has to move the other way to look the same way.
  const gaze = (art: string, flip: boolean) => (dark ? alive(art, 'tremor', '0%{transform:none}50%{transform:translate(.8px,-.6px)}', '.16s steps(1) infinite') : alive(art, flip ? 'dartr' : 'dartl', dart(flip ? 3 : -3), '7s linear infinite'))
  const blink = (art: string) => (dark ? art : alive(art, 'shut', '0%,93%{transform:none}95.5%{transform:scaleY(.08)}98%,100%{transform:none}', '4.6s linear infinite', 'transform-box:fill-box;transform-origin:center'))
  const eyeOf = (flip: boolean) => blink(white(WIDE) + g({ 'clip-path': inEye }, gaze(iris + ellipse(flip ? 162.6 : 160.4, 202.2, plain ? 1.8 : 0.9, plain ? 2.8 : 2, { fill: k.paper }), flip)) + lids) + brow
  const eyes = eyeOf(false) + g({ transform: MIRROR }, eyeOf(true))

  // The scar through the right brow: a white cut through the hatching, with a thin line beside it in the calm mood.
  const scar = white(flick(250.5, 195, 255.5, 165, 0, 3), flick(247, 215, 245, 230, 0, 2.4)) + (dark ? '' : ink(flick(251.6, 194, 256.4, 166, 0, 0.9), flick(248, 216, 246, 229, 0, 0.9)))

  // Hair on top: the cap, the filled locks, ink strands along and past every lock, bundles of strands for the open fringe locks, then white streaks and scratches.
  const solid = [...TOP, FRINGE[0], FRINGE[2], FRINGE[4], ...SIDE], open = [FRINGE[1], FRINGE[3], FRINGE[5]]
  const hair = lock(cap(r)) + lock(...[...solid, ...STRANDS].map(l => flick(...l)))
    + pen(solid.map(l => hairs(r, l, 5, 1.35, 1.16, 0.9)).join('')) + pen(open.map(l => hairs(r, l, 12, 1, 1.08, 0.9)).join(''), 1)
    + white(...solid.map(l => streaks(r, l, 2))) + pen(solid.map(l => hairs(r, l, 3, 0.6, 0.9, 0.45)).join(''), 0.9, k.paper)

  // Coat, neck, scarf and ears are the same in both moods, so a page that shows him twice keeps them once.
  const body = sheet.def(`sk${[look.hair, look.scarf, look.coat].map(v => v?.[0] ?? '-').join('')}${(k.ink + k.paper).replace(/\W/g, '')}`, i => `<g id="${i}">${coat + neck + scarf + back + ears}</g>`)
  return `<use href="#${body}"/>` + face + eyes + (look.scar === 'none' ? '' : scar) + alive(hair, 'wind', '0%{transform:skewX(0)}100%{transform:skewX(-1.2deg)}', '2.6s steps(5) infinite alternate', 'transform-box:fill-box;transform-origin:50% 0%')
}
