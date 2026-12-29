/** The small helper behind the studio. It reads your GitHub profile with your own key and hands out the daily program. It only answers this computer. */
import { execFile } from 'node:child_process'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { fetchProfile, ProfileProblem } from '../src/core/github.ts'

type Next = () => void

/** The key comes from the environment, or from the `gh` tool when you are signed in there. It never leaves this file. */
export function findKey(): Promise<string> {
  const given = process.env.GITHUB_TOKEN || process.env.GH_TOKEN
  return given ? Promise.resolve(given) : new Promise(done => execFile('gh', ['auth', 'token'], { timeout: 5000 }, (error, out) => done(error ? '' : out.trim())))
}

async function whoAmI(key: string): Promise<string> {
  if (!key) return ''
  try {
    const res = await fetch('https://api.github.com/user', { headers: { authorization: `Bearer ${key}`, 'user-agent': 'main-character' }, signal: AbortSignal.timeout(8000) })
    return res.ok ? String(((await res.json()) as { login?: string }).login ?? '') : ''
  } catch { return '' }
}

/** A name that points to this computer. Any other name could be a web page that hides behind our address. */
export const isLocal = (req: Pick<IncomingMessage, 'headers'>): boolean => ['localhost', '127.0.0.1', '[::1]'].includes((req.headers.host ?? '').replace(/:\d+$/, ''))
/** Other web pages must not be able to ask this helper anything, so the address and the origin are checked. */
export function isOurPage(req: Pick<IncomingMessage, 'headers' | 'method'>): boolean {
  const site = req.headers['sec-fetch-site']
  return req.method === 'GET' && isLocal(req) && (site === undefined || site === 'same-origin' || site === 'none')
}

/** Reads an address. Anyone can send a broken one, and that must never stop the program. */
export function readUrl(req: Pick<IncomingMessage, 'url'>): URL | null { try { return new URL(`http://localhost${req.url?.startsWith('/') ? req.url : `/${req.url ?? ''}`}`) } catch { return null } }
const plain = (text: string): string => { try { return decodeURIComponent(text) } catch { return '' } }

/** `drawCode` gives the daily program of one type, or null when there is no such type. */
export function helper(drawCode: (type: string) => Promise<string | null>): (req: IncomingMessage, res: ServerResponse, next: Next) => void {
  let me: Promise<{ key: string; login: string }> | undefined
  // When GitHub did not say whose key it is, the next question asks again.
  const known = () => (me ??= findKey().then(async key => { const login = await whoAmI(key); if (key && !login) me = undefined; return { key, login } }))
  const send = (res: ServerResponse, status: number, body: unknown) => { res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(JSON.stringify(body)) }
  return (req, res, next) => {
    const url = readUrl(req), draw = url?.pathname.match(/^\/draw\/([a-z]+)\.mjs$/)
    if (!url || (!draw && !url.pathname.startsWith('/api/'))) return next()
    if (!isOurPage(req)) return send(res, 403, { problem: 'network', message: 'Only the studio on this computer can ask.' })
    const work = async () => {
      if (draw) { const code = await drawCode(draw[1]); if (code === null) return send(res, 404, { problem: 'missing', message: 'There is no such world.' }); res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-store' }); res.end(code); return }
      if (url.pathname === '/api/me') { const { key, login } = await known(); return send(res, 200, { helper: true, login, key: !!key }) }
      const asked = url.pathname.match(/^\/api\/profile\/([^/]+)$/)
      if (!asked) return send(res, 404, { problem: 'network', message: 'Unknown question.' })
      const login = plain(asked[1]), { key, login: mine } = await known()
      // Private repos are only counted for the owner of the key, and only when the owner asked for it.
      const privateToo = url.searchParams.get('private') === '1' && !!mine && mine.toLowerCase() === login.toLowerCase()
      // The profile is always what the daily run will see. The languages with private repos counted come next to it.
      const [profile, all] = await Promise.all([fetchProfile(login, { token: key || undefined }), privateToo ? fetchProfile(login, { token: key, privateToo }) : null])
      send(res, 200, { profile, counted: all?.skills })
    }
    work().catch(e => send(res, e instanceof ProfileProblem ? 200 : 500, { problem: e instanceof ProfileProblem ? e.code : 'network', message: e instanceof Error ? e.message : String(e) }))
  }
}
