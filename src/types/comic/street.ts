/** A rainy street at night, for the cover. The signs are your languages, and every drop of rain is a day. */
import { ellipse, g, move, n, path, rect } from '../../core/svg.ts'
import { roundRect } from '../../core/pen.ts'
import { against, mix, shade, tint } from '../../core/color.ts'
import { capHeight, fit, measure, reach, write } from '../../core/letter.ts'
import type { Ctx } from '../../core/model.ts'
import { INK, up } from './kit.ts'

/** Where a sign hangs: its middle, the room it has, and what it looks like. */
interface Slot { x: number; y: number; w: number; h: number; kind: 'bulbs' | 'tall' | 'oval' | 'box'; turn: number }
/** Where signs can hang. `free` is where the words at the top end. */
export interface Room { free: number; /** Light behind the head of the hero needs the place next to it. */ light: boolean; /** A cape or a scarf that flies to the left. */ cape: boolean }
function places(phone: boolean, { free, light, cape }: Room): Slot[] {
  if (phone) return [{ x: 88, y: 222, w: 148, h: 66, kind: 'bulbs', turn: -4 }, { x: 366, y: 220, w: 118, h: 60, kind: 'oval', turn: 5 }, ...(light ? [] : [{ x: 402, y: 346, w: 40, h: 150, kind: 'tall', turn: 0 }, { x: 52, y: 306, w: 72, h: 38, kind: 'box', turn: 3 }] as Slot[])]
  const top: Slot[] = free < 400 ? [{ x: Math.max(free + 62, 430), y: 48, w: 104, h: 48, kind: 'box', turn: 3 }] : []
  return [{ x: 134, y: 292, w: 220, h: 88, kind: 'bulbs', turn: -3 }, { x: cape ? 300 : 330, y: 284, w: cape ? 98 : 146, h: cape ? 62 : 72, kind: 'oval', turn: 4 }, ...top, ...(light ? [] : [{ x: 838, y: 116, w: 46, h: 178, kind: 'tall', turn: 0 }] as Slot[])]
}
/** For somebody whose languages are not known yet. */
const OPEN = { en: ['Open late', '24 h', 'Coffee', 'Code'], ar: ['مفتوح', '٢٤', 'قهوة', 'كود'] }

/** Half of the umbrella is 100 wide. Its top is at 0, 0. */
const DOME = 'M-100 78C-96 26-52 0 0 0S96 26 100 78C88 62 66 62 58 80 46 62 28 60 0 60S-46 62-58 80C-66 62-88 62-100 78z', RIBS = 'M0 0C-30 14-52 44-58 80M0 0C30 14 52 44 58 80M0 0V60', PERSON = 'M-20 96C-22 70 22 70 20 96 20 108 14 114 10 118 44 122 58 140 62 190H-62C-58 140-44 122-10 118-14 114-20 108-20 96z'

export function street(c: Ctx, W: number, H: number, hx: number, room: Room): { back: string; crowd: string; rain: [string, string] } {
  const { sheet, s, phone, rnd } = c, k = c.c, night = k.night ?? k.dark, black = mix(night, '#000000', 0.45), haze = mix(k.sun, night, 0.34), floor = H * (phone ? 0.72 : 0.7)
  // The light at the end of the street is behind the hero, so a dark hero stands out too.
  const sky = rect(0, 0, W, H, { fill: sheet.fade([[0, black], [0.75, night], [1, mix(night, k.sun, 0.18)]]) }) + ellipse(hx, floor - H * 0.2, W * (phone ? 0.62 : 0.4), H * 0.62, { fill: sheet.glow([[0, haze], [0.42, haze, 0.75], [1, haze, 0]]) }) + ellipse(hx, floor - H * 0.2, W * (phone ? 0.62 : 0.4), H * 0.62, { fill: sheet.tone(black, 9, 2.2), opacity: 0.3 })

  // Houses: far ones are light and low, near ones dark and high.
  let far = '', near = '', lights = '', tanks = ''
  for (const side of [-1, 1]) {
    let x = hx + side * (phone ? 34 : 46), i = 0
    while (side < 0 ? x > -4 : x < W + 4) {
      const w = (phone ? 40 : 52) + i * (phone ? 16 : 17) + rnd.between(0, 18), y = floor - (phone ? 150 : 120) - i * (phone ? 92 : 52) - rnd.between(0, 34), x0 = side < 0 ? x - w : x, d = `M${n(x0)} ${n(H)}V${n(y)}h${n(w)}V${n(H)}z`
      if (i < 2) far += d; else near += d
      if (i && i < 4 && rnd.chance(0.75)) { const tx = x0 + w * rnd.between(0.25, 0.7); tanks += `M${n(tx - 9)} ${n(y)}v-13M${n(tx + 9)} ${n(y)}v-13M${n(tx - 12)} ${n(y - 13)}h24v-17l-12-11-12 11z` }
      const cols = Math.floor((w - 10) / 13), rows = Math.floor((floor + 26 - y) / 19)
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) if (rnd.chance(0.2)) lights += `M${n(x0 + 8 + q * 13)} ${n(y + 10 + r * 19)}h6v10h-6z`
      x += side * w; i++
    }
  }
  const houses = path(far, { fill: mix(night, haze, 0.38), stroke: black, 'stroke-width': 3 }) + path(near, { fill: mix(night, '#000000', 0.18), stroke: black, 'stroke-width': 4 }) + path(tanks, { fill: black, stroke: black, 'stroke-width': 3, 'stroke-linejoin': 'round' }) + path(lights, { fill: k.sun, opacity: 0.55 })

  const known = c.cfg.skills ?? c.profile.skills, slots = places(phone, room), names = known.length ? known.map(x => ({ text: x.name, small: `${Math.round(x.share)}%` })) : OPEN[c.cfg.lang].map(text => ({ text, small: '' }))
  const signs = slots.slice(0, names.length).map((slot, i) => sign(c, slot, up(names[i].text), names[i].small, i)).join('')

  const color = mix(k.paper, '#ffffff', 0.4), wet = sheet.fade([[0, k.note, 0.42], [0.6, k.note, 0.04], [1, '#000000', 0.3]])
  // People under umbrellas, from far to near. In the middle there is room for the hero.
  const one = (x: number, y: number, r: number, fill: string, rim: string, turn: number) => g({ transform: move(x, y, r / 100, turn) }, `<use href="#${sheet.def('person', i => `<path id="${i}" d="${PERSON}"/>`)}" fill="${black}" stroke="${INK}" stroke-width="6"/>`, `<use href="#${sheet.def('dome', i => `<path id="${i}" d="${DOME}"/>`)}" fill="${fill}" stroke="${INK}" stroke-width="${n(260 / r)}" stroke-linejoin="round"/>`,
    `<use href="#dome" fill="${wet}"/>`, path(RIBS, { fill: 'none', stroke: INK, 'stroke-width': 3.4, opacity: 0.55 }), path('M-92 62C-84 26-46 7 0 6S84 26 92 62', { fill: 'none', stroke: rim, 'stroke-width': 7, 'stroke-linecap': 'round', opacity: 0.8 }), path('M0 0v-12', { stroke: INK, 'stroke-width': 7, 'stroke-linecap': 'round' }), r > 50 ? path('M-34-4l-8-10M-14-9v-9M24-8l6-11M52 6l11-8M-62 14l-11-6', { stroke: color, 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.7 }) : '')
  const row = (y: number, r: number, step: number, dark: number, free: number) => {
    let out = ''
    for (let x = rnd.between(-10, step * 0.4); x < W + r; x += step * rnd.between(0.86, 1.14)) {
      if (Math.abs(x - hx) < free) continue
      const close = Math.max(0, 1 - Math.abs(x - hx) / (W * 0.5)), base = rnd.chance(0.08) ? shade(k.hot, 0.35) : mix(mix(haze, k.sun, 0.25 * close), black, dark)
      out += one(x, y + rnd.between(-r * 0.2, r * 0.2), r * rnd.between(0.9, 1.12), base, x < hx ? k.hot : k.sun, rnd.between(-9, 9))
    }
    return out
  }
  const back = sky + houses + signs + row(floor - 6, phone ? 24 : 27, phone ? 40 : 44, 0.32, 0) + row(floor + 24, phone ? 36 : 42, phone ? 62 : 74, 0.55, phone ? 60 : 90)
  const crowd = row(H - (phone ? 92 : 84), phone ? 58 : 72, phone ? 104 : 138, 0.74, phone ? 96 : 150)

  // One drop for each day. A busy day is a long and bright one. Half of the rain falls behind the hero.
  const top = Math.max(1, s.best.count), wide = W * 0.98 + H * 0.26, T = H + 90, cols = phone ? 15 : 24, rows = Math.ceil(s.days.length / cols), drops = [['', '', ''], ['', '', '']]
  s.days.forEach((v, i) => { const t = Math.sqrt(v / top); drops[i % 2][v ? (t < 0.5 ? 1 : 2) : 0] += `M${n(((i % cols) + rnd.next()) * (wide / cols))} ${n((Math.floor(i / cols) + rnd.next()) * (T / rows))}v${n(8 + 74 * t)}` })
  const fall = sheet.anim('pour', `to{transform:translateY(${n(T)}px)}`, '.95s linear infinite')
  const rain = drops.map((d, half) => { const id = sheet.def(`rain${half}`, i => `<g id="${i}">${d.map((x, z) => (x ? path(x, { 'stroke-width': [1, 1.6, 2.6][z], opacity: [0.35, 0.6, 0.9][z] }) : '')).join('')}</g>`); return g({ transform: `translate(${n(H * 0.24)} -40) rotate(14)`, fill: 'none', stroke: color, 'stroke-linecap': 'round', opacity: half ? 0.7 : 0.9 }, g({ class: fall }, `<use href="#${id}"/><use href="#${id}" y="${n(-T)}"/>`)) }) as [string, string]
  return { back, crowd, rain }
}

/** A sign made of light. */
function sign(c: Ctx, { x, y, w, h, kind, turn }: Slot, text: string, small: string, i: number): string {
  const { sheet, phone } = c, k = c.c, glow = [k.hot, k.sun, k.hot, k.sun, k.hot, k.sun][i], red = glow === k.hot, board = kind === 'box' ? mix(k.dark, '#000000', 0.3) : red ? shade(k.hot, 0.28) : k.sun, letter = kind === 'box' ? against(tint(glow, 0.35), board) : against(red ? k.sun : INK, board)
  const blink = i === 2 ? sheet.anim('bad', '0%,88%,92%,96%,100%{opacity:1}90%,94%{opacity:.45}', '7s linear infinite') : ''
  const light = ellipse(0, 0, w * 0.95, h * (kind === 'tall' ? 0.75 : 1.25), { fill: sheet.glow([[0, glow, 0.55], [1, glow, 0]]) })
  if (kind === 'tall') {
    const letters = Array.from(text).filter(q => q !== ' ').slice(0, 9), z = Math.min((h - 18) / (letters.length * 0.96), w * 1.05), step = (h - 12) / letters.length
    return g({ transform: move(x, y, 1, turn), class: blink }, light, path(`M${n(-w / 2 - 14)} ${n(-h * 0.3)}h20M${n(-w / 2 - 14)} ${n(h * 0.3)}h20`, { stroke: INK, 'stroke-width': 5 }), path(roundRect(-w / 2, -h / 2, w, h, 7), { fill: board, stroke: INK, 'stroke-width': 4 }), path(roundRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 4), { fill: 'none', stroke: red ? k.sun : k.hot, 'stroke-width': 2 }),
      ...letters.map((q, j) => { const size = Math.min(z, fit(q, 'anton', z, w - 18)); return write(sheet, q, { font: 'anton', size, x: 0, y: -h / 2 + 6 + step * (j + 0.5) + capHeight('anton', size) / 2, anchor: 'middle', fill: letter }) }))
  }
  const room = w - (kind === 'box' ? 16 : 30), rest = small && kind === 'bulbs' ? 20 : 0, font = kind === 'oval' ? 'bangers' : 'anton', far = reach(text, font), z = Math.min(fit(text, font, h * 0.86, room), (h - (kind === 'box' ? 16 : 24) - rest) / Math.max(0.01, far.up + far.down)), base = ((far.up - far.down) * z - rest) / 2
  const words = write(sheet, text, { font, size: z, x: 0, y: base, anchor: 'middle', fill: letter, ...(kind === 'oval' && red ? { stroke: INK, width: 4 } : {}) }) + (rest ? write(sheet, small, { font: 'kalam', size: 16, x: 0, y: base + far.down * z + 21, anchor: 'middle', fill: against('#ffffff', board) }) : '')
  const real = Math.max(measure(text, font, z) + (kind === 'box' ? 18 : 34), h * 1.1), bars = path(`M${n(-real * 0.3)} ${n(-h / 2 - 12)}v16M${n(real * 0.3)} ${n(-h / 2 - 12)}v16`, { stroke: INK, 'stroke-width': 4 })
  if (kind === 'oval') return g({ transform: move(x, y, 1, turn), class: blink }, light, bars, ellipse(0, 0, real / 2, h / 2, { fill: board, stroke: INK, 'stroke-width': 4 }), ellipse(0, 0, real / 2 - 6, h / 2 - 6, { fill: 'none', stroke: red ? k.sun : k.hot, 'stroke-width': 3 }), words)
  if (kind === 'box') return g({ transform: move(x, y, 1, turn) }, light, bars, path(roundRect(-real / 2, -h / 2, real, h, 6), { fill: board, stroke: INK, 'stroke-width': 4 }), path(roundRect(-real / 2 + 4, -h / 2 + 4, real - 8, h - 8, 4), { fill: 'none', stroke: glow, 'stroke-width': 2.4 }), words)
  // Two groups of lamps that take turns.
  const lamps: [string, string] = ['', ''], gap = 11, nx = Math.max(4, Math.round((real - 10) / gap)), ny = Math.max(2, Math.round((h - 10) / gap)); let q = 0
  const lamp = (px: number, py: number) => { lamps[q++ % 2] += `M${n(px)} ${n(py)}h.1` }
  for (let j = 0; j < nx; j++) lamp(-real / 2 + 5 + (j * (real - 10)) / nx, -h / 2 + 5)
  for (let j = 0; j < ny; j++) lamp(real / 2 - 5, -h / 2 + 5 + (j * (h - 10)) / ny)
  for (let j = 0; j < nx; j++) lamp(real / 2 - 5 - (j * (real - 10)) / nx, h / 2 - 5)
  for (let j = 0; j < ny; j++) lamp(-real / 2 + 5, h / 2 - 5 - (j * (h - 10)) / ny)
  const run = [0, 1].map(j => sheet.anim(`lamp${j}`, `0%,49%{opacity:${j ? 1 : 0.35}}50%,100%{opacity:${j ? 0.35 : 1}}`, '1.1s linear infinite'))
  return g({ transform: move(x, y, 1, turn) }, light, bars, path(roundRect(-real / 2, -h / 2, real, h, 8), { fill: board, stroke: INK, 'stroke-width': 4.5 }), ...lamps.map((d, j) => path(d, { stroke: mix(k.sun, '#ffffff', 0.45), 'stroke-width': phone ? 4 : 5, 'stroke-linecap': 'round', class: run[j] })), words)
}
