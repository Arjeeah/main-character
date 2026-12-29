/** Comic heroes: bold ink, flat color, and the user's year glowing in their glasses. */
import { circle, ellipse, g, move, path, type Sheet } from '../../core/svg.ts'
import { roundRect } from '../../core/pen.ts'
import { contrast, mix, shade, tint } from '../../core/color.ts'
import { capHeight, fit, write } from '../../core/letter.ts'
import { OWN, type Ctx, type Hero, type Mood, type Option } from '../../core/model.ts'
import { person } from '../../maker/rig.ts'
import { bars, choice, CLOTH, color, HAIR, SKIN } from '../shared/parts.ts'

export const INK = '#17120f'

export const options = (): Option[] => [
  choice('head', 'Head', 'hood:Hood hijab:Hijab curls:Curls quiff:Short_hair long:Long_hair bun:Bun cap:Cap helmet:Helmet bald:Bald'),
  choice('eyes', 'Eyes', 'square:Square_glasses round:Round_glasses wrap:Sport_glasses mask:Hero_mask visor:Visor open:Open_eyes'),
  choice('beard', 'Beard', 'none:None short:Short full:Full tache:Moustache'),
  choice('neck', 'Around the neck', 'scarf:Scarf cape:Cape phones:Headphones collar:Collar none:Nothing'),
  choice('pose', 'Pose', 'calm:Calm fist:Fist_up'),
  choice('badge', 'Badge', 'circle:Circle shield:Shield diamond:Diamond none:None'),
  color('skin', 'Skin', SKIN), color('hair', 'Hair', HAIR), color('main', 'Head cover', CLOTH), color('suit', 'Suit', CLOTH), color('cloth', 'Cape, scarf, gloves', CLOTH),
]

const base = { beard: 'none', pose: 'calm', badge: 'circle', hair: '#17120f', main: '#1d2a50', skin: '#e3ac7c' }
export const heroes: Hero[] = [
  { id: 'tireless', name: 'The Tireless', ar: 'الذي لا يتعب', role: 'Night shift hero', line: 'Just one more commit.', look: { ...base, head: 'hood', eyes: 'square', neck: 'scarf', suit: '#1d2a50', cloth: '#14a89f' } },
  { id: 'debugger', name: 'The Debugger', ar: 'صائدة الأخطاء', role: 'Finds what others miss', line: 'Every bug has a story.', look: { ...base, head: 'hijab', eyes: 'round', neck: 'none', main: '#e5352b', suit: '#5a3a99', cloth: '#ffd12e' } },
  { id: 'cache', name: 'Captain Cache', ar: 'كابتن كاش', role: 'Never forgets a thing', line: 'I have seen this before.', look: { ...base, head: 'curls', eyes: 'mask', neck: 'cape', pose: 'fist', badge: 'shield', hair: '#3b2117', skin: '#8a5533', suit: '#f7961e', cloth: '#93d343' } },
  { id: 'nullhunter', name: 'Null Hunter', ar: 'صائد الفراغ', role: 'Hunts what is not there', line: 'Nothing to see here. Good.', look: { ...base, head: 'helmet', eyes: 'visor', neck: 'collar', main: '#f7f3e8', suit: '#e9e4d6', cloth: '#e5352b' } },
  { id: 'merge', name: 'Merge Master', ar: 'سيد الدمج', role: 'No conflict survives', line: 'Both sides are right. Almost.', look: { ...base, head: 'cap', eyes: 'wrap', neck: 'phones', main: '#14a89f', suit: '#ffd12e', cloth: '#e5352b', skin: '#f3cda6', hair: '#3b2117' } },
  { id: 'legacy', name: 'Old Legacy', ar: 'الإرث القديم', role: 'Knows the first version', line: 'I wrote this in 1998. It runs.', look: { ...base, head: 'bald', eyes: 'round', beard: 'full', neck: 'cape', pose: 'fist', badge: 'diamond', hair: '#b9bcc4', skin: '#cb8d5b', suit: '#e5352b', cloth: '#1d2a50' } },
]

/** Skin in shadow stays warm. */
const tan = (c: string) => mix(c, '#7a2a1c', 0.3)

const FACE = 'M-50-64C-56-18-52 14-37 38-26 56-13 65 0 65 13 65 26 56 37 38 52 14 56-18 50-64 44-94-44-94-50-64z'
const BALD = 'M-51-50C-56-18-52 14-37 38-26 56-13 65 0 65 13 65 26 56 37 38 52 14 56-18 51-50 60-108 32-134 0-134-32-134-60-108-51-50z'
const FACE_SHADE = 'M37 38C52 14 56-18 50-64 48-76 42-82 32-86 42-40 40 6 12 63 24 58 31 48 37 38z'

export function figure(c: Ctx, mood: Mood = 'cool'): string {
  if (c.cfg.hero === OWN) return person(c, mood)
  const { sheet, look } = c, { head, eyes, neck, beard, pose, badge, skin, hair, main, suit, cloth } = look
  const o: string[] = []
  /** Inked shape. */
  const inked = (d: string, fill: string, width?: number) => { o.push(path(d, { fill, 'stroke-width': width })) }
  /** Color without a line. */
  const flat = (d: string, fill: string, opacity?: number) => { o.push(path(d, { fill, stroke: 'none', opacity })) }
  const line = (d: string, stroke = INK, width = 4) => { o.push(path(d, { fill: 'none', stroke, 'stroke-width': width })) }
  const print = (d: string) => flat(d, sheet.tone(INK, 7, 1.7), 0.3)
  const open = head !== 'hood' && head !== 'helmet'

  // Behind everything
  if (neck === 'cape') {
    inked('M-60 84C-122 92-172 134-198 280H198C172 134 122 92 60 84z', cloth, 6)
    flat('M60 84C122 92 172 134 198 280H140C134 180 112 118 60 84z', shade(cloth)); print('M60 84C122 92 172 134 198 280H140C134 180 112 118 60 84z')
    line('M-118 124C-142 170-152 226-156 280M118 124C142 170 152 226 156 280', shade(cloth, 0.55))
  }
  if (head === 'long') { inked('M-60-74C-76-140-24-162 4-158 58-158 82-112 72-56 78-8 104 34 96 98 78 122 52 116 44 100H-44C-54 118-82 122-96 96-104 32-74-8-60-74z', hair, 6); flat('M72-56C78-8 104 34 96 98 78 122 52 116 44 100L50 20C62-4 66-30 60-80z', shade(hair, 0.35)) }
  if (head === 'bun') { o.push(circle(2, -152, 33, { fill: hair })); line('M-18-160C-8-176 14-178 26-164', tint(hair, 0.3)) }
  const puffs: [number, number, number][] = [[-62, -30, 30], [-68, -72, 33], [-40, -108, 35], [6, -122, 38], [50, -102, 35], [70, -62, 32], [64, -20, 29]]
  if (head === 'curls') {
    o.push(g({ fill: hair }, ...puffs.map(([x, y, r]) => circle(x, y, r))), g({ fill: hair, stroke: 'none' }, ...puffs.map(([x, y, r]) => circle(x, y, r - 1))))
    o.push(g({ fill: shade(hair, 0.4), stroke: 'none' }, circle(76, -56, 22), circle(68, -18, 20)))
  }

  // Body
  inked('M-150 280C-158 244-178 208-168 164-160 128-126 112-60 96L-32 84H32L60 96C126 112 160 128 168 164 178 208 158 244 150 280z', suit, 6)
  const side = 'M60 96C126 112 160 128 168 164 178 208 158 244 150 280H108C126 236 122 196 112 172 98 146 82 118 60 96z'
  flat(side, shade(suit)); print(side)
  flat('M-160 176C-154 140-130 122-88 110-120 132-138 158-140 206-148 200-158 190-160 176z', tint(suit, 0.24))
  if (head !== 'hood') line('M-96 180C-72 202-32 204-6 186M96 180C72 202 32 204 6 186', shade(suit, 0.34), 5)
  line('M-106 172C-96 206-98 244-106 280M106 172C96 206 98 244 106 280')
  if (open) { inked('M-29 32V88Q0 110 29 88V32z', tan(skin)); if (neck === 'none' || neck === 'phones') line('M-58 97C-40 124-18 134 0 134 18 134 40 124 58 97') }
  if (head === 'hood') { line('M-34 92-40 148M36 92 42 144', '#f3ead0', 5); line('M-40 146v12M42 142v12', cloth, 8) }

  // Head
  if (head === 'hood') {
    inked('M-82 64C-104-8-98-92-38-130-22-146 6-152 20-148 86-134 104-60 84 64 52 92-50 92-82 64z', main, 6)
    const dark = 'M20-148C86-134 104-60 84 64L62 52C82-14 74-86 26-112z'
    flat(dark, shade(main)); print(dark)
    flat('M-74 40C-90-20-84-84-38-116-62-78-70-24-60 34z', mix(main, '#6f8fe0', 0.42))
    inked('M-56 46C-72-10-64-76-24-98-6-108 18-106 34-96 72-70 74-10 60 46 38 62-34 62-56 46z', '#0a0d18', 4)
  } else if (head === 'helmet') {
    line('M0-138V-152', INK, 7); o.push(circle(0, -158, 9, { fill: cloth }))
    inked('M-92 12C-104-70-66-138 0-138S104-70 92 12C84 60 46 76 0 76S-84 60-92 12z', main, 6)
    const dark = 'M30-133C82-114 100-58 92 12 84 60 46 76 10 76 56 60 74 24 74-20 74-70 60-108 30-133z'
    flat(dark, shade(main)); print(dark)
    inked('M-14-138H14V-58H-14z', cloth, 4)
    o.push(circle(-92, -14, 15, { fill: cloth }), circle(92, -14, 15, { fill: cloth }))
  } else {
    if (head !== 'hijab') { inked('M-50-24C-64-32-72-12-63 5-58 14-52 13-47 6z', skin); inked('M50-24C64-32 72-12 63 5 58 14 52 13 47 6z', tan(skin)) }
    if (head === 'bald') { inked(BALD, skin); flat('M37 38C52 14 56-18 51-50 60-108 34-133 12-133 44-112 50-70 42-40 40 6 12 63 24 58 31 48 37 38z', tan(skin), 0.75); flat('M-34-94C-28-114-14-122 0-122-14-112-24-104-28-90z', tint(skin, 0.55)) }
    else { inked(FACE, skin); flat(FACE_SHADE, tan(skin), 0.75) }
    flat('M-46 0C-44 22-34 42-22 52-16 30-22 8-46 0z', sheet.tone('#e5352b', 7, 1.9), 0.4)
    drawBeard(beard, hair, inked, line)
    line('M4-14C9 0 14 9 4 14', INK, 4.5)
    drawMouth(mood, inked, line, flat)
  }

  // Hair and head covers in front
  if (head === 'curls') {
    o.push(g({ fill: hair, stroke: 'none' }, circle(-36, -76, 20), circle(-10, -84, 22), circle(20, -80, 20), circle(42, -64, 14)))
    line('M-72-82q10-14 22-2M-38-118q12-14 24 0M10-126q14-14 26 0M52-96q12-10 18 4M-68-34q8-12 18 0M-30-86q10-10 20 0', tint(hair, 0.28), 4)
  }
  if (head === 'quiff') {
    inked('M-56-24C-64-44-68-72-60-94-62-122-40-146-8-148 14-162 56-158 70-130 86-118 84-86 66-72 66-54 62-40 57-24L51-46C51-62 44-74 30-80 6-70-24-74-40-86-48-74-52-60-51-46z', hair, 5)
    flat('M66-72C84-86 86-118 70-130 62-146 46-154 30-156 58-132 60-104 48-84z', shade(hair, 0.4))
    line('M-36-98C-14-120 18-132 46-126M-12-90C8-104 32-110 54-100', tint(hair, 0.3))
  }
  if (head === 'long') { inked('M-55-14C-66-78-46-130 8-134 54-130 68-84 55-12 54-56 42-88 14-104-4-76-38-56-55-14z', hair, 5); line('M-42-62C-34-92-16-112 6-120M30-116C46-104 54-84 56-60', tint(hair, 0.3)) }
  if (head === 'bun') { inked('M-55-18C-70-84-42-134 2-136 46-134 70-84 55-18 52-58 40-78 0-84-40-78-52-58-55-18z', hair, 5); line('M-34-104C-20-118-8-122 4-122M-44-78C-38-88-30-94-22-98', tint(hair, 0.3)) }
  if (head === 'cap') {
    inked('M-52-46C-66-34-60-14-52 0L-46-40zM52-46C64-34 60-14 52 0L46-40z', hair, 4)
    inked('M-60-46C-66-108-34-134 2-134 44-134 68-104 62-46z', main, 6)
    const dark = 'M22-131C54-122 68-94 62-46H40C44-84 38-112 22-131z'
    flat(dark, shade(main)); print(dark)
    line('M2-134C-4-110-6-80-4-56', shade(main, 0.5)); o.push(circle(2, -134, 6, { fill: main, 'stroke-width': 4 }))
    inked('M-74-46C-30-68 44-68 108-34 66-34-20-32-74-46z', shade(main, 0.3), 5)
  }
  if (head === 'hijab') {
    o.push(path('M-66 86C-104 10-94-100-24-130 34-146 94-94 92-14 94 32 82 64 66 86 30 114-34 114-66 86zM-44 34C-56-20-48-74 0-80 50-76 58-20 44 34 26 62-24 62-44 34z', { fill: main, 'fill-rule': 'evenodd', 'stroke-width': 5.5 }))
    const dark = 'M36-128C86-102 100-40 86 46L56 40C72-20 68-86 14-106z'
    flat(dark, shade(main)); print(dark)
    inked('M-66 72C-114 106-72 144-6 130 80 146 120 102 64 66 40 94-30 100-66 72z', main, 5.5)
    flat('M20 96C40 88 54 78 64 66 120 102 80 146 10 133 50 128 60 110 20 96z', shade(main))
    line('M-50 102C-10 118 24 114 44 106M-72-20C-70-68-50-100-14-114M-58-10C-58-50-44-80-20-92', shade(main, 0.5))
  }

  drawEyes(c, open && head !== 'hijab' ? eyes : head === 'helmet' ? 'visor' : head === 'hood' && (eyes === 'open' || eyes === 'mask') ? 'glow' : eyes, mood, o)

  // Around the neck
  if (neck === 'scarf') {
    inked('M-68 8C-34 28 38 28 72 4 90 32 88 64 68 84 30 104-36 104-70 84-86 60-84 32-68 8z', cloth, 6)
    const dark = 'M72 4C90 32 88 64 68 84 54 92 40 96 24 98 56 76 66 44 58 14z'
    flat(dark, shade(cloth)); print(dark)
    line('M-60 34C-30 50 20 50 48 38M-64 60C-36 76 6 78 34 70', shade(cloth))
  }
  if (neck === 'cape') { inked('M-74 88C-40 118 40 118 74 88L62 64C30 92-30 92-62 64z', cloth, 5.5); o.push(circle(-66, 92, 10, { fill: '#ffd12e' }), circle(66, 92, 10, { fill: '#ffd12e' })) }
  if (neck === 'phones') {
    line('M-54 86C-62 120 62 120 54 86', INK, 18); line('M-54 86C-62 120 62 120 54 86', cloth, 8)
    for (const x of [-76, 42]) { o.push(path(roundRect(x, 64, 34, 46, 12), { fill: cloth })); flat(roundRect(x + 22, 68, 9, 38, 5), shade(cloth)) }
  }
  if (neck === 'collar') { inked('M-70 70C-40 92 40 92 70 70L78 94C42 118-42 118-78 94z', cloth, 5.5); flat('M40 85C52 82 62 76 70 70L78 94C64 104 52 108 40 110z', shade(cloth)) }

  if (badge !== 'none') o.push(emblem(sheet, c.cfg.emblem, badge, 0, pose === 'fist' ? 172 : 164, [suit, cloth, main].find(x => contrast(x, '#ffffff') > 3) ?? INK))
  if (pose === 'fist') o.push(fist(suit, cloth, sheet))

  const breathe = sheet.anim('breathe', '50%{transform:translateY(-3px)}', '3.6s ease-in-out infinite', true)
  return g({ class: breathe }, g({ transform: move(200, 168), stroke: INK, 'stroke-width': 5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, ...o))
}

type Draw = (d: string, fill: string, width?: number) => void
type Line = (d: string, stroke?: string, width?: number) => void

function drawBeard(kind: string, hair: string, inked: Draw, line: Line) {
  if (kind === 'full') { inked('M-51-14C-54 20-46 58-26 82-12 96 12 96 26 82 46 58 54 20 51-14 46 8 38 18 25 20 10 12-10 12-25 20-38 18-46 8-51-14z', hair, 4.5); line('M-22 60C-16 72-8 80 0 82M26 40C28 54 22 68 14 76', shade(hair, 0.35)) }
  if (kind === 'short') inked('M-51-10C-52 18-42 44-24 62-10 72 10 72 24 62 42 44 52 18 51-10 46 14 34 24 20 24 8 18-8 18-20 24-34 24-46 14-51-10z', hair, 4)
  if (kind === 'tache') inked('M0 18C-10 14-26 18-32 30-20 34-8 32 0 25 8 32 20 34 32 30 26 18 10 14 0 18z', hair, 4)
}

function drawMouth(mood: Mood, inked: Draw, line: Line, flat: (d: string, f: string, op?: number) => void) {
  if (mood === 'happy') { inked('M-22 27C-8 33 12 33 26 24 25 46 14 55 2 55-10 55-20 44-22 27z', '#5a1414', 4); flat('M-18 30C-6 35 12 34 23 28L22 35C10 41-8 41-17 37z', '#ffffff'); flat('M-8 50C-2 44 10 44 15 48 10 54-2 55-8 50z', '#ef6a5a') }
  else if (mood === 'fired') { inked('M-24 28C-8 24 12 24 27 27L23 46C10 50-8 50-20 46z', '#ffffff', 4); line('M-21 37H25M-10 26V48M1 25V49M13 25V48', INK, 2.6) }
  else if (mood === 'shock') inked('M3 28C13 28 17 36 15 45 12 54-6 54-9 45-11 36-7 28 3 28z', '#5a1414', 4)
  else line('M-16 34C-4 42 12 41 23 30M19 26C22 28 25 31 26 34', INK, 4.5)
}

function drawEyes(c: Ctx, kind: string, mood: Mood, o: string[]) {
  const { sheet, s } = c, teal = '#0f8f9b', w = s.weeks
  const brow = mood === 'fired' ? 'M-44-52-12-38M44-52 12-38' : mood === 'shock' ? 'M-44-56C-34-64-20-64-12-56M44-56C34-64 20-64 12-56' : 'M-44-46C-34-54-20-52-12-46M44-46C34-54 20-52 12-46'
  const glow = () => o.push(ellipse(0, -20, 78, 34, { fill: sheet.glow([[0, '#d9fbff'], [0.5, '#7fe3f2', 0.55], [1, '#7fe3f2', 0]]), opacity: 0.5, stroke: 'none' }))
  const glint = sheet.anim('glint', '0%,62%{transform:translateX(-90px)}84%,100%{transform:translateX(130px)}', '5s ease-in-out infinite')
  const lens = (shape: string, frame: string, lineWidth: number, data: string, fill = '#d5fbff', ink = teal) => {
    const clip = sheet.clip(shape)
    o.push(g({ fill, stroke: frame, 'stroke-width': lineWidth }, shape), g({ 'clip-path': clip, stroke: 'none' }, path(data, { fill: ink }), path('M-20-60h14L-26 30h-14z', { fill: '#fff', opacity: 0.8, class: glint })))
  }
  if (kind === 'square') { glow(); o.push(path('M-5-23h12', { stroke: '#e8fdff', 'stroke-width': 5 })); lens('<rect x="-49" y="-36" width="44" height="30" rx="8"/><rect x="7" y="-36" width="44" height="30" rx="8"/>', '#f4ffff', 3, bars(w, -49, 1.89, -6, 22, 1.3)) }
  if (kind === 'round') { glow(); o.push(path('M-6-22Q0-28 6-22M-45-24-58-30M45-24 58-30', { fill: 'none', 'stroke-width': 4.5 })); lens('<circle cx="-25" cy="-20" r="20"/><circle cx="25" cy="-20" r="20"/>', INK, 5, bars(w, -46, 1.76, 0, 24, 1.2)); if (mood !== 'cool') o.push(path(brow, { fill: 'none', 'stroke-width': 6 })) }
  if (kind === 'wrap') lens('<path d="M-55-38C-20-46 20-46 55-38L51-9C20-1-20-1-51-9z"/>', INK, 5, bars(w, -55, 2.08, -3, 30, 1.45))
  if (kind === 'visor') { const worn = c.look.head === 'helmet' ? undefined : 'translate(0 -5) scale(.86 .8)', clip = sheet.clip('<path d="M-62-46C-30-58 30-58 62-46 70-20 58 14 34 22 10 28-10 28-34 22-58 14-70-20-62-46z"/>'); o.push(g({ transform: worn }, path('M-62-46C-30-58 30-58 62-46 70-20 58 14 34 22 10 28-10 28-34 22-58 14-70-20-62-46z', { fill: '#0d1a2c' }), g({ 'clip-path': clip, stroke: 'none' }, path(bars(w, -66, 2.5, 16, 46, 1.7), { fill: '#5ff0ff' }), path('M-50-60h22L-60 30h-22z', { fill: '#fff', opacity: 0.35 })))) }
  if (kind === 'mask') o.push(path('M-62-42C-32-54-12-42 0-36 12-42 32-54 62-42 60-14 42-1 22-1 10-1 4-9 0-13-4-9-10-1-22-1-42-1-60-14-62-42z', { fill: c.look.cloth, 'stroke-width': 5 }), path('M-48-31C-34-38-18-29-10-20-20-9-42-11-48-31zM48-31C34-38 18-29 10-20 20-9 42-11 48-31z', { fill: '#f4ffff', 'stroke-width': 3.5 }))
  if (kind === 'glow') o.push(ellipse(0, -20, 78, 34, { fill: sheet.glow([[0, '#d9fbff'], [0.5, '#7fe3f2', 0.55], [1, '#7fe3f2', 0]]), opacity: 0.6, stroke: 'none' }), path('M-46-30C-32-34-18-26-10-18-20-9-40-11-46-30zM46-30C32-34 18-26 10-18 20-9 40-11 46-30z', { fill: '#eafdff', stroke: 'none' }))
  if (kind === 'open') {
    const lid = mood === 'shock' ? 4 : 0
    o.push(path(`M-42-25C-34-${39 + lid}-18-${39 + lid}-10-24-18-14-34-14-42-25zM42-25C34-${39 + lid} 18-${39 + lid} 10-24 18-14 34-14 42-25z`, { fill: '#fff', 'stroke-width': 4 }), circle(-24, -26, 7.5, { fill: '#2b1a12', 'stroke-width': 0 }), circle(24, -26, 7.5, { fill: '#2b1a12', 'stroke-width': 0 }), circle(-27, -29, 2.6, { fill: '#fff', stroke: 'none' }), circle(21, -29, 2.6, { fill: '#fff', stroke: 'none' }), path(brow, { fill: 'none', 'stroke-width': 7 }))
  }
}

const SHAPES: Record<string, string> = { circle: 'M-31 0A31 31 0 1 0 31 0 31 31 0 1 0-31 0z', shield: 'M-33-29C-16-23 16-23 33-29 38 6 22 30 0 41-22 30-38 6-33-29z', diamond: 'M0-41 44 0 0 41-44 0z' }
export function emblem(sheet: Sheet, text: string, shape: string, x: number, y: number, ink: string, scale = 1): string {
  const size = fit(text || '★', 'anton', 34, 42)
  return g({ transform: move(x, y, scale) }, path(SHAPES[shape] ?? SHAPES.circle, { fill: '#fff', stroke: INK, 'stroke-width': 5 }), g({ stroke: 'none' }, write(sheet, text || '★', { font: 'anton', size, x: 0, y: capHeight('anton', size) / 2, anchor: 'middle', fill: ink })))
}

function fist(suit: string, glove: string, sheet: Sheet): string {
  const dark = shade(glove), finger = [-46, -23.500, -1, 21.500]
  const tone = sheet.tone(INK, 7, 1.7)
  return g({ transform: move(-116, 150, 1.12, -4) },
    path('M-42 140-33 28H37L46 140z', { fill: suit }), path('M16 28H37L46 140H20z', { fill: shade(suit), stroke: 'none' }),
    path('M-46 50C-20 58 24 58 50 50L44 12H-42z', { fill: glove }), path('M22 14H44L50 50C40 53 32 55 24 56z', { fill: dark, stroke: 'none' }),
    path('M-46 22C-52-8-50-40-42-52H42C50-36 50-6 44 22z', { fill: glove }),
    ...finger.map((x, i) => path(roundRect(x, -66 + [5, 0, 1, 7][i], 23.5, 52, 11), { fill: glove })),
    path('M30-46h12v34h-12z', { fill: tone, stroke: 'none', opacity: 0.35 }),
    path('M46-2C44 16 12 22-14 16-28 12-30-6-17-10 4-13 24-16 38-24 48-22 50-10 46-2z', { fill: glove }),
    path('M46-2C44 16 12 22-8 17 14 14 34 6 40-20 49-20 50-10 46-2z', { fill: dark, stroke: 'none' }),
    path('M-14-58q4 4 3 12M10-60q4 4 3 12M-36-54q4 4 3 12', { fill: 'none', stroke: tint(glove, 0.5), 'stroke-width': 3.5 }))
}
