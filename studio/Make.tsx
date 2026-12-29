/** Step 3: make it yours. Controls on one side, the real README on the other. */
import { useDeferredValue, useMemo, useState } from 'react'
import { getType, heroOf, MAX, type Config, type Lang, type Motion } from '../src/index.ts'
import { Look, type Edit } from './Look.tsx'
import { Page, Face } from './Page.tsx'
import { Panels } from './Panels.tsx'
import type { State } from './state.ts'
import { Field, Icon, Pick } from './ui.tsx'

function Words({ s, cfg, edit }: { s: State; cfg: Config; edit: Edit }) {
  const { draft: d } = s, hero = heroOf(cfg), words = getType(cfg.type).words[cfg.lang]
  const set = (key: 'name' | 'tagline' | 'emblem') => (v: string) => edit(x => ({ ...x, [key]: v }), key)
  return (
    <div className="tools">
      <Field label="Name" value={d.name} placeholder={cfg.name} max={MAX.name} onChange={set('name')} />
      <Field label="Line under the name" value={d.tagline} placeholder={words.tagline || (cfg.lang === 'ar' ? hero.ar : hero.name)} max={MAX.tagline} onChange={set('tagline')} />
      <Field label="Letters on the badge" value={d.emblem} placeholder={cfg.emblem} max={MAX.emblem} hint="Up to four. Your initials, for example." onChange={set('emblem')} />
      <Pick<Lang> label="Language of the pictures" value={cfg.lang} options={[{ id: 'en', name: 'English' }, { id: 'ar', name: 'العربية' }]} onChange={lang => edit(x => ({ ...x, lang }))} />
      <Pick<Motion> label="Motion" value={cfg.motion} options={[{ id: 'full', name: 'Lively' }, { id: 'calm', name: 'Calm' }, { id: 'off', name: 'Still' }]} onChange={motion => edit(x => ({ ...x, motion }))} />
      <p className="note">People who ask their computer for less motion always see still pictures.</p>
    </div>
  )
}

export function Make({ s, cfg, edit, undo, onCreate, onNext }: { s: State; cfg: Config; edit: Edit; undo: () => void; onCreate: () => void; onNext: () => void }) {
  const [tab, setTab] = useState<'look' | 'words' | 'panels'>('look'), [open, setOpen] = useState(''), [phone, setPhone] = useState(() => matchMedia('(max-width: 620px)').matches), [dark, setDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches), [side, setSide] = useState<'edit' | 'page'>('edit')
  // Typing stays quick: the big page follows a moment later.
  const shown = useDeferredValue(useMemo(() => ({ cfg, keys: s.draft.panels.map(p => p.key) }), [cfg, s.draft.panels]))
  const choose = useMemo(() => (key: string) => { setTab('panels'); setOpen(key); setSide('edit') }, [])
  return (
    <main className="make" data-side={side}>
      <h1 className="sr" tabIndex={-1}>Make it yours</h1>
      <section className="card bench" aria-label="Controls">
        <Pick look="tabs" hidden label="What to change" value={tab} onChange={setTab} options={[{ id: 'look', name: 'Look' }, { id: 'words', name: 'Words' }, { id: 'panels', name: 'Panels' }]} />
        <div className="bench-body" key={tab}>
          {tab !== 'panels' && <div className="mirror"><Face cfg={cfg} profile={s.profile} className="whole" /><div><strong>{heroOf(cfg).name}</strong><small>{cfg.name}</small></div></div>}
          {tab === 'look' && <Look cfg={cfg} profile={s.profile} edit={edit} onCreate={onCreate} />}
          {tab === 'words' && <Words s={s} cfg={cfg} edit={edit} />}
          {tab === 'panels' && <Panels panels={s.draft.panels} cfg={cfg} profile={s.profile} edit={edit} open={open} setOpen={setOpen} />}
        </div>
      </section>
      <section className="view" aria-label="Your README">
        <div className="view-bar">
          <button type="button" className="plain back" onClick={undo} disabled={!s.past.length}><Icon name="undo" />Undo</button>
          <Pick look="icons" hidden label="Screen" value={phone ? 'phone' : 'wide'} options={[{ id: 'wide', name: 'Computer', icon: 'desktop' }, { id: 'phone', name: 'Phone', icon: 'phone' }]} onChange={v => setPhone(v === 'phone')} />
          <Pick look="icons" hidden label="Page color" value={dark ? 'dark' : 'light'} options={[{ id: 'light', name: 'Light', icon: 'sun' }, { id: 'dark', name: 'Dark', icon: 'moon' }]} onChange={v => setDark(v === 'dark')} />
          <button type="button" className="go" onClick={onNext}>Take it home<Icon name="next" /></button>
        </div>
        <Page cfg={shown.cfg} keys={shown.keys} profile={s.profile} phone={phone} dark={dark} chosen={tab === 'panels' ? open : ''} onChoose={choose} />
      </section>
      <div className="flip"><button type="button" className="plain" onClick={undo} disabled={!s.past.length} aria-label="Undo"><Icon name="undo" /></button><Pick look="tabs" hidden label="Show" value={side} onChange={setSide} options={[{ id: 'edit', name: 'Change it' }, { id: 'page', name: 'See the README' }]} /></div>
    </main>
  )
}
