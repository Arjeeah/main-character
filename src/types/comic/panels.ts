/** How the comic type draws every panel. */
import { circle, ellipse, g, move, n, path, rect } from '../../core/svg.ts'
import { dot, focus, rays, roundRect, type P } from '../../core/pen.ts'
import { against, mix, readable, shade, tint } from '../../core/color.ts'
import { block, capHeight, fit, isRtl, measure, reach, write, writeBlock } from '../../core/letter.ts'
import { counted, num, scoreOf, scoresOf, type Art, type Ctx, type Link, type Project, type TypeDef, wordFor } from '../../core/model.ts'
import { icon, iconColor, iconName, ICONS } from '../shared/icons.ts'
import { spoken } from '../shared/text.ts'
import { rise } from '../../maker/rig.ts'
import { emblem, figure } from './figure.ts'
import { balloon, beams, boom, caption, frame, INK, light, masthead, up } from './kit.ts'
import { street } from './street.ts'

/** Turns a slanted box into points. The numbers are the slants of the right and left sides. */
const cell = (x0: number, y0: number, x1: number, y1: number, left = 0, right = 0): P[] => [[x0 + left, y0], [x1 + right, y0], [x1 - right, y1], [x0 - left, y1]]
const hero = (c: Ctx, x: number, y: number, scale: number, mood: Parameters<typeof figure>[1] = 'cool') => g({ transform: move(x - 200 * scale, y, scale) }, figure(c, mood))
const month = (c: Ctx) => `${c.words.months[Number(c.s.today.slice(5, 7)) - 1]} ${c.s.today.slice(0, 4)}`

function cover(c: Ctx): Art {
  const { phone, s, cfg, words, sheet } = c, k = c.c, W = c.w, wet = c.panel.scene === 'rain', H = wet ? (phone ? 772 : 500) : phone ? 640 : 440
  const pts: P[] = phone ? [[9, 9], [431, 9], [431, H - 20], [9, H - 9]] : [[9, 9], [871, 9], [871, H - 24], [9, H - 9]]
  const hx = phone ? 226 : wet ? 664 : 672, top0 = wet ? (phone ? 262 : 30) : phone ? 172 : -2, z0 = wet ? 1.08 : phone ? 1.02 : 1, cols = phone ? 16 : 31, rows = Math.max(1, Math.ceil(s.days.length / cols)), px = (W - 18) / cols, py = (H - 14) / rows, top = Math.max(1, s.best.count)
  const days = s.days.map((v, i) => { const row = Math.floor(i / cols); return dot(9 + ((i % cols) + 0.25 + 0.5 * (row % 2)) * px, 9 + (row + 0.5) * py, 1.4 + Math.min(px, py) * 0.52 * Math.sqrt(v / top)) }).join('')
  const box = (x: number, y: number, z: number) => g({ transform: move(x, y, z) }, rect(4, 4, 84, 116, { fill: INK }), rect(0, 0, 84, 116, { fill: '#fff', stroke: INK, 'stroke-width': 3 }), rect(0, 0, 84, 26, { fill: k.hot, stroke: INK, 'stroke-width': 3 }),
    ...([[up(words.issue), 17, 19, readable(k.hot)], [String(s.issue), 34, 63, INK], [up(month(c)), 14, 84, INK], [`★ ${num(s.stars)}`, 16, 106, against(k.hot, '#ffffff', 4)]] as const).map(([t, size, y0, ink]) => write(sheet, t, { font: 'anton', size: fit(t, 'anton', size, 72), x: 42, y: y0, anchor: 'middle', fill: ink })))
  const kicker = (x: number, y: number, size: number, most: number) => {
    const text = up(cfg.tagline || words.tagline), z = fit(text, 'anton', size, most), w = measure(text, 'anton', z, 30) + 26, h = z * 1.42
    return g({ transform: move(x, y, 1, -3) }, path(`M0 0H${n(w + 9)}L${n(w - 3)} ${n(h)}H0z`, { fill: k.dark, stroke: INK, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }), write(sheet, text, { font: 'anton', size: z, x: 13, y: h / 2 + capHeight('anton', z) / 2, fill: readable(k.dark) === '#ffffff' ? k.sun : INK, track: 30 }))
  }
  const big = `${counted(s.total, words.contributions)}`, small = c.panel.note || words.coverNote(s, c.panel.scene)
  const note = (x: number, y: number, max: number) => {
    const z = fit(up(big), 'kalam', 29, max - 30), b = block(up(small), 'kalam', 19, max - 30, 2, 0.75), w = Math.max(measure(up(big), 'kalam', z), b.w) + 30, h = 26 + capHeight('kalam', z) + 14 + b.h
    const rtl = b.rtl
    return g({ transform: move(x, y - h) }, rect(4, 4, w, h, { fill: INK }), rect(0, 0, w, h, { fill: k.note, stroke: INK, 'stroke-width': 3 }), write(sheet, up(big), { font: 'kalam', size: z, x: rtl ? w - 15 : 15, y: 13 + capHeight('kalam', z), anchor: rtl ? 'end' : 'start', fill: INK }), writeBlock(sheet, b, 15, 27 + capHeight('kalam', z), { box: w - 30, fill: INK }))
  }
  const cloth = c.look.cloth, flies = !phone && (c.look.neck === 'scarf' || c.look.neck === 'cape')
  const a = 'M676 226C620 196 590 262 536 232S452 178 404 214L388 200 396 236 380 262 412 254C462 222 488 286 548 274S628 236 680 268z', b = 'M676 226C620 214 586 240 536 250S456 212 404 194L392 176 394 214 372 236 408 234C458 250 492 288 548 290S626 256 680 268z'
  const fly = sheet.anim('fly', `50%{d:path("${b}")}`, '3.2s ease-in-out infinite')
  const burst = c.panel.burst?.trim(), night = wet ? street(c, W, H, hx, { free: 163 + measure(up(cfg.tagline || words.tagline), 'anton', fit(up(cfg.tagline || words.tagline), 'anton', 30, 400), 30), light: !!c.look.halo, cape: flies || !!c.look.wind }) : null
  const words2 = burst ? burst.split(/\s+/) : []
  const shout = burst ? boom(c, words2[0], phone ? 84 : 476, phone ? 392 : 330, phone ? 78 : 88, { sub: words2.slice(1).join(' ') || undefined, star: '#fff', fill: '#fff', ink: k.hot, turn: -7 }) : ''
  return {
    h: H, alt: spoken(cfg.name, cfg.tagline || words.tagline, big, small, burst),
    body: frame(c, pts, k.bg,
      ...(night ? [night.back, night.rain[0]] : [beams(c, rays(0, 0, 900, 22), hx, phone ? 340 : 170, k.beam), path(days, { fill: k.dot })]),
      flies ? g({ transform: wet && move(hx - 672 * z0, top0 + 2 * z0, z0) }, path(a, { fill: cloth, stroke: INK, 'stroke-width': 5, 'stroke-linejoin': 'round', class: fly })) : '',
      hero(c, hx, top0 - rise(cfg, top0 + 148 * z0, z0), z0), ...(night ? [night.crowd, night.rain[1]] : []),
      phone ? '' : masthead(c, cfg.name, 128, 86, 430, 136, burst ? 16 : 44), kicker(phone ? 118 : 128, phone ? 30 : 38, phone ? 25 : 30, phone ? 270 : 400),
      phone ? masthead(c, cfg.name, 118, 78, 290, 98, 14) : '', box(26, 26, phone ? 0.94 : 1), shout, note(26, H - 28, phone ? 388 : 420)),
  }
}

/** The hero from behind, typing at night. */
function desk(c: Ctx, x: number, y: number, w: number, h: number): string {
  const k = c.c, { main, cloth, head, hair, suit } = c.look, cx = x + w / 2 + 14, cover = head === 'hood' || head === 'hijab' || head === 'cap' || head === 'helmet' ? main : head === 'bald' ? c.look.skin : hair, b = y + h
  const lap = c.sheet.anim('lap', '0%,40%,46%,100%{opacity:1}43%,70%{opacity:.8}', '3.4s steps(1) infinite')
  const town = c.rnd
  let line = `M${x} ${b - 60}`, lights = ''
  for (let q = x; q < x + w; q += 26) { const t = town.between(24, 74); line += `V${n(b - 60 - t)}h26`; if (town.chance(0.7)) lights += `M${n(q + 8)} ${n(b - 60 - t + 12)}h5v6h-5z`; if (town.chance(0.4)) lights += `M${n(q + 16)} ${n(b - 60 - t + 26)}h5v6h-5z` }
  const code = [0, 1, 2, 3, 4, 5].map(i => `M${n(cx - 68 + (i % 3) * 8)} ${n(b - 128 + i * 11)}h${[30, 18, 26, 12, 24, 20][i]}M${n(cx + 40 + (i % 2) * 6)} ${n(b - 128 + i * 11)}h${[18, 24, 12, 22, 10, 16][i]}`).join('')
  return rect(x, y, w, h, { fill: k.dark }) + rect(x, y, w, h, { fill: c.sheet.tone(tint(k.dark, 0.4), 9, 1.6), opacity: 0.5 }) + circle(x + w - 48, b - 170, 27, { fill: k.sun, stroke: INK, 'stroke-width': 4 }) + path(`${line}V${b}H${x}z`, { fill: shade(k.dark, 0.5) }) + path(lights, { fill: k.sun })
    + g({ class: lap }, ellipse(cx, b - 90, 128, 78, { fill: c.sheet.glow([[0, '#d9fbff'], [0.5, '#7fe3f2', 0.55], [1, '#7fe3f2', 0]]), opacity: 0.8 }))
    + rect(x, b - 32, w, 40, { fill: '#7c4a24', stroke: INK, 'stroke-width': 4 }) + path(roundRect(cx - 84, b - 144, 168, 114, 7), { fill: '#c9f6fb', stroke: INK, 'stroke-width': 5 }) + path(code, { fill: 'none', stroke: '#0f8f9b', 'stroke-width': 5, 'stroke-linecap': 'round' })
    + g({ stroke: INK, 'stroke-width': 5, 'stroke-linejoin': 'round' }, path(`M${n(cx - 84)} ${b + 8}C${n(cx - 80)} ${b - 22} ${n(cx - 58)} ${b - 32} ${n(cx - 28)} ${b - 38}H${n(cx + 32)}C${n(cx + 62)} ${b - 32} ${n(cx + 84)} ${b - 22} ${n(cx + 88)} ${b + 8}z`, { fill: suit }), path(`M${n(cx - 30)} ${b - 34}C${n(cx - 46)} ${b - 76} ${n(cx - 40)} ${b - 108} ${n(cx - 12)} ${b - 122} ${cx} ${b - 128} ${n(cx + 14)} ${b - 126} ${n(cx + 24)} ${b - 120} ${n(cx + 52)} ${b - 104} ${n(cx + 52)} ${b - 74} ${n(cx + 36)} ${b - 34}z`, { fill: cover }), path(`M${n(cx - 38)} ${b - 42}C${n(cx - 10)} ${b - 26} ${n(cx + 22)} ${b - 26} ${n(cx + 46)} ${b - 42} ${n(cx + 54)} ${b - 28} ${n(cx + 48)} ${b - 16} ${n(cx + 38)} ${b - 12} ${n(cx + 12)} ${b - 2} ${n(cx - 14)} ${b - 2} ${n(cx - 34)} ${b - 12} ${n(cx - 44)} ${b - 18} ${n(cx - 46)} ${b - 28} ${n(cx - 38)} ${b - 42}z`, { fill: cloth }))
}

function story(c: Ctx): Art {
  const { phone, s } = c, k = c.c, own = (c.panel.lines ?? []).map(l => l.trim()).filter(Boolean), lines = (own.length ? own : c.words.story(c.profile, s)).slice(0, 3), tall = 62, H = phone ? 246 * lines.length + 8 + tall : 340
  const kinds = ['meet', 'desk', 'close'] as const
  const boxes: P[][] = phone ? lines.map((_, i) => { const y0 = 9 + i * 246 + (i ? tall : 0), y1 = 240 + i * 246 + tall, a = i ? 6 : 0, b = i < lines.length - 1 ? 6 : 0; return [[9, y0 + a], [431, y0 - a], [431, y1 - b], [9, y1 + b]] })
    : lines.length === 1 ? [cell(9, 9, 871, 331)] : lines.length === 2 ? [[[9, 9], [470, 9], [440, 331], [9, 331]], [[484, 9], [871, 9], [871, 331], [454, 331]]]
      : [[[9, 9], [372, 9], [344, 331], [9, 331]], [[386, 9], [624, 9], [636, 331], [358, 331]], [[638, 9], [871, 9], [871, 331], [650, 331]]]
  const body = lines.map((text, i) => {
    const p = boxes[i], xs = p.map(q => q[0]), ys = p.map(q => q[1]), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y, kind = kinds[i]
    if (kind === 'meet') {
      const side = lines.length < 3 && !phone, hx = side ? x + w * 0.74 : x + w * (phone ? 0.5 : 0.48), tx = side ? x + w * 0.32 : hx, max = w * (side ? 0.42 : phone ? 0.7 : 0.62), size = 21, z = side ? 0.86 : 0.8
      const b = balloon(c, text, tx, 0, { size, max, lines: 5 }), ty = side ? y + Math.max(b.h / 2 + 14, h * 0.42) : y + 12 + b.h / 2, hy = side ? y + h * 0.06 : ty + b.h / 2 - 8 - 18 * z
      return frame(c, p, k.cool, rect(x, y, w, h, { fill: c.sheet.tone('#ffffff', 14, 3.4), opacity: 0.35 }), hero(c, hx, hy, z, 'happy'), balloon(c, text, tx, ty, { size, max, lines: 5, to: side ? [hx - 62, hy + 178 * z] : [hx + 34, hy + 62 * z] }).svg)
    }
    if (kind === 'desk') { const t = caption(c, text, 0, 0, { size: 20, max: w * 0.74, lines: 3 }); return frame(c, p, k.dark, desk(c, x, y, w, h), caption(c, text, x + (w - t.w) / 2 - (phone ? w * 0.08 : 0), y + 16, { size: 20, max: w * 0.74, lines: 3, turn: -1.5 }).svg) }
    const z = 1.62, t = caption(c, text, 0, 0, { size: 21, max: w * 0.76, lines: 3 }), beam = focus(x + w / 2, y + h * 0.4, w * 0.3, h * 0.3, w + h, Array.from({ length: 46 }, () => c.rnd.next()), c.rnd, 2.4)
    return frame(c, p, k.hot, path(beam, { fill: k.sun }), hero(c, x + w / 2, y + h * 0.42 - 148 * z, z, 'fired'), caption(c, text, x + (w - t.w) / 2, y + h - t.h - 20, { size: 21, max: w * 0.76, lines: 3, turn: 1.5, fill: '#fff' }).svg)
  })
  return { h: H, body: body.join(''), alt: spoken(...lines) }
}

function powers(c: Ctx): Art {
  const { phone, sheet } = c, k = c.c, list = (c.panel.skills?.length ? c.panel.skills : c.profile.skills).slice(0, 8), title = c.panel.title || c.words.powers, W = c.w
  const two = !phone && list.length > 4, rows = two ? Math.ceil(list.length / 2) : list.length, H = Math.max(phone ? 176 : 292, 104 + rows * 54), top = Math.max(1, ...list.map(x => x.share)), room = phone ? 290 : two ? 178 : 400, gapY = phone ? 54 : Math.min(62, (H - 104) / Math.max(1, rows))
  const inks = [k.hot, k.sun, k.leaf, k.pink, k.pop, '#fff', k.hot, k.sun]
  const pts: P[] = phone ? [[9, 9], [431, 9], [431, H - 14], [9, H - 6]] : [[9, 14], [871, 9], [871, H - 9], [9, H - 16]]
  const bolt = 'M70 0-14 128H34L2 246 116 96H62L98 0z', bx = W - (phone ? 124 : 400)
  const bars = list.map((x, i) => {
    const col = two ? i % 2 : 0, row = two ? Math.floor(i / 2) : i, bx0 = 40 + col * 262, y = 84 + row * gapY, w = Math.max(12, (room * x.share) / top), label = up(x.name)
    return g({ transform: `translate(${bx0} ${y + 20}) skewX(-12)` }, rect(9, 5, w, 22, { fill: INK }), rect(4, 0, w, 22, { fill: inks[i], stroke: INK, 'stroke-width': 3.5 }), path(`M9 6h${n(Math.max(w - 10, 2))}`, { stroke: '#fff', 'stroke-width': 3, opacity: 0.65 }))
      + write(sheet, label, { font: 'kalam', size: fit(label, 'kalam', 20, 220), x: bx0, y: y + 13, fill: '#fff', stroke: INK, width: 5 }) + write(sheet, `${Math.round(x.share)}%`, { font: 'kalam', size: 20, x: bx0 + 14 + w, y: y + 39, fill: '#fff', stroke: INK, width: 5 })
  })
  return {
    h: H, alt: list.length ? `${title}: ${list.map(x => `${x.name} ${Math.round(x.share)}%`).join(', ')}` : c.words.noPowers,
    body: frame(c, pts, k.cool, rect(0, 0, W, H, { fill: sheet.tone('#ffffff', 13, 3.4), mask: sheet.mask(rect(0, 0, W, H, { fill: sheet.fade([[0.3, '#fff', 0], [1, '#fff']], 0, 0, 1, 0.5) })), opacity: 0.7 }),
      g({ transform: phone ? move(bx, H - 236, 0.86, 8) : move(bx, H / 2 - 130, 1.1, 8), 'stroke-linejoin': 'round' }, path(bolt, { fill: INK, transform: 'translate(6 6)' }), path(bolt, { fill: k.sun, stroke: INK, 'stroke-width': 5 })),
      phone ? '' : hero({ ...c, look: { ...c.look, pose: 'fist' } }, W - 186, H - 332 * 0.95, 0.95, 'fired'), ...(list.length ? bars : [balloon(c, c.words.noPowers, phone ? W * 0.44 : 300, phone ? 104 : 178, { size: phone ? 19 : 23, max: phone ? 230 : 330, lines: 3, to: phone ? undefined : [W - 270, 176] }).svg]), caption(c, title, 26, 24, { size: 24, fill: k.sun, turn: -2 }).svg),
  }
}

function gear(c: Ctx): Art {
  const { phone, sheet } = c, k = c.c, W = c.w, list = (c.panel.tools ?? []).slice(0, 24), title = c.panel.title || c.words.gear, rows = Math.max(1, Math.ceil(list.length / (phone ? 4 : 8))), per = Math.max(1, Math.ceil(list.length / rows)), slot = Math.min(phone ? 104 : 140, (W - 44) / per), size = phone ? 74 : 80, H = 86 + rows * (size + 46) + 12
  const pts: P[] = phone ? [[9, 14], [431, 9], [431, H - 9], [9, H - 14]] : [[9, 9], [871, 16], [871, H - 16], [9, H - 9]], fills = ['#ffffff', k.sun, '#ffffff', k.leaf, '#ffffff', k.pink]
  const wob = sheet.anim('wob', '50%{transform:rotate(2.4deg)}', '3s ease-in-out infinite', false, 'transform-box:fill-box;transform-origin:center')
  return {
    h: H, alt: `${title}: ${list.map(iconName).join(', ')}`,
    body: frame(c, pts, k.pop, path(rays(W / 2, H / 2, W, 26), { fill: tint(k.pop, 0.1) }), ...list.map((id, i) => {
      const row = Math.floor(i / per), left = row === rows - 1 ? list.length - row * per : per, x = W / 2 + ((i % per) - (left - 1) / 2) * slot, y = 82 + row * (size + 46) + size / 2, fill = fills[(i + row) % fills.length], name = up(iconName(id)), r = size / 2
      return g({ transform: move(x, y, 1, [-4, 3, -2, 4, 0, -3][i % 6]) }, g({ class: i % 3 === 0 ? wob : '' }, path(roundRect(-r + 4, -r + 5, size, size, 16), { fill: INK }), path(roundRect(-r, -r, size, size, 16), { fill, stroke: INK, 'stroke-width': 4 }), ICONS[id] ? icon(id, -r * 0.56, -r * 0.56, size * 0.56, iconColor(id, fill)) : write(sheet, name.slice(0, 3), { font: 'anton', size: 30, x: 0, y: 12, anchor: 'middle', fill: readable(fill, INK) })))
        + write(sheet, name, { font: 'kalam', size: fit(name, 'kalam', phone ? 16 : 17, slot - 8), x, y: y + r + 24, anchor: 'middle', fill: '#fff', stroke: INK, width: 5 })
    }), caption(c, title, 26, 22, { size: 24, fill: k.sun, turn: 1.5 }).svg),
  }
}

function year(c: Ctx): Art {
  const { phone, s, sheet, rnd } = c, k = c.c, W = c.w, H = phone ? 430 : 400, base = H - 56, margin = phone ? 28 : 36, step = (W - 2 * margin) / Math.max(1, s.weeks.length), star = s.total ? s.bestWeekAt : Math.round(s.weeks.length * 0.66), tall = (phone ? 178 : 214), top = Math.max(1, s.bestWeek), most = Math.max(1, s.best.count)
  const night = k.night ?? k.dark, tones = [mix(night, '#000000', 0.28), mix(night, '#000000', 0.5)], layers = ['', ''], lights = ['', '']
  let roof: P = [W / 2, base - 40], day = 0
  // Every building is a week. It has seven floors, one for each day, and a floor is lit when that day had work.
  s.weeks.forEach((v, i) => {
    const count = i === 0 ? s.days.length - (s.weeks.length - 1) * 7 : 7, days = s.days.slice(day, day + Math.max(1, count)); day += Math.max(1, count)
    const h = 26 + tall * Math.sqrt(v / top), w = step * rnd.between(0.96, 1.22), x = margin + i * step + (step - w) / 2, y = base - h, layer = i % 2
    let d = `M${n(x)} ${n(base + 4)}V${n(y)}`
    const kind = i === star ? 3 : rnd.int(0, 3)
    if (kind === 1) d += `h${n(w * 0.2)}v${n(-rnd.between(6, 12))}h${n(w * 0.6)}V${n(y)}h${n(w * 0.2)}`
    else if (kind === 2 && h > 60) d += `h${n(w * 0.45)}v${n(-rnd.between(10, 20))}h${n(w * 0.1)}V${n(y)}h${n(w * 0.45)}`
    else d += `h${n(w)}`
    layers[layer] += `${d}V${n(base + 4)}z`
    if (i === star) roof = [x + w / 2, y]
    const rows = Math.max(3, Math.floor((h - 10) / 9.5)), cols = phone ? 2 : 3, gap = (w - 4) / cols, ww = Math.min(4.4, gap * 0.62)
    for (let r = 0; r < rows; r++) { const n0 = days[Math.min(days.length - 1, Math.floor((r / rows) * days.length))] ?? 0; if (!n0) continue; for (let q = 0; q < cols; q++) if (rnd.chance(0.38 + 0.6 * Math.sqrt(n0 / most))) lights[layer] += `M${n(x + 2 + q * gap + (gap - ww) / 2)} ${n(y + 7 + r * 9.5)}h${n(ww)}v5h-${n(ww)}z` }
  })
  for (const x of [8, W - margin]) layers[0] += `M${x} ${base + 4}V${base - 34}h${n(margin * 0.45)}v-14h${n(margin * 0.55 - 6)}V${base + 4}z`
  const [lx, ly] = roof, r = phone ? 46 : 58, ty = phone ? 128 : 96, side = lx > W / 2 ? -1 : 1, far = phone ? 150 : 230, tx = Math.abs(lx - W / 2) > far ? W / 2 + side * (phone ? 40 : 0) : lx + side * far
  const sway = sheet.anim('sway', '0%{transform:rotate(-1.6deg)}100%{transform:rotate(1.6deg)}', '9s ease-in-out infinite alternate', true, `transform-origin:${n(lx)}px ${n(ly)}px`)
  const ang = Math.atan2(ty - ly, tx - lx), [ox, oy] = [Math.sin(ang) * r, -Math.cos(ang) * r]
  const title = c.panel.title || c.words.year, note = c.panel.note || c.words.yearNote(s), t = caption(c, title, 0, 0, { size: phone ? 23 : 26, max: W * 0.6, lines: 2 }), nb = caption(c, note, 0, 0, { size: 19, max: W - 90, lines: 2, fill: '#fff' }), cloth = c.look.cloth
  const wideOne = !phone && tx > W * 0.4 && tx < W * 0.6, right = wideOne ? lx < W / 2 : tx < W / 2
  return {
    h: H, alt: spoken(title, note),
    body: frame(c, [[9, 9], [W - 9, 9], [W - 9, H - 9], [9, H - 9]], night, rect(0, 0, W, H, { fill: sheet.tone(k.pop, 11, 3.6), mask: sheet.mask(rect(0, 0, W, H, { fill: sheet.fade([[0.1, '#fff', 0], [0.95, '#fff']]) })) }),
      path(Array.from({ length: phone ? 16 : 30 }, () => dot(rnd.between(16, W - 16), rnd.between(16, H * 0.42), rnd.between(0.9, 2.1))).join(''), { fill: '#fff' }),
      g({ class: sway }, path(`M${n(lx - 2)} ${n(ly - 8)}L${n(tx + ox)} ${n(ty + oy)} ${n(tx - ox)} ${n(ty - oy)} ${n(lx + 2)} ${n(ly - 8)}z`, { fill: k.sun, opacity: 0.34 }), circle(tx, ty, r, { fill: k.sun, stroke: INK, 'stroke-width': 4.5 }), emblem(sheet, c.cfg.emblem, 'circle', tx, ty, k.hot, r / 44)),
      ...[0, 1].map(i => path(layers[i], { fill: tones[i], stroke: INK, 'stroke-width': 1.6 }) + path(lights[i], { fill: i ? k.sun : mix(k.sun, night, 0.32) })),
      // The hero stands on the best week.
      g({ transform: move(lx + 1, ly, phone ? 0.86 : 1), 'stroke-linejoin': 'round' }, path('M-3-27C-14-31-20-22-32-27-26-20-24-18-32-13-20-13-12-19-3-21z', { fill: cloth, stroke: INK, 'stroke-width': 1.8 }), path('M-6 0-5-15C-9-22-6-28 0-28S9-22 5-15L6 0H1L0-9-1 0z', { fill: INK }), circle(0, -33, 6, { fill: INK }), path('M-5-34.500h4.400v2.600h-4.400zM.6-34.500H5v2.600H.6z', { fill: '#d5fbff' })),
      rect(0, base + 3, W, 60, { fill: INK }), g({ transform: move(right ? W - t.w - 28 : 26, 24) }, caption(c, title, 0, 0, { size: phone ? 23 : 26, max: W * 0.6, lines: 2, turn: right ? 1.5 : -1.5, fill: k.sun }).svg), g({ transform: move((W - nb.w) / 2, H - 22 - nb.h) }, nb.svg)),
  }
}

function score(c: Ctx): Art {
  const { phone, s, sheet } = c, k = c.c, ids = scoresOf(c.panel, s), H = phone ? 168 * ids.length + 8 : 268, fills = [k.hot, k.sun, k.cool]
  const w3 = ids.length === 1 ? [[9, 871]] : ids.length === 2 ? [[9, 446], [432, 871]] : [[9, 305], [291, 603], [589, 871]]
  const body = ids.map((id, i) => {
    const p: P[] = phone ? [[9, 9 + i * 168 + (i ? 5 : 0)], [431, 9 + i * 168 - (i ? 5 : 0)], [431, 164 + i * 168 - (i < ids.length - 1 ? 5 : 0)], [9, 164 + i * 168 + (i < ids.length - 1 ? 5 : 0)]]
      : [[w3[i][0] + (i ? 14 : 0), 9], [w3[i][1] + (i < ids.length - 1 ? 0 : 0), 9], [w3[i][1] - (i < ids.length - 1 ? 14 : 0), 259], [w3[i][0], 259]]
    const xs = p.map(q => q[0]), x = Math.min(...xs), w = Math.max(...xs) - x, y = Math.min(...p.map(q => q[1])), h = phone ? 155 : 250, fill = fills[i], pale = light(fill), label = up(wordFor(scoreOf(s, id), c.words.score[id])), value = num(scoreOf(s, id))
    const bx = phone ? x + 98 : x + w / 2, by = phone ? y + h / 2 : y + 78, tx = phone ? x + w * 0.66 : x + w / 2, most = phone ? w * 0.52 : w * 0.8, size = fit(value, 'anton', phone ? 70 : 84, most), ls = fit(label, 'kalam', 22, most), ny = phone ? y + 88 : y + 196
    return frame(c, p, fill, path(rays(bx, by, 460, 20), { fill: tint(fill, 0.22) }), rect(x, y + h * 0.45, w, h, { fill: sheet.tone(shade(fill, 0.25), 12, 3), mask: sheet.mask(rect(x, y, w, h + 20, { fill: sheet.fade([[0.46, '#fff', 0], [1, '#fff']]) })), opacity: 0.7 }),
      boom(c, c.words.shout[i % 3], bx, by, phone ? 80 : 92, { star: i === 0 ? '#fff' : k.hot, fill: i === 1 ? '#fff' : k.sun, ink: i === 0 ? k.hot : '#fff', seed: 4 + i, turn: [-8, 5, -5][i], flat: 0.62 }),
      write(sheet, value, { font: 'anton', size, x: tx, y: ny, anchor: 'middle', fill: '#fff', stroke: INK, width: 9 }), write(sheet, label, { font: 'kalam', size: ls, x: tx, y: ny + 34, anchor: 'middle', fill: pale ? INK : '#fff', ...(pale ? {} : { stroke: INK, width: 5 }) }))
  })
  return { h: H, body: body.join(''), alt: ids.map(id => counted(scoreOf(s, id), c.words.score[id])).join(', ') }
}

function project(c: Ctx, item: Project, i: number): Art {
  const { sheet } = c, k = c.c, W = c.w, H = 238, fill = [k.hot, k.pop, k.cool, k.leaf, k.sun, k.pink][i % 6], name = up(item.name), far = reach(name, 'anton'), rtl = isRtl(name), box = W - 152,
    // Arabic dots and tails stay above the white box.
    z = Math.min(fit(name, 'anton', 42, W - 150), 54 / Math.max(0.01, far.up + far.down)), b = block(up(item.text || ' '), 'kalam', 19, box - 24, 4, 0.8, 1.18), tag = up(item.tag), open = up(item.url ? c.words.open : ''), pale = light(fill)
  const label = `${up(c.words.project)} ${i + 1}`, oz = fit(open || ' ', 'kalam', 17, 86)
  return {
    h: H, alt: spoken(item.name, item.text, item.tag),
    body: frame(c, i % 2 ? [[9, 14], [W - 9, 9], [W - 9, H - 9], [9, H - 14]] : [[9, 9], [W - 9, 14], [W - 9, H - 14], [9, H - 9]], fill, path(rays(W - 66, 84, 520, 24), { fill: tint(fill, 0.16) }),
      circle(W - 66, 84, 44, { fill: INK, transform: 'translate(4 4)' }), circle(W - 66, 84, 44, { fill: '#fff', stroke: INK, 'stroke-width': 4 }), ICONS[item.icon] ? icon(item.icon, W - 90, 60, 48, iconColor(item.icon)) : emblem(sheet, item.name.trim().slice(0, 1).toUpperCase() || '★', 'none', W - 66, 84, fill === k.sun ? INK : fill, 1.05),
      write(sheet, name, { font: 'anton', size: z, x: rtl ? 20 + box : 28, y: Math.min(92, 100 - far.down * z), anchor: rtl ? 'end' : 'start', fill: pale ? INK : '#fff', ...(pale ? {} : { stroke: INK, width: Math.min(7, z * 0.17) }) }),
      g({ transform: move(24, 108) }, rect(4, 4, box, b.h + 24, { fill: INK }), rect(0, 0, box, b.h + 24, { fill: '#fff', stroke: INK, 'stroke-width': 3 }), writeBlock(sheet, b, 12, 12, { box: box - 24, fill: INK })),
      tag ? write(sheet, tag, { font: 'kalam', size: fit(tag, 'kalam', 16, 104), x: W - 66, y: 152, anchor: 'middle', fill: pale ? INK : '#fff', ...(pale ? {} : { stroke: INK, width: 4 }) }) : '',
      open ? caption(c, open, W - 66 - measure(open, 'kalam', oz) / 2 - 9, H - 58, { size: oz, fill: k.sun, turn: -3, pad: 9 }).svg : '', caption(c, label, 22, 20, { size: 16, fill: k.sun, turn: -1.5, pad: 9 }).svg),
  }
}

function link(c: Ctx, item: Link, i: number): Art {
  const k = c.c, fill = [k.sun, k.cool, k.hot, k.leaf, k.pink, k.pop][i % 6], text = up(item.label), size = 21, w = Math.round(measure(text, 'kalam', size) + 86), ink = readable(fill), H = 60
  return { h: H, w, alt: item.label, body: path(roundRect(8, 9, w - 14, 46, 12), { fill: INK }) + path(roundRect(4, 4, w - 14, 46, 12), { fill, stroke: INK, 'stroke-width': 4 }) + icon(item.icon, 19, 15, 24, ink) + write(c.sheet, text, { font: 'kalam', size, x: 54, y: 27 + capHeight('kalam', size) / 2, fill: ink }) }
}

function outro(c: Ctx): Art {
  const { phone, sheet } = c, k = c.c, W = c.w, H = phone ? 300 : 230, title = up(c.panel.title || c.words.outro), note = c.panel.note || c.words.outroNote, hx = phone ? 300 : 690, max = phone ? 390 : 480, size = fit(title, 'bangers', phone ? 62 : 78, max), x = phone ? 26 : 44
  const peek = sheet.anim('peek', '0%,100%{transform:translateY(0)}45%,55%{transform:translateY(-12px)}', '5s ease-in-out infinite', true), t = caption(c, note, 0, 0, { size: 22, max: phone ? 210 : 420, lines: 3 })
  return {
    h: H, alt: spoken(title, note),
    body: frame(c, phone ? [[9, 14], [431, 9], [431, 291], [9, 291]] : [[9, 9], [871, 9], [871, H - 9], [9, H - 9]], k.hot, beams(c, rays(0, 0, 900, 20), hx, H, tint(k.hot, 0.14)), rect(0, 0, W, H, { fill: sheet.tone(shade(k.hot, 0.3), 12, 3.2), mask: sheet.mask(rect(0, 0, W, H, { fill: sheet.fade([[0.35, '#fff', 0], [1, '#fff']]) })), opacity: 0.6 }),
      g({ class: peek }, hero(c, hx, phone ? 96 : 24, phone ? 0.92 : 1, 'happy')),
      write(sheet, title, { font: 'bangers', size, x: x + 4, y: (phone ? 84 : 108) + 5, fill: INK, stroke: INK, width: 12, track: 14 }), write(sheet, title, { font: 'bangers', size, x, y: phone ? 84 : 108, fill: k.sun, stroke: INK, width: 11, track: 14 }),
      g({ transform: move(x, phone ? 262 - t.h : 138) }, caption(c, note, 0, 0, { size: 22, max: phone ? 210 : 420, lines: 3, turn: -1.5 }).svg)),
  }
}

export const panels: TypeDef['panels'] = { cover, story, powers, gear, year, score, project, link, outro }
