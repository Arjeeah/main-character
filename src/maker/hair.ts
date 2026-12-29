/** Hair for the maker: the styles of the manga and anime people, and more. Same origin as the head. */
import { puff } from '../core/pen.ts'
import { Rand } from '../core/rand.ts'
import { HAIR_STYLES, shine, type Hair } from '../figure/hair.ts'
import type { Tone } from './kit.ts'
import type { Rig } from './rig.ts'
import { mapPath, readPath, writePath } from './shape.ts'

interface Style extends Hair { /** The ends point up, so their color starts at the top. */ up?: boolean; extra?: (r: Rig, tone: Tone) => void; /** The front melts into the back. Only this hairline gets ink. */ edge?: string }
const SIDES = 'M-76-22C-86-96-48-142 0-142S86-96 76-22C70-50 62-66 50-76 20-84-20-84-50-76-62-66-70-50-76-22z'
const MORE: Record<string, Style> = {
  buzz: { front: SIDES, shine: null, lines: 'M-40-112l3-8 3 8zM-18-122l3-8 3 8zM6-124l3-8 3 8zM30-116l3-8 3 8zM-54-90l3-8 3 8zM-28-98l3-8 3 8zM-4-100l3-8 3 8zM20-98l3-8 3 8zM46-92l3-8 3 8z' },
  mohawk: { up: true, front: 'M-26-72C-36-112-46-164-28-206-14-194-10-184-8-176-6-200 2-218 14-226 18-208 18-194 18-182 26-198 34-206 44-210 48-164 38-112 26-72 10-62-10-62-26-72z', shine: null, extra: r => r.flat(SIDES, r.look.hairc, 0.38), lines: 'M-10-84C-14-120-14-150-10-168-6-140-6-110-6-84zM10-84C14-120 18-150 24-170 22-140 18-110 14-84z' },
  undercut: { front: 'M-72-40C-90-70-86-126-46-148-10-172 48-166 76-138 98-116 100-78 88-50 86-66 76-78 64-84 44-94 24-92 8-84-14-74-36-60-56-60-66-58-70-50-72-40z', lines: 'M-52-84C-20-94 10-128 26-154 14-120-14-88-52-84zM-20-78C16-92 44-120 58-148 48-112 18-84-20-78zM30-92C54-100 70-114 80-130 72-108 56-96 30-92z', shine: [0, -44, 70] },
  pompadour: { front: 'M-76 6C-88-24-92-62-82-92-86-150-34-192 30-184 86-178 118-138 100-98 96-88 90-82 84-78 88-50 86-20 76 8 72-16 68-36 60-54 34-46 0-48-28-64-44-60-60-42-66-22-70-12-74-2-76 6z', lines: 'M-62-104C-40-140 10-162 60-150 20-148-30-132-62-104zM-52-84C-20-112 40-126 86-108 46-108-6-100-52-84z', shine: [10, -60, 78] },
  afro: { back: puff(0, -58, 122, 112, 15, new Rand(5)), front: 'M-78-8C-92-40-88-100-52-124-20-144 22-144 52-124 88-100 92-40 78-8 80-34 70-56 58-68 50-62 42-62 34-72 24-64 14-64 4-74-6-64-16-64-26-73-36-62-46-62-56-69-70-56-80-34-78-8z', edge: 'M-79 4C-80-34-70-56-56-69-46-62-36-62-26-73-16-64-6-64 4-74 14-64 24-64 34-72 42-62 50-62 58-68 70-56 80-34 79 4', shine: null, extra: r => r.line('M-88-96q12-16 28-6M-40-140q14-14 28 0M20-146q16-10 28 6M66-104q16-8 24 8M-100-46q8-16 22-10M78-52q14-8 24 6', 1, r.t.hair.line ?? r.t.hair.dark) },
  locs: {
    back: 'M-88-30C-104 10-100 60-104 104H104C100 60 104 10 88-30z', front: 'M-80-40C-92-122-50-158 0-158S92-122 80-40C70-60 58-74 44-82 20-90-20-90-44-82-58-74-70-60-80-40z', shine: [0, -34, 78], lines: 'M-3-152C-6-130-6-110-3-90L3-90C6-110 6-130 3-152zM-30-146C-42-126-46-106-46-86L-41-88C-40-108-34-128-25-148zM30-146C42-126 46-106 46-86L41-88C40-108 34-128 25-148z',
    extra: (r, tone) => {
      const loc = (x: number, y: number, len: number, lean: number, s: number) => r.solid(`M${x - s} ${y}C${x - s + lean * 0.3} ${y + len * 0.4} ${x - s + lean} ${y + len * 0.7} ${x - s + lean} ${y + len}C${x - s + lean} ${y + len + s * 1.4} ${x + s + lean} ${y + len + s * 1.4} ${x + s + lean} ${y + len}C${x + s + lean} ${y + len * 0.7} ${x + s + lean * 0.3} ${y + len * 0.4} ${x + s} ${y}C${x + s} ${y - s * 1.5} ${x - s} ${y - s * 1.5} ${x - s} ${y}z`, tone, { rim: 3, inside: () => { let d = ''; for (let q = y + 14; q < y + len; q += 17) d += `M${x - s - 2 + lean * 0.5} ${q}q${s} 6 ${s * 2 + 6} 0`; r.line(d, 0.6, r.t.hair.line ?? r.t.hair.dark) } })
      r.both(() => { loc(96, -34, 118, 8, 9); loc(80, -58, 158, 6, 9); loc(64, -76, 150, 12, 8.5) }); for (const [x, len] of [[-44, 32], [-24, 40], [-4, 34], [18, 42], [40, 34]]) loc(x, -90, len, x / 9, 8); r.both(() => r.solid('M77 34H99V46H77z', r.t.glow, { rim: 0, line: 0.7 }))
    },
  },
  curtain: { back: HAIR_STYLES.messy.back, front: 'M4-124C-10-96-30-74-54-56-62-46-66-34-68-18-72 0-80 12-92 20-94 0-92-20-92-44-98-120-52-160 4-160S100-122 94-46C94-20 96 0 94 20 82 12 74 0 70-18 68-34 62-48 52-58 32-76 14-98 4-124z', lines: 'M0-152C-34-132-58-100-72-62-60-98-34-134 0-152zM8-152C42-132 62-100 76-62 72-104 44-138 8-152z', shine: [0, -34, 76] },
  bun: { back: 'M-46-172C-52-210-22-226 2-226S54-208 46-170C36-140-36-140-46-172z', front: 'M-75 10C-88-20-92-60-84-90-74-136-36-158 2-158S78-136 86-90C92-60 88-20 76 10 72-20 68-44 58-62 38-84 20-92 2-94-18-92-38-84-56-62-68-44-72-20-75 10z', lines: 'M-10-150C-34-130-58-100-66-66-50-98-30-126-10-150zM12-150C34-130 58-100 68-66 54-98 34-126 12-150zM0-152C-4-130-4-114 0-98 4-114 6-130 4-152z', shine: [0, -36, 74] },
  braids: { front: 'M-76 0C-90-34-92-74-78-106-58-146-28-156 0-156S58-146 78-106C92-74 90-34 76 0 74-28 68-46 56-62 36-78 18-84 0-86-18-84-36-78-56-62-68-46-74-28-76 0z', shine: null, lines: 'M-3-152C-6-130-6-110-3-90L3-90C6-110 6-130 3-152zM-24-148C-34-128-36-108-34-88L-29-88C-30-108-28-128-20-149zM24-148C34-128 36-108 34-88L29-88C30-108 28-128 20-149zM-46-138C-60-116-64-96-62-72L-57-76C-58-98-54-118-42-140zM46-138C60-116 64-96 62-72L57-76C58-98 54-118 42-140z', extra: (r, tone) => r.both(() => { for (const [x, y, s] of [[86, -4, 15], [91, 22, 16], [94, 48, 16], [95, 74, 15], [94, 98, 13]]) r.solid(`M${x - s} ${y}C${x - s} ${y - 17} ${x + s} ${y - 17} ${x + s} ${y} ${x + s} ${y + 17} ${x - s} ${y + 17} ${x - s} ${y}z`, tone, { rim: 4 }); r.solid('M84 110H104V120H84z', r.t.glow, { rim: 0 }); r.solid('M86 120H102L96 142z', tone, { rim: 3 }) }) },
  flame: { up: true, front: 'M-76 24C-100-14-96-58-80-84-98-108-92-142-66-166-66-142-56-130-44-128-54-164-34-200 2-220-6-190 6-174 22-170 22-190 36-206 54-212 48-184 66-162 82-142 102-116 102-88 86-68 100-42 94-8 78 24 74-10 68-34 54-54 40-38 34-44 30-62 18-40 4-40-2-62-14-40-28-42-34-60-44-42-56-48-58-60-68-36-72-8-76 24z', lines: 'M-40-70C-56-104-44-136-22-158-30-128-22-96-40-70zM4-74C-14-112 0-142 20-162 14-130 26-106 4-74zM44-70C36-100 50-122 60-140 62-114 66-92 44-70z', shine: null },
  wind: { back: 'M-60-40C-80 20-60 70-40 84H40C64 60 80 20 70-40z', front: 'M78 30C88 0 92-30 90-60 90-126 44-160-10-158-60-158-96-128-124-134-108-118-104-112-98-108-124-100-146-104-164-116-150-90-132-80-116-78-136-66-158-66-176-72-154-46-126-42-104-48-116-32-132-24-146-22-120-6-98-12-84-26-82-6-78 10-72 26-68 2-66-14-60-30-48-30-36-36-26-46-28-32-34-22-42-14-20-20-2-36 6-54 8-36 4-22-2-12 22-26 36-44 42-66 58-46 70-10 78 30z', lines: 'M40-146C-10-150-60-120-100-116-60-128-10-158 40-146zM60-120C10-126-60-90-120-76-60-86 0-124 60-120zM66-96C20-96-40-60-96-46-40-50 20-90 66-96z', shine: null },
}
export const HAIR_LIST = 'none:Bald buzz:Very_short messy:Messy spiky:Spiky swept:Swept undercut:Undercut pompadour:Pompadour curtain:Curtains wind:In_the_wind mohawk:Mohawk curls:Curls afro:Afro locs:Locs braids:Braids bob:Bob parted:Parted long:Long tail:Ponytail twin:Two_tails bun:Bun flame:Fire'
export const BACK_LIST = 'own:Same_style none:Nothing long:Long wavy:Waves tail:Ponytail twin:Two_tails bun:Bun braid:Braid'
const BACKS: Record<string, Style> = {
  long: { front: '', back: HAIR_STYLES.long.back }, tail: { front: '', tails: HAIR_STYLES.tail.tails }, twin: { front: '', tails: HAIR_STYLES.twin.tails }, bun: { front: '', back: MORE.bun.back },
  wavy: { front: '', back: 'M-84-44C-110-10-96 20-112 54-128 90-108 116-122 150-134 184-112 214-126 250-100 262-84 250-74 236-60 256-36 258-22 242-8 256 8 256 22 242 36 258 60 256 74 236 84 250 100 262 126 250 112 214 134 184 122 150 108 116 128 90 112 54 96 20 110-10 84-44 94-130 46-156 0-156S-94-130-84-44z' },
  braid: { front: '', extra: (r, tone) => { for (const [x, y, s] of [[76, 58, 20], [92, 88, 21], [102, 120, 21], [106, 152, 20], [104, 182, 18]]) r.solid(`M${x - s} ${y}C${x - s} ${y - 20} ${x + s} ${y - 20} ${x + s} ${y} ${x + s} ${y + 21} ${x - s} ${y + 21} ${x - s} ${y}z`, tone, { rim: 5 }); r.solid('M92 196H114V208H92z', r.t.glow, { rim: 0 }); r.solid('M92 208H114C116 224 108 238 100 248 94 236 90 224 92 208z', tone, { rim: 4 }) } },
}

const style = (r: Rig): Style | undefined => (r.look.hair === 'none' ? undefined : MORE[r.look.hair] ?? HAIR_STYLES[r.look.hair])
/** Only people have hair of their own. Animals keep their fur, but any head can wear long hair behind it when it wants to. */
const wears = (r: Rig) => r.look.who === 'human' || r.look.who === 'alien' || r.look.who === 'skull' || r.look.who === 'ghost' || r.look.who === 'robot' || r.look.who === 'shadow'

/** Hair with other ends fades from one color to the next. */
export function hairTone(r: Rig, up = false): Tone {
  const { hair, tips } = r.t
  if (tips.base === hair.base || hair.base.startsWith('url')) return hair
  const fade = (a: string, b: string) => r.sheet.fade(up ? [[0, b], [0.55, a]] : [[0.35, a], [1, b]])
  return { ...hair, base: fade(hair.base, tips.base), dark: fade(hair.dark, tips.dark) }
}

/** Hair grows with its slider. Under a hat only the part below the brim shows. */
const big = (r: Rig, draw: () => void) => { const k = r.num('hairsize') / 100, c = r.cover; r.group({ transform: k === 1 ? undefined : `translate(0 -20) scale(${k}) translate(0 20)`, 'clip-path': c && r.sheet.clip(`<path d="M${-c[1]} ${c[0] - 8}H${c[1]}L${c[1] + 60} ${c[0] + 62}V500H${-c[1] - 60}V${c[0] + 62}z"/>`) }, draw) }
const cut = (r: Rig) => { const c = r.cover; if (c) r.line(`M${-c[1]} ${c[0] - 8}L${-c[1] - 60} ${c[0] + 62}M${c[1]} ${c[0] - 8}L${c[1] + 60} ${c[0] + 62}`, 2.2, r.t.hair.line ?? r.f.ink) }

export function hairBack(r: Rig): void {
  if (r.covered || !wears(r)) return
  const own = style(r), s = r.look.back === 'own' ? own : BACKS[r.look.back]
  if (!s) return
  /** Cartoon bodies are short, so long hair is shorter too. */
  const fall = (d: string) => (r.c.cfg.type === 'cartoon' ? writePath(mapPath(readPath(d), (x, y) => [x, y > 30 ? 30 + (y - 30) * 0.5 : y])) : d)
  const bun = (r.look.hair === 'bun' && r.look.back === 'own') || r.look.back === 'bun', tone = bun ? r.t.hair : hairTone(r), sway = r.sheet.anim('sway', '50%{transform:rotate(2.2deg)}', '4.6s ease-in-out infinite', true, 'transform-box:fill-box;transform-origin:50% 0')
  big(r, () => {
    for (const t of s.tails ?? []) r.group({ class: sway }, () => r.solid(fall(t), tone, { inside: () => cut(r) }))
    if (r.look.hair === 'twin' && r.look.back === 'own' || r.look.back === 'twin') r.both(() => r.solid('M72-98H94V-76H72z', r.t.glow, { rim: 0 }))
    if (s.back) r.solid(fall(s.back), (r.look.hair === 'afro' && r.look.back === 'own') || bun ? tone : { ...tone, base: tone.dark }, { shadow: r.look.hair === 'afro' && r.look.back === 'own' ? undefined : false, inside: () => cut(r) })
    if (r.look.back !== 'own') s.extra?.(r, tone)
  })
}
export function hairFront(r: Rig): void {
  const s = style(r)
  if (!s || r.covered || !wears(r)) return
  const tone = hairTone(r, s.up), { f } = r
  big(r, () => {
    if (r.look.hair === 'mohawk') s.extra?.(r, tone)
    r.solid(s.front, tone, {
      line: s.edge ? 0 : 1, rim: s.edge ? 0 : 8, shadow: s.edge ? false : 'M52-190C124-170 140-60 126 40L140 180H72C78 60 90-110 52-190z', inside: () => {
        cut(r)
        if (s.lines) { if (r.look.hair === 'curls') r.line(s.lines, 1.1, r.t.hair.line ?? r.t.hair.dark); else r.flat(s.lines, r.t.hair.line ?? r.t.hair.dark, r.t.hair.line ? 0.55 : 1) }
        if (s.shine !== null && f.white) r.flat(shine(...(s.shine ?? [0, -30, 78] as [number, number, number])), r.t.hair.lite)
      },
    })
    if (s.edge) r.line(s.edge, 1.1, r.t.hair.line ?? f.ink)
    if (r.look.hair !== 'mohawk') s.extra?.(r, tone)
  })
}
/** The shadow the hair throws on the forehead. */
export const hairShade = (r: Rig): string => (r.covered ? 'M-90-150H90V-54C50-88-50-88-90-54z' : r.cover ? `M-90-150H90V${r.cover[0] + 18}C50 ${r.cover[0] + 8}-50 ${r.cover[0] + 8}-90 ${r.cover[0] + 18}z` : wears(r) ? style(r)?.front ?? '' : '')
