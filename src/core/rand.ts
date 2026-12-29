/** Random numbers that repeat: the same seed always draws the same picture, so files only change when the data does. */
export class Rand {
  private s: number
  constructor(seed: number | string) { this.s = typeof seed === 'number' ? seed : hash(seed) }
  next(): number {
    this.s = (this.s + 0x6d2b79f5) | 0
    let t = Math.imul(this.s ^ (this.s >>> 15), 1 | this.s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  between(a: number, b: number): number { return a + (b - a) * this.next() }
  int(a: number, b: number): number { return Math.floor(this.between(a, b + 1)) }
  pick<T>(list: readonly T[]): T { return list[Math.floor(this.next() * list.length)] }
  chance(p: number): boolean { return this.next() < p }
}

export function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}
