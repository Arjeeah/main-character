/** Ink for the sketch pages: black, white, printed dots and pen hatching. Nothing else. */
import type { Sheet } from '../../../core/svg.ts'

export interface Ink { ink: string; paper: string }
export const INK: Ink = { ink: '#111012', paper: '#ffffff' }

/** Printed dots (screentone), see-through between the dots. `step` is the distance, `r` the radius of a dot. */
export const tone = (sheet: Sheet, k: Ink, step = 5, r = 1.2): string => sheet.tone(k.ink, step, r)

/** Parallel pen lines. `gap` is the distance, `w` the thickness, `turn` the angle in degrees. `white` draws them in paper color, for light on black. */
export function hatch(sheet: Sheet, k: Ink, gap = 5, w = 1, turn = 45, white = false): string {
  const id = sheet.def(`h${gap}_${w}_${turn}_${white ? 'w' : 'b'}`.replace(/[.-]/g, '_'), i => `<pattern id="${i}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${turn})"><rect width="${gap}" height="${w}" fill="${white ? k.paper : k.ink}"/></pattern>`)
  return `url(#${id})`
}
