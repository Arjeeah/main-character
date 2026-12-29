/** Turns an SVG that people bring into a drawing. The file is opened in a closed room: no scripts, no network. Only numbers and colors come out. */
import { LAYERS, type Shape } from '../src/index.ts'
import { LINE_UNIT } from '../src/maker/layers.ts'
import { boxOf, mapPath, readPath, writePath, type Seg } from '../src/maker/shape.ts'

const NS = 'http://www.w3.org/2000/svg', KINDS = 'path,rect,circle,ellipse,line,polyline,polygon', ASIDE = 'defs,clipPath,mask,marker,pattern,symbol'
/** How big a new drawing is on the character. */
const BIG = 150
export interface Brought { shapes: Shape[]; words: number; pictures: number; background: boolean }

async function room<T>(work: (doc: Document, look: Window) => T): Promise<T> {
  const frame = document.createElement('iframe'), ready = new Promise(ok => frame.addEventListener('load', ok, { once: true }))
  frame.setAttribute('sandbox', 'allow-same-origin'); frame.setAttribute('aria-hidden', 'true'); frame.tabIndex = -1
  frame.style.cssText = 'position:fixed;left:-2000px;top:0;width:1000px;height:1000px;border:0'
  frame.srcdoc = `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><body></body>`
  document.body.append(frame)
  try { await ready; return work(frame.contentDocument!, frame.contentWindow!) } finally { frame.remove() }
}

/** Any color of any browser as a hex color, and how much you see of it. */
function painter(): (color: string) => { hex: string; alpha: number } {
  const pen = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })!
  return color => {
    pen.clearRect(0, 0, 1, 1); pen.fillStyle = '#000'; pen.fillStyle = color; pen.fillRect(0, 0, 1, 1)
    const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data
    return { hex: `#${[r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')}`, alpha: a / 255 }
  }
}

/** Every kind of shape as path data. */
function pathOf(el: SVGElement): string {
  const v = (key: string): number => (el as unknown as Record<string, SVGAnimatedLength>)[key]?.baseVal.value || 0, oval = (x: number, y: number, a: number, b: number) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0z`
  switch (el.localName) {
    case 'path': return el.getAttribute('d') ?? ''
    case 'circle': return v('r') > 0 ? oval(v('cx'), v('cy'), v('r'), v('r')) : ''
    case 'ellipse': return v('rx') > 0 && v('ry') > 0 ? oval(v('cx'), v('cy'), v('rx'), v('ry')) : ''
    case 'line': return `M${v('x1')} ${v('y1')}L${v('x2')} ${v('y2')}`
    case 'rect': {
      const [x, y, w, h] = [v('x'), v('y'), v('width'), v('height')], a = Math.min(w / 2, v('rx') || v('ry')), b = Math.min(h / 2, v('ry') || v('rx'))
      if (!(w > 0 && h > 0)) return ''
      return a && b ? `M${x + a} ${y}h${w - 2 * a}a${a} ${b} 0 0 1 ${a} ${b}v${h - 2 * b}a${a} ${b} 0 0 1 ${-a} ${b}h${2 * a - w}a${a} ${b} 0 0 1 ${-a} ${-b}v${2 * b - h}a${a} ${b} 0 0 1 ${a} ${-b}z` : `M${x} ${y}h${w}v${h}h${-w}z`
    }
    default: { const list = (el.getAttribute('points') ?? '').trim(); return list ? `M${list}${el.localName === 'polygon' ? 'z' : ''}` : '' }
  }
}

/** Copies of other parts become real parts. */
function unfold(svg: SVGSVGElement, doc: Document): void {
  for (let depth = 0; depth < 6; depth++) {
    const uses = [...svg.querySelectorAll('use')]
    if (!uses.length) return
    for (const use of uses) {
      const id = (use.getAttribute('href') ?? use.getAttributeNS('http://www.w3.org/1999/xlink', 'href') ?? '').replace(/^#/, ''), target = id ? svg.querySelector(`#${CSS.escape(id)}`) : null, g = doc.createElementNS(NS, 'g')
      for (const a of [...use.attributes]) if (!['href', 'xlink:href', 'x', 'y', 'width', 'height', 'transform', 'id'].includes(a.name)) g.setAttribute(a.name, a.value)
      g.setAttribute('transform', `${use.getAttribute('transform') ?? ''} translate(${Number.parseFloat(use.getAttribute('x') ?? '') || 0} ${Number.parseFloat(use.getAttribute('y') ?? '') || 0})`)
      if (target && !target.contains(use)) {
        let copy = target.cloneNode(true) as Element
        if (target.localName === 'symbol') { const box = doc.createElementNS(NS, 'svg'); for (const key of ['viewBox', 'preserveAspectRatio']) if (target.getAttribute(key)) box.setAttribute(key, target.getAttribute(key)!); box.setAttribute('width', use.getAttribute('width') ?? '100%'); box.setAttribute('height', use.getAttribute('height') ?? '100%'); box.append(...copy.childNodes); copy = box }
        copy.removeAttribute('id'); g.append(copy)
      }
      use.replaceWith(g)
      if (svg.getElementsByTagName('*').length > 6000) throw new Error('This picture has too many parts. Make it simpler and try again.')
    }
  }
  for (const use of svg.querySelectorAll('use')) use.remove()
}

export async function bring(text: string): Promise<Brought> {
  if (text.length > 3_000_000) throw new Error('This file is too big. Choose a simple SVG, for example a logo.')
  const clean = text.replace(/^\ufeff/, '').trim(), strict = new DOMParser().parseFromString(clean, 'image/svg+xml')
  const found = !strict.querySelector('parsererror') && strict.documentElement instanceof SVGSVGElement ? strict.documentElement : new DOMParser().parseFromString(clean, 'text/html').querySelector('svg')
  if (!found) throw new Error('This is not an SVG. In Figma or Illustrator, choose “Export as SVG”.')
  const seen = painter()
  return room((doc, look) => {
    const svg = doc.importNode(found, true)
    const words = svg.querySelectorAll('text').length, pictures = svg.querySelectorAll('image').length
    for (const el of svg.querySelectorAll('script,foreignObject,image,text,animate,animateMotion,animateTransform,set')) el.remove()
    doc.body.append(svg)
    unfold(svg, doc)
    const frame = svg.getBoundingClientRect(), raw: { segs: Seg[]; color: string; style: 'flat' | 'line'; line: number }[] = []
    let background = false
    /** A gradient becomes the color in its middle. */
    const color = (paint: string): { hex: string; alpha: number } | null => {
      if (!paint || paint === 'none') return null
      const id = /^url\(["']?#([^"')]+)/.exec(paint)?.[1]
      if (!id) return seen(paint)
      let from = svg.querySelector(`#${CSS.escape(id)}`)
      for (let i = 0; from && !from.querySelector('stop') && i < 4; i++) { const next = (from.getAttribute('href') ?? from.getAttribute('xlink:href') ?? '').slice(1); from = next ? svg.querySelector(`#${CSS.escape(next)}`) : null }
      const stops = from ? [...from.querySelectorAll('stop')] : [], stop = stops[Math.floor(stops.length / 2)]
      return stop ? { ...seen(look.getComputedStyle(stop).stopColor), alpha: 1 } : { hex: '#8d93a6', alpha: 1 }
    }
    const all = [...svg.querySelectorAll<SVGGraphicsElement>(KINDS)].filter(el => !el.closest(ASIDE))
    for (const [i, el] of all.entries()) {
      const css = look.getComputedStyle(el), m = el.getScreenCTM()
      let clear = 1
      for (let up: Element | null = el; up && up !== svg.parentElement; up = up.parentElement) { const c = look.getComputedStyle(up); clear *= c.display === 'none' ? 0 : Number(c.opacity) }
      if (!m || css.visibility !== 'visible' || clear < 0.12) continue
      const segs = mapPath(readPath(pathOf(el)), (x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]), b = boxOf(segs)
      if (!segs.length) continue
      const fill = el.localName === 'line' ? null : color(css.fill), edge = color(css.stroke), wide = (Number.parseFloat(css.strokeWidth) || 0) * Math.sqrt(Math.abs(m.a * m.d - m.b * m.c))
      const full = !raw.length && el.localName === 'rect' && b.w >= frame.width * 0.98 && b.h >= frame.height * 0.98 && all.length > 1 && i === 0
      if (full) { background = true; continue }
      if (fill && fill.alpha * clear * Number(css.fillOpacity) >= 0.12) raw.push({ segs, color: fill.hex, style: 'flat', line: 0 })
      if (edge && wide > 0 && edge.alpha * clear * Number(css.strokeOpacity) >= 0.12) raw.push({ segs, color: edge.hex, style: 'line', line: wide })
    }
    if (!raw.length) throw new Error(words ? 'There are only words in this file. Turn them into shapes first (in Figma: Flatten).' : 'I found nothing to draw in this file.')
    const b = boxOf(raw.flatMap(x => x.segs)), k = BIG / Math.max(b.w, b.h, 1e-6), [cx, cy] = [b.x + b.w / 2, b.y + b.h / 2], shapes: Shape[] = []
    for (const x of raw) {
      const d = writePath(mapPath(x.segs, (u, v) => [(u - cx) * k, (v - cy) * k])), line = x.style === 'line' ? Math.min(LAYERS.line, Math.max(0.2, Math.round((x.line * k * 10) / LINE_UNIT) / 10)) : 0, was = shapes[shapes.length - 1]
      // Neighbors with the same color are one shape. The file gets smaller and is easier to change.
      if (was && was.color === x.color && was.style === x.style && was.line === line && was.d.length + d.length < LAYERS.d) was.d += d
      else if (d) shapes.push({ d, color: x.color, style: x.style, line })
    }
    if (shapes.length > LAYERS.shapes) throw new Error(`This picture has ${shapes.length} parts. The most is ${LAYERS.shapes}. Choose a simpler one, or join some parts first.`)
    if (shapes.some(x => x.d.length > LAYERS.d) || shapes.reduce((sum, x) => sum + x.d.length, 0) > LAYERS.all) throw new Error('This picture has too many points. Make it simpler and try again (in Illustrator: Object, Path, Simplify).')
    return { shapes, words, pictures, background }
  })
}
