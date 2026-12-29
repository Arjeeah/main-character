/** Small pieces every screen uses. */
import { useEffect, useId, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'

const PATHS = {
  undo: 'M8 5 3.5 9.5 8 14M4 9.5h10a5.5 5.5 0 0 1 0 11h-3', dice: 'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1M8.5 8.5v.01M15.5 8.5v.01M12 12v.01M8.5 15.5v.01M15.5 15.5v.01',
  up: 'M12 19V5M6 11l6-6 6 6', down: 'M12 5v14M6 13l6 6 6-6', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5', plus: 'M12 5v14M5 12h14', close: 'M6 6l12 12M18 6 6 18',
  download: 'M12 4v11M7 11l5 5 5-5M5 20h14', copy: 'M9 9h10v11H9zM5 15V4h10', check: 'M5 13l4.5 4.5L19 7', out: 'M14 5h5v5M19 5l-8 8M11 6H5v13h13v-6', next: 'M5 12h14M13 6l6 6-6 6',
  phone: 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1M11 18h2', desktop: 'M4 5h16v11H4zM9 20h6M12 16v4', folder: 'M4 6h6l2 2h8v11H4z', edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5', moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5',
  grip: 'M9 6v.01M15 6v.01M9 12v.01M15 12v.01M9 18v.01M15 18v.01', alert: 'M12 4 3 19h18zM12 10v4M12 16.5v.01', eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5',
  pen: 'M4 20c1-4 2-6 4-8l8-8 4 4-8 8c-2 2-4 3-8 4M14 6l4 4', dots: 'M5 16.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4M9 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4M18 8.500a2 2 0 1 0 0 4 2 2 0 0 0 0-4M5.700 16.600 8.300 8M10.900 6.800l5.300 2.800M16.900 12.200 7 17.700', upload: 'M12 16V5M7 9.500l5-5 5 5M5 20h14', join: 'M4 4h10v10H4zM10 10h10v10H10z', hand: 'M12 3v18M3 12h18M12 3 9 6M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3', shapes: 'M8 3.500 13 12H3zM17 13.500a3.700 3.700 0 1 0 0 7.400 3.700 3.700 0 0 0 0-7.400M4 15h6v6H4zM15 4h6v6h-6z',
  merge: 'M6 8.500v7M6 4a2.200 2.200 0 1 0 0 4.500A2.200 2.200 0 0 0 6 4M6 15.500A2.200 2.200 0 1 0 6 20a2.200 2.200 0 0 0 0-4.500M18 15.500a2.200 2.200 0 1 0 0 4.500 2.200 2.200 0 0 0 0-4.500M18 15.500V9.500a3 3 0 0 0-3-3h-3.500M14 4l-2.500 2.500L14 9', whole: 'M12 3a2.700 2.700 0 1 0 0 5.400A2.700 2.700 0 0 0 12 3M6 12c2-1.700 4-2.300 6-2.300s4 .6 6 2.300M9 11v10M15 11v10M12 15.500V21',
  who: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4.500 20.500c.6-4 3.400-6 7.500-6s6.900 2 7.500 6', face: 'M12 3.500c-4.500 0-6.500 3-6.500 7 0 5 3 10 6.500 10s6.500-5 6.500-10c0-4-2-7-6.500-7M9.300 10.500v.01M14.700 10.500v.01M10 15.300q2 1.400 4 0', mouth: 'M3.500 11C7 8.700 9.500 8.200 12 9.700c2.500-1.500 5-1 8.500 1.300-2.500 4.700-5 6.800-8.500 6.800S6 15.700 3.500 11M3.500 11c5 2.400 12 2.400 17 0', hair: 'M5.500 13C5 7 8 3.500 13 3.500c4 0 6.500 3 6 8.500M5.500 13c1.500-1 2.500-2.500 3-4.500 2.500 2 6 2.500 10.500 3.500M7 13v2.500c0 3 2.500 5 5 5s5-2 5-5v-3',
  hat: 'M3 16.500c5 3 13 3 18 0M6 16.500V10c0-3 2.500-5.500 6-5.500S18 7 18 10v6.500M6 12.700q6 2.600 12 0', clothes: 'M8.500 4 3.500 7l2 4.500 2-1V20h9v-9.500l2 1 2-4.500-5-3c-.5 1.500-1.800 2.300-3.500 2.300S9 5.500 8.500 4', arms: 'M8 13V6.500a1.500 1.500 0 0 1 3 0V11M11 10.500V5a1.500 1.500 0 0 1 3 0v6M14 11V6.500a1.500 1.500 0 0 1 3 0V14c0 4-2 6.500-5.500 6.500-3 0-4.500-1.500-6-4.500L4 13.200c-.7-1.500 1.200-2.500 2.200-1.300L8 14', magic: 'M4.500 19.500 14 10M12.500 8.500l3 3M17 3v3.400M15.300 4.700h3.400M20 9.500v2.600M18.700 10.800h2.600M8 4v3.400M6.300 5.700h3.400', light: 'M9 17.500h6M10 20.500h4M8.500 14.500C6.800 13.200 6 11.600 6 9.800 6 6.500 8.700 4 12 4s6 2.500 6 5.800c0 1.800-.8 3.400-2.500 4.700-.4.400-.5 1-.5 1.500H9c0-.5-.1-1.100-.5-1.500',
} as const
export type IconName = keyof typeof PATHS
export const Icon = ({ name }: { name: IconName }) => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name]} /></svg>

/** A picture made by the library, shown the way GitHub shows it: as a plain image. */
export const url = (svg: string): string => `data:image/svg+xml,${encodeURIComponent(svg)}`

/** A button that is only an icon still says what it does. */
export const IconButton = ({ icon, label, ...rest }: { icon: IconName; label: string } & ButtonHTMLAttributes<HTMLButtonElement>) =>
  <button type="button" className="icon-button" aria-label={label} title={label} {...rest}><Icon name={icon} /></button>

interface FieldProps { label: string; value: string; onChange: (v: string) => void; max?: number; hint?: ReactNode; placeholder?: string; area?: number; type?: string; invalid?: string }
export function Field({ label, value, onChange, max, hint, placeholder, area, type = 'text', invalid }: FieldProps) {
  const id = useId(), note = invalid || hint, shared = { id, value, maxLength: max, placeholder, dir: 'auto' as const, 'aria-describedby': note ? `${id}-note` : undefined, 'aria-invalid': invalid ? true : undefined }
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {area ? <textarea {...shared} rows={area} onChange={e => onChange(e.target.value)} /> : <input {...shared} type={type} onChange={e => onChange(e.target.value)} />}
      {note && <p id={`${id}-note`} className={invalid ? 'note bad' : 'note'}>{invalid && <Icon name="alert" />}{note}</p>}
    </div>
  )
}

export interface Choice<T extends string> { id: T; name: string; icon?: IconName; picture?: ReactNode }
/** One of a few. Built on real radio buttons, so the arrow keys work. Two lists with the same `group` are one choice. */
export function Pick<T extends string>({ label, value, options, onChange, look = 'chips', hidden = false, group, before }: { label: string; value: T; options: Choice<T>[]; onChange: (v: T) => void; look?: 'chips' | 'tabs' | 'thumbs' | 'icons' | 'cast' | 'strips' | 'rail'; hidden?: boolean; group?: string; before?: ReactNode }) {
  const own = useId(), name = group ?? own
  return (
    <fieldset className={`pick ${look}`}>
      <legend className={hidden ? 'sr' : undefined}>{label}</legend>
      {before}
      {options.map(o => (
        <label key={o.id} title={look === 'icons' ? o.name : undefined}>
          <input type="radio" name={name} value={o.id} checked={o.id === value} onChange={() => onChange(o.id)} />
          <span className="face">{o.picture}{o.icon && <Icon name={o.icon} />}<span className={look === 'icons' ? 'sr' : 'text'}>{o.name}</span></span>
        </label>
      ))}
    </fieldset>
  )
}

/** A number you can pull. `normal` is the one it had at first: a small button brings it back. */
export function Slider({ label, value, min, max, step = 1, unit = '', normal, onChange }: { label: string; value: number; min: number; max: number; step?: number; unit?: string; normal?: number; onChange: (v: number) => void }) {
  const id = useId()
  return (
    <div className="slide">
      <span><label htmlFor={id}>{label}</label><output htmlFor={id}>{value}{unit}</output>{normal !== undefined && <button type="button" className="again" aria-label={`${label}: back to normal`} title="Back to normal" disabled={value === normal} onClick={() => onChange(normal)}><Icon name="undo" /></button>}</span>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} />
    </div>
  )
}

/** The same value a little later, when it rests. Many small pictures should not follow every step of a slider. */
export function useCalm<T>(value: T, ms = 160): T {
  const [calm, set] = useState(value)
  useEffect(() => { const t = setTimeout(() => set(value), ms); return () => clearTimeout(t) }, [value, ms])
  return calm
}
