/** Test helpers: made-up developers and a strict check for SVG files. */
import '../src/types/index.ts'
import { cleanConfig } from '../src/core/config.ts'
import type { Config } from '../src/core/model.ts'
import { sampleDays, sampleProfile, type Profile } from '../src/core/profile.ts'

const base = sampleProfile()
export const people: Record<string, Profile> = {
  normal: base,
  zero: { ...base, login: 'al', name: 'Al', bio: '', place: '', since: '', followers: 0, stars: 0, skills: [], days: base.days.map(d => ({ ...d, count: 0 })) },
  empty: { ...base, login: 'x', name: 'X', bio: '', place: '', since: '', followers: 0, stars: 0, skills: [], days: [] },
  long: { ...base, name: 'Christopher-Alexander Montgomery III', place: 'Llanfairpwllgwyngyll, United Kingdom', bio: 'I am a very long sentence that keeps going because some people write their whole life story in the bio field of GitHub, and that is fine too, even when it never seems to end at all.' },
  arabic: { ...base, name: 'عبد الباسط', bio: 'أبني تطبيقات الويب والجوال من الفكرة الأولى حتى الإطلاق.', place: 'ليبيا' },
  strange: { ...base, name: `<b onload="x">&"'\u0000\ud800</b>`, bio: ']]><script>alert(1)</script> &amp; 😀👩‍💻 漢字 ß Łódź', place: '"><img src=x>', skills: [{ name: '<C++> & "C#"', share: 100 }] },
  busy: { ...base, days: sampleDays('2026-12-27', 3, 60), total: 234567 },
}

const icons = ['typescript', 'react', 'nextdotjs', 'laravel', 'flutter', 'vuedotjs', 'postgresql', 'docker', 'tailwindcss', 'git', 'not-a-tool']
export function config(type: string, who: string, more: object = {}): Config {
  const p = people[who]
  return cleanConfig({
    type, login: p.login, lang: who === 'arabic' ? 'ar' : 'en',
    panels: [
      { kind: 'cover', burst: who === 'strange' ? '<&>' : 'New!' }, { kind: 'story' }, { kind: 'powers' }, { kind: 'gear', tools: icons }, { kind: 'year' }, { kind: 'score', scores: ['total', 'longest', 'followers'] },
      { kind: 'projects', projects: [{ name: 'Bookshop', text: 'An Arabic-first book store with local payments and delivery to every city.', url: 'example.com', tag: 'Laravel', icon: 'laravel' }, { name: p.name, text: p.bio, url: '', tag: 'A & B', icon: '' }, { name: 'متجر', text: 'متجر كتب', url: 'https://example.org/?a=1&b=2', tag: 'Dart', icon: 'flutter' }] },
      { kind: 'words', text: '## Hello\n\nMy own **words**.' },
      { kind: 'links', links: [{ icon: 'github', label: 'GitHub', url: 'github.com/x' }, { icon: 'mail', label: 'Email', url: 'me@example.com' }] }, { kind: 'outro' }],
    ...more,
  }, p)
}

/** Throws when a file is not well-formed XML, or when it holds something GitHub or a browser would block. */
export function checkSvg(svg: string): void {
  const fail = (why: string, at = 0) => { throw new Error(`${why}: …${svg.slice(Math.max(0, at - 60), at + 80)}…`) }
  if (!svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')) fail('no svg start')
  const stack: string[] = [], ids = new Set<string>(), used = new Set<string>()
  let last = 0
  for (const m of svg.matchAll(/<(\/?)([a-zA-Z][\w:-]*)((?:\s+[\w:-]+="[^"<]*")*)\s*(\/?)>/g)) {
    const between = svg.slice(last, m.index)
    if (/[<>]/.test(between.replace(/<style>|<\/style>/g, '').replace(/@media[^<]*|[^<>]*\{[^<>]*\}/g, ''))) fail('stray bracket', m.index)
    if (/&(?!(amp|lt|gt|quot|#39);)/.test(between + m[3])) fail('bad entity', m.index)
    last = m.index + m[0].length
    const [, close, tag, attrs, self] = m
    if (/^(script|foreignObject|image|iframe|animate|set|a)$/i.test(tag)) fail(`<${tag}> is not allowed`, m.index)
    if (close) { if (stack.pop() !== tag) fail(`</${tag}> does not match`, m.index); continue }
    const names = [...attrs.matchAll(/([\w:-]+)="([^"]*)"/g)]
    if (new Set(names.map(x => x[1])).size !== names.length) fail('same attribute twice', m.index)
    for (const [, name, value] of names) {
      if (/^on/i.test(name)) fail('event attribute', m.index)
      if (/NaN|undefined|Infinity|\[object/.test(value)) fail(`bad value in ${name}`, m.index)
      if (name !== 'xmlns' && /(https?:|data:|javascript:|\/\/)/i.test(value)) fail('outside link', m.index)
      if (name === 'id') { if (ids.has(value)) fail(`id ${value} twice`, m.index); ids.add(value) }
      if (name === 'href') used.add(value.slice(1))
      for (const [, id] of value.matchAll(/url\(#([^)]+)\)/g)) used.add(id)
      if (name === 'aria-labelledby') value.split(' ').forEach(id => used.add(id))
    }
    if (!self) stack.push(tag)
  }
  if (stack.length) fail(`not closed: ${stack.join(',')}`, svg.length)
  if (last !== svg.length) fail('text after the end', last)
  for (const id of used) if (!ids.has(id)) fail(`#${id} is used but not there`)
  if (/@import|url\((?!#)/.test(svg)) fail('outside style')
}
