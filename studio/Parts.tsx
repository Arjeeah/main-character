/** All parts of a character, one group at a time. Every choice shows your own character wearing it. */
import { memo, useMemo } from 'react'
import { BLANK, drawHero, GROUPS, surpriseGroup, type Config, type Option, type Profile } from '../src/index.ts'
import { Rand } from '../src/core/rand.ts'
import { closeUp, type Area } from './crop.ts'
import { Colors } from './Look.tsx'
import type { Body } from './state.ts'
import { Icon, Pick, Slider, useCalm, type IconName } from './ui.tsx'

export type Change = (change: (now: Body) => Partial<Body>, tag?: string) => void
export const dice = (): Rand => new Rand(Math.floor(Math.random() * 2 ** 32))

/** Where to look when a part changes. */
const SEE: Record<string, Area> = {
  who: 'head', face: 'face', ears: 'face', nose: 'face', marks: 'face', eyes: 'eyes', lashes: 'eyes', brows: 'eyes', glasses: 'eyes', mouth: 'mouth', beard: 'mouth', mask: 'face', hair: 'head', back: 'head', hat: 'head',
  outfit: 'chest', pattern: 'chest', neck: 'chest', badge: 'chest', arms: 'chest', hands: 'chest',
}
/** Two values that are far apart. If both give the same picture, something hides this part. */
const ends = (o: Option): string[] => (o.kind === 'choice' ? o.choices!.map(c => c.id) : o.kind === 'color' ? ['#1b2f7a', '#ffe9a8'] : [String(o.min), String(o.max)])

interface PartProps { option: Option; value: string; cfg: Config; profile: Profile; onChange: (id: string, v: string, tag?: string) => void }
const Part = memo(function Part({ option: o, value, cfg, profile, onChange }: PartProps) {
  const pictures = useMemo(() => (o.kind === 'choice' ? o.choices!.map(c => closeUp({ ...cfg, look: { ...cfg.look, [o.id]: c.id } }, profile, SEE[o.id] ?? 'whole')) : []), [o, cfg, profile])
  const hidden = useMemo(() => new Set(ends(o).map(v => drawHero({ ...cfg, motion: 'off', look: { ...cfg.look, [o.id]: v } }, profile))).size === 1, [o, cfg, profile])
  const control = o.kind === 'choice' ? <Pick look="thumbs" label={o.name} value={value} onChange={v => onChange(o.id, v)} options={o.choices!.map((c, i) => ({ ...c, picture: <img className="close" src={pictures[i]} width={200} height={200} alt="" /> }))} />
    : o.kind === 'color' ? <Colors option={o} value={value} onChange={v => onChange(o.id, v, `look-${o.id}`)} />
    : <Slider label={o.name} value={Number(value)} min={o.min!} max={o.max!} step={o.step} normal={Number(BLANK[o.id])} onChange={v => onChange(o.id, String(v), `look-${o.id}`)} />
  return hidden ? <details className="covered"><summary>{o.name}<small>You cannot see this now. Another part hides it.</small></summary>{control}</details> : control
})

export function Parts({ cfg, profile, group, onGroup, change }: { cfg: Config; profile: Profile; group: string; onGroup: (id: string) => void; change: Change }) {
  const now = GROUPS.find(g => g.id === group) ?? GROUPS[0], calm = useCalm(cfg)
  const set = useMemo(() => (id: string, v: string, tag?: string) => change(x => ({ look: { ...x.look, [id]: v } }), tag), [change])
  return (
    <div className="tools">
      <Pick look="rail" hidden label="Which part?" value={now.id} onChange={onGroup} options={GROUPS.map(g => ({ id: g.id, name: g.name, icon: (g.id === 'eyes' ? 'eye' : g.id) as IconName }))} />
      <div className="row">
        <button type="button" className="plain" onClick={() => change(x => ({ look: surpriseGroup(x.look, now.id, dice()) }))}><Icon name="dice" />Surprise me here</button>
        <button type="button" className="plain" onClick={() => change(x => ({ look: { ...x.look, ...Object.fromEntries(now.options.map(o => [o.id, BLANK[o.id]])) } }))}><Icon name="undo" />Back to zero</button>
      </div>
      {now.options.map(o => <Part key={o.id} option={o} value={cfg.look[o.id]} cfg={calm} profile={profile} onChange={set} />)}
    </div>
  )
}
