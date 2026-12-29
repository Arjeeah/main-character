/** The pen: brush strokes, bursts, speed lines, dots and balloons. All functions return SVG path data. */
import { n } from './svg.ts'
import type { Rand } from './rand.ts'

export type P = [number, number]
const p = (x: number, y: number) => `${n(x)} ${n(y)}`

export const poly = (pts: P[]): string => 'M' + pts.map(([x, y]) => p(x, y)).join('L') + 'z'

/** A brush stroke that is thin at both ends and `w` thick in the middle. `bend` pushes the middle sideways. */
export function stroke(x0: number, y0: number, x1: number, y1: number, bend: number, w: number): string {
  const [dx, dy] = [x1 - x0, y1 - y0], len = Math.hypot(dx, dy) || 1
  const [nx, ny] = [-dy / len, dx / len], [mx, my] = [(x0 + x1) / 2 + nx * bend, (y0 + y1) / 2 + ny * bend]
  return `M${p(x0, y0)}Q${p(mx + nx * w, my + ny * w)} ${p(x1, y1)}Q${p(mx - nx * w, my - ny * w)} ${p(x0, y0)}z`
}

/** A stroke that starts `w` thick and ends in a point. */
export function flick(x0: number, y0: number, x1: number, y1: number, bend: number, w: number): string {
  const [dx, dy] = [x1 - x0, y1 - y0], len = Math.hypot(dx, dy) || 1
  const [nx, ny] = [-dy / len, dx / len], [mx, my] = [(x0 + x1) / 2 + nx * bend, (y0 + y1) / 2 + ny * bend], h = w / 2
  return `M${p(x0 + nx * h, y0 + ny * h)}Q${p(mx + nx * h * 0.8, my + ny * h * 0.8)} ${p(x1, y1)}Q${p(mx - nx * h * 0.8, my - ny * h * 0.8)} ${p(x0 - nx * h, y0 - ny * h)}z`
}

/**
 * Hair and torn edges: goes through the points, bending each side of a lock the same way.
 * Points alternate between roots and tips. Starts with a move unless `join` is true.
 */
export function locks(pts: P[], bend = 0.16, join = false): string {
  let d = (join ? 'L' : 'M') + p(...pts[0])
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], s = i % 2 ? bend : -bend
    d += `Q${p((x0 + x1) / 2 - (y1 - y0) * s, (y0 + y1) / 2 + (x1 - x0) * s)} ${p(x1, y1)}`
  }
  return d
}

/** A smooth line through all points. */
export function smooth(pts: P[], closed = false, pull = 1): string {
  const get = (i: number): P => closed ? pts[(i + pts.length) % pts.length] : pts[Math.max(0, Math.min(pts.length - 1, i))]
  let d = 'M' + p(...pts[0])
  for (let i = 0; i < (closed ? pts.length : pts.length - 1); i++) {
    const [a, b, c, e] = [get(i - 1), get(i), get(i + 1), get(i + 2)], k = pull / 6
    d += `C${p(b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k)} ${p(c[0] - (e[0] - b[0]) * k, c[1] - (e[1] - b[1]) * k)} ${p(c[0], c[1])}`
  }
  return closed ? d + 'z' : d
}

/** Explosion shape for POW and BOOM. */
export function burst(cx: number, cy: number, rx: number, ry: number, spikes: number, inner: number, r: Rand): string {
  const pts: P[] = []
  for (let i = 0; i < spikes * 2; i++) {
    const t = (Math.PI * i) / spikes - Math.PI / 2, k = i % 2 ? inner * r.between(0.94, 1.06) : r.between(0.86, 1.12)
    pts.push([cx + rx * k * Math.cos(t), cy + ry * k * Math.sin(t)])
  }
  return poly(pts)
}

/** Puffy outline for clouds, smoke and thoughts. */
export function puff(cx: number, cy: number, rx: number, ry: number, bumps: number, r: Rand): string {
  const pts: P[] = []
  let a = r.between(0, 1)
  for (let i = 0; i < bumps; i++) { pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); a += (Math.PI * 2 / bumps) * r.between(0.85, 1.15) }
  return 'M' + p(...pts[0]) + pts.map((q, i) => {
    const next = pts[(i + 1) % pts.length], size = Math.hypot(next[0] - q[0], next[1] - q[1]) * 0.58
    return `A${n(size)} ${n(size)} 0 0 1 ${p(...next)}`
  }).join('') + 'z'
}

/** Rays from a center: `count` wedges, each half as wide as its slot. */
export function rays(cx: number, cy: number, radius: number, count: number, from = 0): string {
  let d = ''
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count, b = a + Math.PI / count
    d += `M${p(cx + from * Math.cos(a), cy + from * Math.sin(a))}L${p(cx + radius * Math.cos(a), cy + radius * Math.sin(a))} ${p(cx + radius * Math.cos(b), cy + radius * Math.sin(b))} ${p(cx + from * Math.cos(b), cy + from * Math.sin(b))}z`
  }
  return d
}

/** Speed lines around an empty oval. Each value (0 to 1) makes its line longer and thicker. */
export function focus(cx: number, cy: number, rx: number, ry: number, far: number, values: number[], r: Rand, thick = 1): string {
  let d = ''
  values.forEach((v, i) => {
    const a = (Math.PI * 2 * (i + r.between(-0.35, 0.35))) / values.length, k = 1.5 - 0.5 * v + r.between(-0.06, 0.06), w = (0.0022 + 0.008 * v) * thick
    d += `M${p(cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a))}L${p(cx + far * Math.cos(a - w), cy + far * Math.sin(a - w))} ${p(cx + far * Math.cos(a + w), cy + far * Math.sin(a + w))}z`
  })
  return d
}

/** A dot as path data, so hundreds fit in one element. */
export const dot = (x: number, y: number, r: number): string => `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0`

/** Dots that shrink across an area. `size(u, v)` gets the place from 0 to 1 and returns the radius. */
export function dots(x: number, y: number, w: number, h: number, step: number, size: (u: number, v: number) => number): string {
  let d = ''
  for (let row = 0, yy = y; yy <= y + h; yy += step * 0.866, row++)
    for (let xx = x + (row % 2 ? step / 2 : 0); xx <= x + w; xx += step) {
      const r = size((xx - x) / w, (yy - y) / h)
      if (r > 0.45) d += dot(xx, yy, r)
    }
  return d
}

/** Soft box used by speech balloons. `round` near 0.9 is almost an oval. */
export function balloon(x: number, y: number, w: number, h: number, round = 0.78): string {
  const kx = (w / 2) * round, ky = (h / 2) * round, [r, b, mx, my] = [x + w, y + h, x + w / 2, y + h / 2]
  return `M${p(x, my)}C${p(x, my - ky)} ${p(mx - kx, y)} ${p(mx, y)}C${p(mx + kx, y)} ${p(r, my - ky)} ${p(r, my)}C${p(r, my + ky)} ${p(mx + kx, b)} ${p(mx, b)}C${p(mx - kx, b)} ${p(x, my + ky)} ${p(x, my)}z`
}

/** The pointer of a balloon, from inside the balloon to the speaker. */
export function tail(x0: number, y0: number, x1: number, y1: number, w = 26, bend = 0.12): string {
  const [dx, dy] = [x1 - x0, y1 - y0], len = Math.hypot(dx, dy) || 1, [nx, ny] = [-dy / len, dx / len], h = w / 2
  const [mx, my] = [(x0 + x1) / 2 + nx * len * bend, (y0 + y1) / 2 + ny * len * bend]
  return `M${p(x0 + nx * h, y0 + ny * h)}Q${p(mx + nx * h * 0.4, my + ny * h * 0.4)} ${p(x1, y1)}Q${p(mx - nx * h * 0.4, my - ny * h * 0.4)} ${p(x0 - nx * h, y0 - ny * h)}z`
}

/** The pointer of an oval balloon. It always starts inside the balloon, however far away the speaker is. */
export function pointer(cx: number, cy: number, w: number, h: number, to: P, width: number, bend = 0.12): string {
  const [dx, dy] = [to[0] - cx, to[1] - cy], edge = 1 / Math.max(0.001, Math.hypot(dx / (w / 2), dy / (h / 2))), k = Math.min(0.8, edge * 0.62)
  return tail(cx + dx * k, cy + dy * k, to[0], to[1], width, bend)
}

export const roundRect = (x: number, y: number, w: number, h: number, r: number): string => {
  r = Math.min(r, w / 2, h / 2)
  return `M${p(x + r, y)}h${n(w - 2 * r)}a${n(r)} ${n(r)} 0 0 1 ${n(r)} ${n(r)}v${n(h - 2 * r)}a${n(r)} ${n(r)} 0 0 1 ${n(-r)} ${n(r)}h${n(2 * r - w)}a${n(r)} ${n(r)} 0 0 1 ${n(-r)} ${n(-r)}v${n(2 * r - h)}a${n(r)} ${n(r)} 0 0 1 ${n(r)} ${n(-r)}z`
}
