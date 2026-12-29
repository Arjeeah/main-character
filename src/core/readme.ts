/** Writes the README: pictures, links and descriptions between two markers. Everything outside the markers belongs to the user. */
import { FOLDER, HOME, type Picture } from './draw.ts'
import type { Config } from './model.ts'
import { esc } from './svg.ts'

export const START = '<!-- main-character:start -->', END = '<!-- main-character:end -->'
const NOTE = `<!-- Made with ${HOME} from the settings in ${FOLDER}/config.json. Write your own text above the start line or below the end line. -->`

const attr = (s: string) => esc(s.replace(/\s+/g, ' ').trim())
const src = (name: string) => `${FOLDER}/${name}.svg`

/** One picture as HTML. GitHub shows the phone version on small screens. */
export function pictureHtml(p: Picture): string {
  const img = `<img src="${src(p.name)}" width="${p.phone ? '100%' : Math.round(p.wide.w)}" alt="${attr(p.alt)}">`
  const inside = p.phone ? `<picture><source media="(max-width: 600px)" srcset="${src(p.name + '-phone')}">${img}</picture>` : img
  return p.url ? `<a href="${attr(p.url)}">${inside}</a>` : inside
}

/** Tags that would take in the pictures after them. */
const HOLDS = /<(\/?)(details|table|div|center|blockquote|ul|ol|a|picture|h[1-6]|pre|script|style|textarea)\b[^>]*>/gi

/** A code block, a comment or a tag that was never closed would swallow every picture after it, so it ends with the panel. */
function closed(text: string): string {
  let fence = '', outside = ''
  for (const line of text.split('\n')) {
    const [, mark = '', rest = ''] = line.match(/^ {0,3}(`{3,}(?=[^`]*$)|~{3,})(.*)$/) ?? []
    if (fence) { if (mark.startsWith(fence) && !rest.trim()) fence = '' } else if (mark) fence = mark; else outside += line.replace(/`[^`]*`/g, '') + '\n'
  }
  if (outside.lastIndexOf('<!--') > outside.lastIndexOf('-->')) text += ' -->'
  const open: string[] = []
  for (const [, end, tag] of outside.replace(/<!--[\s\S]*?(?:-->|$)/g, '').matchAll(HOLDS)) if (!end) open.push(tag.toLowerCase()); else if (open.includes(tag.toLowerCase())) open.splice(open.lastIndexOf(tag.toLowerCase()))
  return [text, ...(fence ? [fence] : []), ...open.reverse().map(tag => `</${tag}>`)].join('\n')
}

/** The part between the markers. */
export function readmePart(cfg: Config, pictures: Picture[]): string {
  const blocks: string[] = []
  let run: string[] = [], small = false
  // Pictures that follow each other share one paragraph, so they sit close together like the panels of a page.
  const close = () => { if (run.length) blocks.push(`<p align="center">\n${run.map(x => `  ${x}`).join('\n')}\n</p>`); run = []; small = false }
  for (const panel of cfg.panels) {
    if (panel.kind === 'words') { const text = (panel.text ?? '').replace(/<!--\s*(?:main-character:\s*)+/g, '<!-- ').trim(); if (text) { close(); blocks.push(closed(text)) } continue }
    const own = pictures.filter(p => p.panel === panel.id)
    // Cards and buttons are small, so without a break the first button would stand next to the last card.
    if (own.length && !own[0].phone && small) run.push('<br>')
    run.push(...own.map(pictureHtml))
    if (own.length) small = !own[0].phone
  }
  close()
  return `${START}\n${NOTE}\n\n${blocks.join('\n\n')}\n\n${END}`
}

export const newReadme = (cfg: Config, pictures: Picture[]): string => readmePart(cfg, pictures) + '\n'

/** Puts the new part between the markers of an existing README. Each end belongs to the nearest start above it, so a marker that is doubled or lost never costs the user a line. Returns null when there is no such pair. */
export function updateReadme(old: string, part: string): string | null {
  let out = '', at = 0, found = false
  for (let end = old.indexOf(END); end >= 0; end = old.indexOf(END, at)) {
    const start = old.lastIndexOf(START, end), mine = start >= at
    out += mine ? old.slice(at, start) + part : old.slice(at, end + END.length)
    at = end + END.length; found ||= mine
  }
  return found ? out + old.slice(at) : null
}
