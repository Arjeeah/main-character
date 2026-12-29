/** Add, remove, sort and fill the panels of the README. */
import { useEffect, useMemo, useRef, useState, type PointerEvent as Press, type ReactNode, type RefObject } from 'react'
import { flushSync } from 'react-dom'
import { cleanUrl, digest, getType, ICONS, KINDS, MAX, MOST, num, scoreOf, SCORES, scoresOf, type Config, type Link, type Panel, type PanelKind, type Profile, type Project, type ScoreId, type Skill } from '../src/index.ts'
import { EXAMPLE, KIND, SCORE } from './kinds.ts'
import type { Edit } from './Look.tsx'
import { pictures } from './Page.tsx'
import { saveFile } from './save.ts'
import { newKey, type DraftPanel } from './state.ts'
import { Field, Icon, IconButton, Pick, url } from './ui.tsx'

type Change = (patch: Partial<Panel>, tag?: string) => void
const put = <T,>(list: T[], i: number, patch: Partial<T>): T[] => list.map((x, k) => (k === i ? { ...x, ...patch } : x))
const drop = <T,>(list: T[], i: number): T[] => list.filter((_, k) => k !== i)
const move = <T,>(list: T[], from: number, to: number): T[] => { const next = [...list], [one] = next.splice(from, 1); next.splice(Math.max(0, Math.min(list.length - 1, to)), 0, one); return next }

/** Does something that takes the pressed button away, and lets the keyboard go on right there, not at the top of the page. */
function goOn(box: RefObject<HTMLElement | null>, change: () => void, find: string, at = 0): void {
  flushSync(change)
  const all = box.current?.querySelectorAll<HTMLElement>(find) ?? [], one = all[Math.min(at, all.length - 1)] ?? box.current?.querySelector<HTMLElement>('.plain, input')
  one?.focus({ preventScroll: true }); one?.scrollIntoView({ block: 'nearest' })
}

function Logo({ value, onChange, label = 'Icon', none = true }: { value: string; onChange: (v: string) => void; label?: string; none?: boolean }) {
  return (
    <label className="logo"><span>{label}</span>
      <span className="select">{ICONS[value] && <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[value].d} /></svg>}
        <select value={value} onChange={e => onChange(e.target.value)}>{none && <option value="">None</option>}{Object.entries(ICONS).sort((a, b) => a[1].n.localeCompare(b[1].n)).map(([id, i]) => <option key={id} value={id}>{i.n}</option>)}</select>
      </span>
    </label>
  )
}

/** A list of small forms: cards, links, skills. */
function Items<T>({ items, most, add, name, set, make, children }: { items: T[]; most: number; add: string; name: (x: T, i: number) => string; set: (list: T[], tag?: string) => void; make: () => T; children: (x: T, change: (patch: Partial<T>, tag?: string) => void) => ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  return (
    <div className="items" ref={box}>
      {items.map((x, i) => (
        <fieldset className="item" key={i}>
          <legend>{name(x, i)}</legend>
          <div className="item-tools">
            <IconButton icon="up" label={`Move ${name(x, i)} up`} disabled={!i} onClick={() => set(move(items, i, i - 1))} />
            <IconButton icon="down" label={`Move ${name(x, i)} down`} disabled={i === items.length - 1} onClick={() => set(move(items, i, i + 1))} />
            <IconButton icon="trash" label={`Remove ${name(x, i)}`} onClick={() => goOn(box, () => set(drop(items, i)), '.item-tools button:last-child', i)} />
          </div>
          {children(x, (patch, tag) => set(put(items, i, patch), tag && `${tag}-${i}`))}
        </fieldset>
      ))}
      {items.length < most ? <button type="button" className="plain" onClick={() => goOn(box, () => set([...items, make()]), '.item:last-of-type .field input')}><Icon name="plus" />{add}</button> : <p className="note">That is the most this panel can hold.</p>}
    </div>
  )
}

function Tools({ tools, set }: { tools: string[]; set: (list: string[]) => void }) {
  const [find, setFind] = useState(''), q = find.trim().toLowerCase(), box = useRef<HTMLDivElement>(null)
  const found = Object.entries(ICONS).filter(([id, i]) => !q || i.n.toLowerCase().includes(q) || id.includes(q)), full = tools.length >= MOST.tools
  const flip = (id: string) => set(tools.includes(id) ? tools.filter(t => t !== id) : full ? tools : [...tools, id])
  return (
    <div className="gear" ref={box}>
      <p className="label">Your tools, {tools.length} of {MOST.tools}</p>
      <div className="bag">{tools.map((t, i) => <button type="button" key={t} onClick={() => goOn(box, () => flip(t), '.bag button', i)} aria-label={`Remove ${ICONS[t]?.n ?? t}`}>{ICONS[t] && <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[t].d} /></svg>}{ICONS[t]?.n ?? t}<Icon name="close" /></button>)}{!tools.length && <p className="note">Nothing yet. Pick from the logos below.</p>}</div>
      <Field label="Find a tool" value={find} onChange={setFind} max={MAX.tool} placeholder="React, Docker, Figma…" />
      <div className="logos" role="group" aria-label="Logos">
        {found.map(([id, i]) => <button type="button" key={id} aria-pressed={tools.includes(id)} disabled={full && !tools.includes(id)} onClick={() => flip(id)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={i.d} /></svg><span>{i.n}</span></button>)}
        {q && !found.some(([, i]) => i.n.toLowerCase() === q) && !full && <button type="button" className="custom" onClick={() => { flip(find.trim()); setFind('') }}><Icon name="plus" /><span>Add “{find.trim()}” without a logo</span></button>}
      </div>
    </div>
  )
}

function Editor({ panel, change, cfg, profile }: { panel: DraftPanel; change: Change; cfg: Config; profile: Profile }) {
  const type = getType(cfg.type), words = type.words[cfg.lang], s = useMemo(() => digest(profile), [profile])
  const text = (key: 'title' | 'note' | 'burst', label: string, placeholder: string, hint?: string) => <Field label={label} value={panel[key] ?? ''} placeholder={placeholder} max={MAX[key]} hint={hint} onChange={v => change({ [key]: v }, key)} />
  switch (panel.kind) {
    case 'cover': { const { scenes = [] } = type; return <>{scenes.length > 1 && <Pick label="Behind the hero" value={scenes.find(x => x.id === panel.scene)?.id ?? scenes[0].id} options={scenes} onChange={v => change({ scene: v === scenes[0].id ? undefined : v })} />}{text('note', 'Small text', words.coverNote(s, panel.scene))}{text('burst', 'Shout', words.shout[0] ?? 'New!', 'The word in the star or sticker.')}<p className="note">Your name and the line under it are in “Words”.</p></> }
    case 'story': { const own = words.story(profile, s), lines = panel.lines ?? []; return <>{['First', 'Second', 'Third'].map((n, i) => <Field key={n} area={2} label={`${n} line`} value={lines[i] ?? ''} placeholder={own[i]} max={MAX.line} onChange={v => change({ lines: [0, 1, 2].map(k => (k === i ? v : lines[k] ?? '')) }, `line-${i}`)} />)}<p className="note">Leave them all empty to use the grey text. If you write one, only your own lines are shown.</p></> }
    case 'powers': {
      const own = panel.skills, github = (cfg.skills ?? profile.skills).map((x): Skill => ({ name: x.name, share: Math.round(x.share) }))
      return <>
        {text('title', 'Title', words.powers)}
        <Pick label="Where do they come from?" value={own ? 'own' : 'github'} options={[{ id: 'github', name: cfg.skills ? 'My GitHub, private repos too' : 'My GitHub, always fresh' }, { id: 'own', name: 'My own list' }]} onChange={v => change({ skills: v === 'own' ? (github.length ? github : [{ name: 'TypeScript', share: 60 }]) : undefined })} />
        {own ? <Items items={own} most={MOST.skills} add="Add a skill" name={(x, i) => x.name || `Skill ${i + 1}`} set={(skills, tag) => change({ skills }, tag)} make={() => ({ name: '', share: 50 })}>{(x, set) => <>
          <Field label="Skill" value={x.name} max={MAX.skill} onChange={v => set({ name: v }, 'skill')} />
          <label className="slide"><span>How much <output>{x.share}%</output></span><input type="range" min={0} max={100} value={x.share} onChange={e => set({ share: Number(e.target.value) }, 'share')} /></label>
        </>}</Items> : <p className="note">{github.length ? `${github.map(x => `${x.name} ${x.share}%`).join(', ')}.` : 'No public languages found yet. Write your own list.'}{cfg.skills && ' The daily drawing cannot see private repos, so these numbers stay. To count them again, press “Read again” in step 1 of the studio on your own computer.'}</p>}
      </>
    }
    case 'gear': return <>{text('title', 'Title', words.gear)}<Tools tools={panel.tools ?? []} set={tools => change({ tools })} /></>
    case 'year': return <>{text('title', 'Title', words.year)}{text('note', 'Text', words.yearNote(s))}</>
    case 'score': { const now = scoresOf(panel, s); return <>{['First', 'Second', 'Third'].slice(0, now.length).map((n, i) => <label className="logo wide" key={n}><span>{n} number</span><span className="select"><select value={now[i]} onChange={e => { const id = e.target.value as ScoreId, at = now.indexOf(id); change({ scores: now.map((x, k) => (k === i ? id : k === at ? now[i] : x)) }) }}>{SCORES.map(id => <option key={id} value={id}>{SCORE[id]}: {num(scoreOf(s, id))}</option>)}</select></span></label>)}</> }
    case 'projects': {
      const list = panel.projects ?? [], left = profile.repos.filter(r => !list.some(x => x.name === r.name)).slice(0, 30)
      return <>
        <Items items={list} most={MOST.projects} add="Add a card" name={(x, i) => x.name || `Card ${i + 1}`} set={(projects, tag) => change({ projects }, tag)} make={(): Project => ({ name: '', text: '', url: '', tag: '', icon: '' })}>{(x, set) => <>
          <Field label="Name" value={x.name} max={MAX.project} onChange={v => set({ name: v }, 'name')} />
          <Field label="What is it?" area={2} value={x.text} max={MAX.about} onChange={v => set({ text: v }, 'text')} />
          <Field label="Link" type="url" value={x.url} max={MAX.url} placeholder="example.com" invalid={badUrl(x.url)} onChange={v => set({ url: v }, 'url')} />
          <div className="two"><Field label="Label" value={x.tag} max={MAX.tag} placeholder="Laravel, iOS…" onChange={v => set({ tag: v }, 'tag')} /><Logo value={x.icon} onChange={v => set({ icon: v })} /></div>
        </>}</Items>
        {!!left.length && list.length < MOST.projects && <label className="logo wide"><span>Or take one from my public repos</span><span className="select"><select value="" onChange={e => { const r = left.find(x => x.name === e.target.value); if (r) change({ projects: [...list, { name: r.name.slice(0, MAX.project), text: r.text.slice(0, MAX.about), url: r.url, tag: r.language, icon: '' }] }) }}><option value="">Choose…</option>{left.map(r => <option key={r.name}>{r.name}</option>)}</select></span></label>}
      </>
    }
    case 'links': return <Items items={panel.links ?? []} most={MOST.links} add="Add a link" name={(x, i) => x.label || `Link ${i + 1}`} set={(links, tag) => change({ links }, tag)} make={(): Link => ({ icon: 'web', label: '', url: '' })}>{(x, set) => <>
      <div className="two"><Field label="Text on the button" value={x.label} max={MAX.label} onChange={v => set({ label: v }, 'label')} /><Logo value={x.icon} none={false} onChange={v => set({ icon: v })} /></div>
      <Field label="Web address or email" value={x.url} max={MAX.url} placeholder="example.com" invalid={badUrl(x.url)} onChange={v => set({ url: v }, 'url')} />
    </>}</Items>
    case 'outro': return <>{text('title', 'Title', words.outro)}{text('note', 'Text', words.outroNote)}</>
    case 'words': return <Field label="Your text" area={8} value={panel.text ?? ''} max={MAX.words} placeholder={'## Hello\n\nI write about **maps** and trains.\n\n- [My blog](https://example.com)'} hint="GitHub Markdown works here: titles, lists, links, tables, badges." onChange={v => change({ text: v }, 'text')} />
  }
}
/** Tells people about a wrong link while they can still see it, but not after the first letters. */
const badUrl = (v: string): string | undefined => (v.trim().length < 4 || !/[.\s:]|.{9}/.test(v) || cleanUrl(v) ? undefined
  : /^(tel:)?[\d\s()+.-]+$/i.test(v.trim()) ? 'GitHub does not open phone numbers. A WhatsApp link works: wa.me/ and your number.' : 'This is not a full web address yet, so it will not be used.')

export function Panels({ panels, cfg, profile, edit, open, setOpen }: { panels: DraftPanel[]; cfg: Config; profile: Profile; edit: Edit; open: string; setOpen: (key: string) => void }) {
  const list = useRef<HTMLUListElement>(null), box = useRef<HTMLDivElement>(null), [adding, setAdding] = useState(false), [held, setHeld] = useState('')
  // Someone who clicks a panel in the README finds its form without searching.
  useEffect(() => { if (open) list.current?.querySelector('[data-on]')?.scrollIntoView({ block: 'nearest' }) }, [open])
  const sort = (from: number, to: number, tag?: string) => { if (to >= 0 && to < panels.length && to !== from) edit(d => ({ ...d, panels: move(d.panels, from, to) }), tag) }
  const add = (kind: PanelKind) => {
    const key = newKey(), one: DraftPanel = { id: kind, kind, key, ...(kind === 'gear' ? EXAMPLE.gear : {}) }
    // New panels go before the ending, so the ending stays last.
    goOn(box, () => {
      edit(d => { const end = d.panels.at(-1)?.kind === 'outro' ? d.panels.length - 1 : d.panels.length; return { ...d, panels: [...d.panels.slice(0, end), one, ...d.panels.slice(end)] } })
      setAdding(false); setOpen(key)
    }, '[data-on] .bar-main')
  }
  /** Drag with the mouse or a finger. The arrow buttons do the same for the keyboard. */
  const drag = (key: string) => (e: Press) => {
    if (e.button) return
    e.preventDefault(); setOpen(''); setHeld(key)
    const over = (ev: PointerEvent) => {
      const to = [...(list.current?.children ?? [])].findIndex(r => { const b = r.getBoundingClientRect(); return ev.clientY >= b.top && ev.clientY < b.bottom })
      if (to >= 0) edit(d => { const from = d.panels.findIndex(p => p.key === key); return from === to ? d : { ...d, panels: move(d.panels, from, to) } }, `drag-${key}`)
    }
    const stop = () => { setHeld(''); window.removeEventListener('pointermove', over); window.removeEventListener('pointerup', stop); window.removeEventListener('pointercancel', stop) }
    window.addEventListener('pointermove', over); window.addEventListener('pointerup', stop); window.addEventListener('pointercancel', stop)
  }
  return (
    <div className="tools" ref={box}>
      <ul className="stack" ref={list}>
        {panels.map((p, i) => {
          const on = open === p.key, art = p.kind === 'words' ? null : pictures(cfg, { ...cfg.panels[i], ...(isEmpty(cfg.panels[i]) ? EXAMPLE[p.kind] : {}) }, profile)[0], name = KIND[p.kind].name
          return (
            <li key={p.key} data-on={on || undefined} data-held={held === p.key || undefined}>
              <div className="bar">
                <button type="button" className="grip" aria-hidden="true" tabIndex={-1} onPointerDown={drag(p.key)}><Icon name="grip" /></button>
                <button type="button" className="bar-main" aria-expanded={on} onClick={() => setOpen(on ? '' : p.key)}>
                  <span className="mini">{art ? <img src={url(art.wide.svg)} alt="" /> : <b>Aa</b>}</span>
                  <span><strong>{name}</strong><small data-more={!isEmpty(p) || undefined}>{isEmpty(p) ? 'Empty. Open it to fill it.' : KIND[p.kind].text}</small></span>
                </button>
                <span className="bar-tools">
                  <IconButton icon="up" label={`Move ${name} up`} disabled={!i} onClick={() => sort(i, i - 1)} />
                  <IconButton icon="down" label={`Move ${name} down`} disabled={i === panels.length - 1} onClick={() => sort(i, i + 1)} />
                  <IconButton icon="trash" label={`Remove ${name}`} onClick={() => goOn(box, () => { edit(d => ({ ...d, panels: d.panels.filter(x => x.key !== p.key) })); if (on) setOpen('') }, '.bar-main', i)} />
                </span>
              </div>
              {on && <div className="editor">
                <Editor panel={p} cfg={cfg} profile={profile} change={(patch, tag) => edit(d => ({ ...d, panels: d.panels.map(x => (x.key === p.key ? { ...x, ...patch } : x)) }), tag && `${p.key}-${tag}`)} />
                {p.kind !== 'words' && !isEmpty(cfg.panels[i]) && <button type="button" className="quiet" onClick={() => pictures(cfg, cfg.panels[i], profile).forEach(x => { saveFile(`${x.name}.svg`, x.wide.svg, 'image/svg+xml'); if (x.phone) saveFile(`${x.name}-phone.svg`, x.phone.svg, 'image/svg+xml') })}><Icon name="download" />Save only this picture</button>}
              </div>}
            </li>
          )
        })}
      </ul>
      {panels.length < MOST.panels && <button type="button" className="plain" aria-expanded={adding} onClick={() => setAdding(!adding)}><Icon name={adding ? 'close' : 'plus'} />{adding ? 'Close' : 'Add a panel'}</button>}
      {adding && <Shelf cfg={cfg} profile={profile} onAdd={add} />}
    </div>
  )
}

const isEmpty = (p: Panel): boolean => (p.kind === 'projects' ? !p.projects?.length : p.kind === 'links' ? !p.links?.length : p.kind === 'gear' ? !p.tools?.length : p.kind === 'words' ? !p.text?.trim() : false)

/** All panels there are, drawn in your own style. */
function Shelf({ cfg, profile, onAdd }: { cfg: Config; profile: Profile; onAdd: (kind: PanelKind) => void }) {
  const box = useRef<HTMLDivElement>(null)
  // It opens under the list, so bring it to where people look.
  useEffect(() => { box.current?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }, [])
  return (
    <div className="shelf" ref={box}>
      {KINDS.map(kind => {
        const art = kind === 'words' ? null : pictures(cfg, { id: kind, kind, ...EXAMPLE[kind] }, profile)[0]
        return <button type="button" key={kind} onClick={() => onAdd(kind)}><span className="mini big">{art ? <img src={url(art.wide.svg)} alt="" /> : <b>Aa</b>}</span><strong>{KIND[kind].name}</strong><small>{KIND[kind].text}</small></button>
      })}
    </div>
  )
}
