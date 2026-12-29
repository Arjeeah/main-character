/** People for manga and anime. One skeleton, two ways to color it: ink with printed dots, or flat color with shadows. */
import { circle, ellipse, g, move, path, rect } from '../core/svg.ts'
import { roundRect } from '../core/pen.ts'
import { capHeight, fit, write } from '../core/letter.ts'
import type { Ctx, Mood, Option } from '../core/model.ts'
import { bars, choice } from '../types/shared/parts.ts'
import { FRINGE, HAIR_STYLES, shine } from './hair.ts'

/** Fills for one material: light side, shadow, shine. `edge` is its outline, when that is not the normal ink. */
export interface Paint { base: string; dark: string; lite: string; edge?: string }
export interface Style {
  ink: string
  line: number
  thin: number
  skin: Paint; hair: Paint; main: Paint; trim: Paint
  /** Top and bottom color of the iris, the white of the eye, the pupil, and the small chart in the iris. */
  iris: [string, string]; white: string; pupil: string; bars: string
  /** The year in flashing glasses. */
  chart: string
  blush: string
  mouth: string; tongue: string
  /** Lines on the clothes. */
  seam: string
  /** Color of the emblem badge and its text. */
  badge: [string, string]
  /** Thin light lines between locks of dark hair. */
  gap?: string
  font: string
}

export const parts = (): Option[] => [
  choice('hair', 'Hair', 'messy:Messy spiky:Spiky swept:Swept bob:Bob long:Long parted:Parted tail:Ponytail twin:Twin_tails curls:Curls hijab:Hijab hood:Hood bald:Bald'),
  choice('eyes', 'Eyes', 'bright:Bright sharp:Sharp sleepy:Sleepy closed:Closed star:Star glow:Glowing'),
  choice('face', 'Face', 'none:Nothing glasses:Glasses round:Round_glasses flash:Flashing_glasses mask:Face_mask patch:Bandage scar:Scar'),
  choice('beard', 'Beard', 'none:None goatee:Goatee short:Short long:Long'),
  choice('head', 'On the head', 'none:Nothing phones:Headphones witch:Witch_hat goggles:Goggles band:Headband beanie:Beanie ears:Cat_ears horns:Horns'),
  choice('neck', 'Around the neck', 'none:Nothing scarf:Scarf'),
  choice('outfit', 'Clothes', 'hoodie:Hoodie tee:T-shirt school:School_uniform blazer:Blazer pilot:Pilot_suit cloak:Cloak robe:Robe'),
]

const FACE = 'M-73-46C-77-14-74 14-66 38-57 63-32 84-9 100Q0 106 9 100C32 84 57 63 66 38 74 14 77-14 73-46 70-104 38-126 0-126S-70-104-73-46z'
const BODY = 'M-25 108C-34 134-72 140-106 153-136 166-148 204-154 262H154C148 204 136 166 106 153 72 140 34 134 25 108z'
const BODY_SHADE = 'M25 108C34 134 72 140 106 153 136 166 148 204 154 262H106C112 216 98 178 68 160 48 150 34 140 25 108z'

export function person(c: Ctx, st: Style, mood: Mood = 'cool'): string {
  const { sheet, look } = c, o: string[] = [], ink = st.ink
  const inked: Pen['inked'] = (d, fill, w = st.line) => { if (d) o.push(typeof fill === 'string' ? path(d, { fill, 'stroke-width': w }) : path(d, { fill: fill.base, stroke: fill.edge, 'stroke-width': w })) }
  const flat = (d: string, fill: string, opacity?: number) => { if (d && fill !== 'none') o.push(path(d, { fill, stroke: 'none', opacity })) }
  const line = (d: string, w = st.thin, color = ink) => { o.push(path(d, { fill: 'none', stroke: color, 'stroke-width': w })) }
  const covered = look.hair === 'hijab' || look.hair === 'hood', hair = HAIR_STYLES[look.hair] ?? (covered ? { front: '' } : HAIR_STYLES.messy)
  const sway = sheet.anim('sway', '50%{transform:rotate(2.2deg)}', '4.6s ease-in-out infinite', true, 'transform-box:fill-box;transform-origin:50% 0')

  // Behind the head
  for (const t of hair.tails ?? []) o.push(g({ class: sway }, path(t, { fill: st.hair.base, stroke: st.hair.edge })))
  if (look.hair === 'twin') for (const s of [-1, 1]) inked(roundRect(s * 82 - 11, -100, 22, 24, 7), st.trim)
  if (look.hair === 'hood') { inked('M-80 100C-110 20-108-92-48-138-20-158 20-158 48-138 108-92 110 20 80 100z', st.main); flat('M-80 100C-110 20-108-92-48-138-20-158 20-158 48-138 108-92 110 20 80 100z', st.main.dark) }
  if (hair.back) { inked(hair.back, st.hair); flat(hair.back, st.hair.dark) }
  if (look.outfit === 'hoodie' && look.hair !== 'hood') { inked('M-70 146C-88 110-62 78-30 86H30C62 78 88 110 70 146z', st.main); flat('M-70 146C-88 110-62 78-30 86H30C62 78 88 110 70 146z', st.main.dark) }

  outfit(c, st, { inked, flat, line, o })

  // Neck and face
  if (look.hair !== 'hijab') { inked('M-23 70V118C-14 138 14 138 23 118V70z', st.skin, st.thin); flat('M-23 78C-8 108 14 108 23 92V118C22 122 18 126 12 128 2 120-16 104-23 78z', st.skin.dark) }
  if (!covered) for (const s of [-1, 1]) o.push(g({ transform: `scale(${s} 1)` }, path('M-70-10C-86-18-94 0-88 18-84 32-74 38-66 32z', { fill: st.skin.base }), path('M-80 2C-84 10-80 20-74 24', { fill: 'none', 'stroke-width': st.thin })))
  inked(FACE, st.skin)
  const inFace = sheet.clip(`<path d="${FACE}"/>`), cast = look.hair === 'hood' ? FRINGE : hair.front
  // The shadow the hair throws on the face.
  const shadow = look.hair === 'hijab' ? 'M-90-150H90V-54C50-88-50-88-90-54z' : cast
  o.push(g({ 'clip-path': inFace, stroke: 'none' }, shadow ? path(shadow, { fill: st.skin.dark, transform: 'translate(4 11)' }) : '', path('M73-46C78 0 70 40 58 58 40 80 20 94 9 100 30 70 50 30 56-10z', { fill: st.skin.dark, opacity: 0.75 })))
  if (look.eyes === 'glow') o.push(g({ 'clip-path': inFace }, path('M-90-140H90V18C62 46 26 30 0 46-26 30-62 46-90 18z', { fill: ink, stroke: 'none', opacity: 0.9 })))
  if (st.blush && look.eyes !== 'glow' && look.face !== 'mask') for (const x of [-45, 45]) { o.push(ellipse(x, 42, 15, 8, { fill: st.blush, stroke: 'none', opacity: 0.55 })); line(`M${x - 8} 44l5-7M${x} 45l5-7M${x + 8} 44l4-6`, 1.8, st.blush) }
  if (look.eyes !== 'glow') line('M3 41 -2 50 4 51')
  if (look.face !== 'mask') mouth(st, mood, { inked, flat, line })
  if (look.face === 'scar') line('M44-22 58 34M44-6l10-3M48 12l10-3', st.thin + 0.6)
  if (look.face === 'patch') { o.push(g({ transform: 'translate(-44 46) rotate(-14)' }, path(roundRect(-19, -8, 38, 16, 6), { fill: '#fff', 'stroke-width': st.thin }), rect(-7, -8, 14, 16, { fill: st.trim.base, 'stroke-width': st.thin }), path('M-14-2h0M-14 3h0M14-2h0M14 3h0', { stroke: ink, 'stroke-width': 2.2 }))) }
  beard(st, look.beard, { inked, flat, line })

  const kind = mood === 'happy' && (look.eyes === 'bright' || look.eyes === 'sleepy') ? 'closed' : look.eyes
  if (look.face !== 'flash') for (const side of [-1, 1] as const) o.push(eye(c, st, kind, side, mood))
  for (const side of [-1, 1]) o.push(g({ transform: `translate(${side * 36} 6) scale(${-side} 1)` }, look.beard === 'long' ? path('M25-34C8-54-20-50-32-32-40-20-40-6-36 4-32-8-26-16-18-20-20-16-20-12-19-8-10-22 8-28 25-34z', { fill: st.hair.base, stroke: st.hair.edge ?? ink, 'stroke-width': st.thin }) : path(BROWS[look.eyes === 'glow' ? 'fired' : mood], { fill: ink, stroke: 'none' })))

  if (look.face === 'mask') { inked('M-68 30C-44 24-20 32 0 32S44 24 68 30C66 60 40 86 9 101Q0 106-9 101C-40 86-66 60-68 30z', st.white, st.line * 0.8); flat('M68 30C66 60 40 86 9 101 34 76 48 56 50 29z', st.skin.dark, 0.6); line('M-46 48C-20 54 20 54 46 48M-34 66C-14 72 14 72 34 66') }
  if (look.face === 'glasses' || look.face === 'round' || look.face === 'flash') glasses(c, st, look.face, o)

  // Hair and covers in front
  if (hair.front) {
    inked(hair.front, st.hair)
    const inHair = sheet.clip(`<path d="${hair.front}"/>`)
    o.push(g({ 'clip-path': inHair, stroke: 'none' }, path('M52-170C124-150 136-60 126 40L140 160H72C78 60 90-110 52-170z', { fill: st.hair.dark })))
    if (hair.lines) o.push(look.hair === 'curls' ? path(hair.lines, { fill: 'none', stroke: st.gap ?? st.hair.dark, 'stroke-width': 3 }) : path(hair.lines, { fill: st.gap ?? st.hair.dark, stroke: 'none', opacity: st.gap ? 0.55 : 1 }))
    if (hair.shine !== null) o.push(g({ 'clip-path': inHair, stroke: 'none' }, path(shine(...(hair.shine ?? [0, -30, 78] as [number, number, number])), { fill: st.hair.lite })))
  }
  if (look.hair === 'hood') {
    inked(FRINGE, st.hair, st.line * 0.8)
    o.push(path('M-96 152C-122 40-116-92-48-140-20-160 20-160 48-140 116-92 122 40 96 152 60 180-60 180-96 152zM-56 94C-34 124 34 124 56 94 82 50 84-24 60-74 44-106-44-106-60-74-84-24-82 50-56 94z', { fill: st.main.base, stroke: st.main.edge, 'fill-rule': 'evenodd' }), path('M48-140C116-92 122 40 96 152 78 166 54 172 30 174 40 150 50 124 56 94 82 50 88-30 60-78 54-104 44-128 30-150z', { fill: st.main.dark, stroke: 'none' }))
    line('M-98 70C-108-10-98-86-52-124M-74-44C-64-88-30-102 0-102M-54 112C-40 132-20 142 0 144', st.thin, st.seam)
  }
  if (look.hair === 'hijab') {
    o.push(path('M-72 92C-116 20-112-160 0-160S116 20 72 92C40 126-40 126-72 92zM-68 18C-56 60-24 88 0 98 24 88 56 60 68 18 74-40 46-84 0-84S-74-40-68 18z', { fill: st.hair.base, stroke: st.hair.edge, 'fill-rule': 'evenodd' }), path('M36-152C112-112 112 28 72 92 62 102 48 110 34 114 60 60 96 10 78-56 72-100 56-130 36-152z', { fill: st.hair.dark, stroke: 'none' }))
    const fold = st.gap ?? ink
    inked('M-74 88C-120 116-128 150-96 168-40 194 60 192 100 166 126 146 116 110 74 88 46 118-46 118-74 88z', st.hair); flat('M34 112C52 106 66 98 74 88 116 110 126 146 100 166 80 178 50 184 24 185 70 170 76 134 34 112z', st.hair.dark)
    line('M-84-30C-84-90-56-130-14-142M-70-44C-62-84-36-108-6-114M-80 104C-50 146 20 156 66 140M-100 136C-60 172 20 178 70 164', st.thin, fold); flat('M-88-40C-86-96-60-130-20-146-52-120-74-86-76-44-78-32-88-28-88-40z', st.hair.lite, 0.5)
  }
  headwear(c, st, { inked, flat, line, o })
  if (look.neck === 'scarf') scarf(c, st, { inked, flat, line, o })

  const breathe = sheet.anim('breathe', '50%{transform:translateY(-2.6px)}', '4s ease-in-out infinite', true)
  return g({ class: breathe }, g({ transform: move(200, 194), stroke: ink, 'stroke-width': st.line, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, ...o))
}

interface Pen { inked: (d: string, fill: string | Paint, w?: number) => void; flat: (d: string, fill: string, opacity?: number) => void; line: (d: string, w?: number, color?: string) => void; o: string[] }

export const BROWS: Record<Mood, string> = {
  cool: 'M-26-31C-12-45 10-45 24-35 10-39-10-38-25-26z', happy: 'M-26-35C-12-50 10-50 24-40 10-44-10-43-25-30z',
  fired: 'M-28-42C-12-43 10-35 25-18L21-14C8-26-12-33-29-33z', shock: 'M-25-46C-12-58 10-57 22-50 10-52-10-52-24-41z',
}
export const WHITES: Record<string, string> = {
  bright: 'M-22 0C-21-15-11-24 2-24 14-24 22-15 22-3 22 12 13 23 1 23-11 23-20 14-22 0z', sharp: 'M-25-8C-12-18 9-15 22 3 12 14-10 15-20 5z', sleepy: 'M-23 0C-14-8 10-9 22-2 21 10 12 19 1 19-11 19-20 11-23 0z',
}
export const LASHES: Record<string, string> = {
  bright: 'M-30 4C-27-17-13-31 3-30 17-29 26-18 26-3 20-15 12-21 2-21-10-21-18-12-21-1-24 2-27 3-30 4zM-25-8-35-10-27-17z', sharp: 'M-33-14C-15-28 11-24 25 4 10-11-10-15-25-6-28-7-31-10-33-14z', sleepy: 'M-29 2C-16-13 13-14 27-3 12-7-10-6-21 3-24 4-27 4-29 2z',
}

/** One eye. The year of the user is a small chart at the bottom of the iris. */
function eye(c: Ctx, st: Style, kind: string, side: -1 | 1, mood: Mood): string {
  const { sheet, s } = c, x = side * 36, flip = `translate(${x} 8) scale(${-side} 1)`, ink = st.ink
  if (kind === 'closed') return g({ transform: flip, fill: 'none', 'stroke-width': 6 }, path('M-23 8C-14-10 12-10 23 6'), path('M-23 8l-8 1M-19 1l-8-4', { 'stroke-width': 3.4 }))
  if (kind === 'glow') return g({ transform: flip, stroke: 'none' }, ellipse(-1, -1, 36, 24, { fill: sheet.glow([[0, st.trim.base, 0.75], [1, st.trim.base, 0]]) }), path('M-27-13C-10-14 10-6 21 5 6 10-12 8-20 2z', { fill: st.trim.base }), path('M-14-5C-4-6 4-2 10 3 2 5-6 4-11 1z', { fill: '#fff' }))
  const base = kind === 'star' ? 'bright' : kind, white = WHITES[base] ?? WHITES.bright, wide = mood === 'shock' ? 0.68 : 1
  const [rx, ry, dy] = base === 'sharp' ? [11, 14.5, -1] : base === 'sleepy' ? [14, 18, 1] : [15.5, 20.5, 1]
  const inEye = sheet.clip(`<path d="${white}" transform="${`translate(${x} 8) scale(${-side} 1)`}"/>`)
  const blink = sheet.anim('blink', '0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.08)}', '5.4s ease-in infinite', true, 'transform-box:fill-box;transform-origin:50% 60%')
  const inIris = sheet.clip(ellipse(x, 8 + dy, rx * wide, ry * wide))
  const star = 'M0-11 3-3 11-3 5 2 7 10 0 5-7 10-5 2-11-3-3-3z'
  return g({ class: blink },
    path(white, { transform: flip, fill: st.white, stroke: 'none' }),
    g({ 'clip-path': inEye, stroke: 'none' },
      ellipse(x, 8 + dy, rx * wide, ry * wide, { fill: sheet.fade([[0.15, st.iris[0]], [0.95, st.iris[1]]]), stroke: ink, 'stroke-width': 2.2 }),
      g({ 'clip-path': inIris }, path(bars(s.weeks, x - rx, (rx * 2) / Math.max(1, s.weeks.length), 8 + dy + ry * 0.94, ry * 0.8, ((rx * 2) / Math.max(1, s.weeks.length)) * 0.66), { fill: st.bars, opacity: 0.85 })),
      kind === 'star' ? path(star, { transform: move(x, 8, 1.05), fill: '#fff' }) : ellipse(x, 7 + dy, rx * 0.42 * wide, ry * 0.46 * wide, { fill: st.pupil }),
      path('M-30-34H30V-15C12-24-12-22-30-8z', { transform: flip, fill: ink, opacity: 0.26 })),
    kind === 'star' ? '' : g({ fill: '#fff', stroke: 'none' }, ellipse(x - 5.5, base === 'sharp' ? 2 : -2, base === 'sharp' ? 3.8 : 5.6, base === 'sharp' ? 4.2 : 6.8), circle(x + 6.5, base === 'sharp' ? 11 : 17, base === 'sharp' ? 1.9 : 3)),
    path(LASHES[base] ?? LASHES.bright, { transform: flip, fill: ink, stroke: 'none' }),
    path(base === 'sharp' ? 'M-15 11C-6 17 6 16 13 10' : base === 'sleepy' ? 'M-12 21C-4 25 6 25 13 20M-22-11C-10-19 12-19 22-11' : 'M-12 25C-4 29 6 29 13 24M-20-31C-9-39 11-39 21-30', { transform: flip, fill: 'none', 'stroke-width': st.thin * 0.8 }))
}

function mouth(st: Style, mood: Mood, { inked, flat, line }: Omit<Pen, 'o'>) {
  if (mood === 'happy') { inked('M-18 63C-6 69 9 69 19 61 19 80 9 89 1 89-8 89-18 79-18 63z', st.mouth, st.thin); flat('M-15 66C-5 71 8 71 17 65L16 71C6 76-6 76-14 72z', '#fff'); flat('M-8 82C-3 76 6 76 11 81 6 88-3 88-8 82z', st.tongue) }
  else if (mood === 'fired') { inked('M-22 66C-8 60 10 60 23 65L18 82C8 87-8 87-17 82z', st.mouth, st.thin); flat('M-19 67C-7 63 9 63 20 66L18 72C8 69-8 69-17 73z', '#fff'); flat('M-10 82C-4 77 6 77 12 81 6 85-4 85-10 82z', st.tongue) }
  else if (mood === 'shock') inked('M1 62C9 62 11 69 10 75 8 83-6 83-8 75-9 69-6 62 1 62z', st.mouth, st.thin)
  else line('M-13 70C-5 75 7 75 15 67', st.thin + 0.5)
}

function beard(st: Style, kind: string, { inked, line }: Omit<Pen, 'o'>) {
  if (kind === 'goatee') inked('M-13 84C-6 90 8 90 15 84 16 98 8 112 1 118-6 112-13 98-13 84z', st.hair, st.thin)
  if (kind === 'short') inked('M-70 16C-62 44-44 56-26 58-14 50 14 50 28 58 46 56 62 44 70 16 68 58 36 92 9 106Q0 111-9 106C-36 92-68 58-70 16z', st.hair, st.line * 0.8)
  if (kind === 'long') { inked('M-70 14C-60 44-46 54-28 56-14 48 14 48 30 56 48 54 62 44 70 14 74 70 58 120 38 158 30 182 14 206 0 222-14 206-30 182-38 158-58 120-74 70-70 14z', st.hair); line('M-34 78C-34 116-22 156-8 190M34 78C34 116 24 154 10 186M0 96V176', st.thin, st.gap ?? st.ink) }
  if (kind === 'short' || kind === 'long') line('M-14 70C-6 74 8 74 16 68', st.thin + 1, kind === 'short' && st.gap ? st.gap : st.ink)
}

function glasses(c: Ctx, st: Style, kind: string, o: string[]) {
  const shapes = kind === 'round' ? [circle(-36, 10, 27), circle(36, 10, 27)] : [path(roundRect(-65, -13, 56, 42, 12)), path(roundRect(9, -13, 56, 42, 12))]
  if (kind === 'flash') {
    const clip = c.sheet.clip(shapes.join('')), glint = c.sheet.anim('glint', '0%,58%{transform:translateX(-120px)}80%,100%{transform:translateX(150px)}', '5s ease-in-out infinite')
    o.push(g({ fill: '#fff' }, ...shapes), g({ 'clip-path': clip, stroke: 'none' }, path(bars(c.s.weeks, -65, 130 / Math.max(1, c.s.weeks.length), 29, 28, 84 / Math.max(1, c.s.weeks.length)), { fill: st.chart }), path('M-40-20h24L-44 36h-24zM34-20h24L30 36h-24z', { fill: '#fff' }), path('M-16-26h18L-26 40h-18z', { fill: st.trim.base, opacity: 0.5, class: glint })))
  } else o.push(g({ fill: '#fff', 'fill-opacity': 0.18 }, ...shapes), path(kind === 'round' ? 'M-52-2-42-12M20-2 30-12' : 'M-56 2-46-8M18 2 28-8', { stroke: '#fff', 'stroke-width': 3.4, opacity: 0.9 }))
  o.push(path('M-9 6C-4 1 4 1 9 6M-64 2-76-4M64 2 76-4', { fill: 'none', 'stroke-width': st.line }))
}

function headwear(c: Ctx, st: Style, { inked, flat, line, o }: Pen) {
  const { head } = c.look
  if (head === 'phones') { line('M-88 2C-104-196 104-196 88 2', st.line * 2 + 9); line('M-88 2C-104-196 104-196 88 2', 9, st.trim.base); for (const s of [-1, 1]) o.push(g({ transform: `scale(${s} 1)` }, path(roundRect(-108, -22, 30, 62, 13), { fill: st.trim.base }), path(roundRect(-108, -14, 11, 46, 6), { fill: st.trim.dark, stroke: 'none' }))) }
  if (head === 'witch') { inked('M-80-92C-68-140-44-184 12-188 48-188 72-172 92-146 74-152 60-148 56-136 64-118 72-104 80-92z', st.main); flat('M30-187C60-184 78-166 92-146 74-152 60-148 56-136 64-118 72-104 80-92H34C44-124 48-160 30-187z', st.main.dark); inked('M-82-96C-40-78 40-78 82-96L74-122C40-104-36-104-74-122z', st.trim); inked('M-164-72C-110-112-60-106-80-94-40-76 40-76 80-94 60-106 110-112 164-72 96-38-96-38-164-72z', st.main); flat('M80-94C60-106 110-112 164-72 130-54 80-46 30-46 80-58 104-70 80-94z', st.main.dark) }
  if (head === 'goggles') { inked('M-92-88C-40-62 40-62 92-88L94-66C40-40-40-40-94-66z', st.main.dark, st.thin); for (const x of [-32, 32]) o.push(ellipse(x, -74, 31, 25, { fill: st.trim.base }), ellipse(x, -74, 21, 16, { fill: c.sheet.fade([[0, '#ffffff'], [1, st.iris[1]]]), 'stroke-width': st.thin }), path(`M${x - 12}-74l12-10`, { stroke: '#fff', 'stroke-width': 4 })) }
  if (head === 'band') { const wave = c.sheet.anim('wave', '50%{transform:rotate(7deg)}', '2.2s ease-in-out infinite', true, 'transform-box:fill-box;transform-origin:0 0'); o.push(g({ class: wave }, path('M84-64C116-66 134-50 158-58 148-40 132-34 112-38 130-26 142-10 160-8 138 4 110-14 84-48z', { fill: st.trim.base }))); inked('M-90-70C-40-42 40-42 90-70L88-44C40-18-40-18-88-44z', st.trim); flat('M40-52C60-56 76-62 90-70L88-44C72-34 56-28 36-26z', st.trim.dark); inked(roundRect(-19, -51, 38, 22, 5), st.white, st.thin); o.push(g({ stroke: 'none' }, write(c.sheet, c.cfg.emblem || '★', { font: st.font, size: fit(c.cfg.emblem || '★', st.font, 17, 32), x: 0, y: -40 + capHeight(st.font, 17) / 2, anchor: 'middle', fill: st.ink }))) }
  if (head === 'beanie') { inked('M-90-66C-96-150-46-176 0-176S96-150 90-66z', st.main); flat('M34-172C88-152 96-120 90-66H50C62-104 58-146 34-172z', st.main.dark); line('M-40-164C-54-140-58-116-56-90M0-176V-90M40-164C54-140 58-116 56-90'); inked('M-96-78C-40-104 40-104 96-78L93-46C40-68-40-68-93-46z', st.trim); flat('M50-92C68-90 84-84 96-78L93-46C80-52 64-57 46-60z', st.trim.dark) }
  if (head === 'horns') for (const s of [-1, 1]) o.push(g({ transform: `scale(${s} 1)` }, path('M-26-134C-52-138-76-156-80-186-94-160-84-120-54-104-42-108-32-120-26-134z', { fill: st.trim.base }), path('M-54-104C-84-120-94-160-80-186-80-150-66-126-44-112z', { fill: st.trim.dark, stroke: 'none' }), path('M-46-116-36-132M-62-122-50-140', { fill: 'none', 'stroke-width': st.thin })))
  if (head === 'ears') for (const s of [-1, 1]) o.push(g({ transform: `scale(${s} 1)` }, path('M-92-86C-104-126-100-162-90-184-66-170-42-150-28-130z', { fill: st.hair.base }), path('M-82-104C-90-130-88-150-84-164-68-154-54-142-44-130z', { fill: st.trim.base, stroke: 'none' })))
}

function scarf(c: Ctx, st: Style, { inked, flat, line, o }: Pen) {
  const fly = c.sheet.anim('fly', '50%{transform:rotate(-5deg)}', '3.4s ease-in-out infinite', true, 'transform-box:fill-box;transform-origin:0 0')
  o.push(g({ class: fly }, path('M44 134C96 126 116 168 172 150 162 176 176 190 184 204 128 216 92 200 40 168z', { fill: st.trim.base }), path('M44 152C92 150 116 190 180 194L184 204C128 216 92 200 40 168z', { fill: st.trim.dark, stroke: 'none' })))
  inked('M-76 74C-40 104 40 104 76 72 98 100 92 132 72 146 30 168-30 168-72 146-94 130-96 100-76 74z', st.trim)
  flat('M76 72C98 100 92 132 72 146 58 154 42 159 26 161 62 138 74 108 60 84z', st.trim.dark); line('M-68 100C-34 124 22 124 54 110M-74 126C-40 144 10 146 42 138')
}

function outfit(c: Ctx, st: Style, { inked, flat, line: draw, o }: Pen) {
  const line = (d: string, w = st.thin, color = st.seam) => draw(d, w, color)
  const kind = c.look.outfit, badge = (x: number, y: number, size = 24) => o.push(g({ transform: move(x, y) }, circle(0, 0, size, { fill: st.badge[0], 'stroke-width': st.thin + 0.6 }), g({ stroke: 'none' }, write(c.sheet, c.cfg.emblem || '★', { font: st.font, size: fit(c.cfg.emblem || '★', st.font, size * 1.05, size * 1.5), x: 0, y: capHeight(st.font, size * 1.05) / 2, anchor: 'middle', fill: st.badge[1] }))))
  if (kind === 'cloak') {
    inked('M-46 104C-96 126-160 150-190 262H190C160 150 96 126 46 104z', st.main); flat('M46 104C96 126 160 150 190 262H132C132 200 96 150 46 104z', st.main.dark)
    inked('M-6 140C-22 176-30 216-32 262H34C32 216 24 176 8 140z', st.trim.dark); line('M-100 154C-120 186-128 224-130 262M100 154C120 186 128 224 130 262')
    inked('M-70 118C-60 92-34 96 0 96S60 92 70 118C50 148 24 152 0 152S-50 148-70 118z', st.main); flat('M20 98C44 94 62 98 70 118 56 140 36 148 16 151 44 134 44 112 20 98z', st.main.dark); badge(0, 152, 17); return
  }
  inked(BODY, st.main); flat(BODY_SHADE, st.main.dark); line('M-108 186C-100 212-102 238-108 262M108 186C100 212 102 238 108 262')
  if (kind === 'tee') { inked('M-40 128C-30 160 30 160 40 128L32 118C22 146-22 146-32 118z', st.trim, st.thin); badge(0, 208, 27) }
  if (kind === 'hoodie') { inked('M-72 146C-86 116-60 100-34 108-24 140 24 140 34 108 60 100 86 116 72 146 40 178-40 178-72 146z', st.main); flat('M34 108C60 100 86 116 72 146 56 162 36 168 16 170 48 150 50 126 34 108z', st.main.dark); line('M-26 164V206M26 164V200', st.line * 0.9, st.trim.base); line('M-26 206v10M26 200v10', st.line * 2); badge(0, 222, 20) }
  if (kind === 'school') { inked('M-38 100C-44 118-44 134-40 146-20 166 20 166 40 146 44 134 44 118 38 100 28 132-28 132-38 100z', st.main); flat('M38 100C44 118 44 134 40 146 28 158 12 162-2 162 24 146 30 126 38 100z', st.main.dark); line('M0 132V262'); for (const y of [182, 214, 246]) o.push(circle(0, y, 6.5, { fill: st.trim.base, 'stroke-width': st.thin })); badge(-58, 190, 13) }
  if (kind === 'blazer') { inked('M-34 116 0 210 34 116C20 142-20 142-34 116z', st.white, st.thin); inked('M-9 142H9L6 156 13 214 0 230-13 214-6 156z', st.trim, st.thin); inked('M-34 112-60 134-54 178-34 182 0 262H-8L-70 190-78 144z', st.main, st.thin); inked('M34 112 60 134 54 178 34 182 0 262H8L70 190 78 144z', st.main.dark, st.thin); badge(-66, 214, 14) }
  if (kind === 'pilot') { inked('M-46 98C-58 122-56 142-48 154-20 176 20 176 48 154 56 142 58 122 46 98 30 132-30 132-46 98z', st.trim); flat('M46 98C58 122 56 142 48 154 34 166 16 170 0 170 30 150 38 126 46 98z', st.trim.dark); line('M6 170C10 200 10 232 6 262', st.line); inked('M-128 176-96 160-70 262H-100zM128 176 96 160 70 262H100z', st.trim.dark, st.thin); badge(-42, 212, 17) }
  if (kind === 'robe') { inked('M-30 108C-44 128-60 140-76 146L30 262H76L-8 158C-22 142-28 126-30 108z', st.trim, st.thin); inked('M30 108C44 128 60 140 76 146L-26 262H-72L8 158C22 142 28 126 30 108z', st.white, st.thin); badge(74, 210, 15) }
}
