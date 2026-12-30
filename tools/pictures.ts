/** Draws the pictures of this project's own README, with the library itself: docs/pictures. Run `npm run pictures` after changing a drawing. */
import fs from 'node:fs'
import path from 'node:path'
import { cast, cleanConfig, drawHero, drawPanel, OWN, sampleProfile, types, type Panel } from '../src/index.ts'
import { tile } from './characters.ts'

const OUT = path.resolve(import.meta.dirname, '../docs/pictures'), profile = { ...sampleProfile(), name: 'Main Character' }
fs.mkdirSync(OUT, { recursive: true })
// Pictures that are not needed any more go away. The photos of the studio (jpg) stay.
for (const f of fs.readdirSync(OUT)) if (f.endsWith('.svg')) fs.unlinkSync(path.join(OUT, f))
let size = 0
const save = (name: string, svg: string) => { fs.writeFileSync(path.join(OUT, `${name}.svg`), svg); size += svg.length }

// The big one at the top: a character that people can create, in the rainy night of the comic world.
const dark = cast().find(x => x.id === 'dark-mode')!, rain = cleanConfig({ type: 'comic', hero: OWN, own: dark, look: dark.look, palette: 'noir', emblem: '{M}', panels: [{ kind: 'cover', scene: 'rain' }] }, profile)
save('rain', drawPanel(rain, rain.panels[0], profile)[0].wide.svg)

const COVERS: Record<string, string> = { comic: 'cache', manga: 'rival', anime: 'mage', cartoon: 'glitch', sketch: 'inspector' }
for (const t of types()) {
  const cfg = cleanConfig({ type: t.id, hero: COVERS[t.id], tagline: t.name, panels: [{ kind: 'cover' }] }, profile)
  save(t.id, drawPanel(cfg, cfg.panels[0], profile)[0].wide.svg)
  for (const h of t.heroes) save(`${t.id}-${h.id}`, tile(drawHero(cleanConfig({ type: t.id, hero: h.id, emblem: '{M}' }, profile), profile), t.id))
}

// One example of every other panel, each from a world that shows it well.
const PANELS: [name: string, type: string, hero: string, panel: Omit<Panel, 'id'>, look?: object][] = [
  ['panel-story', 'manga', 'strategist', { kind: 'story' }],
  ['panel-powers', 'anime', 'pilot', { kind: 'powers' }],
  ['panel-gear', 'cartoon', 'boo', { kind: 'gear', tools: ['typescript', 'react', 'nodedotjs', 'laravel', 'flutter', 'docker', 'postgresql', 'git'] }],
  ['panel-year', 'comic', 'tireless', { kind: 'year' }, { palette: 'midnight' }],
  ['panel-score', 'comic', 'merge', { kind: 'score' }],
  ['panel-arabic', 'anime', 'daydreamer', { kind: 'story', lines: ['أبني تطبيقات الويب والجوال.', 'من الفكرة الأولى حتى الإطلاق.', 'هل نبدأ؟'] }, { lang: 'ar', name: 'نور' }],
]
for (const [name, type, hero, panel, more] of PANELS) { const cfg = cleanConfig({ type, hero, panels: [panel], ...more }, profile); save(name, drawPanel(cfg, cfg.panels[0], profile)[0].wide.svg) }
const cards = { kind: 'projects', projects: [{ name: 'Bookshop', text: 'An online book store with local payments.', url: 'https://example.com', tag: 'Laravel', icon: 'laravel' }] }
for (const t of types()) { const cfg = cleanConfig({ type: t.id, panels: [cards] }, profile); save(`card-${t.id}`, drawPanel(cfg, cfg.panels[0], profile)[0].wide.svg) }
console.log(`${fs.readdirSync(OUT).length} pictures, ${(size / 1024 / 1024).toFixed(1)} MB`)
