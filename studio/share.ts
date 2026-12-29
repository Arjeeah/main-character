/** The way from your character to the library: a pull request with one file. */
import { characterFile, HOME, type Character } from '../src/index.ts'

/** Much longer addresses are refused by GitHub. */
const LONGEST = 7000

export const placeFor = (id: string): string => `characters/${id}.json`
/** The page on GitHub for a new file. With `filled`, the file is already in it. */
export function sendPage(c: Character): { url: string; filled: boolean } {
  const page = `${HOME}/new/main?filename=${encodeURIComponent(placeFor(c.id))}`, all = `${page}&value=${encodeURIComponent(characterFile(c))}`
  return all.length <= LONGEST ? { url: all, filled: true } : { url: page, filled: false }
}
