/** Mouths, beards, and masks over the lower half of the face. Same origin as the head. */
import { mix } from '../core/color.ts'
import { circle } from '../core/svg.ts'
import { roundRect } from '../core/pen.ts'
import type { Mood } from '../core/model.ts'
import type { Rig } from './rig.ts'

export const MOUTH_LIST = 'calm:Calm smile:Smile smirk:Half_smile grin:Big_grin open:Laughing flat:Serious sad:Sad fangs:Fangs tongue:Tongue_out cat:Cat_smile whistle:Whistle'
const RED = '#8c2333', TONGUE = '#ff8a8a'
/** Where the mouth sits on each head. */
const PLACE: Record<string, [number, number]> = { human: [74, 1], robot: [68, 0.9], cat: [72, 0.8], fox: [98, 0.6], bear: [78, 0.8], bunny: [76, 0.7], alien: [70, 0.72], ghost: [54, 1], dragon: [84, 0.95] }

export function mouth(r: Rig, mood: Mood): void {
  const { look, f, t } = r, place = PLACE[look.who], white = '#ffffff'
  if (!place || r.dark || look.mask !== 'none') return
  const kind = mood === 'happy' ? (look.mouth === 'fangs' || look.mouth === 'open' || look.mouth === 'tongue' ? look.mouth : 'open') : mood === 'fired' ? 'shout' : mood === 'shock' ? 'oh' : look.mouth, red = f.tone(RED, 'light').base, pink = f.tone(TONGUE, 'light').base
  /** An open mouth: dark inside, teeth on top, tongue below. */
  const open = (d: string, teeth: string, tongue: string) => r.solid(d, { base: red, dark: red, lite: white }, { rim: 0, shadow: false, line: 0.75, inside: () => { r.flat(tongue, pink); r.flat(teeth, white) } })
  r.group({ transform: `translate(0 ${place[0] + r.num('mouthy')}) scale(${(r.num('mouthw') / 100) * place[1]} ${place[1]})` }, () => {
    if (look.who === 'robot') { if (kind === 'open' || kind === 'shout' || kind === 'grin') { r.solid(roundRect(-34, -12, 68, 26, 8), { base: f.ink, dark: f.ink, lite: white }, { rim: 0, shadow: false }); r.line('M-26 2h8v-6h8v10h8v-8h8v6h8v-4h8', 1.2, t.glow.base) } else for (const x of [-24, -8, 8, 24]) r.line(`M${x}-8V8`, 2, f.ink); return }
    if (kind === 'calm') r.line('M-14 0C-6 5 8 5 16-3', 1.3)
    if (kind === 'smile') { r.line('M-24-6C-12 10 12 10 24-6', 1.4); r.line('M-28-9l6 5M28-9l-6 5', 1) }
    if (kind === 'smirk') { r.line('M-16 3C-4 7 14 4 26-8', 1.4); r.line('M23-13l6 6', 1) }
    if (kind === 'grin') r.solid('M-32-10C-12-2 12-2 32-10 30 10 16 20 0 20S-30 10-32-10z', { base: white, dark: white, lite: white }, { rim: 0, shadow: false, line: 0.8, inside: () => r.line('M-32 5C-12 10 12 10 32 5M-16-10V20M0-8V22M16-10V20', 0.7) })
    if (kind === 'open') open('M-27-10C-12-3 12-3 27-10 28 12 14 25 0 25S-28 12-27-10z', 'M-27-12H27L23 0C10 5-10 5-23 0z', 'M-15 18C-8 8 8 8 15 18 10 30-10 30-15 18z')
    if (kind === 'shout') open('M-27-12C-10-17 10-17 27-12L23 13C10 20-10 20-23 13z', 'M-28-18H28L22-4C8-7-8-7-22-4zM-20 9C-8 12 8 12 20 9L22 20H-22z', 'M-12 10C-6 3 6 3 12 10L10 16H-10z')
    if (kind === 'oh') r.solid('M-10 2C-10-14 10-14 10 2 10 16-10 16-10 2z', { base: red, dark: red, lite: white }, { rim: 0, shadow: false, line: 0.75 })
    if (kind === 'flat') r.line('M-20 0H20', 1.5)
    if (kind === 'sad') { r.line('M-20 8C-10-6 10-6 20 8', 1.4); r.line('M-8 14Q0 11 8 14', 0.8) }
    if (kind === 'fangs') open('M-29-9C-12-3 12-3 29-9 26 12 14 19 0 19S-26 12-29-9z', 'M-26-10-20-10-17 6-12-6zM26-10 20-10 17 6 12-6z', 'M-12 14C-6 8 6 8 12 14 6 22-6 22-12 14z')
    if (kind === 'tongue') { r.line('M-24-6C-12 6 12 6 24-6', 1.4); r.solid('M-4 2C-6 14-4 26 5 26 15 26 17 13 14-1z', { base: pink, dark: mix(TONGUE, RED, 0.3), lite: white }, { rim: 0, line: 0.7, shadow: false, inside: () => r.line('M5 2V16', 0.7) }) }
    if (kind === 'cat') r.line('M-22-4C-20 8-4 8 0-3 4 8 20 8 22-4', 1.4)
    if (kind === 'whistle') { r.solid('M-1 0a7 8 0 1 0 14 0 7 8 0 1 0-14 0z', { base: red, dark: red, lite: white }, { rim: 0, shadow: false, line: 0.7 }); r.line('M26-6q8 0 10-8M28 4q12 0 16-10', 0.9) }
  })
}

export const BEARD_LIST = 'none:None stubble:Stubble goatee:Goatee short:Short full:Full long:Long tache:Moustache curl:Curled_moustache braid:Braided'
const TACHE = 'M0 56C-8 50-24 50-38 66-28 66-12 70 0 64 12 70 28 66 38 66 24 50 8 50 0 56z'
export function beard(r: Rig): void {
  const kind = r.look.beard, { hair } = r.t, line = hair.line ?? r.f.ink
  if (kind === 'none' || r.dark || !['human', 'alien'].includes(r.look.who)) return
  const SHORT = 'M-73 6C-66 40-46 58-28 58-14 50 14 50 28 58 46 58 66 40 73 6 74 58 40 94 12 108Q0 113-12 108C-40 94-74 58-73 6z'
  if (kind === 'stubble') r.flat(SHORT, r.look.hairc, 0.26)
  if (kind === 'goatee') r.solid('M-15 86C-6 92 8 92 16 86 18 102 9 118 1 125-7 118-16 102-15 86z', hair, { rim: 5, line: 0.8 })
  if (kind === 'short') r.solid(SHORT, hair, { rim: 6 })
  if (kind === 'full') { r.solid('M-74 4C-68 38-48 54-30 56-14 46 14 46 30 56 48 54 68 38 74 4 82 60 62 104 36 124 24 136 12 140 0 144-12 140-24 136-36 124-62 104-82 60-74 4z', hair); r.line('M-44 84C-40 100-30 114-20 122M44 84C40 100 30 114 20 122M0 100V130', 0.9, line) }
  if (kind === 'long') { r.solid('M-74 10C-64 42-48 54-30 56-14 46 14 46 30 56 48 54 64 42 74 10 80 70 64 126 42 164 32 188 16 212 0 230-16 212-32 188-42 164-64 126-80 70-74 10z', hair); r.line('M-38 82C-38 120-26 160-10 194M38 82C38 120 26 160 10 194M0 100V184M-56 70C-56 90-50 112-44 126M56 70C56 90 50 112 44 126', 0.9, line) }
  if (kind === 'braid') { r.solid(SHORT, hair, { rim: 6 }); for (const [y, w] of [[120, 17], [142, 15], [162, 12]]) r.solid(`M${-w} ${y}C${-w} ${y - 14} ${w} ${y - 14} ${w} ${y} ${w} ${y + 14} ${-w} ${y + 14} ${-w} ${y}z`, hair, { rim: 4 }); r.solid('M-10 176H10V188H-10z', r.t.glow, { rim: 0 }); r.solid('M-9 188H9L0 212z', hair, { rim: 3 }) }
  if (kind === 'tache' || kind === 'full' || kind === 'long') r.solid(TACHE, hair, { rim: 0, line: 0.8 })
  if (kind === 'curl') r.solid('M0 56C-10 48-26 52-38 64-48 72-60 68-58 58-68 66-66 82-50 82-32 82-16 70 0 66 16 70 32 82 50 82 66 82 68 66 58 58 60 68 48 72 38 64 26 52 10 48 0 56z', hair, { rim: 0, line: 0.8 })
}

export const MASK_LIST = 'none:Nothing wrap:Desert_wrap face:Face_mask ninja:Steel_mask fangs:Mask_with_fangs gas:Gas_mask bandit:Bandit_cloth'
export function mask(r: Rig): void {
  const kind = r.look.mask, { cloth, armor, metal, white, glow } = r.t, wide = r.look.who === 'human' || r.look.who === 'none' ? 1 : 1.22
  if (kind === 'none') return
  r.group({ transform: wide === 1 ? undefined : `scale(${wide} 1.04)` }, () => {
    if (kind === 'wrap') { r.solid('M-68 35C-47 40-25 32-13 18Q0 8 13 18C25 32 47 40 68 35 69 64 54 91 34 106 12 118-12 118-34 106-54 91-69 64-68 35z', cloth, { shadow: 'M13 18C25 32 47 40 68 35 69 64 54 91 34 106 12 118-12 118-29 108 20 101 40 67 13 18z', inside: () => { r.flat('M-68 35C-47 40-25 32-13 18Q-5 12 2 13C-7 32-29 49-64 52z', cloth.lite, 0.6); r.line('M-62 59C-39 64-15 59 2 45M-56 79C-32 84-7 81 10 69M62 57C49 64 34 66 22 64', 1) } }) }
    if (kind === 'face') { r.solid('M-68 30C-44 22-20 30 0 24 20 30 44 22 68 30 66 62 40 90 10 103Q0 107-10 103C-40 90-66 62-68 30z', white, { rim: 4 }); r.line('M-50 46C-20 52 20 52 50 46M-42 64C-16 70 16 70 42 64', 0.9) }
    if (kind === 'ninja') { r.solid('M-70 26C-48 34-24 30 0 14 24 30 48 34 70 26 72 60 46 92 12 108L0 114-12 108C-46 92-72 60-70 26z', metal, { inside: () => { r.line('M0 14V114M-40 54-20 58M-36 66-18 69M40 54 20 58M36 66 18 69', 1.3) } }); r.both(() => r.solid('M50 34a7 7 0 1 0 14 0 7 7 0 1 0-14 0z', armor, { rim: 0, line: 0.6 })) }
    if (kind === 'fangs') { r.solid('M-72 22C-46 34-22 26 0 30 22 26 46 34 72 22 76 58 52 96 22 110H-22C-52 96-76 58-72 22z', cloth); r.solid('M-46 52C-20 44 20 44 46 52 44 80 26 92 0 92S-44 80-46 52z', { base: r.f.ink, dark: r.f.ink, lite: white.base }, { rim: 0, shadow: false, line: 0.6 }); r.flat('M-40 50-34 74-26 50zM-24 48-18 60-12 48zM40 50 34 74 26 50zM24 48 18 60 12 48zM-9 47-4 58 0 47zM9 47 4 58 0 47zM-28 90-22 72-15 91zM28 90 22 72 15 91z', white.base) }
    if (kind === 'gas') { r.solid('M-62 26C-36 34-20 14 0 14S36 34 62 26C70 60 50 94 0 108-50 94-70 60-62 26z', armor); r.solid('M-24 64a24 24 0 1 0 48 0 24 24 0 1 0-48 0z', metal, { rim: 0 }); for (const [x, y] of [[-8, 58], [8, 58], [-8, 72], [8, 72], [0, 65]]) r.add(circle(x, y, 3.6, { fill: r.f.ink })); r.both(() => { r.solid('M38 74a21 21 0 1 0 42 0 21 21 0 1 0-42 0z', metal, { rim: 5 }); r.add(circle(59, 74, 10, { fill: glow.base })) }) }
    if (kind === 'bandit') { r.solid('M-74 22C-46 36-24 24 0 18 24 24 46 36 74 22 72 64 44 104 0 138-44 104-72 64-74 22z', cloth, { inside: () => r.line('M-66 34C-40 46-20 36 0 32 20 36 40 46 66 34', 0.9) }); r.flat('M-34 62l6-9 6 9-6 9zM0 54l6-9 6 9-6 9zM22 66l6-9 6 9-6 9zM-12 84l6-9 6 9-6 9zM8 92l5-8 5 8-5 8z', cloth.lite) }
  })
}
