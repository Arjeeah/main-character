/** Option lists used by more than one type. */
import type { Option } from '../../core/model.ts'

export const SKIN = ['#fde4d0', '#f3cda6', '#e3ac7c', '#cb8d5b', '#a96c41', '#8a5533', '#693f27', '#482a1b']
export const HAIR = ['#17120f', '#3b2117', '#6b3a1e', '#a5562a', '#d99a3d', '#f2d48a', '#b9bcc4', '#e84a6f', '#5c6cf0', '#27b7a4']
export const CLOTH = ['#1d2a50', '#e5352b', '#14a89f', '#ffd12e', '#f7961e', '#5a3a99', '#2bb3dd', '#93d343', '#ff7ab8', '#e9e4d6', '#17120f']

export const color = (id: string, name: string, swatches: string[]): Option => ({ id, name, kind: 'color', swatches })
/** `choice('head', 'Head', 'hood:Hood hijab:Hijab')`. Use _ for a space in a name. */
export const choice = (id: string, name: string, list: string): Option => ({
  id, name, kind: 'choice',
  choices: list.trim().split(/\s+/).map(x => { const [i, label] = x.split(':'); return { id: i, name: label.replace(/_/g, ' ') } }),
})
/** Small bar chart as one path: the weeks of the year, for glasses, screens and eyes. */
export function bars(values: number[], x: number, step: number, base: number, height: number, w: number): string {
  const top = Math.max(1, ...values), r = (v: number) => String(Math.round(v * 10) / 10)
  return values.map((v, i) => `M${r(x + i * step)} ${r(base)}v-${r(1.2 + height * Math.sqrt(v / top))}h${r(w)}V${r(base)}z`).join('')
}
