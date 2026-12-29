/** The body: clothes, arms, hands and the badge. Origin: between the eyes. The shoulders are at y = 90. */
import { capHeight, fit, write } from '../core/letter.ts'
import { hash } from '../core/rand.ts'
import { circle, g, path, rect } from '../core/svg.ts'
import { roundRect } from '../core/pen.ts'
import { mix } from '../core/color.ts'
import { apart, blend, type Tone } from './kit.ts'
import type { Rig } from './rig.ts'

const TORSO = 'M0 80C-40 80-74 90-94 106-102 154-92 206-74 246-66 284-70 354-84 424H84C70 354 66 284 74 246 92 206 102 154 94 106 74 90 40 80 0 80z'
const TORSO_SHADE = 'M94 106C102 154 92 206 74 246 66 284 70 354 84 424H40C46 340 40 270 50 226 62 180 60 130 40 86 62 90 80 96 94 106z'
const HALF = 'M30 82C54 86 76 92 94 106 102 154 92 206 74 246 66 284 70 354 84 424H34C40 330 44 190 30 82z'

/** Cloth prints. Drawn inside a shape. */
export function print(r: Rig, tone: Tone): void {
  const kind = r.look.pattern
  if (kind === 'plain') return
  const { sheet } = r, soft = tone.line ? blend(tone.base, tone.line, 0.4) : blend(tone.base, apart(tone.base, '#ffffff') > 4 ? '#ffffff' : '#000000', 0.2), key = `p${kind}${hash(soft).toString(36)}`, tile = (w: number, h: number, inside: string, turn = 0) => sheet.def(key, i => `<pattern id="${i}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"${turn ? ` patternTransform="rotate(${turn})"` : ''}>${inside}</pattern>`)
  const s = { fill: 'none', stroke: soft, 'stroke-width': 3.4 }
  const art: Record<string, () => string> = {
    stripes: () => tile(22, 22, rect(0, 0, 22, 10, { fill: soft })), pin: () => tile(16, 16, rect(0, 0, 2.6, 16, { fill: soft })), dots: () => tile(24, 24, circle(6, 6, 4.6, { fill: soft }) + circle(18, 18, 4.6, { fill: soft })),
    checks: () => tile(28, 28, rect(0, 0, 14, 28, { fill: soft, opacity: 0.55 }) + rect(0, 0, 28, 14, { fill: soft, opacity: 0.55 })), zigzag: () => tile(28, 26, path('M0 20 14 8 28 20', s) + path('M12 20l2-3 2 3-2 3z', { fill: soft })),
    stars: () => tile(38, 38, path('M10 2l2.400 5.400 5.900.6-4.400 3.900 1.300 5.800-5.200-3-5.200 3 1.300-5.800L1.700 8l5.900-.6z', { fill: soft }) + path('M29 21l1.900 4.300 4.700.5-3.500 3.100 1 4.600-4.100-2.400-4.100 2.400 1-4.600-3.500-3.100 4.700-.5z', { fill: soft })),
    camo: () => tile(70, 60, path('M4 8C18-2 34 6 30 18S8 26 4 8zM44 30C60 24 72 34 62 44S36 46 44 30zM8 42C16 36 28 42 24 50S4 52 8 42zM48 4C58 0 66 8 60 14S42 12 48 4z', { fill: soft })), circuit: () => tile(52, 52, path('M0 14H20V34H40V52M52 14H36M10 52V38', { ...s, 'stroke-width': 2.6 }) + circle(36, 14, 4, { fill: soft }) + circle(10, 36, 4, { fill: soft })),
    code: () => tile(64, 44, path('M4 8h20M30 8h10M12 20h12M30 20h22M12 32h28M46 32h8', { ...s, 'stroke-width': 4, 'stroke-linecap': 'round' })),
  }
  if (art[kind]) r.flat('M-260-10H260V460H-260z', `url(#${art[kind]()})`)
}

const BADGES: Record<string, string> = { circle: 'M-29 0a29 29 0 1 0 58 0 29 29 0 1 0-58 0z', shield: 'M-30-28C-14-22 14-22 30-28 34 6 20 28 0 38-20 28-34 6-30-28z', diamond: 'M0-36 38 0 0 36-38 0z', hex: 'M0-34 30-17V17L0 34-30 17V-17z', star: 'M0-40 11-13 40-11 18 8 25 36 0 21-25 36-18 8-40-11-11-13z', heart: 'M0 34C-42 6-38-28-15-28-6-28 0-20 0-15 0-20 6-28 15-28 38-28 42 6 0 34z' }
/** Your letters on the chest. */
export function badge(r: Rig, x: number, y: number, scale = 1): void {
  const kind = r.look.badge, text = r.c.cfg.emblem || '★', { sheet, f } = r
  if (kind === 'none') return
  const word = (size: number, room: number, fill: string, more: { stroke?: string; width?: number } = {}) => { const z = fit(text, f.font, size, room); return g({ stroke: 'none' }, write(sheet, text, { font: f.font, size: z, x: 0, y: capHeight(f.font, z) / 2, anchor: 'middle', fill, ...more })) }
  r.put(x, y, scale, 0, () => {
    if (kind === 'light') { r.halo(0, 0, 58, 44, r.t.glow.base, 0.42); r.add(f.glows ? word(46, 84, r.t.glow.base, { stroke: blend(r.t.glow.base, r.look.suit, 0.6), width: 7 }) + word(46, 84, r.t.glow.lite, { stroke: r.t.glow.base, width: 3.4 }) : word(46, 84, r.t.glow.base, { stroke: f.ink, width: 7 })) }
    else if (kind === 'letters') r.add(word(46, 92, r.t.glow.base, { stroke: f.ink, width: 6 }))
    else { r.solid(BADGES[kind] ?? BADGES.circle, r.t.glow, { rim: 0 }); r.add(word(kind === 'star' || kind === 'heart' ? 22 : 32, kind === 'star' || kind === 'diamond' || kind === 'heart' ? 36 : 44, apart(r.t.glow.base, f.ink) > 3 ? f.ink : f.white)) }
  })
}

interface Outfit {
  /** How far the sleeves go. */
  sleeve: 'long' | 'short' | 'none'
  /** Color of the sleeves. */
  arm?: (r: Rig) => Tone
  /** Behind the neck. */
  back?: (r: Rig) => void
  body: (r: Rig) => void
  /** Over the arms, for one side. */
  over?: (r: Rig) => void
  badge?: [number, number, number]
}

const torso = (r: Rig, tone = r.t.suit, inside?: () => void) => r.solid(TORSO, tone, { shadow: TORSO_SHADE, rim: 0, inside: () => { print(r, tone); inside?.() } })
/** Plates on the shoulder: the outer one, then the band of light on it. */
const plate = (r: Rig) => {
  r.solid('M54 78C90 64 138 76 156 112 166 134 168 158 160 180 148 170 138 166 126 164 118 134 92 112 54 104z', r.t.armor, { shadow: 'M142 154C134 122 104 102 60 96L54 114 120 184z', inside: () => r.flat('M54 78C90 64 138 76 156 112 120 94 84 92 54 98z', r.t.armor.lite, 0.45) })
  r.line('M56 92C92 86 128 100 144 132', 1); r.flat('M147 130a5 5 0 1 0 .1 0M124 104a5 5 0 1 0 .1 0', r.t.armor.lite)
}

const OUTFITS: Record<string, Outfit> = {
  plain: { sleeve: 'long', body: r => { torso(r); r.solid('M-38 80C-28 104 28 104 38 80L30 72C20 92-20 92-30 72z', r.t.suit, { rim: 0 }) } },
  tee: { sleeve: 'short', body: r => { torso(r, r.t.suit, () => r.line('M-88 150C-74 158-62 160-52 158M88 150C74 158 62 160 52 158M-72 236C-58 246-44 248-34 246', 1)); r.solid('M-42 80C-32 110 32 110 42 80L32 70C22 96-22 96-32 70z', r.t.armor, { rim: 0 }) }, badge: [0, 172, 1.1] },
  tank: { sleeve: 'none', body: r => { r.solid(TORSO, r.t.skin, { shadow: TORSO_SHADE, rim: 0 }); r.solid('M-66 88C-60 130-40 146 0 146S60 130 66 88L84 96C84 124 92 140 98 150 96 190 88 222 74 246 66 284 70 354 84 424H-84C-70 354-66 284-74 246-88 222-96 190-98 150-92 140-84 124-84 96z', r.t.suit, { inside: () => print(r, r.t.suit) }) }, badge: [0, 196, 0.95] },
  hoodie: {
    sleeve: 'long', back: r => { if (r.look.hat !== 'hood') r.solid('M-92 124C-112 78-84 34-34 44H34C84 34 112 78 92 124z', { ...r.t.suit, base: r.t.suit.dark }, { shadow: false }) },
    body: r => {
      torso(r, r.t.suit, () => r.line('M-82 150C-72 160-60 164-50 162M82 150C72 160 60 164 50 162', 1)); r.solid('M-52 232H52C60 254 68 282 72 316H-72C-68 282-60 254-52 232z', r.t.suit, { rim: 0 })
      r.solid('M-86 104C-86 72-56 58-32 70-24 104 24 104 32 70 56 58 86 72 86 104 50 140-50 140-86 104z', r.t.suit, { shadow: 'M32 70C56 58 86 72 86 104 66 124 40 132 14 132 48 116 50 92 32 70z' })
      r.line('M-26 124V176M26 124V170', 1.5, r.t.white.base); r.line('M-26 172v12M26 166v12', 2.4, r.f.ink)
    }, badge: [0, 196, 0.86],
  },
  hero: {
    sleeve: 'long', over: plate, badge: [0, 162, 1],
    body: r => {
      const chest = r.tone(mix(r.look.suit, r.look.armor, 0.42), 'cloth')
      torso(r, r.t.suit, () => {
        r.flat('M-8 124C-38 116-70 124-88 144-88 180-64 206-10 210zM8 124C38 116 70 124 88 144 88 180 64 206 10 210z', chest.base); r.flat('M-8 124C-38 116-70 124-88 144L-86 154C-64 138-34 134-8 140zM8 124C38 116 70 124 88 144L86 154C64 138 34 134 8 140z', chest.lite, 0.5)
        r.line('M0 116V394M-64 226C-46 236-20 240-6 240M64 226C46 236 20 240 6 240M-62 258C-44 266-20 270-6 270M62 258C44 266 20 270 6 270', 1.1)
      })
      r.solid('M-78 288C-30 304 30 304 78 288L76 322C30 336-30 336-76 322z', r.t.armor, { rim: 0 }); r.solid('M-22 296H22V332H-22z', r.t.glow, { rim: 0 })
    },
  },
  jacket: {
    sleeve: 'long', badge: [0, 178, 0.82],
    body: r => {
      torso(r, r.t.armor)
      r.both(() => { r.solid(HALF, r.t.suit, { inside: () => print(r, r.t.suit) }); r.line('M44 110C52 190 50 300 44 420', 0.9); r.line('M58 214 78 206M56 222 78 214', 0.9) })
      r.both(() => r.solid('M18 88C28 68 52 64 66 80 74 104 62 132 42 150 34 128 26 108 18 88z', r.t.suit, { rim: 6 }))
    },
  },
  suit: {
    sleeve: 'long', badge: [-58, 196, 0.42],
    body: r => {
      torso(r, r.t.white); r.solid('M-11 104H11L7 122 17 206 0 228-17 206-7 122z', r.t.cloth, { rim: 0 }); r.solid('M-12 92H12L9 112H-9z', r.t.cloth, { rim: 0 })
      r.both(() => { r.solid('M-8 92C10 90 26 82 34 72L40 92 14 122z', r.t.white, { rim: 0 }); r.solid('M34 84C56 88 76 92 94 106 102 154 92 206 74 246 66 284 70 354 84 424H-4V250z', r.t.suit, { inside: () => print(r, r.t.suit) }); r.solid('M34 82 64 104 56 142 38 148-2 250 4 190z', r.t.suit, { rim: 0 }) })
      r.flat('M44 168 72 164 73 170 45 174z', r.t.white.base)
    },
  },
  coat: {
    sleeve: 'long', badge: [0, 150, 0.6],
    body: r => {
      torso(r, r.t.armor)
      r.both(() => r.solid('M26 100C50 88 76 92 94 106 104 154 96 206 80 246 72 284 84 354 104 424H-10C-4 330 6 200 26 100z', r.t.suit, { inside: () => print(r, r.t.suit) }))
      for (const y of [176, 214]) for (const x of [-34, 34]) r.solid(`M${x - 8} ${y}a8 8 0 1 0 16 0 8 8 0 1 0-16 0z`, r.t.armor, { rim: 0, shadow: false, line: 0.7 })
      r.solid('M-86 244C-30 258 30 258 86 244L88 272C30 288-30 288-88 272z', r.t.armor, { rim: 0 }); r.solid('M-20 246H20V284H-20z', r.t.metal, { rim: 0 })
      r.both(() => { r.solid('M14 118C30 92 44 58 78 36 100 60 104 96 92 128 70 152 44 164 22 176z', r.t.suit); r.line('M40 116C54 100 66 84 78 62', 0.9) })
    }, over: r => r.solid('M70 84C100 78 132 92 146 116L132 128C116 112 92 104 72 106z', r.t.suit),
  },
  robe: {
    sleeve: 'long', badge: [62, 168, 0.5],
    body: r => {
      torso(r, r.t.suit)
      r.solid('M30 74C44 96 54 104 64 108L-34 262H-84C-80 256-76 250-74 246L12 142C22 118 28 96 30 74z', r.t.armor, { rim: 0 }); r.solid('M-30 74C-44 96-54 104-64 108L34 262H84C80 256 76 250 74 246L-12 142C-22 118-28 96-30 74z', r.t.white, { rim: 0 })
      r.solid('M-80 240C-30 256 30 256 80 240L78 288C30 302-30 302-78 288z', r.t.cloth, { rim: 0, inside: () => r.line('M-80 262C-30 278 30 278 80 262', 0.9) })
    },
  },
  vest: {
    sleeve: 'long', arm: r => r.t.white, badge: [0, 190, 0.7],
    body: r => {
      torso(r, r.t.white, () => r.line('M0 110V420', 0.8)); r.solid('M-34 72C-24 92 24 92 34 72L38 94C26 114-26 114-38 94z', r.t.white, { rim: 0 }); for (const y of [122, 146]) r.flat(`M-4 ${y}a4 4 0 1 0 8 0 4 4 0 1 0-8 0z`, r.t.armor.base)
      r.both(() => {
        r.solid('M46 84C64 88 80 94 94 106 102 154 92 206 74 246 66 284 70 354 84 424H26C34 320 34 180 46 84z', r.t.suit, { inside: () => print(r, r.t.suit) })
        r.line('M56 92C46 190 46 320 38 420', 1.5, r.t.armor.base); r.line('M66 96C56 190 56 320 50 420', 0.7, r.t.armor.base)
        for (const y of [128, 160, 192, 224, 256]) r.flat(`M${72 - (y - 128) * 0.09} ${y}l9-9 9 9-9 9z`, r.t.armor.base)
      })
    },
  },
  space: {
    sleeve: 'long', badge: [0, 236, 0.5],
    body: r => {
      torso(r, r.t.suit, () => r.line('M-90 170C-60 180-50 180-46 178M90 170C60 180 50 180 46 178', 1)); r.solid(roundRect(-46, 140, 92, 62, 12), r.t.armor, { rim: 0 })
      r.flat(roundRect(-34, 150, 40, 26, 4), r.f.ink); r.line('M-30 168l8-8 8 6 8-10 8 6', 0.8, r.t.glow.base); for (const [x, y] of [[20, 156], [34, 156], [20, 172], [34, 172]]) r.flat(`M${x - 5} ${y}a5 5 0 1 0 10 0 5 5 0 1 0-10 0z`, (x + y) % 3 ? r.t.cloth.base : r.t.glow.base); r.line('M-34 190H34', 1.4, r.t.armor.dark)
      r.solid('M-72 92C-60 60 60 60 72 92 76 120-76 120-72 92z', r.t.metal, { inside: () => r.line('M-66 100C-50 116 50 116 66 100', 1) })
    }, over: r => r.solid('M66 90C100 78 138 92 150 126L132 146C118 122 94 108 66 108z', r.t.armor),
  },
  plate: {
    sleeve: 'long', arm: r => r.t.metal, badge: [0, 170, 0.8],
    body: r => {
      torso(r, r.t.suit); r.solid('M0 104C-36 96-72 104-92 122-96 170-84 214-58 240-30 254 30 254 58 240 84 214 96 170 92 122 72 104 36 96 0 104z', r.t.metal, { shadow: 'M92 122C96 170 84 214 58 240 40 250 16 252 0 252V104C36 96 72 104 92 122z', inside: () => { r.flat('M-74 118C-80 160-72 196-54 222-60 180-60 146-52 112z', r.t.metal.lite, 0.8); r.line('M0 104V252', 1) } })
      for (const y of [250, 278]) r.solid(`M-68 ${y}C-30 ${y + 14} 30 ${y + 14} 68 ${y}L70 ${y + 30}C30 ${y + 44}-30 ${y + 44}-70 ${y + 30}z`, r.t.metal, { rim: 0 })
      r.solid('M-60 84C-40 62 40 62 60 84L68 108C40 128-40 128-68 108z', r.t.metal)
    }, over: r => { r.solid('M58 80C96 64 140 78 158 116 166 136 166 156 158 172 140 158 126 156 108 160 104 130 88 112 58 108z', r.t.metal); r.line('M66 94C100 84 132 98 146 128', 1); r.line('M82 118C104 120 120 134 126 152', 1) },
  },
  lab: {
    sleeve: 'long', arm: r => r.t.white, badge: [0, 0, 0],
    body: r => {
      torso(r, r.t.suit); r.solid('M-10 100H10L6 118 14 190 0 210-14 190-6 118z', r.t.cloth, { rim: 0 })
      r.both(() => { r.solid('M30 82C54 86 76 92 94 106 102 154 92 206 74 246 66 284 78 354 94 424H8C10 330 16 200 30 82z', r.t.white); r.solid('M30 80 60 100 54 138 36 144 12 226 14 170z', r.t.white, { rim: 0 }) })
      r.solid('M44 176H78V212C66 220 54 220 44 212z', r.t.white, { rim: 0 }); r.line('M54 180V160M62 180V156', 2, r.t.cloth.base); r.line('M70 180V162', 2, r.t.glow.base)
    },
  },
  school: {
    sleeve: 'long', badge: [-52, 176, 0.42],
    body: r => {
      torso(r, r.t.suit, () => r.line('M0 118V420', 1)); r.solid('M-40 70C-48 90-48 104-44 118-22 136 22 136 44 118 48 104 48 90 40 70 30 100-30 100-40 70z', r.t.suit, { rim: 0 })
      for (const y of [146, 184, 222, 260]) r.solid(`M-7 ${y}a7 7 0 1 0 14 0 7 7 0 1 0-14 0z`, r.t.armor, { rim: 0, shadow: false, line: 0.7 })
    },
  },
}
export const OUTFIT_LIST = 'plain:Plain_shirt tee:T-shirt tank:Tank_top hoodie:Hoodie jacket:Jacket hero:Hero_armor coat:Long_coat suit:Suit_and_tie vest:Embroidered_vest robe:Fighter_robe school:School_uniform lab:Lab_coat space:Space_suit plate:Knight_armor none:No_body'

const UPPER = 'M72 90C104 93 146 106 155 154 160 194 164 220 162 246 158 274 132 286 108 278 88 268 84 250 84 226 81 188 84 148 90 128 88 110 82 98 72 90z', SLEEVE = 'M72 90C104 93 146 106 156 156 159 176 161 190 162 204 138 216 106 214 83 204 82 172 85 146 90 128 88 110 82 98 72 90z'
const OUT = 'M72 90C112 92 152 106 172 148 184 176 202 196 206 216 206 236 188 246 170 238 142 222 108 188 86 152 90 126 84 100 72 90z', OUT_SLEEVE = 'M72 90C112 92 152 106 172 148 178 162 183 172 188 182 176 200 148 204 126 200 108 186 96 168 86 152 90 126 84 100 72 90z'
/** A closed hand, seen from the front. */
const FIST = 'M-32-6C-38-20-34-34-24-38-20-44-8-46-3-41 3-46 14-46 18-40 28-42 36-34 35-24 40-14 38 4 32 16 28 26 16 30 2 30-14 30-26 24-30 12z'
const FIST_LINES = 'M-14-37C-13-26-13-16-14-8M5-40C6-28 6-18 5-8M21-37C22-27 22-18 21-9M-30-4C-18-10 8-10 22-6 30 0 26 10 16 11 4 12-6 10-14 6'

export function arms(r: Rig): void {
  const kind = r.look.outfit, outfit = OUTFITS[kind]
  if (!outfit) return
  const cloth = outfit.arm?.(r) ?? r.t.suit, skin = r.t.skin, long = outfit.sleeve === 'long', { hands } = r.look, hold = r.look.hold !== 'none', pose = r.look.arms
  const fore = hands === 'gauntlets' ? r.t.armor : long ? cloth : skin, hand = hands === 'bare' ? skin : hands === 'wraps' ? r.t.white : r.t.armor, own = (t: Tone) => () => { if (t === cloth) print(r, t) }
  const upper = (d: string, sleeve: string) => { r.solid(d, long ? cloth : skin, { inside: own(long ? cloth : skin) }); if (outfit.sleeve === 'short') r.solid(sleeve, cloth, { inside: own(cloth) }) }
  /** Lines of light, or bandages, along the forearm. */
  const dress = (light: string, wrap: string) => { if (hands === 'gauntlets') { r.line(light, 1.1, r.t.glow.base); r.line(light, 0.4, r.t.glow.lite) } if (hands === 'wraps') r.line(wrap, 0.9) }
  const fist = (x: number, y: number, turn = 0, scale = 1) => r.put(x, y, scale, turn, () => { r.solid(FIST, hand); r.line(FIST_LINES, 1) })
  const down = () => { upper(UPPER, SLEEVE); r.solid('M162 226C168 262 172 296 172 326L122 332C116 296 100 262 86 236z', fore, { inside: own(fore) }); r.solid('M121 326 173 318C180 340 180 362 170 380 158 394 138 392 128 380 118 362 116 342 121 326z', hand) }
  const hip = () => { upper(OUT, OUT_SLEEVE); r.solid('M204 208C214 228 204 248 184 256 158 266 128 274 106 280L90 246C112 234 138 224 160 210 176 198 196 194 204 208z', fore, { inside: own(fore) }); dress('M112 262C140 252 166 242 190 230', 'M118 236l12 38M136 228l14 38M156 218l14 40'); r.solid('M110 240C94 232 76 236 68 246 60 258 64 274 74 282 88 290 106 288 114 280z', hand); r.line('M96 240C86 246 80 252 78 260M106 252C96 256 90 262 88 270', 0.9) }
  const raised = () => { upper(OUT, OUT_SLEEVE); r.solid('M207 212C204 240 172 246 154 226 146 190 146 150 150 112L196 108C206 144 212 180 207 212z', fore, { inside: own(fore) }); dress('M172 126C174 156 178 186 184 212', 'M150 136 198 130M150 160 203 154M150 184 207 180') }
  const forward = () => { upper(UPPER, SLEEVE); r.solid('M162 236C168 266 144 288 118 278 102 252 98 222 102 192L152 186C160 202 162 220 162 236z', fore, { inside: own(fore) }); dress('M128 204C132 226 138 248 146 262', 'M102 210 156 204M102 232 161 226M108 254 162 246') }
  if (pose === 'crossed' && !hold) {
    r.both(() => upper(UPPER, SLEEVE)); if (!long) r.line('M112 192C124 200 144 202 160 198', 0.8)
    r.solid('M-162 238C-166 262-152 286-120 286-60 284 20 266 88 242 100 236 104 220 98 208 92 196 78 196 66 200 10 220-50 230-100 226-128 222-156 214-162 238z', { ...fore, base: blend(fore.base, fore.dark, 0.5) }, { shadow: 'M-162 254C-160 274-148 286-120 286-60 284 20 266 88 242L96 230C30 256-60 270-120 268-142 268-156 264-162 254z', inside: own(fore) })
    r.solid('M162 238C166 262 152 286 120 286 70 284 2 272-56 252L-64 206C-10 220 50 230 100 226 128 222 156 214 162 238z', fore, { rim: 9, shadow: 'M162 252C160 274 148 286 120 286 70 284 2 272-56 252L-58 238C2 256 70 268 120 268 142 268 156 264 162 252z', inside: () => { own(fore)(); r.flat('M-64 206C-10 220 50 230 100 226L112 225C116 228 118 234 118 238 60 244-10 234-61 218z', fore.lite, 0.4) } })
    if (hands === 'gauntlets') r.line('M78 228C70 246 72 266 80 284M102 226C96 246 98 266 106 286', 1.1); dress('M-38 234C-10 244 24 251 56 254', 'M-40 214l-8 40M-14 220l-8 40M12 226l-8 40M40 230l-6 42M68 230l-4 44')
    r.solid('M-54 204C-70 194-88 190-102 192-114 194-118 204-110 210-120 210-126 220-116 226-124 230-124 240-114 243-118 250-112 258-100 257-82 258-64 256-52 252z', hand, { inside: () => r.line('M-110 210C-98 210-88 212-78 216M-116 226C-102 225-90 228-80 231M-114 243C-102 241-90 242-82 245', 1) })
    return
  }
  const left = (draw: () => void) => r.group({ transform: 'scale(-1 1)' }, draw)
  if (pose === 'think' && !hold) {
    left(() => upper(UPPER, SLEEVE)); upper(UPPER, SLEEVE)
    r.solid('M-162 238C-166 262-152 286-120 286-60 284 40 276 110 268 126 264 130 244 124 232 118 222 104 222 90 224 20 232-50 234-100 228-128 224-156 214-162 238z', fore, { inside: own(fore) })
    r.solid('M162 246C164 274 142 288 120 276 96 240 62 190 34 148L68 118C106 156 150 200 162 246z', fore, { inside: own(fore) }); dress('M62 146C92 180 118 214 138 250', 'M46 166 84 134M64 192 106 158M84 222 130 188')
    r.solid('M34 152C18 142 12 126 20 114 30 102 50 100 64 106 78 112 82 124 76 134 66 148 48 158 34 152z', hand); r.solid('M18 122C8 104 8 82 16 68 24 60 34 66 33 76 32 92 38 106 46 114z', hand, { rim: 0 }); r.line('M36 112C44 114 50 120 50 128M52 108C60 112 64 118 64 124', 0.9)
    return
  }
  left(pose === 'hips' || pose === 'fist' ? hip : down)
  if (hold) { forward(); return }
  if (pose === 'hips') hip()
  else if (pose === 'fist') { raised(); fist(174, 82, 4, 1.06) }
  else if (pose === 'wave') { raised(); r.put(174, 78, 1, 8, () => { r.solid('M-24 34C-30 14-32-4-28-18-26-24-18-24-16-18L-14-6C-16-26-16-40-12-52-9-58-1-57 0-51L2-10C4-28 7-42 12-54 16-60 23-57 23-50L18-8C22-20 27-31 32-39 37-43 43-39 41-32L30 2C36-4 43-9 50-11 57-11 59-4 54 1 44 10 36 22 26 36z', hand); r.line('M-12 14C-2 8 10 8 20 14M-10 24C0 20 10 20 18 24', 0.8) }) }
  else down()
}
/** The hand that holds something, drawn over the thing. */
export const grip = (r: Rig): void => { const { hands } = r.look, tone = hands === 'bare' ? r.t.skin : hands === 'wraps' ? r.t.white : r.t.armor; r.put(127, 178, 1.02, -4, () => { r.solid(FIST, tone); r.line(FIST_LINES, 1) }) }

export const outfitBack = (r: Rig): void => OUTFITS[r.look.outfit]?.back?.(r)
export function clothes(r: Rig): void {
  const outfit = OUTFITS[r.look.outfit]
  if (!outfit) return
  outfit.body(r)
  if (outfit.badge?.[2] !== 0) { const [x, y, z] = outfit.badge ?? [0, 180, 0.9]; badge(r, x, y, z) }
}
export const shoulders = (r: Rig): void => { const over = OUTFITS[r.look.outfit]?.over; if (over) r.both(() => over(r)) }
