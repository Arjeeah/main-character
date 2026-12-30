/** Sketch building blocks: thin panel borders, the aura, the moon and the night sea. Balloons, notes and sound letters are the ones of manga. */
import { circle, g, path, rect } from '../../core/svg.ts'
import { flick, locks, type P } from '../../core/pen.ts'
import type { Ctx } from '../../core/model.ts'
import type { Ink } from './art/kit.ts'

export { note, on, page, sound, speech, up } from '../manga/kit.ts'

export const WHITE = '#ffffff'
export const inkOf = (c: Ctx): Ink => ({ ink: c.c.ink, paper: WHITE })
/** Printed dots. */
export const tone = (c: Ctx, step: number, r: number): string => c.sheet.tone(c.c.ink, step, r)

/** The wobble of a pen held by a hand: every line inside a panel moves a little, the ruled border does not. */
const pen = (c: Ctx): string => c.sheet.def('pen', i => `<filter id="${i}" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="9" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="2.3" xChannelSelector="R" yChannelSelector="G"/></filter>`)

/** Something that moves. The class sits on a group of its own, so it never fights a transform that is already there. */
export function alive(c: Ctx, art: string, name: string, frames: string, how: string, gentle = false, extra = ''): string {
  const cls = c.sheet.anim(name, frames, how, gentle, extra)
  return cls ? `<g class="${cls}">${art}</g>` : art
}

/** Rain: thin slanted strokes of light across the sky. Two drawings of it change places, the way hand-drawn rain is filmed. */
export function rain(c: Ctx, x: number, y: number, w: number, h: number, count: number): string {
  const set = () => {
    let d = ''
    for (let i = 0; i < count; i++) { const x0 = x + c.rnd.between(0, w + 50), y0 = y + c.rnd.between(-20, h), l = c.rnd.between(24, 72); d += `M${x0.toFixed(1)} ${y0.toFixed(1)}l${(-l * 0.36).toFixed(1)} ${l.toFixed(1)}` }
    return path(d, { fill: 'none', stroke: WHITE, 'stroke-width': 1.6, 'stroke-linecap': 'round' })
  }
  const first = set(), a = c.sheet.anim('rain1', '0%,49%{opacity:1}50%,100%{opacity:0}', '.5s steps(1) infinite', true), b2 = c.sheet.anim('rain2', '0%,49%{opacity:0}50%,100%{opacity:1}', '.5s steps(1) infinite', true)
  return a ? `<g class="${a}">${first}</g><g class="${b2}">${set()}</g>` : first
}

/** One panel: a box with a thin border, as on the page of a weekly magazine. Everything inside is cut at the border. */
export function panel(c: Ctx, x: number, y: number, w: number, h: number, fill: string, ...inside: string[]): string {
  return g({ 'clip-path': c.sheet.clip(rect(x, y, w, h)) }, rect(x, y, w, h, { fill }), g({ filter: `url(#${pen(c)})` }, ...inside)) + rect(x, y, w, h, { fill: 'none', stroke: c.c.line ?? c.c.ink, 'stroke-width': 3 })
}

/** The glow around somebody who means it: a flame with pointed tongues that rise. */
export function aura(c: Ctx, cx: number, cy: number, rx: number, ry: number, tongues = 22): string {
  const pts: P[] = []
  for (let i = 0; i < tongues * 2; i++) {
    const a = (Math.PI * i) / tongues - Math.PI / 2, tip = i % 2 === 0, k = tip ? c.rnd.between(1.08, 1.34) : c.rnd.between(0.84, 0.92)
    pts.push([cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a) - (tip ? ry * 0.1 : 0)])
  }
  return locks([...pts, pts[0]], 0.22) + 'z'
}

/** Short strokes of light on black water. They get longer and thicker towards the reader. */
export function ripples(c: Ctx, x: number, y: number, w: number, h: number, count: number): string {
  let d = ''
  for (let i = 0; i < count; i++) {
    const t = Math.pow(c.rnd.next(), 1.4), yy = y + 5 + (h - 8) * t, len = 12 + 70 * t * c.rnd.between(0.4, 1), x0 = x + c.rnd.between(-20, w)
    d += flick(x0, yy, x0 + len, yy + c.rnd.between(-1, 1), c.rnd.between(-2, 2), 1 + 2.4 * t)
  }
  return path(d, { fill: WHITE })
}

/** The moon, with a few thin clouds passing in front of it. */
export function moon(c: Ctx, x: number, y: number, r: number): string {
  let clouds = ''
  for (let i = 0; i < 4; i++) { const yy = y - r * 0.5 + i * r * 0.36 + c.rnd.between(-3, 3), x0 = x - r * c.rnd.between(1.2, 2.1); clouds += flick(x0, yy, x0 + r * c.rnd.between(1.6, 3), yy, 0, 2.6) }
  return circle(x, y, r, { fill: WHITE, stroke: c.c.ink, 'stroke-width': 2.4 }) + path(clouds, { fill: c.c.ink })
}

/** Printed dots that fade out, downwards or (`up`) upwards. */
export function fadeTone(c: Ctx, x: number, y: number, w: number, h: number, step: number, r: number, up = false): string {
  return rect(x, y, w, h, { fill: tone(c, step, r), mask: c.sheet.mask(rect(x, y, w, h, { fill: c.sheet.fade(up ? [[0, '#fff', 0], [1, '#fff']] : [[0, '#fff'], [1, '#fff', 0]]) })) })
}

/** A drawing with a rim of light around its whole outline, so black hair and a black coat stand out in the dark. */
export function haloed(c: Ctx, art: string, r = 7): string {
  const id = c.sheet.id('h'), light = c.sheet.def(`halo${r}`, i => `<filter id="${i}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur in="SourceAlpha" stdDeviation="${(r * 0.6).toFixed(1)}"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 30 -3"/></filter>`)
  return `<use href="#${id}" filter="url(#${light})"/><g id="${id}">${art}</g>`
}
