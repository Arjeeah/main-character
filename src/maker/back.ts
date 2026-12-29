/** Everything behind the body: capes, wings, signs of light. And everything around the neck. */
import { mix } from '../core/color.ts'
import { n } from '../core/svg.ts'
import { poly, rays, roundRect, type P } from '../core/pen.ts'
import { blend, lighter } from './kit.ts'
import type { Rig } from './rig.ts'

const bend = (a: P, b: P, c: P, t: number): P => [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * b[0] + t * t * c[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * b[1] + t * t * c[1]]
const between = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
/** The folds of a cape, from the body to the outer edge. Seven spaces, one for each day of the week. */
const FOLDS: [P, P, P][] = [
  [[60, 78], [84, 204], [58, 434]], [[68, 74], [122, 194], [98, 444]], [[76, 70], [156, 176], [144, 428]], [[84, 67], [188, 154], [190, 414]],
  [[92, 65], [216, 132], [234, 386]], [[100, 64], [240, 112], [274, 354]], [[108, 64], [262, 92], [312, 310]], [[116, 65], [284, 76], [346, 254]],
]
const fold = (i: number, t: number): P => bend(...FOLDS[i], t)
const run = (i: number, steps: number, back = false): P[] => Array.from({ length: steps + 1 }, (_, j) => fold(i, back ? 1 - j / steps : j / steps))

/** One side of a cape. With `year` every window in it is a day. */
function cape(r: Rig, year?: number[], top = 1): void {
  const edge = `${poly(run(7, 20)).slice(0, -1)}${FOLDS.slice(0, -1).map((_, i) => { const [x, y] = fold(7 - i, 1), [x2, y2] = fold(6 - i, 1); return `Q${n((x + x2) / 2 - 2)} ${n((y + y2) / 2 - 26)} ${n(x2)} ${n(y2)}` }).join('')}L${run(0, 10, true).map(q => q.map(n).join(' ')).join('L')}z`
  const tone = year ? r.tone(mix(r.look.suit, '#050508', 0.5), 'cloth') : r.t.cloth, folds = [0, 2, 4, 6].map(i => poly([...run(i, 10), ...run(i + 1, 10, true)])).join('')
  r.solid(edge, tone, {
    rim: 10, shadow: false, inside: () => {
      r.flat(folds, year ? lighter(tone.base, 0.06) : tone.dark)
      if (!year) return
      const weeks = Math.ceil(year.length / 7), cells = ['', '', '', '', ''], glow = r.t.glow.base
      year.forEach((v, i) => {
        const w = Math.floor(i / 7), d = i % 7, a = 0.12 + (w / weeks) * 0.8, b = a + (0.8 / weeks) * 0.68, level = v ? 1 + Math.min(3, Math.floor(4 * Math.sqrt(v / top))) : 0
        cells[level] += poly([between(fold(d, a), fold(d + 1, a), 0.15), between(fold(d, a), fold(d + 1, a), 0.85), between(fold(d, b), fold(d + 1, b), 0.85), between(fold(d, b), fold(d + 1, b), 0.15)])
      })
      const off = tone.line ? blend(tone.base, tone.line, 0.16) : blend(tone.base, glow, 0.09)
      ;[off, blend(tone.base, glow, 0.36), blend(tone.base, glow, 0.66), glow, lighter(glow, 0.45)].forEach((c, i) => r.flat(cells[i], c))
      r.flat(edge, r.sheet.fade([[0, tone.base, 0.4], [0.2, tone.base, 0], [0.62, tone.base, 0], [1, tone.base, 0.75]]))
    },
  })
}

/** Feathers in three rows, the long ones first. */
const wings = (r: Rig) => {
  const row = (count: number, from: number, to: number, long: number, short: number, wide: number, light: number) => {
    for (let i = count - 1; i >= 0; i--) {
      const t = i / (count - 1), a = ((from + (to - from) * t) * Math.PI) / 180, len = long + (short - long) * t, x = 70 + 70 * (1 - t) * 1.1, y = 92 - 66 * (1 - t), [ex, ey] = [x + Math.cos(a) * len, y + Math.sin(a) * len], [px, py] = [-Math.sin(a) * wide, Math.cos(a) * wide]
      r.solid(`M${n(x)} ${n(y)}C${n(x + Math.cos(a) * len * 0.4 - px)} ${n(y + Math.sin(a) * len * 0.4 - py)} ${n(ex - px * 0.9)} ${n(ey - py * 0.9)} ${n(ex)} ${n(ey)}C${n(ex + px * 0.7)} ${n(ey + py * 0.7)} ${n(x + Math.cos(a) * len * 0.4 + px)} ${n(y + Math.sin(a) * len * 0.4 + py)} ${n(x)} ${n(y)}z`, light ? { ...r.t.cloth, base: blend(r.t.cloth.base, r.t.cloth.lite, light) } : r.t.cloth, { rim: 5 })
    }
  }
  row(9, -52, 74, 216, 150, 19, 0); row(7, -46, 66, 138, 96, 17, 0.35); row(5, -36, 52, 80, 58, 15, 0.7)
}
const dragon = (r: Rig) => {
  r.solid('M58 108C100 30 150-40 214-104 226-60 262-20 318 8 288 30 276 60 284 98 258 88 236 100 226 134 206 116 180 120 164 152 144 136 118 138 96 164z', r.t.cloth, { inside: () => r.line('M214-104C216-20 222 60 226 134M214-104C196-20 176 70 164 152M214-104C240-40 262 30 284 98', 1.2) })
  r.solid('M54 116C94 30 140-44 206-112L216-100C158-34 112 44 78 128z', r.t.armor, { rim: 5 }); r.solid('M206-112C204-128 212-142 224-148 222-132 224-116 216-100z', r.t.white, { rim: 0 })
}
const jet = (r: Rig) => {
  const burn = r.sheet.anim('burn', '50%{transform:scaleY(1.25)}', '.5s ease-in-out infinite', false, 'transform-box:fill-box;transform-origin:50% 0')
  r.group({ class: burn }, () => { r.flat('M112 262H168C172 310 158 346 140 384 122 346 108 310 112 262z', '#ff8a2a'); r.flat('M122 262H158C160 296 152 320 140 346 128 320 120 296 122 262z', '#ffe27a') })
  r.solid('M100 40C102 4 120-18 140-26 160-18 178 4 180 40V236H100z', r.t.armor, { inside: () => { r.flat('M100 66H180V84H100z', r.t.cloth.base); r.line('M100 66H180M100 84H180M100 200H180', 1) } }); r.solid('M108 236H172L180 268H100z', r.t.metal)
}
const swords = (r: Rig) => r.put(0, 112, 1, 43, () => {
  r.solid('M-17-100H17V232L0 256-17 232z', r.t.armor, { rim: 5, inside: () => { r.line('M-17-60H17M-17 180H17', 1); r.flat('M-17 184H17V198H-17z', r.t.metal.base) } })
  r.solid('M-12-116V-220H12V-116z', r.t.cloth, { rim: 4, inside: () => r.line('M-12-206 12-188M-12-182 12-164M-12-158 12-140M12-206-12-188M12-182-12-164M12-158-12-140', 0.8) })
  r.solid('M-48-126C-30-114 30-114 48-126L44-104C28-94-28-94-44-104z', r.t.metal); r.solid('M-15-228a15 15 0 1 0 30 0 15 15 0 1 0-30 0z', r.t.metal)
})
const pack = (r: Rig) => { r.solid(roundRect(74, 34, 62, 190, 26), r.t.cloth, { inside: () => r.line('M74 100H136M96 100V124H116V100', 1) }) }

export const BEHIND_LIST = 'none:Nothing cape:Cape year:Cape_of_my_year wings:Wings dragon:Dragon_wings jet:Jet_pack swords:Two_swords pack:Backpack'
export function behind(r: Rig): void {
  const { behind: kind } = r.look, { days, best } = r.c.s
  if (kind === 'cape') r.both(() => cape(r))
  if (kind === 'year') { const half = Math.ceil(days.length / 14) * 7, top = Math.max(1, best.count); r.both(side => (side < 0 ? cape(r, days.slice(0, half), top) : cape(r, days.slice(half), top))) }
  if (kind === 'wings' || kind === 'dragon') r.both(side => { const flap = r.sheet.anim(side < 0 ? 'flapl' : 'flapr', '50%{transform:rotate(-3deg)}', '3.6s ease-in-out infinite', true, 'transform-origin:60px 100px'); r.group({ class: flap }, () => (kind === 'wings' ? wings : dragon)(r)) })
  if (kind === 'jet') r.both(() => jet(r))
  if (kind === 'swords') r.both(() => swords(r))
  if (kind === 'pack') r.both(() => pack(r))
}

const BRACE = 'M100-120C136-120 148-102 148-72 148-38 150-22 182-8 150 6 148 22 148 56 148 84 136 100 104 100'
export const SIGN_LIST = 'none:Nothing braces:Braces tags:Tags ring:Ring moon:Moon sun:Sun gear:Gear hex:Hexagon star:Star'
/** A sign of light behind the head. */
export function sign(r: Rig): void {
  const kind = r.look.sign, { t } = r, pulse = r.sheet.anim('glowing', '50%{opacity:.72}', '3.4s ease-in-out infinite', true), turn = r.sheet.anim('turning', 'to{transform:rotate(360deg)}', '60s linear infinite', true)
  const lamp = (d: string, w = 9) => r.group({ class: pulse, 'stroke-linecap': 'round' }, () => r.neon(d, t.glow, w))
  if (kind === 'braces') r.both(() => lamp(BRACE))
  if (kind === 'tags') { lamp('M-104-92-184-10-104 72M104-92 184-10 104 72'); }
  if (kind === 'ring') lamp('M-142-14a142 142 0 1 0 284 0 142 142 0 1 0-284 0z')
  if (kind === 'hex') lamp('M0-176 146-92V76L0 160-146 76V-92z')
  if (kind === 'star') lamp('M0-196 48-84 170-72 78 8 106 128 0 64-106 128-78 8-170-72-48-84z')
  if (kind === 'moon') { r.halo(0, -20, 240, 240, t.glow.base, 0.4); r.solid('M-150-20a150 150 0 1 0 300 0 150 150 0 1 0-300 0z', t.glow, { rim: 0, inside: () => { r.flat('M-108-60a26 26 0 1 0 52 0 26 26 0 1 0-52 0zM62-110a18 18 0 1 0 36 0 18 18 0 1 0-36 0zM88 20a22 22 0 1 0 44 0 22 22 0 1 0-44 0zM-128 34a14 14 0 1 0 28 0 14 14 0 1 0-28 0z', t.glow.dark, 0.55) } }) }
  if (kind === 'sun') { r.halo(0, -20, 250, 250, t.glow.base, 0.4); r.put(0, -20, 1, 0, () => r.group({ class: turn }, () => r.flat(rays(0, 0, 236, 16, 150), t.glow.base, 0.85))); r.solid('M-134-20a134 134 0 1 0 268 0 134 134 0 1 0-268 0z', t.glow, { rim: 0, shadow: false }) }
  if (kind === 'gear') r.put(0, -14, 1, 0, () => r.group({ class: turn }, () => r.solid(`${poly(Array.from({ length: 48 }, (_, i): P => { const a = ((i - 0.5) / 48) * Math.PI * 2, k = i % 4 < 2 ? 172 : 144; return [Math.cos(a) * k, Math.sin(a) * k] }))}M-104 0a104 104 0 1 0 208 0 104 104 0 1 0-208 0z`, t.metal, { fillRule: 'evenodd', rim: 0 })))
}

/** Behind the body, in front of the cape: ends that fly in the wind. */
export function tails(r: Rig): void {
  if (r.look.neck !== 'flow') return
  const { cloth } = r.t, low = 'M-30 116C-84 96-112 150-160 130-196 114-222 68-292 92-268 104-266 120-286 132-254 128-244 140-250 164-222 142-190 172-152 176-104 180-66 160-28 160z', up = 'M-26 92C-76 60-116 96-162 72-196 54-212 16-268 20-250 34-252 48-274 56-244 58-236 72-244 94-214 78-186 110-148 116-100 122-66 114-24 128z'
  const fly = (id: string, deg: number, time: string) => r.sheet.anim(id, `50%{transform:rotate(${deg}deg)}`, `${time} ease-in-out infinite`, true, 'transform-origin:-20px 110px')
  r.group({ class: fly('flya', 4, '3.8s') }, () => r.solid(up, { ...cloth, base: cloth.dark, dark: blend(cloth.dark, '#000000', 0.3) }, { rim: 6 }))
  r.group({ class: fly('flyb', -4, '3.1s') }, () => r.solid(low, cloth, { rim: 7, shadow: 'M-30 134C-84 116-112 168-160 148-196 132-222 86-280 104-268 112-268 122-286 132-254 128-244 140-250 164-222 142-190 172-152 176-104 180-66 160-28 160z' }))
}

export const NECK_LIST = 'none:Nothing scarf:Scarf flow:Flying_scarf collar:High_collar bandana:Bandana phones:Headphones chain:Chain medal:Medal amulet:Amulet'
export const collarBack = (r: Rig): void => { if (r.look.neck === 'collar') r.solid('M-60 104C-104 60-128 10-122-52-96-30-74-16-54 6L-40 70H40L54 6C74-16 96-30 122-52 128 10 104 60 60 104z', r.t.cloth, { rim: 10, inside: () => r.flat('M-54 100C-92 62-112 16-110-30-90-12-70 0-52 18L-36 80H36L52 18C70 0 90-12 110-30 112 16 92 62 54 100z', r.t.cloth.dark) }) }
export function neckwear(r: Rig): void {
  const { neck } = r.look, { cloth, metal, glow } = r.t
  if (neck === 'scarf' || neck === 'flow') r.solid('M-80 58C-64 104 64 104 80 58 102 72 106 100 88 114 52 138-52 138-88 114-106 100-102 72-80 58z', cloth, { shadow: 'M80 58C102 72 106 100 88 114 60 132 8 136-34 128 36 122 70 100 80 58z', inside: () => { r.flat('M-80 58C-84 68-84 76-78 86-68 98-48 106-24 110-56 98-72 82-76 68z', cloth.lite, 0.55); r.line('M-84 82C-54 116 44 118 82 84M-70 110C-34 126 28 126 60 112', 1.05) } })
  if (neck === 'collar') r.both(() => r.solid('M14 104C44 92 66 58 84 6 104 40 116 76 112 108 86 128 48 134 14 124z', cloth, { rim: 9 }))
  if (neck === 'bandana') { r.solid('M-72 66C-40 92 40 92 72 66L78 90C54 112 30 138 0 172-30 138-54 112-78 90z', cloth, { inside: () => { r.line('M-70 88C-36 108 36 108 70 88', 1); r.flat('M-6 124l6-8 6 8-6 8zM-30 112l5-7 5 7-5 7zM20 112l5-7 5 7-5 7z', cloth.lite) } }) }
  if (neck === 'phones') { r.solid('M-78 74C-60 124 60 124 78 74L92 84C74 146-74 146-92 84z', r.t.armor, { rim: 0 }); r.both(() => { r.solid(roundRect(64, 52, 42, 66, 18), r.t.armor); r.solid(roundRect(70, 62, 18, 46, 9), r.t.glow, { rim: 0 }) }) }
  if (neck === 'chain') { r.line('M-58 80C-46 150 46 150 58 80', 3.4, r.f.ink); r.line('M-58 80C-46 150 46 150 58 80', 1.9, r.t.glow.base); r.solid('M-13 130H13V158L0 170-13 158z', glow, { rim: 0 }) }
  if (neck === 'medal') { r.solid('M-52 80-10 146 10 146 52 80 36 74 0 126-36 74z', cloth, { rim: 0 }); r.solid('M-24 168a24 24 0 1 0 48 0 24 24 0 1 0-48 0z', glow, { rim: 0 }); r.flat('M0 154l4.400 9 9.800 1.200-7.200 6.800 1.900 9.800L0 176l-8.900 4.800 1.900-9.800-7.200-6.800 9.800-1.200z', glow.dark) }
  if (neck === 'amulet') { r.line('M-56 82C-40 128-16 140 0 144 16 140 40 128 56 82', 1.9, r.f.ink); r.line('M-56 82C-40 128-16 140 0 144 16 140 40 128 56 82', 0.8, metal.lite); r.halo(0, 162, 40, 40, glow.base, 0.7); r.solid('M0 138 18 158 0 188-18 158z', glow, { rim: 0, inside: () => r.flat('M0 138 6 158 0 188-18 158z', glow.lite, 0.8) }) }
}
