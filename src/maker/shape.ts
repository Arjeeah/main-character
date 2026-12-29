/** Shapes people bring themselves. Path data is read number by number and written again, so nothing else can hide in it. */
import { n } from '../core/svg.ts'

/** Only moves, lines, curves and closings are left. All places are absolute. */
export type Seg = ['M' | 'L', number, number] | ['C', number, number, number, number, number, number] | ['Z']
/** a, b, c, d, e, f as in SVG. */
export type Matrix = [number, number, number, number, number, number]

const SIZE: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 }

/** A part of an ellipse as curves of at most a quarter turn. */
function arc(x1: number, y1: number, rx: number, ry: number, turn: number, large: boolean, sweep: boolean, x2: number, y2: number): Seg[] {
  rx = Math.abs(rx); ry = Math.abs(ry)
  if (!rx || !ry || (x1 === x2 && y1 === y2)) return x1 === x2 && y1 === y2 ? [] : [['L', x2, y2]]
  const a = (turn * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a), dx = (x1 - x2) / 2, dy = (y1 - y2) / 2, px = cos * dx + sin * dy, py = -sin * dx + cos * dy, over = (px / rx) ** 2 + (py / ry) ** 2
  if (over > 1) { rx *= Math.sqrt(over); ry *= Math.sqrt(over) }
  const low = (rx * py) ** 2 + (ry * px) ** 2, k = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, ((rx * ry) ** 2 - low) / low)), qx = (k * rx * py) / ry, qy = (-k * ry * px) / rx
  const cx = cos * qx - sin * qy + (x1 + x2) / 2, cy = sin * qx + cos * qy + (y1 + y2) / 2, from = Math.atan2((py - qy) / ry, (px - qx) / rx)
  let way = Math.atan2((-py - qy) / ry, (-px - qx) / rx) - from
  if (sweep && way < 0) way += Math.PI * 2
  if (!sweep && way > 0) way -= Math.PI * 2
  const parts = Math.max(1, Math.ceil(Math.abs(way) / (Math.PI / 2) - 1e-6)), step = way / parts, t = (4 / 3) * Math.tan(step / 4)
  const at = (u: number, v: number): [number, number] => [cx + cos * rx * u - sin * ry * v, cy + sin * rx * u + cos * ry * v]
  return Array.from({ length: parts }, (_, i): Seg => { const p = from + i * step, q = p + step; return ['C', ...at(Math.cos(p) - t * Math.sin(p), Math.sin(p) + t * Math.cos(p)), ...at(Math.cos(q) + t * Math.sin(q), Math.sin(q) - t * Math.cos(q)), ...(i === parts - 1 ? [x2, y2] as [number, number] : at(Math.cos(q), Math.sin(q)))] })
}

/** Reads path data as browsers do: everything up to the first mistake counts. */
export function readPath(d: string): Seg[] {
  const out: Seg[] = [], word = /[\s,]*([MLHVCSQTAZ])/iy, value = /[\s,]*([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)/iy, flag = /[\s,]*([01])/y
  let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, px = 0, py = 0, was = ''
  const take = (re: RegExp): string | null => { re.lastIndex = i; const m = re.exec(d); if (!m) return null; i = re.lastIndex; return m[1] }
  while (i < d.length) {
    const next = take(word)
    if (next) cmd = next
    else if (!cmd || /z/i.test(cmd)) break
    const kind = cmd.toUpperCase(), own = cmd !== kind, v: number[] = []
    if (!out.length && kind !== 'M') break
    for (let j = 0; j < SIZE[kind]; j++) { const got = take(kind === 'A' && (j === 3 || j === 4) ? flag : value); if (got === null) break; v.push(Number(got)) }
    if (v.length < SIZE[kind] || !v.every(Number.isFinite)) break
    const [ox, oy] = own ? [x, y] : [0, 0], curve = (a: number, b: number, c: number, e: number, u: number, w: number) => { out.push(['C', a, b, c, e, u, w]); px = c; py = e; x = u; y = w }
    // After a closing, the next shape starts where the last one started.
    if (was === 'Z' && kind !== 'M' && kind !== 'Z') out.push(['M', x, y])
    if (kind === 'M') { x = ox + v[0]; y = oy + v[1]; sx = x; sy = y; out.push(['M', x, y]); cmd = own ? 'l' : 'L' }
    if (kind === 'L') { x = ox + v[0]; y = oy + v[1]; out.push(['L', x, y]) }
    if (kind === 'H') { x = ox + v[0]; out.push(['L', x, y]) }
    if (kind === 'V') { y = oy + v[0]; out.push(['L', x, y]) }
    if (kind === 'C') curve(ox + v[0], oy + v[1], ox + v[2], oy + v[3], ox + v[4], oy + v[5])
    if (kind === 'S') { const soft = was === 'C' || was === 'S'; curve(soft ? 2 * x - px : x, soft ? 2 * y - py : y, ox + v[0], oy + v[1], ox + v[2], oy + v[3]) }
    if (kind === 'Q' || kind === 'T') {
      const soft = was === 'Q' || was === 'T', [qx, qy] = kind === 'Q' ? [ox + v[0], oy + v[1]] : soft ? [2 * x - px, 2 * y - py] : [x, y], [ex, ey] = kind === 'Q' ? [ox + v[2], oy + v[3]] : [ox + v[0], oy + v[1]]
      curve(x + (2 / 3) * (qx - x), y + (2 / 3) * (qy - y), ex + (2 / 3) * (qx - ex), ey + (2 / 3) * (qy - ey), ex, ey); px = qx; py = qy
    }
    if (kind === 'A') { out.push(...arc(x, y, v[0], v[1], v[2], !!v[3], !!v[4], ox + v[5], oy + v[6])); x = ox + v[5]; y = oy + v[6] }
    if (kind === 'Z') { if (was !== 'Z') out.push(['Z']); x = sx; y = sy }
    was = kind
  }
  // A move with nothing after it draws nothing, and then there is nothing to close.
  return out.filter((s, j) => (s[0] === 'M' ? !!out[j + 1] && out[j + 1][0] !== 'M' && out[j + 1][0] !== 'Z' : s[0] !== 'Z' || out[j - 1][0] !== 'M'))
}

export const writePath = (segs: Seg[]): string => segs.map((s, i) => (s[0] === 'Z' ? 'z' : `${s[0] === 'L' && segs[i - 1]?.[0] === 'L' ? ' ' : s[0]}${(s.slice(1) as number[]).map(n).join(' ')}`)).join('')

/** Moves every point. */
export const mapPath = (segs: Seg[], fn: (x: number, y: number) => [number, number]): Seg[] => segs.map(s => {
  if (s[0] === 'Z') return s
  const v = s.slice(1) as number[], out: number[] = []
  for (let i = 0; i < v.length; i += 2) out.push(...fn(v[i], v[i + 1]))
  return [s[0], ...out] as Seg
})

export const apply = (m: Matrix, x: number, y: number): [number, number] => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]
/** `times(a, b)`: first b, then a. */
export const times = (a: Matrix, b: Matrix): Matrix => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]]
export const inverse = (m: Matrix): Matrix => { const k = 1 / (m[0] * m[3] - m[1] * m[2] || 1e-9); return [m[3] * k, -m[1] * k, -m[2] * k, m[0] * k, (m[2] * m[5] - m[3] * m[4]) * k, (m[1] * m[4] - m[0] * m[5]) * k] }
export const shift = (x: number, y: number): Matrix => [1, 0, 0, 1, x, y]
export const grow = (x: number, y = x): Matrix => [x, 0, 0, y, 0, 0]
export const spin = (deg: number): Matrix => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [c, s, -s, c, 0, 0] }

export interface Box { x: number; y: number; w: number; h: number }
const mid = (a: number, b: number, c: number, d: number, t: number) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d
/** The box around the drawn line itself, not around the handles of its curves. */
export function boxOf(segs: Seg[]): Box {
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity, x = 0, y = 0
  const see = (a: number, b: number) => { x1 = Math.min(x1, a); x2 = Math.max(x2, a); y1 = Math.min(y1, b); y2 = Math.max(y2, b) }
  for (const s of segs) {
    if (s[0] === 'Z') continue
    if (s[0] === 'C') { for (let i = 1; i <= 12; i++) see(mid(x, s[1], s[3], s[5], i / 12), mid(y, s[2], s[4], s[6], i / 12)); x = s[5]; y = s[6] } else { see(s[1], s[2]); x = s[1]; y = s[2] }
  }
  return x1 === Infinity ? { x: 0, y: 0, w: 0, h: 0 } : { x: x1, y: y1, w: x2 - x1, h: y2 - y1 }
}

/** Takes away points that hardly change a hand-drawn line. */
export function thin(pts: [number, number][], most = 1.2): [number, number][] {
  if (pts.length < 3) return pts
  const [a, b] = [pts[0], pts[pts.length - 1]], len = Math.hypot(b[0] - a[0], b[1] - a[1])
  let far = 0, at = 0
  for (let i = 1; i < pts.length - 1; i++) { const p = pts[i], d = len ? Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / len : Math.hypot(p[0] - a[0], p[1] - a[1]); if (d > far) { far = d; at = i } }
  return far <= most ? [a, b] : [...thin(pts.slice(0, at + 1), most).slice(0, -1), ...thin(pts.slice(at), most)]
}
