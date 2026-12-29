/** How the cartoon type draws every panel. */
import { circle, ellipse, g, move, n, path, rect } from '../../core/svg.ts'
import { roundRect, smooth, type P } from '../../core/pen.ts'
import { against, mix, readable, shade, tint } from '../../core/color.ts'
import { block, capHeight, fit, measure, write, writeBlock, type Block } from '../../core/letter.ts'
import { counted, num, OWN, scoreOf, scoresOf, type Art, type Ctx, type Link, type Project, type TypeDef, wordFor } from '../../core/model.ts'
import { icon, iconColor, iconName, ICONS } from '../shared/icons.ts'
import { spoken, titleLines } from '../shared/text.ts'
import { cloud, CRAYONS, doodles, fill, garden, hero, hill, INK, isRtl, jumpy, label, line, ribbon, scallop, show, sky, sparkle, sun, trees } from './kit.ts'

/** Words on the hills are white when the hills are dark. */
const dark = (c: Ctx) => readable(c.c.hill3, INK) !== INK
/** A palette color as ink on light paper: deep enough to read, whatever the user picked. */
const pencil = (color: string, deep: number) => against(shade(color, deep), '#fffaf0')

function cover(c: Ctx): Art {
  const { phone, s, cfg, words, sheet } = c, k = c.c, W = c.w, H = phone ? 724 : 464
  const big = `${counted(s.total, words.contributions)}`, small = c.panel.note || words.coverNote(s), tagline = cfg.tagline || words.tagline, burst = c.panel.burst?.trim(), no = `${words.issue} ${num(s.issue)}`
  const tx = phone ? 34 : 46, tw = phone ? 372 : 452, ty = phone ? 82 : 80, th = phone ? 118 : 128, rows = titleLines(cfg.name || 'Hero', 'bubble', tw, th, { split: 9, most: phone ? 86 : 112, gap: 0.1, room: [9, 3], clear: 0.2, side: phone ? 'middle' : isRtl(cfg.name) ? 'end' : 'start' }), rtl = isRtl(cfg.name), edge = rtl ? tx + tw : tx, side = phone ? 'middle' as const : rtl ? 'end' as const : 'start' as const, mid = phone ? W / 2 : edge
  const wide = Math.max(...rows.map(r => r.w)), cx = phone ? W / 2 : rtl ? edge - wide / 2 : edge + wide / 2, tape = ribbon(c, tagline, 0, 0, phone ? 21 : 22, k.pink, phone ? 380 : 440), bandX = phone ? W / 2 : Math.max(tx + tape.w / 2 - 4, Math.min(tx + tw - tape.w / 2 + 4, cx))
  const ground = (x: number) => (phone ? 622 : 442) - 10 * Math.sin((x / W) * 5 + 0.6), colors = [k.accent, k.gold, k.hill3, k.blue, k.pink]
  const nz = 17, nw = measure(no, 'bubble', nz) + 26, nx = phone ? W / 2 - nw / 2 : rtl ? edge - nw : tx - 4
  // The sign with the numbers.
  const b1 = fit(big, 'bubble', phone ? 25 : 24, phone ? 380 : 330), b2 = block(small, 'grand', 18, phone ? 370 : 320, 2, 0.85, 1.3), sw = Math.max(measure(big, 'bubble', b1), b2.w) + 44, sh = 40 + b2.h + 26, sx = rtl ? edge - sw : tx - 4, sy = 374 - sh
  const sign = phone ? '' : fill(`M${n(sx + 34)} ${n(sy + 20)}h15V452h-15zM${n(sx + sw - 49)} ${n(sy + 20)}h15V452h-15z`, shade(k.floor, 0.18)) + fill(roundRect(sx, sy, sw, sh, 13), k.paper) + line(`M${n(sx + 14)} ${n(sy + 12)}h.1M${n(sx + sw - 14)} ${n(sy + 12)}h.1`, 6, shade(k.floor, 0.3))
  const hx = phone ? 220 : 672, sticker = burst ? block(burst, 'bubble', 17, 74, 3, 0.7, 1.08) : null, [px, py] = phone ? [78, 338] : [552, 88]
  return {
    h: H, alt: spoken(cfg.name, tagline, no, big, small, burst),
    body: show(c, W, H, sky(c, W, H), sun(c, phone ? 386 : 812, phone ? 58 : 84, phone ? 24 : 34), cloud(c, phone ? -34 : 416, phone ? 300 : 196, phone ? 0.95 : 0.85, 1), cloud(c, phone ? 318 : 744, phone ? 334 : 226, 0.95, 2), phone ? '' : cloud(c, -36, 312, 1.25, 3),
      hill(W, H, phone ? [470, 430, 470, 446, 478] : [330, 276, 318, 352, 296, 268, 320], k.hill1), trees(c, phone ? [[52, 474, 0.8], [392, 482, 0.95]] : [[330, 366, 0.7], [470, 372, 0.95], [842, 360, 0.9]]), hill(W, H, phone ? [520, 500, 524, 498, 516] : [386, 360, 382, 356, 376, 350, 372], k.hill2), hill(W, H, phone ? [586, 572, 582, 568, 580] : [424, 408, 418, 404, 416, 402, 414], k.hill3),
      sign, hero(c, hx, phone ? 594 : 426, phone ? 0.84 : 0.9, 'happy'), garden(c, W, ground, phone ? 40 : 46),
      fill(roundRect(nx, phone ? 28 : 26, nw, 32, 16), k.gold, 5), write(sheet, no, { font: 'bubble', size: nz, x: nx + nw / 2, y: (phone ? 44 : 42) + capHeight('bubble', nz) / 2, anchor: 'middle', fill: readable(k.gold, INK) }),
      ...rows.map(r => jumpy(c, r.text, { x: mid, y: ty + r.y, size: r.size, anchor: side, colors })), g({ transform: move(bandX, phone ? 236 : 246) }, tape.svg),
      sticker ? g({ transform: move(px, py, 1, phone ? -8 : 8) }, fill(scallop(0, 0, 45, 12), '#ffffff', 5), writeBlock(sheet, sticker, -37, -sticker.h / 2, { anchor: 'middle', box: 74, fill: pencil(k.accent, 0.28) })) : '',
      write(sheet, big, { font: 'bubble', size: b1, x: phone ? W / 2 : sx + sw / 2, y: phone ? 668 : sy + 20 + capHeight('bubble', b1), anchor: 'middle', fill: phone && dark(c) ? '#fff' : INK }), writeBlock(sheet, b2, phone ? (W - b2.w) / 2 : sx + 22, phone ? 680 : sy + 48, { box: phone ? b2.w : sw - 44, anchor: 'middle', fill: phone && dark(c) ? '#fff' : INK })),
  }
}

/** Curtains on both sides, a row of cloth on top, and a wooden floor. */
function stage(c: Ctx, w: number, h: number, side: number): [string, string] {
  const k = c.c, red = k.stage, floor = h - 62, half = `M-10-10H${side}C${side - 8} ${n(h * 0.3)} ${side + 16} ${n(h * 0.6)} ${n(side * 0.62)} ${h + 10}H-10z`, count = Math.round(w / 96), step = w / count
  const folds = [0.2, 0.46, 0.74].map(t => `M${n(side * t)}-10C${n(side * t - 4)} ${n(h * 0.4)} ${n(side * t + 7)} ${n(h * 0.65)} ${n(side * t * 0.66)} ${h + 10}`).join('')
  const cloth = fill(half, red, 6) + line(folds, 5, shade(red, 0.28)), bow = `M-10-10H${w + 10}V34${Array.from({ length: count }, () => `a${n(step / 2)} 25 0 0 1 ${n(-step)} 0`).join('')}z`
  const back = rect(0, 0, w, h, { fill: k.wall }) + path(Array.from({ length: Math.ceil(w / 56) }, (_, i) => `M${i * 56} 0h28v${floor}h-28z`).join(''), { fill: tint(k.wall, 0.28), opacity: 0.6 }) + rect(0, floor, w, 80, { fill: k.floor }) + line(`M0 ${floor}H${w}`, 6) + line(Array.from({ length: Math.ceil(w / 90) + 1 }, (_, i) => `M${n(i * 90 + 20)} ${floor + 6}L${n((i * 90 + 20 - w / 2) * 1.16 + w / 2)} ${h}`).join('') + `M0 ${floor + 28}H${w}`, 3, shade(k.floor, 0.26))
  return [back, cloth + g({ transform: `translate(${w} 0) scale(-1 1)` }, cloth) + fill(bow.replace('V34', 'V38'), red, 6) + line(`M${w} 33${Array.from({ length: count }, () => `a${n(step / 2)} 21 0 0 1 ${n(-step)} 0`).join('')}`, 4.5, k.gold)]
}

function story(c: Ctx): Art {
  const { phone, sheet } = c, k = c.c, W = c.w, own = (c.panel.lines ?? []).map(l => l.trim()).filter(Boolean), texts = (own.length ? own : c.words.story(c.profile, c.s)).slice(0, 3), side = phone ? 34 : 92, max = phone ? W - 2 * side - 44 : 382
  const parts = texts.map(t => block(t, 'grand', phone ? 20 : 22, max, 5, 0.8, 1.3)), textH = parts.reduce((h, b) => h + b.h + 17, -17), bw = phone ? W - 2 * side - 4 : max + 62, bh = textH + 54, H = phone ? 74 + bh + 322 : Math.max(392, bh + 152), bx = phone ? side + 2 : W - side - bw - 6, by = phone ? 70 : 72 + (H - 62 - 72 - bh) / 2 - 8
  const hx = phone ? 220 : side + 128, feet = H - 30, scale = phone ? 0.7 : 0.8, [back, front] = stage(c, W, H, side), box = roundRect(bx, by, bw, bh, 34)
  const tip: P = phone ? [196, by + bh + 38] : [hx + 104, feet - 236 * scale], arrow = phone ? `M150 ${n(by + bh - 8)}L${tip[0]} ${n(tip[1])}L206 ${n(by + bh - 8)}z` : `M${n(bx + 8)} ${n(by + bh * 0.42)}L${n(tip[0])} ${n(tip[1])}L${n(bx + 8)} ${n(by + bh * 0.42 + 42)}z`
  let y = by + 27
  return {
    h: H, alt: spoken(...texts),
    body: show(c, W, H, back, path(`M${n(hx - 40)} 0H${n(hx + 40)}L${n(hx + (phone ? 150 : 170))} ${H - 34}H${n(hx - (phone ? 150 : 170))}z`, { fill: '#fff', opacity: 0.24 }), ellipse(hx, H - 32, phone ? 150 : 170, 20, { fill: '#fff', opacity: 0.34 }), hero(c, hx, feet, scale, 'happy'), front,
      path(box, { fill: INK, stroke: INK, 'stroke-width': 11, 'stroke-linejoin': 'round' }), path(arrow, { fill: INK, stroke: INK, 'stroke-width': 11, 'stroke-linejoin': 'round' }), path(box, { fill: '#fffdf7' }), path(arrow, { fill: '#fffdf7' }),
      ...parts.map((b, i) => { const t = writeBlock(sheet, b, bx + (bw - max) / 2, y, { box: max, anchor: 'middle', fill: i === texts.length - 1 && i ? pencil(k.accent, 0.36) : INK }); y += b.h + 17; return t }),
      path(Array.from({ length: phone ? 7 : 13 }, (_, i) => { const x = (W * (i + 0.5)) / (phone ? 7 : 13); return `M${n(x - 13)} ${H - 6}a13 13 0 0 1 26 0z` }).join(''), { fill: k.gold, stroke: INK, 'stroke-width': 4.5, class: sheet.anim('lamps', '50%{opacity:.72}', '2.4s ease-in-out infinite', true) })),
  }
}

/** A crayon with a small face. The longer it is, the more it is used. */
function crayon(c: Ctx, x: number, y: number, len: number, h: number, color: string, name: string, free: number): string {
  const mid = y + h / 2, z = 18, w = measure(name, 'bubble', z), inside = w + 74 < len, ink = readable(color, INK), end = x + len, size = fit(name, 'bubble', z, Math.max(40, free - 34))
  return fill(`M${n(end - 3)} ${n(y + 4)}L${n(end + h * 0.52)} ${n(mid - 6)}Q${n(end + h * 0.66)} ${n(mid)} ${n(end + h * 0.52)} ${n(mid + 6)}L${n(end - 3)} ${n(y + h - 4)}z`, shade(color, 0.14), 5) + fill(roundRect(x, y, len, h, 8), color, 5)
    + path(`M${n(x + 11)} ${n(y + 2.500)}h5v${n(h - 5)}h-5zM${n(end - 15)} ${n(y + 2.500)}h5v${n(h - 5)}h-5z`, { fill: shade(color, 0.36) }) + path(`M${n(x + 22)} ${n(y + 7)}h${n(Math.max(4, len - 44))}`, { stroke: '#fff', 'stroke-width': 3.4, 'stroke-linecap': 'round', opacity: 0.5 })
    + line(`M${n(end - 40)} ${n(mid - 3)}h.1M${n(end - 25)} ${n(mid - 3)}h.1`, 5.500, ink) + line(`M${n(end - 38)} ${n(mid + 4)}q5.500 6 11 0`, 2.800, ink)
    + (inside ? write(c.sheet, name, { font: 'bubble', size: z, x: x + 27, y: mid + capHeight('bubble', z) / 2, fill: ink }) : write(c.sheet, name, { font: 'bubble', size, x: end + h * 0.66 + 10, y: mid + capHeight('bubble', size) / 2, fill: INK }))
}

function powers(c: Ctx): Art {
  const { phone, sheet } = c, k = c.c, W = c.w, list = (c.panel.skills?.length ? c.panel.skills : c.profile.skills).slice(0, 8), title = c.panel.title || c.words.powers, top = Math.max(1, ...list.map(x => x.share)), rtl = isRtl(title)
  const px = phone ? 20 : 34, pw = phone ? W - 40 : 552, step = phone ? 52 : 50, rows = Math.max(1, list.length), ph = 92 + rows * step + 18, H = phone ? 222 + ph : Math.max(396, ph + 72), py = phone ? 196 : (H - ph) / 2, room = pw - (phone ? 124 : 150), rings = Math.floor(pw / 36), tz = fit(title, 'bubble', phone ? 29 : 32, pw - 60)
  return {
    h: H, alt: list.length ? `${title}: ${list.map(x => `${x.name} ${Math.round(x.share)}%`).join(', ')}` : c.words.noPowers,
    body: show(c, W, H, rect(0, 0, W, H, { fill: k.desk }), doodles(c, W, H, phone ? 26 : 44, tint(k.desk, 0.36)), phone ? hero(c, W / 2, 348, 0.8, 'happy') : hero(c, 736, H - 26, Math.min(0.88, (H - 60) / 420), 'happy'),
      g({ transform: `rotate(-1.200 ${n(px + pw / 2)} ${n(py + ph / 2)})` }, fill(roundRect(px, py, pw, ph, 12), k.paper), path(Array.from({ length: Math.floor((ph - 80) / 25) }, (_, i) => `M${px + 5} ${n(py + 84 + i * 25)}h${pw - 10}`).join(''), { stroke: '#8fd0ea', 'stroke-width': 1.6, opacity: 0.55 }),
        path(Array.from({ length: rings }, (_, i) => `M${n(px + 18 + (i * (pw - 36)) / (rings - 1))} ${py + 13}m-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0`).join(''), { fill: k.desk, stroke: INK, 'stroke-width': 3 }), line(Array.from({ length: rings }, (_, i) => `M${n(px + 18 + (i * (pw - 36)) / (rings - 1))} ${py + 13}q-10-16 0-24`).join(''), 5, '#8d88a8'),
        write(sheet, title, { font: 'bubble', size: tz, x: rtl ? px + pw - 28 : px + 28, y: py + 62, anchor: rtl ? 'end' : 'start', fill: pencil(k.accent, 0.2) }),
        ...(list.length ? list.map((x, i) => { const y = py + 88 + i * step, len = Math.max(78, (room * x.share) / top); return crayon(c, px + 22, y, len, 34, CRAYONS[i % CRAYONS.length], x.name, room - len + 26) + write(sheet, `${Math.round(x.share)}%`, { font: 'bubble', size: 20, x: px + pw - 22, y: y + 17 + capHeight('bubble', 20) / 2, anchor: 'end', fill: INK }) }) : [writeBlock(sheet, block(c.words.noPowers, 'grand', 22, pw - 60, 2), px + 28, py + 100, { box: pw - 56, fill: INK })]))),
  }
}

function gear(c: Ctx): Art {
  const { phone, sheet } = c, k = c.c, W = c.w, list = (c.panel.tools ?? []).slice(0, 24), title = c.panel.title || c.words.gear, rows = Math.max(1, Math.ceil(list.length / (phone ? 4 : 8))), per = Math.max(1, Math.ceil(list.length / rows)), size = phone ? 66 : 74, slot = Math.min(phone ? 100 : 148, (W - 44) / per), step = size + 78, H = 92 + rows * step + 14, rtl = isRtl(title)
  return {
    h: H, alt: `${title}: ${list.map(iconName).join(', ')}`,
    body: show(c, W, H, rect(0, 0, W, H, { fill: k.wall }), doodles(c, W, H, phone ? 24 : 46, tint(k.wall, 0.42)), jumpy(c, title, { x: rtl ? W - 36 : 36, y: 64, size: fit(title, 'bubble', 36, W - 80), anchor: rtl ? 'end' : 'start', colors: [k.accent, k.blue, k.hill3, k.pink], edge: 1.1 }),
      ...Array.from({ length: rows }, (_, row) => { const y = 92 + row * step + size + 12; return rect(18, y + 12, W - 36, 12, { fill: INK, opacity: 0.16 }) + fill(roundRect(20, y, W - 40, 15, 6), k.floor, 5) }),
      ...list.map((id, i) => {
        const row = Math.floor(i / per), left = row === rows - 1 ? list.length - row * per : per, x = W / 2 + ((i % per) - (left - 1) / 2) * slot - size / 2 - 4, y = 92 + row * step + 12, color = CRAYONS[(i * 3 + row) % CRAYONS.length], name = iconName(id), e = 11
        return g({ transform: move(x, y) }, fill(`M0 0L${e}-${e}H${size + e}V${size - e}L${size} ${size}V0z`, shade(color, 0.3), 5), path(`M0 0L${e}-${e}H${size + e}L${size} 0z`, { fill: tint(color, 0.35), stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' }), fill(roundRect(0, 0, size, size, 6), color, 5), path(roundRect(8, 8, size - 16, size - 16, 9), { fill: '#fffdf7' }), ICONS[id] ? icon(id, size * 0.24, size * 0.24, size * 0.52, iconColor(id, '#fffdf7', INK)) : write(sheet, name.slice(0, 2), { font: 'bubble', size: 27, x: size / 2, y: size / 2 + 10, anchor: 'middle', fill: INK }))
          + write(sheet, name, { font: 'bubble', size: fit(name, 'bubble', phone ? 15 : 16.5, slot - 8), x: x + size / 2 + 4, y: y + size + 39, anchor: 'middle', fill: readable(k.wall, INK) })
      })),
  }
}

/** The height of the track for every week: smooth, and never too steep to ride. */
function hills(weeks: number[], limit: number): number[] {
  const top = Math.max(1, ...weeks), soft = weeks.map((_, i) => { let a = 0, b = 0; for (let j = -3; j <= 3; j++) { const v = weeks[Math.max(0, Math.min(weeks.length - 1, i + j))], q = Math.exp(-(j * j) / 3); a += Math.sqrt(v / top) * q; b += q } return a / b })
  const peak = Math.max(0.001, ...soft), at = weeks.indexOf(Math.max(...weeks)), h = soft.map(v => (weeks.some(Boolean) ? v / peak : 0) * 0.94)
  if (at >= 0 && weeks[at]) h[at] = 1
  for (let i = 1; i < h.length; i++) h[i] = Math.max(h[i], h[i - 1] - limit)
  for (let i = h.length - 2; i >= 0; i--) h[i] = Math.max(h[i], h[i + 1] - limit)
  return h
}

function year(c: Ctx): Art {
  const { phone, s, sheet } = c, k = c.c, W = c.w, H = phone ? 476 : 448, title = c.panel.title || c.words.year, text = c.panel.note || c.words.yearNote(s), b = block(text, 'grand', 19, W - (phone ? 60 : 120), 2, 0.85, 1.35), base = H - 122, high = phone ? 190 : 196, count = Math.max(2, s.weeks.length), x0 = phone ? 30 : 38, dx = (W - (phone ? 88 : 104)) / (count - 1)
  const h = hills(s.weeks.length > 1 ? s.weeks : [0, 0], phone ? 0.042 : 0.085), inside = h.map((v, i): P => [x0 + i * dx, base - 16 - high * v]), last = inside[inside.length - 1], pts: P[] = [[-46, inside[0][1] + 8], ...inside, [last[0] + 34, Math.min(base - 22, last[1] + 26)], [W + 46, Math.min(base - 16, last[1] + 44)]], track = smooth(pts), [bx, by] = inside[Math.min(inside.length - 1, s.total ? s.bestWeekAt : Math.round(count / 2))], left = bx > W / 2, rtl = !left
  // The ride: slow up the hills, fast down.
  const stops: { x: number; y: number; a: number; t: number }[] = []
  let time = 0
  for (let i = 0; i < pts.length - 1; i++) for (const f of [0, 0.5]) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f, before = pts[Math.max(0, i - 1)], after = pts[Math.min(pts.length - 1, i + 2)], a = (Math.atan2(after[1] - before[1], after[0] - before[0]) * 180) / Math.PI
    stops.push({ x, y, a, t: time }); time += Math.hypot(x1 - x0, y1 - y0) / 2 / (0.7 + 1.5 * Math.sqrt(Math.max(0, (y - (base - 16 - high)) / high)))
  }
  // A picture that stands still shows the cart next to the sign of the best week, and not on a steep hill.
  const [zx, zy] = pts[pts.length - 1], [ax, ay] = pts[0], every = Math.max(1, Math.round(stops.length / 44)), seconds = Math.min(26, Math.max(12, time / 55)), flag = num(s.bestWeek), fw = measure(flag, 'bubble', 18) + 24, rest = s.total ? bx + (left ? -1 : 1) * (fw + (phone ? 46 : 58)) : bx, far = (q: { x: number; a: number }) => Math.abs(q.x - rest) + 5 * Math.max(0, Math.abs(q.a) - 32) + (s.total && (left ? q.x > rest : q.x < rest) ? 400 : 0), now = stops.reduce((m, q) => (far(q) < far(m) ? q : m), stops[0])
  const frames = [...stops.filter((_, i) => i % every === 0).map(q => ({ ...q, p: (q.t / time) * 96 })), { x: zx, y: zy, a: 0, p: 96 }, { x: W + 90, y: zy, a: 0, p: 98 }, { x: -90, y: ay, a: 0, p: 98.010 }]
  const ride = sheet.anim('ride', `${frames.map(q => `${Math.round(q.p * 100) / 100}%{transform:translate(${n(q.x)}px,${n(q.y)}px) rotate(${n(q.a)}deg)}`).join('')}100%{transform:translate(${n(ax)}px,${n(ay)}px) rotate(${n(stops[0].a)}deg)}`, `${n(seconds)}s linear -${n((now.t / time) * 0.96 * seconds)}s infinite`)
  const cart = g({ transform: move(now.x, now.y, 1, now.a), class: ride }, g({ transform: 'translate(0 -7)' }, g({ 'clip-path': sheet.clip(rect(-60, -140, 120, 124)) }, hero(c, 0, 8, 0.27, 'happy')), fill('M-38-30H38L31-2Q30 0 27 0H-27Q-30 0-31-2z', c.look.accent, 5), line('M-32-19H32', 4, tint(c.look.accent, 0.55)), circle(-19, 3, 7.500, { fill: '#fff', stroke: INK, 'stroke-width': 4 }), circle(19, 3, 7.500, { fill: '#fff', stroke: INK, 'stroke-width': 4 })))
  const posts = [...inside.filter((_, i) => i % (phone ? 4 : 3) === 1), pts[pts.length - 2]].filter((q, i, all) => !i || q[0] - all[i - 1][0] > 12), cross = posts.slice(1).map((q, i) => { const p = posts[i], low = Math.max(p[1], q[1]) + 16; return low < base - 14 ? `M${n(p[0])} ${n(low)}L${n(q[0])} ${n(base)}M${n(q[0])} ${n(low)}L${n(p[0])} ${n(base)}` : '' }).join('')
  const months = s.weeks.map((_, i) => { const d = new Date(Date.parse(s.today + 'T00:00:00Z') - (s.weeks.length - 1 - i) * 7 * 864e5); return [d.getUTCMonth(), i] as const }).filter(([m], i, all) => i > 0 && all[i - 1][0] !== m).filter((_, i) => !phone || i % 2 === 0), tz = fit(title, 'bubble', phone ? 33 : 40, W - 90)
  return {
    h: H, alt: spoken(title, text),
    body: show(c, W, H, sky(c, W, H), sun(c, phone ? (rtl ? 60 : 384) : rtl ? 74 : W - 70, phone ? 58 : 66, phone ? 22 : 27), cloud(c, W * 0.1, 178, phone ? 0.7 : 0.9, 1), cloud(c, W * 0.52, 150, phone ? 0.6 : 0.8, 2), hill(W, H, [base - 30, base - 84, base - 36, base - 70, base - 22], k.hill1), hill(W, H, [base + 6, base - 18, base + 2, base - 12, base + 4], k.hill2),
      line(cross, 3, mix(k.wood, '#ffffff', 0.15)), line(posts.map(q => `M${n(q[0])} ${n(q[1])}V${n(base + 4)}`).join(''), 6, k.wood), line(track, 17), line(track, 7, '#ffffff'), path(track, { fill: 'none', stroke: k.accent, 'stroke-width': 7, 'stroke-dasharray': '16 12' }),
      s.total ? g({ transform: move(bx, by) }, line('M0 0V-40', 5), fill(`M0-42H${left ? -fw : fw}l${left ? 9 : -9} 14 ${left ? -9 : 9} 14H0z`, k.gold, 4.5), write(sheet, flag, { font: 'bubble', size: 18, x: (left ? -1 : 1) * (fw / 2 - 3), y: -21.500, anchor: 'middle', fill: readable(k.gold, INK) })) : '',
      cart, hill(W, H, [base + 24, base + 14, base + 26, base + 12, base + 22], k.hill3), ...months.map(([m, i]) => write(sheet, c.words.months[m], { font: 'bubble', size: phone ? 15 : 16, x: Math.max(32, x0 + i * dx), y: base + 46, anchor: 'middle', fill: dark(c) ? '#fff' : INK })),
      jumpy(c, title, { x: rtl ? W - 36 : 36, y: 62, size: tz, anchor: rtl ? 'end' : 'start', colors: [k.accent, k.gold, k.hill3, k.blue, k.pink], edge: 1.05 }), writeBlock(sheet, b, (W - b.w) / 2, H - 20 - b.h - (b.lines.length > 1 ? 0 : 6), { anchor: 'middle', box: b.w, fill: dark(c) ? '#fff' : INK })),
  }
}

function score(c: Ctx): Art {
  const { phone, s, sheet } = c, k = c.c, W = c.w, ids = scoresOf(c.panel, s), m = ids.length, H = phone ? 322 : 374, colors = [k.accent, k.gold, k.blue], slot = W / m
  const one = (id: typeof ids[number], i: number) => {
    // People have a bigger head than the ready characters, so their balloon is smaller and the basket hangs lower.
    const rider = m === 1 || i === 1, tall = rider && c.cfg.hero === OWN, r = tall ? (phone ? 54 : 84) : phone ? 58 : 94, x = slot * (i + 0.5), y = tall ? (phone ? 82 : 108) : (phone ? 86 : 118) + (i % 2 ? (phone ? 16 : 8) : 0), hang = tall ? (phone ? 44 : 54) : phone ? 16 : 22, small = (hang - 2) / 254, color = colors[i % 3], value = num(scoreOf(s, id)), size = fit(value, 'bubble', phone ? 42 : 66, r * 1.62), text = block(wordFor(scoreOf(s, id), c.words.score[id]), 'bubble', phone ? 15 : 19, phone ? slot - 30 : slot - 60, 2, 0.8, 1.16), d = `M${n(x - r)} ${n(y)}A${r} ${r} 0 0 1 ${n(x + r)} ${n(y)}C${n(x + r)} ${n(y + r * 0.62)} ${n(x + r * 0.42)} ${n(y + r * 0.9)} ${n(x + r * 0.3)} ${n(y + r * 1.24)}H${n(x - r * 0.3)}C${n(x - r * 0.42)} ${n(y + r * 0.9)} ${n(x - r)} ${n(y + r * 0.62)} ${n(x - r)} ${n(y)}z`, low = y + r * 1.24, bw = r * 0.5, by = low + hang
    const bob = sheet.anim(`bob${i}`, `50%{transform:translateY(${[-8, 9, -6][i]}px)}`, `${[4.2, 5, 4.6][i]}s ease-in-out infinite`, true)
    return g({ class: bob }, line(`M${n(x - r * 0.26)} ${n(low)}L${n(x - bw * 0.62)} ${n(by + 4)}M${n(x + r * 0.26)} ${n(low)}L${n(x + bw * 0.62)} ${n(by + 4)}`, 4), rider ? g({ 'clip-path': sheet.clip(rect(x - r, by - r, r * 2, r + 6)) }, tall ? hero(c, x, by + 156 * small, small, 'happy') : hero(c, x, by + r * 0.44, r * 0.0026, 'happy')) : '', fill(`M${n(x - bw * 0.7)} ${n(by)}h${n(bw * 1.4)}l${n(-bw * 0.14)} ${n(bw * 0.8)}q-1 5-6 5h${n(-bw * 1.12 + 12)}q-5 0-6-5z`, k.floor, 5), line(`M${n(x - bw * 0.6)} ${n(by + bw * 0.34)}h${n(bw * 1.2)}`, 3, shade(k.floor, 0.3)),
      fill(d, color), g({ 'clip-path': sheet.clip(path(d)) }, path(`M${n(x - r * 0.36)} ${n(y - r)}C${n(x - r * 0.62)} ${n(y - r * 0.2)} ${n(x - r * 0.46)} ${n(y + r * 0.7)} ${n(x - r * 0.12)} ${n(low)}H${n(x + r * 0.12)}C${n(x + r * 0.46)} ${n(y + r * 0.7)} ${n(x + r * 0.62)} ${n(y - r * 0.2)} ${n(x + r * 0.36)} ${n(y - r)}z`, { fill: tint(color, 0.42) }), path(`M${n(x + r * 0.7)} ${n(y - r)}C${n(x + r)} ${n(y)} ${n(x + r * 0.6)} ${n(y + r)} ${n(x + r * 0.2)} ${n(low)}H${n(x + r)}V${n(y - r)}z`, { fill: shade(color, 0.2), opacity: 0.7 })), path(d, { fill: 'none', stroke: INK, 'stroke-width': 6 }), label(c, value, x, y + capHeight('bubble', size) / 2 + 2, size))
      + writeBlock(sheet, text, x - text.w / 2, H - (phone ? 50 : 52) + (text.lines.length > 1 ? 0 : 8), { box: text.w, anchor: 'middle', fill: dark(c) ? '#fff' : INK })
  }
  return { h: H, alt: ids.map(id => counted(scoreOf(s, id), c.words.score[id])).join(', '), body: show(c, W, H, sky(c, W, H), cloud(c, -30, H * 0.44, phone ? 0.7 : 1.1, 1), cloud(c, W * 0.36, H * 0.3, phone ? 0.6 : 0.9, 2), cloud(c, W * 0.74, H * 0.62, phone ? 0.7 : 1.1, 3), hill(W, H, [H - 74, H - 96, H - 76, H - 100, H - 78], k.hill2), hill(W, H, [H - 58, H - 72, H - 60, H - 74, H - 58], k.hill3), ...ids.map(one)) }
}

/** Every project is a television show. */
function project(c: Ctx, item: Project, i: number): Art {
  const { sheet } = c, k = c.c, W = c.w, H = 284, color = [k.accent, k.blue, k.gold][i % 3], room = 272, z = fit(item.name, 'bubble', 25, room - 46), body = block(item.text || ' ', 'grand', 17, room, 4, 0.84, 1.28), rtl = isRtl(item.name), no = `${c.words.project} ${i + 1}`, open = item.url ? c.words.open : '', oz = 16, ow = open ? measure(open, 'bubble', oz) + 44 : 0, sx = 28, sy = 54, sw = 308, sh = 184, kx = 370
  const mark = ICONS[item.icon] ? icon(item.icon, rtl ? sx + sw - 50 : sx + 18, sy + 15, 32, iconColor(item.icon, '#fffdf7', INK)) : fill(scallop(rtl ? sx + sw - 34 : sx + 34, sy + 31, 13, 8), color, 3.5)
  return {
    h: H, alt: spoken(item.name, item.text, item.tag),
    body: line('M182 40L140 8M214 40L262 6', 13) + line('M182 40L140 8M214 40L262 6', 4, color) + circle(140, 9, 6, { fill: k.gold, stroke: INK, 'stroke-width': 4 }) + circle(262, 9, 6, { fill: k.gold, stroke: INK, 'stroke-width': 4 }) + fill('M76 248h44l-10 30H88zM290 248h44l-12 30h-22z', shade(k.floor, 0.12), 5)
      + fill(roundRect(8, 34, W - 18, 226, 30), color) + path(roundRect(18, 42, W - 38, 10, 5), { fill: '#fff', opacity: 0.32 }) + fill(roundRect(sx, sy, sw, sh, 20), '#fffdf7', 5.5) + mark + write(sheet, item.name, { font: 'bubble', size: z, x: rtl ? sx + sw - 60 : sx + 60, y: sy + 31 + capHeight('bubble', z) / 2, anchor: rtl ? 'end' : 'start', fill: INK }) + writeBlock(sheet, body, sx + 18, sy + 62, { box: room, fill: INK })
      + circle(kx, 88, 15, { fill: '#fffdf7', stroke: INK, 'stroke-width': 5 }) + line(`M${kx} 88l6-8`, 4.5) + circle(kx, 128, 11, { fill: k.gold, stroke: INK, 'stroke-width': 4.5 }) + line(`M${kx - 13} 162h26M${kx - 13} 175h26M${kx - 13} 188h26`, 4.5)
      + (item.tag ? write(sheet, item.tag, { font: 'grand', size: fit(item.tag, 'grand', 16, open ? room - ow - 14 : room), x: rtl ? sx + sw - 18 : sx + 18, y: sy + sh - 16, anchor: rtl ? 'end' : 'start', fill: pencil(k.blue, 0.3) }) : '')
      + (open ? g({ transform: move(rtl ? sx + 12 : sx + sw - ow - 12, sy + sh - 42) }, fill(roundRect(0, 0, ow, 31, 15), '#7bdc8c', 4.5), path('M15 9.500 26 15.500 15 21.500z', { fill: INK, stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' }), write(sheet, open, { font: 'bubble', size: oz, x: 33, y: 15.500 + capHeight('bubble', oz) / 2, fill: INK })) : '')
      + g({ transform: move(rtl ? W - 88 : 62, 34, 1, rtl ? 5 : -5) }, fill(roundRect(-36, -15, Math.max(72, measure(no, 'bubble', 15) + 20), 28, 8), k.paper, 4.5), write(sheet, no, { font: 'bubble', size: 15, x: -36 + Math.max(72, measure(no, 'bubble', 15) + 20) / 2, y: 4.500, anchor: 'middle', fill: INK })),
  }
}

/** Links are candies. */
function link(c: Ctx, item: Link, i: number): Art {
  const color = CRAYONS[(i * 2 + 3) % CRAYONS.length], size = 18, tw = measure(item.label, 'bubble', size), w = Math.round(tw + 122), H = 60, ink = readable(color, INK), end = w - 8, x0 = 28, x1 = end - 24
  const twist = (x: number, side: number) => fill(`M${x} 29L${n(x + side * 22)} 12Q${n(x + side * 15)} 20 ${n(x + side * 24)} 29Q${n(x + side * 15)} 38 ${n(x + side * 22)} 47z`, tint(color, 0.4), 4.5)
  return { h: H, w, alt: item.label, body: twist(x0 + 4, -1) + twist(x1 - 4, 1) + fill(roundRect(x0, 7, x1 - x0, 44, 20), color, 5) + line(`M${x0 + 20} 15H${x1 - 26}`, 3.4, '#ffffff') + icon(item.icon, x0 + 15, 18, 22, ink) + write(c.sheet, item.label, { font: 'bubble', size, x: x0 + 46, y: 30 + capHeight('bubble', size) / 2, fill: ink }) }
}

function outro(c: Ctx): Art {
  const { phone, sheet } = c, k = c.c, W = c.w, H = phone ? 474 : 328, title = c.panel.title || c.words.outro, b: Block = block(c.panel.note || c.words.outroNote, 'grand', phone ? 20 : 22, phone ? 350 : 330, 3, 0.8, 1.35), rtl = isRtl(title), hx = phone ? 220 : rtl ? 230 : 650, hy = phone ? 304 : 164, r = phone ? 128 : 138, tx = phone ? 220 : rtl ? 610 : 250, tz = fit(title, 'bubble', phone ? 48 : 60, phone ? 350 : 380), hole = scallop(hx, hy, r, 14), ink = against(readable(k.stage, INK), k.stage)
  return {
    h: H, alt: spoken(title, b.lines.join(' ')),
    body: show(c, W, H, rect(0, 0, W, H, { fill: k.stage }), path([1.32, 1.66, 2.02, 2.42].map(f => scallop(hx, hy, r * f, 14)).reverse().map((d, i) => (i % 2 ? '' : d)).join(''), { fill: ink === '#ffffff' ? shade(k.stage, 0.16) : tint(k.stage, 0.2), 'fill-rule': 'evenodd', opacity: 0.6 }),
      fill(hole, k.sky2, 9), g({ 'clip-path': sheet.clip(path(hole)) }, sky(c, W, H), cloud(c, hx - 150, hy - 20, 0.7, 1), cloud(c, hx + 40, hy - 50, 0.6, 2), hill(W, H, [hy + 60, hy + 52, hy + 66, hy + 50, hy + 64], k.hill2), hill(W, H, [hy + 96, hy + 88, hy + 100, hy + 86, hy + 98], k.hill3), hero(c, hx, hy + r * 0.92, phone ? 0.56 : 0.6, 'happy')), path(hole, { fill: 'none', stroke: INK, 'stroke-width': 7 }),
      jumpy(c, title, { x: tx, y: phone ? 78 : 142, size: tz, anchor: 'middle', colors: [k.gold, k.pink, k.hill1, k.blue, k.accent] }), writeBlock(sheet, b, tx - b.w / 2, phone ? 106 : 184, { box: b.w, anchor: 'middle', fill: ink }), path([[0.06, 0.16, 11], [0.94, 0.2, 13], [0.07, 0.84, 12], [0.95, 0.86, 9], [0.5, phone ? 0.94 : 0.1, 9]].map(([u, v, q]) => sparkle(W * u, H * v, q)).join(''), { fill: k.gold, class: sheet.anim('glint', '50%{opacity:.35}', '2.8s ease-in-out infinite', true) })),
  }
}

export const panels: TypeDef['panels'] = { cover, story, powers, gear, year, score, project, link, outro }
