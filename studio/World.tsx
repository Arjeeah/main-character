/** Step 1: say who you are, then pick a world. Each cover is drawn with your own name. */
import { useMemo, useRef, useState } from 'react'
import { cleanConfig, cleanLogin, drawPanel, HOME, num, types, type TypeId } from '../src/index.ts'
import { toWorld, type Me, type State } from './state.ts'
import { Icon, url } from './ui.tsx'

export function Who({ s, me, onLoad }: { s: State; me: Me; onLoad: (login: string, privateToo: boolean) => Promise<void> }) {
  const [typed, setTyped] = useState<string | null>(null), [busy, setBusy] = useState(false), [bad, setBad] = useState(''), [ticked, setTicked] = useState<boolean | null>(null), turn = useRef(0), privateToo = ticked ?? !!s.draft.skills
  const login = typed ?? (s.draft.login || me.login), mine = !!me.login && cleanLogin(login).toLowerCase() === me.login.toLowerCase()
  const read = async (withPrivate: boolean) => {
    if (!cleanLogin(login)) return setBad(login.trim() ? 'A GitHub name has letters, numbers and dashes.' : 'Type your GitHub name first.')
    const now = ++turn.current, last = () => now === turn.current
    setBusy(true); setBad('')
    try { await onLoad(cleanLogin(login), withPrivate); if (last()) setTyped(null) } catch (x) { if (last()) setBad(x instanceof Error ? x.message : String(x)) } finally { if (last()) setBusy(false) }
  }
  const total = s.profile.total ?? 0, first = (s.draft.skills ?? s.profile.skills)[0]?.name
  return (
    <form className="who" onSubmit={e => { e.preventDefault(); void read(privateToo) }} noValidate>
      <label htmlFor="login">Your GitHub name</label>
      <div className="who-row">
        <span className="who-field"><span aria-hidden="true">github.com/</span><input id="login" value={login} onChange={e => { setTyped(e.target.value); setBad('') }} autoComplete="username" autoCapitalize="none" spellCheck={false} aria-invalid={!!bad || undefined} aria-describedby="who-note" /></span>
        <button className="go" disabled={busy}>{busy ? 'Reading…' : s.loaded ? 'Read again' : 'Draw me'}</button>
      </div>
      {mine && <label className="tick"><input type="checkbox" checked={privateToo} onChange={e => { setTicked(e.target.checked); if (s.loaded) void read(e.target.checked) }} /><span>Count the languages of my private repos too. Only percentages, never a name.</span></label>}
      <p id="who-note" className={bad ? 'note bad' : 'note'} role="status">
        {bad ? <><Icon name="alert" />{bad}</> : !s.loaded ? 'Only public numbers are read. Or look around first: this is an example.' : s.profile.sample ? <><Icon name="alert" />A web page cannot read your calendar, so this year is an example. Your real year comes with the first daily drawing.</> : <><Icon name="check" />Hello, {s.profile.name || s.profile.login}. {num(total)} contributions in the last year.{first && ` Top language: ${first}.`}</>}
      </p>
    </form>
  )
}

export function World({ s, me, onLoad, onPick }: { s: State; me: Me; onLoad: (login: string, privateToo: boolean) => Promise<void>; onPick: (type: TypeId) => void }) {
  const covers = useMemo(() => types().map(t => {
    const cfg = cleanConfig({ ...toWorld(s.draft, t.id), panels: [{ kind: 'cover' }] }, s.profile), [art] = drawPanel(cfg, cfg.panels[0], s.profile)
    return { t, art, cast: t.heroes.length }
  }), [s.draft, s.profile])
  return (
    <main className="start">
      <div className="intro">
        <h1 tabIndex={-1}><span data-font="comic">Be the</span> <span data-font="manga">main</span> <span data-font="anime">character</span> <span data-font="cartoon">of your GitHub</span></h1>
        <div>
          <p className="lead">Pick a world. Choose a character, or create your own from zero. Take home a full README that draws itself again every day.</p>
          <Who s={s} me={me} onLoad={onLoad} />
        </div>
      </div>
      <h2 className="sr">Pick your world</h2>
      <div className="worlds">
        {covers.map(({ t, art, cast }) => (
          <button type="button" key={t.id} className="world" data-world={t.id} onClick={() => onPick(t.id)}>
            <img src={url(art.wide.svg)} width={art.wide.w} height={art.wide.h} alt="" />
            <span className="world-label"><span className="world-name">{t.name}</span><span className="world-text">{t.pitch} {cast} characters.</span><Icon name="next" /></span>
          </button>
        ))}
      </div>
      <p className="note lives">Free and open source: <a href={HOME} target="_blank" rel="noreferrer">{HOME.replace('https://', '')}</a></p>
    </main>
  )
}
