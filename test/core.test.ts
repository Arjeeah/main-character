import { describe, expect, it } from 'vitest'
import { spoken, titleLines, up } from '../src/types/shared/text.ts'
import { checkSvg, config, people } from './help.ts'
import { arrange } from '../src/core/arabic.ts'
import { cleanConfig, cleanLogin, cleanUrl, SCORES } from '../src/core/config.ts'
import { contrast, readable } from '../src/core/color.ts'
import { drawAll } from '../src/core/files.ts'
import { block, fit, hasShapes, inkOf, measure, wrap, write } from '../src/core/letter.ts'
import { counted, scoresOf, types, wordFor } from '../src/core/model.ts'
import { cleanProfile, digest, sampleDays, sampleProfile } from '../src/core/profile.ts'
import { esc, Sheet } from '../src/core/svg.ts'
import { crc32, zip } from '../src/core/zip.ts'

const show = (t: string) => arrange(t, s => Array.from(s)).map(c => c.key[0]).join('')

describe('descriptions for people who hear the picture', () => {
  it('each part ends once, in both languages', () => {
    expect(spoken('Noor', 'I build tools', 'Shall we begin?', '', undefined, 'POW!')).toBe('Noor. I build tools. Shall we begin? POW!')
    expect(spoken('أبني تطبيقات الويب', 'هل نبدأ؟')).toBe('أبني تطبيقات الويب. هل نبدأ؟')
  })
})

describe('names on the cover', () => {
  const fonts = ['anton', 'dela', 'mincho', 'bubble']
  const arabic = ['علي', 'يحيى', 'نورة الساحلي', 'حسين عجيج', 'مريم الترهوني', 'عبد المجيد الشريف', 'أريج بن يحيى', 'إيمان إبراهيم الشيخ']
  it.each(fonts)('Arabic dots and tails stay in the free room and touch no other line: %s', font => {
    for (const name of arabic) for (const [w, h, room] of [[408, 128, [36, 10]], [452, 128, [9, 3]], [300, 62, [6, 8]]] as [number, number, [number, number]][]) {
      const rows = titleLines(name, font, w, h, { split: 9, gap: 0.1, room }), last = rows.at(-1)!
      expect(rows.map(r => r.text).join(' ')).toBe(name); expect(rows[0].y - rows[0].up, name).toBeGreaterThan(-room[0] - 1); expect(last.y + last.down, name).toBeLessThan(h + room[1] + 1)
      for (const r of rows) { expect(r.w, name).toBeLessThanOrEqual(w + 0.5); expect(r.size, name).toBeGreaterThan(20) }
      if (rows.length < 2) continue
      const place = (r: typeof last) => inkOf(r.text, font).map(a => ({ x1: w - r.w + (a.x1 * r.size) / 1000, x2: w - r.w + (a.x2 * r.size) / 1000, top: r.y - (a.up * r.size) / 1000, end: r.y + (a.down * r.size) / 1000 }))
      for (const a of place(rows[0])) for (const b of place(rows[1])) if (a.x1 < b.x2 && b.x1 < a.x2) expect(a.end, name).toBeLessThan(b.top)
    }
  })
  it('a Latin name fills its box like before', () => {
    const [one] = titleLines('Noor', 'mincho', 408, 128, { most: 124, gap: 0.1, room: [36, 10] }); expect(one.size).toBe(124); expect(titleLines('Christopher Montgomery', 'mincho', 408, 128)).toHaveLength(2)
  })
  it.each(['李雷', 'Иван Петров', '김민수', 'Γιώργος Παπάς', 'דוד לוי', 'สมชาย ใจดี', 'प्रिया शर्मा', 'Ivan Иванов'])('writes %s in every world, as one text that can be joined and ordered', name => {
    expect(hasShapes(name, 'mincho')).toBe(false)
    for (const t of types()) {
      const p = { ...people.normal, name }, [cover] = drawAll(cleanConfig({ type: t.id, panels: [{ kind: 'cover' }] }, p), p), words = name.split(' ').filter(w => !hasShapes(w, 'mincho'))
      for (const file of [cover.wide, cover.phone!]) { checkSvg(file.svg); const texts = [...file.svg.matchAll(/<text [^>]*textLength="\d[^>]*>([^<]*)<\/text>/g)].map(m => m[1]).join(' '); for (const w of words) expect([w, up(w)].some(x => texts.includes(x)), `${t.id}: ${w} in ${texts}`).toBe(true) }
    }
  })
})

describe('words after numbers', () => {
  it('English has two forms', () => { expect(counted(1, 'day|days')).toBe('1 day'); for (const n of [0, 2, 11, 101, 1391]) expect(wordFor(n, 'day|days')).toBe('days'); expect(wordFor(1, 'day combo')).toBe('day combo') })
  it('Arabic has three', () => {
    const of = (n: number) => wordFor(n, 'يوم|أيام|يوما')
    for (const n of [1, 2, 100, 102, 1000]) expect(of(n), String(n)).toBe('يوم')
    for (const n of [3, 10, 103, 307]) expect(of(n), String(n)).toBe('أيام')
    for (const n of [11, 22, 60, 99, 1391, 18023]) expect(of(n), String(n)).toBe('يوما')
  })
  it('every world has all forms, and no bar is ever drawn', () => {
    for (const t of types()) for (const id of SCORES) { const en = t.words.en.score[id].split('|'), ar = t.words.ar.score[id].split('|'); expect(en.length, `${t.id} ${id}`).toBeLessThan(3); expect([1, 3], `${t.id} ${id}`).toContain(ar.length) }
    for (const t of types()) for (const who of ['normal', 'zero', 'arabic']) for (const p of drawAll(config(t.id, who, { panels: [{ kind: 'cover' }, { kind: 'story' }, { kind: 'year' }, { kind: 'score', scores: ['total', 'streak', 'active'] }, { kind: 'score', scores: ['longest', 'issue', 'years'] }, { kind: 'score', scores: ['followers', 'stars', 'best'] }] }), people[who])) expect(p.alt).not.toMatch(/[a-z\u0600-\u06ff]\|/)
  })
})

describe('letters', () => {
  it('keeps numbers readable inside Arabic', () => {
    expect(show('18,020 مساهمة')).toContain('18,020')
    expect(show('أعلى تل: 1,391 مساهمة')).toContain('1,391')
  })
  it('joins Arabic letters by their place in the word', () => {
    expect(arrange('بيت', s => Array.from(s)).map(c => c.key).reverse()).toEqual(['ب1', 'ي2', 'ت3'])
    expect(arrange('لا', s => Array.from(s)).map(c => c.key)).toEqual(['لا0'])
  })
  it('breaks lines that never go over the limit, even for one very long word', () => {
    for (const text of ['a few short words that need more than one line', 'Donaudampfschifffahrtsgesellschaftskapitaen', 'one']) for (const l of wrap(text, 'comic', 20, 120)) expect(measure(l, 'comic', 20)).toBeLessThanOrEqual(120.01)
    expect(wrap('a few short words that need more than one line', 'comic', 20, 120).join(' ')).toBe('a few short words that need more than one line')
  })
  it('ends very long text with dots', () => { const b = block('word '.repeat(80), 'comic', 20, 200, 3); expect(b.lines).toHaveLength(3); expect(b.lines[2].endsWith('…')).toBe(true) })
  it('makes one line fit', () => expect(measure('A long title', 'anton', fit('A long title', 'anton', 90, 100))).toBeLessThanOrEqual(100.01))
  it('draws letters with accents and strokes as letters, not as empty boxes', () => {
    for (const font of ['anton', 'kalam', 'comic', 'maru', 'grand', 'bubble', 'dela', 'mincho']) { const sheet = new Sheet(10, 10), out = write(sheet, 'Łódź Çağrı Zoë', { font, size: 20, x: 0, y: 0 }); expect(out, font).not.toContain('<text') }
  })
})

describe('settings', () => {
  it('turns anything into complete settings', () => {
    for (const raw of [null, undefined, 5, 'x', [], {}, { type: 'nope', panels: 'no', look: 7 }, { panels: [null, 1, { kind: 'x' }, { kind: 'story', lines: [1, {}, null] }] }]) {
      const c = cleanConfig(raw); expect(c.type).toBe('comic'); expect(c.name).toBe('Your Name'); expect(Array.isArray(c.panels)).toBe(true)
    }
  })
  it('is stable: cleaning twice changes nothing', () => { const c = cleanConfig({ type: 'anime', login: 'a-b', name: '  A   B ', panels: [{ kind: 'words', text: 'x' }, { kind: 'words', text: 'y' }] }); expect(cleanConfig(c)).toEqual(c); expect(c.panels.map(p => p.id)).toEqual(['words', 'words-2']) })
  it('only keeps colors and choices that exist', () => { const c = cleanConfig({ type: 'comic', look: { skin: 'red;}', head: 'rocket', hair: '#123456' } }); expect(c.look.skin).toMatch(/^#/); expect(c.look.head).not.toBe('rocket'); expect(c.look.hair).toBe('#123456') })
  it('a tool can have any name', () => {
    for (const type of types()) for (const tool of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) {
      const c = cleanConfig({ type: type.id, panels: [{ kind: 'gear', tools: [tool, 'react'] }, { kind: 'projects', projects: [{ name: 'A', icon: tool }] }, { kind: 'links', links: [{ icon: tool, label: 'B', url: 'example.com' }] }] })
      expect(c.panels[0].tools).toEqual([tool, 'react']); expect(c.panels[1].projects![0].icon).toBe(''); expect(c.panels[2].links![0].icon).toBe('web'); for (const p of drawAll(c, people.normal)) checkSvg(p.wide.svg)
    }
  })
  it('keeps what is half finished only when it is a draft', () => {
    const raw = { panels: [{ kind: 'cover', note: 'Hello ' }, { kind: 'projects', projects: [{ text: 'first the text ', url: 'exam' }, { name: 'Done', url: 'example.com' }] }, { kind: 'links', links: [{ label: 'My blog', url: 'myblog' }, 7] }, { kind: 'powers', skills: [{ name: '', share: 40 }] }] }
    const [cover, projects, links, powers] = cleanConfig(raw, undefined, true).panels
    expect(cover.note).toBe('Hello '); expect(projects.projects).toMatchObject([{ name: '', text: 'first the text ', url: 'exam' }, { name: 'Done', url: 'example.com' }]); expect(links.links).toMatchObject([{ label: 'My blog', url: 'myblog' }, { label: '', url: '' }]); expect(powers.skills).toEqual([{ name: '', share: 40 }])
    const done = cleanConfig(raw).panels; expect(done[0].note).toBe('Hello'); expect(done[1].projects).toMatchObject([{ name: 'Done', url: 'https://example.com/' }]); expect(done[2].links).toEqual([]); expect(done[3].skills).toBeUndefined()
  })
  it('knows a GitHub name', () => { expect(cleanLogin('@octocat')).toBe('octocat'); expect(cleanLogin('https://github.com/a-b/repo')).toBe('a-b'); for (const old of ['a--b', 'a-']) expect(cleanLogin(old)).toBe(old); for (const bad of ['', '-a', 'a b', 'a_b', '../x', 'a;b', 'a'.repeat(40)]) expect(cleanLogin(bad)).toBe('') })
  it('only lets safe links through', () => {
    for (const bad of ['javascript:alert(1)', ' JaVaScRiPt:alert(1)', 'data:text/html,x', 'file:///etc/passwd', 'vbscript:x', 'nothing', '', 'mailto:', 'tel:+218912345678', '+218 91 234 5678', '0912345678', '1234567']) expect(cleanUrl(bad), bad).toBe('')
    expect(cleanUrl('example.com/a')).toBe('https://example.com/a'); expect(cleanUrl('me@example.com')).toBe('mailto:me@example.com'); expect(cleanUrl('http://example.com')).toBe('http://example.com/')
  })
})

describe('numbers', () => {
  it('counts streaks like GitHub does: an empty today does not end one', () => {
    const days = (counts: number[]) => counts.map((count, i) => ({ date: new Date(Date.UTC(2026, 0, 4 + i)).toISOString().slice(0, 10), count })), of = (counts: number[]) => digest({ ...sampleProfile(), days: days(counts) })
    expect(of([1, 1, 0, 1, 1, 1]).streak).toBe(3); expect(of([1, 1, 1, 0]).streak).toBe(3); expect(of([1, 0, 0]).streak).toBe(0); expect(of([1, 1, 1, 1, 0, 1]).longest).toBe(4)
    const s = of([1, 2, 3, 4, 5, 6, 7, 10, 0]); expect(s.weeks).toEqual([28, 10]); expect(s.total).toBe(38); expect(s.best.count).toBe(10); expect(s.bestWeek).toBe(28); expect(s.bestWeekAt).toBe(0)
  })
  it('survives broken profiles', () => { for (const raw of [null, 3, { days: [{ date: 'x' }, null, { date: '2026-01-01', count: -4 }], skills: 'no', repos: [null] }]) { const s = digest(cleanProfile(raw)); expect(s.total).toBe(0); expect(s.issue).toBe(1) } })
  it('a run that just ended gives its place to the longest one, unless you choose', () => {
    const s = digest(sampleProfile()); expect(s.streak).toBeGreaterThanOrEqual(12)
    expect(scoresOf({}, s)).toEqual(['best', 'streak', 'active']); expect(scoresOf({}, { ...s, streak: 0 })).toEqual(['best', 'longest', 'active']); expect(scoresOf({ scores: ['streak'] }, { ...s, streak: 0 })).toEqual(['streak'])
  })
  it('the example year is one year long', () => { const d = sampleDays(); expect(d.length).toBeGreaterThan(364); expect(d.length).toBeLessThan(372); expect(d.at(-1)!.date).toBe('2026-12-27') })
})

it('picks readable ink for any color a user can choose', () => { for (let i = 0; i < 4096; i += 7) { const c = '#' + [i >> 8, (i >> 4) & 15, i & 15].map(x => (x * 17).toString(16).padStart(2, '0')).join(''); expect(contrast(c, readable(c))).toBeGreaterThanOrEqual(4.3) } })
it('escapes text and drops characters XML does not allow', () => expect(esc('<a href="x">\'&\u0000\u0008\ud800é😀')).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;é😀'))

it('writes ZIP files that follow the format', () => {
  expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926)
  const data = zip([{ path: 'README.md', data: 'hello' }, { path: 'a/é.txt', data: new Uint8Array([1, 2, 3]) }], new Date(2026, 11, 27, 10, 20, 30)), v = new DataView(data.buffer)
  expect(v.getUint32(0, true)).toBe(0x04034b50); expect(v.getUint32(data.length - 22, true)).toBe(0x06054b50); expect(v.getUint16(data.length - 12, true)).toBe(2)
  const start = v.getUint32(data.length - 6, true); expect(v.getUint32(start, true)).toBe(0x02014b50); expect(start + v.getUint32(data.length - 10, true)).toBe(data.length - 22)
})
