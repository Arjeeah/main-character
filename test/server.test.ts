import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { start } from '../cli/serve.ts'
import { isOurPage } from '../cli/server.ts'

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'main-character-server-')), home = path.join(root, 'studio')
let server: http.Server, port = 0
beforeAll(async () => {
  // No test may use a real key or call GitHub.
  vi.stubEnv('GITHUB_TOKEN', 'made-up'); vi.stubGlobal('fetch', async () => new Response('{}', { status: 401 }))
  fs.mkdirSync(path.join(home, 'draw'), { recursive: true }); fs.mkdirSync(path.join(home, 'assets'))
  for (const [f, text] of [['studio/index.html', 'the page'], ['studio/assets/a b.js', 'code'], ['studio/draw/comic.mjs', 'program'], ['studio/credits.txt', 'thanks'], ['secret.txt', 'secret'], ['studio-other.txt', 'other']]) fs.writeFileSync(path.join(root, f), text)
  const made = await start(home, 0); server = made.server; port = Number(new URL(made.url).port)
})
afterAll(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); server.closeAllConnections(); server.close(); fs.rmSync(root, { recursive: true, force: true }) })

const ask = (url: string, headers: Record<string, string> = {}, method = 'GET') => new Promise<{ status: number; text: string; headers: http.IncomingHttpHeaders }>((yes, no) => {
  http.request({ host: '127.0.0.1', port, path: url, method, headers: { host: `localhost:${port}`, ...headers } }, res => { let text = ''; res.on('data', d => (text += d)); res.on('end', () => yes({ status: res.statusCode!, text, headers: res.headers })) }).on('error', no).end()
})

describe('the studio on your computer', () => {
  it('shows the page and its files', async () => {
    expect(await ask('/')).toMatchObject({ status: 200, text: 'the page' }); expect((await ask('/?x=1#make')).text).toBe('the page')
    expect(await ask('/assets/a%20b.js')).toMatchObject({ status: 200, text: 'code', headers: { 'content-type': 'text/javascript; charset=utf-8', 'x-content-type-options': 'nosniff' } })
    expect(await ask('/draw/comic.mjs')).toMatchObject({ status: 200, text: 'program' }); expect((await ask('/draw/nope.mjs')).text).not.toContain(root)
    expect(await ask('/', {}, 'HEAD')).toMatchObject({ status: 200, text: '' }); expect(await ask('/credits.txt')).toMatchObject({ status: 200, text: 'thanks', headers: { 'content-type': 'text/plain; charset=utf-8' } })
  })
  it('never gives out a file from another folder, and no address can stop it', async () => {
    for (const bad of ['/../secret.txt', '/..%2fsecret.txt', '/%2e%2e/secret.txt', '/%2e%2e%2fsecret.txt', '/assets/..%2f..%2fsecret.txt', '/..%5csecret.txt', '/../studio-other.txt', '//secret.txt', '//', '///', '/%00', '/a%00.js', '/%E0%A4%A', '/assets/', '/assets', '/nope.js', '/api/', '/api/nope', `/${'a'.repeat(5000)}`, '/api/profile/%E0%A4%A']) {
      const got = await ask(bad)
      expect(got.text, bad).not.toMatch(/^(secret|other)$/); expect(got.text, bad).not.toContain(root)
      if (!/^\/+$/.test(bad) && !bad.startsWith('/api/profile')) expect(got.status, bad).toBeGreaterThanOrEqual(400)
    }
    expect((await ask('/')).status).toBe(200)
  })
  it('answers only this computer and only its own page', async () => {
    expect((await ask('/', { host: 'evil.example' })).status).toBe(403); expect((await ask('/api/me', { host: `evil.example:${port}` })).status).toBe(403)
    expect((await ask('/api/me', { 'sec-fetch-site': 'cross-site' })).status).toBe(403); expect((await ask('/draw/comic.mjs', { 'sec-fetch-site': 'same-site' })).status).toBe(403)
    expect((await ask('/', {}, 'POST')).status).toBe(405); expect((await ask('/api/me', {}, 'POST')).status).toBe(403)
    expect((await ask('/')).headers['content-security-policy']).toContain("frame-ancestors 'none'"); expect((server.address() as { address: string }).address).toBe('127.0.0.1')
  })
  it('counts private repos only for their owner, and gives them apart from the public profile', async () => {
    const before = globalThis.fetch, node = (name: string, isPrivate: boolean, lang: string) => ({ name, isPrivate, stargazerCount: 0, url: '', languages: { edges: [{ size: 9, node: { name: lang } }] } })
    const mine = await start(home, 0), at = new URL(mine.url)
    vi.stubGlobal('fetch', async (u: string, init: RequestInit) => new Response(JSON.stringify(u.endsWith('/user') ? { login: 'Octo-Dev' } : { data: { user: { login: 'octo-dev', createdAt: '2020-02-02T00:00:00Z', followers: { totalCount: 0 }, contributionsCollection: { contributionCalendar: { totalContributions: 1, weeks: [{ contributionDays: [{ date: '2026-01-04', contributionCount: 1 }] }] } }, repositories: { pageInfo: { hasNextPage: false }, nodes: [node('site', false, 'HTML'), ...(String(init.body).includes('privacy:PUBLIC') ? [] : [node('secret-client', true, 'Rust')])] } } } })))
    const get = (path: string) => new Promise<string>((yes, no) => { http.get({ host: '127.0.0.1', port: at.port, path, headers: { host: at.host } }, res => { let text = ''; res.on('data', d => (text += d)); res.on('end', () => yes(text)) }).on('error', no) })
    try {
      const own = JSON.parse(await get('/api/profile/octo-dev?private=1')); expect(own.profile.skills).toEqual([{ name: 'HTML', share: 100 }]); expect(own.counted).toEqual([{ name: 'HTML', share: 50 }, { name: 'Rust', share: 50 }]); expect(JSON.stringify(own)).not.toContain('secret')
      for (const other of ['/api/profile/octo-dev', '/api/profile/friend?private=1']) { const got = JSON.parse(await get(other)); expect(got.counted, other).toBeUndefined(); expect(JSON.stringify(got), other).not.toContain('Rust') }
    } finally { vi.stubGlobal('fetch', before); mine.server.closeAllConnections(); mine.server.close() }
  })
  it('takes the next port when one is busy', async () => { const next = await start(home, port); expect(next.url).not.toBe(`http://localhost:${port}`); next.server.close() })
  it('knows its own page', () => {
    const from = (host?: string, site?: string, method = 'GET') => isOurPage({ method, headers: { host, ...(site ? { 'sec-fetch-site': site } : {}) } } as never)
    expect(from('localhost:5199')).toBe(true); expect(from('127.0.0.1:1', 'same-origin')).toBe(true); expect(from('[::1]:80', 'none')).toBe(true)
    expect(from('localhost.evil.example')).toBe(false); expect(from(undefined)).toBe(false); expect(from('localhost', 'cross-site')).toBe(false); expect(from('localhost', undefined, 'POST')).toBe(false)
  })
})
