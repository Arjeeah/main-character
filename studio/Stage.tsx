/** The big picture of your character: a camera, and paper to draw on. */
import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as Press, type ReactNode } from 'react'
import { type Config, type Layer, type Mood, type Place, type Profile } from '../src/index.ts'
import { poly, smooth, type P } from '../src/core/pen.ts'
import { boxOfLayer, centered, matrixOf } from '../src/maker/layers.ts'
import { apply, inverse, thin, times } from '../src/maker/shape.ts'
import { H, onPicture, onStage, viewOf, W, type Area, type View } from './crop.ts'

/** `hand` draws while you press, `soft` and `sharp` go from point to point. */
export type Tool = 'move' | 'hand' | 'soft' | 'sharp'
/** A line that was just drawn: path data around its own middle, and where that is. */
export interface Drawn { d: string; x: number; y: number; on: Place; closed: boolean }

export function Stage({ cfg, profile, mood, area, still, name, children }: { cfg: Config; profile: Profile; mood: Mood; area: Area; still?: boolean; name: string; children?: (zoom: number, view: View) => ReactNode }) {
  const src = useMemo(() => onStage(still ? { ...cfg, motion: 'off' } : cfg, profile, mood), [cfg, profile, mood, still]), [x, y, w, h] = viewOf(cfg, area), zoom = area === 'whole' ? 1 : (H / h) * 0.98
  return (
    <div className="stage paper">
      <div className="figure" style={{ transform: `translate(${50 - (zoom * (x + w / 2) * 100) / W}%, ${50 - (zoom * (y + h / 2) * 100) / H}%) scale(${zoom})` }}>
        <img src={src} width={1.8 * W} height={H} alt={name} />
        {children?.(zoom, [x, y, w, h])}
      </div>
    </div>
  )
}

const far = (a: P, b: P): number => Math.hypot(a[0] - b[0], a[1] - b[1])
interface InkProps { cfg: Config; layers: Layer[]; chosen: number; tool: Tool; zoom: number; view: View; onChoose: (i: number) => void; onChange: (i: number, patch: Partial<Layer>, tag: string) => void; onDrawn: (line: Drawn) => void; onDrop: (i: number) => void }

/** Lies over the picture. Pull a drawing to its place, or draw a new one. */
export function Ink({ cfg, layers, chosen, tool, zoom, view, onChoose, onChange, onDrawn, onDrop }: InkProps) {
  const paper = useRef<SVGSVGElement>(null), held = useRef<{ how: string; from: P; was: Layer; i: number; tag: string } | null>(null), [pts, setPts] = useState<P[]>([]), [tip, setTip] = useState<P | null>(null)
  const layer = layers[chosen] as Layer | undefined, dots = tool === 'soft' || tool === 'sharp', reach = 11 / zoom
  const point = (e: { clientX: number; clientY: number }): P => { const b = paper.current!.getBoundingClientRect(); return [((e.clientX - b.left) / b.width) * W, ((e.clientY - b.top) / b.height) * H] }
  const inside = (x: Layer, p: P): boolean => { const b = boxOfLayer(x), [u, v] = apply(inverse(times(onPicture(cfg, x.on), matrixOf(x))), ...p), more = (8 / zoom) * (100 / x.size); return u > b.x - more && u < b.x + b.w + more && v > b.y - more && v < b.y + b.h + more }

  /** The line leaves the paper and becomes a drawing. It belongs to the head or to the body, by its place. */
  const finish = (line: P[], closed: boolean) => {
    setPts([]); setTip(null)
    const long = line.reduce((n, p, i) => n + (i ? far(p, line[i - 1]) : 0), 0)
    if (line.length < 2 || long < 8 / zoom) return
    const mid: P = [line.reduce((n, p) => n + p[0], 0) / line.length, line.reduce((n, p) => n + p[1], 0) / line.length], [hx, hy] = apply(inverse(onPicture(cfg, 'head')), ...mid), on: Place = Math.abs(hx) < 170 && hy < 108 ? 'head' : 'body'
    const back = inverse(onPicture(cfg, on)), own = (tool === 'hand' ? thin(line, 1 / zoom) : line).map(p => apply(back, ...p)), d = tool === 'sharp' ? (closed ? poly(own) : poly(own).slice(0, -1)) : smooth(own, closed)
    onDrawn({ ...centered(d), on, closed })
  }
  const down = (e: Press<SVGSVGElement>) => {
    if (e.button) return
    const p = point(e), part = (e.target as SVGElement).dataset.part
    e.currentTarget.setPointerCapture(e.pointerId)
    if (tool === 'hand') { held.current = { how: 'hand', from: p, was: layer!, i: -1, tag: '' }; return setPts([p]) }
    // The first point closes the shape, the last one again leaves it open.
    if (dots) { const near = reach * (e.pointerType === 'touch' ? 1.9 : 1.3); return pts.length > 2 && far(p, pts[0]) < near ? finish(pts, true) : pts.length > 1 && far(p, pts[pts.length - 1]) < near * 0.6 ? finish(pts, false) : setPts([...pts, p]) }
    const i = part || (layer && inside(layer, p)) ? chosen : layers.findLastIndex(x => inside(x, p))
    if (i !== chosen) onChoose(i)
    if (i >= 0) held.current = { how: part ?? 'move', from: p, was: layers[i], i, tag: `ink-${Date.now()}` }
  }
  const pull = (e: Press<SVGSVGElement>) => {
    const p = point(e), h = held.current
    if (dots) return setTip(pts.length ? p : null)
    if (!h) return
    if (h.how === 'hand') { const all = (e.nativeEvent.getCoalescedEvents?.() ?? []).map(point); return setPts(now => [...now, ...(all.length ? all : [p])]) }
    const base = onPicture(cfg, h.was.on), c = apply(times(base, matrixOf(h.was)), 0, 0), round = (v: number) => Math.round(v * 10) / 10
    if (h.how === 'move') { const back = inverse(base), a = apply(back, ...h.from), b = apply(back, ...p); onChange(h.i, { x: round(h.was.x + b[0] - a[0]), y: round(h.was.y + b[1] - a[1]) }, h.tag) }
    if (h.how === 'size') onChange(h.i, { size: Math.round(Math.min(600, Math.max(5, (h.was.size * far(p, c)) / Math.max(4, far(h.from, c))))) }, h.tag)
    if (h.how === 'turn') { const turn = h.was.turn + ((Math.atan2(p[1] - c[1], p[0] - c[0]) - Math.atan2(h.from[1] - c[1], h.from[0] - c[0])) * 180) / Math.PI, snap = e.shiftKey ? Math.round(turn / 15) * 15 : Math.round(turn); onChange(h.i, { turn: ((((snap + 180) % 360) + 360) % 360) - 180 }, h.tag) }
  }
  const up = () => { if (held.current?.how === 'hand') { const long = pts.reduce((n, p, i) => n + (i ? far(p, pts[i - 1]) : 0), 0); finish(pts, pts.length > 4 && far(pts[0], pts[pts.length - 1]) < Math.max(12 / zoom, long * 0.12)) } held.current = null }
  const key = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 2, way = ({ ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] } as Record<string, number[]>)[e.key]
    if (dots && pts.length && (e.key === 'Enter' || e.key === 'Escape' || e.key === 'Backspace')) { e.preventDefault(); return e.key === 'Enter' ? finish(pts, false) : setPts(e.key === 'Escape' ? [] : pts.slice(0, -1)) }
    if (!layer) return
    if (way) { e.preventDefault(); onChange(chosen, { x: layer.x + way[0], y: layer.y + way[1] }, 'ink-key') }
    else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); onDrop(chosen) } else if (e.key === 'Escape') onChoose(-1)
  }
  const frame = () => {
    if (!layer || tool !== 'move') return null
    const m = times(onPicture(cfg, layer.on), matrixOf(layer)), b = boxOfLayer(layer), pad = (7 / zoom) * (100 / layer.size) / Math.max(0.4, Math.hypot(...onPicture(cfg, layer.on).slice(0, 2) as [number, number])), at = (x: number, y: number) => apply(m, x, y), [l, t, r, d] = [b.x - pad, b.y - pad, b.x + b.w + pad, b.y + b.h + pad], mid = at((l + r) / 2, (t + d) / 2)
    // The handles stay where you can reach them, also when the drawing is at the edge of the stage.
    const seen = (p: P) => p[1] > view[1] + 9 / zoom && p[1] < view[1] + view[3] - 9 / zoom && p[0] > view[0] - 60 / zoom && p[0] < view[0] + view[2] + 60 / zoom, first = <T,>(list: T[], ok: (x: T) => boolean): T => list.find(ok) ?? list[0]
    const stick = (x: number, y: number): [P, P] => { const p = at(x, y), len = Math.max(1, far(p, mid)); return [p, [p[0] + ((p[0] - mid[0]) / len) * (26 / zoom), p[1] + ((p[1] - mid[1]) / len) * (26 / zoom)]] }
    const [top, knob] = first([stick((l + r) / 2, t), stick((l + r) / 2, d), stick(r, (t + d) / 2), stick(l, (t + d) / 2)], x => seen(x[1])), corner = first([at(r, d), at(l, d), at(r, t), at(l, t)], seen)
    return (
      <g className="frame">
        <path d={poly([at(l, t), at(r, t), at(r, d), at(l, d)])} data-part="move" />
        <path d={`M${top.join(' ')}L${knob.join(' ')}`} />
        <circle cx={knob[0]} cy={knob[1]} r={8 / zoom} data-part="turn" /><circle className="touch" cx={knob[0]} cy={knob[1]} r={20 / zoom} data-part="turn" />
        <circle cx={corner[0]} cy={corner[1]} r={8 / zoom} data-part="size" /><circle className="touch" cx={corner[0]} cy={corner[1]} r={20 / zoom} data-part="size" />
      </g>
    )
  }
  const line = dots && tip ? [...pts, tip] : pts
  return (
    <svg ref={paper} className="ink" data-tool={tool} viewBox={`0 0 ${W} ${H}`} tabIndex={0} role="application" aria-label="Drawing paper. The arrow keys move the chosen drawing." onPointerDown={down} onPointerMove={pull} onPointerUp={up} onPointerCancel={() => { held.current = null; setPts([]) }} onPointerLeave={() => setTip(null)} onKeyDown={key}>
      <rect x={-0.4 * W} width={1.8 * W} height={H} fill="none" pointerEvents="all" />
      {frame()}
      {line.length > 1 && <g className="line"><path d={tool === 'soft' ? smooth(line) : poly(line).slice(0, -1)} /><path d={tool === 'soft' ? smooth(line) : poly(line).slice(0, -1)} /></g>}
      {dots && pts.map((p, i) => <circle key={i} className={i ? 'dot-on' : 'dot-on first'} cx={p[0]} cy={p[1]} r={(i ? 3.5 : 6) / zoom} />)}
    </svg>
  )
}
