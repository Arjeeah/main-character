/** Everything on the head. Same origin as the head: the crown of a head is at -126, the hair goes up to about -160. */
import { capHeight, fit, write } from '../core/letter.ts'
import { circle, g } from '../core/svg.ts'
import { contrast } from '../core/color.ts'
import { roundRect } from '../core/pen.ts'
import { FRINGE } from '../figure/hair.ts'
import { print } from './body.ts'
import { hairTone } from './hair.ts'
import { blend, sym } from './kit.ts'
import type { Rig } from './rig.ts'

export const HAT_LIST = 'none:Nothing hood:Hood hijab:Hijab turban:Turban ghutra:Ghutra_and_agal shanna:Shanna cap:Cap beanie:Beanie fedora:Fedora cowboy:Cowboy_hat straw:Straw_hat witch:Witch_hat chef:Chef_hat grad:Graduation_cap hard:Hard_hat helmet:Space_helmet knight:Knight_helmet crown:Crown halo:Halo horns:Horns ears:Cat_ears band:Headband goggles:Goggles phones:Headphones flowers:Flower_crown'
/** Hats that hide all hair and both ears. */
export const COVERS = new Set(['hood', 'hijab', 'ghutra', 'helmet', 'knight'])
/** Covers with a face opening: glowing eyes and a mask lie on top of their edge. */
export const OPEN = new Set(['hood', 'hijab', 'ghutra'])
/** Hats that press the hair down: hair only shows below this line. The second number is half the width of the hat there. */
export const BRIMS: Record<string, [number, number]> = { turban: [-66, 84], shanna: [-70, 78], cap: [-68, 88], beanie: [-64, 90], fedora: [-78, 128], cowboy: [-74, 124], straw: [-76, 140], witch: [-80, 140], chef: [-72, 72], grad: [-70, 70], hard: [-66, 96] }

const HOOD = sym([0, -176], [14, -163, 48, -154, 72, -124], [104, -84, 116, -28, 107, 26], [101, 64, 86, 92, 58, 114], [24, 132, 10, 132, 0, 132])
const HOOD_HEM = sym([0, -122], [44, -112, 76, -70, 82, -12], [87, 32, 76, 74, 48, 104], [18, 121, 8, 121, 0, 121])
const HOOD_HOLE = sym([0, -98], [34, -88, 60, -54, 66, -4], [71, 35, 60, 70, 38, 92], [13, 107, 5, 107, 0, 107])
const HIJAB_HOLE = 'M-68 18C-56 60-24 88 0 98 24 88 56 60 68 18 74-40 46-84 0-84S-74-40-68 18z'

/** The part of a hat behind the head. */
export function hatBack(r: Rig): void {
  const { hat } = r.look, { t } = r, inner = (d: string) => r.solid(d, { ...t.hat, base: t.hat.dark }, { shadow: false, rim: 0 })
  if (hat === 'hood') inner(HOOD)
  if (hat === 'hijab') inner('M-72 92C-116 20-112-160 0-160S116 20 72 92C40 126-40 126-72 92z')
  if (hat === 'ghutra') r.solid('M-78-70C-104-20-128 60-140 150-110 176-80 166-60 150H60C80 166 110 176 140 150 128 60 104-20 78-70z', { ...t.hat, base: t.hat.dark }, { shadow: false })
  if (hat === 'helmet') inner(sym([0, -164], [74, -164, 122, -112, 122, -28], [122, 50, 90, 112, 44, 124], [20, 126, 10, 126, 0, 126]))
  if (hat === 'ears') r.both(side => { const twitch = r.sheet.anim(side < 0 ? 'earl' : 'earr', `0%,${side < 0 ? 80 : 90}%,100%{transform:rotate(0)}${side < 0 ? 85 : 95}%{transform:rotate(${side < 0 ? 8 : 6}deg)}`, '6s ease-in-out infinite', true, 'transform-origin:60px -100px'); r.group({ class: twitch }, () => { r.solid('M22-126C32-164 60-198 92-214 108-176 110-130 96-82z', t.hat); r.flat('M46-138C54-162 68-182 84-192 94-166 96-138 89-112z', t.cloth.base) }) })
  if (hat === 'band') { const wave = r.sheet.anim('wave', '50%{transform:rotate(7deg)}', '2.2s ease-in-out infinite', true, 'transform-origin:80px -56px'); r.group({ class: wave }, () => r.solid('M78-66C112-70 136-50 164-60 154-42 138-36 116-40 136-26 148-8 168-6 144 6 112-12 80-46z', t.hat, { rim: 5 })) }
}

const word = (r: Rig, x: number, y: number, size: number, room: number, on: string) => { const text = r.c.cfg.emblem || '★', z = fit(text, r.f.font, size, room); r.add(g({ stroke: 'none' }, write(r.sheet, text, { font: r.f.font, size: z, x, y: y + capHeight(r.f.font, z) / 2, anchor: 'middle', fill: on === '' || contrast(on, r.f.ink) > 3.4 ? r.f.ink : r.f.white }))) }

export function hat(r: Rig): void {
  const { hat: kind, who } = r.look, { t, f } = r, { hat: main, cloth, metal, glow, white } = t
  if (kind === 'hood') {
    if (r.look.hair !== 'none' && who === 'human') r.solid(FRINGE, hairTone(r), { rim: 0 })
    r.solid(HOOD + HOOD_HOLE, main, { rim: 11, fillRule: 'evenodd', shadow: 'M0-176C-18-158-66-136-86-88-106-44-108 0-106 30-94-20-74-90 0-134 44-110 80-66 100-2 107-44 98-88 72-124 48-154 14-163 0-176z', inside: () => r.line('M-92 38C-96-10-86-54-56-86M92 38C96-10 86-54 56-86', 0.95) })
    r.solid(HOOD_HEM + HOOD_HOLE, { ...main, base: blend(main.base, main.lite, 0.5) }, { rim: 7, fillRule: 'evenodd', shadow: false })
  }
  if (kind === 'hijab') {
    r.solid(`M-72 92C-116 20-112-160 0-160S116 20 72 92C40 126-40 126-72 92z${HIJAB_HOLE}`, main, { fillRule: 'evenodd', shadow: 'M36-152C112-112 112 28 72 92 62 102 48 110 34 114 60 60 96 10 78-56 72-100 56-130 36-152z', inside: () => { print(r, main); r.flat('M-88-40C-86-96-60-130-20-146-52-120-74-86-76-44-78-32-88-28-88-40z', main.lite, 0.6); r.line('M-84-30C-84-90-56-130-14-142M-70-44C-62-84-36-108-6-114', 0.9) } })
    r.solid('M-74 88C-120 116-128 150-96 168-40 194 60 192 100 166 126 146 116 110 74 88 46 118-46 118-74 88z', main, { shadow: 'M34 112C52 106 66 98 74 88 116 110 126 146 100 166 80 178 50 184 24 185 70 170 76 134 34 112z', inside: () => { print(r, main); r.line('M-80 104C-50 146 20 156 66 140M-100 136C-60 172 20 178 70 164', 0.9) } })
  }
  if (kind === 'turban') {
    r.solid('M-90-54C-114-122-74-186 2-188S114-120 90-54C62-88 28-102 0-102S-62-88-90-54z', main, { inside: () => print(r, main) })
    r.solid('M-90-54C-108-92-100-120-86-138-30-160 50-128 96-92 98-78 94-64 90-54 60-88 28-102 0-102S-62-88-90-54z', main, { rim: 5 }); r.solid('M88-140C36-172-44-138-98-96-98-80-96-66-90-54-66-82-44-94-22-100 20-124 62-132 88-140z', main, { rim: 5 })
    r.line('M-94-80C-52-116 4-140 78-146M-90-124C-34-140 40-116 94-78', 0.9); r.solid('M-13-112C-13-128 13-128 13-112 13-98 5-90 0-86-5-90-13-98-13-112z', glow, { rim: 0 })
  }
  if (kind === 'ghutra') {
    r.solid('M-82-52C-100-130-62-172 0-172S100-130 82-52C54-72 26-78 0-78S-54-72-82-52z', main, { inside: () => print(r, main) })
    r.both(() => r.solid('M78-88C64-60 66-30 72 0 78 40 70 90 56 122 74 146 104 160 132 152 122 80 108-20 90-86z', main, { inside: () => { print(r, main); r.line('M84-60C88 0 92 70 104 140M92-40C100 20 110 80 120 130', 0.8) } }))
    r.solid('M-94-96C-60-134 60-134 94-96L96-78C60-114-60-114-96-78z', { base: '#1b1a20', dark: '#0c0b0f', lite: '#4a4854', line: main.line }, { rim: 5 }); r.solid('M-92-118C-58-154 58-154 92-118L95-100C60-136-60-136-95-100z', { base: '#1b1a20', dark: '#0c0b0f', lite: '#4a4854', line: main.line }, { rim: 5 })
  }
  if (kind === 'shanna') { r.solid('M-84-62C-90-104-84-146-66-160-32-174 32-174 66-160 84-146 90-104 84-62 42-84-42-84-84-62z', main, { inside: () => { r.flat('M-66-158C-32-172 32-172 66-158 42-145-42-145-66-158z', main.lite, 0.5); r.line('M-86-84C-42-106 42-106 86-84', 0.8) } }); r.line('M8-166C20-186 60-190 82-168 94-150 92-120 90-104', 1.6, f.ink); r.line('M8-166C20-186 60-190 82-168 94-150 92-120 90-104', 0.8, cloth.base); r.solid('M82-106H98L102-66H80z', cloth, { rim: 0, line: 0.8 }) }
  if (kind === 'cap') {
    r.solid('M-86-62C-94-142-50-176 0-176S94-142 86-62C44-86-44-86-86-62z', main, { inside: () => { print(r, main); r.line('M0-176V-82M-34-170C-52-140-56-110-54-80M34-170C52-140 56-110 54-80', 0.9) } }); r.solid('M-12-176C-10-186 10-186 12-176 8-170-8-170-12-176z', cloth, { rim: 0, line: 0.7 })
    r.solid('M-38-88C-38-128-22-146 0-146S38-128 38-88C14-94-14-94-38-88z', white, { rim: 0, line: 0.7 }); word(r, 0, -113, 26, 58, '')
    r.solid('M-86-70C-44-100 44-100 86-70 112-60 116-38 98-34 54-60-54-60-98-34-116-38-112-60-86-70z', cloth, { shadow: 'M86-70C112-60 116-38 98-34 54-60-54-60-98-34-108-36-112-42-112-48-56-72 40-76 86-70z' })
  }
  if (kind === 'beanie') { r.solid('M-90-66C-96-150-46-180 0-180S96-150 90-66z', main, { inside: () => { print(r, main); r.line('M-40-168C-54-142-58-116-56-90M0-180V-90M40-168C54-142 58-116 56-90', 1) } }); r.solid('M-96-80C-40-106 40-106 96-80L93-46C40-68-40-68-93-46z', cloth, { inside: () => r.line('M-70-92-68-54M-44-98-42-60M-16-102-15-64M16-102 15-64M44-98 42-60M70-92 68-54', 0.8) }); r.solid('M-24-186C-34-196-26-214-12-212-6-224 12-222 16-212 30-212 34-196 24-186 26-172 8-164 0-172-10-164-26-172-24-186z', white, { rim: 5 }) }
  if (kind === 'fedora') { r.solid('M-70-86C-74-140-60-178-30-184-14-172 14-172 30-184 60-178 74-140 70-86z', main, { inside: () => r.line('M-30-180C-20-160 20-160 30-180', 1) }); r.solid('M-72-114C-30-130 30-130 72-114L72-84C30-100-30-100-72-84z', cloth, { rim: 0 }); r.solid('M-140-70C-104-104-44-104 0-104S104-104 140-70C104-46 48-60 0-60S-104-46-140-70z', main) }
  if (kind === 'cowboy') { r.solid('M-68-74C-78-136-56-186-28-190-12-168 12-168 28-190 56-186 78-136 68-74z', main); r.solid('M-71-104C-30-92 30-92 71-104L70-80C30-68-30-68-70-80z', cloth, { rim: 0 }); r.solid('M-150-116C-118-74-60-66 0-66S118-74 150-116C146-60 84-36 0-36S-146-60-150-116z', main) }
  if (kind === 'straw') { r.solid('M-72-86C-78-140-50-170 0-170S78-140 72-86z', main, { inside: () => r.line('M-74-118C-30-134 30-134 74-118M-66-142C-30-156 30-156 66-142M-30-168V-90M0-170V-90M30-168V-90', 0.6, main.dark) }); r.solid('M-74-108C-30-122 30-122 74-108L74-84C30-98-30-98-74-84z', cloth, { rim: 0 }); r.solid('M-158-66C-112-104-46-106 0-106S112-104 158-66C112-46 52-54 0-54S-112-46-158-66z', main, { inside: () => r.line('M-130-66C-80-86 80-86 130-66M-104-60C-60-72 60-72 104-60M-90-96-108-54M-44-104-56-54M44-104 56-54M90-96 108-54', 0.6, main.dark) }) }
  if (kind === 'witch') { r.solid('M-80-88C-68-146-40-204 26-222 62-218 90-190 100-158 80-168 64-160 60-146 66-122 74-104 80-88z', main, { inside: () => { print(r, main); r.line('M60-146C50-152 40-150 30-156', 1) } }); r.solid('M-82-92C-40-74 40-74 82-92L74-122C40-104-36-104-74-122z', cloth, { rim: 0 }); r.solid(roundRect(-18, -114, 36, 32, 5), glow, { rim: 0, shadow: false, inside: () => r.flat(roundRect(-9, -106, 18, 16, 2), f.ink) }); r.solid('M-166-70C-112-112-60-106-80-94-40-76 40-76 80-94 60-106 112-112 166-70 98-36-98-36-166-70z', main) }
  if (kind === 'chef') { r.solid('M-70-86C-74-118-116-126-106-164-98-196-60-196-48-184-38-212 34-214 46-184 62-198 100-194 106-162 114-126 74-118 70-86z', white, { inside: () => r.line('M-44-100C-46-124-50-136-58-146M0-100V-150M44-100C46-124 50-136 58-146', 0.8) }); r.solid('M-76-106C-30-122 30-122 76-106L76-66C30-82-30-82-76-66z', white, { rim: 0 }) }
  if (kind === 'grad') { r.solid('M-74-110V-62C-40-84 40-84 74-62V-110z', main); r.solid('M0-178 142-128 0-82-142-128z', main, { rim: 6 }); r.line('M0-130C50-128 100-120 118-104V-66', 1.8, f.ink); r.line('M0-130C50-128 100-120 118-104V-66', 0.9, glow.base); r.solid('M108-68H128L132-28H104z', glow, { rim: 0, line: 0.8 }) }
  if (kind === 'hard') { r.solid('M-88-64C-94-142-48-172 0-172S94-142 88-64z', main, { inside: () => r.flat('M-66-120C-56-146-34-158-16-162-36-144-44-124-48-96z', main.lite, 0.8) }); r.solid('M-22-88V-168C-16-186 16-186 22-168V-88z', main, { rim: 5 }); r.solid('M-98-78C-40-104 40-104 98-78 112-66 112-54 100-50 50-72-50-72-100-50-112-54-112-66-98-78z', main); r.solid('M-17-92a17 17 0 1 0 34 0 17 17 0 1 0-34 0z', white, { rim: 0, line: 0.7 }); word(r, 0, -92, 13, 26, '') }
  if (kind === 'helmet') {
    const hole = sym([0, -108], [56, -108, 84, -74, 84, -14], [84, 48, 60, 90, 30, 96], [12, 98, 6, 98, 0, 98]); r.both(() => r.solid(roundRect(106, -34, 30, 64, 11), cloth, { rim: 5 }))
    r.flat(hole, '#e8f6ff', 0.1); r.flat('M-70-66C-60-92-38-100-20-102-44-84-54-60-58-30-66-34-74-50-70-66zM-52-20C-50-12-48-6-46 0-50 0-54-8-56-18z', f.white, 0.6)
    r.solid(sym([0, -164], [74, -164, 122, -112, 122, -28], [122, 50, 90, 112, 44, 124], [20, 126, 10, 126, 0, 126]) + hole, main, { rim: 10, fillRule: 'evenodd' }); r.line(hole, 1.6, metal.dark); r.solid(roundRect(-26, -154, 52, 30, 7), white, { rim: 0, line: 0.7 }); word(r, 0, -139, 17, 40, '')
  }
  if (kind === 'knight') {
    r.solid('M-10-150C-20-190 10-232 60-226 110-218 132-160 118-96 104-128 80-146 50-150 30-152 6-150-10-150z', cloth, { inside: () => r.line('M10-160C30-196 60-206 90-190M30-156C54-172 80-170 100-150', 1) })
    r.solid(sym([0, -150], [62, -150, 96, -110, 96, -44], [98, 20, 88, 74, 56, 116], [30, 128, 18, 128, 10, 124]) + 'M-66-30C-58-40-26-40-13-20V20C-24 32-62 30-66-30zM66-30C58-40 26-40 13-20V20C24 32 62 30 66-30zM-9 34H9V118H-9z', metal, { rim: 10, fillRule: 'evenodd', inside: () => { r.line('M0-150V-30M-82 50C-60 70-30 66-14 60M82 50C60 70 30 66 14 60', 1); for (const y of [62, 78, 94]) for (const x of [-46, -30, 30, 46]) r.add(circle(x, y, 3.4, { fill: f.ink })) } })
  }
  if (kind === 'crown') { r.solid('M-72-92-88-168-44-130 0-190 44-130 88-168 72-92C34-78-34-78-72-92z', glow, { inside: () => r.line('M-74-106C-36-92 36-92 74-106', 0.9) }); r.solid('M0-134 13-118 0-102-13-118z', cloth, { rim: 0, line: 0.7 }); r.both(() => { r.solid('M39-122a9 9 0 1 0 18 0 9 9 0 1 0-18 0z', cloth, { rim: 0, line: 0.7 }); r.solid('M80-172a9 9 0 1 0 18 0 9 9 0 1 0-18 0z', glow, { rim: 0, line: 0.8 }) }); r.solid('M-10-194a10 10 0 1 0 20 0 10 10 0 1 0-20 0z', glow, { rim: 0, line: 0.8 }) }
  if (kind === 'halo') { const bob = r.sheet.anim('bob', '50%{transform:translateY(-6px)}', '3.2s ease-in-out infinite', true); r.group({ class: bob }, () => r.neon('M-66-184a66 17 0 1 0 132 0 66 17 0 1 0-132 0z', glow, 9)) }
  if (kind === 'horns') r.both(() => r.solid('M26-134C52-138 80-158 84-198 104-164 92-118 54-100 42-104 32-118 26-134z', main, { inside: () => r.line('M46-118 34-134M64-126 50-144M78-142 66-160', 1) }))
  if (kind === 'band') { r.solid('M-90-72C-40-44 40-44 90-72L88-44C40-18-40-18-88-44z', main); r.solid(roundRect(-24, -54, 48, 26, 5), metal, { rim: 0, line: 0.8 }); word(r, 0, -41, 17, 38, metal.base) }
  if (kind === 'goggles') { r.solid('M-92-90C-40-64 40-64 92-90L94-68C40-42-40-42-94-68z', main, { rim: 0 }); r.both(() => { r.solid('M2-76a32 26 0 1 0 64 0 32 26 0 1 0-64 0z', metal, { rim: 5 }); r.solid('M13-76a21 16 0 1 0 42 0 21 16 0 1 0-42 0z', glow, { rim: 0, line: 0.7, shadow: 'M13-76a21 16 0 0 0 42 0 21 9 0 0 1-42 0z' }); r.line('M22-76l12-10M32-74l10-8', 1.2, '#ffffff', 0.85) }) }
  if (kind === 'phones') { r.tube('M-86 0C-104-206 104-206 86 0', main, 11); r.both(() => { r.solid(roundRect(74, -24, 32, 66, 14), main); r.solid(roundRect(94, -14, 14, 46, 7), cloth, { rim: 4 }) }) }
  if (kind === 'flowers') { r.line('M-84-74C-44-112 44-112 84-74', 2.4, f.tone('#4d8a3e', 'cloth').base); const petal = (x: number, y: number, z: number, tone: typeof main) => r.put(x, y, z, x, () => { r.solid('M0 0C-16-8-14-26 0-26S16-8 0 0C6-16 24-20 26-4 24 10 8 10 0 0 14 8 18 24 4 28-10 28-8 12 0 0-6 14-22 20-26 8-28-6-12-8 0 0z', tone, { rim: 0, line: 0.8 }); r.add(circle(0, 0, 7, { fill: glow.base, stroke: f.ink, 'stroke-width': 1.6 })) }); for (const [x, y, z, c] of [[-80, -78, 0.8, 1], [80, -78, 0.8, 1], [-52, -98, 0.95, 0], [52, -98, 0.95, 0], [-18, -108, 0.85, 1], [20, -108, 1, 1]] as const) petal(x, y, z, c ? main : cloth) }
}
