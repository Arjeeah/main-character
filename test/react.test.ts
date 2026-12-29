/** The React components, drawn on the server like a web site does. */
import { createElement as el } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { checkSvg, people } from './help.ts'
import { Hero, Panel } from '../src/react.ts'

const svgs = (html: string) => [...html.matchAll(/src="data:image\/svg\+xml,([^"]+)"/g)].map(m => decodeURIComponent(m[1].replaceAll('&amp;', '&').replaceAll('&#x27;', "'")))

describe('React', () => {
  it('draws a panel with a description and its real size', () => {
    const html = renderToStaticMarkup(el(Panel, { settings: { type: 'anime', hero: 'mage', name: 'Noor' }, panel: { kind: 'cover' }, profile: people.normal, className: 'wide' }))
    expect(html).toMatch(/<img [^>]*class="wide"[^>]*alt="Noor\. The Code Mage\.[^"]*" width="880"/); svgs(html).forEach(s => checkSvg(s)); expect(svgs(html)).toHaveLength(1)
  })
  it('has a phone version, and the width can be changed', () => {
    const at = (more: object) => renderToStaticMarkup(el(Panel, { settings: { type: 'comic' }, panel: { kind: 'year' }, ...more }))
    expect(at({ phone: true })).toContain('width="440"'); expect(at({ width: 500 })).toMatch(/width="500"/); expect(at({ width: 500 })).not.toMatch(/ height="\d/)
  })
  it('makes links of project cards, and leaves out dangerous ones', () => {
    const card = (url: string) => renderToStaticMarkup(el(Panel, { settings: { type: 'cartoon' }, panel: { kind: 'projects', projects: [{ name: 'Shop', text: '', url, tag: '', icon: '' }] } }))
    expect(card('example.com')).toMatch(/<a href="https:\/\/example\.com\/"><img/); expect(card('javascript:alert(1)')).not.toContain('<a')
  })
  it('names the character in the language of the pictures', () => {
    const name = (settings: object) => renderToStaticMarkup(el(Hero, { settings, width: 200 })).match(/alt="([^"]*)"/)![1]
    expect(name({ type: 'manga', hero: 'rival' })).toBe('The Rival'); expect(name({ type: 'anime', hero: 'sunrise', lang: 'ar' })).toBe('الشروق'); expect(name({ hero: 'nobody' })).toBe('The Tireless')
  })
})
