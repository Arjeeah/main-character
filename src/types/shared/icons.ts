import raw from '../../core/icons.json' with { type: 'json' }
import { esc, n } from '../../core/svg.ts'
import { contrast, luminance, readable } from '../../core/color.ts'

export interface Icon { n: string; c: string; d: string }
/** Without a prototype, so a tool with a name like "constructor" is just a tool without a logo. */
export const ICONS: Record<string, Icon> = Object.assign(Object.create(null), raw)
export const iconName = (id: string): string => ICONS[id]?.n ?? id
/** The logo color, or plain ink when the logo is hard to see on this background. Dark backgrounds need more difference, and light ink. */
export const iconColor = (id: string, bg = '#ffffff', ink = readable(bg)): string => (ICONS[id] && contrast(ICONS[id].c, bg) > (luminance(bg) > 0.3 ? 1.9 : 2.6) ? ICONS[id].c : ink)
export const icon = (id: string, x: number, y: number, size: number, fill: string): string =>
  ICONS[id] ? `<path transform="translate(${n(x)} ${n(y)}) scale(${Math.round((size / 24) * 1000) / 1000})" fill="${esc(fill)}" d="${ICONS[id].d}"/>` : ''
