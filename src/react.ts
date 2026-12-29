/** React components for your own site: the same pictures, drawn in the browser or on the server. */
import { createElement, useMemo, type ImgHTMLAttributes, type ReactElement } from 'react'
import { heroName } from './core/draw.ts'
import { cleanConfig, drawHero, drawPanel, sampleProfile, type Config, type Mood, type Panel as PanelSettings, type Profile } from './index.ts'

type Look = Partial<Omit<Config, 'version' | 'panels'>>
type Img = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'>
const url = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`

/** One panel, for example `<Panel settings={{ type: "anime", hero: "mage" }} panel={{ kind: "year" }} profile={me} />`. */
export function Panel({ settings, panel, profile, phone = false, ...img }: { settings: Look; panel: Omit<PanelSettings, 'id'>; profile?: Profile; phone?: boolean } & Img): ReactElement {
  const key = JSON.stringify([settings, panel])
  const pictures = useMemo(() => { const p = profile ?? sampleProfile(), cfg = cleanConfig({ ...settings, panels: [panel] }, p); return cfg.panels.flatMap(x => drawPanel(cfg, x, p)) }, [key, profile])
  return createElement('span', { style: { display: 'contents' } }, ...pictures.map(x => {
    const file = phone && x.phone ? x.phone : x.wide, image = createElement('img', { key: x.name, ...img, src: url(file.svg), alt: x.alt, width: img.width ?? file.w, height: img.width ? undefined : file.h, style: { maxWidth: '100%', height: 'auto', ...img.style } })
    return x.url ? createElement('a', { key: x.name, href: x.url }, image) : image
  }))
}

/** Only the character. */
export function Hero({ settings, profile, mood = 'cool', ...img }: { settings: Look; profile?: Profile; mood?: Mood } & Img): ReactElement {
  const key = JSON.stringify(settings)
  const [src, alt] = useMemo(() => { const p = profile ?? sampleProfile(), cfg = cleanConfig(settings, p); return [url(drawHero(cfg, p, mood)), heroName(cfg)] }, [key, profile, mood])
  return createElement('img', { ...img, src, alt })
}
