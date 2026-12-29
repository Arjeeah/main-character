/** A small, safe reader for the "own words" panel. It makes elements, never raw HTML. GitHub itself understands much more. */
import type { ReactNode } from 'react'
import { cleanUrl } from '../src/index.ts'

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = []
  let at = 0
  for (const m of text.matchAll(/`([^`]+)`|\*\*(.+?)\*\*|\*([^*\s][^*]*)\*|\[([^\]]+)\]\(([^)\s]+)\)/g)) {
    const [all, code, bold, soft, label, link] = m, key = m.index
    if (m.index > at) out.push(text.slice(at, m.index))
    const to = link && cleanUrl(link)
    out.push(code ? <code key={key}>{code}</code> : bold ? <strong key={key}>{inline(bold)}</strong> : soft ? <em key={key}>{inline(soft)}</em> : to ? <a key={key} href={to} target="_blank" rel="noreferrer">{label}</a> : all)
    at = m.index + all.length
  }
  if (at < text.length) out.push(text.slice(at))
  return out
}

export function Markdown({ text }: { text: string }) {
  return <>{text.trim().split(/\n{2,}/).map((part, i) => {
    const lines = part.split('\n'), head = lines[0].match(/^(#{1,4})\s+(.*)$/), items = lines.map(l => l.match(/^\s*(?:[-*]|\d+\.)\s+(.*)$/)?.[1])
    if (head) { const H = (['h2', 'h3', 'h4', 'h5'] as const)[head[1].length - 1]; return <div key={i}><H className={`md-${head[1].length}`}>{inline(head[2])}</H>{lines.length > 1 && <p>{inline(lines.slice(1).join(' '))}</p>}</div> }
    if (items.every(Boolean)) { const L = /^\s*\d/.test(lines[0]) ? 'ol' : 'ul'; return <L key={i}>{items.map((t, k) => <li key={k}>{inline(t!)}</li>)}</L> }
    return <p key={i}>{inline(lines.join(' '))}</p>
  })}</>
}
