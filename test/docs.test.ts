/** The documents must stay true: files, commands, characters and licences they name have to exist. */
import fs from 'node:fs'
import path from 'node:path'
import * as simple from 'simple-icons'
import { describe, expect, it } from 'vitest'
import '../src/types/index.ts'
import { ICONS } from '../src/types/shared/icons.ts'
import { HOME } from '../src/core/draw.ts'
import { types } from '../src/core/model.ts'

const ROOT = path.resolve(import.meta.dirname, '..'), read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8'), has = (p: string) => fs.existsSync(path.join(ROOT, p))
const readme = read('README.md'), guide = read('CONTRIBUTING.md'), credits = read('CREDITS.md'), about = JSON.parse(read('package.json')), scripts = Object.keys(about.scripts)

describe('README and guides', () => {
  it('every picture, file and command they name is there', () => {
    for (const [, p] of readme.matchAll(/src="([^"]+)"/g)) expect(has(p), p).toBe(true)
    for (const f of fs.readdirSync(path.join(ROOT, 'docs/pictures'))) expect(readme, `${f} is not used`).toContain(`docs/pictures/${f}`)
    for (const text of [readme, guide]) {
      for (const [, p] of text.matchAll(/\]\((?!https?:)([^)#]+)\)/g)) expect(has(p), p).toBe(true)
      for (const [, name] of text.matchAll(/npm run ([a-z:]+)/g)) expect(scripts, name).toContain(name)
      for (const [, p] of text.matchAll(/`((?:src|studio|cli|tools)\/[\w./-]+)`/g)) expect(has(p), p).toBe(true)
    }
  })
  it('the addresses lead to this project and to this version', () => {
    expect(about.homepage).toBe(HOME); expect(about.repository.url).toBe(`git+${HOME}.git`); expect(about.bugs).toBe(`${HOME}/issues`)
    for (const text of [readme, guide]) for (const [url] of text.matchAll(/https:\/\/github\.com\/Arjeeah[^\s)`]*/g)) expect(url.startsWith(HOME), url).toBe(true)
    const packs = [...readme.matchAll(/\/releases\/download\/(\S+)/g)].map(m => m[1])
    for (const pack of packs) expect(pack).toBe(`v${about.version}/main-character-${about.version}.tgz`)
  })
  it('the website belongs to this project, comes first in the README, and is made from the studio', () => {
    const [, owner, repo] = new URL(HOME).pathname.split('/'), site = `https://${owner.toLowerCase()}.github.io/${repo}/`, start = readme.slice(readme.indexOf('\n## Start\n')), robot = read('.github/workflows/site.yml')
    expect(start.indexOf(site)).toBeGreaterThan(0); expect(start.indexOf(site)).toBeLessThan(start.indexOf('```bash')); expect(read('docs/plan.md')).toContain(site)
    expect(robot).toContain('path: dist/studio')
    // A tag can be moved to other code. A commit cannot.
    for (const [, action] of robot.matchAll(/uses: (\S+)/g)) expect(action).toMatch(/@[0-9a-f]{40}$/)
  })
  it('every picture has a description, and every character is shown', () => {
    for (const [img] of readme.matchAll(/<img[^>]*>/g)) expect(img).toMatch(/alt="[^"]{10,}"/)
    for (const t of types()) for (const h of t.heroes) { expect(readme, h.name).toContain(`docs/pictures/${t.id}-${h.id}.svg`); expect(readme).toContain(h.name) }
  })
})

describe('credits', () => {
  it('names every font the letters were made from', () => {
    for (const f of fs.readdirSync(path.join(ROOT, 'src/letters'))) { const { from, licence } = JSON.parse(read(`src/letters/${f}`)); expect(licence, f).toBe('OFL-1.1'); expect(credits.toLowerCase(), from).toContain(`| ${from.replaceAll('-', ' ')} |`) }
    expect(credits).toContain('SIL OPEN FONT LICENSE Version 1.1'); expect(credits).toContain('PERMISSION & CONDITIONS')
  })
  it('keeps the notice of React, which is inside the built studio', () => {
    for (const pkg of ['react', 'react-dom', 'scheduler']) expect(credits, pkg).toContain(read(`node_modules/${pkg}/LICENSE`).trim())
  })
  it('names every logo that has a licence of its own', () => {
    for (const x of Object.values(simple as unknown as Record<string, { slug: string; title: string; license?: { type: string; url: string } }>)) if (x?.license && x.slug in ICONS && x.license.type !== 'CC0-1.0') { expect(credits, x.title).toContain(`| ${x.title} |`); expect(credits, x.title).toContain(x.license.url) }
  })
})
