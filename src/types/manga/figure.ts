/** Manga people: ink, paper, printed dots, and one color. */
import { mix, shade } from '../../core/color.ts'
import { OWN, type Ctx, type Hero, type Mood, type Option } from '../../core/model.ts'
import { parts, person, type Paint, type Style } from '../../figure/figure.ts'
import { person as own } from '../../maker/rig.ts'
import { choice, color } from '../shared/parts.ts'
import { grey, INK, PAPER } from './grey.ts'

export { INK, PAPER }

const TONES = 'black:Black grey:Grey_dots white:White'
export const options = (): Option[] => [
  ...parts(),
  choice('skin', 'Skin', 'white:Paper light:Light_dots dark:Dark_dots'), choice('hairtone', 'Hair tone', TONES), choice('cloth', 'Clothes tone', TONES),
  color('spot', 'The one color', ['#df2a1f', '#f08a00', '#f2c200', '#1f9d55', '#1f6fdf', '#7a3fd0', '#e0408a', '#111012']),
]

export function style(c: Ctx): Style {
  const { sheet, look } = c, ink = c.c.ink ?? INK, paper = c.c.paper ?? PAPER, soft = sheet.tone(ink, 5, 1.1), spot = look.spot, dots = (step: number, r: number) => grey(sheet, step, r, ink, paper)
  const tone = (name: string): Paint => name === 'black' ? { base: ink, dark: mix(ink, '#ffffff', 0.12), lite: paper, edge: paper } : name === 'grey' ? { base: dots(5, 1.45), dark: dots(5, 2), lite: paper } : { base: paper, dark: soft, lite: 'none' }
  const skin: Paint = look.skin === 'dark' ? { base: dots(4, 1.05), dark: sheet.tone(ink, 4, 1.35), lite: paper } : look.skin === 'light' ? { base: dots(5, 0.85), dark: sheet.tone(ink, 5, 1.5), lite: paper } : { base: paper, dark: soft, lite: paper }
  return {
    ink, line: 4.2, thin: 2.6, skin, hair: tone(look.hairtone), main: tone(look.cloth), trim: { base: spot, dark: shade(spot, 0.34), lite: paper },
    iris: [ink, mix(ink, '#ffffff', 0.52)], white: '#ffffff', pupil: ink, bars: '#ffffff', chart: mix(ink, '#ffffff', 0.42), blush: '', mouth: ink, tongue: '#ffffff', badge: ['#ffffff', ink], font: 'dela',
    gap: look.hairtone === 'black' ? paper : undefined, seam: look.cloth === 'black' ? mix(ink, '#ffffff', 0.82) : ink,
  }
}

const base = { face: 'none', beard: 'none', head: 'none', neck: 'none', skin: 'white', hairtone: 'black', cloth: 'black', spot: '#df2a1f' }
export const heroes: Hero[] = [
  { id: 'rookie', name: 'The Rookie', ar: 'المبتدئ', role: 'First day, big dream', line: 'One day my name is in the contributors list!', look: { ...base, hair: 'messy', eyes: 'bright', face: 'patch', outfit: 'school' } },
  { id: 'rival', name: 'The Rival', ar: 'الغريم', role: 'Always one commit ahead', line: 'Your tests are slow.', look: { ...base, hair: 'spiky', hairtone: 'white', eyes: 'sharp', face: 'scar', outfit: 'school', neck: 'scarf' } },
  { id: 'reviewer', name: 'The Reviewer', ar: 'المراجع', role: 'Reads every line', line: 'I have one small comment.', look: { ...base, hair: 'bob', eyes: 'sharp', face: 'flash', outfit: 'blazer', cloth: 'grey' } },
  { id: 'strategist', name: 'The Strategist', ar: 'المخططة', role: 'Ten sprints ahead', line: 'I planned this three sprints ago.', look: { ...base, hair: 'hijab', eyes: 'sharp', outfit: 'cloak', cloth: 'white', spot: '#df2a1f' } },
  { id: 'sensei', name: 'The Sensei', ar: 'المعلم', role: 'Has seen every bug', line: 'Read the error message. Slowly.', look: { ...base, hair: 'bald', hairtone: 'white', eyes: 'closed', beard: 'long', outfit: 'robe', cloth: 'grey' } },
  { id: 'finalbug', name: 'The Final Bug', ar: 'الخطأ الأخير', role: 'Only appears in production', line: 'It works on your machine, does it?', look: { ...base, hair: 'parted', eyes: 'glow', head: 'horns', outfit: 'cloak' } },
]

export const figure = (c: Ctx, mood: Mood = 'cool'): string => (c.cfg.hero === OWN ? own(c, mood) : person(c, style(c), mood))
