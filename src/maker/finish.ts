/** How each world inks a character: outlines, shadows, dots and light. */
import { luminance, mix, shade, tint } from '../core/color.ts'
import type { Ctx } from '../core/model.ts'
import { grey, INK, PAPER } from '../types/manga/grey.ts'
import type { Finish, Role, Tone } from './kit.ts'

const paint = (hex: string, dark: string, lite = tint(hex, 0.3)): Tone => ({ base: hex, dark, lite })

export function finish(c: Ctx): Finish {
  const { sheet } = c, { type, look } = c.cfg
  if (type === 'manga' || type === 'sketch') {
    // Manga has one color on the page: the cloth, and everything that glows. The rest is black, dots and paper. Sketch has no color at all.
    const ink = c.c.ink ?? INK, paper = c.c.paper ?? PAPER, dots = (step: number, r: number) => grey(sheet, step, r, ink, paper), spot = type === 'sketch' ? '' : look.cloth
    const tone = (hex: string, role: Role): Tone => {
      if (spot && (role === 'light' || hex === spot)) return { base: spot, dark: shade(spot, 0.34), lite: role === 'light' ? '#ffffff' : tint(spot, 0.3) }
      const v = role === 'light' ? 1 : luminance(hex)
      if (role === 'skin') return v > 0.42 ? { base: paper, dark: dots(5, 1.1), lite: paper } : v > 0.16 ? { base: dots(5, 0.85), dark: dots(5, 1.5), lite: paper } : { base: dots(4, 1.05), dark: dots(4, 1.5), lite: paper }
      if (v < 0.075) return { base: ink, dark: mix(ink, '#ffffff', 0.12), lite: mix(ink, '#ffffff', 0.3), line: paper }
      return v < 0.26 ? { base: dots(5, 1.7), dark: ink, lite: dots(5, 0.9) } : v < 0.56 ? { base: dots(5, 1.05), dark: dots(5, 1.8), lite: paper } : { base: paper, dark: dots(5, 1.1), lite: paper }
    }
    return { ink, line: 2.6, thin: 2.6, tone, glows: false, white: '#ffffff', rim: paper, font: 'dela' }
  }
  if (type === 'anime') return { ink: '#2b1d3a', line: 2.4, thin: 2.3, tone: (hex, role) => (role === 'skin' ? paint(hex, mix(hex, '#b8406a', 0.3), tint(hex, 0.45)) : role === 'light' ? paint(hex, mix(hex, '#d0306a', 0.25), tint(hex, 0.75)) : paint(hex, mix(shade(hex, 0.18), '#4a2a7a', 0.24), tint(hex, role === 'hair' ? 0.52 : 0.26))), glows: true, white: '#ffffff', font: 'mincho' }
  if (type === 'cartoon') return { ink: '#2b2145', line: 4, thin: 4.2, tone: (hex, role) => (role === 'light' ? paint(hex, mix(hex, '#ff6a3a', 0.3), tint(hex, 0.7)) : paint(hex, role === 'skin' ? mix(hex, '#a0304a', 0.2) : mix(shade(hex, 0.16), '#2b2145', 0.14), tint(hex, 0.34))), glows: false, white: '#ffffff', font: 'bubble' }
  return { ink: '#17120f', line: 3.2, thin: 3.2, print: sheet.tone('#17120f', 6, 1.5), tone: (hex, role) => (role === 'light' ? paint(hex, mix(hex, '#c2410c', 0.45), tint(hex, 0.78)) : paint(hex, role === 'skin' ? mix(shade(hex, 0.1), '#8a3420', 0.2) : shade(hex, 0.42), tint(hex, role === 'hair' ? 0.4 : 0.16))), glows: true, white: '#ffffff', font: 'anton' }
}
