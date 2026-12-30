/** Puts a character together from its parts. Origin of the body: between the eyes. The head has its own size, so it can grow and tilt. */
import { move, rect } from '../core/svg.ts'
import { OWN, type Config, type Ctx, type Mood, type TypeId } from '../core/model.ts'
import { behind, collarBack, neckwear, sign, tails } from './back.ts'
import { arms, clothes, grip, outfitBack, shoulders } from './body.ts'
import { brows, eyes, glasses } from './eyes.ts'
import { head, headBack, marks, nose } from './face.ts'
import { finish } from './finish.ts'
import { hairBack, hairFront } from './hair.ts'
import { BRIMS, COVERS, hat, hatBack, OPEN } from './hats.ts'
import { Kit, type Finish, type Tone } from './kit.ts'
import { boxOfLayer, layers, matrixOf, type Layer, type Place } from './layers.ts'
import { BLANK } from './look.ts'
import { effect } from './magic.ts'
import { beard, mask, mouth } from './mouth.ts'
import { apply, grow, shift, spin, times, type Matrix } from './shape.ts'
import { friend, hold } from './things.ts'

export interface Tones { skin: Tone; hair: Tone; tips: Tone; hat: Tone; suit: Tone; armor: Tone; metal: Tone; cloth: Tone; glow: Tone; white: Tone; pal: Tone; eye: [string] }

export class Rig extends Kit {
  readonly c: Ctx
  readonly look: Record<string, string>
  readonly t: Tones
  /** Drawings people made themselves. */
  readonly own: Layer[]
  /** A hood, a hijab or a helmet: no hair and no ears. */
  readonly covered: boolean
  /** Hair only shows below this line, because of a hat. */
  readonly cover?: [number, number]
  /** The face is in the dark: only the eyes shine. */
  readonly dark: boolean

  constructor(c: Ctx, f: Finish) {
    const look = { ...BLANK, ...c.cfg.look }, on = look.light, lamp = (hex: string) => f.rim ?? hex
    super(c.sheet, f, [on === 'left' || on === 'both' ? lamp(look.lighta) : '', on === 'right' || on === 'both' ? lamp(look.lightb) : ''], Number(look.line) / 100)
    this.c = c; this.look = look; this.own = c.cfg.own?.layers ?? []; this.covered = COVERS.has(look.hat); this.cover = BRIMS[look.hat]; this.dark = look.who === 'shadow'
    const t = f.tone
    this.t = { skin: t(look.skin, 'skin'), hair: t(look.hairc, 'hair'), tips: t(look.tips, 'hair'), hat: t(look.hatc, 'cloth'), suit: t(look.suit, 'cloth'), armor: t(look.armor, 'cloth'), metal: t(look.metal, 'metal'), cloth: t(look.cloth, 'cloth'), glow: t(look.glow, 'light'), white: t('#f7f4ec', 'cloth'), pal: t(look.friendc, 'cloth'), eye: [c.cfg.type === 'manga' || c.cfg.type === 'sketch' ? f.ink : look.eye] }
  }
  num(id: string): number { const v = Number(this.look[id]); return Number.isFinite(v) ? v : Number(BLANK[id]) || 0 }
  tone(hex: string, role: Parameters<Finish['tone']>[1]): Tone { return this.f.tone(hex, role) }
}

/** Where a character sits in its box of 400 by 440. In the cartoon world people have big heads and short legs. */
interface Seat { x: number; y: number; scale: number; head: [number, number]; body?: [number, number, number]; legs?: number }
/** The line of the eyes in every world, and the ground the cartoon people stand on. The panels are drawn for these numbers. */
const EYES: Record<TypeId, number> = { comic: 148, manga: 202, anime: 202, cartoon: 155, sketch: 202 }, GROUND = 418
const SEATS: Record<TypeId, Seat> = {
  comic: { x: 200, y: 154, scale: 0.92, head: [-6.6, 0.82] }, manga: { x: 200, y: 208, scale: 0.92, head: [-6.6, 0.86] }, anime: { x: 200, y: 208, scale: 0.92, head: [-6.6, 0.86] },
  cartoon: { x: 200, y: 164, scale: 0.88, head: [-10, 0.98], body: [48, 0.62, 0.52], legs: 306 },
  sketch: { x: 200, y: 208, scale: 0.92, head: [-6.6, 0.86] },
}

/** How far the parts on top of a head reach above the eyes, measured. A plain head ends at 126. */
const HATS: Record<string, number> = { hood: 176, hijab: 160, turban: 192, ghutra: 176, shanna: 186, cap: 188, beanie: 220, fedora: 190, cowboy: 194, straw: 176, witch: 228, chef: 212, grad: 184, hard: 188, helmet: 170, knight: 232, crown: 210, halo: 204, horns: 204, ears: 218 }
const HEADS: Record<string, number> = { robot: 190, cat: 194, fox: 230, bear: 168, bunny: 264, bird: 178, dragon: 206, alien: 192 }
const HAIRS: Record<string, number> = { none: 126, buzz: 144, mohawk: 212, flame: 220, bun: 228, spiky: 192, pompadour: 192, afro: 176, messy: 178, undercut: 172 }
const reach = ({ hat = 'none', hair = 'none', who = 'human', hairsize = '100' }: Record<string, string>, own: Layer[] = []): number => {
  let top = Math.max(HEADS[who] ?? 126, HATS[hat] ?? (HAIRS[hair] ?? 162) * (Number(hairsize) / 100 || 1))
  // Drawings on the head can reach higher than every hat.
  for (const x of own) if (x.on === 'head' || x.on === 'nape') { const b = boxOfLayer(x), m = matrixOf(x); for (const px of [b.x, b.x + b.w]) for (const py of [b.y, b.y + b.h]) top = Math.max(top, -apply(m, px, py)[1]) }
  return Math.min(330, top)
}

/** The parts of the settings that say how a character stands. */
type Pose = Pick<Config, 'type' | 'look' | 'own'>

/** Sizes and turns of the head and the body, from the sliders. The chin stays on the neck when the head gets bigger or smaller. */
function frame({ type, look, own }: Pose) {
  const seat = { ...SEATS[type] }, num = (id: string) => Number(look[id] ?? BLANK[id]) || 0, [hy, hz] = seat.head, size = num('headsize') / 100, round = (v: number) => Math.round(v * 1000) / 1000, high = round(hz * size), chin = Math.round((hy + 104 * hz) * 10) / 10
  let top = seat.y + seat.scale * (chin - (reach(look, own?.layers) + 104) * high)
  // Cartoon characters are drawn from head to foot, so with a tall hat they get a little smaller. The feet stay on the ground.
  if (seat.legs && top < 8) { const k = (GROUND - 8) / (GROUND - top); seat.y = GROUND - (GROUND - seat.y) * k; seat.scale = round(seat.scale * k); top = 8 }
  return { seat, top, chin, tilt: num('tilt'), wide: round(high * (num('headwide') / 100)), high, broad: num('shoulders') / 100 }
}
/** From the space of a drawing to the picture of 400 by 440. The studio needs it to draw with the mouse. */
export function placeOf(cfg: Pose, on: Place): Matrix {
  const { seat, chin, tilt, wide, high, broad } = frame(cfg), root = times(shift(seat.x, seat.y), grow(seat.scale)), [down, bx, by] = seat.body ?? [0, 1, 1]
  if (on === 'nape' || on === 'skin' || on === 'head') return times(root, times(shift(0, chin), times(spin(tilt), times(grow(wide, high), shift(0, -104)))))
  return times(root, times(shift(0, down), grow(on === 'body' ? bx * broad : bx, by)))
}
/** How much a character of your own has to move down, so nothing on its head is cut. In a picture of its own that is always possible. */
export const sink = (cfg: Pose & Pick<Config, 'hero'>): number => (cfg.hero === OWN ? Math.max(0, Math.round(8 - frame(cfg).top)) : 0)
/** On a cover a character of your own moves up or down a little, so you see its hat and as much of it as possible. `eyes` is the line of the eyes in the panel. The others stay where they are. */
export const rise = (cfg: Config, eyes: number, scale: number): number => (cfg.hero === OWN ? Math.max(-46, Math.min(34, eyes - (EYES[cfg.type] - frame(cfg).top) * scale - 14)) : 0)

function legs(r: Rig, top: number): void {
  const { suit, armor, cloth } = r.t, skirt = r.look.outfit === 'robe' || r.look.outfit === 'coat' || r.look.outfit === 'lab'
  r.both(() => { r.solid(`M4 ${top - 40}H72L66 436H14z`, skirt ? armor : suit, { rim: 5 }); r.solid('M8 430C10 418 60 412 70 424 96 430 104 452 98 462H8z', cloth, { rim: 4 }) })
}

export function person(c: Ctx, mood: Mood = 'cool'): string {
  const r = new Rig(c, finish(c)), { look } = r, { seat, chin, tilt, wide, high, broad } = frame(c.cfg), headAt = { transform: `translate(0 ${chin})${tilt ? ` rotate(${tilt})` : ''} scale(${wide} ${high}) translate(0 -104)` }
  const body = (draw: () => void, full = true) => r.group({ transform: [seat.body && `translate(0 ${seat.body[0]}) scale(${seat.body[1]} ${seat.body[2]})`, full && broad !== 1 && `scale(${broad} 1)`].filter(Boolean).join(' ') || undefined }, draw), onHead = (draw: () => void) => r.group(headAt, draw)

  effect(r, false); sign(r)
  body(() => { behind(r); tails(r); layers(r, 'back') }, false)
  onHead(() => { hatBack(r); headBack(r); hairBack(r); layers(r, 'nape') })
  body(() => {
    outfitBack(r); collarBack(r)
    if (look.who !== 'none' && look.outfit !== 'none' && look.who !== 'ghost') r.solid('M-23 40V92C-14 112 14 112 23 92V40z', r.dark ? { ...r.t.skin, base: r.f.ink, dark: r.f.ink } : r.t.skin, { rim: 0, line: 0.8, shadow: 'M-23 74C-8 100 14 100 23 84V110H-23z' })
    if (look.outfit !== 'none') {
      if (seat.legs) { legs(r, seat.legs); r.group({ 'clip-path': r.sheet.clip(rect(-300, -300, 600, 300 + seat.legs)) }, () => clothes(r)); r.line(`M-70 ${seat.legs - 2}H70`, 1.5) } else clothes(r)
      arms(r); if (look.hold === 'shield') { grip(r); hold(r) } else if (look.hold !== 'none') { hold(r); grip(r) }
      shoulders(r)
    }
    layers(r, 'body')
  })
  body(() => { if (!seat.legs) friend(r, mood); neckwear(r) })
  onHead(() => {
    const open = OPEN.has(look.hat), gaze = () => { eyes(r, mood); brows(r, mood) }
    head(r); marks(r); layers(r, 'skin'); nose(r); beard(r); mouth(r, mood)
    if (open) { hat(r); gaze(); mask(r); glasses(r, mood) } else { gaze(); mask(r); glasses(r, mood); hairFront(r); hat(r); if (look.hat === 'knight' && r.dark) gaze() }
    layers(r, 'head')
  })
  // Next to a small cartoon body a friend stands on the ground.
  if (seat.legs) friend(r, mood)
  effect(r, true); body(() => layers(r, 'front'), false)
  const breathe = c.sheet.anim('breathe', '50%{transform:translateY(-2.6px)}', '4s ease-in-out infinite', true)
  return `<g class="${breathe}"><g transform="${move(seat.x, seat.y, seat.scale)}" stroke-linejoin="round" stroke-linecap="round">${r.take()}</g></g>`
}
