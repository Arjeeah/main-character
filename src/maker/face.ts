/** Heads: who it is, the shape of the face, ears, nose, and marks on the skin. Origin: between the eyes, 8 above their middle. A face is about 146 wide. */
import { circle } from '../core/svg.ts'
import { roundRect } from '../core/pen.ts'
import { hairShade } from './hair.ts'
import { blend, sym } from './kit.ts'
import type { Rig } from './rig.ts'

type Half = number[][]
/** The right half of a face, from the top of the head to the chin: forehead, cheek, jaw, chin. */
const FACES: Record<string, Half> = {
  oval: [[38, -126, 70, -104, 73, -46], [77, -14, 74, 14, 66, 38], [57, 63, 32, 84, 9, 100], [6, 102.5, 3, 104, 0, 104]],
  round: [[42, -126, 76, -104, 78, -46], [82, -10, 82, 22, 72, 48], [60, 78, 34, 98, 12, 102], [8, 103, 4, 103, 0, 103]],
  square: [[40, -126, 73, -104, 75, -46], [78, -14, 77, 18, 73, 44], [70, 68, 46, 94, 24, 101], [16, 103, 8, 104, 0, 104]],
  heart: [[42, -126, 77, -106, 78, -46], [80, -14, 74, 10, 61, 36], [48, 62, 25, 86, 7, 103], [4, 105.5, 2, 106, 0, 106]],
  long: [[36, -128, 66, -106, 69, -46], [72, -12, 70, 20, 62, 48], [54, 76, 30, 98, 10, 113], [6, 116, 3, 117, 0, 117]],
  strong: [[40, -126, 73, -104, 74, -46], [77, -14, 75, 16, 71, 42], [67, 66, 44, 92, 26, 104], [17, 109, 8, 107, 0, 107]],
}
export const FACE_LIST = 'oval:Oval round:Round square:Square heart:Heart long:Long strong:Strong_jaw'
export const WHO_LIST = 'human:Human shadow:Shadow robot:Robot cat:Cat fox:Fox bear:Bear bunny:Bunny bird:Bird dragon:Dragon alien:Alien ghost:Ghost skull:Skeleton none:Nobody'

const shape = (r: Rig, half: Half): string => {
  const jaw = r.num('jaw'), chin = r.num('chin')
  return sym([0, half[0][1]], ...half.map((c, i) => c.map((v, j) => (j % 2 ? v + (i === 2 && j > 2 ? chin : i === 3 ? chin : 0) : v + (i === 1 && j > 1 ? jaw : i === 2 && j === 0 ? jaw : i === 2 ? jaw * 0.3 : 0)))))
}
export const facePath = (r: Rig): string => shape(r, FACES[r.look.face] ?? FACES.oval)

/** Two pairs of ears for animals: the outside and the inside. */
const EARS: Record<string, [string, string]> = {
  cat: ['M24-118C44-146 66-172 90-188 102-160 106-124 92-80z', 'M44-118C56-138 70-154 84-164 90-144 92-122 86-98z'], fox: ['M16-112C34-158 62-200 98-224 116-178 116-122 88-70z', 'M40-116C54-150 72-178 92-196 100-162 100-126 84-94z'],
  bear: ['M36-122C40-156 74-172 96-154 118-134 108-98 82-90z', 'M58-122C64-140 80-146 92-134 100-122 96-108 84-104z'], bunny: ['M10-112C4-170 14-236 44-258 72-240 76-170 62-104z', 'M24-118C22-166 28-214 44-234 58-214 60-166 52-114z'],
}

export function headBack(r: Rig): void {
  const ears = EARS[r.look.who], hat = r.look.hat
  if (ears && !r.covered && hat !== 'helmet') r.both(side => { const twitch = r.sheet.anim(side < 0 ? 'earl' : 'earr', `0%,${side < 0 ? 80 : 90}%,100%{transform:rotate(0)}${side < 0 ? 85 : 95}%{transform:rotate(${side < 0 ? 8 : 6}deg)}`, '6s ease-in-out infinite', true, 'transform-origin:60px -100px'); r.group({ class: twitch }, () => { r.solid(ears[0], r.t.skin); r.solid(ears[1], r.t.hair, { rim: 0, line: 0 }) }) })
  if (r.look.who === 'dragon' && !r.covered) r.both(() => { r.solid('M34-112C44-150 70-184 112-200 104-176 104-146 78-92z', r.t.armor); r.line('M50-126 74-106M64-150 92-130', 1); r.solid('M66-30C94-46 122-46 142-34 128-24 128-10 134 6 116 0 104 6 100 22 88 8 74 10 66 18z', r.t.skin) })
  if (r.look.who === 'robot' && !r.covered) { r.line('M0-120V-162', 3.4); r.line('M0-120V-162', 1.6, r.t.metal.base); r.halo(0, -170, 36, 36, r.t.glow.base, 0.6); r.solid('M-13-170a13 13 0 1 0 26 0 13 13 0 1 0-26 0z', r.t.glow, { rim: 0 }) }
}

export function head(r: Rig): void {
  const { who } = r.look, { skin, white, hair, armor, glow } = r.t, ink = r.f.ink
  /** The light part around the mouth of an animal. */
  const muzzle = (d: string) => r.solid(d, white, { rim: 0, line: 0.7 })
  if (who === 'shadow') { r.solid(facePath(r), { base: ink, dark: ink, lite: blend(ink, '#ffffff', 0.2), line: r.t.hat.line }, { rim: r.covered ? 0 : 7, shadow: false }); return }
  if (who === 'human') {
    if (!r.covered && r.look.ears !== 'none') r.both(() => r.put(68, 10, r.num('earsize') / 100, 0, () => { r.solid(r.look.ears === 'elf' ? 'M-4-22C24-40 52-56 74-62 62-30 38 6 16 20 6 26-4 22-4 22z' : 'M-2-20C16-28 26-10 20 8 16 24 4 28-4 22z', skin, { rim: 6 }); r.line(r.look.ears === 'elf' ? 'M10-14C24-26 38-34 50-40M8 4C14 0 20-6 24-12' : 'M8-10C14-6 14 6 6 12', 0.8) }))
    r.solid(facePath(r), skin, { rim: 0, shadow: 'M73-46C80-10 78 40 58 68 40 92 20 104 0 110 34 74 52 34 56-10z', inside: () => { const cast = hairShade(r); if (cast) r.group({ transform: 'translate(4 11)' }, () => r.flat(cast, skin.dark)) } }); return
  }
  if (who === 'robot') {
    r.both(() => { r.solid(roundRect(66, -30, 26, 62, 9), armor); r.line('M80-18V20', 1) })
    r.solid(roundRect(-76, -120, 152, 220, 44), skin, { inside: () => { r.flat(roundRect(-62, -44, 124, 88, 26), blend(ink, skin.base, 0.18)); r.line('M-76-76H76M0-120V-76M-76 66H76', 1) } }); for (const [x, y] of [[-52, -94], [52, -94], [-46, 82], [46, 82]]) r.add(circle(x, y, 5, { fill: skin.dark })); return
  }
  if (who === 'cat') { r.solid(sym([0, -128], [52, -128, 90, -96, 92, -34], [94, 24, 78, 62, 50, 82], [34, 93, 16, 97, 0, 97]), skin); r.line('M-14-122V-96M0-126V-92M14-122V-96', 2.4, skin.dark); muzzle('M0 48C-10 42-40 44-42 66-42 86-14 92 0 84 14 92 42 86 42 66 40 44 10 42 0 48z'); r.both(() => r.line('M52 60 104 50M52 70 106 74M50 80 98 96', 0.8)); r.solid('M-13 40H13C12 50 6 56 0 58-6 56-12 50-13 40z', hair, { rim: 0, line: 0.7 }); return }
  if (who === 'fox') { r.solid(sym([0, -122], [46, -122, 88, -96, 92, -38], [112, -10, 122, 22, 124, 40], [90, 46, 52, 78, 14, 108], [8, 113, 4, 114, 0, 114]), skin); r.both(() => r.flat('M124 40C90 46 52 78 14 108 8 113 4 114 0 114V62C20 60 34 30 62 24 88 20 108 28 124 40z', white.base)); r.solid('M-15 74C-10 68 10 68 15 74 13 86 6 92 0 94-6 92-13 86-15 74z', { ...hair, base: ink, dark: ink }, { rim: 0, line: 0.4 }); r.flat('M-7 75q4-3 8-1l-3 3z', '#ffffff', 0.7); return }
  if (who === 'bear') { r.solid(sym([0, -126], [54, -126, 92, -96, 94, -30], [96, 28, 82, 66, 52, 86], [34, 98, 16, 101, 0, 101]), skin); muzzle('M-46 62C-46 38-22 32 0 32S46 38 46 62C46 86 24 96 0 96S-46 86-46 62z'); r.solid('M-20 44C-18 36 18 36 20 44 20 56 8 62 0 64-8 62-20 56-20 44z', { ...hair, base: ink, dark: ink }, { rim: 0, line: 0.4 }); r.flat('M-10 43q6-4 12-1l-4 4z', '#ffffff', 0.7); return }
  if (who === 'bunny') { r.solid(sym([0, -122], [48, -122, 82, -92, 84, -34], [88, 20, 78, 60, 50, 80], [34, 92, 16, 96, 0, 96]), skin); muzzle('M0 54C-8 48-34 50-36 68-36 84-12 88 0 82 12 88 36 84 36 68 34 50 8 48 0 54z'); r.solid('M-11 82H11V104H-11z', white, { rim: 0, shadow: false, line: 0.7 }); r.line('M0 84V103', 0.8); r.solid('M-10 46C-8 40 8 40 10 46 9 53 4 57 0 58-4 57-9 53-10 46z', hair, { rim: 0, line: 0.7 }); return }
  if (who === 'bird') { r.both(() => r.solid('M20-112C34-140 62-166 98-172 104-144 100-112 82-84z', skin)); r.solid(sym([0, -124], [48, -124, 88, -98, 92, -42], [96, 20, 82, 68, 48, 90], [32, 99, 14, 102, 0, 102]), skin); r.both(() => { r.add(circle(38, 8, 42, { fill: white.base })); r.flat('M4-30C14-62 44-84 84-88 70-66 46-46 10-24z', skin.dark) }); r.solid('M-17 30C-12 18 12 18 17 30 16 52 8 70 0 80-8 70-16 52-17 30z', armor, { rim: 0 }); r.line('M-13 44C-4 50 4 50 13 44', 0.8); r.line('M-46 78l6 6 6-6M34 78l6 6 6-6M-12 90l6 6 6-6 6 6 6-6', 0.8, skin.dark); return }
  if (who === 'dragon') { r.solid(sym([0, -126], [46, -126, 80, -100, 80, -46], [84, -14, 78, 12, 66, 34], [78, 52, 72, 86, 48, 98], [32, 106, 14, 107, 0, 107]), skin); muzzle('M-52 72C-50 48-24 44 0 44S50 48 52 72C50 92 24 99 0 99S-50 92-52 72z'); r.both(() => r.solid('M14 52C18 46 26 46 28 52 26 57 18 58 14 52z', { ...skin, base: ink, dark: ink }, { rim: 0, line: 0.2 })); for (const y of [-108, -84, -60]) r.solid(`M-11 ${y}C-8 ${y - 12}-4 ${y - 18} 0 ${y - 22} 4 ${y - 18} 8 ${y - 12} 11 ${y} 4 ${y + 5}-4 ${y + 5}-11 ${y}z`, armor, { rim: 0, line: 0.7 }); return }
  if (who === 'alien') { r.both(() => { r.line('M30-122C40-152 56-168 72-172', 3); r.line('M30-122C40-152 56-168 72-172', 1.3, skin.base); r.solid('M62-174a11 11 0 1 0 22 0 11 11 0 1 0-22 0z', glow, { rim: 0 }) }); r.solid(sym([0, -140], [62, -140, 106, -104, 100, -40], [96, 6, 66, 44, 38, 78], [26, 94, 12, 102, 0, 102]), skin); r.flat('M-70-86C-60-110-40-120-20-122-40-108-54-94-60-74z', skin.lite, 0.8); return }
  if (who === 'ghost') { r.solid('M0-134C60-134 96-92 96-30V104C82 120 66 118 54 102 42 122 24 124 12 106H-12C-24 124-42 122-54 102-66 118-82 120-96 104V-30C-96-92-60-134 0-134z', skin); return }
  if (who === 'skull') { r.solid(sym([0, -128], [56, -128, 92, -96, 90, -34], [90, 0, 80, 18, 68, 30], [64, 44, 60, 52, 52, 54], [50, 74, 46, 92, 38, 96], [26, 101, 12, 102, 0, 102]), skin); r.both(() => r.flat('M8 8C8-20 24-30 42-26 62-22 66 0 60 20 54 38 30 42 18 34 10 28 8 20 8 8z', ink)); r.flat('M0 32C-6 38-12 50-12 56-8 60-2 58 0 54 2 58 8 60 12 56 12 50 6 38 0 32z', ink); r.line('M-34 72H34M-24 64V94M-12 64V98M0 64V100M12 64V98M24 64V94', 1); r.line('M34-116 24-92 36-78 28-62', 0.9) }
}

export const NOSE_LIST = 'line:Line soft:Soft small:Small button:Button big:Big strong:Strong none:None'
export function nose(r: Rig): void {
  if (r.look.who !== 'human' || r.look.hat === 'knight') return
  const { skin } = r.t, k = r.look.nose
  r.put(0, 48 + r.num('nosey'), r.num('nosesize') / 100, 0, () => {
    if (k === 'line') r.line('M3-7-2 2 4 3', 1.1)
    if (k === 'soft') { r.flat('M2-32C2-18 8-6 11 2 6 8-4 9-11 5-3 1-2-16 2-32z', skin.dark); r.line('M-9 3C-4 9 5 9 10 2', 1) }
    if (k === 'small') r.line('M-5 0C-2 4 3 4 6-1', 1.1)
    if (k === 'button') { r.solid('M-13-2C-13-14 13-14 13-2 13 9-13 9-13-2z', { ...skin, base: blend(skin.base, '#ff5a4e', 0.24) }, { rim: 0, line: 0.6 }); r.flat('M-7-6q4-4 8-3-3 2-4 5z', '#ffffff', 0.75) }
    if (k === 'big') { r.flat('M4-40C6-22 22-10 23 4 16 14-12 15-18 8 0 6 0-20 4-40z', skin.dark); r.line('M-7-34C-9-18-23-8-22 4-14 14 14 14 22 4 22-2 18-6 15-9', 1.1) }
    if (k === 'strong') { r.flat('M3-44C10-26 12-8 14 0 8 8-2 9-10 6 2 0-2-26 3-44z', skin.dark); r.line('M-8-42C-14-24-16-8-14 1-8 9 8 10 14 1', 1.1) }
  })
}

export const MARK_LIST = 'none:Nothing freckles:Freckles blush:Red_cheeks scar:Scar patch:Bandage paint:Face_paint circuit:Circuit star:Star mole:Mole'
export function marks(r: Rig): void {
  const { marks: k, who } = r.look, { skin, cloth, glow, white } = r.t, red = blend(r.look.skin, '#ff3b4e', 0.55)
  if (who === 'none' || r.dark) return
  if (k === 'blush') r.both(() => { r.flat('M30 44a17 9 0 1 0 34 0 17 9 0 1 0-34 0z', r.f.tone(red, 'cloth').base, 0.55); r.line('M38 46l5-7M46 47l5-7M54 46l4-6', 0.7, r.f.tone(red, 'cloth').dark) })
  if (k === 'freckles') r.both(() => r.flat('M30 40a3 3 0 1 0 6 0 3 3 0 1 0-6 0zM43 45a3 3 0 1 0 6 0 3 3 0 1 0-6 0zM42 34a2.500 2.500 0 1 0 5 0 2.500 2.500 0 1 0-5 0zM54 37a3 3 0 1 0 6 0 3 3 0 1 0-6 0zM18 38a2.500 2.500 0 1 0 5 0 2.500 2.500 0 1 0-5 0z', skin.dark))
  if (k === 'scar') { r.line('M46-32 60 38', 2.6, skin.dark); r.line('M46-32 60 38M44-14l12-4M50 8l12-4M52 26l11-4', 1.1) }
  if (k === 'patch') r.put(-44, 48, 1, -14, () => { r.solid(roundRect(-21, -9, 42, 18, 8), white, { rim: 0, line: 0.7 }); r.flat('M-8-9H8V9H-8z', cloth.base); r.flat('M-16-3h3v3h-3zM-16 3h3v3h-3zM12-3h3v3h-3zM12 3h3v3h-3z', r.f.ink) })
  if (k === 'paint') r.both(() => { r.flat('M24 32 66 24 64 34 26 41zM28 48 62 42 58 51 31 56z', cloth.base) })
  if (k === 'circuit') r.both(side => { if (side > 0) { r.line('M66 6H50L42 20V48L30 60M62 32H52L42 42', 1.3, glow.base); for (const [x, y] of [[30, 60], [42, 20], [62, 32]]) r.add(circle(x, y, 4, { fill: glow.base })) } })
  if (k === 'star') r.put(46, 44, 0.42, 10, () => r.solid('M0-40 11-13 40-11 18 8 25 36 0 21-25 36-18 8-40-11-11-13z', cloth, { rim: 0, line: 1.4 }))
  if (k === 'mole') r.add(circle(24, 60, 3.6, { fill: r.f.ink }))
}
