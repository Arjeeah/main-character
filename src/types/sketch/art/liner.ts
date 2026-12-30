/** A colossal ocean liner at night: a black silhouette with lit windows, in a box of 640 by 210. The bow points right, the waterline is y = 186. */
import { g, path, n } from '../../../core/svg.ts'
import type { Sheet } from '../../../core/svg.ts'
import { smooth } from '../../../core/pen.ts'
import type { P } from '../../../core/pen.ts'
import { hatch } from './kit.ts'
import type { Ink } from './kit.ts'

const WATER = 186
const STERN = 14
const BOW = 626
/** The main deck edge amidships, and the top of the highest deck (the bridge and the funnels stand on it). */
const DECK = 141
const TOP = DECK - 50

/** Height of the main deck edge at x: low amidships, a little up at the stern, far up at the bow. */
const sheer = (x: number): number => x < 250 ? DECK - 5 * ((250 - x) / 236) ** 2 : DECK - 28 * ((x - 250) / 376) ** 4

/** A line that follows the hull. `f` = 0 is the deck edge, 1 is the waterline. */
function strake(f: number, x0 = STERN, x1 = BOW): string {
  const pts: P[] = []
  for (let i = 0; i <= 18; i++) { const x = x0 + (x1 - x0) * i / 18; pts.push([x, sheer(x) + f * (WATER - sheer(x))]) }
  return smooth(pts)
}

/** A dash pattern for a row of lit windows, `on` wide and `off` apart, with some of them dark. */
const lights = (seed: number, on: number, off: number): string =>
  Array.from({ length: 13 }, (_, i) => `${on} ${n(off + ((i * i + seed) % 5 ? 0 : on + off) + ((i + seed) % 11 ? 0 : 2 * (on + off)))}`).join(' ')

// The decks of the superstructure: [aft end, front end, top], from the lowest up. The fourth is the boat deck.
const TIERS: [number, number, number][] = [[56, 526, DECK - 8], [78, 514, DECK - 16], [100, 502, DECK - 24], [124, 490, DECK - 34], [150, 478, DECK - 42], [180, 466, TOP]]
// The middle of each funnel's foot, from the front one back.
const FUNNELS = [376, 304, 232]
const FUNNEL_TOP = TOP - 51

/** One funnel, leaning back, with a lip on top. */
const funnel = (cx: number): string => `M${cx - 18} ${TOP + 1}L${cx - 25} ${FUNNEL_TOP + 5}l-1 -2.5L${cx + 8} ${FUNNEL_TOP - 0.5}l1 2.5L${cx + 18} ${TOP + 1}z`
/** A band across a funnel, `t` of the way down from its top. */
const band = (cx: number, t: number): string => `M${n(cx - 25 + 7 * t)} ${n(FUNNEL_TOP + 5 + 47 * t)}L${n(cx + 9 + 9 * t)} ${n(FUNNEL_TOP + 2 + 50 * t)}`

/**
 * A fine line of smoke from funnel number `i` (0 is the front one). `j` picks the line in its bundle, 0 is the lowest.
 * The bundles lie in lanes above each other and share one wave, so no two lines cross.
 */
function smoke(i: number, j: number, len: number): string {
  const x0 = FUNNELS[i] - 20 + j * 10, rise = (2 - i) * 7 + j * 2.2 + 4, pts: P[] = []
  for (let d = 0; d <= len; d += 18) {
    const x = x0 - d, wide = 1 + (400 - x) / 900
    pts.push([x, FUNNEL_TOP + 2.5 - j * 0.7 - rise * wide * (1 - Math.exp(-d / 30)) + Math.min(1, d / 50) * (1.2 + (400 - x) / 170) * Math.sin(x / 23)])
  }
  return smooth(pts)
}

export function liner(sheet: Sheet, k: Ink): string {
  // Hull: deck edge from stern to bow, the raked stem, the flat cut under water, the round stern.
  const hull = strake(0) + `Q608 146 598 ${WATER}L594 200H44L38 ${WATER}C26 181 10.5 171 11 154Q11.5 144 ${STERN} ${n(sheer(STERN))}z`
  // Everything solid, in one list, so it can be drawn twice: once in white a little higher (the rim), once in black.
  const foot = (i: number): number => i ? TIERS[i - 1][2] + 1 : DECK + 6
  const solid = path(hull)
    + path(TIERS.map(([a, b, top], i) => `M${a} ${foot(i)}V${top}H${b - 3}L${b} ${foot(i)}z`).join(''))
    + path(`M418 ${TOP + 1}v-32h41l4 32zM412 ${TOP - 20}v-2.2h56v2.2zM429 ${TOP - 30}v-8h24l2 8z`) // bridge tower, its wings, the house on top
    + path(FUNNELS.map(funnel).join(''))
    + path(`M258 ${TOP + 1}v-4h20v4zM330 ${TOP + 1}v-4h20v4zM398 ${TOP + 1}v-3h12v3zM157 ${TOP + 9}v-3.5h13v3.5zM106 ${DECK - 23}v-3h10v3z`) // small houses on the roofs
    + path(`M536 ${n(sheer(536) + 1)}v-5h12l2 4z`) // small house on the foredeck
  const rim = g({ fill: k.paper, transform: 'translate(0 -1.5)' }, solid)
  const body = g({ fill: k.ink }, solid)

  // On the hull, cut to its shape: three long white lines, seven rows of portholes, the anchor.
  const lines = [0.07, 0.5, 0.9].map((f, i) => path(strake(f, 8), { 'stroke-width': i ? 0.45 : 0.8 })).join('')
  const rows = [0.17, 0.25, 0.33, 0.41, 0.6, 0.68, 0.76].map((f, i) => path(strake(f, 40, 590), { 'stroke-width': 0.85, 'stroke-linecap': 'round', 'stroke-dasharray': lights(i * 3 + 1, 0, 3.2) })).join('')
  const anchor = path('M594.5 136v6.5M591.5 140.2q3 3.8 6 0M593.3 137.6h2.4', { 'stroke-width': 0.8 })
  const hullMarks = g({ 'clip-path': sheet.clip(path(hull)), fill: 'none', stroke: k.paper }, lines, rows, anchor)

  // Windows and a railing line on every deck, lifeboats along the boat deck.
  const row = (a: number, b: number, y: number, h: number, seed: number, on = 1, off = 1.7): string => path(`M${a} ${n(y)}H${b}`, { 'stroke-width': h, 'stroke-dasharray': lights(seed, on, off) })
  const decks = TIERS.map(([a, b, top], i) =>
    (i < 3 ? row(a + 4, b - 7, top + 2.8, 1, i) + row(a + 6, b - 8, top + 5.7, 1, i + 5) : row(a + 5, b - 8, top + (i === 3 ? 3 : 4), 1.5, i, 1.2, 2.2))
    + path(`M${a} ${top + 0.4}H${b - 3}`, { 'stroke-width': 0.5 })).join('')
  const boats = path(`M190 ${TIERS[3][2] + 7.4}H462`, { 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-dasharray': '4.5 6.5' })
  const bridge = path(`M422 ${TOP - 26.6}H460.5`, { 'stroke-width': 2.6, 'stroke-dasharray': '2.6 0.5' }) // the wide window band of the bridge
    + [5, 10.5, 16].map((up, i) => row(422, 462 - up / 8, TOP - up, 1.3, 3 * i + 3)).join('') + row(432, 454, TOP - 34, 1.2, 1, 1.2, 1.2)
  const bands = path(FUNNELS.map(cx => band(cx, 0.12) + band(cx, 0.21)).join(''), { 'stroke-width': 1.1 })
  // Fine pen hatching down the front of each funnel, where the light falls.
  const shine = path(FUNNELS.map(cx => `M${cx + 9.8} ${FUNNEL_TOP + 16}L${cx + 15.6} ${TOP - 3}h-5L${cx + 5.4} ${FUNNEL_TOP + 18}z`).join(''), { fill: hatch(sheet, k, 1.7, 0.35, 80, true), stroke: 'none' })
  const marks = g({ fill: 'none', stroke: k.paper }, decks, boats, bridge, shine, bands)

  // Masts, stays, the radar mast and the two staffs: thin black pen lines.
  const foreTop = FUNNEL_TOP + 6, mainTop = FUNNEL_TOP - 2, radar = TOP - 38
  const rig = path(
    `M566 ${n(sheer(566))}V${foreTop}m-5 16h10m-7 -8h4M196 ${TOP}V${mainTop}m-5.5 16h11` // two masts with a yard each
    + `M${BOW - 2} ${n(sheer(BOW - 2))}L566 ${foreTop}L441 ${radar - 13}M196 ${mainTop}L11 ${n(sheer(STERN) - 14)}` // stays: stem to foremast to bridge, main mast to stern
    + `M566 ${foreTop}L534 ${n(sheer(534))}M196 ${mainTop}L210 ${TOP}M196 ${mainTop}L174 ${TOP + 8}` // shrouds
    + `M441 ${radar}v-19m-5.5 7h11m-9 4h7m-3.5 4l4.5 -2` // radar mast
    + `M${STERN + 1} ${n(sheer(STERN))}L10 ${n(sheer(STERN) - 16)}M${BOW - 3} ${n(sheer(BOW - 3))}l2 -8`, // flag staff at the stern, jack staff at the bow
    { fill: 'none', stroke: k.ink, 'stroke-width': 0.5 })
  const flag = path(`M10.2 ${n(sheer(STERN) - 15.5)}l-7 1.6l6.2 2.6z`, { fill: k.ink })
  // Two tiny cranes on the stern: a thick post, a thin jib and its hook line.
  const crane = (x: number, reach: number): string => `M${x} ${n(sheer(x) - 5.5)}l${-reach} ${n(-reach * 0.8)}v6.5`
  const cranes = path(`M48 ${n(sheer(48))}v-6.5M29 ${n(sheer(29))}v-6.5`, { stroke: k.ink, 'stroke-width': 2.6 })
    + path(crane(48, 13) + crane(29, 9), { fill: 'none', stroke: k.ink, 'stroke-width': 0.7 })

  // Smoke: a few fine broken pen lines drifting back from every funnel, black and white side by side.
  const plume = (j: number, len: number): string => FUNNELS.map((_, i) => smoke(i, j, len + i * 26)).join('')
  const broken = '70 4 30 6 110 5 18 7'
  const smokeDark = path(plume(0, 100) + plume(2, 180), { fill: 'none', stroke: k.ink, 'stroke-width': 0.55, 'stroke-dasharray': broken })
  const smokeStart = path(plume(0, 36) + plume(2, 54), { fill: 'none', stroke: k.ink, 'stroke-width': 0.9, 'stroke-linecap': 'round' })
  const smokeLight = path(plume(1, 140), { fill: 'none', stroke: k.paper, 'stroke-width': 0.7, 'stroke-dasharray': broken })

  return g({}, smokeDark, smokeStart, smokeLight, rig, flag, cranes, rim, body, hullMarks, marks)
}
