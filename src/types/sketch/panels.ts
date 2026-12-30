/** How the sketch type draws every panel: one night on a ship that is as big as a city, in a rough pen. */
import { circle, g, move, n, path, rect } from '../../core/svg.ts'
import { flick, focus, smooth, type P } from '../../core/pen.ts'
import { block, capHeight, fit, measure, write, writeBlock } from '../../core/letter.ts'
import { counted, num, OWN, scoreOf, scoresOf, wordFor, type Art, type Ctx, type Link, type Project, type TypeDef } from '../../core/model.ts'
import { person } from '../../maker/rig.ts'
import { icon, iconName, ICONS } from '../shared/icons.ts'
import { spoken, titleLines } from '../shared/text.ts'
import { book, card, liner, portrait, walker } from './art/index.ts'
import { alive, fadeTone, haloed, inkOf, moon, note, page, panel, rain, ripples, sound, speech, tone, up, WHITE } from './kit.ts'

type Look = 'calm' | 'shadow'
/** The hero, or the character somebody made. x is the middle of the face, y is the line of the eyes. */
export const hero = (c: Ctx, look: Look = 'calm') => (c.cfg.hero === OWN ? person(c, look === 'shadow' ? 'fired' : 'cool') : portrait(c.sheet, inkOf(c), look, c.look))
const face = (c: Ctx, x: number, y: number, scale: number, look: Look = 'calm') => g({ transform: move(x - 200 * scale, y - 202 * scale, scale) }, hero(c, look))
/** The ship. x is its middle, y is the waterline. */
const ship = (c: Ctx, x: number, y: number, scale: number) => alive(c, g({ transform: move(x - 320 * scale, y - 186 * scale, scale) }, liner(c.sheet, inkOf(c))), 'swell', '0%{transform:translateY(0)}100%{transform:translateY(2.5px)}', '2.4s steps(4) infinite alternate', true)
/** A round ink seal with the emblem in it, in a box of `size`. */
function mark(c: Ctx, x: number, y: number, size: number, white = false): string {
  const text = c.cfg.emblem.replace(/[{}]/g, '') || '?', fg = white ? WHITE : c.c.ink, bg = white ? c.c.ink : WHITE, tall = fit(text, 'anton', 74, 92)
  return g({ transform: move(x, y, size / 200) }, circle(100, 100, 80, { fill: fg }), circle(100, 100, 66, { fill: 'none', stroke: bg, 'stroke-width': 5 }), circle(100, 100, 73, { fill: 'none', stroke: bg, 'stroke-width': 1.6, 'stroke-dasharray': '3 8' }),
    write(c.sheet, text, { font: 'anton', size: tall, x: 100, y: 100 + capHeight('anton', tall) / 2, anchor: 'middle', fill: bg }))
}
/** Lines of light around the hero. Every line is a day of the user's year; busy days reach further. */
function days(c: Ctx, x: number, y: number, rx: number, ry: number, far: number): string {
  const { s } = c, top = Math.max(1, s.best.count), v = s.days.filter(Boolean).map(d => Math.sqrt(d / top))
  return path(focus(x, y, rx, ry, far, v.length > 24 ? v : Array.from({ length: 48 }, () => c.rnd.between(0.1, 0.5)), c.rnd), { fill: WHITE })
}
const lines = (c: Ctx, x: number, y: number, rx: number, ry: number, far: number, fill: string, count = 70, thick = 1.8) => path(focus(x, y, rx, ry, far, Array.from({ length: count }, () => c.rnd.next()), c.rnd, thick), { fill })
/** A note, placed by its bottom left corner. */
function noteUp(c: Ctx, text: string, x: number, bottom: number, o: Parameters<typeof note>[4] = {}): string {
  const probe = note(c, text, 0, 0, o)
  return g({ transform: move(x, bottom - probe.h) }, probe.svg)
}

function cover(c: Ctx): Art {
  const { phone, s, cfg, words, sheet } = c, k = c.c, W = c.w, H = phone ? 730 : 520
  const [ax, ay, aw, ah] = phone ? [10, 190, 420, 380] : [10, 10, 420, 500], [bx, by, bw, bh] = phone ? [10, 10, 420, 170] : [440, 10, 430, 236], [sx, sy, sw, sh] = phone ? [10, 580, 420, 140] : [440, 256, 430, 254]
  const z = phone ? 0.95 : 1.2, hx = ax + aw / 2, hy = phone ? 346 : 226
  const big = counted(s.total, words.contributions), small = c.panel.note || words.coverNote(s), tagline = cfg.tagline || words.tagline, chapter = `${words.issue} ${num(s.issue)}`, label = `No.${s.issue}`, called = up(c.panel.burst || chapter)
  // The name is as tall as its box allows. The seal with the emblem stands next to it.
  const seat = phone ? 78 : 96, tx = bx + 18, tw = bw - 44 - seat, th = phone ? 66 : 112, ty = by + 54
  const rows = titleLines(up(cfg.name) || 'HERO', 'anton', tw, th, { split: 9, gap: 0.16 })
  const name = rows.map(r => write(sheet, r.text, { font: 'anton', size: r.size, x: r.rtl ? tx + tw : tx, y: ty + r.y, anchor: r.rtl ? 'end' : 'start', fill: k.ink })).join('')
  const lw = measure(label, 'anton', 20), tag = up(tagline), tz = fit(tag, 'comic', 17, bw - 36)
  const head = rect(tx - 2, by + 14, lw + 16, 28, { fill: k.ink }) + write(sheet, label, { font: 'anton', size: 20, x: tx + 6, y: by + 36, fill: WHITE }) + path(`M${n(tx + lw + 30)} ${by + 20}l8 8-8 8-8-8z`, { fill: k.ink }) + write(sheet, called, { font: 'comic', size: fit(called, 'comic', 16, bw - lw - 80), x: tx + lw + 46, y: by + 34, fill: k.ink })
  const sea = sy + sh - (phone ? 46 : 84), told = `${big}. ${small}`
  return {
    h: H, alt: spoken(cfg.name, tagline, chapter, c.panel.burst, big, small),
    body: page(c, W, H,
      panel(c, ax, ay, aw, ah, k.ink, days(c, hx, hy + 40 * z, 118 * z, 150 * z, 760), haloed(c, face(c, hx, hy, z)), phone ? noteUp(c, told, ax + 12, ay + ah - 12, { size: 16, max: aw - 70, lines: 3 }) : ''),
      panel(c, bx, by, bw, bh, k.paper, fadeTone(c, bx, by + bh * 0.45, bw, bh * 0.55, 5, 1.2, true), head, name, write(sheet, tag, { font: 'comic', size: tz, x: rows[0].rtl ? bx + bw - 18 : tx, y: ty + th + (phone ? 28 : 34), anchor: rows[0].rtl ? 'end' : 'start', fill: k.ink, stroke: k.paper, width: 6 }), mark(c, bx + bw - seat - 12, by + (phone ? 44 : 58), seat)),
      panel(c, sx, sy, sw, sh, k.paper, rect(sx, sy, sw, sh, { fill: tone(c, 5, 1.4) }), moon(c, sx + sw - (phone ? 62 : 84), sy + (phone ? 40 : 62), phone ? 26 : 40), ship(c, sx + sw * 0.47, sea + 2, phone ? 0.56 : 0.6), rain(c, sx, sy, sw, sea - sy, phone ? 26 : 40), rect(sx, sea, sw, sy + sh - sea, { fill: k.ink }), ripples(c, sx, sea, sw, sy + sh - sea, phone ? 30 : 46), phone ? '' : noteUp(c, told, sx + 12, sy + sh - 12, { size: 16, max: sw - 110, lines: 3 }))),
  }
}

function story(c: Ctx): Art {
  const { phone, s } = c, k = c.c, told = c.words.story(c.profile, s), texts = (c.panel.lines?.length ? c.panel.lines.map((l, i) => l.trim() || told[i]) : told).slice(0, 3), count = texts.length, tall = 260, H = phone ? count * tall : 380
  const cuts = count === 1 ? [[10, 860]] : count === 2 ? [[10, 470], [490, 380]] : [[10, 330], [350, 250], [610, 260]]
  const body = texts.map((text, i) => {
    const [x, w] = phone ? [10, 420] : cuts[i], y = phone ? i * tall + 5 : 6, h = phone ? tall - 10 : 368
    if (i === 0) {
      // He speaks: the face on the right, the words on the left.
      const side = phone || count === 1, max = side ? w * 0.42 : w * 0.56, probe = speech(c, text, 0, 0, { max, size: 18, lines: 7 }), z = side ? 0.74 : 0.8
      const hx = side ? x + w * 0.74 : x + w * 0.56, hy = side ? y + h * 0.6 : Math.max(y + probe.h + 96, y + h - 150), bx = x + 14 + probe.w / 2, by = y + 14 + probe.h / 2
      return panel(c, x, y, w, h, k.paper, fadeTone(c, x, y, w, h * 0.7, 5, 1.3), face(c, hx, hy, z), speech(c, text, bx, by, { max, size: 18, lines: 7, to: side ? [hx - 66, hy + 30] : [hx - 16, hy - 78] }).svg)
    }
    if (i === 1) {
      // The one he is looking for: the joker in the deck.
      const max = phone ? 190 : w * 0.62, probe = speech(c, text, 0, 0, { max, size: 18, lines: 6 }), bx = phone ? x + w - 18 - probe.w / 2 : x + w / 2, by = y + 16 + probe.h / 2, cx = phone ? x + 110 : x + w * 0.5, cy = phone ? y + h * 0.54 : y + h - 118, z = phone ? 1 : 1.05
      return panel(c, x, y, w, h, k.paper, rect(x, y, w, h, { fill: tone(c, 5, 1.5) }), lines(c, cx, cy, 78, 100, 520, k.ink, 60, 2.2),
        alive(c, g({ transform: `translate(${n(cx)} ${n(cy)}) rotate(-11) scale(${z}) translate(-65 -90)` }, card(c.sheet, inkOf(c))), 'float', '0%{transform:translateY(0)}100%{transform:translateY(-7px)}', '1.6s steps(5) infinite alternate', true), sound(c, 'ゴゴゴ', phone ? x + w - 70 : x + 62, y + h - 26, 26, { turn: -6 }), speech(c, text, bx, by, { max, size: 18, lines: 6, to: phone ? [cx + 52, cy - 30] : [cx + 30, cy - 92] }).svg)
    }
    // Found: the eyes, very close, in the dark.
    const max = w * 0.7, probe = speech(c, text, 0, 0, { max, size: 20, lines: 4, loud: true }), hx = x + w * 0.5, hy = y + h * (phone ? 0.4 : 0.36), z = phone ? 1.5 : 1.7
    return panel(c, x, y, w, h, k.ink, alive(c, lines(c, hx, hy + 20, w * 0.5, h * 0.42, w + h, WHITE, 90, 2.2), 'jolt', '0%{transform:none}50%{transform:rotate(1.6deg)}', '.3s steps(1) infinite', false, 'transform-box:fill-box;transform-origin:center'), haloed(c, face(c, hx, hy, z, 'shadow'), 4), speech(c, text, x + w * 0.5, y + h - probe.h / 2 - 14, { max, size: 20, lines: 4, loud: true, dark: true }).svg)
  })
  return { h: H, body: page(c, c.w, H, ...body), alt: spoken(...texts) }
}

const rank = (share: number, top: number) => { const r = share / top; return r > 0.75 ? 'S' : r > 0.4 ? 'A' : r > 0.2 ? 'B' : r > 0.1 ? 'C' : 'D' }

function powers(c: Ctx): Art {
  const { phone, sheet } = c, k = c.c, list = (c.panel.skills?.length ? c.panel.skills : c.profile.skills).slice(0, 8), title = c.panel.title || c.words.powers, W = c.w
  const two = !phone && list.length > 4, rows = Math.max(two ? Math.ceil(list.length / 2) : list.length, 1), gap = 62, top = Math.max(1, ...list.map(x => x.share)), side = phone ? 150 : 0, H = Math.max(phone ? 0 : 300, 88 + rows * gap + 14) + side
  const [lx, ly, lw, lh] = phone ? [10, side, 420, H - side - 6] : [10, 6, 600, H - 12], [rx, ry, rw, rh] = phone ? [10, 6, 420, side - 16] : [620, 6, 250, H - 12]
  const room = two ? 150 : phone ? 250 : 400, hx = rx + rw / 2, hy = phone ? ry + rh * 0.5 : ry + rh * 0.4
  const body = list.map((x, i) => {
    const col = two ? i % 2 : 0, row = two ? Math.floor(i / 2) : i, bx = lx + 20 + col * 286, y = ly + 72 + row * gap, m = rank(x.share, top), best = m === 'S', w = Math.max(16, (room * x.share) / top)
    return g({ transform: move(bx, y) }, rect(0, 0, 44, 44, { fill: best ? k.ink : WHITE, stroke: k.ink, 'stroke-width': 3 }), write(sheet, m, { font: 'anton', size: 30, x: 22, y: 22 + capHeight('anton', 30) / 2, anchor: 'middle', fill: best ? WHITE : k.ink }),
      write(sheet, up(x.name), { font: 'anton', size: fit(up(x.name), 'anton', 21, 200), x: 56, y: 18, fill: k.ink, stroke: k.paper, width: 5 }), path(`M56 28Q${n(56 + w * 0.5)} 24 ${n(56 + w)} 27L${n(56 + w + 8)} 33 ${n(56 + w)} 40Q${n(56 + w * 0.5)} 44 56 41z`, { fill: k.ink }), write(sheet, `${Math.round(x.share)}%`, { font: 'comic', size: 17, x: 56 + w + 14, y: 40, fill: k.ink, stroke: k.paper, width: 5 }))
  })
  const empty = list.length ? '' : speech(c, c.words.noPowers, lx + lw / 2, ly + lh / 2 + 16, { max: 300, size: 21 }).svg
  return {
    h: H, alt: list.length ? `${title}: ${list.map(x => `${x.name} ${Math.round(x.share)}%`).join(', ')}` : c.words.noPowers,
    body: page(c, W, H, panel(c, lx, ly, lw, lh, k.paper, fadeTone(c, lx, ly + lh * 0.4, lw, lh * 0.6, 5, 1.2, true), note(c, title, lx + 20, ly + 16, { size: 21, dark: true, font: 'anton', pad: 10 }).svg, write(sheet, '力', { font: 'dela', size: 36, x: lx + lw - 20, y: ly + 50, anchor: 'end', fill: k.ink, stroke: k.paper, width: 6 }), ...body, empty),
      panel(c, rx, ry, rw, rh, k.ink, lines(c, hx, hy + 10, phone ? 170 : 96, phone ? 60 : 120, 640, WHITE, 90, 2.2), haloed(c, face(c, hx, hy, phone ? 1.6 : 0.98, 'shadow'), phone ? 5 : 6), phone ? '' : sound(c, 'ズズズ', rx + rw - 30, ry + 44, 30, { down: true }))),
  }
}

function gear(c: Ctx): Art {
  const { phone, sheet } = c, k = c.c, W = c.w, list = (c.panel.tools ?? []).slice(0, 24), title = c.panel.title || c.words.gear, text = c.panel.note ?? ''
  const most = phone ? 4 : 6, rows = Math.max(1, Math.ceil(list.length / most)), per = Math.max(1, Math.ceil(list.length / rows)), size = phone ? 72 : 76, side = phone ? 150 : 0, H = 80 + rows * (size + 38) + 12 + side
  const [bx, by, bw, bh] = phone ? [10, 6, 420, side - 16] : [10, 6, 210, H - 12], [ix, iy, iw, ih] = phone ? [10, side, 420, H - side - 6] : [230, 6, 640, H - 12], slot = Math.min(phone ? 100 : 104, (iw - 24) / per), z = Math.min((bw - 16) / 260, (bh - 12) / 240, 0.9)
  const told = text ? note(c, text, 0, 0, { size: 15, max: phone ? 210 : iw - 220, lines: 2 }) : null
  return {
    h: H, alt: spoken(`${title}: ${list.map(iconName).join(', ')}`, text),
    body: page(c, W, H,
      panel(c, bx, by, bw, bh, k.paper, rect(bx, by, bw, bh, { fill: tone(c, 5, 1.4) }), g({ transform: move(phone ? bx + 16 : bx + (bw - 260 * z) / 2, by + (bh - 240 * z) / 2, z) }, book(sheet, inkOf(c))), phone && told ? g({ transform: move(bx + bw - told.w - 12, by + bh - told.h - 12) }, told.svg) : '', sound(c, 'ペラ', phone ? bx + bw - 50 : bx + 38, by + 32, 22, { turn: -8 })),
      panel(c, ix, iy, iw, ih, k.paper, fadeTone(c, ix, iy, iw, ih * 0.7, 5, 1.3), note(c, title, ix + 18, iy + 16, { size: 21, dark: true, font: 'anton', pad: 10 }).svg, !phone && told ? g({ transform: move(ix + iw - told.w - 16, iy + 16) }, told.svg) : '',
        ...list.map((id, i) => {
          const row = Math.floor(i / per), left = row === rows - 1 ? list.length - row * per : per, x = ix + iw / 2 + ((i % per) - (left - 1) / 2) * slot - size / 2, y = iy + 72 + row * (size + 38), dark = (i + row) % 2 === 1, label = iconName(id)
          return g({ transform: move(x, y) }, rect(4, 4, size, size, { fill: k.ink }), rect(0, 0, size, size, { fill: dark ? k.ink : WHITE, stroke: k.ink, 'stroke-width': 3 }), dark ? rect(4, 4, size - 8, size - 8, { fill: 'none', stroke: WHITE, 'stroke-width': 1.4 }) : '', ICONS[id] ? icon(id, size * 0.22, size * 0.22, size * 0.56, dark ? WHITE : k.ink) : write(sheet, label.slice(0, 2).toUpperCase(), { font: 'anton', size: 30, x: size / 2, y: size / 2 + 12, anchor: 'middle', fill: dark ? WHITE : k.ink }))
            + write(sheet, label, { font: 'comic', size: fit(label, 'comic', 15.5, slot - 6), x: x + size / 2, y: y + size + 22, anchor: 'middle', fill: k.ink, stroke: k.paper, width: 5 })
        }))),
  }
}

function year(c: Ctx): Art {
  const { phone, s, rnd } = c, k = c.c, W = c.w, H = phone ? 380 : 340, base = H - 58, tall = phone ? 96 : 104, top = Math.max(1, s.bestWeek), count = s.weeks.length, step = (W - 20) / Math.max(1, count - 1), quiet = !s.total
  const peak = quiet ? Math.floor(count / 2) : s.bestWeekAt, high = (v: number, i: number) => (quiet ? (i === peak ? 12 : 3) : tall * Math.pow(v / top, 0.72)), raw = s.weeks.map(high), near = (i: number, d: number) => raw[i + d] ?? raw[i], swell = raw.map((v, i) => (i === peak ? v : phone ? (near(i, -2) + near(i, 2)) * 0.12 + (near(i, -1) + near(i, 1)) * 0.22 + v * 0.32 : (near(i, -1) + near(i, 1)) * 0.25 + v * 0.5)), tops: P[] = swell.map((v, i) => [10 + i * step, base - 8 - v])
  // The ship sails far away, where the year was calm, so the waves never hide it.
  const z = phone ? 0.3 : 0.42, span = Math.min(count, Math.ceil((640 * z) / step)), calm = (i: number) => Math.max(...swell.slice(i, i + span))
  let from = 0
  for (let i = 1; i + span <= count; i++) if (calm(i) < calm(from)) from = i
  const horizon = base - tall - 24, shipX = Math.min(W - 330 * z - 12, Math.max(330 * z + 12, 10 + (from + span / 2) * step)), moonX = shipX > W / 2 ? W * 0.3 : W * 0.72
  // Foam on every wave that stands above its neighbours.
  const foam = tops.flatMap(([x, y], i) => { const h = base - y; if (h < 30 || (tops[i - 1] && tops[i - 1][1] < y) || (tops[i + 1] && tops[i + 1][1] < y)) return []; return [flick(x, y + 4, x - step * 0.8 - h * 0.05, y + h * rnd.between(0.34, 0.56), 3, 3), flick(x + 2, y + 8, x + step * 0.5 + h * 0.05, y + h * rnd.between(0.2, 0.36), -2, 2.2)] }).join('')
  const [px, py] = tops[peak], title = c.panel.title || c.words.year, text = c.panel.note || c.words.yearNote(s), nb = note(c, text, 0, 0, { size: 17, max: W - 90, lines: 2 }), t = note(c, title, 0, 0, { size: 22, font: 'anton', dark: true, pad: 11, max: W * 0.6, lines: 2 }), right = moonX < W / 2
  return {
    h: H, alt: spoken(title, text),
    body: page(c, W, H, panel(c, 10, 6, W - 20, H - 12, k.paper, rect(0, 0, W, H, { fill: tone(c, 5, 1.4) }), moon(c, moonX, phone ? 84 : 74, phone ? 40 : 44),
      ship(c, shipX, horizon + 2, z), rain(c, 0, 0, W, horizon, phone ? 36 : 64), rect(0, horizon, W, H, { fill: WHITE }), rect(0, horizon, W, H, { fill: tone(c, 4, 1.5) }), path(`M0 ${n(horizon)}H${W}`, { stroke: k.ink, 'stroke-width': 2 }), ripples(c, 0, horizon, W, base - horizon, phone ? 24 : 44).replace(WHITE, k.ink),
      path(`M0 ${H}V${n(tops[0][1])}${smooth(tops, false, 1).replace('M', 'L')}V${H}z`, { fill: k.ink, stroke: WHITE, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }), path(foam, { fill: WHITE }), ripples(c, 0, base - 26, W, H - base - 30, phone ? 16 : 30),
      // The highest wave of the year.
      path(`M${n(px - 7)} ${n(py - 22)}h14l-7 12z`, { fill: k.ink, stroke: WHITE, 'stroke-width': 2 }),
      g({ transform: move(right ? W - t.w - 26 : 26, 22) }, t.svg), g({ transform: move((W - nb.w) / 2, H - 20 - nb.h) }, nb.svg))),
  }
}

function score(c: Ctx): Art {
  const { phone, s, sheet } = c, k = c.c, ids = scoresOf(c.panel, s), m = ids.length, tall = 170, H = phone ? tall * m : 250
  const body = ids.map((id, i) => {
    const w = phone ? 420 : (860 - (m - 1) * 10) / m, x = phone ? 10 : 10 + i * (w + 10), y = phone ? i * tall + 5 : 6, h = phone ? tall - 10 : 238, dark = i % 2 === 1, cx = x + w / 2, cy = y + h / 2
    const value = num(scoreOf(s, id)), label = up(wordFor(scoreOf(s, id), c.words.score[id])), size = fit(value, 'anton', phone ? 84 : 100, w * 0.62), fg = dark ? WHITE : k.ink, bg = dark ? k.ink : k.paper
    return panel(c, x, y, w, h, bg, lines(c, cx, cy, w * 0.36, h * 0.36, 640, fg, 76, 1.9), write(sheet, value, { font: 'anton', size, x: cx, y: cy + capHeight('anton', size) / 2 - 10, anchor: 'middle', fill: fg, stroke: bg, width: 14 }),
      write(sheet, label, { font: 'comic', size: fit(label, 'comic', 18, w * 0.8), x: cx, y: cy + capHeight('anton', size) / 2 + 20, anchor: 'middle', fill: fg, stroke: bg, width: 8 }), sound(c, c.words.shout[i % 3], x + 56, y + 44, 28, { turn: -8, fill: dark ? k.ink : WHITE, edge: dark ? WHITE : k.ink }))
  })
  return { h: H, body: page(c, c.w, H, ...body), alt: ids.map(id => counted(scoreOf(s, id), c.words.score[id])).join(', ') }
}

function project(c: Ctx, item: Project, i: number): Art {
  const { sheet } = c, k = c.c, W = c.w, H = 236, title = up(item.name), z = fit(title, 'anton', 36, W - 136), b = block(up(item.text || ' '), 'comic', 16.5, W - 48, 3, 0.86, 1.3), label = `${c.words.project} ${String(i + 1).padStart(2, '0')}`, kanji = `第${i + 1}話`, open = up(item.url ? c.words.open : ''), rtl = measure(item.name, 'anton', 1) > 0 && b.rtl
  const go = open ? `${open} ${rtl ? '←' : '→'}` : '', gw = go ? measure(go, 'comic', 16) + 24 : 0
  return {
    h: H, alt: spoken(item.name, item.text, item.tag),
    body: page(c, W, H, panel(c, 5, 5, W - 10, H - 10, k.paper, fadeTone(c, 5, H * 0.5, W - 10, H * 0.5, 5, 1.1, true), rect(5, 5, W - 10, 32, { fill: k.ink }), write(sheet, kanji, { font: 'dela', size: 17, x: 20, y: 28, fill: WHITE }), write(sheet, up(label), { font: 'comic', size: 15, x: 30 + measure(kanji, 'dela', 17), y: 27, fill: WHITE }),
      circle(W - 58, 62, 40, { fill: WHITE, stroke: k.ink, 'stroke-width': 3 }), ICONS[item.icon] ? icon(item.icon, W - 80, 40, 44, k.ink) : mark(c, W - 91, 30, 66),
      write(sheet, title, { font: 'anton', size: z, x: rtl ? W - 116 : 22, y: 84, anchor: rtl ? 'end' : 'start', fill: k.ink }), writeBlock(sheet, b, 24, 112, { box: W - 48, fill: k.ink }),
      item.tag ? write(sheet, up(item.tag), { font: 'comic', size: 15, x: 24, y: H - 26, fill: k.ink }) : '', go ? g({ transform: move(W - 22 - gw, H - 50) }, rect(0, 0, gw, 30, { fill: k.ink }), write(sheet, go, { font: 'comic', size: 16, x: 12, y: 21, fill: WHITE })) : '')),
  }
}

function link(c: Ctx, item: Link, i: number): Art {
  const k = c.c, dark = i % 2 === 0, text = up(item.label), size = 18, w = Math.round(measure(text, 'comic', size) + 78), H = 54, fg = dark ? WHITE : k.ink
  return { h: H, w, alt: item.label, body: rect(4, 5, w - 8, 44, { fill: dark ? k.ink : WHITE, stroke: c.c.line ?? k.ink, 'stroke-width': 3 }) + icon(item.icon, 17, 15, 24, fg) + write(c.sheet, text, { font: 'comic', size, x: 52, y: 27 + capHeight('comic', size) / 2, fill: fg }) }
}

function outro(c: Ctx): Art {
  const { phone, sheet } = c, k = c.c, W = c.w, H = phone ? 470 : 290, title = c.panel.title || c.words.outro, text = c.panel.note || c.words.outroNote
  const [tx, ty, tw, th] = phone ? [10, 250, 420, 214] : [10, 6, 480, H - 12], [x, y, w, h] = phone ? [10, 6, 420, 234] : [500, 6, 370, H - 12], big = phone ? 70 : 84, tz = fit(up(title), 'anton', 40, tw - 60)
  // A corridor of the ship: everything runs to the door at the end.
  const vx = x + w * 0.5, vy = y + h * 0.4, dw = 30, dh = 44, far: P[] = [[vx - dw, vy - dh], [vx + dw, vy - dh], [vx + dw, vy + dh], [vx - dw, vy + dh]], near: P[] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
  const at = (i: number, t: number): P => [far[i][0] + (near[i][0] - far[i][0]) * t, far[i][1] + (near[i][1] - far[i][1]) * t]
  let hall = far.map((p, i) => `M${n(p[0])} ${n(p[1])}L${n(near[i][0])} ${n(near[i][1])}`).join('')
  for (const t of [0.12, 0.3, 0.56, 0.9]) hall += `M${at(0, t).map(n).join(' ')}L${at(3, t).map(n).join(' ')}M${at(1, t).map(n).join(' ')}L${at(2, t).map(n).join(' ')}M${at(0, t).map(n).join(' ')}L${at(1, t).map(n).join(' ')}`
  const z = (h * 0.86) / 420, floor = `M${far[3].map(n).join(' ')}L${far[2].map(n).join(' ')} ${near[2].map(n).join(' ')} ${near[3].map(n).join(' ')}z`
  return {
    h: H, alt: spoken(title, text),
    body: page(c, W, H,
      panel(c, x, y, w, h, k.paper, path(floor, { fill: tone(c, 5, 1.5) }), rect(vx - dw, vy - dh, dw * 2, dh * 2, { fill: k.ink }), path(hall, { fill: 'none', stroke: k.ink, 'stroke-width': 1.8 }), g({ transform: move(vx + 4 - 150 * z, y + h - 10 - 404 * z, z) }, walker(sheet, inkOf(c))), sound(c, 'ザッ', x + 52, y + h - 30, 26, { turn: -8 })),
      panel(c, tx, ty, tw, th, k.paper, fadeTone(c, tx, ty + th * 0.5, tw, th * 0.5, 5, 1.2, true), sound(c, 'つづく', tx + 30 + measure('つづく', 'dela', big) / 2, ty + (phone ? 84 : 104), big, { fill: k.ink, edge: WHITE, turn: -4 }),
        write(sheet, up(title), { font: 'anton', size: tz, x: tx + 32, y: ty + (phone ? 132 : 164), fill: k.ink, stroke: k.paper, width: 8 }), note(c, text, tx + 32, ty + (phone ? 150 : 186), { size: 17, max: tw - 190, lines: 3 }).svg, mark(c, tx + tw - (phone ? 104 : 132), ty + th - (phone ? 104 : 128), phone ? 92 : 112))),
  }
}

export const panels: TypeDef['panels'] = { cover, story, powers, gear, year, score, project, link, outro }
