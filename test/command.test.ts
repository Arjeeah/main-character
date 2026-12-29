/** The ways out of the studio that touch your disk: the "new" command, and the lines for the terminal. */
import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest'
import { config, people } from './help.ts'
import { makeReadme } from '../cli/new.ts'
import { allFiles } from '../src/core/files.ts'
import { END, START } from '../src/core/readme.ts'
import { zip } from '../src/core/zip.ts'
import { commands } from '../studio/save.ts'

const made: string[] = [], temp = () => { const d = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'main-character-'))); made.push(d); return d }
afterAll(() => made.forEach(d => fs.rmSync(d, { recursive: true, force: true })))
afterEach(() => vi.unstubAllGlobals())

describe('main-character new', () => {
  const github = (weeks: number) => vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ data: { user: { login: 'octo-dev', name: 'Octo', createdAt: '2020-02-02T00:00:00Z', followers: { totalCount: 4 }, contributionsCollection: { contributionCalendar: { totalContributions: 9, weeks: Array.from({ length: weeks }, () => ({ contributionDays: [{ date: '2026-01-04', contributionCount: 9 }] })) } }, repositories: { pageInfo: { hasNextPage: false }, nodes: [] } } } })))
  const wish = { login: 'octo-dev', type: 'cartoon', hero: 'quack' } as const
  it('makes a complete folder', async () => {
    github(1); const out = path.join(temp(), 'octo-dev'), said = await makeReadme(out, wish, '// program', 'key')
    expect(said).toMatch(/^.+ is ready: \d+ files in /); expect(fs.readFileSync(path.join(out, 'main-character/draw.mjs'), 'utf8')).toBe('// program'); expect(fs.readFileSync(path.join(out, 'README.md'), 'utf8')).toContain('main-character/cover.svg')
  })
  it('never writes a made-up year', async () => { github(0); const out = path.join(temp(), 'octo-dev'); await expect(makeReadme(out, wish, '//', 'key')).rejects.toThrow('did not show me your year'); expect(fs.existsSync(out)).toBe(false) })
  it('leaves your own README alone, or fills the marked part of it', async () => {
    github(1); const marked = temp(), old = Buffer.from('# Caf\u00e9\n', 'latin1')
    for (const [name, text] of [['README.md', '# Mine\n'], ['readme.md', '# Small\n'], ['README.md', old]] as const) {
      const out = temp(); fs.writeFileSync(path.join(out, name), text)
      expect(await makeReadme(out, wish, '//', 'key')).toContain(`You already have a ${name}, so I did not touch it.`)
      expect(fs.readFileSync(path.join(out, name)).equals(Buffer.from(text))).toBe(true); expect(fs.readdirSync(out).filter(n => /readme/i.test(n))).toEqual([name]); expect(fs.readFileSync(path.join(out, 'main-character/readme-part.md'), 'utf8')).toContain(START)
    }
    fs.writeFileSync(path.join(marked, 'README.md'), `# Mine\n${START}\n${END}\nBye`); await makeReadme(marked, wish, '//', 'key')
    expect(fs.readFileSync(path.join(marked, 'README.md'), 'utf8')).toMatch(/^# Mine\n<!--[\s\S]*cover\.svg[\s\S]*-->\nBye$/)
  })
})

/** Plays the lines against a "GitHub" that is only a folder. `gh` is a small stand-in, so nothing leaves this computer. */
describe.skipIf(process.platform === 'win32').each(['bash', 'zsh'].filter(s => !spawnSync(s, ['-c', 'exit']).error))('the lines for the terminal, in %s', shell => {
  const place = () => {
    const root = temp(), home = path.join(root, 'home'), bin = path.join(root, 'bin'), web = path.join(root, 'web')
    for (const d of [path.join(home, 'Downloads'), bin, web]) fs.mkdirSync(d, { recursive: true })
    fs.writeFileSync(path.join(bin, 'gh'), `#!/bin/sh
[ -e "${root}/offline" ] && { echo "error connecting to api.github.com" >&2; exit 1; }
at="${web}/$3.git"; name="\${3##*/}"
case "$2" in
  clone) [ -d "$at" ] || { echo "Could not resolve to a Repository" >&2; exit 1; }; git clone -q "$at" "$name" ;;
  create) [ -d "$at" ] && { echo "Name already exists on this account" >&2; exit 1; }; git init -q --bare "$at" && git init -q "$name" && git -C "$name" remote add origin "$at" ;;
esac
`, { mode: 0o755 })
    const env = { HOME: home, PATH: `${bin}:${process.env.PATH}`, TMPDIR: root, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: path.join(root, 'gitconfig') }
    fs.writeFileSync(env.GIT_CONFIG_GLOBAL, '[user]\n\tname = Octo\n\temail = octo@example.com\n[init]\n\tdefaultBranch = main\n')
    const git = (at: string, ...a: string[]) => execFileSync('git', ['-C', at, ...a], { env, encoding: 'utf8', stdio: 'pipe' }).trim()
    let clock = Date.now() / 1000 - 1000
    return {
      root, home, git, web: path.join(web, 'octo-dev/octo-dev.git'),
      download(name: string, type: string) { const f = path.join(home, 'Downloads', name); fs.writeFileSync(f, zip(allFiles(config(type, 'normal', { login: 'octo-dev' }), people.normal, '//'))); clock += 60; fs.utimesSync(f, clock, clock) },
      paste: () => spawnSync(shell, ['-c', `cd "${home}"\n${commands('octo-dev', 'octo-dev-readme')}`], { env, encoding: 'utf8' }),
    }
  }
  const type = (p: ReturnType<typeof place>) => JSON.parse(p.git(p.web, 'show', 'HEAD:main-character/config.json')).type

  it('work the first time, and again after the daily drawing, with the newest ZIP', () => {
    const p = place(); p.download('octo-dev-readme.zip', 'comic')
    expect(p.paste().status).toBe(0); expect(type(p)).toBe('comic'); expect(p.git(p.web, 'ls-tree', '-r', '--name-only', 'HEAD')).toContain('.github/workflows/main-character.yml')
    // GitHub draws a new day. The copy that was used the first time is old now.
    const robot = path.join(p.root, 'robot'); p.git(p.root, 'clone', '-q', p.web, robot); fs.appendFileSync(path.join(robot, 'main-character/year.svg'), ' '); p.git(robot, 'commit', '-qam', 'Draw a new day'); p.git(robot, 'push', '-q')
    p.download('octo-dev-readme (1).zip', 'manga')
    const second = p.paste(); expect(second.stderr).not.toContain('rejected'); expect(second.status).toBe(0); expect(type(p)).toBe('manga'); expect(p.git(p.web, 'log', '--format=%s').split('\n')).toEqual(['I am the main character', 'Draw a new day', 'I am the main character'])
    // The same ZIP again: nothing to send, and it says so.
    const third = p.paste(); expect(third.status).not.toBe(0); expect(third.stdout).toContain('nothing to commit')
    expect(fs.readdirSync(p.home)).toEqual(['Downloads'])
  }, 60000)
  it('stop at the first problem, so your other files are never sent anywhere', () => {
    // A home folder can be a git repo too, for example with settings files.
    const p = place(), other = path.join(p.root, 'other.git'); p.git(p.root, 'init', '-q', '--bare', other); p.git(p.home, 'init', '-q'); p.git(p.home, 'remote', 'add', 'origin', other); fs.writeFileSync(path.join(p.home, 'passwords.txt'), 'secret'); fs.writeFileSync(path.join(p.home, 'Downloads/letter.txt'), 'private')
    const safe = () => { expect(p.git(p.home, 'status', '--porcelain')).toContain('?? passwords.txt'); expect(p.git(other, 'branch')).toBe(''); expect(fs.existsSync(p.web)).toBe(false) }
    expect(p.paste().status).not.toBe(0); safe()
    p.download('octo-dev-readme.zip', 'comic'); fs.writeFileSync(path.join(p.root, 'offline'), '')
    expect(p.paste().status).not.toBe(0); safe()
  }, 60000)
})
