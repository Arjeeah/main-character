/** Anime people: flat color, soft shadows, bright eyes. */
import { mix, shade, tint } from '../../core/color.ts'
import { OWN, type Ctx, type Hero, type Mood, type Option } from '../../core/model.ts'
import { parts, person, type Paint, type Style } from '../../figure/figure.ts'
import { person as own } from '../../maker/rig.ts'
import { color } from '../shared/parts.ts'

const SKIN = ['#ffe7d6', '#fbd5b8', '#eebc94', '#d79a6c', '#b87a4e', '#925c39', '#6b4128', '#4a2c1c']
const HAIR = ['#2a2233', '#4a2f2a', '#7a4a32', '#c5793f', '#f0c35a', '#f3ead2', '#c9d0e2', '#ff8fa8', '#e2453c', '#5b74e8', '#38b6b0', '#8a63d8']
const EYES = ['#3f7fe0', '#22a6a1', '#4faa54', '#e2992b', '#c2502f', '#8a4fd0', '#e0508f', '#5a4a44']
const CLOTH = ['#2f3a63', '#f4f1ea', '#e85d4a', '#f2b33d', '#3fa796', '#6b58c9', '#8fb4e8', '#f29bb7', '#3b3540', '#7c9a5a']

export const options = (): Option[] => [
  ...parts(),
  color('skin', 'Skin', SKIN), color('hairc', 'Hair or hijab color', HAIR), color('eye', 'Eye color', EYES), color('main', 'Clothes color', CLOTH), color('trim', 'Second color', CLOTH),
]

export function style(c: Ctx): Style {
  const { look } = c, ink = '#2b1d3a', paint = (hex: string, t = 0.3): Paint => ({ base: hex, dark: mix(shade(hex, t * 0.55), '#4a2a7a', 0.2), lite: mix(hex, '#ffffff', 0.62) })
  return {
    ink, line: 3.4, thin: 2.2, skin: { base: look.skin, dark: mix(look.skin, '#b8406a', 0.3), lite: tint(look.skin, 0.5) }, hair: paint(look.hairc), main: paint(look.main), trim: paint(look.trim),
    iris: [mix(look.eye, '#1a1030', 0.62), tint(look.eye, 0.38)], white: '#ffffff', pupil: '#1d1230', bars: '#ffffff', chart: '#6fb4d8', blush: mix(look.skin, '#ff4a5e', 0.6), mouth: '#7a2436', tongue: '#ff8a8a',
    badge: ['#ffffff', ink], font: 'mincho', seam: mix(look.main, '#1a1030', 0.5),
  }
}

const base = { face: 'none', beard: 'none', head: 'none', neck: 'none', skin: '#ffe7d6' }
export const heroes: Hero[] = [
  { id: 'daydreamer', name: 'The Daydreamer', ar: 'الحالمة', role: 'Music on, world off', line: 'One more song, then I ship.', look: { ...base, hair: 'bob', hairc: '#ff8fa8', eyes: 'bright', eye: '#22a6a1', head: 'phones', outfit: 'hoodie', main: '#f4f1ea', trim: '#3fa796' } },
  { id: 'pilot', name: 'The Star Pilot', ar: 'طيار النجوم', role: 'Deploys past the clouds', line: 'All systems green. Going live.', look: { ...base, hair: 'swept', hairc: '#5b74e8', eyes: 'sharp', eye: '#e2992b', head: 'goggles', outfit: 'pilot', main: '#f4f1ea', trim: '#e85d4a', skin: '#fbd5b8' } },
  { id: 'mage', name: 'The Code Mage', ar: 'ساحرة الشيفرة', role: 'Spells in TypeScript', line: 'Every spell is just a function.', look: { ...base, hair: 'long', hairc: '#8a63d8', eyes: 'bright', eye: '#e0508f', head: 'witch', outfit: 'cloak', main: '#2f3a63', trim: '#f2b33d' } },
  { id: 'quiet', name: 'The Quiet One', ar: 'الهادئ', role: 'Says little, ships a lot', line: '...merged.', look: { ...base, hair: 'swept', hairc: '#c9d0e2', eyes: 'sleepy', eye: '#3f7fe0', neck: 'scarf', outfit: 'blazer', main: '#2f3a63', trim: '#e85d4a' } },
  { id: 'sunrise', name: 'The Sunrise', ar: 'الشروق', role: 'New day, clean branch', line: 'Good morning! What do we build?', look: { ...base, hair: 'hijab', hairc: '#f2b33d', eyes: 'bright', eye: '#c2502f', outfit: 'blazer', main: '#3fa796', trim: '#e85d4a', skin: '#eebc94' } },
  { id: 'spark', name: 'The Spark', ar: 'الشرارة', role: 'Never says never', line: 'I am not done yet!', look: { ...base, hair: 'spiky', hairc: '#e2453c', eyes: 'sharp', eye: '#4faa54', head: 'band', face: 'patch', outfit: 'robe', main: '#f2b33d', trim: '#2f3a63', skin: '#d79a6c' } },
]

export const figure = (c: Ctx, mood: Mood = 'cool'): string => (c.cfg.hero === OWN ? own(c, mood) : person(c, style(c), mood))
