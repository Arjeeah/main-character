/** Ink, paper, and the printed dots between them. */
import type { Sheet } from '../../core/svg.ts'

export const INK = '#111012', PAPER = '#fcfbf6'

/** Printed dots with paper behind them, so nothing shows through. */
export function grey(sheet: Sheet, step: number, r: number, ink = INK, paper = PAPER): string {
  const id = sheet.def(`g${step}_${String(r).replace('.', '-')}`, i => `<pattern id="${i}" width="${step}" height="${step}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="${step}" height="${step}" fill="${paper}"/><circle cx="${step / 2}" cy="${step / 2}" r="${r}" fill="${ink}"/></pattern>`)
  return `url(#${id})`
}
