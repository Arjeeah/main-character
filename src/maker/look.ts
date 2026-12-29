/** Everything that can be changed on a character of your own, in groups. The studio builds its controls from this list. */
import type { Option } from '../core/model.ts'
import { CLOTH, choice, color, HAIR, SKIN } from '../types/shared/parts.ts'
import { BEHIND_LIST, NECK_LIST, SIGN_LIST } from './back.ts'
import { OUTFIT_LIST } from './body.ts'
import { BROW_LIST, EYE_LIST, GLASSES_LIST, LASH_LIST } from './eyes.ts'
import { FACE_LIST, MARK_LIST, NOSE_LIST, WHO_LIST } from './face.ts'
import { BACK_LIST, HAIR_LIST } from './hair.ts'
import { HAT_LIST } from './hats.ts'
import { EFFECT_LIST } from './magic.ts'
import { BEARD_LIST, MASK_LIST, MOUTH_LIST } from './mouth.ts'
import { FRIEND_LIST, HOLD_LIST } from './things.ts'

export interface Group { id: string; name: string; options: Option[] }
/** A slider. */
const range = (id: string, name: string, min: number, max: number, step = 1): Option => ({ id, name, kind: 'range', min, max, step })

const WILD = ['#8fd36a', '#6fb7ff', '#b79cff', '#ff9ac0', '#f3a34a', '#d8dbe4', '#4a4d5e', '#17171d'], GLOW = ['#ffc53d', '#ff5a3c', '#ff3d8a', '#b86bff', '#4f8dff', '#2fd6e0', '#4ee28a', '#c8f542', '#ffffff']
const BODY = ['#17181e', '#1d2a50', '#5a3a99', '#8f2a22', '#e5352b', '#f7961e', '#ffd12e', '#3f9a55', '#14a89f', '#2bb3dd', '#ff7ab8', '#e9e4d6', '#ffffff'], METAL = ['#8d93a6', '#434754', '#d3d8e2', '#d9a83a', '#b06a3b', '#7fd0c8']

export const GROUPS: Group[] = [
  { id: 'who', name: 'Who', options: [choice('who', 'Who is it?', WHO_LIST), color('skin', 'Skin or fur', [...SKIN, ...WILD]), range('headsize', 'Head size', 75, 130), range('headwide', 'Head width', 85, 118), range('tilt', 'Tilt of the head', -14, 14), range('shoulders', 'Shoulders', 78, 118)] },
  { id: 'face', name: 'Face', options: [choice('face', 'Shape of the face', FACE_LIST), range('jaw', 'Jaw', -12, 14), range('chin', 'Chin', -10, 18), choice('ears', 'Ears', 'normal:Normal elf:Elf none:None'), range('earsize', 'Ear size', 60, 160), choice('nose', 'Nose', NOSE_LIST), range('nosesize', 'Nose size', 60, 170), range('nosey', 'Nose height', -12, 12), choice('marks', 'On the skin', MARK_LIST)] },
  { id: 'eyes', name: 'Eyes', options: [choice('eyes', 'Eyes', EYE_LIST), color('eye', 'Eye color', ['#3f7fe0', '#22a6a1', '#4faa54', '#e2992b', '#c2502f', '#8a4fd0', '#e0508f', '#5a4a44', '#17120f']), range('eyesize', 'Eye size', 70, 140), range('eyegap', 'Space between the eyes', -9, 12), range('eyey', 'Eye height', -14, 14), range('eyetilt', 'Eye tilt', -16, 16), choice('lashes', 'Lashes', LASH_LIST), choice('brows', 'Eyebrows', BROW_LIST), range('browy', 'Eyebrow height', -8, 14), range('browtilt', 'Eyebrow tilt', -18, 22), range('browfat', 'Eyebrow weight', 50, 190), choice('glasses', 'Over the eyes', GLASSES_LIST)] },
  { id: 'mouth', name: 'Mouth', options: [choice('mouth', 'Mouth', MOUTH_LIST), range('mouthw', 'Mouth width', 60, 150), range('mouthy', 'Mouth height', -10, 12), choice('beard', 'Beard', BEARD_LIST), choice('mask', 'Over the mouth', MASK_LIST)] },
  { id: 'hair', name: 'Hair', options: [choice('hair', 'Hair', HAIR_LIST), choice('back', 'Hair at the back', BACK_LIST), color('hairc', 'Hair color', HAIR), color('tips', 'Color of the ends', [...HAIR, '#ffffff', '#ff5a3c']), range('hairsize', 'Hair size', 88, 122)] },
  { id: 'hat', name: 'Hat', options: [choice('hat', 'On the head', HAT_LIST), color('hatc', 'Color', CLOTH)] },
  { id: 'clothes', name: 'Clothes', options: [choice('outfit', 'Clothes', OUTFIT_LIST), color('suit', 'Main color', BODY), color('armor', 'Second color', BODY), color('metal', 'Metal', METAL), choice('pattern', 'Pattern', 'plain:Plain stripes:Stripes pin:Thin_stripes dots:Dots checks:Checks zigzag:Zigzag stars:Stars camo:Camouflage circuit:Circuit code:Code'), choice('neck', 'Around the neck', NECK_LIST), color('cloth', 'Scarf, cape and trim', BODY), choice('badge', 'Badge with your letters', 'none:None light:Light letters:Letters circle:Circle shield:Shield diamond:Diamond hex:Hexagon star:Star heart:Heart')] },
  { id: 'arms', name: 'Arms', options: [choice('arms', 'Arms', 'down:Down crossed:Crossed hips:On_the_hips think:Thinking fist:Fist_up wave:Waving'), choice('hands', 'Hands', 'bare:Bare gloves:Gloves gauntlets:Gauntlets wraps:Bandages'), choice('hold', 'In the hand', HOLD_LIST)] },
  { id: 'magic', name: 'Magic', options: [choice('behind', 'On the back', BEHIND_LIST), choice('sign', 'Sign behind the head', SIGN_LIST), color('glow', 'Color of the light', GLOW), choice('effect', 'In the air', EFFECT_LIST), choice('friend', 'Friend', FRIEND_LIST), color('friendc', 'Color of the friend', ['#e8b46a', '#f3a34a', '#d8dbe4', '#4a4d5e', '#17171d', '#8fd36a', '#6fb7ff', '#b79cff', '#ff9ac0'])] },
  { id: 'light', name: 'Light', options: [choice('light', 'Light on the edges', 'none:None left:From_the_left right:From_the_right both:From_both_sides'), color('lighta', 'Left light', GLOW), color('lightb', 'Right light', GLOW), range('line', 'Outline', 40, 170)] },
]
export const OWN_OPTIONS: Option[] = GROUPS.flatMap(x => x.options)

/** From zero: a plain person who waits for your ideas. */
export const BLANK: Record<string, string> = {
  who: 'human', skin: '#f3cda6', headsize: '100', headwide: '100', tilt: '0', shoulders: '100',
  face: 'oval', jaw: '0', chin: '0', ears: 'normal', earsize: '100', nose: 'line', nosesize: '100', nosey: '0', marks: 'none',
  eyes: 'bright', eye: '#5a4a44', eyesize: '100', eyegap: '0', eyey: '0', eyetilt: '0', lashes: 'none', brows: 'normal', browy: '0', browtilt: '0', browfat: '100', glasses: 'none',
  mouth: 'calm', mouthw: '100', mouthy: '0', beard: 'none', mask: 'none',
  hair: 'none', back: 'own', hairc: '#3b2117', tips: '#3b2117', hairsize: '100', hat: 'none', hatc: '#e5352b',
  outfit: 'plain', suit: '#e9e4d6', armor: '#1d2a50', metal: '#8d93a6', pattern: 'plain', neck: 'none', cloth: '#e5352b', badge: 'none',
  arms: 'down', hands: 'bare', hold: 'none', behind: 'none', sign: 'none', glow: '#ffc53d', effect: 'none', friend: 'none', friendc: '#e8b46a',
  light: 'none', lighta: '#ff5a3c', lightb: '#ffc53d', line: '100',
}
/** The first character: made for the author of this library. */
export const DARK_MODE: Record<string, string> = {
  ...BLANK, who: 'shadow', eyes: 'blaze', hat: 'hood', hatc: '#23252e', mask: 'wrap', cloth: '#cf2230', outfit: 'hero', suit: '#191a20', armor: '#434754', metal: '#8d93a6', neck: 'flow', badge: 'light',
  arms: 'crossed', hands: 'gauntlets', behind: 'year', sign: 'braces', glow: '#ffb52e', light: 'both', lighta: '#ff4a3d', lightb: '#ffc53d',
}
