/** Turns anything that comes in into something safe to work with. */
export const text = (v: unknown, max: number): string => (typeof v === 'string' ? v.replace(/[^\S\n]+/g, ' ').trim().slice(0, max) : '')
export const list = (v: unknown): any[] => (Array.isArray(v) ? v : [])
export const object = (v: unknown): Record<string, any> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, any>) : {})

/** GitHub logins: letters, numbers and dashes. Some old names have two dashes in a row or one at the end. Returns an empty string when it cannot be one. */
export const cleanLogin = (v: unknown): string => { const s = text(v, 60).replace(/^@|^https?:\/\/(www\.)?github\.com\//i, '').replace(/\/.*$/, ''); return /^[a-z\d][a-z\d-]{0,38}$/i.test(s) ? s : '' }
