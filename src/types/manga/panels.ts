/** How the manga type draws every panel. */
import { circle, g, move, n, path, rect } from '../../core/svg.ts'
import { flick, focus, rays, smooth, type P } from '../../core/pen.ts'
import { capHeight, block, fit, measure, write, writeBlock } from '../../core/letter.ts'
import { counted, num, scoreOf, scoresOf, type Art, type Ctx, type Link, type Mood, type Project, type TypeDef, wordFor } from '../../core/model.ts'
import { icon, iconName, ICONS } from '../shared/icons.ts'
import { spoken, titleLines } from '../shared/text.ts'
import { rise } from '../../maker/rig.ts'
import { figure } from './figure.ts'
import { bug, dots, frame, note, on, page, rush, sound, speech, tone, up } from './kit.ts'

/** The hero. x is the middle of the face, y is the line of the eyes. */
const hero = (c: Ctx, x: number, y: number, scale: number, mood: Mood = 'cool') => g({ transform: move(x - 200 * scale, y - 202 * scale, scale) }, figure(c, mood))
const flutter = (c: Ctx, x: number, y: number) => c.sheet.anim(`lines${Math.round(x)}-${Math.round(y)}`, '0%{transform:none}33%{transform:rotate(.45deg) scale(1.012)}66%{transform:rotate(-.4deg) scale(.994)}', '.5s steps(1) infinite', false, `transform-origin:${n(x)}px ${n(y)}px`)
/** Speed lines around the hero. Every line is a day of the user's year; busy days reach further. */
function days(c: Ctx, x: number, y: number, rx: number, ry: number, far: number): string {
  const { s } = c, top = Math.max(1, s.best.count), v = s.days.filter(Boolean).map(d => Math.sqrt(d / top))
  return path(focus(x, y, rx, ry, far, v.length > 24 ? v : Array.from({ length: 48 }, () => c.rnd.between(0.1, 0.5)), c.rnd), { fill: c.c.ink, class: flutter(c, x, y) })
}
const lines = (c: Ctx, x: number, y: number, rx: number, ry: number, far: number, count = 70, thick = 1.8) => path(focus(x, y, rx, ry, far, Array.from({ length: count }, () => c.rnd.next()), c.rnd, thick), { fill: c.c.ink, class: flutter(c, x, y) })
const fadeTone = (c: Ctx, x: number, y: number, w: number, h: number, step: number, r: number, up = false) => rect(x, y, w, h, { fill: tone(c, step, r), mask: c.sheet.mask(rect(x, y, w, h, { fill: c.sheet.fade(up ? [[0, '#fff', 0], [1, '#fff']] : [[0, '#fff'], [1, '#fff', 0]]) })) })

function cover(c: Ctx): Art {
  const { phone, s, cfg, words, sheet } = c, k = c.c, spot = c.look.spot, W = c.w, H = phone ? 660 : 440
  const main: P[] = phone ? [[10, 190], [430, 170], [430, 512], [10, 532]] : [[322, 10], [870, 10], [870, 430], [276, 430]], head: P[] = phone ? [[10, 10], [430, 10], [430, 158], [10, 178]] : [[10, 10], [308, 10], [283, 232], [10, 232]], strip: P[] = phone ? [[10, 544], [430, 524], [430, 650], [10, 650]] : [[10, 245], [282, 245], [262, 430], [10, 430]]
  const hx = phone ? 220 : 598, hy = phone ? 330 : 200, z = phone ? 1 : 1.08, higher = rise(cfg, hy, z)
  const big = `${counted(s.total, words.contributions)}`, small = c.panel.note || words.coverNote(s), tagline = cfg.tagline || words.tagline
  // Title
  const tx = 28, tw = phone ? 300 : 238, th = phone ? 62 : 84, ty = phone ? 52 : 62, room: [number, number] = [6, phone ? 8 : 18], rows = titleLines(up(cfg.name) || 'HERO', 'dela', tw, th, { split: 9, most: phone ? 76 : 88, room }), chapter = `${words.issue} ${num(s.issue)}`
  // Short names get taller letters, so the title always fills its place. Arabic dots and tails stay inside too.
  const last = rows.at(-1)!, used = last.y - rows[0].y + capHeight('dela', rows[0].size), high = th / 2 - rows[0].y + rows[0].up, low = last.y + last.down - th / 2
  const tallness = Math.max(1, Math.min(1.6, th / Math.max(1, used), (th / 2 + room[0]) / Math.max(1, high), (th / 2 + room[1]) / Math.max(1, low)))
  const name = g({ transform: `translate(${tx} ${n(ty + th / 2)}) skewX(-7) scale(1 ${Math.round(tallness * 100) / 100}) translate(0 ${n(-th / 2)})` }, ...rows.map(r => write(sheet, r.text, { font: 'dela', size: r.size, x: r.rtl ? tw : 6, y: r.y, anchor: r.rtl ? 'end' : 'start', fill: k.ink, stroke: k.paper, width: 9 })))
  const label = `第${s.issue}話`, lw = measure(label, 'dela', 21), tag = up(tagline), tz = fit(tag, 'comic', phone ? 18 : 17, phone ? 280 : 226), burst = c.panel.burst?.trim().split(/\s+/)
  const stamp = burst ? g({ transform: move(phone ? 378 : 246, phone ? 116 : 192, phone ? 1.15 : 1, -12) }, circle(0, 0, 34, { fill: spot, stroke: k.paper, 'stroke-width': 4 }), circle(0, 0, 28, { fill: 'none', stroke: '#fff', 'stroke-width': 1.6 }), write(sheet, up(burst[0]), { font: 'dela', size: fit(up(burst[0]), 'dela', 21, 46), x: 0, y: burst[1] ? 2 : 8, anchor: 'middle', fill: '#fff' }), burst[1] ? write(sheet, up(burst.slice(1).join(' ')), { font: 'comic', size: fit(up(burst.slice(1).join(' ')), 'comic', 14, 46), x: 0, y: 17, anchor: 'middle', fill: '#fff' }) : '') : ''
  // Narration
  const bz = fit(up(big), 'comic', phone ? 21 : 23, phone ? 350 : 330), sb = block(up(small), 'comic', phone ? 17 : 18, phone ? 350 : 330, 2, 0.8, 1.2), nw = Math.max(measure(up(big), 'comic', bz), sb.w) + 28, nh = capHeight('comic', bz) + sb.h + 36, nx = phone ? 22 : 300, ny = phone ? 508 - nh : 418 - nh
  const count = g({ transform: move(nx, ny) }, rect(0, 0, nw, nh, { fill: '#fff', stroke: k.ink, 'stroke-width': 3.4 }), write(sheet, up(big), { font: 'comic', size: bz, x: sb.rtl ? nw - 14 : 14, y: 13 + capHeight('comic', bz), anchor: sb.rtl ? 'end' : 'start', fill: k.ink }), writeBlock(sheet, sb, 14, 24 + capHeight('comic', bz), { box: nw - 28, fill: k.ink }))
  const ex = phone ? 220 : 143, ey = phone ? 596 : 344, ez = phone ? 2.6 : 2.15
  return {
    h: H, alt: spoken(cfg.name, tagline, chapter, big, small, c.panel.burst),
    body: page(c, W, H,
      frame(c, main, k.paper, circle(hx, hy + 6, phone ? 150 : 172, { fill: spot }), days(c, hx, hy + 14, phone ? 176 : 214, phone ? 176 : 192, 700), hero(c, hx, hy - higher, z), sound(c, 'カタカタ', phone ? 396 : 822, phone ? 236 : 84, phone ? 52 : 74, { down: true }), count),
      frame(c, head, k.paper, path(rush(c, head[0][0], 16, phone ? 420 : 290, phone ? 150 : 210, phone ? 26 : 34, { most: 0.55 }), { fill: k.ink }), rect(tx - 4, phone ? 22 : 26, lw + 12, 28, { fill: k.ink }), write(sheet, label, { font: 'dela', size: 21, x: tx + 2, y: (phone ? 22 : 26) + 22, fill: '#fff' }), rect(tx + lw + 12, phone ? 23 : 27, measure(up(chapter), 'comic', 16) + 12, 26, { fill: k.paper }), write(sheet, up(chapter), { font: 'comic', size: 16, x: tx + lw + 18, y: (phone ? 22 : 26) + 20, fill: k.ink }), name, write(sheet, tag, { font: 'comic', size: tz, x: rows[0].rtl ? tx + tw : tx, y: phone ? 146 : 186, anchor: rows[0].rtl ? 'end' : 'start', fill: k.ink, stroke: k.paper, width: 7 }), stamp),
      frame(c, strip, k.paper, hero(c, ex, ey, ez, 'fired'), phone ? '' : sound(c, 'ギラ', 58, 286, 34, { turn: -8, fill: spot }))),
  }
}

function story(c: Ctx): Art {
  const { phone, s } = c, k = c.c, own = (c.panel.lines ?? []).map(l => l.trim()).filter(Boolean), texts = (own.length ? own : c.words.story(c.profile, s)).slice(0, 3), count = texts.length, tall = 264, H = phone ? count * tall : 372
  const boxes: P[][] = phone ? texts.map((_, i) => [[10, 6 + i * tall + (i ? 8 : 0)], [430, 6 + i * tall - (i ? 6 : 0)], [430, tall - 6 + i * tall - (i < count - 1 ? 8 : 0)], [10, tall - 6 + i * tall + (i < count - 1 ? 6 : 0)]])
    : count === 1 ? [[[10, 6], [870, 6], [870, 366], [10, 366]]] : count === 2 ? [[[10, 6], [470, 6], [436, 366], [10, 366]], [[484, 6], [870, 6], [870, 366], [450, 366]]]
      : [[[10, 6], [338, 6], [306, 366], [10, 366]], [[352, 6], [614, 6], [628, 366], [320, 366]], [[628, 6], [870, 6], [870, 366], [642, 366]]]
  const body = texts.map((text, i) => {
    const p = boxes[i], xs = p.map(q => q[0]), ys = p.map(q => q[1]), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y
    if (i === 0) {
      const side = phone || count === 1, max = side ? w * 0.4 : w * 0.66, probe = speech(c, text, 0, 0, { max, size: 19, lines: 6 }), z = side ? 0.86 : 0.86, hx = side ? x + w * 0.74 : x + w * 0.5
      const by = side ? y + h * 0.42 : y + 14 + probe.h / 2, bx = side ? x + 18 + probe.w / 2 : x + w * 0.46, hy = side ? y + h * 0.62 : Math.max(by + probe.h / 2 + 108, y + h - 128)
      return frame(c, p, k.paper, fadeTone(c, x, y, w, h * 0.7, 6, 1.5), hero(c, hx, hy, z, 'happy'), speech(c, text, bx, by, { max, size: 19, lines: 6, to: side ? [hx - 78, hy + 40] : [hx + 40, hy - 74] }).svg)
    }
    if (i === 1) {
      const max = phone ? 180 : 150, probe = speech(c, text, 0, 0, { max, size: 19, lines: 5 }), bx = phone ? x + w - 24 - probe.w / 2 : x + w * 0.52, by = y + 20 + probe.h / 2, px = phone ? x + 118 : x + w * 0.44, py = y + h - 74, at: P = phone ? [px + 66, py - 34] : [px + 26, py - 62]
      return frame(c, p, k.paper, fadeTone(c, x, y, w, h * 0.75, 6, 2.1), bug(c, px, py, phone ? 1.2 : 1.12), sound(c, 'ガーン', phone ? x + 92 : x + w * 0.27, phone ? y + 58 : y + h - 152, phone ? 40 : 30, { turn: -9 }), speech(c, text, bx, by, { max, size: 19, lines: 5, to: at }).svg)
    }
    const max = w * 0.66, probe = speech(c, text, 0, 0, { max, size: 20, lines: 4, loud: true }), hx = x + w * 0.52, hy = y + h * (phone ? 0.36 : 0.42)
    return frame(c, p, k.paper, lines(c, hx, hy + 20, w * 0.42, h * 0.4, w + h, 80, 2.4), hero(c, hx, hy, phone ? 1.5 : 1.42, 'fired'), speech(c, text, x + w * (phone ? 0.5 : 0.52), y + h - probe.h / 2 - 16, { max, size: 20, lines: 4, loud: true, dark: true }).svg)
  })
  return { h: H, body: page(c, c.w, H, ...body), alt: spoken(...texts) }
}

const rank = (share: number, top: number) => { const r = share / top; return r > 0.75 ? 'S' : r > 0.4 ? 'A' : r > 0.2 ? 'B' : r > 0.1 ? 'C' : 'D' }

function powers(c: Ctx): Art {
  const { phone, sheet } = c, k = c.c, spot = c.look.spot, list = (c.panel.skills?.length ? c.panel.skills : c.profile.skills).slice(0, 8), title = c.panel.title || c.words.powers, W = c.w, two = !phone && list.length > 4, rows = Math.max(two ? Math.ceil(list.length / 2) : list.length, 1), gap = 66, H = Math.max(phone ? 0 : 300, 84 + rows * gap + 14) + (phone ? 134 : 0), top = Math.max(1, ...list.map(x => x.share)), y0 = phone ? 134 : 0
  const left: P[] = phone ? [[10, 146], [430, 128], [430, H - 6], [10, H - 6]] : [[10, 6], [628, 6], [590, H - 6], [10, H - 6]], right: P[] = phone ? [[10, 6], [430, 6], [430, 116], [10, 134]] : [[642, 6], [870, 6], [870, H - 6], [604, H - 6]]
  const room = two ? 150 : phone ? 262 : 430, hx = phone ? 220 : 748, hy = phone ? 74 : H * 0.42
  const body = list.map((x, i) => {
    const col = two ? i % 2 : 0, row = two ? Math.floor(i / 2) : i, bx = 30 + col * 280, y = y0 + 72 + row * gap, mark = rank(x.share, top), w = Math.max(16, (room * x.share) / top), label = x.name
    return g({ transform: move(bx, y) }, rect(0, 0, 46, 46, { fill: mark === 'S' ? spot : k.ink }), write(sheet, mark, { font: 'dela', size: 32, x: 23, y: 23 + capHeight('dela', 32) / 2, anchor: 'middle', fill: '#fff' }),
      write(sheet, label, { font: 'dela', size: fit(label, 'dela', 20, 200), x: 58, y: 17, fill: k.ink, stroke: k.paper, width: 6 }), path(`M58 30Q${n(58 + w * 0.5)} 25 ${n(58 + w)} 29L${n(58 + w + 9)} 34 ${n(58 + w)} 41Q${n(58 + w * 0.5)} 46 58 43z`, { fill: mark === 'S' ? spot : k.ink }), write(sheet, `${Math.round(x.share)}%`, { font: 'comic', size: 18, x: 58 + w + 15, y: 42, fill: k.ink, stroke: k.paper, width: 6 }))
  })
  const empty = list.length ? '' : speech(c, c.words.noPowers, phone ? 220 : 300, y0 + (H - y0) / 2 + 12, { max: 300, size: 22 }).svg
  return {
    h: H, alt: list.length ? `${title}: ${list.map(x => `${x.name} ${Math.round(x.share)}%`).join(', ')}` : c.words.noPowers,
    body: page(c, W, H, frame(c, left, k.paper, fadeTone(c, 0, y0 + H * 0.45, W, H, 6, 1.3, true), note(c, title, 30, y0 + (phone ? 20 : 22), { size: 22, dark: true, font: 'dela', pad: 11 }).svg, write(sheet, '力', { font: 'dela', size: 40, x: phone ? 400 : 590, y: y0 + 58, anchor: 'end', fill: spot }), ...body, empty),
      frame(c, right, k.paper, lines(c, hx, hy + 8, phone ? 150 : 104, phone ? 60 : 118, 620, 90, 2.2), hero(c, hx, hy, phone ? 1.7 : 1.02, 'fired'), phone ? '' : sound(c, 'ドン', 838, 62, 44, { down: true, fill: spot }))),
  }
}

function gear(c: Ctx): Art {
  const { phone, sheet } = c, k = c.c, spot = c.look.spot, W = c.w, list = (c.panel.tools ?? []).slice(0, 24), title = c.panel.title || c.words.gear, rows = Math.max(1, Math.ceil(list.length / (phone ? 4 : 8))), per = Math.max(1, Math.ceil(list.length / rows)), size = phone ? 78 : 84, slot = Math.min(phone ? 102 : 150, (W - 40) / per), H = 84 + rows * (size + 40) + 14
  return {
    h: H, alt: `${title}: ${list.map(iconName).join(', ')}`,
    body: page(c, W, H, frame(c, [[10, 6], [W - 10, 6], [W - 10, H - 6], [10, H - 6]], k.paper, fadeTone(c, 0, 0, W, H * 0.8, 6, 1.6), path(rush(c, 10, 14, W - 20, 52, 12, { most: 0.6 }), { fill: k.ink }), note(c, title, 30, 22, { size: 22, dark: true, font: 'dela', pad: 11 }).svg, write(sheet, '技', { font: 'dela', size: 40, x: W - 30, y: 58, anchor: 'end', fill: spot, stroke: k.paper, width: 9 }),
      ...list.map((id, i) => {
        const row = Math.floor(i / per), left = row === rows - 1 ? list.length - row * per : per, x = W / 2 + ((i % per) - (left - 1) / 2) * slot - size / 2, y = 78 + row * (size + 40), dark = (i + row) % 2 === 1, name = iconName(id)
        return g({ transform: move(x, y) }, rect(5, 5, size, size, { fill: k.ink }), rect(0, 0, size, size, { fill: dark ? k.ink : '#fff', stroke: k.ink, 'stroke-width': 4 }), dark ? rect(4, 4, size - 8, size - 8, { fill: 'none', stroke: '#fff', 'stroke-width': 1.6 }) : '', ICONS[id] ? icon(id, size * 0.21, size * 0.21, size * 0.58, dark ? '#ffffff' : k.ink) : write(sheet, name.slice(0, 2).toUpperCase(), { font: 'dela', size: 30, x: size / 2, y: size / 2 + 11, anchor: 'middle', fill: dark ? '#fff' : k.ink }))
          + write(sheet, name, { font: 'comic', size: fit(name, 'comic', 17, slot - 8), x: x + size / 2, y: y + size + 22, anchor: 'middle', fill: k.ink, stroke: k.paper, width: 6 })
      }))),
  }
}

function year(c: Ctx): Art {
  const { phone, s, sheet, rnd } = c, k = c.c, spot = c.look.spot, W = c.w, H = phone ? 440 : 400, base = H - 66, tall = phone ? 214 : 238, top = Math.max(1, s.bestWeek), count = s.weeks.length, step = (W - 40) / Math.max(1, count - 1), quiet = !s.total
  const peak = quiet ? Math.floor(count / 2) : s.bestWeekAt, tops: P[] = s.weeks.map((v, i) => [20 + i * step, base - 8 - (quiet ? (i === peak ? 12 : 3) : tall * Math.pow(v / top, 0.72))])
  // The mountain: every top is a week, with a rough edge in between.
  const edge: P[] = tops.flatMap(([x, y], i): P[] => { const q = tops[i + 1]; return q ? [[x, y], [x + step * rnd.between(0.4, 0.6), (y + q[1]) / 2 + rnd.between(-3, 7)]] : [[x, y]] })
  const [px, py] = tops[peak], snow = tops.flatMap(([x, y], i) => { const h = base - y; if (h < 34 || (i && tops[i - 1][1] < y - 14 && tops[i + 1]?.[1] < y - 14)) return []; return [flick(x, y + 5, x - step * 0.5 - h * 0.04, y + h * rnd.between(0.4, 0.62), 2, 3.2), flick(x + 1, y + 9, x + step * 0.35 + h * 0.06, y + h * rnd.between(0.24, 0.42), -2, 2.2)] }).join('')
  const back: P[] = Array.from({ length: phone ? 9 : 15 }, (_, i) => [(W * i) / (phone ? 8 : 14), base - rnd.between(30, tall * 0.62)] as P), sx = Math.min(W - 120, Math.max(120, px + (px > W / 2 ? -70 : 70))), sy = Math.max(118, py + 26)
  const title = c.panel.title || c.words.year, text = c.panel.note || c.words.yearNote(s), nb = note(c, text, 0, 0, { size: 18, max: W - 90, lines: 2 }), t = note(c, title, 0, 0, { size: 24, font: 'dela', dark: true, pad: 12, max: W * 0.6, lines: 2 }), right = px < W / 2
  const wave = sheet.anim('wave', '50%{transform:rotate(9deg) scaleX(.92)}', '1.4s ease-in-out infinite', true, 'transform-box:fill-box;transform-origin:100% 0')
  return {
    h: H, alt: spoken(title, text),
    body: page(c, W, H, frame(c, [[10, 6], [W - 10, 6], [W - 10, H - 6], [10, H - 6]], k.paper, fadeTone(c, 0, 0, W, H * 0.5, 6, 1.7), circle(sx, sy, phone ? 88 : 104, { fill: spot }),
      path(Array.from({ length: 7 }, (_, i) => { const y = 60 + i * 26, x = rnd.between(20, W * 0.7); return flick(x, y, x + rnd.between(90, 260), y, 0, 2.4) }).join(''), { fill: k.paper }),
      path(`${smooth(back, false, 0.7)}V${H}H0z`, { fill: dots(c, 6, 1.5), stroke: k.ink, 'stroke-width': 2 }),
      path(`M0 ${H}V${n(base - 6)}${edge.map(([x, y]) => `L${n(x)} ${n(y)}`).join('')}L${W} ${n(base - 6)}V${H}z`, { fill: k.ink, stroke: k.paper, 'stroke-width': 2.6, 'stroke-linejoin': 'round' }), path(snow, { fill: k.paper }),
      // The hero made it to the top.
      g({ transform: move(px, py + 1, phone ? 1 : 1.15) }, g({ class: wave }, path('M-3-26C-16-32-24-22-38-29-31-20-29-17-39-11-24-11-14-17-3-19z', { fill: spot, stroke: k.ink, 'stroke-width': 1.8 })), path('M-7 0-5-15C-9-22-6-27-3-29-9-31-10-37-8-41L-11-45-6-44-4-49 0-45 4-49 6-44 11-45 8-41C10-37 9-31 3-29 6-27 9-22 5-15L7 0H1L0-9-1 0z', { fill: k.ink, stroke: k.paper, 'stroke-width': 2, 'paint-order': 'stroke' })),
      rect(0, base + 20, W, 60, { fill: k.ink }), g({ transform: move(right ? W - t.w - 30 : 30, 24) }, t.svg), write(sheet, '頂', { font: 'dela', size: 46, x: right ? W - t.w - 42 : t.w + 42, y: 62, anchor: right ? 'end' : 'start', fill: spot, stroke: k.paper, width: 10 }), g({ transform: move((W - nb.w) / 2, H - 20 - nb.h) }, nb.svg))),
  }
}

function score(c: Ctx): Art {
  const { phone, s, sheet } = c, k = c.c, spot = c.look.spot, ids = scoresOf(c.panel, s), m = ids.length, tall = 172, H = phone ? tall * m : 262
  const cuts = m === 1 ? [[10, 870, 10, 870]] : m === 2 ? [[10, 462, 10, 418], [476, 870, 432, 870]] : [[10, 320, 10, 284], [334, 600, 298, 564], [614, 870, 578, 870]]
  const body = ids.map((id, i) => {
    const y0 = phone ? i * tall : 0, [a, b, d, e] = phone ? [10, 430, 10, 430] : cuts[i], p: P[] = phone ? [[a, y0 + 6 + (i ? 7 : 0)], [b, y0 + 6 - (i ? 7 : 0)], [e, y0 + tall - 6 - (i < m - 1 ? 7 : 0)], [d, y0 + tall - 6 + (i < m - 1 ? 7 : 0)]] : [[a, 6], [b, 6], [e, 256], [d, 256]]
    const dark = i % 2 === 1, x = (a + b + d + e) / 4, w = Math.min(b - a, e - d), h = phone ? tall : 250, cy = y0 + (phone ? 86 : 132), value = num(scoreOf(s, id)), label = up(wordFor(scoreOf(s, id), c.words.score[id])), size = fit(value, 'dela', phone ? 74 : 86, w * (phone ? 0.5 : 0.74)), ink = dark ? '#fff' : k.ink, paper = dark ? k.ink : k.paper
    const rays0 = path(focus(x, cy, w * 0.4, h * 0.34, 620, Array.from({ length: 76 }, () => c.rnd.next()), c.rnd, 1.9), { fill: ink, class: flutter(c, x, cy) })
    return frame(c, p, paper, rays0, write(sheet, value, { font: 'dela', size, x, y: cy + size * 0.36, anchor: 'middle', fill: i === 0 ? spot : ink, stroke: paper, width: 13 }), write(sheet, label, { font: 'comic', size: fit(label, 'comic', 19, w * (phone ? 0.6 : 0.8)), x, y: cy + (phone ? 58 : 76), anchor: 'middle', fill: ink, stroke: paper, width: 8 }), sound(c, c.words.shout[i % 3], phone ? 74 : a + (i ? 40 : 58) + (phone ? 0 : 6), y0 + (phone ? 56 : 58), phone ? 38 : 36, { turn: -10, fill: i === 0 ? '#fff' : spot, edge: dark ? '#fff' : k.ink }))
  })
  return { h: H, body: page(c, c.w, H, ...body), alt: ids.map(id => counted(scoreOf(s, id), c.words.score[id])).join(', ') }
}

function project(c: Ctx, item: Project, i: number): Art {
  const { sheet } = c, k = c.c, spot = c.look.spot, W = c.w, H = 236, name = item.name, z = fit(name, 'dela', 34, W - 134), b = block(up(item.text || ' '), 'comic', 17.5, W - 44, 4, 0.82, 1.28), label = `${c.words.project} ${i + 1}`, kanji = `第${i + 1}話`, open = up(item.url ? c.words.open : ''), rtl = measure(name, 'dela', 1) > 0 && b.rtl
  const go = open ? `${open} ${rtl ? '←' : '→'}` : '', gw = go ? measure(go, 'comic', 17) + 24 : 0
  return {
    h: H, alt: spoken(item.name, item.text, item.tag),
    body: page(c, W, H, frame(c, [[6, 6], [W - 6, 6], [W - 6, H - 6], [6, H - 6]], k.paper, path(rays(W - 58, 62, 460, 36), { fill: k.ink, opacity: 0.07 }), rect(6, 6, W, 32, { fill: k.ink }), write(sheet, kanji, { font: 'dela', size: 18, x: 20, y: 28, fill: '#fff' }), write(sheet, up(label), { font: 'comic', size: 15, x: 30 + measure(kanji, 'dela', 18), y: 27, fill: '#fff' }),
      circle(W - 58, 62, 41, { fill: '#fff', stroke: k.ink, 'stroke-width': 4 }), ICONS[item.icon] ? icon(item.icon, W - 80, 40, 44, k.ink) : write(sheet, name.trim().slice(0, 1).toUpperCase() || '★', { font: 'dela', size: 42, x: W - 58, y: 62 + capHeight('dela', 42) / 2, anchor: 'middle', fill: spot }),
      write(sheet, name, { font: 'dela', size: z, x: rtl ? W - 112 : 20, y: 80, anchor: rtl ? 'end' : 'start', fill: k.ink }), writeBlock(sheet, b, 22, 118 - 4, { box: W - 44, fill: k.ink }),
      item.tag ? write(sheet, up(item.tag), { font: 'comic', size: 16, x: 22, y: H - 24, fill: k.ink, opacity: 0.8 }) : '', go ? g({ transform: move(W - 20 - gw, H - 50) }, rect(0, 0, gw, 32, { fill: spot, stroke: k.ink, 'stroke-width': 3 }), write(sheet, go, { font: 'comic', size: 17, x: 12, y: 22, fill: on(c, spot) })) : '')),
  }
}

function link(c: Ctx, item: Link, i: number): Art {
  const k = c.c, dark = i % 2 === 1, text = up(item.label), size = 19, w = Math.round(measure(text, 'comic', size) + 84), H = 58, ink = dark ? '#ffffff' : k.ink
  return { h: H, w, alt: item.label, body: rect(9, 10, w - 14, 44, { fill: dark ? c.look.spot : tone(c, 4, 1.3), stroke: k.ink, 'stroke-width': 2 }) + rect(4, 4, w - 14, 44, { fill: dark ? k.ink : '#fff', stroke: k.ink, 'stroke-width': 4 }) + icon(item.icon, 17, 14, 24, ink) + write(c.sheet, text, { font: 'comic', size, x: 52, y: 26 + capHeight('comic', size) / 2, fill: ink }) }
}

function outro(c: Ctx): Art {
  const { phone, sheet } = c, k = c.c, spot = c.look.spot, W = c.w, H = phone ? 330 : 256, title = c.panel.title || c.words.outro, text = c.panel.note || c.words.outroNote, hx = phone ? 322 : 716, hy = phone ? 214 : 146, x = phone ? 30 : 42, big = phone ? 66 : 88, max = phone ? 380 : 420, tz = fit(title, 'dela', phone ? 34 : 38, max)
  return {
    h: H, alt: spoken(title, text),
    body: page(c, W, H, frame(c, [[10, 6], [W - 10, 6], [W - 10, H - 10], [10, H - 10]], k.paper, circle(hx, hy + 20, phone ? 116 : 132, { fill: spot }), path(rush(c, 10, 14, W * 0.62, H - 30, phone ? 22 : 30, { left: true, most: 0.8 }), { fill: k.ink, opacity: 0.16 }), hero(c, hx, hy, phone ? 0.92 : 1, 'happy'),
      sound(c, 'つづく', x + measure('つづく', 'dela', big) / 2, phone ? 92 : 112, big, { fill: k.paper, turn: -4, still: true }), write(sheet, title, { font: 'dela', size: tz, x: x + 4, y: phone ? 138 : 166, fill: k.ink, stroke: k.paper, width: 10 }), note(c, text, x + 4, phone ? 250 : 188, { size: 18, max: phone ? 180 : 400, lines: 3 }).svg)),
  }
}

export const panels: TypeDef['panels'] = { cover, story, powers, gear, year, score, project, link, outro }
