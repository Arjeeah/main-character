/** Step 2: choose who you are in this world, or create somebody new. */
import { useId, useMemo } from 'react'
import { cast, cleanConfig, drawHero, getType, heroOf, OWN, type Config } from '../src/index.ts'
import { closeUp, onStage } from './crop.ts'
import { shelve, theirs, type Body, type State } from './state.ts'
import { Icon, Pick, url } from './ui.tsx'

interface CastProps { s: State; cfg: Config; onHero: (id: string) => void; onOwn: (x: Body, key: string) => void; onNew: () => void; onEdit: () => void; onDrop: (key: string) => void; onNext: () => void }
export function Cast({ s, cfg, onHero, onOwn, onNew, onEdit, onDrop, onNext }: CastProps) {
  const type = getType(cfg.type), hero = heroOf(cfg), own = cfg.hero === OWN, group = useId(), { chosen } = s.draft
  const big = useMemo(() => onStage(cfg, s.profile, 'happy'), [cfg, s.profile])
  // The chosen one wears your changes, the others wait in their own clothes.
  const faces = useMemo(() => type.heroes.map(h => ({ id: h.id, name: h.name, picture: <span className="head" data-crop={type.id}><img src={url(drawHero(h.id === cfg.hero ? { ...cfg, motion: 'off' } : cleanConfig({ ...cfg, hero: h.id, look: h.look, motion: 'off' }, s.profile), s.profile))} alt="" /></span> })), [type, cfg, s.profile])
  const people = useMemo(() => [...shelve(s.draft).mine.map(m => ({ key: m.key, own: m.own, look: m.look })), ...cast().map(({ id, look, ...story }) => ({ key: theirs(id), own: story, look }))], [s.draft])
  const more = useMemo(() => people.map(x => { const one = cleanConfig({ ...cfg, hero: OWN, own: x.own, look: x.look }, s.profile); return { id: x.key, name: heroOf(one).name, picture: <img className="close" src={closeUp(one, s.profile, 'head')} width={200} height={200} alt="" /> } }), [people, cfg, s.profile])
  return (
    <main className="cast-step">
      <div className="stage" aria-hidden="true"><img key={cfg.hero + chosen} src={big} alt="" /></div>
      <div className="cast-side">
        <h1 tabIndex={-1}>Choose your main character</h1>
        <Pick look="cast" hidden label="Characters of this world" group={group} value={own ? '' : cfg.hero} options={faces} onChange={onHero} />
        <Pick look="cast" label={people.length > cast().length ? 'Yours, and from other people' : 'Your own, or from other people'} group={group} value={own ? chosen : ''} options={more} onChange={key => { const x = people.find(p => p.key === key)!; onOwn({ own: x.own, look: x.look }, key) }}
          before={<button type="button" className="new" onClick={onNew}><Icon name="plus" /><span>Create your own</span></button>} />
        <div className="card meet" aria-live="polite">
          <h2 dir="auto">{hero.name}</h2>
          {hero.role && <p className="role" dir="auto">{hero.role}</p>}
          {hero.line && <blockquote dir="auto">{hero.line}</blockquote>}
          {own && !!cfg.own!.by && <p className="note">Made by {cfg.own!.by}</p>}
        </div>
        <div className="row">
          <button type="button" className="go big" onClick={onNext}>This is me<Icon name="next" /></button>
          {own && <button type="button" className="plain tall" onClick={onEdit}><Icon name="edit" />Change it</button>}
          {own && !chosen.startsWith(theirs('')) && <button type="button" className="plain tall" onClick={() => onDrop(chosen)}><Icon name="trash" />Delete it</button>}
        </div>
        {!own && <p className="after">You can change everything in the next step.</p>}
      </div>
    </main>
  )
}
