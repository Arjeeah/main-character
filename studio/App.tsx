/** The studio: four steps from nothing to a finished README. */
import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { cleanConfig, cleanOwn, cleanLook, OWN } from '../src/index.ts'
import { Cast } from './Cast.tsx'
import { Create, Start, type Say } from './Create.tsx'
import { Home } from './Home.tsx'
import type { Edit } from './Look.tsx'
import { Make } from './Make.tsx'
import { askMe, dropMine, loadProfile, reduce, restore, save, toDraft, toHero, toOwn, toWorld, type Me } from './state.ts'
import { Icon } from './ui.tsx'
import { World } from './World.tsx'

const STEPS = [{ id: 'world', name: 'World' }, { id: 'hero', name: 'Character' }, { id: 'make', name: 'Make it yours' }, { id: 'home', name: 'Take it home' }] as const
/** Creating a character is a part of step 2, with two screens of its own. */
const SIDE = { new: 'Create your own', create: 'Your character' } as const
type Step = (typeof STEPS)[number]['id'] | keyof typeof SIDE
const stepNow = (): Step => { const at = location.hash.slice(1); return at in SIDE ? (at as Step) : STEPS.find(x => x.id === at)?.id ?? 'world' }
/** Fields with words have their own way back. */
const writes = (el: EventTarget | null): boolean => el instanceof HTMLTextAreaElement || (el instanceof HTMLInputElement && !['radio', 'checkbox', 'range', 'color', 'file'].includes(el.type))

/** Fades from one screen to the next where the browser can do it. */
function swap(change: () => void) {
  if (!document.startViewTransition || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return change()
  const fade = document.startViewTransition(() => flushSync(change))
  // The browser may leave out the fade, for example when the tab goes to the back. The screen has changed all the same.
  for (const x of [fade.ready, fade.finished]) x.catch(() => {})
}

export function App() {
  const [s, send] = useReducer(reduce, null, restore), [step, setStep] = useState(stepNow), [me, setMe] = useState<Me>({ helper: false, login: '', key: false }), [said, setSaid] = useState<{ text: string; undo?: boolean } | null>(null), [opened, setOpened] = useState(0), file = useRef<HTMLInputElement>(null), started = useRef(false), who = useRef<Promise<Me>>(null), asked = useRef(0)
  const cfg = useMemo(() => cleanConfig(s.draft, s.profile), [s.draft, s.profile])
  const edit: Edit = useCallback((change, tag) => send({ do: 'edit', change, tag, at: Date.now() }), []), undo = useCallback(() => send({ do: 'undo' }), []), say: Say = useCallback((text, undo) => setSaid({ text, undo }), [])
  const go = useCallback((to: Step) => { if (to !== stepNow()) history.pushState(null, '', `#${to}`); swap(() => setStep(to)) }, [])

  useEffect(() => { who.current = askMe(); void who.current.then(setMe) }, [])
  useEffect(() => { const back = () => swap(() => setStep(stepNow())); addEventListener('popstate', back); return () => removeEventListener('popstate', back) }, [])
  useEffect(() => { const t = setTimeout(() => save(s), 300); return () => clearTimeout(t) }, [s])
  useLayoutEffect(() => { document.documentElement.dataset.world = step === 'world' ? 'start' : cfg.type; document.documentElement.dataset.step = step; document.title = `${step in SIDE ? SIDE[step as keyof typeof SIDE] : STEPS.find(x => x.id === step)!.name} · main-character` }, [step, cfg.type])
  // A new screen starts at the top, and people who use a screen reader hear its title.
  useEffect(() => { if (started.current) { scrollTo(0, 0); document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true }) } started.current = true }, [step])
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !writes(e.target)) { e.preventDefault(); undo() } }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [undo])
  useEffect(() => { if (!said) return; const t = setTimeout(() => setSaid(null), said.undo ? 8000 : 5000); return () => clearTimeout(t) }, [said])

  /** GitHub can be slow. An answer only counts when nothing newer was asked or opened in the meantime. */
  const load = async (login: string, privateToo: boolean, was = s.draft.login) => {
    const mine = ++asked.current, late = () => mine !== asked.current
    try { const got = await loadProfile(login, who.current ?? me, privateToo); if (!late()) send({ do: 'profile', ...got, was }) } catch (e) { if (!late()) throw e }
  }
  const openFile = async (f: File) => {
    try {
      const raw = JSON.parse(await f.text())
      if (!raw || typeof raw !== 'object' || !('type' in raw || 'look' in raw)) throw new Error('This is not a file of main-character.')
      // The file of one character: it comes to your other ones.
      if (!('type' in raw)) { edit(d => toOwn(d, { own: cleanOwn(raw), look: cleanLook(raw.look) })); setOpened(n => n + 1); return go('create') }
      const draft = toDraft(raw, s.profile)
      asked.current++
      send({ do: 'open', draft })
      go('make')
      if (draft.login) await load(draft.login, !!draft.skills, draft.login).catch(e => say(`Your settings are open. ${e instanceof Error ? e.message : e}`))
    } catch (e) { say(e instanceof SyntaxError ? 'This file could not be read. Choose the config.json from your ZIP, or the file of a character.' : e instanceof Error ? e.message : String(e)) }
  }
  return (
    <>
      <a className="skip" href="#content" onClick={e => { e.preventDefault(); document.querySelector<HTMLElement>('main h1')?.focus() }}>Go to the content</a>
      <header className="top">
        <button type="button" className="brand" onClick={() => go('world')}><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 1l3.6 7.4 7.9-2.3-2.3 7.9L31 16l-5.8 2 2.3 7.9-7.9-2.3L16 31l-3.6-7.4-7.9 2.3L6.8 18 1 16l5.8-2-2.3-7.9 7.9 2.3z" fill="var(--mark)" stroke="#17120f" strokeWidth="2" strokeLinejoin="round" /><path d="M11.5 14.5v2M20.5 14.5v2M12 20q4 3 8 0" fill="none" stroke={`#17120f`} strokeWidth="2.2" strokeLinecap="round" /></svg><span>main<b>-</b>character</span></button>
        <nav aria-label="Steps"><ol>{STEPS.map((x, i) => <li key={x.id}><button type="button" aria-current={step === x.id || (step in SIDE && x.id === 'hero') ? 'step' : undefined} onClick={() => go(x.id)}><i>{i + 1}</i><span>{x.name}</span></button></li>)}</ol></nav>
        <div className="top-tools">
          <input ref={file} type="file" accept=".json,application/json" hidden onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void openFile(f) }} />
          <button type="button" className="quiet" onClick={() => file.current?.click()}><Icon name="folder" /><span>Open a file</span></button>
        </div>
      </header>
      {step === 'world' && <World s={s} me={me} onLoad={load} onPick={type => { edit(d => toWorld(d, type)); go('hero') }} />}
      {step === 'hero' && <Cast s={s} cfg={cfg} onHero={id => edit(d => toHero(d, id))} onOwn={(x, key) => edit(d => toOwn(d, x, key))} onNew={() => go('new')} onEdit={() => go('create')} onDrop={key => { edit(d => dropMine(d, key)); say(`${cfg.own!.name} is gone.`, true) }} onNext={() => go('make')} />}
      {(step === 'new' || (step === 'create' && cfg.hero !== OWN)) && <Start s={s} cfg={cfg} onStart={x => { edit(d => toOwn(d, x)); go('create') }} onFile={() => file.current?.click()} onBack={() => go('hero')} />}
      {/* The maker starts again only for a character from a file. It must stay when a change turns somebody else's character into your copy, or a slider jumps out of your hand. */}
      {step === 'create' && cfg.hero === OWN && <Create key={opened} s={s} cfg={cfg} edit={edit} undo={undo} say={say} onDone={() => go('make')} onNew={() => go('new')} />}
      {step === 'make' && <Make s={s} cfg={cfg} edit={edit} undo={undo} onCreate={() => go('create')} onNext={() => go('home')} />}
      {step === 'home' && <Home s={s} cfg={cfg} onName={() => go('world')} onCreate={() => go(cfg.hero === OWN ? 'create' : 'new')} />}
      <div className="said" role="status">{said && <p className="card"><Icon name={said.undo ? 'trash' : 'alert'} /><span>{said.text}</span>{said.undo && <button type="button" className="quiet" onClick={() => { undo(); setSaid(null) }}>Undo</button>}</p>}</div>
    </>
  )
}
