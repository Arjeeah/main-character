/** Things in the air around a character. */
import { sparkle } from '../types/anime/kit.ts'
import { puff } from '../core/pen.ts'
import { n } from '../core/svg.ts'
import { Rand } from '../core/rand.ts'
import type { Rig } from './rig.ts'

export const EFFECT_LIST = 'none:Nothing sparks:Sparks stars:Stars fire:Fire bolts:Lightning rain:Rain snow:Snow petals:Petals bubbles:Bubbles code:Code bugs:Fireflies smoke:Smoke'
/** `front` is the part in front of the character. */
export function effect(r: Rig, front: boolean): void {
  const kind = r.look.effect, { t, f, sheet } = r, rnd = new Rand((front ? 'front' : 'back') + kind), glow = t.glow.base, lite = t.glow.lite, count = front ? 7 : 16
  if (kind === 'none') return
  /** Places around the body, never in front of the face. */
  const spot = (): [number, number] => { for (let i = 0; i < 12; i++) { const x = rnd.between(-205, 205), y = rnd.between(-150, 300); if (!front || Math.abs(x) > 104 || y > 200) return [x, y] } return [190, 240] }
  const float = (i: number, d = 12, time = 3.4) => sheet.anim(`fl${i % 3}`, `50%{transform:translateY(${-d + (i % 3) * 3}px)}`, `${time + (i % 3) * 0.7}s ease-in-out infinite`, true), sets = (draw: (x: number, y: number, i: number) => string, color: string, opacity?: number) => { const out = ['', '', '']; for (let i = 0; i < count; i++) out[i % 3] += draw(...spot(), i); out.forEach((d, i) => r.group({ class: float(i) }, () => r.flat(d, color, opacity))) }
  if (kind === 'sparks') { sets((x, y) => { const k = rnd.between(1.6, 4); return `M${n(x - k)} ${n(y)}a${n(k)} ${n(k)} 0 1 0 ${n(2 * k)} 0 ${n(k)} ${n(k)} 0 1 0 ${n(-2 * k)} 0` }, glow); sets((x, y) => sparkle(x, y, rnd.between(4, 9)), lite) }
  if (kind === 'stars') sets((x, y) => sparkle(x, y, rnd.between(8, front ? 20 : 26)), lite)
  if (kind === 'snow') sets((x, y) => { const k = rnd.between(2, 6); return `M${n(x - k)} ${n(y)}a${n(k)} ${n(k)} 0 1 0 ${n(2 * k)} 0 ${n(k)} ${n(k)} 0 1 0 ${n(-2 * k)} 0` }, '#ffffff', 0.92)
  if (kind === 'bugs') for (let i = 0; i < count; i++) { const [x, y] = spot(); r.group({ class: float(i, 16) }, () => { r.halo(x, y, 20, 20, glow, 0.8); r.flat(`M${n(x - 3)} ${n(y)}a3 3 0 1 0 6 0 3 3 0 1 0-6 0`, lite) }) }
  if (kind === 'bubbles') for (let i = 0; i < count; i++) { const [x, y] = spot(), k = rnd.between(7, 22); r.group({ class: float(i, 18) }, () => { r.add(`<circle cx="${n(x)}" cy="${n(y)}" r="${n(k)}" fill="${glow}" fill-opacity=".2" stroke="${f.glows ? glow : f.ink}" stroke-width="2.4"/>`); r.line(`M${n(x - k * 0.55)} ${n(y - k * 0.1)}q${n(k * 0.05)} ${n(-k * 0.42)} ${n(k * 0.42)} ${n(-k * 0.48)}`, 0.9, '#ffffff', 0.9) }) }
  if (kind === 'petals') for (let i = 0; i < count; i++) { const [x, y] = spot(); r.group({ class: float(i, 14) }, () => r.put(x, y, rnd.between(0.6, 1.2), rnd.between(0, 360), () => r.solid('M0-13C10-10 13 2 4 13 2 9-2 9-4 13-13 2-10-10 0-13z', t.cloth, { rim: 0, line: 0.5 }))) }
  if (kind === 'code') { const bits = ['M-7-9h6l-8 9 8 9h-6l-8-9zM7-9h-6l8 9-8 9h6l8-9z', 'M-3-10h6v20h-6z', 'M-7-10H7V10H-7zM-2.500-5.500V5.500H2.500V-5.500z', 'M4-12h4L-4 12h-4z', 'M-8-7H8v4H-8zM-8 3H8v4H-8z', 'M-2-10h5v5h-5zM-2 3h5v5l-4 5h-3l2-5z']; for (let i = 0; i < count + 4; i++) { const [x, y] = spot(); r.group({ class: float(i, 14) }, () => r.put(x, y, rnd.between(0.6, 1.25), 0, () => r.add(`<path d="${bits[i % bits.length]}" fill="${i % 3 ? glow : lite}" fill-rule="evenodd" opacity="${n(rnd.between(0.6, 1))}"/>`))) } }
  if (kind === 'rain') { let d = ''; for (let i = 0; i < (front ? 26 : 34); i++) { const x = rnd.between(-215, 230), y = rnd.between(-160, 290), k = rnd.between(18, 42); d += `M${n(x)} ${n(y)}l${n(-k * 0.26)} ${n(k)}` } r.group({ class: sheet.anim(front ? 'rainf' : 'rainb', 'to{transform:translate(-13px,50px)}', front ? '.42s linear infinite' : '.6s linear infinite', false) }, () => r.line(d, front ? 0.7 : 0.5, f.glows ? '#cfe0ff' : f.ink, front ? 0.7 : 0.45)) }
  if (kind === 'bolts' && !front) for (const [x, y, k, a] of [[-168, -96, 1.15, -8], [172, -70, 1.25, 12], [-186, 90, 0.9, 14], [190, 130, 0.95, -10]]) r.group({ class: sheet.anim(`bolt${x > 0 ? 'a' : 'b'}`, '0%,40%,46%,100%{opacity:1}43%{opacity:.2}', x > 0 ? '1.9s linear infinite' : '2.6s linear infinite', false) }, () => r.put(x, y, k, a, () => { r.halo(0, 0, 60, 80, glow, 0.35); r.solid('M8-62-26 8H-4L-14 62 28-14H4L20-62z', t.glow, { rim: 0, shadow: false, line: 0.9 }) }))
  if (kind === 'fire') { const lick = sheet.anim('lick', '50%{transform:scaleY(1.09)}', '.9s ease-in-out infinite', false, 'transform-origin:0 330px'), hot = f.tone('#ff6a1f', 'light'), sun = f.tone('#ffc83a', 'light'); if (!front) r.group({ class: lick }, () => { r.halo(0, 120, 260, 300, '#ff7a1a', 0.4); r.solid('M-196 330C-240 220-204 150-216 60-186 80-180 104-172 124-176 40-150-20-156-96-122-60-112-24-104 14-96-60-64-120-40-184-20-140 0-116 12-70 24-104 44-130 66-150 74-96 104-60 108 6 122-24 138-40 158-54 156 20 188 70 180 140 196 120 206 100 214 78 222 170 230 240 196 330z', hot, { rim: 0, shadow: false }); r.flat('M-166 330C-196 240-164 180-170 120-146 150-140 170-134 190-136 110-110 60-112 0-84 40-78 70-70 100-60 30-40-20-22-70-6-20 14 10 24 60 36 20 52-10 66-30 74 30 92 70 94 120 106 100 116 90 128 80 128 140 152 180 146 224 158 214 166 200 172 188 178 240 182 290 166 330z', sun.base) }); else sets((x, y) => { const k = rnd.between(1.6, 3.8); return `M${n(x)} ${n(y - k * 2)}l${n(k)} ${n(k * 2)} ${n(-k)} ${n(k * 2)} ${n(-k)} ${n(-k * 2)}z` }, sun.base) }
  if (kind === 'smoke') {
    const grey = f.tone('#9a9eb2', 'cloth'), clouds = front ? [[-196, 268, 62, 46], [200, 274, 66, 48]] : [[-176, 20, 26, 20], [182, 4, 30, 22], [-190, 108, 48, 36], [192, 116, 54, 40], [-152, 236, 104, 78], [156, 244, 110, 82]]
    clouds.forEach(([x, y, rx, ry], i) => r.group({ class: float(i, 10, 5), opacity: front ? 0.86 : 0.72 }, () => r.solid(puff(x, y, rx, ry, 9, rnd), grey, { rim: 0, line: 0.7 })))
  }
}
