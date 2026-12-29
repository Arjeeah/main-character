/** How the anime type draws every panel. */
import { circle, ellipse, g, move, n, path, rect } from '../../core/svg.ts'
import { flick, rays, roundRect } from '../../core/pen.ts'
import { luminance, mix, shade, tint } from '../../core/color.ts'
import { block, capHeight, fit, isRtl, measure, reach, write, writeBlock } from '../../core/letter.ts'
import { counted, heroOf, num, scoreOf, scoresOf, type Art, type Ctx, type Link, type Mood, type Project, type TypeDef, wordFor } from '../../core/model.ts'
import { icon, iconColor, iconName, ICONS } from '../shared/icons.ts'
import { spoken, titleLines } from '../shared/text.ts'
import { rise } from '../../maker/rig.ts'
import { figure } from './figure.ts'
import { cloud, drift, dust, glass, glowText, petals, sky, sparkle, still, town, upright, wires } from './kit.ts'

/** The hero. x is the middle of the face, y is the line of the eyes. */
const hero = (c: Ctx, x: number, y: number, scale: number, mood: Mood = 'cool') => g({ transform: move(x - 200 * scale, y - 202 * scale, scale) }, figure(c, mood))
const twinkle = (c: Ctx, i: number) => c.sheet.anim(`tw${i}`, '50%{opacity:.35}', `${[2.6, 3.4, 4.3][i]}s ease-in-out infinite`, true)

function cover(c: Ctx): Art {
  const { phone, s, cfg, words, sheet } = c, k = c.c, W = c.w, H = phone ? 660 : 446, hx = phone ? 220 : 648, z = phone ? 1.14 : 1.18, eyes = phone ? 372 : 214, hy = eyes - rise(cfg, eyes, z)
  const big = `${counted(s.total, words.contributions)}`, small = c.panel.note || words.coverNote(s), tagline = cfg.tagline || words.tagline, episode = `${words.issue} ${num(s.issue)}`
  // Twin tails and signs around the head are wide, so the name stops a little earlier.
  const tx = phone ? 34 : 44, tw = phone ? 330 : c.look.hair === 'twin' || c.look.halo ? 378 : 408, th = phone ? 92 : 128, ty = phone ? 84 : 112, rows = titleLines(cfg.name || 'Hero', 'mincho', tw, th, { split: 10, most: phone ? 92 : 124, gap: 0.1, room: phone ? [20, 4] : [36, 10] })
  const title = rows.map(r => glowText(c, r.text, { font: 'mincho', size: r.size, x: r.rtl ? tx + tw : tx, y: ty + r.y, anchor: r.rtl ? 'end' : 'start', fill: '#ffffff' })).join(''), burst = c.panel.burst?.trim()
  const by = phone ? 560 : 340, cap = fit(big, 'maru', phone ? 25 : 27, phone ? 370 : 400), sb = block(small, 'maru', phone ? 18 : 18.5, phone ? 370 : 400, 2, 0.8, 1.4), rtl = sb.rtl, edge = rtl ? tx + tw : tx
  // Darker behind the words. On wide pictures it stays behind the hero.
  const dim = rect(0, 0, W * (phone ? 1 : 0.6), phone ? 220 : H, { fill: phone ? sheet.fade([[0, k.deep, 0.5], [1, k.deep, 0]]) : sheet.fade([[0, k.deep, 0.5], [1, k.deep, 0]], 0, 0, 1, 0) }) + rect(0, by - 60, W, H - by + 60, { fill: sheet.fade([[0, k.deep, 0], [0.75, k.deep, 0.72]]) })
  return {
    h: H, alt: spoken(cfg.name, tagline, episode, big, small, burst),
    body: still(c, 4, 4, W - 8, H - 8, sky(c, W, H, { sun: phone ? [330, 250, 34] : [470, 238, 38] }),
      cloud(c, phone ? -60 : -80, H * 0.86, phone ? 330 : 520, phone ? 170 : 190, drift(c, 'driftA', 18, 34)), cloud(c, phone ? 190 : 520, H * 0.8, phone ? 360 : 470, phone ? 210 : 240, drift(c, 'driftB', -22, 42)), cloud(c, phone ? 40 : 330, H * 0.42, phone ? 170 : 210, 46, drift(c, 'driftC', 30, 50)),
      town(c, W, H - (phone ? 118 : 92), phone ? 118 : 92, k.land2), wires(phone ? 66 : 488, phone ? 300 : 158, H, W, k.land), town(c, W, H - 46, 60, k.land, k.gold),
      phone ? '' : dim, hero(c, hx, hy, z), phone ? dim : '', petals(c, W, H, (x, y) => Math.hypot((x - hx) / (92 * z), (y - hy) / (120 * z)) > 1),
      write(sheet, episode, { font: 'maru', size: 19, x: rtl ? edge : tx + 34, y: phone ? 52 : 62, anchor: rtl ? 'end' : 'start', fill: '#fff', track: rtl ? 0 : 60 }), rtl ? '' : path(`M${tx} ${phone ? 45 : 55}h24`, { stroke: k.gold, 'stroke-width': 3 }), title,
      write(sheet, tagline, { font: 'maru', size: fit(tagline, 'maru', 24, tw - 20), x: edge, y: ty + th + (phone ? 30 : 40), anchor: rtl ? 'end' : 'start', fill: '#fff', stroke: k.deep, width: 4 }),
      upright(c, `第${s.issue}話`, W - 38, 52, phone ? 21 : 24, '#ffffff', 'mincho', k.deep),
      burst ? g({ transform: move(rtl ? edge - measure(episode, 'maru', 19) - measure(burst, 'maru', 18) - 50 : tx + 58 + measure(episode, 'maru', 19, 60), phone ? 28 : 38) }, path(roundRect(0, 0, measure(burst, 'maru', 18) + 28, 34, 17), { fill: k.accent }), write(sheet, burst, { font: 'maru', size: 18, x: 14, y: 23, fill: k.deep })) : '',
      write(sheet, big, { font: 'maru', size: cap, x: edge, y: by + 8, anchor: rtl ? 'end' : 'start', fill: '#fff' }), writeBlock(sheet, sb, tx, by + 24, { box: tw, fill: '#fff' })),
  }
}

function story(c: Ctx): Art {
  const { phone, sheet, cfg } = c, k = c.c, W = c.w, own = (c.panel.lines ?? []).map(l => l.trim()).filter(Boolean), texts = (own.length ? own : c.words.story(c.profile, c.s)).slice(0, 3), max = W - (phone ? 76 : 130)
  // The last line leaves room for the small arrow behind it.
  const parts = texts.map((t, i) => block(t, 'maru', phone ? 20 : 22, i === texts.length - 1 ? max - 34 : max, 5, 0.8, 1.42)), textH = parts.reduce((h, b) => h + b.h + 13, 0), boxH = textH + 52, H = (phone ? 330 : 300) + boxH * 0.62, by = H - boxH - 18, name = cfg.name, nz = fit(name, 'maru', 21, 230), nw = measure(name, 'maru', nz) + 40, rtl = isRtl(texts[0] ?? ''), left = isRtl(texts.at(-1) ?? '')
  let y = by + 40
  const lines = parts.map((b, i) => { const line = writeBlock(sheet, b, phone ? 38 : 64, y, { box: max, fill: i === texts.length - 1 && i ? k.gold : '#ffffff' }); y += b.h + 13; return line })
  const hop = sheet.anim('hop', '50%{transform:translateY(5px)}', '1.1s ease-in-out infinite', true), rail = phone ? 170 : 176, hx = phone ? 220 : 440
  return {
    h: H, alt: spoken(...texts),
    body: still(c, 4, 4, W - 8, H - 8, sky(c, W, H, { sun: [W * 0.18, 120, 26] }), cloud(c, W * 0.42, 250, W * 0.66, 150, drift(c, 'driftA', -16, 36)), cloud(c, -60, 220, W * 0.36, 78, drift(c, 'driftB', 20, 44)), town(c, W, 206, 90, k.land2),
      // A school roof with its fence.
      path(Array.from({ length: Math.ceil(W / 34) + 1 }, (_, i) => `M${i * 34} ${rail}v140`).join(''), { stroke: k.land, 'stroke-width': 3, opacity: 0.7 }), rect(0, rail - 5, W, 7, { fill: k.land }), rect(0, rail + 66, W, 4, { fill: k.land, opacity: 0.7 }), rect(0, rail + 120, W, H, { fill: k.land }),
      hero(c, hx, phone ? 162 : 152, phone ? 0.96 : 1, 'happy'), glass(c, phone ? 16 : 34, by, W - (phone ? 32 : 68), boxH), g({ transform: move(rtl ? W - (phone ? 34 : 62) - nw : phone ? 34 : 62, by - 20) }, path(roundRect(0, 0, nw, 40, 20), { fill: k.accent }), write(sheet, name, { font: 'maru', size: nz, x: nw / 2, y: 20 + capHeight('maru', nz) / 2, anchor: 'middle', fill: k.deep })), ...lines,
      g({ class: hop }, path(`M${left ? (phone ? 34 : 58) : W - (phone ? 50 : 76)} ${H - 42}h18l-9 11z`, { fill: k.gold }))),
  }
}

function powers(c: Ctx): Art {
  const { phone, sheet, s, cfg } = c, k = c.c, W = c.w, list = (c.panel.skills?.length ? c.panel.skills : c.profile.skills).slice(0, 8), title = c.panel.title || c.words.powers, job = heroOf(cfg), top = Math.max(1, ...list.map(x => x.share))
  const rows = Math.max(1, list.length), step = phone ? 50 : Math.max(38, Math.min(50, 230 / rows)), y0 = phone ? 268 : 26, wx = phone ? 18 : 372, ww = phone ? W - 36 : W - 404, wh = 92 + rows * step + 20, H = phone ? y0 + wh + 20 : Math.max(330, wh + 52), wy = phone ? y0 : (H - wh) / 2, hx = phone ? 220 : 194
  const colors = [k.accent, k.gold, k.petal, tint(k.accent, 0.35)], role = cfg.lang === 'ar' ? '' : job.role, rtl = isRtl(title)
  const shineOn = sheet.anim('sheen', '0%,55%{transform:translateX(-300px)}85%,100%{transform:translateX(620px)}', '6s ease-in-out infinite')
  return {
    h: H, alt: list.length ? `${title}: ${list.map(x => `${x.name} ${Math.round(x.share)}%`).join(', ')}` : c.words.noPowers,
    body: still(c, 4, 4, W - 8, H - 8, rect(0, 0, W, H, { fill: sheet.fade([[0, k.n1], [1, k.n2]]) }), circle(hx, phone ? 190 : H * 0.62, phone ? 190 : 230, { fill: sheet.glow([[0, k.accent, 0.62], [1, k.accent, 0]]) }),
      path(rays(hx, phone ? 190 : H * 0.6, 720, 18), { fill: '#fff', opacity: 0.05 }), ...[96, 128].map(r => circle(hx, phone ? 170 : H * 0.5, r, { fill: 'none', stroke: k.gold, 'stroke-width': 1.6, opacity: 0.5, 'stroke-dasharray': r > 100 ? '4 12' : '' })),
      hero(c, hx, phone ? 158 : H * 0.47, phone ? 0.94 : 1.04, 'fired'), path(Array.from({ length: 24 }, (): [number, number] => [c.rnd.between(20, phone ? W - 20 : 356), c.rnd.between(20, phone ? 236 : H - 40)]).filter(([x, y]) => Math.abs(x - hx) > 124 || y < 24).slice(0, 10).map(([x, y], i) => sparkle(x, y, 4 + (i % 4) * 2.4)).join(''), { fill: k.gold, class: twinkle(c, 0) }),
      glass(c, wx, wy, ww, wh, { opacity: 0.88 }), write(sheet, title, { font: 'mincho', size: 30, x: rtl ? wx + ww - 26 : wx + 26, y: wy + 44, anchor: rtl ? 'end' : 'start', fill: '#fff', track: rtl ? 0 : 60 }), write(sheet, `Lv. ${Math.max(1, s.issue)}`, { font: 'maru', size: 24, x: rtl ? wx + 26 : wx + ww - 26, y: wy + 43, anchor: rtl ? 'start' : 'end', fill: k.gold }), role ? write(sheet, role, { font: 'maru', size: fit(role, 'maru', 17, ww - 52), x: wx + 26, y: wy + 70, fill: tint(k.accent, 0.5) }) : '', path(`M${wx + 24} ${n(wy + 82)}h${ww - 48}`, { stroke: '#fff', 'stroke-opacity': 0.25, 'stroke-width': 1.5 }),
      ...(list.length ? list.map((x, i) => {
        const y = wy + 92 + i * step, nameW = phone ? 128 : 134, bx = wx + 26 + nameW, room = ww - 52 - nameW - 58, w = Math.max(8, (room * x.share) / top), z = fit(x.name, 'maru', 19, nameW - 10), mid = y + step / 2, clip = sheet.clip(`<path d="${roundRect(bx, mid - 7, w, 14, 7)}"/>`)
        return write(sheet, x.name, { font: 'maru', size: z, x: wx + 26, y: mid + capHeight('maru', z) / 2, fill: '#fff' }) + path(roundRect(bx, mid - 7, room, 14, 7), { fill: '#fff', opacity: 0.13 }) + path(roundRect(bx, mid - 7, w, 14, 7), { fill: sheet.fade([[0, shade(colors[i % 4], 0.25)], [1, colors[i % 4]]], 0, 0, 1, 0) }) + g({ 'clip-path': clip }, path(`M${n(bx)} ${n(mid - 8)}h26l-12 16h-26z`, { fill: '#fff', opacity: 0.5, class: shineOn })) + write(sheet, `${Math.round(x.share)}%`, { font: 'maru', size: 19, x: wx + ww - 26, y: mid + capHeight('maru', 19) / 2, anchor: 'end', fill: '#fff' })
      }) : [writeBlock(sheet, block(c.words.noPowers, 'maru', 22, ww - 60, 3), wx + 30, wy + 108, { box: ww - 60, fill: '#fff' })])),
  }
}

function gear(c: Ctx): Art {
  const { phone, sheet } = c, k = c.c, W = c.w, list = (c.panel.tools ?? []).slice(0, 24), title = c.panel.title || c.words.gear, rows = Math.max(1, Math.ceil(list.length / (phone ? 4 : 8))), per = Math.max(1, Math.ceil(list.length / rows)), size = phone ? 76 : 80, slot = Math.min(phone ? 98 : 146, (W - 60) / per), H = 96 + rows * (size + 42) + 22, dark = mix(k.panel, '#ffffff', 0.08), rare = [k.accent, k.gold, k.petal]
  return {
    h: H, alt: `${title}: ${list.map(iconName).join(', ')}`,
    body: still(c, 4, 4, W - 8, H - 8, rect(0, 0, W, H, { fill: sheet.fade([[0, k.n2], [1, k.n1]]) }), path(dust(c.rnd, 60, 0, 0, W, H, 2), { fill: '#fff', opacity: 0.5 }), glass(c, 18, 18, W - 36, H - 36, { opacity: 0.7 }), write(sheet, title, { font: 'mincho', size: 29, x: isRtl(title) ? W - 42 : 42, y: 62, anchor: isRtl(title) ? 'end' : 'start', fill: '#fff', track: isRtl(title) ? 0 : 50 }), write(sheet, `${list.length}`, { font: 'maru', size: 20, x: isRtl(title) ? 42 : W - 42, y: 60, anchor: isRtl(title) ? 'start' : 'end', fill: k.gold }),
      ...list.map((id, i) => {
        const row = Math.floor(i / per), left = row === rows - 1 ? list.length - row * per : per, x = W / 2 + ((i % per) - (left - 1) / 2) * slot - size / 2, y = 84 + row * (size + 42), glow = rare[(i * 2 + row) % 3], name = iconName(id)
        return g({ transform: move(x, y) }, circle(size / 2, size / 2, size * 0.62, { fill: sheet.glow([[0.2, glow, 0.5], [1, glow, 0]]) }), path(roundRect(0, 0, size, size, 16), { fill: sheet.fade([[0, mix(dark, glow, 0.32)], [1, dark]]), stroke: glow, 'stroke-width': 2.6 }), path(`M8 20Q8 8 20 8H${size - 26}`, { fill: 'none', stroke: '#fff', 'stroke-width': 2.6, 'stroke-linecap': 'round', opacity: 0.6 }), ICONS[id] ? icon(id, size * 0.24, size * 0.24, size * 0.52, iconColor(id, dark, '#ffffff')) : write(sheet, name.slice(0, 2).toUpperCase(), { font: 'maru', size: 28, x: size / 2, y: size / 2 + 10, anchor: 'middle', fill: '#fff' }))
          + write(sheet, name, { font: 'maru', size: fit(name, 'maru', phone ? 15.5 : 17, slot - 8), x: x + size / 2, y: y + size + 24, anchor: 'middle', fill: '#fff' })
      })),
  }
}

function year(c: Ctx): Art {
  const { phone, s, sheet, rnd } = c, k = c.c, W = c.w, H = phone ? 450 : 420, sets = ['', '', ''], bright: string[] = [], top = Math.max(1, s.best.count), cols = Math.max(1, s.weeks.length), sx = (W - 56) / cols, area = phone ? 232 : 236, y0 = phone ? 92 : 76, sy = area / 7
  let col = 0, best = [W * 0.7, 120]
  s.days.forEach((v, i) => {
    const row = i % 7; if (i && row === 0) col++
    const x = 28 + (col + 0.5) * sx + rnd.between(-sx * 0.42, sx * 0.42), y = y0 + (row + 0.5) * sy + rnd.between(-sy * 0.44, sy * 0.44), size = Math.sqrt(v / top)
    if (v && v === s.best.count) best = [x, y]
    if (!v) sets[i % 3] += `M${n(x - 0.8)} ${n(y)}h1.6`
    else if (size > 0.62) bright.push(sparkle(x, y, 5 + 9 * size))
    else sets[i % 3] += `M${n(x - 1.1 - 2.3 * size)} ${n(y)}a${n(1.1 + 2.3 * size)} ${n(1.1 + 2.3 * size)} 0 1 0 ${n(2.2 + 4.6 * size)} 0a${n(1.1 + 2.3 * size)} ${n(1.1 + 2.3 * size)} 0 1 0 ${n(-2.2 - 4.6 * size)} 0`
  })
  const title = c.panel.title || c.words.year, text = c.panel.note || c.words.yearNote(s), b = block(text, 'maru', 19, W - 80, 2, 0.8, 1.45), rtl = isRtl(title), left = best[0] > W / 2, [bx, by] = best, run = left ? -1 : 1, tail = Math.min(230, Math.max(110, W * 0.24))
  const shoot = sheet.anim('shoot', `0%{transform:translate(${n(run * 46)}px,-16px)}30%,100%{transform:none}`, '6s ease-out infinite', true), hx = left ? W * 0.24 : W * 0.76, ground = H - 64
  return {
    h: H, alt: spoken(title, text),
    body: still(c, 4, 4, W - 8, H - 8, sky(c, W, H, { night: true }), g({ transform: `rotate(${phone ? -34 : -14} ${W / 2} ${H * 0.45})`, opacity: 0.55 }, ellipse(W / 2, H * 0.44, W * 0.62, 66, { fill: sheet.glow([[0, k.accent, 0.5], [0.6, k.petal, 0.18], [1, k.accent, 0]]) })),
      ...sets.map((d, i) => path(d, { fill: '#fff', stroke: '#fff', 'stroke-width': 0.8, opacity: [0.95, 0.85, 0.75][i], class: twinkle(c, i) })), path(bright.join(''), { fill: k.gold, class: twinkle(c, 1) }),
      s.total ? g({ class: shoot }, path(flick(bx, by, bx + run * tail, by - tail * 0.34, 0, 9), { fill: sheet.fade([[0, '#fff', left ? 0 : 1], [1, '#fff', left ? 1 : 0]], 0, 0, 1, 0) }), path(sparkle(bx, by, 22), { fill: '#fff' }), circle(bx, by, 24, { fill: sheet.glow([[0, '#fff', 0.7], [1, '#fff', 0]]) })) : '',
      path(`M0 ${ground + 6}C${n(W * 0.2)} ${ground - 40} ${n(W * 0.36)} ${ground + 14} ${n(W * 0.52)} ${ground - 6}S${n(W * 0.84)} ${ground - 44} ${W} ${ground - 4}V${H}H0z`, { fill: k.n1 }),
      // Someone sits on the hill and looks up.
      g({ transform: move(hx, ground - (left ? 12 : 22), phone ? 0.95 : 1.1, 0) + (left ? '' : ' scale(-1 1)') }, path('M-16 4C-20-10-14-24-2-26 8-26 12-16 11-8L26-6 34 6H-16z', { fill: k.ink }), circle(2, -36, 11, { fill: k.ink }), path('M-9-38C-10-52 12-54 14-40 8-46-2-46-9-38z', { fill: c.look.hairc }), path('M-12-24C-26-20-34-28-46-22-38-16-34-12-22-14-18-14-14-18-10-20z', { fill: c.look.trim })), path(Array.from({ length: phone ? 30 : 60 }, () => { const x = rnd.between(0, W); return flick(x, H - 40, x + rnd.between(-7, 7), H - 40 - rnd.between(12, 34), 2, 4) }).join(''), { fill: k.n1 }), rect(0, H - 44, W, 44, { fill: k.n1 }),
      glowText(c, title, { font: 'mincho', size: fit(title, 'mincho', phone ? 34 : 38, W - 90), x: rtl ? W - 36 : 36, y: 58, anchor: rtl ? 'end' : 'start', fill: '#fff' }), writeBlock(sheet, b, (W - b.w) / 2, H - 22 - b.h, { anchor: 'middle', box: b.w, fill: '#fff' })),
  }
}

function score(c: Ctx): Art {
  const { phone, s, sheet } = c, k = c.c, W = c.w, ids = scoresOf(c.panel, s), m = ids.length, tall = 166, H = phone ? tall * m + 6 : 262, gap = 12, w3 = (W - 8 - gap * (m - 1)) / m, deep = (hex: string) => mix(hex, k.deep, Math.min(0.55, luminance(hex) * 0.8)), tones = [[k.sky1, k.sky2], [k.n1, k.n2], [k.sky2, k.sky3]].map(t => t.map(deep))
  const body = ids.map((id, i) => {
    const x = phone ? 4 : 4 + i * (w3 + gap), y = phone ? 4 + i * tall : 4, w = phone ? W - 8 : w3, h = phone ? tall - 8 : H - 8, value = num(scoreOf(s, id)), label = wordFor(scoreOf(s, id), c.words.score[id]), lean = phone ? 0 : 0, tx = phone ? x + 34 : x + w / 2, anchor = phone ? 'start' as const : 'middle' as const, size = fit(value, 'mincho', phone ? 82 : 98, phone ? w * 0.56 : w * 0.78), ls = fit(label, 'maru', 20, phone ? w * 0.6 : w * 0.84)
    const beam = path(`M${n(x + w * 0.62)} ${y}h${n(w * 0.2)}l${n(-w * 0.42)} ${h}h${n(-w * 0.2)}zM${n(x + w * 0.9)} ${y}h${n(w * 0.05)}l${n(-w * 0.42)} ${h}h${n(-w * 0.05)}z`, { fill: '#fff', opacity: 0.16 })
    const face = i === 1 || m === 1 ? g({ opacity: 0.95 }, hero(c, phone ? x + w - 104 : x + w / 2, phone ? y + 86 : y + 56, phone ? 0.9 : 1.32, 'fired'), rect(x, phone ? y : y + 46, w, h, { fill: phone ? sheet.fade([[0.3, tones[i % 3][0]], [0.75, tones[i % 3][0], 0]], 0, 0, 1, 0) : sheet.fade([[0, tones[i % 3][0], 0], [0.42, tones[i % 3][0], 0.94], [1, tones[i % 3][0]]]) })) : path(cloudy(c, x, y, w, h), { fill: '#fff', opacity: 0.2 })
    return still(c, x + lean, y, w, h, rect(x, y, w, h, { fill: sheet.fade([[0, tones[i % 3][0]], [1, tones[i % 3][1]]]) }), beam, face, path([[0.14, 0.2, 12], [0.86, 0.3, 9], [0.78, 0.78, 7]].map(([u, v, r]) => sparkle(x + w * u, y + h * v, r)).join(''), { fill: k.gold, class: twinkle(c, i) }),
      glowText(c, value, { font: 'mincho', size, x: tx, y: phone ? y + 96 : y + 176, anchor, fill: '#fff' }), glowText(c, label, { font: 'maru', size: ls, x: tx, y: phone ? y + 132 : y + 218, anchor, fill: '#fff' }))
  })
  return { h: H, body: body.join(''), alt: ids.map(id => counted(scoreOf(s, id), c.words.score[id])).join(', ') }
}
const cloudy = (c: Ctx, x: number, y: number, w: number, h: number) => Array.from({ length: 5 }, (_, i) => { const r = h * c.rnd.between(0.18, 0.34), cx = x + (w * i) / 4; return `M${n(cx - r)} ${n(y + h)}a${n(r)} ${n(r)} 0 0 1 ${n(2 * r)} 0z` }).join('')

function project(c: Ctx, item: Project, i: number): Art {
  const { sheet } = c, k = c.c, W = c.w, H = 226, scene = [[k.sky1, k.sky3], [k.n2, k.n3], [k.sky2, k.gold]][i % 3], tx = 146, room = W - tx - 26, z = fit(item.name, 'mincho', 29, room), b = block(item.text || ' ', 'maru', 17, room, 4, 0.84, 1.4), rtl = isRtl(item.name), open = item.url ? c.words.open : '', oz = 16, ow = open ? measure(open, 'maru', oz) + 46 : 0, label = `${c.words.project} ${i + 1}`
  return {
    h: H, alt: spoken(item.name, item.text, item.tag),
    body: still(c, 4, 4, W - 8, H - 8, rect(0, 0, W, H, { fill: k.panel }), rect(0, 0, 128, H, { fill: sheet.fade([[0, scene[0]], [1, scene[1]]]) }), circle(66, 92, 62, { fill: sheet.glow([[0, '#fff', 0.7], [1, '#fff', 0]]) }), g({ 'clip-path': sheet.clip(rect(0, 0, 128, H)) }, path(cloudy(c, 0, H * 0.5, 128, H * 0.5), { fill: '#fff', opacity: 0.5 })), circle(66, 92, 38, { fill: '#fff' }), ICONS[item.icon] ? icon(item.icon, 44, 70, 44, iconColor(item.icon)) : write(sheet, item.name.trim().slice(0, 1).toUpperCase() || '★', { font: 'mincho', size: 44, x: 66, y: 92 + capHeight('mincho', 44) / 2, anchor: 'middle', fill: k.panel }),
      item.tag ? write(sheet, item.tag, { font: 'maru', size: fit(item.tag, 'maru', 16, 108), x: 66, y: 164, anchor: 'middle', fill: '#fff', stroke: k.deep, width: 4 }) : '', path(roundRect(16, 16, measure(label, 'maru', 14.5) + 18, 25, 12), { fill: k.deep, opacity: 0.82 }), write(sheet, label, { font: 'maru', size: 14.5, x: 25, y: 33.5, fill: '#fff' }),
      write(sheet, item.name, { font: 'mincho', size: z, x: rtl ? W - 26 : tx, y: Math.min(52, 62 - reach(item.name, 'mincho').down * z), anchor: rtl ? 'end' : 'start', fill: '#fff' }), writeBlock(sheet, b, tx, 70, { box: room, fill: '#fff', opacity: 0.94 }),
      open ? g({ transform: move(rtl ? tx : W - 26 - ow, H - 50) }, path(roundRect(0, 0, ow, 31, 15), { fill: k.accent }), path('M17 9.500 28 15.500 17 21.500z', { fill: k.deep }), write(sheet, open, { font: 'maru', size: oz, x: 34, y: 15.500 + capHeight('maru', oz) / 2, fill: k.deep })) : '', path(roundRect(5, 5, W - 10, H - 10, 13), { fill: 'none', stroke: k.accent, 'stroke-opacity': 0.4, 'stroke-width': 2 })),
  }
}

function link(c: Ctx, item: Link, i: number): Art {
  const k = c.c, [a, b] = [[k.sky1, k.sky2], [k.n2, k.n3], [k.accent, k.gold]][i % 3], size = 19, w = Math.round(measure(item.label, 'maru', size) + 88), H = 58, dark = i % 3 === 2, ink = dark ? k.deep : '#fff'
  return { h: H, w, alt: item.label, body: path(roundRect(4, 5, w - 12, 46, 23), { fill: c.sheet.fade([[0, dark ? a : mix(a, k.deep, 0.35)], [1, dark ? b : mix(b, k.deep, 0.35)]], 0, 0, 1, 0), stroke: '#fff', 'stroke-opacity': 0.55, 'stroke-width': 1.6 }) + path(`M24 12H${w - 30}`, { stroke: '#fff', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.45 }) + icon(item.icon, 20, 17, 22, ink) + write(c.sheet, item.label, { font: 'maru', size, x: 52, y: 28 + capHeight('maru', size) / 2, fill: ink }) }
}

function outro(c: Ctx): Art {
  const { phone, sheet } = c, k = c.c, W = c.w, H = phone ? 372 : 270, title = c.panel.title || c.words.outro, b = block(c.panel.note || c.words.outroNote, 'maru', phone ? 20 : 22, phone ? 160 : 380, 5, 0.8, 1.45), rtl = isRtl(title), hx = phone ? 330 : 672, hy = phone ? 244 : 158, tx = phone ? 86 : 122, tz = fit(title, 'mincho', phone ? 36 : 54, phone ? 320 : 400)
  return {
    h: H, alt: spoken(title, b.lines.join(' ')),
    body: still(c, 4, 4, W - 8, H - 8, sky(c, W, H, { sun: phone ? [150, 220, 26] : [470, 150, 30] }), cloud(c, W * 0.48, H * 0.95, W * 0.62, 130, drift(c, 'driftA', -14, 36)), cloud(c, -70, H * 0.98, W * 0.5, 96, drift(c, 'driftB', 18, 40)), town(c, W, H - 58, 58, k.land, k.gold), wires(phone ? 180 : 560, phone ? 150 : 104, H, W, k.land), rect(0, 0, W, H, { fill: sheet.fade([[0, k.deep, 0.55], [1, k.deep, 0]], 0, 0, 1, 0) }),
      hero(c, hx, hy, phone ? 0.86 : 1.04, 'happy'), path(`M${phone ? 26 : 40} ${phone ? 26 : 30}h${phone ? 40 : 52}v${phone ? 146 : 208}h-${phone ? 40 : 52}z`, { fill: k.accent }), upright(c, '次回予告', phone ? 46 : 66, phone ? 58 : 76, phone ? 27 : 38, k.deep),
      glowText(c, title, { font: 'mincho', size: tz, x: tx, y: phone ? 68 : 92, fill: '#fff' }), writeBlock(sheet, b, tx, phone ? 92 : 124, { box: rtl ? measure(title, 'mincho', tz) : b.w, anchor: rtl ? 'end' : 'start', fill: '#fff', stroke: k.deep, width: 4 })),
  }
}

export const panels: TypeDef['panels'] = { cover, story, powers, gear, year, score, project, link, outro }
