/** Color math on #rrggbb strings. */
export const isHex = (s: unknown): s is string => typeof s === 'string' && /^#[0-9a-f]{6}$/i.test(s)

const parts = (c: string): [number, number, number] => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) as [number, number, number]
const join = (v: number[]): string => '#' + v.map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('')

/** `t` = 0 gives a, `t` = 1 gives b. */
export function mix(a: string, b: string, t: number): string {
  const [x, y] = [parts(a), parts(b)]
  return join(x.map((v, i) => v + (y[i] - v) * t))
}

/** Shadow color. It leans to cool blue, as painted shadows do, instead of only going grey. */
export function shade(c: string, t = 0.42): string {
  const [r, gr, b] = parts(c)
  const pale = Math.min(r, gr, b) > 185
  const k = pale ? 1 - t * 0.42 : 1 - t
  return join([r * k * 0.97, gr * k * 0.96, b * (k + 0.05)])
}
export const tint = (c: string, t = 0.3): string => mix(c, '#ffffff', t)

export function luminance(c: string): number {
  const [r, gr, b] = parts(c).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 })
  return 0.2126 * r + 0.7152 * gr + 0.0722 * b
}
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}
/** Moves a color just far enough away from `on` that the two can be read together. */
export function against(c: string, on: string, least = 4.5): string {
  const to = contrast('#000000', on) >= contrast('#ffffff', on) ? '#000000' : '#ffffff'
  for (let i = 0; i < 20; i++) { const v = mix(c, to, i / 20); if (contrast(v, on) >= least) return v }
  return to
}
/** Picks the easier color to read on `bg`. Custom colors can never make words disappear. */
export const readable = (bg: string, dark = '#17120f', light = '#ffffff'): string => (contrast(bg, dark) >= contrast(bg, light) ? dark : light)
