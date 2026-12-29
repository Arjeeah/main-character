/**
 * Turns open-licence fonts into plain shapes: src/letters/<name>.json
 *
 * GitHub shows README pictures in a sealed box: no web fonts load. So the
 * library draws its letters instead. Run `npm run letters` after changing FONTS.
 */
import fs from 'node:fs'
import path from 'node:path'
import opentype from 'opentype.js'
import wawoff2 from 'wawoff2'

const ROOT = path.resolve(import.meta.dirname, '..')
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => String.fromCodePoint(a + i)).join('')

const LATIN = range(0x20, 0x7e) + 'ıŒœ’‘“”–—…•·°£€©¡¿«»' + range(0xc0, 0xd6) + range(0xd8, 0xf6) + range(0xf8, 0xff)
const LATIN_EXT = 'ĀāĂăĄąĆćČčĎďĐđĒēĖėĘęĚěĞğĢģĪīĮįİĶķĹĺĻļĽľŁłŃńŅņŇňŌōŐőŔŕŘřŚśŞşŠšŢţŤťŪūŮůŰűŲųŹźŻżŽžȘșȚț'
const KANA = range(0x3041, 0x3093) + range(0x30a1, 0x30f6) + 'ー・！？'
const KANJI = '第話頂次回予告夜星空力技巻主役完続今日明'
const DUAL = 'بتثجحخسشصضطظعغفقكلمنهيئپچگکی', RIGHT = 'اأإآدذرزوؤةىژ', ALONE = 'ء'
const ARABIC_PLAIN = '٠١٢٣٤٥٦٧٨٩،؛؟ـ'

interface Font { id: string; pkg: string; weight: number; sets: ('latin' | 'latin-ext' | 'japanese' | 'arabic')[]; extra?: string }
const FONTS: Font[] = [
  { id: 'anton', pkg: 'anton', weight: 400, sets: ['latin', 'latin-ext'] },
  { id: 'bangers', pkg: 'bangers', weight: 400, sets: ['latin', 'latin-ext'] },
  { id: 'kalam', pkg: 'kalam', weight: 700, sets: ['latin', 'latin-ext'] },
  { id: 'comic', pkg: 'comic-neue', weight: 700, sets: ['latin'] },
  { id: 'dela', pkg: 'dela-gothic-one', weight: 400, sets: ['latin', 'japanese'] },
  { id: 'mincho', pkg: 'shippori-mincho-b1', weight: 800, sets: ['latin', 'latin-ext', 'japanese'] },
  { id: 'maru', pkg: 'zen-maru-gothic', weight: 700, sets: ['latin', 'latin-ext', 'japanese'] },
  { id: 'bubble', pkg: 'titan-one', weight: 400, sets: ['latin', 'latin-ext'] },
  { id: 'grand', pkg: 'grandstander', weight: 700, sets: ['latin', 'latin-ext'] },
  { id: 'lalezar', pkg: 'lalezar', weight: 400, sets: ['arabic'] },
  { id: 'baloo', pkg: 'baloo-bhaijaan-2', weight: 700, sets: ['arabic'] },
]

/** Short path text: whole numbers, no needless spaces. */
function squeeze(commands: any[]): string {
  let out = ''
  const put = (letter: string, ...v: number[]) => {
    out += letter + v.map((x, i) => { const r = Math.round(x); return (i && r >= 0 ? ' ' : '') + (Object.is(r, -0) ? 0 : r) }).join('')
  }
  for (const c of commands) {
    if (c.type === 'M' || c.type === 'L') put(c.type, c.x, c.y)
    else if (c.type === 'Q') put('Q', c.x1, c.y1, c.x, c.y)
    else if (c.type === 'C') put('C', c.x1, c.y1, c.x2, c.y2, c.x, c.y)
    else out += 'Z'
  }
  return out
}

async function open(pkg: string, set: string, weight: number) {
  const file = path.join(ROOT, 'node_modules/@fontsource', pkg, 'files', `${pkg}-${set}-${weight}-normal.woff2`)
  if (!fs.existsSync(file)) return null
  // The decoder reuses one block of memory, so copy the bytes out before the next font.
  const raw = Uint8Array.from(await wawoff2.decompress(fs.readFileSync(file)))
  return opentype.parse(raw.buffer)
}

const report: string[] = []
for (const { id, pkg, weight, sets } of FONTS) {
  const g: Record<string, [number, string]> = {}
  const k: Record<string, number> = {}
  const missing: string[] = []
  let cap = 700
  for (const set of sets) {
    const font: any = await open(pkg, set, weight)
    if (!font) { missing.push(`[${set} file]`); continue }
    const scale = 1000 / font.unitsPerEm
    const take = (key: string, glyph: any) => { g[key] = [Math.round(glyph.advanceWidth * scale), squeeze(glyph.getPath(0, 0, 1000).commands)] }
    if (set === 'arabic') {
      const shape = (text: string) => font.stringToGlyphs(text) as any[]
      const pick = (key: string, text: string, at: number, count: number) => {
        const list = shape(text)
        if (list.length !== count || !list[at]?.index) missing.push(key)
        else take(key, list[at])
      }
      for (const c of ARABIC_PLAIN + ALONE) pick(c, c, 0, 1)
      // Forms: 0 alone, 1 start of a word, 2 middle, 3 end.
      for (const c of DUAL) { pick(c + 0, c, 0, 1); pick(c + 1, c + 'ـ', 1, 2); pick(c + 2, 'ـ' + c + 'ـ', 1, 3); pick(c + 3, 'ـ' + c, 0, 2) }
      for (const c of RIGHT) { pick(c + 0, c, 0, 1); pick(c + 3, 'ـ' + c, 0, 2) }
      for (const c of 'اأإآ') { pick('ل' + c + 0, 'ل' + c, 0, 1); pick('ل' + c + 3, 'ـل' + c, 0, 2) }
      cap = Math.round(-shape('ا')[0].getPath(0, 0, 1000).getBoundingBox().y1)
      continue
    }
    const wanted = set === 'latin' ? LATIN : set === 'latin-ext' ? LATIN_EXT : KANA + KANJI
    for (const c of wanted) {
      const glyph = font.charToGlyph(c)
      if (glyph?.index) take(c, glyph)
      else missing.push(c)
    }
    if (set === 'latin') {
      cap = Math.round(-font.charToGlyph('H').getPath(0, 0, 1000).getBoundingBox().y1)
      const basic = [...range(0x21, 0x7e)].map(c => [c, font.charToGlyph(c)] as const).filter(([, x]) => x?.index)
      for (const [a, ga] of basic) for (const [b, gb] of basic) {
        const v = Math.round((font.getKerningValue(ga, gb) || 0) * scale)
        if (Math.abs(v) >= 8) k[a + b] = v
      }
    }
  }
  const licence = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules/@fontsource', pkg, 'package.json'), 'utf8')).license
  const text = JSON.stringify({ from: pkg, licence, cap, g, k })
  fs.writeFileSync(path.join(ROOT, 'src/letters', `${id}.json`), text)
  report.push(`${id.padEnd(8)} ${String(Object.keys(g).length).padStart(4)} glyphs ${String(Object.keys(k).length).padStart(5)} kerns ${(text.length / 1024).toFixed(0).padStart(4)} KB cap ${cap} ${licence}${missing.length ? ' missing: ' + missing.join('') : ''}`)
}
console.log(report.sort().join('\n'))
