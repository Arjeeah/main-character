/** Your own character, from zero. The big picture shows every change at once. */
import { useCallback, useMemo, useState } from 'react'
import { BLANK, cast, cleanConfig, cleanOwn, LAYERS, NEW_NAME, OWN, OWN_MAX, surprise, types, type Config, type Layer, type Mood, type TypeId } from '../src/index.ts'
import { closeUp, type Area } from './crop.ts'
import { Draw, fits, fromLine } from './Draw.tsx'
import { idea } from './ideas.ts'
import type { Edit } from './Look.tsx'
import { dice, Parts, type Change } from './Parts.tsx'
import { Share } from './Share.tsx'
import { Ink, Stage, type Tool } from './Stage.tsx'
import { reshape, shelve, SHELF, toWorld, type Body, type State } from './state.ts'
import { Field, Icon, Pick, useCalm } from './ui.tsx'

/** What the app says at the bottom of the screen. */
export type Say = (text: string, undo?: boolean) => void

/** The first step: nothing, a surprise, or the character of somebody else. */
export function Start({ s, cfg, onStart, onFile, onBack }: { s: State; cfg: Config; onStart: (x: Body) => void; onFile: () => void; onBack: () => void }) {
  const roll = (): Body => { const r = dice(); return { own: cleanOwn(idea(r)), look: surprise(r) } }
  const [lucky, setLucky] = useState(roll), full = shelve(s.draft).mine.length >= SHELF, others = useMemo(cast, [])
  const see = (x: Body, area: Area = 'whole') => closeUp(cleanConfig({ ...cfg, hero: OWN, own: x.own, look: x.look }, s.profile), s.profile, area)
  const zero: Body = { own: cleanOwn({ name: '' }, true), look: { ...BLANK } }
  return (
    <main className="begin">
      <h1 tabIndex={-1}>Create your own character</h1>
      <p className="lead">You decide everything: who it is, the face, the hair, the clothes, the light. You can even draw on it. It works in all five worlds.</p>
      {full && <p className="card warn"><Icon name="alert" /><span>You have {SHELF} characters. That is the most. Delete one of them first.</span></p>}
      <div className="doors">
        <section className="card door"><img src={see(zero)} width={200} height={200} alt="" /><h2>From zero</h2><p>A plain person who waits for your ideas.</p><button type="button" className="go" disabled={full} onClick={() => onStart(zero)}>Start<Icon name="next" /></button></section>
        <section className="card door"><img src={see(lucky)} width={200} height={200} alt="" /><h2>Surprise me</h2><p aria-live="polite">Meet {lucky.own.name}. Nobody has seen this one before.</p><div className="row"><button type="button" className="go" disabled={full} onClick={() => onStart(lucky)}>Take it<Icon name="next" /></button><button type="button" className="plain" onClick={() => setLucky(roll())}><Icon name="dice" />Another one</button></div></section>
      </div>
      {!!others.length && <section className="card from"><h2>Or start with a character that somebody made</h2><ul>{others.map(c => <li key={c.id}><button type="button" disabled={full} onClick={() => onStart({ own: cleanOwn({ name: '', layers: c.layers }, true), look: { ...c.look } })}><img className="close" src={see({ own: c, look: c.look }, 'head')} width={200} height={200} alt="" /><strong>{c.name}</strong>{c.by && <small>by {c.by}</small>}</button></li>)}</ul></section>}
      <div className="row"><button type="button" className="plain" onClick={onBack}>Back to the characters</button><button type="button" className="plain" onClick={onFile}><Icon name="folder" />Open a character file</button></div>
    </main>
  )
}

const MOODS: { id: Mood; name: string }[] = [{ id: 'cool', name: 'Cool' }, { id: 'happy', name: 'Happy' }, { id: 'fired', name: 'On fire' }, { id: 'shock', name: 'Shocked' }]
/** Groups you see best from near. */
const NEAR = new Set(['who', 'face', 'eyes', 'mouth', 'hair', 'hat'])

/** The same character in all worlds. The one you choose dresses up the studio too. */
function Worlds({ s, value, onChange }: { s: State; value: TypeId; onChange: (t: TypeId) => void }) {
  const draft = useCalm(s.draft, 260)
  const list = useMemo(() => types().map(t => ({ id: t.id, name: t.name, picture: <img className="close" src={closeUp(cleanConfig(toWorld(draft, t.id), s.profile), s.profile, 'whole')} width={200} height={200} alt="" /> })), [draft, s.profile])
  return <div className="every"><Pick<TypeId> look="thumbs" label="In every world" value={value} onChange={onChange} options={list} /></div>
}

function Story({ s, change }: { s: State; change: Change }) {
  const own = s.draft.own!, set = (key: 'name' | 'ar' | 'role' | 'line') => (v: string) => change(now => ({ own: { ...now.own, [key]: v } }), key)
  return (
    <div className="tools">
      <Field label="Name" value={own.name} max={OWN_MAX.name} placeholder={NEW_NAME} onChange={set('name')} />
      <Field label="Name in Arabic" value={own.ar} max={OWN_MAX.name} placeholder="الوضع الليلي" hint="For READMEs in Arabic. If it is empty, the other name is used." onChange={set('ar')} />
      <Field label="What does it do?" value={own.role} max={OWN_MAX.role} placeholder="Hunts bugs at night" onChange={set('role')} />
      <Field label="What does it say?" value={own.line} max={OWN_MAX.line} area={2} placeholder="Light attracts bugs." onChange={set('line')} />
      <button type="button" className="plain" onClick={() => change(now => ({ own: { ...now.own, ...idea(dice(), now.own.name) } }))}><Icon name="dice" />Give me an idea</button>
    </div>
  )
}

export function Create({ s, cfg, edit, undo, say, onDone, onNew }: { s: State; cfg: Config; edit: Edit; undo: () => void; say: Say; onDone: () => void; onNew: () => void }) {
  const [tab, setTab] = useState<'parts' | 'draw' | 'story' | 'share'>('parts'), [group, setGroup] = useState('who'), [mood, setMood] = useState<Mood>('cool'), [near, setNear] = useState(false), [chosen, setChosen] = useState(-1), [tool, setTool] = useState<Tool>('move')
  const change: Change = useCallback((fn, tag) => edit(d => reshape(d, fn), tag), [edit]), own = cfg.own!, { layers } = own, at = chosen < layers.length ? chosen : -1
  const redraw = (make: (list: Layer[]) => Layer[], tag?: string) => change(now => ({ own: { ...now.own, layers: make(now.own.layers) } }), tag)
  const add = (x: Layer): boolean => {
    if (layers.length >= LAYERS.most || !fits([...layers, x])) { say('This is too much for one picture. Remove a drawing first.'); return false }
    redraw(list => [...list, x]); setChosen(layers.length); setTool('move')
    return true
  }
  const drop = (i: number) => { redraw(list => list.filter((_, k) => k !== i)); setChosen(-1); say(`${layers[i].name || 'The drawing'} is gone.`, true) }
  const lucky = () => change(now => ({ look: surprise(dice()), own: now.own }))
  const pick = (t: typeof tab) => { setTab(t); setTool('move'); setChosen(-1); if (t !== 'parts') setNear(false) }
  return (
    <main className="make create" data-drawing={(tab === 'draw' && tool !== 'move') || undefined}>
      <h1 className="sr" tabIndex={-1}>{own.name}</h1>
      <section className="view" aria-label="Your character">
        <div className="view-bar">
          <button type="button" className="plain back" onClick={undo} disabled={!s.past.length} aria-label="Undo" title="Undo"><Icon name="undo" /></button>
          <Pick<Mood> look="tabs" hidden label="Mood" value={mood} onChange={setMood} options={MOODS} />
          <Pick look="icons" hidden label="Camera" value={near ? 'near' : 'whole'} onChange={v => setNear(v === 'near')} options={[{ id: 'whole', name: 'Whole body', icon: 'whole' }, { id: 'near', name: 'Close to the face', icon: 'face' }]} />
          <button type="button" className="plain lucky" title="Surprise me" onClick={lucky}><Icon name="dice" /><span>Surprise me</span></button>
          <button type="button" className="go" onClick={onDone}>Use this character<Icon name="next" /></button>
        </div>
        <Stage cfg={cfg} profile={s.profile} mood={mood} area={near ? 'head' : 'whole'} still={tab === 'draw'} name={`${own.name}. ${own.role}`}>
          {tab === 'draw' ? (zoom, view) => <Ink cfg={cfg} layers={layers} chosen={at} tool={tool} zoom={zoom} view={view} onChoose={setChosen} onChange={(i, patch, tag) => redraw(list => list.map((x, k) => (k === i ? { ...x, ...patch } : x)), tag)} onDrawn={line => add(fromLine(line, layers.length + 1))} onDrop={drop} /> : undefined}
        </Stage>
        {tab === 'draw' && tool !== 'move' && <p className="hint card" role="status"><span>{tool === 'hand' ? 'Draw on the character. Come back to the start to close the shape.' : 'Set point after point. Choose the first one to close the shape, or the last one again to leave it open.'}</span><button type="button" className="quiet" onClick={() => setTool('move')}>Stop</button></p>}
        <Worlds s={s} value={cfg.type} onChange={t => edit(d => toWorld(d, t))} />
      </section>
      <section className="card bench" aria-label="Controls">
        <Pick look="tabs" hidden label="What to change" value={tab} onChange={pick} options={[{ id: 'parts', name: 'Parts' }, { id: 'draw', name: 'Draw' }, { id: 'story', name: 'Story' }, { id: 'share', name: 'Share' }]} />
        <div className="bench-body" key={tab === 'parts' ? `parts-${group}` : tab}>
          {tab === 'parts' && <Parts cfg={cfg} profile={s.profile} group={group} onGroup={id => { setGroup(id); setNear(NEAR.has(id)) }} change={change} />}
          {tab === 'draw' && <Draw cfg={cfg} chosen={at} onChoose={setChosen} tool={tool} onTool={setTool} change={change} say={say} add={add} drop={drop} />}
          {tab === 'story' && <Story s={s} change={change} />}
          {tab === 'share' && <Share cfg={cfg} login={s.draft.login} typed={s.draft.own!} profile={s.profile} change={change} onStory={() => pick('story')} say={say} />}
          {tab === 'story' && <p className="note create-new">Want another one too? This one stays here. <button type="button" className="quiet" onClick={onNew}>Create a new character</button></p>}
        </div>
      </section>
      <div className="flip"><button type="button" className="plain" onClick={undo} disabled={!s.past.length} aria-label="Undo"><Icon name="undo" /></button><button type="button" className="plain" onClick={lucky} aria-label="Surprise me"><Icon name="dice" /></button><button type="button" className="go" onClick={onDone}>Use this character<Icon name="next" /></button></div>
    </main>
  )
}
