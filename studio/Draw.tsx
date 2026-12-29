/** Your own drawings on the character: ready shapes, your hand, or an SVG that you bring. */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { LAYERS, MOVES, PLACES, ROLES, SHAPES, STYLES, type Config, type Layer, type Move, type Place, type Shape, type Style } from '../src/index.ts'
import { boxOfLayer, cleanLayers, matrixOf } from '../src/maker/layers.ts'
import { placeOf } from '../src/maker/rig.ts'
import { apply, inverse, mapPath, readPath, shift, times, writePath, type Matrix } from '../src/maker/shape.ts'
import { bring } from './bring.ts'
import type { Change } from './Parts.tsx'
import type { Drawn, Tool } from './Stage.tsx'
import { Field, Icon, IconButton, Pick, Slider } from './ui.tsx'

const LOOK: Record<string, string> = { skin: 'skin', hair: 'hairc', suit: 'suit', armor: 'armor', cloth: 'cloth', metal: 'metal', hat: 'hatc', glow: 'glow' }
const inkOf = (cfg: Config, color: string): string => (color.startsWith('#') ? color : cfg.look[LOOK[color]] ?? '#f7f4ec')
/** Where ready shapes start. The others start on the chest. */
const START: Record<string, Partial<Layer> & { ink?: Partial<Shape> }> = {
  horn: { on: 'head', both: true, x: 62, y: -122, size: 80, ink: { color: 'metal' } }, ear: { on: 'nape', both: true, x: 64, y: -112, size: 80, ink: { color: 'hair' } }, wing: { on: 'back', both: true, x: 170, y: 130, size: 240, ink: { color: 'white' } }, spike: { on: 'nape', x: 0, y: -140, size: 90, ink: { color: 'hair' } },
  ring: { on: 'head', x: 0, y: -168, size: 90, move: 'float', ink: { color: 'glow', style: 'light', line: 0.6 } }, flame: { on: 'nape', x: 0, y: -140, size: 130, move: 'pulse', ink: { color: 'glow' } }, drop: { on: 'skin', x: 62, y: 44, size: 26, ink: { color: '#6fb7ff' } }, wave: { on: 'skin', both: true, x: 50, y: 46, size: 40, ink: { style: 'line', line: 2.4 } },
}
const mapAll = (x: Layer, m: Matrix): Shape[] => x.shapes.map(s => ({ ...s, d: writePath(mapPath(readPath(s.d), (u, v) => apply(m, u, v))) })), round = (v: number) => Math.round(v * 10) / 10

/** The same drawing in another place, without a jump. */
export function rebase(cfg: Config, x: Layer, on: Place): Layer {
  const m = times(inverse(placeOf(cfg, on)), times(placeOf(cfg, x.on), matrixOf(x)))
  const next: Layer = { ...x, on, x: round(m[4]), y: round(m[5]), size: Math.round(Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])) * 100), turn: Math.round((Math.atan2(m[1], m[0]) * 180) / Math.PI) }
  // A wide head or a cartoon body stretches what lies on it. Then the shape itself takes the difference.
  const rest = times(inverse(matrixOf(next)), m), b = boxOfLayer(x), off = Math.max(...[[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.h], [b.x + b.w, b.y + b.h]].map(([u, v]) => { const [p, q] = apply(rest, u, v); return Math.hypot(p - u, q - v) }))
  return (off * next.size) / 100 > 1 ? { ...next, shapes: mapAll(x, rest) } : next
}
/** Two drawings become one, exactly as they lie. The middle is new, so it turns around itself. */
export function join(cfg: Config, below: Layer, above: Layer): Layer {
  const own = matrixOf(below), m = times(inverse(times(placeOf(cfg, below.on), own)), times(placeOf(cfg, above.on), matrixOf(above))), one = (above.grow ? above.size / 100 : 1) / (below.grow ? below.size / 100 : 1), both: Layer = { ...below, shapes: [...below.shapes, ...mapAll(above, m).map(s => ({ ...s, line: Math.min(LAYERS.line, round(s.line * one)) }))] }, b = boxOfLayer(both), [cx, cy] = [b.x + b.w / 2, b.y + b.h / 2], [x, y] = apply(own, cx, cy)
  return { ...both, shapes: mapAll(both, shift(-cx, -cy)), x: round(x), y: round(y) }
}

function Mini({ cfg, shapes }: { cfg: Config; shapes: Shape[] }) {
  const b = boxOfLayer({ shapes } as Layer), pad = Math.max(b.w, b.h, 1) * 0.12
  return <svg className="mini-ink" viewBox={`${b.x - pad} ${b.y - pad} ${b.w + 2 * pad} ${b.h + 2 * pad}`} aria-hidden="true">{shapes.map((s, i) => { const line = s.style === 'line' || s.style === 'light', ink = inkOf(cfg, s.color); return <path key={i} d={s.d} fill={line ? 'none' : ink} stroke={line ? ink : 'var(--card-ink)'} strokeWidth={Math.max(b.w, b.h) * (line ? 0.07 : 0.025)} fillRule="evenodd" strokeLinecap="round" strokeLinejoin="round" /> })}</svg>
}

/** Colors of the character come first: a drawing in one of them changes together with it. */
function Inks({ cfg, value, onChange }: { cfg: Config; value: string; onChange: (v: string) => void }) {
  const own = value.startsWith('#')
  return (
    <fieldset className="inks">
      <legend>Color</legend>
      {Object.entries(ROLES).map(([id, name]) => <label key={id}><input type="radio" name="ink" checked={id === value} onChange={() => onChange(id)} /><span className="dot" style={{ background: inkOf(cfg, id) }} /><span>{name}</span></label>)}
      <label className="own" data-on={own || undefined}><input type="color" value={own ? value : inkOf(cfg, value)} onChange={e => onChange(e.target.value)} /><span className="dot" style={own ? { background: value } : undefined} /><span>Any color</span></label>
    </fieldset>
  )
}

interface DrawProps { cfg: Config; chosen: number; onChoose: (i: number) => void; tool: Tool; onTool: (t: Tool) => void; change: Change; say: (text: string) => void; add: (x: Layer) => boolean; drop: (i: number) => void }
export function Draw({ cfg, chosen, onChoose, tool, onTool, change, say, add, drop }: DrawProps) {
  const layers = cfg.own!.layers, layer = layers[chosen] as Layer | undefined, [shelf, setShelf] = useState(!layers.length), [part, setPart] = useState(-1), [busy, setBusy] = useState(false), file = useRef<HTMLInputElement>(null)
  const one = layer && layer.shapes.length > 1 && layer.shapes[part] ? part : -1, ink = layer?.shapes[Math.max(0, one)], full = layers.length >= LAYERS.most
  const put = (make: (list: Layer[]) => Layer[], tag?: string) => change(now => ({ own: { ...now.own, layers: make(now.own.layers) } }), tag)
  const set = (patch: Partial<Layer>, tag?: string) => put(list => list.map((x, i) => (i === chosen ? { ...x, ...patch } : x)), tag && `${tag}-${chosen}`)
  const paint = (patch: Partial<Shape>, tag?: string) => layer && set({ shapes: layer.shapes.map((s, i) => (one < 0 || i === one ? { ...s, ...patch } : s)) }, tag)
  const move = (i: number, to: number) => { put(list => { const next = [...list], [x] = next.splice(i, 1); next.splice(to, 0, x); return next }); if (i === chosen) onChoose(to); else if (to === chosen) onChoose(i) }

  const take = async (text: string, name: string) => {
    setBusy(true)
    try {
      const { shapes, words, pictures, background } = await bring(text), left = [words && 'words', pictures && 'photos', background && 'the background'].filter(Boolean)
      if (add({ name: name.replace(/\.svg$/i, '').slice(0, LAYERS.name) || 'Drawing', shapes, on: 'body', both: false, move: 'still', x: 0, y: 200, size: 60, turn: 0, grow: true })) { setPart(-1); if (left.length) say(`Your drawing is in. I left out ${left.join(' and ')}.`) }
    } catch (e) { say(e instanceof Error ? e.message : String(e)) } finally { setBusy(false) }
  }
  const latest = useRef(take)
  useEffect(() => { latest.current = take })
  // In Figma, "Copy as SVG" and then paste here.
  useEffect(() => {
    const paste = (e: ClipboardEvent) => { if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return; const text = e.clipboardData?.getData('text/plain') ?? '', svg = [...(e.clipboardData?.files ?? [])].find(f => /svg/.test(f.type)); if (svg) { e.preventDefault(); void svg.text().then(t => latest.current(t, svg.name)) } else if (/<svg[\s>]/i.test(text)) { e.preventDefault(); void latest.current(text, 'Drawing') } }
    addEventListener('paste', paste)
    return () => removeEventListener('paste', paste)
  }, [])
  const pen = (t: Tool, icon: 'pen' | 'dots', name: string): ReactNode => <button type="button" className="plain" aria-pressed={tool === t || (t === 'soft' && tool === 'sharp')} disabled={full} onClick={() => { setShelf(false); onTool(tool === t ? 'move' : t) }}><Icon name={icon} />{name}</button>
  return (
    <div className="tools">
      <p className="note">Draw anything: horns, wings, a tattoo, a logo. Your drawings move with the character, and they work in all four worlds.</p>
      <div className="ways">
        <button type="button" className="plain" aria-expanded={shelf} disabled={full} onClick={() => { onTool('move'); setShelf(!shelf) }}><Icon name="shapes" />Ready shapes</button>
        {pen('hand', 'pen', 'Draw by hand')}
        {pen('soft', 'dots', 'Point by point')}
        <button type="button" className="plain" disabled={full || busy} onClick={() => file.current?.click()}><Icon name="upload" />{busy ? 'Reading…' : 'Bring an SVG'}</button>
        <input ref={file} type="file" accept=".svg,image/svg+xml" hidden onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void f.text().then(t => take(t, f.name)) }} />
      </div>
      {full && <p className="note">You have {LAYERS.most} drawings. That is the most.</p>}
      {(tool === 'soft' || tool === 'sharp') && <Pick<Tool> label="Corners" value={tool} onChange={onTool} options={[{ id: 'soft', name: 'Round' }, { id: 'sharp', name: 'Sharp' }]} />}
      {shelf && !full && <ul className="shapes">{Object.entries(SHAPES).map(([id, s]) => { const { ink: own, ...at } = START[id] ?? {}, shape: Shape = { d: s.d, color: 'cloth', style: 'shaded', line: 1, ...own }; return <li key={id}><button type="button" onClick={() => { if (add({ name: s.name, on: 'body', both: false, move: 'still', x: 0, y: 200, size: 60, turn: 0, grow: false, ...at, shapes: [shape] })) { setPart(-1); setShelf(false) } }}><Mini cfg={cfg} shapes={[shape]} /><span>{s.name}</span></button></li> })}</ul>}
      {!!layers.length && <ol className="stack" aria-label="Your drawings, the front one first">
        {layers.map((_, back) => layers.length - 1 - back).map(i => {
          const x = layers[i], on = i === chosen, name = x.name || `Drawing ${i + 1}`
          return (
            <li key={i} data-on={on || undefined}>
              <div className="bar">
                <button type="button" className="bar-main" aria-expanded={on} onClick={() => { onTool('move'); setPart(-1); onChoose(on ? -1 : i) }}><span className="mini"><Mini cfg={cfg} shapes={x.shapes} /></span><span><strong dir="auto">{name}</strong><small>{PLACES[x.on]}</small></span></button>
                <div className="bar-tools">
                  <IconButton icon="up" label={`Move ${name} to the front`} disabled={i === layers.length - 1} onClick={() => move(i, i + 1)} />
                  <IconButton icon="down" label={`Move ${name} to the back`} disabled={!i} onClick={() => move(i, i - 1)} />
                  <IconButton icon="trash" label={`Remove ${name}`} onClick={() => drop(i)} />
                </div>
              </div>
              {on && layer && ink && <div className="editor">
                {layer.shapes.length > 1 && <Pick label="Which shape do you want to color?" value={String(one)} onChange={v => setPart(Number(v))} options={[{ id: '-1', name: 'All' }, ...layer.shapes.map((s, k) => ({ id: String(k), name: String(k + 1), picture: <span className="speck" style={{ background: inkOf(cfg, s.color) }} /> }))]} />}
                <Inks cfg={cfg} value={ink.color} onChange={color => paint({ color }, 'ink-color')} />
                <Pick<Style> label="Style" value={ink.style} onChange={style => paint({ style, ...((style === 'line' || style === 'light') && ink.line < 0.6 && { line: 1.5 }), ...((style === 'shaded' || style === 'flat') && ink.line > 4 && { line: 1 }) })} options={Object.entries(STYLES).map(([id, n]) => ({ id: id as Style, name: n }))} />
                <Slider label={ink.style === 'line' || ink.style === 'light' ? 'Thickness' : 'Outline'} value={ink.line} min={0} max={ink.style === 'line' ? LAYERS.line : 4} step={0.1} onChange={line => paint({ line }, 'ink-line')} />
                <Pick<Place> label="Where" value={layer.on} onChange={place => set(rebase(cfg, layer, place))} options={Object.entries(PLACES).map(([id, n]) => ({ id: id as Place, name: n }))} />
                <label className="tick"><input type="checkbox" checked={layer.both} onChange={e => set({ both: e.target.checked })} /><span>Also on the other side, like two horns</span></label>
                <Pick<Move> label="Movement" value={layer.move} onChange={m => set({ move: m })} options={Object.entries(MOVES).map(([id, n]) => ({ id: id as Move, name: n }))} />
                <Slider label="Size" unit="%" value={layer.size} min={5} max={Math.max(300, layer.size)} onChange={size => set({ size }, 'size')} />
                <label className="tick"><input type="checkbox" checked={layer.grow} onChange={e => { const by = e.target.checked ? 100 / layer.size : layer.size / 100; set({ grow: e.target.checked, shapes: layer.shapes.map(s => ({ ...s, line: Math.min(LAYERS.line, round(s.line * by)) })) }) }} /><span>Its lines grow with it, like in a logo</span></label>
                <Slider label="Turn" unit="°" value={layer.turn} min={-180} max={180} normal={0} onChange={turn => set({ turn }, 'turn')} />
                <Slider label="Left and right" value={layer.x} min={-250} max={250} normal={0} onChange={v => set({ x: v }, 'x')} />
                <Slider label="Up and down" value={-layer.y} min={-350} max={250} onChange={v => set({ y: -v }, 'y')} />
                <Field label="Name" value={layer.name} max={LAYERS.name} onChange={name => set({ name }, 'name')} />
                <div className="row">
                  <button type="button" className="plain" onClick={() => set({ shapes: mapAll(layer, [-1, 0, 0, 1, 0, 0]) })}>Mirror it</button>
                  <button type="button" className="plain" disabled={full} onClick={() => add({ ...layer, x: layer.x + 14, y: layer.y + 14 })}><Icon name="copy" />Copy</button>
                  {i > 0 && <button type="button" className="plain" onClick={() => { const one = join(cfg, layers[i - 1], layer); if (one.shapes.length > LAYERS.shapes) return say('These two have too many shapes for one drawing.'); put(list => list.flatMap((x, k) => (k === i ? [] : k === i - 1 ? [one] : [x]))); onChoose(i - 1); setPart(-1) }}><Icon name="join" />Join with “{layers[i - 1].name || `Drawing ${i}`}”</button>}
                </div>
              </div>}
            </li>
          )
        })}
      </ol>}
    </div>
  )
}

/** A line from the paper as a new drawing. */
export const fromLine = ({ d, x, y, on, closed }: Drawn, i: number): Layer => ({ name: `Drawing ${i}`, shapes: [{ d, color: 'cloth', style: closed ? 'shaded' : 'line', line: closed ? 1 : 3 }], on, both: false, move: 'still', x: round(x), y: round(y), size: 100, turn: 0, grow: false })
/** One more drawing, if the picture can still carry it. */
export const fits = (list: Layer[]): boolean => { const now = cleanLayers(list); return now.length === list.length && now.every((x, i) => x.shapes.length === list[i].shapes.length) }
