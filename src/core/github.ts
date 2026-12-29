/** Reads a public GitHub profile. Private work can only become totals and percentages here, never a name. */
import { cleanLogin } from './config.ts'
import { cleanProfile, sampleDays, type Day, type Profile, type Repo, type Skill } from './profile.ts'

export type ProblemCode = 'login' | 'missing' | 'limit' | 'network'
export class ProfileProblem extends Error {
  readonly code: ProblemCode
  constructor(code: ProblemCode, message: string) { super(message); this.name = 'ProfileProblem'; this.code = code }
}

export interface Ask {
  token?: string
  /** Count the languages of private repos too. Only percentages leave this function. */
  privateToo?: boolean
  fetch?: typeof fetch
  /** Web pages cannot read the calendar of GitHub, so they get an example year, marked with `sample`. */
  browser?: boolean
  /** GitHub or the network can have a short problem. These are the pauses, in milliseconds, before asking again. */
  pauses?: number[]
}

const QUERY = `query($login:String!,$after:String){user(login:$login){login name bio location createdAt followers{totalCount}
contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}
repositories(first:100,after:$after,ownerAffiliations:OWNER,isFork:false,PRIVACY){pageInfo{hasNextPage endCursor}
nodes{name description url stargazerCount isPrivate defaultBranchRef{name} languages(first:12,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}}}}`

const AGENT = 'main-character'
const sameName = (a: unknown, b: unknown): boolean => String(a).toLowerCase() === String(b).toLowerCase()
const wait = () => (typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal ? AbortSignal.timeout(20000) : undefined)

/** Percentages from any kind of weight. Very small languages are left out. */
export function toSkills(weights: Map<string, number>, most = 6): Skill[] {
  const all = [...weights.values()].reduce((a, b) => a + b, 0)
  if (!all) return []
  return [...weights].sort((a, b) => b[1] - a[1]).map(([name, w]) => ({ name, share: Math.round((w / all) * 1000) / 10 })).filter((s, i) => s.share >= 1 || i === 0).slice(0, most)
}

/** An empty calendar is no answer. Then the year is an example, and marked as one, so nobody takes it for real. */
const yearOf = (days: Day[], login: string): Pick<Profile, 'days' | 'sample'> => (days.length ? { days, sample: false } : { days: sampleDays(new Date().toISOString().slice(0, 10), login), sample: true })

export async function fetchProfile(rawLogin: string, ask: Ask = {}): Promise<Profile> {
  const login = cleanLogin(rawLogin), get = ask.fetch ?? fetch
  if (!login) throw new ProfileProblem('login', 'That is not a GitHub name. It has letters, numbers and dashes.')
  const pauses = ask.pauses ?? [1000]
  for (let i = 0; ; i++) try {
    if (ask.token) { const p = await withToken(login, ask, get); if (p) return p }
    return await withoutToken(login, ask, get)
  } catch (e) {
    if (e instanceof ProfileProblem) throw e
    if (i >= pauses.length) throw new ProfileProblem('network', `GitHub did not answer: ${e instanceof Error ? e.message : String(e)}`)
    await new Promise(done => setTimeout(done, pauses[i]))
  }
}

async function withToken(login: string, ask: Ask, get: typeof fetch): Promise<Profile | null> {
  const weights = new Map<string, number>(), repos: Repo[] = []
  let user: any, after: string | null = null, stars = 0, home: string | undefined
  for (let page = 0; page < 5; page++) {
    const res = await get('https://api.github.com/graphql', { method: 'POST', signal: wait(), headers: { authorization: `Bearer ${ask.token}`, 'content-type': 'application/json', 'user-agent': AGENT }, body: JSON.stringify({ query: QUERY.replace(',PRIVACY', ask.privateToo ? '' : ',privacy:PUBLIC'), variables: { login, after } }) })
    // A wrong or old token: the public way still works.
    if (res.status === 401) return null
    if (res.status === 403 || res.status === 429) throw new ProfileProblem('limit', 'GitHub asks us to wait. Try again in a few minutes.')
    if (!res.ok) throw new Error(`status ${res.status}`)
    const json: any = await res.json(), found = json.data?.user
    if (!found) { if (json.errors?.some((x: any) => x.type === 'NOT_FOUND')) throw new ProfileProblem('missing', `There is no GitHub user called ${login}.`); throw new Error(json.errors?.[0]?.message ?? 'empty answer') }
    user ??= found
    for (const r of found.repositories.nodes ?? []) {
      if (!r) continue
      for (const l of r.languages?.edges ?? []) weights.set(l.node.name, (weights.get(l.node.name) ?? 0) + l.size)
      if (r.isPrivate) continue
      if (sameName(r.name, user.login)) home = r.defaultBranchRef?.name ?? 'main'
      stars += r.stargazerCount
      repos.push({ name: r.name, text: r.description ?? '', language: r.languages?.edges?.[0]?.node.name ?? '', stars: r.stargazerCount, url: r.url })
    }
    if (!found.repositories.pageInfo.hasNextPage) break
    after = found.repositories.pageInfo.endCursor
  }
  const calendar = user.contributionsCollection.contributionCalendar, days: Day[] = (calendar.weeks ?? []).flatMap((w: any) => w.contributionDays.map((d: any) => ({ date: d.date, count: d.contributionCount })))
  return cleanProfile({
    login: user.login, name: user.name, bio: user.bio, place: user.location, since: String(user.createdAt).slice(0, 10), followers: user.followers.totalCount, stars, home, total: days.length ? calendar.totalContributions : undefined,
    ...yearOf(days, user.login), skills: toSkills(weights), repos: repos.sort((a, b) => b.stars - a.stars),
  })
}

async function withoutToken(login: string, ask: Ask, get: typeof fetch): Promise<Profile> {
  const headers: Record<string, string> = { accept: 'application/vnd.github+json', ...(ask.browser ? {} : { 'user-agent': AGENT }) }
  let left = 0
  const json = async (url: string): Promise<any> => {
    const res = await get(url, { headers, signal: wait() })
    left = Number(res.headers.get('x-ratelimit-remaining'))
    if (res.status === 404) throw new ProfileProblem('missing', `There is no GitHub user called ${login}.`)
    if (res.status === 403 || res.status === 429) throw new ProfileProblem('limit', ask.browser ? 'GitHub answers only 60 questions an hour for one internet connection. Try again in an hour.' : 'GitHub allows 60 questions an hour without a key. Try again later.')
    if (!res.ok) throw new Error(`status ${res.status}`)
    return res.json()
  }
  const [user, list, calendar] = await Promise.all([
    json(`https://api.github.com/users/${login}`), json(`https://api.github.com/users/${login}/repos?per_page=100&type=owner&sort=pushed`),
    ask.browser ? null : get(`https://github.com/users/${login}/contributions`, { headers: { 'user-agent': AGENT, 'x-requested-with': 'XMLHttpRequest' }, signal: wait() }).then(async r => (r.ok ? parseCalendar(await r.text()) : null)),
  ])
  const own = (Array.isArray(list) ? list : []).filter((r: any) => r && !r.fork && !r.private), weights = new Map<string, number>(), add = (name: string, size: number) => weights.set(name, (weights.get(name) ?? 0) + size)
  // The real sizes cost one question for each repo, and without a key there are 60 an hour. So only the biggest repos are asked, and only while many questions are left. If not, the main language of each repo is a good guess.
  const biggest = left < 40 ? [] : own.filter((r: any) => r.language).sort((a: any, b: any) => b.size - a.size).slice(0, 10)
  const sizes = await Promise.all(biggest.map((r: any) => json(`https://api.github.com/repos/${login}/${encodeURIComponent(r.name)}/languages`))).catch(() => [])
  if (sizes.length) for (const s of sizes) for (const [name, size] of Object.entries(s)) add(name, Number(size) || 0)
  else for (const r of own) if (r.language) add(r.language, Math.max(1, r.size))
  return cleanProfile({
    login: user.login, name: user.name, bio: user.bio, place: user.location, since: String(user.created_at).slice(0, 10), followers: user.followers, stars: own.reduce((t: number, r: any) => t + (r.stargazers_count || 0), 0),
    home: own.find((r: any) => sameName(r.name, user.login))?.default_branch, total: calendar?.total, ...yearOf(calendar?.days ?? [], login), skills: toSkills(weights),
    repos: own.map((r: any) => ({ name: r.name, text: r.description ?? '', language: r.language ?? '', stars: r.stargazers_count, url: r.html_url })).sort((a: Repo, b: Repo) => b.stars - a.stars),
  })
}

/** Reads the calendar page of a profile. GitHub writes the number of each day in a small label next to its square. */
export function parseCalendar(html: string): { days: Day[]; total?: number } {
  const counts = new Map<string, number>(), days: Day[] = []
  for (const [, attrs, text] of html.matchAll(/<tool-tip\b([^>]*)>([^<]*)<\/tool-tip>/g)) {
    const id = attrs.match(/\bfor="([^"]+)"/)?.[1], n = text.trim().match(/^(No|[\d,]+) contributions?\b/)
    if (id && n) counts.set(id, n[1] === 'No' ? 0 : Number(n[1].replace(/,/g, '')))
  }
  for (const [tag] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]*"[^>]*>/g)) {
    const date = tag.match(/\bdata-date="(\d{4}-\d{2}-\d{2})"/)?.[1], id = tag.match(/\bid="([^"]+)"/)?.[1]
    if (date && id && counts.has(id)) days.push({ date, count: counts.get(id)! })
  }
  const total = html.match(/([\d,]+)\s+contributions?\s+in the last year/)?.[1]
  return { days: days.sort((a, b) => (a.date < b.date ? -1 : 1)), ...(total ? { total: Number(total.replace(/,/g, '')) } : {}) }
}
