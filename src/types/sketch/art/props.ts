/** Two ink props for the sketch pages: an old book held open on a palm, and a joker card. Black, white, printed dots and pen lines only. */
import { circle, ellipse, g, n, path } from '../../../core/svg.ts'
import type { Sheet } from '../../../core/svg.ts'
import { roundRect } from '../../../core/pen.ts'
import type { P } from '../../../core/pen.ts'
import { hatch, tone } from './kit.ts'
import type { Ink } from './kit.ts'

const pt = ([x, y]: P): string => `${n(x)} ${n(y)}`
/** A line with two bends through seven points: start, then twice (handle, handle, point). */
const bends = (c: P[], join = false): string => `${join ? 'L' : 'M'}${pt(c[0])}C${c.slice(1).map(pt).join(' ')}`
const mix = (a: P[], b: P[], t: number): P[] => a.map(([x, y], i): P => [x + (b[i][0] - x) * t, y + (b[i][1] - y) * t])
const back = (c: P[]): P[] => [...c].reverse()

/** Dashes that read as words on a line: an empty margin up to `from`, then words of changing length up to `end`. */
function words(from: number, end: number, seed: number): string {
  const d = [0, from]
  for (let at = from, i = seed; ; i++) {
    const w = 7 + ((i * 7) % 5) * 4
    if (at + w > end) break
    d.push(w, 3)
    at += w + 3
  }
  d[d.length - 1] = 500
  return d.join(' ')
}

// The left half of the open book, from the outer edge to the spine. The right half is the same, flipped.
const FAR: P[] = [[42, 62], [58, 55], [76, 51], [96, 50], [111, 49.5], [123, 53], [130, 64]] // far edge of the page
const NEAR: P[] = [[30, 142], [50, 134], [72, 129], [94, 128.5], [111, 128], [124, 134], [130, 147]] // near edge of the page
const FOOT: P[] = [[23, 152], [50, 154], [74, 156], [94, 157], [110, 158], [122, 159], [130, 160]] // where the pages meet the cover

function half(sheet: Sheet, k: Ink, right: boolean): string {
  const m = (c: P[]): P[] => (right ? c.map(([x, y]): P => [260 - x, y]) : c)
  const [far, near, foot] = [m(FAR), m(NEAR), m(FOOT)]
  const thin = { fill: 'none', 'stroke-width': 1 }
  // Stack of page edges at the side: the top page, the bottom page, and lines between them.
  const [top, low] = [[far[0], near[0]], m([[36, 69], [23, 152]])]
  const side = path(`M${pt(top[0])}L${pt(top[1])} ${pt(low[1])} ${pt(low[0])}z`, { 'stroke-width': 1.2 })
    + path([0.3, 0.62].map(t => 'M' + mix(top, low, t).map(pt).join('L')).join(''), thin)
  // Stack of page edges at the front, under the near edge.
  const front = path(bends(near) + bends(back(foot), true) + 'z', { 'stroke-width': 1.2 })
    + path([0.22, 0.44, 0.66, 0.86].map(t => bends(mix(near, foot, t))).join(''), thin)
  // The page itself, with printed dots where it dives into the spine.
  const sheetD = bends(far) + bends(back(near), true) + 'z'
  const clip = sheet.clip(path(sheetD))
  const lens = (w: number): string => `M${pt(far[6])}Q${pt(m([[130 - w, 104]])[0])} ${pt(near[6])}z`
  const shade = g({ 'clip-path': clip, stroke: 'none' }, path(lens(24), { fill: tone(sheet, k, 3.4, 0.7) }), path(lens(10), { fill: tone(sheet, k, 3.4, 1.15) }))
  // Lines of writing follow the bend of the page. The left page leaves room for its picture.
  const rows = [0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.75, 0.85]
  const text = rows.map((t, i) => path(bends(mix(far, near, t)), { 'stroke-dasharray': words(!right && i < 4 ? 46 : 10, right && i === 0 ? 52 : i === 7 ? 50 : 82, i + (right ? 3 : 0)) })).join('')
  return side + front + path(sheetD, { 'stroke-width': 1.8 }) + shade + g({ fill: 'none', 'stroke-width': 1.1, 'stroke-linecap': 'butt' }, text)
}

/** One fingertip that curls over the right edge of the book. The tip points left. */
const finger = (x: number, y: number, size: number, turn: number): string =>
  g({ transform: `translate(${n(x)} ${n(y)}) rotate(${turn}) scale(${size})` },
    path('M8 -5.6C11.5 -4.8 11.5 4.8 8 5.6L-12 4.6C-19.5 4.4 -19.5 -4 -12 -4.4z', { 'stroke-width': 2.3 }),
    path('M-17 -1.9L-13.2 -2.2Q-11.6 0 -13.2 2.2L-17 1.9M1 -3.4Q2.4 0 1 3.4', { fill: 'none', 'stroke-width': 1.2 }))

/** A loose page in the air: two long bent edges, a few lines of writing across, dots on its low end. */
function leaf(sheet: Sheet, k: Ink, a: P[], b: P[], lines: number[]): string {
  const at = (c: P[], t: number): P => [0, 1].map(i => (1 - t) ** 3 * c[0][i] + 3 * (1 - t) ** 2 * t * c[1][i] + 3 * (1 - t) * t * t * c[2][i] + t ** 3 * c[3][i]) as P
  const edge = (c: P[]): string => `${pt(c[0])}C${c.slice(1).map(pt).join(' ')}`
  const d = `M${edge(a)}L${edge(back(b))}z`
  const cross = (t: number, from = 0.14, to = 0.86): string => `M${pt(mix([at(a, t)], [at(b, t)], from)[0])}L${pt(mix([at(a, t)], [at(b, t)], to)[0])}`
  const low = `M${pt(a[0])}L${pt(at(a, 0.3))} ${pt(at(b, 0.22))} ${pt(b[0])}z`
  return path(d, { 'stroke-width': 1.5 }) + path(low, { fill: tone(sheet, k, 3.4, 0.8), stroke: 'none', 'clip-path': sheet.clip(path(d)) })
    + path(lines.map(t => cross(t)).join(''), { fill: 'none', 'stroke-width': 1, 'stroke-dasharray': '9 3 14 3 6 3' })
}

/** An old thick book lying open on the palm of a right hand, with loose pages lifting into the air. Box: 260 by 240. */
export function book(sheet: Sheet, k: Ink): string {
  const ink = { fill: k.ink }
  // Coat sleeve at the very bottom.
  const sleeve = path('M92 240L97 224Q130 234 163 224L168 240z', ink)
  // Wrist and heel of the palm; the book hides the rest of the palm.
  const palm = path('M112 218C111 209 108 203 103 198L96 160H169C171 182 166 190 158 197C152 202 149 208 149 218z', { 'stroke-width': 2.4 })
    + path('M96 167L130 173 170 168V175L130 181 96 175z', { fill: hatch(sheet, k, 2.4, 0.7, 50), stroke: 'none' })
  const cuff = path('M103 206Q130 215 157 206L160 227Q130 236 100 227z', { 'stroke-width': 2 })
    + path('M147 210.5L148.5 231', { fill: 'none', 'stroke-width': 1.2 }) + circle(153, 220, 1.7, { 'stroke-width': 1.1 })

  // Cover: a black board under the pages, hatched with light on its front edge, metal on the corners.
  const cover = path('M29 61L130 57 231 61 248 157V163L130 172 12 163V157z', { ...ink, 'stroke-width': 2.4 })
    + path('M12 158.5L130 167.5 248 158.5V163L130 172 12 163z', { fill: hatch(sheet, k, 2.6, 0.8, 62, true), stroke: 'none' })
  const plate = (x: (v: number) => number): string =>
    path(`M${n(x(14.5))} 143L${n(x(27))} 158.2V164.2L${n(x(12))} 163V157zM${n(x(12))} 157L${n(x(27))} 158.2M${n(x(29))} 61L${n(x(27.4))} 71 ${n(x(38.5))} 61.4z`, { 'stroke-width': 1.2 })
    + circle(x(17), 154, 0.9, { ...ink, stroke: 'none' })
  const plates = plate(v => v) + plate(v => 260 - v)

  // The picture on the left page: a small black seal with a keyhole, lying flat on the page.
  const seal = g({ transform: 'matrix(.985 -.174 -.12 .79 64 84)' },
    circle(0, 0, 13.5, { fill: 'none', 'stroke-width': 1 }), circle(0, 0, 10.5, { ...ink, stroke: 'none' }),
    path('M0 -6.5a3.6 3.6 0 0 1 2.2 6.4L3.8 6.5H-3.8L-2.2 -.1A3.6 3.6 0 0 1 0 -6.5z', { stroke: 'none' }))

  // Thumb: comes up in front of the near edge and rests on the left page.
  const thumbD = 'M103 198C94 194 84 182 82.5 165.5C78 160 70 155 66.5 149.5C62 142.5 70 134 76 139C81 144 88 149 94 155C101 162 109 169 118 172'
  const thumb = path(thumbD + 'L118 198z', { stroke: 'none' }) + path(thumbD, { fill: 'none', 'stroke-width': 2.4 })
    + path('M64.6 146L70.8 152Q75.6 151 76.8 145.9L70.4 139.8M85 163.5q2.2 -3.6 6 -5.4M118.5 176C113.5 184 113.5 192 117 200', { fill: 'none', 'stroke-width': 1.2 })
  const fingers = finger(236.3, 98, 0.8, -2) + finger(238.7, 110.5, 0.92, -7) + finger(241.1, 124, 1, -12) + finger(243.7, 138.5, 0.96, -18)

  // Loose pages in the air.
  const leaves = leaf(sheet, k, [[68, 44], [84, 38], [84, 16], [104, 7]], [[90, 57], [106, 50], [106, 30], [125, 22]], [0.42, 0.56, 0.7, 0.84])
    + leaf(sheet, k, [[150, 36], [158, 22], [178, 26], [192, 14]], [[162, 53], [170, 40], [188, 44], [203, 31]], [0.45, 0.62, 0.79])
    + leaf(sheet, k, [[214, 22], [217, 12], [228, 12], [234, 4]], [[224, 32], [227, 23], [237, 22], [244, 14]], [0.5, 0.72])
    + path('M60 34q3 -9 11 -14M139 43q2 -8 9 -13M204 30q1 -6 6 -10', { fill: 'none', 'stroke-width': 1.1 })

  return g({ fill: k.paper, stroke: k.ink, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
    sleeve, palm, cuff, cover, plates, half(sheet, k, false), half(sheet, k, true), seal, thumb, fingers, leaves)
}

/** The joker: a playing card with a worried little beetle in a jester hat. Box: 130 by 180. */
export function card(sheet: Sheet, k: Ink): string {
  const ink = { fill: k.ink, stroke: 'none' }
  const line = (w: number) => ({ fill: 'none', 'stroke-width': w })
  // Card, inner frame, and a cut of printed dots in the lower half.
  const frame = roundRect(12, 12, 106, 156, 5)
  const paper = path(roundRect(4.5, 4.5, 121, 171, 10), { 'stroke-width': 3 })
  const shade = g({ 'clip-path': sheet.clip(path(frame)), stroke: 'none' },
    path('M12 116L118 94V168H12z', { fill: tone(sheet, k, 5, 0.9) }), path('M12 150L118 130V168H12z', { fill: tone(sheet, k, 5, 1.5) }))
  // Corner mark: the letter J and a tiny four-pointed star.
  const [j, star] = ['M17.5 20H28.5M24 20V30.5a3.6 3.6 0 0 1 -7.2 0', 'M22.6 37Q23.4 42.6 29 43.4Q23.4 44.2 22.6 49.8Q21.8 44.2 16.2 43.4Q21.8 42.6 22.6 37z']
  const mark = path(j, { ...line(8), stroke: k.paper }) + path(star, { stroke: k.paper, 'stroke-width': 5 }) + path(j, line(3)) + path(star, ink)
  // The beetle: thin legs, round black shell, white head with big eyes.
  const legsD = 'M45 99L33 91 28 97M41 110L29 109 24 117M48 124L39 133 31 134M85 99L97 91 102 97M89 110L101 109 106 117M82 124L91 133 99 134'
  const legs = path(legsD, { ...line(6.5), stroke: k.paper }) + path(legsD, line(2.2))
  const shell = ellipse(65, 110, 25, 23, ink) + path('M65 94V133', { ...line(1.4), stroke: k.paper }) + path('M46.5 113Q46 101 54 95', { ...line(2), stroke: k.paper })
  const head = circle(65, 81, 15.5, { 'stroke-width': 2.4 })
    + circle(58.2, 83.4, 6.2, { 'stroke-width': 1.5 }) + circle(71.8, 83.4, 6.2, { 'stroke-width': 1.5 }) + circle(60, 82, 2.5, ink) + circle(73.6, 82, 2.5, ink)
    + path('M53 76.4L59.5 74.2M77 76.4L70.5 74.2M61 93q2 -2 4 0t4 0', line(1.4))
  const drop = path('M88 66C91 70.5 92.5 72.5 92.5 75A4.5 4.5 0 0 1 83.5 75C83.5 72.5 85 70.5 88 66z', { 'stroke-width': 1.5 })
  // Jester hat with two points, a ball on each tip, and the curled antennae coming out between them.
  const feelers = path('M63 60C61 48 59 38 52 33C46 29 41 34 44.5 38.5C47 41.5 51 39 49.5 36M67 60C69 48 71 38 78 33C84 29 89 34 85.5 38.5C83 41.5 79 39 80.5 36', line(1.8))
  const hat = path('M51.5 67C49 59 44 52 35.5 54.5C43 45 56 47 65 60.5Q58 61.5 51.5 67z', { fill: k.ink, 'stroke-width': 2 })
    + path('M78.5 67C81 59 86 52 94.5 54.5C87 45 74 47 65 60.5Q72 61.5 78.5 67z', { 'stroke-width': 2 })
    + path('M50.5 71Q65 63.5 79.5 71L78.5 66.5Q65 59 51.5 66.5z', { 'stroke-width': 1.6 })
    + circle(34, 56, 3.8, { 'stroke-width': 1.8 }) + circle(96, 56, 3.8, { fill: k.ink, 'stroke-width': 1.8 })
  const bug = g({ transform: 'rotate(-4 65 100) translate(65 100) scale(1.08) translate(-65 -100)' }, legs, shell, feelers, head, hat, drop)

  return g({ fill: k.paper, stroke: k.ink, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
    paper, shade, path(frame, line(1.2)), ellipse(65, 141, 31, 3.5, ink), bug, mark, g({ transform: 'rotate(180 65 90)' }, mark))
}
