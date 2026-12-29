/** Eyes, brows and everything people wear over them. */
import { BROWS, LASHES, WHITES } from '../figure/figure.ts'
import { mix, tint } from '../core/color.ts'
import { blend } from './kit.ts'
import { circle, ellipse, path } from '../core/svg.ts'
import { roundRect } from '../core/pen.ts'
import { bars } from '../types/shared/parts.ts'
import type { Mood } from '../core/model.ts'
import type { Rig } from './rig.ts'

export const EYE_LIST = 'bright:Bright small:Small sharp:Sharp sleepy:Sleepy round:Round dots:Dots cat:Cat_eyes star:Stars heart:Hearts closed:Closed wink:Wink blaze:Burning_light pixel:Pixels spiral:Dizzy'
const STAR = 'M0-11 3-3 11-3 5 2 7 10 0 5-7 10-5 2-11-3-3-3z', HEART = 'M0 13C-20-2-17-16-7-16-3-16 0-13 0-9 0-13 3-16 7-16 17-16 20-2 0 13z'

/** Calls `draw` in the middle of each eye. Shapes are made for the left eye: the outer corner is on the left. */
const each = (r: Rig, draw: (side: 1 | -1, flip: string) => void) => { for (const side of [-1, 1] as const) r.put(side * (36 + r.num('eyegap')), 8 + r.num('eyey'), r.num('eyesize') / 100, side * -r.num('eyetilt'), () => draw(side, `scale(${-side} 1)`)) }

export function eyes(r: Rig, mood: Mood): void {
  const { look, sheet, f, t } = r, { eyes: want, who } = look, ink = f.ink, weeks = r.c.s.weeks
  if (who === 'none' || look.glasses === 'flash' || look.glasses === 'shades' || look.glasses === 'visor') return
  const lit = r.dark || who === 'skull' || who === 'robot', kind = lit && ['bright', 'small', 'sharp', 'sleepy', 'round', 'dots', 'cat'].includes(want) && who !== 'robot' ? 'blaze' : want
  const blink = sheet.anim('blink', '0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.08)}', '5.4s ease-in infinite', true, 'transform-box:fill-box;transform-origin:50% 60%')
  const arc = (flip: string, w: number, color: string) => { r.group({ transform: flip }, () => { r.line('M-23 8C-14-10 12-10 23 6', w, color); if (color === ink) r.line('M-23 8l-8 1M-19 1l-8-4', w * 0.6, color) }) }
  each(r, (side, flip) => {
    if (kind === 'blaze') {
      const { base, lite } = t.glow, d = mood === 'shock' ? 'M-20 0a20 20 0 1 0 40 0 20 20 0 1 0-40 0z' : mood === 'happy' ? 'M-30 8C-22-20 14-22 26 4 16-6-14-6-30 8z' : ''
      r.halo(side * -2, 0, 58, 38, base, 0.55)
      if (d) { r.group({ transform: flip }, () => { r.flat(d, base); r.flat(d, lite, 0.9) }); return }
      const flick = sheet.anim('flick', '0%,100%{transform:scale(1)}30%{transform:scale(1.07,.95)}60%{transform:scale(.97,1.05)}', '1.9s ease-in-out infinite', true, 'transform-origin:20px 6px')
      r.group({ transform: flip }, () => r.group({ class: flick }, () => { r.flat('M26 12C15 17-8 11-32-23-44-31-49-40-49-50-39-35-27-30-13-23 2-17 17-11 28 0 30 5 30 9 26 12z', base); r.flat('M23 8C12 11-6 3-25-19-9-14 10-8 23 3z', lite) })); return
    }
    if (kind === 'pixel') { const on = mood === 'happy' ? 'M-20 4h10v-10h10v-10h10v10h10v10h-10v-6h-20v6z' : mood === 'shock' ? 'M-14-18h28v32h-28zM-6-10h12v16h-12z' : mood === 'fired' ? 'M-20-16h10v6h10v6h14v16h-30v-10h-4z' : 'M-16-14h30v24h-30z'; r.halo(0, 0, 44, 36, t.glow.base, 0.5); r.group({ transform: flip }, () => r.add(path(on, { fill: t.glow.base, 'fill-rule': 'evenodd' }))); return }
    if (kind === 'closed' || (kind === 'wink' && side > 0) || (mood === 'happy' && ['bright', 'sleepy', 'cat', 'wink'].includes(kind))) { arc(flip, 2.4, who === 'robot' ? t.glow.base : ink); return }
    if (kind === 'heart' || kind === 'star') { r.group({ class: sheet.anim('beat', '50%{transform:scale(1.1)}', '1.1s ease-in-out infinite', false, 'transform-box:fill-box;transform-origin:center') }, () => r.put(0, 0, kind === 'heart' ? 1.75 : 2.5, 0, () => r.solid(kind === 'heart' ? HEART : STAR, kind === 'heart' ? t.cloth : t.glow, { rim: 0, line: kind === 'heart' ? 0.55 : 0.4 }))); return }
    if (kind === 'spiral') { r.add(circle(0, 0, 25, { fill: f.white, stroke: ink, 'stroke-width': f.thin * 1.3 })); r.group({ class: sheet.anim('whirl', 'to{transform:rotate(360deg)}', '5s linear infinite', false) }, () => r.line('M0 0C6-4 8 6 0 8-12 8-12-10 0-13 18-14 20 14 2 19-10 21-20 12-20 2', 1.2)); return }
    if (kind === 'dots') { if (mood === 'happy') { arc(flip, 2.4, ink); return } r.group({ class: blink }, () => { r.add(ellipse(0, 0, mood === 'shock' ? 8 : 11, mood === 'shock' ? 9 : 15, { fill: ink }), circle(-4, -6, 4, { fill: '#ffffff' })) }); return }
    if (kind === 'small') {
      const lid = mood === 'fired' ? 'M-25-14C-10-14 10-6 22 2' : 'M-25-5C-16-15 8-17 23-3', white = mood === 'fired' ? 'M-25-14C-10-14 10-6 22 2 14 12-12 13-25-14z' : mood === 'shock' ? 'M-25-4C-16-22 12-22 23-3 14 14-14 14-25-4z' : 'M-25-5C-16-15 8-17 23-3 12 10-12 11-25-5z', clip = sheet.clip(path(white, { transform: flip })), z = mood === 'shock' ? 6 : 8.6
      if (mood === 'happy') { arc(flip, 2, ink); return }
      r.group({ class: blink }, () => { r.add(path(white, { transform: flip, fill: f.white })); r.group({ 'clip-path': clip }, () => r.add(circle(0, -2, z, { fill: t.eye[0] }), circle(0, -2, z * 0.5, { fill: ink }), circle(-3, -5, 2.6, { fill: '#ffffff' }))); r.group({ transform: flip }, () => { r.line(lid, 1.9); r.line('M-12 11C-4 14 8 12 14 8', 0.7); if (look.lashes !== 'none') r.line(look.lashes === 'long' ? 'M-24-7-36-15M-18-12-28-23M-8-14-14-26' : 'M-24-7-34-11M-17-12-25-19', 1.1) }) }); return
    }
    if (kind === 'round') {
      const wide = mood === 'shock' ? 0.6 : 1
      r.group({ class: blink }, () => { r.add(ellipse(0, 0, 25, 28, { fill: f.white, stroke: ink, 'stroke-width': f.line * 1.7 * r.weight }), circle(side * -4, 2, 15 * wide, { fill: t.eye[0] }), circle(side * -4, 2, 8.5 * wide, { fill: ink }), circle(side * -4 - 5, -4, 4.6, { fill: '#ffffff' })); if (mood === 'fired') r.group({ transform: flip }, () => r.flat('M-32-34H32V-4C12-6-12-14-32-24z', t.skin.dark)) }); return
    }
    const base = kind === 'star' || kind === 'cat' || kind === 'wink' ? 'bright' : kind, white = WHITES[base] ?? WHITES.bright, wide = mood === 'shock' ? 0.68 : 1, [rx, ry, dy] = base === 'sharp' ? [11, 14.5, -1] : base === 'sleepy' ? [14, 18, 1] : [15.5, 20.5, 1], step = (rx * 2) / Math.max(1, weeks.length), low = base === 'sharp'
    const inEye = sheet.clip(path(white, { transform: flip })), inIris = sheet.clip(ellipse(0, dy, rx * wide, ry * wide))
    r.group({ class: blink }, () => {
      r.add(path(white, { transform: flip, fill: f.white }))
      r.group({ 'clip-path': inEye }, () => {
        r.add(ellipse(0, dy, rx * wide, ry * wide, { fill: sheet.fade([[0.15, mix(t.eye[0], '#0c0616', 0.62)], [0.95, tint(t.eye[0], 0.3)]]), stroke: ink, 'stroke-width': 2.2 }))
        // The year is a small chart at the bottom of the iris.
        r.group({ 'clip-path': inIris }, () => r.flat(bars(weeks, -rx, step, dy + ry * 0.94, ry * 0.8, step * 0.66), '#ffffff', 0.85))
        r.add(ellipse(0, dy - 1, (kind === 'cat' ? 0.2 : 0.42) * rx * wide, (kind === 'cat' ? 0.8 : 0.46) * ry * wide, { fill: ink }), path('M-30-34H30V-15C12-24-12-22-30-8z', { transform: flip, fill: ink, opacity: 0.26 }))
      })
      r.add(ellipse(-5.5, low ? -6 : -10, low ? 3.8 : 5.6, low ? 4.2 : 6.8, { fill: '#ffffff' }), circle(6.5, low ? 3 : 9, low ? 1.9 : 3, { fill: '#ffffff' }))
      r.group({ transform: flip }, () => {
        r.flat(`${(LASHES[base] ?? LASHES.bright).split('z')[0]}z`, ink); if (look.lashes !== 'none') r.line(look.lashes === 'long' ? 'M-28-6-44-14M-24-15-38-27M-15-23-25-38M-3-28-7-44' : 'M-28-6-39-10M-23-16-33-24', 1.3)
        r.line(base === 'sharp' ? 'M-15 11C-6 17 6 16 13 10' : base === 'sleepy' ? 'M-12 21C-4 25 6 25 13 20' : 'M-12 25C-4 29 6 29 13 24', 0.55)
      })
    })
  })
}

export const LASH_LIST = 'none:None short:Short long:Long'
export const BROW_LIST = 'normal:Normal thin:Thin thick:Thick bushy:Bushy round:Round flat:Straight cut:With_a_cut none:None'
const BROW: Record<string, string> = { round: 'M-26-28C-20-48 14-50 24-32 12-42-12-41-26-28z', flat: 'M-28-39H22L24-31H-28z', bushy: 'M-30-26C-28-38-24-44-14-47-10-51 0-51 6-48 14-49 24-42 28-32 22-35 18-32 12-34 6-30 0-34-6-31-12-34-18-28-22-30-26-29-28-26-30-26z' }
export function brows(r: Rig, mood: Mood): void {
  const { brows: kind, who, glasses } = r.look
  if (kind === 'none' || who === 'none' || r.dark || glasses === 'visor' || glasses === 'domino' || (who !== 'human' && who !== 'alien' && who !== 'robot')) return
  const own = BROW[kind], lift = { cool: 0, happy: -5, fired: 5, shock: -10 }[mood], turn = { cool: 0, happy: -4, fired: 17, shock: -6 }[mood], weight = r.num('browfat') / 100 * (kind === 'thin' ? 0.6 : kind === 'thick' ? 1.5 : 1)
  for (const side of [-1, 1] as const) r.put(side * (36 + r.num('eyegap')), 6 + r.num('eyey') + r.num('browy') * -1 + (own ? lift : 0), 1, side * -(r.num('browtilt') + (own ? turn : 0)), () => r.group({ transform: `translate(0 -36) scale(${-side} ${weight}) translate(0 36)` }, () => {
    r.flat(own ?? BROWS[mood], kind === 'bushy' || r.look.beard !== 'none' ? r.t.hair.line ? r.f.ink : r.t.hair.dark : r.f.ink)
    if (kind === 'cut' && side > 0) r.line('M-14-50-8-24', 1.6, r.t.skin.base)
  }))
}

export const GLASSES_LIST = 'none:Nothing square:Square round:Round shades:Sunglasses flash:Glasses_with_my_year visor:Visor domino:Hero_mask patch:Eye_patch monocle:Monocle scouter:Scouter'
export function glasses(r: Rig, mood: Mood): void {
  const kind = r.look.glasses, { t, f, sheet } = r, gap = 36 + r.num('eyegap'), y = 8 + r.num('eyey'), weeks = r.c.s.weeks
  if (kind === 'none') return
  const arms = () => { if (!r.covered) r.line(`M${gap + 28} ${y - 6} 78 ${y - 12}M${-gap - 28} ${y - 6}-78 ${y - 12}`, 2) }
  const lens = (d: string, x: number) => ({ d, x }), square = roundRect(-29, -23, 58, 44, 13), round = 'M-28 0a28 28 0 1 0 56 0 28 28 0 1 0-56 0z'
  if (kind === 'square' || kind === 'round') {
    arms(); r.line(`M${-gap + 28} ${y - 4}C-4 ${y - 10} 4 ${y - 10} ${gap - 28} ${y - 4}`, 2)
    for (const { d, x } of [lens(kind === 'square' ? square : round, -gap), lens(kind === 'square' ? square : round, gap)]) r.put(x, y, 1, 0, () => { r.add(path(d, { fill: '#ffffff', 'fill-opacity': 0.16, stroke: f.ink, 'stroke-width': f.thin * 2 * r.weight })); r.line('M-18-6-8-16', 1.1, '#ffffff', 0.9) })
  }
  if (kind === 'flash') { arms(); r.line(`M${-gap + 28} ${y - 4}C-4 ${y - 10} 4 ${y - 10} ${gap - 28} ${y - 4}`, 2); const half = Math.ceil(weeks.length / 2), glint = sheet.anim('gleam', '0%,58%{transform:translateX(-90px)}80%,100%{transform:translateX(90px)}', '5s ease-in-out infinite'); [weeks.slice(0, half), weeks.slice(half)].forEach((w, i) => r.put(i ? gap : -gap, y, 1, 0, () => { r.halo(0, 0, 52, 40, t.glow.base, 0.4); const clip = sheet.clip(path(square)); r.add(path(square, { fill: t.glow.lite })); r.group({ 'clip-path': clip }, () => { r.flat(bars(w, -27, 54 / Math.max(1, w.length), 21, 36, 38 / Math.max(1, w.length)), blend(t.glow.base, f.ink, 0.25)); r.add(path('M-16-30h18L-14 30h-18z', { fill: '#ffffff', opacity: 0.6, class: glint })) }); r.add(path(square, { fill: 'none', stroke: f.ink, 'stroke-width': f.thin * 2 * r.weight })) })) }
  if (kind === 'shades') { arms(); r.solid(`M${-gap - 32} ${y - 22}C${-gap} ${y - 27} -12 ${y - 22} 0 ${y - 15} 12 ${y - 22} ${gap} ${y - 27} ${gap + 32} ${y - 22} ${gap + 34} ${y + 6} ${gap + 20} ${y + 25} ${gap} ${y + 25} 18 ${y + 25} 10 ${y + 6} 0 ${y - 1} -10 ${y + 6} -18 ${y + 25} ${-gap} ${y + 25} ${-gap - 20} ${y + 25} ${-gap - 34} ${y + 6} ${-gap - 32} ${y - 22}z`, { base: '#15151c', dark: '#09090d', lite: '#ffffff' }, { rim: 0, shadow: false, inside: () => r.flat(`M${-gap - 20} ${y + 14} ${-gap + 12} ${y - 24}h12L${-gap - 6} ${y + 24}zM${gap - 20} ${y + 14} ${gap + 12} ${y - 24}h12L${gap - 6} ${y + 24}z`, '#ffffff', 0.4) }) }
  if (kind === 'visor') { r.halo(0, y, 110, 50, t.glow.base, 0.45); r.solid(`M-80 ${y - 22}C-40 ${y - 32} 40 ${y - 32} 80 ${y - 22}L74 ${y + 14}C44 ${y + 22} 20 ${y + 20} 0 ${y + 12} -20 ${y + 20} -44 ${y + 22} -74 ${y + 14}z`, { ...t.glow, dark: blend(t.glow.base, f.ink, 0.45) }, { rim: 0, shadow: `M-80 ${y - 22}C-40 ${y - 32} 40 ${y - 32} 80 ${y - 22}L78 ${y - 8}C40 ${y - 18}-40 ${y - 18}-78 ${y - 8}z`, inside: () => { r.flat(bars(weeks, -72, 144 / Math.max(1, weeks.length), y + 24, 38, 100 / Math.max(1, weeks.length)), t.glow.lite, 0.8); r.flat(`M-52 ${y + 20}-30 ${y - 30}h12L-40 ${y + 22}z`, '#ffffff', 0.55) } }) }
  if (kind === 'domino') { r.solid(`M0 ${y - 14}C18 ${y - 34} 54 ${y - 40} 88 ${y - 46} 82 ${y - 14} 78 ${y + 22} 46 ${y + 30} 24 ${y + 32} 12 ${y + 14} 0 ${y + 14} -12 ${y + 14} -24 ${y + 32} -46 ${y + 30} -78 ${y + 22} -82 ${y - 14} -88 ${y - 46} -54 ${y - 40} -18 ${y - 34} 0 ${y - 14}z`, t.cloth); eyesOver(r, mood) }
  if (kind === 'patch') { r.line(`M-74-52 ${gap - 20} ${y - 14}M${gap + 26} ${y + 4} 76 22`, 2); r.solid(`M${gap - 28} ${y - 20}C${gap - 10} ${y - 28} ${gap + 14} ${y - 26} ${gap + 28} ${y - 16} ${gap + 28} ${y + 12} ${gap + 12} ${y + 26} ${gap} ${y + 26} ${gap - 14} ${y + 26} ${gap - 28} ${y + 10} ${gap - 28} ${y - 20}z`, { base: '#1c1a22', dark: '#0d0c11', lite: '#55525f' }, { rim: 0 }) }
  if (kind === 'monocle') { r.add(circle(gap, y, 29, { fill: '#ffffff', 'fill-opacity': 0.18, stroke: f.ink, 'stroke-width': f.thin * 3 }), circle(gap, y, 29, { fill: 'none', stroke: t.glow.base, 'stroke-width': f.thin * 1.4 })); r.line(`M${gap + 26} ${y + 14}C${gap + 40} ${y + 50} ${gap + 30} 100 ${gap + 20} 130`, 1.2, t.glow.base) }
  if (kind === 'scouter') { r.solid(roundRect(70, y - 26, 26, 50, 9), t.armor); r.halo(gap, y, 54, 44, t.glow.base, 0.4); r.add(path(`M${gap - 30} ${y - 22}L${gap + 40} ${y - 26}V${y + 20}L${gap - 22} ${y + 18}z`, { fill: t.glow.base, 'fill-opacity': 0.55, stroke: f.ink, 'stroke-width': f.thin * 1.6 })); r.line(`M${gap - 16} ${y - 10}h22M${gap - 14} ${y}h14M${gap - 12} ${y + 9}h20`, 0.9, t.glow.lite) }
}
/** White eyes of a hero mask. */
const eyesOver = (r: Rig, mood: Mood) => each(r, (_, flip) => r.group({ transform: flip }, () => { r.add(path(mood === 'shock' ? 'M-20 0a20 20 0 1 0 40 0 20 20 0 1 0-40 0z' : mood === 'happy' ? 'M-24 8C-18-16 14-16 22 6 12-4-12-4-24 8z' : mood === 'fired' ? 'M-26-14C-10-12 12-4 22 8 8 14-14 12-22 2z' : 'M-26-8C-10-14 12-8 22 4 10 14-14 14-22 6z', { fill: '#ffffff', stroke: r.f.ink, 'stroke-width': r.f.thin * 1.3 })) }))

