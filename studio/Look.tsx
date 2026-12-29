/** Change the character and the colors of the page. Every choice shows your own character wearing it. */
import { useDeferredValue, useId, useMemo, useState } from 'react'
import { drawHero, getType, heroOf, OWN, pageColors, type Config, type Option, type Profile } from '../src/index.ts'
import type { Draft } from './state.ts'
import { Icon, Pick, url, type Choice } from './ui.tsx'

export type Edit = (change: (d: Draft) => Draft, tag?: string) => void
/** Things you see best on the whole figure. The others are shown close to the face. */
const WHOLE = new Set(['pose', 'badge', 'outfit', 'neck', 'hold', 'pattern', 'cloth'])
const any = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]

export function Colors({ option, value, onChange }: { option: Option; value: string; onChange: (v: string) => void }) {
  const name = useId(), list = option.swatches ?? [], own = !list.includes(value)
  return (
    <fieldset className="colors">
      <legend>{option.name}</legend>
      {list.map((c, i) => <label key={c}><input type="radio" name={name} checked={c === value} onChange={() => onChange(c)} /><span className="dot" style={{ background: c }} /><span className="sr">{option.name} {i + 1}</span></label>)}
      <label className="own" data-on={own || undefined}><input type="color" value={value} onChange={e => onChange(e.target.value)} /><span className="dot" style={own ? { background: value } : undefined} /><span className="own-text">Any color</span></label>
    </fieldset>
  )
}

/** The palette is a start. Each of its colors can be changed. */
function PageColors({ cfg, edit }: { cfg: Config; edit: Edit }) {
  const type = getType(cfg.type), now = pageColors(cfg), palette = type.palettes.find(p => p.id === cfg.palette)!, own = Object.keys(cfg.colors).length > 0
  return (
    <>
      <Pick look="strips" label="Page colors" value={cfg.palette} onChange={v => edit(d => ({ ...d, palette: v, colors: {} }))} options={type.palettes.map(p => ({ id: p.id, name: p.name, picture: <span className="strip">{[...new Set(Object.values(p.c).filter(v => v.startsWith('#')))].slice(0, 8).map(v => <i key={v} style={{ background: v }} />)}</span> }))} />
      <fieldset className="paints">
        <legend>Or mix your own</legend>
        {type.paints.map(p => <label key={p.id}><input type="color" value={cfg.colors[p.id] ?? now[p.id]} onChange={e => edit(d => ({ ...d, colors: { ...d.colors, [p.id]: e.target.value } }), `paint-${p.id}`)} /><span className="dot" style={{ background: now[p.id] }} /><span>{p.name}</span></label>)}
      </fieldset>
      {own && <button type="button" className="plain" onClick={() => edit(d => ({ ...d, colors: {} }))}><Icon name="undo" />Back to {palette.name}</button>}
    </>
  )
}

function Wear({ option, cfg, profile, onChange }: { option: Option; cfg: Config; profile: Profile; onChange: (v: string) => void }) {
  const calm = useDeferredValue(cfg)
  const list = useMemo((): Choice<string>[] => option.choices!.map(c => ({ ...c, picture: <span className={WHOLE.has(option.id) ? 'head whole' : 'head'} data-crop={calm.type}><img src={url(drawHero({ ...calm, motion: 'off', look: { ...calm.look, [option.id]: c.id } }, profile))} alt="" /></span> })), [option, calm, profile])
  return <Pick look="thumbs" label={option.name} value={cfg.look[option.id]} options={list} onChange={onChange} />
}

export function Look({ cfg, profile, edit, onCreate }: { cfg: Config; profile: Profile; edit: Edit; onCreate: () => void }) {
  const type = getType(cfg.type), options = type.options(cfg.hero), choices = options.filter(o => o.kind === 'choice'), colors = options.filter(o => o.kind === 'color'), [want, setPart] = useState('page')
  const part = want === 'page' || want === 'colors' || choices.some(o => o.id === want) ? want : 'page', option = choices.find(o => o.id === part)
  const wear = (id: string, tag = '') => (v: string) => edit(d => ({ ...d, look: { ...cfg.look, [id]: v } }), tag)
  const surprise = () => edit(d => ({ ...d, palette: any(type.palettes).id, colors: {}, look: Object.fromEntries(options.map(o => [o.id, o.kind === 'color' ? any(o.swatches!) : any(o.choices!).id])) }))
  const reset = () => edit(d => ({ ...d, palette: type.palettes[0].id, colors: {}, look: { ...type.heroes.find(h => h.id === cfg.hero)!.look } }))
  // Your own character has a whole screen for itself.
  if (cfg.hero === OWN) return <div className="tools"><button type="button" className="plain" onClick={onCreate}><Icon name="edit" />Change {heroOf(cfg).name}</button><PageColors cfg={cfg} edit={edit} /></div>
  return (
    <div className="tools">
      <div className="row">
        <button type="button" className="plain" onClick={surprise}><Icon name="dice" />Surprise me</button>
        <button type="button" className="plain" onClick={reset}><Icon name="undo" />Reset</button>
      </div>
      <Pick label="What do you want to change?" value={part} onChange={setPart} options={[{ id: 'page', name: 'Page colors' }, { id: 'colors', name: colors.length > 1 ? 'Character colors' : colors[0].name }, ...choices.map(o => ({ id: o.id, name: o.name }))]} />
      {part === 'page' && <PageColors cfg={cfg} edit={edit} />}
      {part === 'colors' && colors.map(o => <Colors key={o.id} option={o} value={cfg.look[o.id]} onChange={wear(o.id, `color-${o.id}`)} />)}
      {option && <Wear option={option} cfg={cfg} profile={profile} onChange={wear(option.id)} />}
    </div>
  )
}
