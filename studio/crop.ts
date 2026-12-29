/** The camera: a window on the picture of a character, in every world on the right place. */
import { drawHero, type Config, type Mood, type Place, type Profile } from '../src/index.ts'
import { placeOf, sink } from '../src/maker/rig.ts'
import { apply, shift, times, type Matrix } from '../src/maker/shape.ts'
import { url } from './ui.tsx'

export const W = 400, H = 440
/** From the space of a drawing to the finished picture. */
export const onPicture = (cfg: Config, on: Place): Matrix => times(shift(0, sink(cfg)), placeOf(cfg, on))

/** Places on a character: the middle, and half of the width of the window. The zero point is between the eyes. */
const AREAS = { eyes: ['skin', 0, 0, 82], mouth: ['skin', 0, 58, 74], face: ['skin', 0, 14, 122], head: ['nape', 0, -42, 196], chest: ['body', 0, 196, 196], whole: ['body', 0, 0, 0] } as const
export type Area = keyof typeof AREAS
export type View = [number, number, number, number]

/** The window for a part, as in `viewBox`. It never leaves the picture on the sides. */
export function viewOf(cfg: Config, area: Area): View {
  if (area === 'whole') return [(W - H) / 2, 0, H, H]
  const [on, x, y, half] = AREAS[area], m = onPicture(cfg, on), [cx, cy] = apply(m, x, y), r = Math.min(H / 2, half * Math.max(Math.hypot(m[0], m[1]), 0.4)), round = (v: number) => Math.round(v * 10) / 10
  return [round(cx - r), round(Math.max(area === 'head' ? 0 : -Infinity, Math.min(H - 2 * r + (area === 'chest' ? 0 : 20), cy - r))), round(2 * r), round(2 * r)]
}

const framed = (svg: string, [x, y, w, h]: View, wide: number, high: number): string => url(svg.replace(/viewBox="[^"]*" width="[^"]*" height="[^"]*"/, `viewBox="${x} ${y} ${w} ${h}" width="${wide}" height="${high}"`))
/** The whole character with room on both sides, for capes and wings. On a stage it is 1.8 times as wide as the normal picture. */
export const onStage = (cfg: Config, profile: Profile, mood?: Mood): string => framed(drawHero(cfg, profile, mood), [-0.4 * W, 0, 1.8 * W, H], 1.8 * W, H)
/** A small still picture of one part of the character. */
export const closeUp = (cfg: Config, profile: Profile, area: Area, mood?: Mood): string => framed(drawHero({ ...cfg, motion: 'off' }, profile, mood), viewOf(cfg, area), 200, 200)
