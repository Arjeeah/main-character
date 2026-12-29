/** The README as visitors see it on GitHub: wide or on a phone, light or dark. Every panel can be clicked to change it. */
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { digest, drawHero, drawPanel, pageColors, type Config, type Panel, type Picture, type Profile } from '../src/index.ts'
import { KIND } from './kinds.ts'
import { Markdown } from './markdown.tsx'
import { Icon, url } from './ui.tsx'

const seen = new WeakMap<object, number>()
let last = 0
const idOf = (o: object): number => { const id = seen.get(o) ?? ++last; seen.set(o, id); return id }

/** Pictures that were drawn before are not drawn again. Changing one panel draws only that panel. */
const cache = new Map<string, Picture[]>()
export const baseOf = (cfg: Config, profile: Profile): string => JSON.stringify([{ ...cfg, panels: 0 }, idOf(profile)])
export function pictures(cfg: Config, panel: Panel, profile: Profile, base = baseOf(cfg, profile)): Picture[] {
  const key = base + JSON.stringify(panel), known = cache.get(key)
  if (known) return known
  const made = drawPanel(cfg, panel, profile, digest(profile))
  if (cache.size > 150) cache.delete(cache.keys().next().value!)
  cache.set(key, made)
  return made
}

/** The character, cut to a face, on the first color of the page. */
export function Face({ cfg, profile, className = '' }: { cfg: Config; profile: Profile; className?: string }) {
  const src = useMemo(() => url(drawHero({ ...cfg, motion: 'off' }, profile)), [cfg, profile]), c = pageColors(cfg)
  return <span className={`head ${className}`} data-crop={cfg.type} style={{ background: c.bg ?? c.sky1 ?? c.page }}><img src={src} alt="" /></span>
}

interface SpotProps { id: string; cfg: Config; panel: Panel; profile: Profile; base: string; phone: boolean; chosen: boolean; onChoose: (key: string) => void }
const Spot = memo(function Spot({ id, cfg, panel, profile, base, phone, chosen, onChoose }: SpotProps) {
  const list = panel.kind === 'words' ? [] : pictures(cfg, panel, profile, base), empty = panel.kind === 'words' ? !panel.text?.trim() : !list.length
  return (
    <div className="spot" id={`spot-${id}`} data-on={chosen || undefined}>
      {empty ? <p className="blank">{KIND[panel.kind].name}: nothing here yet. Click to fill it. Visitors never see this box.</p>
        : panel.kind === 'words' ? <div className="md"><Markdown text={panel.text!} /></div>
        : <p className="flow">{list.map(p => { const f = (phone && p.phone) || p.wide; return <img key={p.name} src={url(f.svg)} alt={p.alt} width={f.w} height={f.h} data-full={!!p.phone || undefined} /> })}</p>}
      <button type="button" onClick={() => onChoose(id)} aria-pressed={chosen}><span><Icon name="edit" />{KIND[panel.kind].name}</span></button>
    </div>
  )
}, (a, b) => a.base === b.base && a.phone === b.phone && a.chosen === b.chosen && a.id === b.id && a.onChoose === b.onChoose && JSON.stringify(a.panel) === JSON.stringify(b.panel))

export function Page({ cfg, keys, profile, phone, dark, chosen, onChoose }: { cfg: Config; keys: string[]; profile: Profile; phone: boolean; dark: boolean; chosen: string; onChoose: (key: string) => void }) {
  const box = useRef<HTMLDivElement>(null), [zoom, setZoom] = useState(1), base = baseOf(cfg, profile), login = cfg.login || 'you'
  // The page is always as wide as on GitHub and gets smaller as a whole, so lines and cards break in the same places.
  useLayoutEffect(() => {
    const el = box.current!, fit = () => setZoom(Math.min(1, el.clientWidth / (phone ? 390 : 944)))
    fit()
    const watch = new ResizeObserver(fit)
    watch.observe(el)
    return () => watch.disconnect()
  }, [phone])
  useEffect(() => { if (chosen) document.getElementById(`spot-${chosen}`)?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }, [chosen])
  return (
    <div className="page-box" ref={box}>
      <div className="page" data-dark={dark || undefined} data-phone={phone || undefined} style={{ zoom }}>
        <div className="person"><Face cfg={cfg} profile={profile} /><div><strong dir="auto">{cfg.name}</strong><span>{login}</span></div></div>
        <div className="readme">
          <p className="file">{login} / <b>README.md</b></p>
          {cfg.panels.map((panel, i) => <Spot key={keys[i]} id={keys[i]} cfg={cfg} panel={panel} profile={profile} base={base} phone={phone} chosen={chosen === keys[i]} onChoose={onChoose} />)}
          {!cfg.panels.length && <p className="blank">Your README is empty. Add a panel on the left.</p>}
        </div>
      </div>
    </div>
  )
}
