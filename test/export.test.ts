import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterAll, describe, expect, it, vi } from 'vitest'
import { checkSvg, config, people } from './help.ts'
import { allFiles } from '../src/core/files.ts'
import { fetchProfile, parseCalendar, toSkills } from '../src/core/github.ts'
import { END, newReadme, readmePart, START, updateReadme } from '../src/core/readme.ts'
import { drawAll } from '../src/core/files.ts'
import { workflow, WORKFLOW_PATH } from '../src/core/workflow.ts'
import { zip } from '../src/core/zip.ts'
import { draw } from '../src/draw/run.ts'
import { packDraw } from '../tools/pack-draw.ts'

const made: string[] = [], temp = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'main-character-')); made.push(d); return d }
afterAll(() => made.forEach(d => fs.rmSync(d, { recursive: true, force: true })))
const put = (root: string, files: { path: string; data: string | Uint8Array }[]) => files.forEach(f => { const to = path.join(root, f.path); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, f.data) })

describe('README', () => {
  const cfg = config('comic', 'strange'), pictures = drawAll(cfg, people.strange), text = newReadme(cfg, pictures)
  it('only points to pictures that are in the ZIP', () => {
    const files = new Set(allFiles(cfg, people.strange, '//').map(f => f.path)), used = [...text.matchAll(/(?:src|srcset)="([^"]+)"/g)].map(m => m[1])
    expect(used.length).toBe(pictures.length + pictures.filter(p => p.phone).length)
    for (const u of used) expect(files, u).toContain(u)
  })
  it('gives every picture a description, and no text can break out of it', () => {
    const images = text.match(/<img [^>]*>/g)!
    expect(images).toHaveLength(pictures.length)
    for (const i of images) expect(i).toMatch(/^<img src="[^"<>]+" width="[\d%]+" alt="[^"<>]+">$/)
    expect(text).not.toContain('<script'); expect(text).not.toContain('onload="x"')
  })
  it('has no empty line inside a paragraph, because Markdown would end it there', () => { for (const p of text.match(/<p align="center">[\s\S]*?<\/p>/g)!) expect(p).not.toMatch(/\n\s*\n/) })
  it('puts the own words between the pictures', () => { expect(text.indexOf('My own **words**')).toBeGreaterThan(text.indexOf('project-1.svg')); expect(text.indexOf('My own **words**')).toBeLessThan(text.indexOf('link-1.svg')) })
  it('leaves text outside the markers alone', () => {
    const part = readmePart(cfg, pictures)
    expect(updateReadme(`# Mine\n${START}\nold\n${END}\nend $& $1`, part)).toBe(`# Mine\n${part}\nend $& $1`)
    expect(updateReadme('# No markers', part)).toBeNull()
  })
  it('a marker that is doubled or lost never costs a line', () => {
    const put = (text: string) => updateReadme(text, 'NEW'), pair = `${START}\nold\n${END}`
    expect(put(`${START}\n\n# My title\nMy words.\n\n${pair}\nbye`)).toBe(`${START}\n\n# My title\nMy words.\n\nNEW\nbye`)
    expect(put(`${END}\n# My title\n${pair}\nbye`)).toBe(`${END}\n# My title\nNEW\nbye`)
    // Pasted twice: both show the same day, and the words between them stay.
    expect(put(`${pair}\nMy words.\n${pair}\n${END}\nbye ${START}`)).toBe(`NEW\nMy words.\nNEW\n${END}\nbye ${START}`)
    for (const lost of [`${START}\n# My title`, `# My title\n${END}`, `${END}\nwords\n${START}`]) expect(put(lost)).toBeNull()
  })
  it('own words cannot swallow the pictures after them', () => {
    const words = (text: string) => { const part = readmePart(config('comic', 'normal', { panels: [{ kind: 'words', text }] }), []); return part.slice(part.indexOf('-->\n\n') + 5, part.lastIndexOf('\n\n<!-- main-character:end')) }
    expect(words('look:\n```js\nlet a = 1')).toBe('look:\n```js\nlet a = 1\n```'); expect(words('~~~~\n```\n~~~')).toBe('~~~~\n```\n~~~\n~~~~'); expect(words('hi <!-- todo')).toBe('hi <!-- todo -->')
    // Nothing is added when everything is closed, or when it is only shown as code.
    for (const fine of ['```\na\n```', '- a\n\n```sh\nb\n```\nc', 'a <!-- b --> c', '```html\n<!-- open\n```', 'use `<!--` here', '``` inline ``` text']) expect(words(fine)).toBe(fine)
    // An open tag would hide the pictures or put them into a table or a link.
    expect(words('<details>\n<summary>More</summary>\n\n<div align="center">hi')).toBe('<details>\n<summary>More</summary>\n\n<div align="center">hi\n</div>\n</details>'); expect(words('[x] <a href="https://example.com">site')).toBe('[x] <a href="https://example.com">site\n</a>')
    expect(words('<div><table></div>\n```\n<div>')).toBe('<div><table></div>\n```\n<div>\n```'); expect(words('<DIV>\n<!-- </div> ')).toBe('<DIV>\n<!-- </div> -->\n</div>')
    for (const fine of ['<details><summary>a</summary>b</details>', '<br><img src="x.png"><hr>', 'a < b and List<String>', '`<div>`', '<p align="center">hi</p>', '```\n<div>\n```']) expect(words(fine)).toBe(fine)
  })
  it('own words cannot add a second marker', () => { const c = config('comic', 'normal', { panels: [{ kind: 'words', text: `a ${END} b ${START}` }] }), t = newReadme(c, []); expect(t.split(END)).toHaveLength(2); expect(t.split(START)).toHaveLength(2) })
  it('not even one that appears when ours is taken out', () => { for (const text of ['<!-- main-character:main-character:end -->', '<!--main-character: main-character:start -->', '<!-- main-character:<!-- main-character:end --> -->', '<!--\nmain-character:\nmain-character:end -->']) { const t = newReadme(config('comic', 'normal', { panels: [{ kind: 'words', text }] }), []); expect(t.split(END), text).toHaveLength(2); expect(t.split(START), text).toHaveLength(2) } })
})

describe('GitHub data', () => {
  const page = '<h2>1,234 contributions\n in the last year</h2><td tabindex="0" data-date="2026-01-05" id="contribution-day-component-1-0" data-level="1" class="ContributionCalendar-day"></td><td data-date="2026-01-04" id="contribution-day-component-0-0" data-level="0"></td><td data-date="2026-01-06" id="contribution-day-component-2-0"></td><tool-tip id="t1" for="contribution-day-component-0-0" class="sr-only">No contributions on January 4th.</tool-tip><tool-tip for="contribution-day-component-1-0">1 contribution on January 5th.</tool-tip><tool-tip for="contribution-day-component-2-0">1,411 contributions on January 6th.</tool-tip>'
  it('reads the calendar page', () => expect(parseCalendar(page)).toEqual({ total: 1234, days: [{ date: '2026-01-04', count: 0 }, { date: '2026-01-05', count: 1 }, { date: '2026-01-06', count: 1411 }] }))
  it('turns sizes into percentages', () => expect(toSkills(new Map([['A', 600], ['B', 396], ['C', 4]]))).toEqual([{ name: 'A', share: 60 }, { name: 'B', share: 39.6 }]))

  const node = (name: string, isPrivate: boolean, lang: string, size: number) => ({ name, description: `about ${name}`, url: `https://github.com/x/${name}`, stargazerCount: 2, isPrivate, languages: { edges: [{ size, node: { name: lang } }] } })
  const answer = { data: { user: { login: 'x', name: 'X', bio: 'b', location: 'here', createdAt: '2020-02-02T00:00:00Z', followers: { totalCount: 4 }, contributionsCollection: { contributionCalendar: { totalContributions: 9, weeks: [{ contributionDays: [{ date: '2026-01-04', contributionCount: 9 }] }] } }, repositories: { pageInfo: { hasNextPage: false, endCursor: null }, nodes: [node('open', false, 'Go', 100), node('secret-client', true, 'PHP', 300)] } } } }
  const reply = (body: unknown, status = 200) => Promise.resolve(new Response(typeof body === 'string' ? body : JSON.stringify(body), { status }))
  it('never lets the name of a private repo out', async () => {
    const p = await fetchProfile('x', { token: 't', privateToo: true, fetch: (() => reply(answer)) as typeof fetch })
    expect(p.skills).toEqual([{ name: 'PHP', share: 75 }, { name: 'Go', share: 25 }]); expect(JSON.stringify(p)).not.toContain('secret'); expect(p.repos.map(r => r.name)).toEqual(['open']); expect(p.stars).toBe(2)
  })
  it('asks only for public repos unless told otherwise', async () => { let body = ''; await fetchProfile('x', { token: 't', fetch: ((_: string, init: RequestInit) => { body = String(init.body); return reply(answer) }) as typeof fetch }); expect(body).toContain('privacy:PUBLIC') })
  it('works without a key', async () => {
    const urls: string[] = [], p = await fetchProfile('x', { fetch: ((u: string) => { urls.push(u); return u.includes('/contributions') ? reply(page) : u.includes('/repos') ? reply([{ name: 'a', language: 'Go', size: 10, stargazers_count: 3 }, { name: 'f', fork: true, language: 'C', size: 99 }]) : reply({ login: 'x', name: null, followers: 1, created_at: '2020-02-02T00:00:00Z' }) }) as typeof fetch })
    expect(p.total).toBe(1234); expect(p.name).toBe('x'); expect(p.skills).toEqual([{ name: 'Go', share: 100 }]); expect(p.sample).toBeUndefined(); expect(urls).toHaveLength(3)
  })
  it('counts real languages without a key while there are questions left', async () => {
    const own = [...Array.from({ length: 12 }, (_, i) => ({ name: `r${i}`, language: 'Kotlin', size: 1000 - i })), { name: 'f', fork: true, language: 'C', size: 5000 }], asked: string[] = []
    const web = (left: number, broken = '') => ((u: string) => { asked.push(u); return Promise.resolve(new Response(JSON.stringify(u.includes('/languages') ? { PHP: 300, Kotlin: 100 } : u.includes('/repos') ? own : { login: 'x', created_at: '2020-02-02T00:00:00Z' }), { status: broken && u.includes(broken) ? 500 : 200, headers: { 'x-ratelimit-remaining': String(left) } })) }) as typeof fetch
    expect((await fetchProfile('x', { browser: true, fetch: web(58) })).skills).toEqual([{ name: 'PHP', share: 75 }, { name: 'Kotlin', share: 25 }])
    expect(asked.filter(u => u.includes('/languages'))).toHaveLength(10); expect(asked.join()).not.toMatch(/\/(f|r10|r11)\/languages/)
    // Few questions left, or a broken answer: a good guess is better than no profile.
    asked.length = 0; expect((await fetchProfile('x', { browser: true, fetch: web(20) })).skills).toEqual([{ name: 'Kotlin', share: 100 }]); expect(asked).toHaveLength(2)
    expect((await fetchProfile('x', { browser: true, fetch: web(58, '/r3/languages') })).skills).toEqual([{ name: 'Kotlin', share: 100 }])
  })
  it('finds the repo with your own name and its main branch', async () => {
    const with_ = (more: object[]) => ({ data: { user: { ...answer.data.user, repositories: { pageInfo: { hasNextPage: false, endCursor: null }, nodes: [...answer.data.user.repositories.nodes, ...more] } } } }), key = (more: object[], privateToo = false) => fetchProfile('x', { token: 't', privateToo, fetch: (() => reply(with_(more))) as typeof fetch }).then(p => p.home)
    expect(await key([{ ...node('X', false, 'HTML', 1), defaultBranchRef: { name: 'master' } }])).toBe('master'); expect(await key([{ ...node('x', false, 'HTML', 1), defaultBranchRef: null }])).toBe('main')
    // A private one shows nothing on the profile.
    expect(await key([])).toBeUndefined(); expect(await key([{ ...node('x', true, 'HTML', 1), defaultBranchRef: { name: 'master' } }], true)).toBeUndefined()
    const web = (list: object[]) => fetchProfile('x', { browser: true, fetch: ((u: string) => reply(u.includes('/repos') ? list : { login: 'x', created_at: '2020-02-02T00:00:00Z' })) as typeof fetch }).then(p => p.home)
    expect(await web([{ name: 'X', default_branch: 'master' }])).toBe('master'); expect(await web([{ name: 'other', default_branch: 'dev' }])).toBeUndefined()
  })
  it('asks again after a short problem, but not when the answer is clear', async () => {
    let n = 0
    const shaky = (bad: () => Promise<Response>, times: number) => { n = 0; return (() => (n++ < times ? bad() : reply(answer))) as typeof fetch }
    const lost = () => Promise.reject(new TypeError('fetch failed'))
    expect((await fetchProfile('x', { token: 't', pauses: [0, 0], fetch: shaky(lost, 2) })).total).toBe(9); expect(n).toBe(3)
    expect((await fetchProfile('x', { token: 't', pauses: [0], fetch: shaky(() => reply('Bad gateway', 502), 1) })).total).toBe(9)
    expect((await fetchProfile('x', { token: 't', pauses: [0], fetch: shaky(() => reply({ data: null, errors: [{ message: 'Something went wrong' }] }), 1) })).total).toBe(9)
    await expect(fetchProfile('x', { token: 't', pauses: [0, 0], fetch: shaky(lost, 9) })).rejects.toMatchObject({ code: 'network', message: 'GitHub did not answer: fetch failed' }); expect(n).toBe(3)
    await expect(fetchProfile('x', { pauses: [0, 0], fetch: shaky(() => reply({}, 403), 9) })).rejects.toMatchObject({ code: 'limit' }); expect(n).toBeLessThan(4)
  })
  it('a calendar without days is no answer', async () => {
    const none = (weeks: unknown) => ({ data: { user: { ...answer.data.user, contributionsCollection: { contributionCalendar: { totalContributions: 0, weeks } } } } })
    for (const weeks of [[], null, [{ contributionDays: [] }]]) { const p = await fetchProfile('x', { token: 't', fetch: (() => reply(none(weeks))) as typeof fetch }); expect(p.sample).toBe(true); expect(p.days.length).toBeGreaterThan(300) }
  })
  it('marks the year as an example when a browser cannot read it', async () => expect((await fetchProfile('x', { browser: true, fetch: ((u: string) => reply(u.includes('/repos') ? [] : { login: 'x', created_at: '2020-02-02T00:00:00Z' })) as typeof fetch })).sample).toBe(true))
  it('explains problems', async () => {
    await expect(fetchProfile('a b')).rejects.toMatchObject({ code: 'login' })
    await expect(fetchProfile('x', { fetch: (() => reply({}, 404)) as typeof fetch })).rejects.toMatchObject({ code: 'missing' })
    await expect(fetchProfile('x', { fetch: (() => reply({}, 403)) as typeof fetch })).rejects.toMatchObject({ code: 'limit' })
    // The website has no place for a key, so it must not talk about one.
    await expect(fetchProfile('x', { browser: true, fetch: (() => reply({}, 403)) as typeof fetch })).rejects.toMatchObject({ code: 'limit', message: expect.not.stringMatching(/\bkey\b/) })
    await expect(fetchProfile('x', { pauses: [], fetch: (() => Promise.reject(new Error('offline'))) as typeof fetch })).rejects.toMatchObject({ code: 'network' })
    await expect(fetchProfile('x', { token: 't', fetch: (() => reply({ data: { user: null }, errors: [{ type: 'NOT_FOUND', message: 'no' }] })) as typeof fetch })).rejects.toMatchObject({ code: 'missing' })
  })
})

describe('workflow', () => {
  const text = workflow('someone')
  it('runs every day, and only asks for what it needs', () => {
    const [, m, h] = text.match(/cron: '(\d+) (\d+) \* \* \*'/)!.map(Number)
    expect(m).toBeLessThan(60)
    // Yesterday must be over in Hawaii too (UTC-10), or a streak that goes on looks broken.
    for (const who of ['someone', 'a', 'b', 'octo-dev', '']) { const hour = Number(workflow(who).match(/cron: '\d+ (\d+) /)![1]); expect(hour).toBeGreaterThanOrEqual(10); expect(hour).toBeLessThan(15) }
    expect(h).toBeLessThan(24)
    expect(text).toMatch(/permissions:\n {2}contents: write\n\n/); expect(text).toContain('GITHUB_TOKEN: ${{ github.token }}')
  })
  it('pins the one action it uses to an exact version', () => { const uses = [...text.matchAll(/uses: (\S+)/g)]; expect(uses).toHaveLength(1); expect(uses[0][1]).toMatch(/^actions\/checkout@[0-9a-f]{40}$/) })
  it('has no tabs, which YAML does not allow', () => expect(text).not.toContain('\t'))
})

describe('the daily program', () => {
  const profile = (root: string, who: string) => { const f = path.join(root, `${who}.json`); fs.writeFileSync(f, JSON.stringify(people[who])); return f }
  it('changes files only when the numbers change, and cleans up old pictures', async () => {
    const root = temp(), folder = path.join(root, 'main-character'), out = temp()
    put(root, allFiles(config('manga', 'normal'), people.normal, '//'))
    fs.writeFileSync(path.join(root, 'README.md'), `# My title\n\n${fs.readFileSync(path.join(root, 'README.md'), 'utf8')}\nMy end`)
    fs.writeFileSync(path.join(folder, 'link-9.svg'), 'old'); fs.writeFileSync(path.join(folder, 'my-photo.svg'), 'mine')
    expect(await draw(folder, ['--profile', profile(out, 'normal')])).toEqual({ changed: [], removed: ['link-9.svg'] })
    const second = await draw(folder, ['--profile', profile(out, 'busy')])
    expect(second.changed).toContain('main-character/year.svg'); expect(second.changed).toContain('README.md')
    const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8'); expect(readme.startsWith('# My title\n')).toBe(true); expect(readme.endsWith('My end')).toBe(true); expect(readme).toContain('234,567')
    expect(fs.existsSync(path.join(folder, 'my-photo.svg'))).toBe(true)
  })
  it('explains a broken settings file', async () => { const root = temp(), folder = path.join(root, 'main-character'); await expect(draw(folder)).rejects.toThrow('cannot find'); put(root, [{ path: 'main-character/config.json', data: '{ nope' }]); await expect(draw(folder)).rejects.toThrow('not valid JSON')
    for (const data of ['null', '7', '[]', '{}', '{"login":"a b"}']) { put(root, [{ path: 'main-character/config.json', data }]); await expect(draw(folder), data).rejects.toThrow('There is no GitHub name in main-character/config.json') }
  })
  it('reads settings with an invisible mark at the start, as Windows writes them', async () => {
    const root = temp(), out = temp(), folder = path.join(root, 'main-character'), files = allFiles(config('comic', 'normal'), people.normal, '//')
    put(root, files.map(f => (f.path.endsWith('config.json') ? { ...f, data: `\ufeff${f.data}` } : f))); expect(await draw(folder, ['--profile', profile(out, 'normal')])).toEqual({ changed: [], removed: [] })
  })
  it('never damages a README it cannot read, and finds one with small letters', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {}), out = temp(), part = `\n${START}\n${END}\n`
    const day = async (name: string, data: Uint8Array | string) => { const root = temp(); put(root, allFiles(config('comic', 'normal'), people.normal, '//').filter(f => f.path !== 'README.md')); put(root, [{ path: name, data }]); const { changed } = await draw(path.join(root, 'main-character'), ['--profile', profile(out, 'normal')]); return { changed, now: fs.readFileSync(path.join(root, name)), names: fs.readdirSync(root).filter(n => /^readme/i.test(n)) } }
    for (const bytes of [Buffer.from(`# Caf\u00e9${part}`, 'latin1'), Buffer.from(`\ufeff# Hi${part}`, 'utf16le')]) { const got = await day('README.md', bytes); expect(got.now.equals(bytes)).toBe(true); expect(got.changed).toEqual([]); expect(warn).toHaveBeenLastCalledWith(expect.stringContaining('not saved as UTF-8')) }
    const small = await day('readme.md', `# سلام${part}`); expect(small.names).toEqual(['readme.md']); expect(small.changed).toEqual(['readme.md']); expect(small.now.toString()).toMatch(/^# سلام\n<!--[\s\S]*cover\.svg/)
    const own = await day('readme.md', '# Mine'); expect(own.names).toEqual(['readme.md']); expect(own.now.toString()).toBe('# Mine')
    warn.mockRestore()
  })

  it.each(['comic', 'manga', 'anime', 'cartoon'])('%s: the ZIP, unpacked in an empty folder, draws itself with plain Node', async type => {
    const root = temp(), out = temp(), cfg = config(type, 'normal'), data = zip(allFiles(cfg, people.normal, await packDraw(type)))
    fs.writeFileSync(path.join(out, 'a.zip'), data)
    execFileSync('python3', ['-I', '-m', 'zipfile', '-e', path.join(out, 'a.zip'), root])
    expect(fs.readFileSync(path.join(root, WORKFLOW_PATH), 'utf8')).toBe(workflow(cfg.login))
    fs.unlinkSync(path.join(root, 'main-character/year.svg'))
    const said = execFileSync(process.execPath, ['main-character/draw.mjs', '--profile', profile(out, 'normal')], { cwd: root, encoding: 'utf8', env: { PATH: process.env.PATH } })
    // Only the picture that was missing is written: the program draws exactly what the studio drew.
    expect(said.trim()).toBe('Drew 1 file.'); checkSvg(fs.readFileSync(path.join(root, 'main-character/year.svg'), 'utf8'))
  }, 30000)
  it('says so when the program and the settings are for different types', async () => {
    const root = temp(), code = await packDraw('comic'); put(root, [{ path: 'main-character/config.json', data: JSON.stringify({ type: 'manga', login: 'x' }) }, { path: 'main-character/draw.mjs', data: code }])
    // The licences of the letters and logos travel with every copy, as one comment at the end.
    expect(code).toContain('SIL OPEN FONT LICENSE Version 1.1'); expect(code).toContain('| Vue.js |'); expect(code.slice(code.lastIndexOf('/*\n# Credits')).split('*/')).toHaveLength(2); expect(code.endsWith('*/\n')).toBe(true)
    expect(() => execFileSync(process.execPath, ['main-character/draw.mjs'], { cwd: root, encoding: 'utf8', stdio: 'pipe' })).toThrow(/Take a new ZIP/)
  }, 30000)
})
