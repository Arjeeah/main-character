/** Shows the built studio on this computer. Nothing outside this computer can open it. */
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { helper, isLocal, readUrl } from './server.ts'

const KIND: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.json': 'application/json; charset=utf-8', '.woff2': 'font/woff2', '.woff': 'font/woff', '.txt': 'text/plain; charset=utf-8',
}
const RULES = {
  'content-security-policy': "default-src 'self'; img-src 'self' data: blob:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; connect-src 'self' https://api.github.com; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'cache-control': 'no-cache',
}

export function studioServer(root: string): http.Server {
  const home = path.resolve(root), ask = helper(type => fs.promises.readFile(path.join(home, 'draw', `${type}.mjs`), 'utf8').catch(() => null))
  return http.createServer((req, res) => ask(req, res, () => {
    const no = (status: number, why: string) => { res.writeHead(status, { ...RULES, 'content-type': 'text/plain; charset=utf-8' }); res.end(why) }
    if (!isLocal(req)) return no(403, 'Only this computer can open the studio.')
    if (req.method !== 'GET' && req.method !== 'HEAD') return no(405, 'Only reading is possible here.')
    let at: string
    try { at = decodeURIComponent(readUrl(req)!.pathname) } catch { return no(400, 'This address is broken.') }
    if (at.includes('\0')) return no(400, 'This address is broken.')
    const file = path.resolve(home, `.${path.posix.normalize(`/${at}`)}`, at.endsWith('/') ? 'index.html' : '')
    if (!file.startsWith(home + path.sep)) return no(404, 'There is nothing here.')
    fs.readFile(file, (e, data) => {
      if (e) return no(404, 'There is nothing here.')
      res.writeHead(200, { ...RULES, 'content-type': KIND[path.extname(file)] ?? 'application/octet-stream' })
      res.end(req.method === 'HEAD' ? undefined : data)
    })
  }))
}

/** Starts on the wanted port, or on the next free one. */
export async function start(root: string, port: number): Promise<{ server: http.Server; url: string }> {
  for (let p = port; ; p++) {
    const server = studioServer(root)
    const free = await new Promise<boolean>((yes, no) => { server.once('error', (e: NodeJS.ErrnoException) => (e.code === 'EADDRINUSE' && port && p < port + 20 ? yes(false) : no(e))); server.listen(p, '127.0.0.1', () => yes(true)) })
    if (free) return { server, url: `http://localhost:${(server.address() as { port: number }).port}` }
  }
}
