/** Characters that people sent in. The list comes from the files in `characters/`: run `npm run characters` after a change there. */
import list from './cast.json' with { type: 'json' }
import { cleanCharacter, type Character } from './character.ts'

let made: Character[] | undefined
export const cast = (): Character[] => (made ??= (list as { id: string }[]).map(c => cleanCharacter(c, c.id)))
