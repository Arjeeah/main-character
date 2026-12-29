/** A small ZIP writer. Files are stored as they are, so no extra code is needed in the browser. */
export interface OutFile { path: string; data: string | Uint8Array }

const TABLE = Uint32Array.from({ length: 256 }, (_, i) => { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
export function crc32(data: Uint8Array): number {
  let c = 0xffffffff
  for (let i = 0; i < data.length; i++) c = TABLE[(c ^ data[i]) & 255] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

export function zip(files: OutFile[], date = new Date()): Uint8Array<ArrayBuffer> {
  const text = new TextEncoder(), time = (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1), day = (Math.max(0, date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate()
  const items = files.map(f => { const data = typeof f.data === 'string' ? text.encode(f.data) : f.data; return { name: text.encode(f.path), data, crc: crc32(data), at: 0 } })
  const size = items.reduce((t, f) => t + 76 + f.name.length * 2 + f.data.length, 22), out = new Uint8Array(size), view = new DataView(out.buffer)
  let at = 0
  const put = (values: [2 | 4, number][]) => { for (const [bytes, v] of values) { if (bytes === 2) view.setUint16(at, v, true); else view.setUint32(at, v, true); at += bytes } }
  const add = (data: Uint8Array) => { out.set(data, at); at += data.length }
  // 0x0800 says: names are UTF-8.
  const shared = (f: typeof items[number]): [2 | 4, number][] => [[2, 20], [2, 0x0800], [2, 0], [2, time], [2, day], [4, f.crc], [4, f.data.length], [4, f.data.length], [2, f.name.length], [2, 0]]
  for (const f of items) { f.at = at; put([[4, 0x04034b50], ...shared(f)]); add(f.name); add(f.data) }
  const start = at
  for (const f of items) { put([[4, 0x02014b50], [2, 20], ...shared(f), [2, 0], [2, 0], [2, 0], [4, 0], [4, f.at]]); add(f.name) }
  put([[4, 0x06054b50], [2, 0], [2, 0], [2, items.length], [2, items.length], [4, at - start], [4, start], [2, 0]])
  return out
}
