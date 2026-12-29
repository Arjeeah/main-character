/** Cartoon characters: round, soft, and always moving a little. They stand on the line y = 0 and are about 340 high. */
import { circle, ellipse, g, move, n, path, rect } from '../../core/svg.ts'
import { roundRect } from '../../core/pen.ts'
import { contrast, mix, shade, tint } from '../../core/color.ts'
import { capHeight, fit, write } from '../../core/letter.ts'
import { OWN, type Ctx, type Hero, type Mood, type Option } from '../../core/model.ts'
import { person } from '../../maker/rig.ts'
import { sparkle } from '../anime/kit.ts'
import { bars, choice, color } from '../shared/parts.ts'

export const INK = '#2b2145'
const BRIGHT = ['#ffd23f', '#ff8fb1', '#7bd88f', '#5cc8f2', '#ff9f45', '#b592f2', '#ff6b5e', '#f7f3ff', '#9aa3b8', '#5a5470', '#c98a5b', '#43d6c4']

export const options = (): Option[] => [
  choice('eyes', 'Eyes', 'big:Big dot:Dots sleepy:Sleepy shades:Sunglasses glasses:Glasses hearts:Hearts stars:Stars'),
  choice('hat', 'Hat', 'none:Nothing party:Party_hat cap:Cap propeller:Propeller_cap crown:Crown bow:Bow phones:Headphones wizard:Wizard_hat flower:Flower'),
  choice('pose', 'Pose', 'wave:Wave cheer:Cheer stand:Stand'),
  choice('hold', 'In the hand', 'none:Nothing laptop:Laptop mug:Mug pencil:Pencil magnifier:Magnifier flag:Flag balloon:Balloon'),
  choice('pattern', 'Pattern', 'plain:Plain spots:Spots stripes:Stripes stars:Stars'),
  color('main', 'Main color', BRIGHT), color('second', 'Second color', BRIGHT), color('accent', 'Accent color', BRIGHT),
]

const base = { eyes: 'big', hat: 'none', pose: 'wave', hold: 'none', pattern: 'plain' }
export const heroes: Hero[] = [
  { id: 'quack', name: 'Quack', ar: 'كواك', role: 'Rubber duck, senior debugger', line: 'Tell me about your bug. I listen.', look: { ...base, main: '#ffd23f', second: '#fff0a8', accent: '#ff9f45' } },
  { id: 'bolt', name: 'Bolt', ar: 'بولت', role: 'Robot, builds all day', line: 'Beep. Build passed. Boop.', look: { ...base, main: '#5cc8f2', second: '#f7f3ff', accent: '#ff6b5e', hold: 'none' } },
  { id: 'byte', name: 'Byte', ar: 'بايت', role: 'Cat, sleeps on the keyboard', line: 'I pressed enter with my tail.', look: { ...base, main: '#ff9f45', second: '#fff3df', accent: '#5cc8f2', eyes: 'sleepy', pattern: 'stripes', hold: 'mug' } },
  { id: 'boo', name: 'Boo', ar: 'بو', role: 'Ghost of page 404', line: 'You were not supposed to find me.', look: { ...base, main: '#f7f3ff', second: '#d9ccff', accent: '#b592f2', pose: 'cheer' } },
  { id: 'beans', name: 'Beans', ar: 'بينز', role: 'Coffee, extra hot', line: 'You bring the ideas. I bring the energy.', look: { ...base, main: '#fff3df', second: '#c98a5b', accent: '#7bd88f', hold: 'pencil' } },
  { id: 'glitch', name: 'Glitch', ar: 'غليتش', role: 'A bug, but a friendly one', line: 'I am not a bug. I am a feature!', look: { ...base, main: '#7bd88f', second: '#b592f2', accent: '#ff8fb1', pattern: 'spots', pose: 'cheer' } },
]

const inked = (d: string, fill: string, w = 7) => path(d, { fill, 'stroke-width': w })
const flat = (d: string, fill: string, opacity?: number) => path(d, { fill, stroke: 'none', opacity })
const line = (d: string, w = 5, ink = INK) => path(d, { fill: 'none', stroke: ink, 'stroke-width': w })
const tube = (d: string, fill: string, w: number) => path(d, { fill: 'none', stroke: INK, 'stroke-width': w + 13 }) + path(d, { fill: 'none', stroke: fill, 'stroke-width': w })
/** Mirrors a shape made of curves, so a wing works on both sides. */
const feather = (curves: number[][], x: number, y: number, side: number) => curves.map((c, i) => (i ? 'C' : 'M') + c.map((v, j) => n(j % 2 ? y + v : x + side * v)).join(' ')).join('') + 'z'
const ring = (x: number, y: number, r: number, fill: string, w = 7) => circle(x, y, r, { fill, 'stroke-width': w })

interface Body {
  back?: string; legs: string; shape: string; fill: string; front?: string
  /** Left eye, right eye, height, size. */
  eyes: [number, number, number, number]
  mouth: [number, number, number]
  hat: [number, number, number]
  arms: [number, number, number, number]
  arm: string; hand: string
  badge?: [number, number, number]
  cheeks?: [number, number]
}

const BODIES: Record<string, (c: Ctx) => Body> = {
  quack: ({ look: { main, second, accent } }) => ({
    legs: tube('M-30-34V-14M40-34V-14', accent, 13) + inked('M-66 0C-64-20-42-24-32-14-22-24-2-20 0 0z', accent) + inked('M8 0C10-20 32-24 42-14 52-24 72-20 74 0z', accent),
    shape: 'M-72-166C-104-172-130-190-148-216-172-150-160-24-16-20 104-18 142-78 126-136 118-160 104-172 92-178 104-196 108-216 106-238 100-292 60-326 8-326S-88-290-92-236C-92-208-86-184-72-166z', fill: main,
    front: flat('M-60-96C-40-40 60-36 92-92 84-44 40-28-8-30-44-32-62-60-60-96z', second) + inked('M-6-322C-22-352 2-368 14-350 22-370 50-360 38-326z', main, 6) + flat('M92-178C118-168 134-140 126-108 116-60 76-32 20-26 84-52 108-110 82-172z', shade(main, 0.22), 0.55),
    eyes: [-26, 42, -254, 25], mouth: [8, -212, 46], hat: [10, -318, 1], arms: [-94, -128, 108, -132], arm: main, hand: main, cheeks: [-64, 80],
  }),
  bolt: ({ look: { main, second, accent }, s, sheet }) => ({
    back: line('M0-300V-334', 8) + ring(0, -344, 14, accent) + circle(0, -344, 26, { fill: sheet.glow([[0, accent, 0.6], [1, accent, 0]]), stroke: 'none', class: sheet.anim('lamp', '50%{opacity:.2}', '1.8s ease-in-out infinite', true) }) + inked(roundRect(-118, -264, 34, 54, 12), accent) + inked(roundRect(84, -264, 34, 54, 12), accent),
    legs: tube('M-32-50V-18M32-50V-18', second, 15) + inked('M-68 0C-68-26-8-26-8 0z', main) + inked('M8 0C8-26 68-26 68 0z', main),
    shape: `${roundRect(-98, -304, 196, 138, 42)}${roundRect(-24, -172, 48, 24, 4)}${roundRect(-68, -152, 136, 106, 30)}`, fill: main,
    front: flat('M66-300C90-292 98-280 98-262V-208C98-186 84-168 62-166 74-180 78-200 78-220V-250C78-272 74-290 66-300z', shade(main, 0.24), 0.6) + path(roundRect(-78, -288, 156, 104, 30), { fill: '#1b1838' }) + path(roundRect(-46, -134, 92, 48, 12), { fill: '#1b1838', 'stroke-width': 5 }) + path(bars(s.weeks, -40, 80 / Math.max(1, s.weeks.length), -92, 32, 56 / Math.max(1, s.weeks.length)), { fill: tint(accent, 0.25), stroke: 'none' }) + flat('M-34-66h0', INK) + g({ stroke: 'none' }, circle(-24, -68, 6, { fill: accent }), circle(0, -68, 6, { fill: '#ffd23f' }), circle(24, -68, 6, { fill: '#7bd88f' })),
    eyes: [-34, 34, -244, 21], mouth: [0, -212, 26], hat: [0, -302, 1.06], arms: [-72, -122, 72, -122], arm: second, hand: accent,
  }),
  byte: ({ look: { main, second } }) => ({
    back: tube('M70-26C138-20 160-84 128-118 112-134 100-148 112-168', main, 21),
    legs: inked('M-74 0C-82-30-20-34-16 0z', main) + inked('M16 0C20-34 82-30 74 0z', main),
    shape: 'M-104-236C-110-268-108-310-98-338-76-328-54-314-40-300-14-306 14-306 40-300 54-314 76-328 98-338 108-310 110-268 104-236 104-198 90-172 62-158 86-110 92-50 78-12H-78C-92-50-86-110-62-158-90-172-104-198-104-236z', fill: main,
    front: flat('M-86-318C-72-310-60-302-50-294-68-286-82-274-92-258-94-280-92-300-86-318zM86-318C72-310 60-302 50-294 68-286 82-274 92-258 94-280 92-300 86-318z', '#ff9db5') + flat('M-42-140C-58-90-54-40-40-14H40C54-40 58-90 42-140 20-128-20-128-42-140z', second) + flat('M-52-200C-52-178-28-166 0-166S52-178 52-200 30-222 0-222-52-222-52-200z', second) + line('M-74-196-122-206M-74-184-120-180M74-196 122-206M74-184 120-180', 4),
    eyes: [-44, 44, -242, 27], mouth: [0, -196, 24], hat: [0, -302, 1], arms: [-66, -132, 66, -132], arm: main, hand: second, cheeks: [-78, 78],
  }),
  boo: ({ look: { main, second }, sheet }) => ({
    legs: '', shape: 'M-106-60C-112-220-92-346 0-346S112-220 106-60C106-30 84-32 74-48 64-20 40-20 30-42 18-14-10-14-20-42-32-18-56-22-64-48-78-28-104-30-106-60z', fill: main,
    front: flat('M44-338C96-314 112-200 106-60 106-30 84-32 74-48 72-42 68-36 64-34 84-130 86-260 44-338z', second) + path('M-106-60C-109-140-106-210-94-262', { fill: 'none', stroke: 'none' }) + rect(-120, -130, 240, 110, { fill: sheet.fade([[0, second, 0], [1, second, 0.9]]), stroke: 'none' }),
    eyes: [-34, 34, -244, 27], mouth: [0, -198, 24], hat: [0, -340, 1.02], arms: [-98, -170, 98, -170], arm: main, hand: main, cheeks: [-66, 66], badge: [0, -108, 32],
  }),
  beans: ({ look: { main, second, accent }, sheet }) => ({
    back: g({ class: sheet.anim('steam', '50%{transform:translateY(-9px) scaleX(1.15);opacity:.55}', '3.2s ease-in-out infinite', true, 'transform-box:fill-box;transform-origin:50% 100%') }, tube('M-26-356C-44-376-10-388-26-410M22-356C4-376 38-388 22-410', '#ffffff', 5)),
    legs: tube('M-28-36V-16M28-36V-16', second, 12) + inked('M-64 0C-64-24-10-24-8 0z', accent) + inked('M8 0C10-24 64-24 64 0z', accent),
    shape: 'M-92-300H92L68-42C66-30 58-26 48-26H-48C-58-26-66-30-68-42z', fill: main,
    front: flat('M56-300H92L68-42C66-30 58-26 48-26H26C36-26 42-30 43-42z', shade(main, 0.2), 0.7) + inked('M-83-146H83L74-70H-74z', second) + flat('M48-146H83L74-70H42z', shade(second, 0.26)) + inked('M-104-300C-106-318-98-328-84-328H84C98-328 106-318 104-300z', accent) + inked('M-78-328-68-352H68L78-328z', accent) + flat('M44-352H68L78-328H52zM56-326H88C98-322 104-314 102-302H60z', shade(accent, 0.26)) + inked(roundRect(-20, -348, 40, 10, 5), INK, 0),
    eyes: [-34, 34, -238, 26], mouth: [0, -192, 24], hat: [0, -350, 0.92], arms: [-82, -160, 82, -160], arm: second, hand: main, cheeks: [-66, 66], badge: [0, -108, 27],
  }),
  glitch: ({ look: { main, second, accent }, sheet }) => ({
    back: line('M-28-306C-38-346-66-352-82-342M28-306C38-346 66-352 82-342', 8) + ring(-86, -340, 12, accent) + ring(86, -340, 12, accent) + tube('M-92-92C-118-88-128-70-132-54M92-92C118-88 128-70 132-54', main, 11),
    legs: tube('M-34-34V-14M34-34V-14', main, 13) + inked('M-68 0C-66-24-12-24-10 0z', accent) + inked('M10 0C12-24 66-24 68 0z', accent),
    shape: 'M0-318C64-318 98-280 98-236 98-218 92-204 84-192 112-168 120-134 112-100 100-50 56-24 0-24S-100-50-112-100C-120-134-112-168-84-192-92-204-98-218-98-236-98-280-64-318 0-318z', fill: second,
    front: inked('M0-318C64-318 98-280 98-236 98-190 56-172 0-172S-98-190-98-236C-98-280-64-318 0-318z', main) + flat('M40-312C78-298 98-270 98-236 98-198 70-180 34-174 72-206 78-262 40-312z', shade(main, 0.24), 0.6) + flat('M84-192C112-168 120-134 112-100 100-50 56-24 0-24 60-44 92-110 76-184z', shade(second, 0.26), 0.7) + line('M0-170V-26', 6) + g({ stroke: 'none', class: sheet.anim('bits', '0%,86%,100%{transform:none}88%{transform:translateX(7px)}91%{transform:translateX(-6px)}94%{transform:translateX(3px)}', '4s steps(1) infinite') }, rect(-132, -214, 22, 9, { fill: '#5cc8f2' }), rect(-124, -200, 13, 7, { fill: accent }), rect(108, -270, 24, 9, { fill: accent }), rect(116, -256, 12, 7, { fill: '#5cc8f2' }), rect(116, -150, 20, 8, { fill: '#5cc8f2' })),
    eyes: [-36, 36, -248, 28], mouth: [0, -204, 25], hat: [0, -312, 1.04], arms: [-94, -146, 94, -146], arm: main, hand: accent, cheeks: [-72, 72], badge: [0, -100, 30],
  }),
}

/** How far each hat stands above the head. */
const HIGH: Record<string, number> = { party: 100, cap: 76, propeller: 96, crown: 78, bow: 34, phones: 34, wizard: 118, flower: 44 }

export function figure(c: Ctx, mood: Mood = 'cool'): string {
  if (c.cfg.hero === OWN) return person(c, mood)
  const { sheet, look, cfg } = c, kind = BODIES[cfg.hero] ? cfg.hero : 'quack', b = BODIES[kind](c), float = kind === 'boo', o: string[] = []
  const bob = float ? sheet.anim('float', '50%{transform:translateY(-14px)}', '3.4s ease-in-out infinite', true) : sheet.anim('bob', '50%{transform:scale(1.018,.978)}', '1.7s ease-in-out infinite', true, 'transform-box:fill-box;transform-origin:50% 100%')
  const shape = path(b.shape, { fill: b.fill }), inside = sheet.clip(`<path d="${b.shape}"/>`), pose = mood === 'happy' && look.pose === 'stand' ? 'wave' : mood === 'fired' ? 'cheer' : look.pose
  const [lx, ly, rx, ry] = b.arms, wing = kind === 'quack', up = (side: number) => pose === 'cheer' || (pose === 'wave' && side > 0)
  const waveHand = sheet.anim('hand', '50%{transform:rotate(-15deg)}', '.9s ease-in-out infinite', false, 'transform-box:fill-box;transform-origin:0 100%')
  const arm = (side: 1 | -1) => {
    const x = side > 0 ? rx : lx, y = side > 0 ? ry : ly, raised = up(side), cls = raised && side > 0 ? waveHand : ''
    if (wing) return g({ class: cls }, inked(raised ? feather([[-24, 28], [2, 36, 42, 20, 60, -36], [46, -40, 38, -36, 32, -28], [32, -44, 26, -52, 18, -56], [10, -44, 6, -36, 6, -26], [-2, -34, -10, -36, -20, -34]], x, y, side) : `M${x - side * 10} ${y - 20}C${x + side * 26} ${y - 14} ${x + side * 42} ${y + 26} ${x + side * 30} ${y + 58}C${x + side * 6} ${y + 56} ${x - side * 18} ${y + 30} ${x - side * 10} ${y - 20}z`, b.arm))
    const [hx, hy] = raised ? [x + side * 56, y - 62] : [x + side * 40, y + 50]
    return g({ class: cls }, tube(`M${x - side * 8} ${y}Q${raised ? x + side * 44 : x + side * 38} ${raised ? y + 8 : y + 4} ${hx} ${hy}`, b.arm, 13), side < 0 && !raised ? item(c, look.hold, hx, hy) : '', ring(hx, hy, 17, b.hand, 6), side < 0 && raised ? item(c, look.hold, hx, hy) + (look.hold === 'none' ? '' : ring(hx, hy, 17, b.hand, 6)) : '')
  }
  o.push(b.back ?? '', arm(-1), b.legs, shape)
  const mark = look.pattern, deep = shade(b.fill, 0.2)
  if (mark === 'spots') o.push(g({ 'clip-path': inside, stroke: 'none', fill: deep, opacity: 0.75 }, ...[[-70, -120, 19], [-44, -64, 14], [66, -128, 17], [48, -72, 21], [-88, -270, 13], [80, -290, 15], [-10, -306, 12]].map(([x, y, r]) => circle(x, y, r))))
  if (mark === 'stripes') o.push(g({ 'clip-path': inside, stroke: 'none', fill: deep, opacity: 0.85 }, path('M-14-330H14L6-276H-6zM-52-326H-30L-28-284H-38zM30-326H52L38-284H28zM-130-122-66-108-130-94zM-130-76-70-64-130-52zM130-122 66-108 130-94zM130-76 70-64 130-52z')))
  if (mark === 'stars') o.push(g({ 'clip-path': inside, stroke: 'none' }, path([[-72, -120, 20], [66, -110, 16], [-40, -60, 13], [44, -56, 18], [-84, -282, 15], [82, -272, 16]].map(([x, y, r]) => sparkle(x, y, r)).join(''), { fill: tint(b.fill, 0.62) })))
  if (b.front) o.push(kind === 'boo' ? g({ 'clip-path': inside }, b.front) : b.front, kind === 'boo' ? path(b.shape, { fill: 'none' }) : '')
  if (b.badge) o.push(badge(c, ...b.badge))
  if (wing && pose === 'cheer' && look.hold === 'none') o.push(inked(feather([[-24, 28], [2, 36, 42, 20, 60, -36], [46, -40, 38, -36, 32, -28], [32, -44, 26, -52, 18, -56], [10, -44, 6, -36, 6, -26], [-2, -34, -10, -36, -20, -34]], -92, -122, -1), b.arm))
  if (wing && look.hold !== 'none') o.push(item(c, look.hold, -108, -62), inked('M-34-134C-70-138-116-108-126-64-100-46-54-54-30-84z', b.arm, 6))
  o.push(face(c, b, kind, mood), arm(1), hat(c, ...b.hat))
  const shadow = ellipse(0, 4, float ? 74 : 104, float ? 9 : 13, { fill: INK, opacity: 0.18 })
  const tall = -b.hat[1] + (HIGH[look.hat] ?? 0) * b.hat[2] + (float ? 38 : 4), z = Math.min(1, 408 / Math.max(1, tall))
  return g({ transform: move(200, 418, z) }, shadow, g({ class: bob, stroke: INK, 'stroke-width': 7, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, ...(float ? [g({ transform: 'translate(0 -22)' }, ...o)] : o)))
}

function badge(c: Ctx, x: number, y: number, r: number): string {
  const text = c.cfg.emblem || '★', ink = contrast(c.look.accent, '#ffffff') > 2.6 ? c.look.accent : INK, size = fit(text, 'bubble', r * 0.95, r * 1.45)
  return g({ transform: move(x, y) }, circle(0, 0, r, { fill: '#fff', 'stroke-width': 5 }), g({ stroke: 'none' }, write(c.sheet, text, { font: 'bubble', size, x: 0, y: capHeight('bubble', size) / 2, anchor: 'middle', fill: ink })))
}

function face(c: Ctx, b: Body, kind: string, mood: Mood): string {
  const { look, sheet } = c, [x0, x1, y, r] = b.eyes, [mx, my, mw] = b.mouth, screen = kind === 'bolt', glow = '#8ff3ff', eyes = look.eyes, o: string[] = []
  const blink = sheet.anim('blink', '0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.08)}', '4.6s ease-in infinite', true, 'transform-box:fill-box;transform-origin:50% 55%')
  if (b.cheeks) o.push(...b.cheeks.map(x => ellipse(x, my - 6, 15, 10, { fill: '#ff7d9c', opacity: 0.5, stroke: 'none' })))
  const heart = 'M0 17C-26-1-22-19-10-19-4-19 0-14 0-10 0-14 4-19 10-19 22-19 26-1 0 17z'
  const one = (x: number, side: number): string => {
    if (eyes === 'hearts') return g({ transform: move(x, y, r / 20) }, path(heart, { fill: screen ? '#ff7d9c' : '#ff5470', 'stroke-width': screen ? 0 : 5, stroke: screen ? 'none' : INK }))
    if (eyes === 'stars') return path(sparkle(x, y, r * 1.25), { fill: screen ? glow : '#ffd23f', stroke: screen ? 'none' : INK, 'stroke-width': 5 })
    if (screen) return eyes === 'sleepy' || (mood === 'happy' && eyes !== 'dot') ? line(eyes === 'sleepy' ? `M${x - 18} ${y}h36` : `M${x - 18} ${y + 7}Q${x} ${y - 20} ${x + 18} ${y + 7}`, 9, glow) : mood === 'fired' ? path(`M${x - 18 * side} ${y - 18}L${x + 18 * side} ${y - 6}V${y + 16}H${x - 18 * side}z`, { fill: glow, stroke: glow, 'stroke-width': 4 }) : path(roundRect(x - (eyes === 'dot' ? 8 : 14), y - (eyes === 'dot' ? 9 : 19), eyes === 'dot' ? 16 : 28, eyes === 'dot' ? 18 : 38, eyes === 'dot' ? 8 : 13), { fill: glow, stroke: 'none' })
    if (eyes === 'dot') return ellipse(x, y, r * 0.38, r * (mood === 'shock' ? 0.56 : 0.48), { fill: INK, stroke: 'none' }) + circle(x - 3, y - 5, 3.6, { fill: '#fff', stroke: 'none' })
    const skin = kind === 'quack' ? look.main : kind === 'beans' ? look.main : b.fill === look.second && kind === 'glitch' ? look.main : b.fill, look0 = mood === 'shock' ? 0.3 : 0.5, clip = sheet.clip(ellipse(x, y, r * 0.86, r)), inner = -side * r * 0.14
    const lid = eyes === 'sleepy' ? `M${n(x - r * 1.2)} ${n(y - r * 1.4)}H${n(x + r * 1.2)}V${n(y - r * 0.02)}H${n(x - r * 1.2)}z` : mood === 'fired' ? `M${n(x - r * 1.2)} ${n(y - r * 1.4)}H${n(x + r * 1.2)}V${n(y + (side < 0 ? -0.05 : -0.85) * r)}L${n(x - r * 1.2)} ${n(y + (side < 0 ? -0.85 : -0.05) * r)}z` : ''
    return ellipse(x, y, r * 0.86, r, { fill: '#fff', 'stroke-width': 6 }) + g({ 'clip-path': clip, stroke: 'none' }, circle(x + inner, y + r * 0.1, r * look0, { fill: INK }), circle(x + inner - r * 0.16, y - r * 0.12, r * 0.19, { fill: '#fff' }), circle(x + inner + r * 0.2, y + r * 0.26, r * 0.09, { fill: '#fff' }), lid ? path(lid, { fill: mix(skin, INK, 0.12), stroke: INK, 'stroke-width': 5 }) : '')
  }
  o.push(g({ class: eyes === 'shades' ? '' : blink }, one(x0, -1), one(x1, 1)))
  // Mouth
  const grin = `M${mx - mw} ${my - 4}C${mx - mw * 0.5} ${my + 5} ${mx + mw * 0.5} ${my + 5} ${mx + mw} ${my - 4}C${n(mx + mw * 0.95)} ${n(my + mw * 0.9)} ${n(mx + mw * 0.5)} ${n(my + mw * 1.15)} ${mx} ${n(my + mw * 1.15)}S${n(mx - mw * 0.95)} ${n(my + mw * 0.9)} ${mx - mw} ${my - 4}z`
  if (kind === 'quack') {
    const beak = look.accent, open = mood === 'happy' || mood === 'fired' || mood === 'shock'
    o.push(open ? inked(`M${mx - 36} ${my + 2}C${mx - 28} ${my + 40} ${mx + 28} ${my + 40} ${mx + 36} ${my + 2}z`, shade(beak, 0.24)) + flat(`M${mx - 18} ${my + 22}C${mx - 8} ${my + 12} ${mx + 8} ${my + 12} ${mx + 18} ${my + 22} ${mx + 8} ${my + 31} ${mx - 8} ${my + 31} ${mx - 18} ${my + 22}z`, '#ff7d9c') : '', inked(`M${mx - 48} ${my}C${mx - 34} ${my - 26} ${mx + 34} ${my - 26} ${mx + 48} ${my}C${mx + 34} ${my + 18} ${mx + 14} ${my + 14} ${mx} ${my + 14}S${mx - 34} ${my + 18} ${mx - 48} ${my}z`, beak), line(`M${mx - 9} ${my - 8}h0M${mx + 9} ${my - 8}h0`, 5), open ? '' : line(`M${mx - 44} ${my - 1}q-7-3-9-9M${mx + 44} ${my - 1}q7-3 9-9`, 4.5))
  } else if (screen) o.push(mood === 'happy' || mood === 'fired' ? flat(grin, glow) : mood === 'shock' ? circle(mx, my + 6, 9, { fill: glow, stroke: 'none' }) : line(`M${mx - 18} ${my}Q${mx} ${my + 15} ${mx + 18} ${my}`, 7, glow))
  else {
    if (kind === 'byte') o.push(inked(`M${mx - 9} ${my - 18}h18l-9 10z`, '#ff7d9c', 5))
    if (mood === 'happy') o.push(inked(grin, '#7a1f3d', 6), flat(`M${mx - mw * 0.5} ${n(my + mw * 0.82)}C${n(mx - mw * 0.2)} ${n(my + mw * 0.5)} ${n(mx + mw * 0.2)} ${n(my + mw * 0.5)} ${mx + mw * 0.5} ${n(my + mw * 0.82)}C${n(mx + mw * 0.3)} ${n(my + mw * 1.08)} ${n(mx - mw * 0.3)} ${n(my + mw * 1.08)} ${mx - mw * 0.5} ${n(my + mw * 0.82)}z`, '#ff7d9c'))
    else if (mood === 'fired') o.push(inked(roundRect(mx - mw, my - 4, mw * 2, mw * 0.95, 9), '#fff', 6), line(`M${mx - mw * 0.36} ${my - 4}v${n(mw * 0.95)}M${mx + mw * 0.36} ${my - 4}v${n(mw * 0.95)}`, 4))
    else if (mood === 'shock') o.push(ellipse(mx, my + 8, 10, 13, { fill: '#7a1f3d', 'stroke-width': 6 }))
    else o.push(line(kind === 'byte' ? `M${mx} ${my - 6}V${my}Q${mx - 9} ${my + 13} ${mx - 21} ${my + 4}M${mx} ${my}Q${mx + 9} ${my + 13} ${mx + 21} ${my + 4}` : `M${mx - mw * 0.8} ${my}Q${mx} ${n(my + mw * 0.85)} ${mx + mw * 0.8} ${my}`, 6))
  }
  if (eyes === 'glasses') o.push(g({ fill: '#fff', 'fill-opacity': 0.2, 'stroke-width': 6.5, stroke: screen ? glow : INK }, circle(x0, y, r * 1.32), circle(x1, y, r * 1.32)), line(`M${n(x0 + r * 1.32)} ${y - 4}Q${n((x0 + x1) / 2)} ${y - 12} ${n(x1 - r * 1.32)} ${y - 4}`, 6, screen ? glow : INK))
  if (eyes === 'shades') { const w = (x1 - x0) / 2 + r * 0.72, m = (x0 + x1) / 2; o.push(inked(`M${n(m - w - 14)} ${n(y - r * 0.8)}H${n(m + w + 14)}L${n(m + w + 4)} ${n(y + r * 0.35)}C${n(m + w - 8)} ${n(y + r)} ${n(m + 16)} ${n(y + r)} ${n(m + 7)} ${n(y - r * 0.05)}H${n(m - 7)}C${n(m - 16)} ${n(y + r)} ${n(m - w + 8)} ${n(y + r)} ${n(m - w - 4)} ${n(y + r * 0.35)}z`, screen ? '#0d0b22' : '#1b1838', 6), screen ? path(`M${n(m - w - 14)} ${n(y - r * 0.8)}H${n(m + w + 14)}L${n(m + w + 4)} ${n(y + r * 0.35)}C${n(m + w - 8)} ${n(y + r)} ${n(m + 16)} ${n(y + r)} ${n(m + 7)} ${n(y - r * 0.05)}H${n(m - 7)}C${n(m - 16)} ${n(y + r)} ${n(m - w + 8)} ${n(y + r)} ${n(m - w - 4)} ${n(y + r * 0.35)}z`, { fill: 'none', stroke: glow, 'stroke-width': 4 }) : '', line(`M${n(x0 - 14)} ${n(y - r * 0.3)}l16-6M${n(x1 - 12)} ${n(y - r * 0.3)}l16-6`, 6, '#fff')) }
  return o.join('')
}

function hat(c: Ctx, x: number, y: number, k: number): string {
  const { look, sheet } = c, a = look.accent, b = contrast(look.second, a) > 1.25 ? look.second : '#ffffff'
  const art: Record<string, () => string> = {
    party: () => inked('M-40 8 2-78 42 8C20 20-18 20-40 8z', a) + flat('M-22-26 20-38 27-24-28-10z', b) + ring(2, -82, 13, '#ffd23f', 6),
    cap: () => inked('M-66 12C-70-44-36-66 0-66S70-44 66 12z', a) + inked('M-70 14C-40-4 60-6 112 22 84 34-40 34-70 14z', shade(a, 0.22)) + ring(0, -66, 7, b, 5),
    propeller: () => inked('M-62 12C-66-38-34-58 0-58S66-38 62 12C30 24-30 24-62 12z', a) + flat('M-20 17C-24-20-12-48 0-55 12-48 24-20 20 17 6 20-6 20-20 17z', '#ffd23f') + line('M0-58V-74', 7) + g({ class: sheet.anim('prop', '50%{transform:scaleX(.12)}', '.5s linear infinite', false, 'transform-box:fill-box;transform-origin:50% 50%') }, inked('M0-76C-14-90-50-90-56-78-50-66-14-66 0-76 14-90 50-90 56-78 50-66 14-66 0-76z', '#ff6b5e', 5)),
    crown: () => inked('M-52 12-60-46-28-22 0-62 28-22 60-46 52 12C20 22-20 22-52 12z', '#ffd23f') + ring(0, -66, 7, '#ff6b5e', 5) + ring(-61, -49, 6, '#5cc8f2', 5) + ring(61, -49, 6, '#5cc8f2', 5) + ring(0, -4, 7, '#ff6b5e', 4),
    bow: () => g({ transform: 'translate(38 -2) rotate(14)' }, inked('M0 0C-20-30-54-28-52 0S-20 30 0 0C20-30 54-28 52 0S20 30 0 0z', a) + ring(0, 0, 11, shade(a, 0.18), 6)),
    phones: () => line('M-98 74C-112-46 112-46 98 74', 23) + line('M-98 74C-112-46 112-46 98 74', 10, a) + inked(roundRect(-122, 42, 36, 66, 15), a) + inked(roundRect(86, 42, 36, 66, 15), a),
    wizard: () => inked('M-60 6C-42-60-26-104 24-112 40-114 58-100 62-84 48-90 38-88 34-78 44-50 54-20 60 6z', a) + path(sparkle(-6, -34, 15) + sparkle(20, -66, 9), { fill: '#ffd23f', stroke: 'none' }) + inked('M-104 10C-60-14 60-14 104 10 70 30-70 30-104 10z', a),
    flower: () => g({ transform: 'translate(44 0)' }, ...[0, 72, 144, 216, 288].map(d => ellipse(0, -19, 13, 17, { fill: a, transform: `rotate(${d})`, 'stroke-width': 5 })), ring(0, 0, 11, '#ffd23f', 5)),
  }
  return art[look.hat] ? g({ transform: move(x, y, k) }, art[look.hat]()) : ''
}

function item(c: Ctx, kind: string, x: number, y: number): string {
  const { look, sheet, s } = c, a = look.accent
  const art: Record<string, () => string> = {
    laptop: () => g({ transform: 'translate(-4 -4) rotate(-6)' }, inked(roundRect(-60, -70, 96, 66, 9), '#e9ebf5'), path(roundRect(-51, -61, 78, 48, 5), { fill: '#1b1838', 'stroke-width': 4 }), path(bars(s.weeks, -47, 70 / Math.max(1, s.weeks.length), -17, 34, 48 / Math.max(1, s.weeks.length)), { fill: '#8ff3ff', stroke: 'none' }), inked('M-70-4H46L38 8H-62z', '#c3c8dc')),
    mug: () => inked('M-24-2C-52-2-52-38-24-36', 'none') + inked(roundRect(-26, -48, 50, 52, 11), a) + flat('M-18-26c4-8 12-6 16 0 4-6 12-8 16 0 0 9-9 15-16 19-7-4-16-10-16-19z', '#fff') + g({ class: sheet.anim('puffs', '50%{transform:translateY(-6px);opacity:.4}', '2.6s ease-in-out infinite', true) }, line('M-10-60q-7-9 0-17M8-60q-7-9 0-17', 5)),
    pencil: () => g({ transform: 'rotate(-24)' }, inked('M-11 56V-62L0-90 11-62V56z', '#ffd23f'), flat('M2 56V-62L0-90 11-62V56z', '#f0a92e'), inked('M-11-62 0-90 11-62z', '#ffe9cf', 5), flat('M-4-79 0-90 4-79z', INK), inked(roundRect(-12, 40, 24, 20, 5), '#ff8fb1', 5)),
    magnifier: () => g({ transform: 'rotate(-20)' }, line('M0 26V-22', 15) + line('M0 26V-22', 5, a), circle(0, -56, 33, { fill: '#dff6ff', 'fill-opacity': 0.75 }), line('M-16-64Q-10-76 2-76', 5, '#fff')),
    flag: () => line('M0 40V-108', 9) + line('M0 40V-108', 2, '#fff') + g({ class: sheet.anim('flap', '50%{transform:skewY(5deg) scaleX(.94)}', '1.6s ease-in-out infinite', true, 'transform-box:fill-box;transform-origin:100% 0') }, inked('M-4-106C-28-118-46-92-74-104V-56C-46-44-28-72-4-58z', a), g({ stroke: 'none' }, write(sheet, c.cfg.emblem || '★', { font: 'bubble', size: fit(c.cfg.emblem || '★', 'bubble', 24, 44), x: -39, y: -72, anchor: 'middle', fill: '#fff' }))),
    balloon: () => line('M0 0C-10-40 8-70-8-108', 4) + g({ class: sheet.anim('sway', '50%{transform:rotate(6deg)}', '3s ease-in-out infinite', true, 'transform-box:fill-box;transform-origin:50% 100%') }, inked('M-8-108C-52-128-58-200-8-202S36-128-8-108z', a), flat('M-34-164C-34-182-24-190-14-192-22-182-26-174-26-162z', '#fff', 0.8)),
  }
  return art[kind] ? g({ transform: move(x, y) }, art[kind]()) : ''
}
