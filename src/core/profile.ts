/** What we know about a developer, and the numbers we work out from it. */
import { Rand } from './rand.ts'

export interface Day { date: string; count: number }
export interface Skill { name: string; share: number }
export interface Repo { name: string; text: string; language: string; stars: number; url: string }

export interface Profile {
  login: string
  name: string
  bio: string
  place: string
  /** Date the GitHub account was opened, YYYY-MM-DD. */
  since: string
  followers: number
  stars: number
  days: Day[]
  /** The total GitHub prints on the profile. It can be a little higher than the sum of the days. */
  total?: number
  skills: Skill[]
  /** The main branch of the public repo with your own name, when you have one. GitHub shows the README of that repo on your profile. */
  home?: string
  /** Public repos only. Used to suggest project cards, never added on its own. */
  repos: Repo[]
  /** True when the year is made up, for example before the first real run. */
  sample?: boolean
}

export interface Stats {
  days: number[]
  weeks: number[]
  total: number
  active: number
  best: Day
  bestWeek: number
  bestWeekAt: number
  streak: number
  longest: number
  /** Weeks since the account was opened. Used as issue, chapter and episode number. */
  issue: number
  years: number
  today: string
  followers: number
  stars: number
}

const DAY = 86400000
const stamp = (date: string) => Date.parse(date + 'T00:00:00Z')
export const isDate = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(stamp(s))

export function digest(p: Profile): Stats {
  const list = p.days.filter(d => isDate(d.date)).map(d => ({ date: d.date, count: Math.max(0, Math.floor(Number(d.count) || 0)) })).sort((a, b) => (a.date < b.date ? -1 : 1)).slice(-371)
  // No calendar at all becomes a quiet year, so every panel always has something to draw.
  if (!list.length) list.push(...sampleDays(new Date().toISOString().slice(0, 10)).map(d => ({ date: d.date, count: 0 })))
  const today = list[list.length - 1].date
  const days = list.map(d => d.count), weeks: number[] = []
  // Weeks start on Sunday, like the graph on GitHub.
  list.forEach((d, i) => { if (!i || new Date(stamp(d.date)).getUTCDay() === 0) weeks.push(0); weeks[weeks.length - 1] += d.count })
  let run = 0, longest = 0
  for (const c of days) { run = c ? run + 1 : 0; longest = Math.max(longest, run) }
  // Today is not over yet, so an empty today does not end a streak.
  let streak = 0
  for (let i = days.length - 1 - (days.at(-1) ? 0 : 1); i >= 0 && days[i]; i--) streak++
  const bestWeek = Math.max(0, ...weeks), age = isDate(p.since) ? Math.max(0, stamp(today) - stamp(p.since)) : 0
  return {
    days, weeks, today, streak, longest, bestWeek,
    bestWeekAt: Math.max(0, weeks.indexOf(bestWeek)),
    total: Math.max(p.total ?? 0, days.reduce((a, b) => a + b, 0)),
    active: days.filter(Boolean).length,
    best: list.reduce((a, b) => (b.count > a.count ? b : a), { date: today, count: 0 }),
    issue: Math.max(1, Math.ceil(age / DAY / 7)),
    years: Math.floor(age / DAY / 365.25),
    followers: p.followers, stars: p.stars,
  }
}

/** A made-up year for a made-up developer. It looks like real work: quiet weekends, a holiday, a busy end. */
export function sampleDays(until = '2026-12-27', seed: number | string = 7, busy = 1): Day[] {
  const r = new Rand(seed), end = stamp(until), first = end - (364 + new Date(end).getUTCDay()) * DAY, out: Day[] = []
  for (let t = first, i = 0; t <= end; t += DAY, i++) {
    const day = new Date(t).getUTCDay(), weekend = day === 0 || day === 6
    const wave = 0.55 + 0.35 * Math.sin(i / 21 + 1) + 0.3 * Math.sin(i / 47) + i / 500, rest = i > 196 && i < 209
    const count = rest || r.chance(weekend ? 0.55 : 0.12) ? 0 : Math.round(Math.max(0, wave) * r.between(1, weekend ? 6 : 15) * busy * (r.chance(0.04) ? 3 : 1))
    // An example should be in the middle of a good run.
    out.push({ date: new Date(t).toISOString().slice(0, 10), count: t > end - 12 * DAY ? Math.max(2, count) : count })
  }
  return out
}

export const sampleProfile = (): Profile => ({
  login: 'your-name', name: 'Noor Vale', bio: 'I build calm tools for busy people.', place: 'Lisbon', since: '2021-03-14', followers: 128, stars: 342, sample: true,
  days: sampleDays(),
  skills: [{ name: 'TypeScript', share: 46 }, { name: 'PHP', share: 21 }, { name: 'Dart', share: 14 }, { name: 'Python', share: 9 }, { name: 'CSS', share: 6 }],
  repos: [],
})

/** Keeps a profile that came from the network safe to draw. */
export function cleanProfile(raw: unknown): Profile {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, any>
  const text = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '')
  const count = (v: unknown) => Math.max(0, Math.floor(Number(v) || 0))
  const list = (v: unknown): any[] => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : [])
  return {
    login: text(r.login, 39), name: text(r.name, 80) || text(r.login, 39), bio: text(r.bio, 200), place: text(r.place, 60),
    since: isDate(r.since) ? r.since : '', followers: count(r.followers), stars: count(r.stars),
    days: list(r.days).filter(d => isDate(d.date)).map(d => ({ date: d.date, count: count(d.count) })),
    skills: list(r.skills).map(s => ({ name: text(s.name, 30), share: Math.min(100, Math.max(0, Number(s.share) || 0)) })).filter(s => s.name && s.share > 0).slice(0, 12),
    repos: list(r.repos).map(x => ({ name: text(x.name, 100), text: text(x.text, 200), language: text(x.language, 30), stars: count(x.stars), url: text(x.url, 300) })).slice(0, 100),
    ...(count(r.total) ? { total: count(r.total) } : {}),
    ...(typeof r.home === 'string' && /^[\w./-]{1,100}$/.test(r.home) ? { home: r.home } : {}),
    ...(r.sample ? { sample: true } : {}),
  }
}
