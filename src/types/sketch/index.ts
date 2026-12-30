/** Sketch: a rough pen, heavy black, printed dots, like the draft pages of a manga. One night on a ship that is as big as a city. */
import anton from '../../letters/anton.json' with { type: 'json' }
import comicLetters from '../../letters/comic.json' with { type: 'json' }
import dela from '../../letters/dela.json' with { type: 'json' }
import lalezar from '../../letters/lalezar.json' with { type: 'json' }
import baloo from '../../letters/baloo.json' with { type: 'json' }
import { addLetters } from '../../core/letter.ts'
import { addType, counted, num, type Ctx, type Hero, type Mood, type Option, type TypeDef } from '../../core/model.ts'
import { choice } from '../shared/parts.ts'
import { hero, panels } from './panels.ts'

addLetters('lalezar', lalezar); addLetters('baloo', baloo)
addLetters('anton', anton, 'lalezar'); addLetters('dela', dela, 'lalezar'); addLetters('comic', comicLetters, 'baloo')

const INK = '#111012'

/** Black and white only, so the choices are about ink: what is filled, and what is left as paper. */
const options = (): Option[] => [
  choice('hair', 'Hair', 'black:Black white:White'), choice('eyes', 'Eyes', 'ringed:Wide_open dark:Dark'), choice('scar', 'Scar', 'brow:On_the_brow none:Nothing'),
  choice('scarf', 'Scarf', 'white:White black:Black'), choice('coat', 'Coat', 'black:Black white:White'),
]
const base = { hair: 'black', eyes: 'ringed', scar: 'none', scarf: 'white', coat: 'black' }
const heroes: Hero[] = [
  { id: 'inspector', name: 'The Inspector', ar: 'المفتش', role: 'Finds every bug on the ship', line: 'Found you.', look: { ...base, scar: 'brow' } },
  { id: 'navigator', name: 'The Navigator', ar: 'الملاح', role: 'Reads the logs like a sea chart', line: 'Two more commits, then land.', look: { ...base, hair: 'white', eyes: 'dark', scarf: 'black' } },
  { id: 'stowaway', name: 'The Stowaway', ar: 'المتسلل', role: 'Came on board with one pull request', line: 'Nobody saw me merge.', look: { ...base, eyes: 'dark', scarf: 'black', coat: 'white' } },
  { id: 'captain', name: 'The Captain', ar: 'القبطان', role: 'Keeps main green in every storm', line: 'Hold the course.', look: { ...base, hair: 'white', scar: 'brow', coat: 'white' } },
  { id: 'lookout', name: 'The Lookout', ar: 'المراقب', role: 'Sees the failing test first', line: 'Bug ahead!', look: { ...base, coat: 'white' } },
  { id: 'engineer', name: 'The Engineer', ar: 'المهندس', role: 'Keeps the engine room running', line: 'It runs. Do not touch it.', look: { ...base, hair: 'white', eyes: 'dark', scar: 'brow' } },
]

export const sketch: TypeDef = {
  id: 'sketch', name: 'Sketch', pitch: 'A rough pen, heavy black, a ship at night.',
  palettes: [
    { id: 'page', name: 'Magazine page', c: { page: '#ffffff', paper: '#ffffff', ink: INK } },
    { id: 'night', name: 'Night', c: { page: INK, paper: '#ffffff', ink: INK, line: '#ffffff' } },
  ],
  paints: [{ id: 'page', name: 'Page' }, { id: 'paper', name: 'Panels', on: INK, least: 10 }, { id: 'ink', name: 'Ink', on: '#ffffff', least: 9 }],
  heroes, options,
  figure: (c: Ctx, mood: Mood = 'cool') => hero(c, mood === 'fired' ? 'shadow' : 'calm'),
  panels,
  words: {
    en: {
      tagline: '', issue: 'Chapter', contributions: 'contribution in a year|contributions in a year',
      coverNote: s => (s.total ? 'Every line behind him is one day.' : 'Every voyage starts with one line.'),
      story: (p, s) => [p.bio || 'I build things for the web.', s.active > 20 ? `A bug is hiding on this ship. ${num(s.active)} days, and the search never stops?!` : 'Somebody new came on board.', 'Found you.'],
      powers: 'Abilities', noPowers: 'My abilities? Not in the book yet.', gear: 'The book', year: 'The voyage',
      yearNote: s => (s.total ? `Every wave is a week. The highest one: ${num(s.bestWeek)}.` : 'A calm sea. The voyage starts today.'),
      score: {
        total: 'contribution this year|contributions this year',
        active: 'day on watch|days on watch',
        best: 'in one day',
        bestWeek: 'in one week',
        streak: 'day in a row|days in a row',
        longest: 'day: longest run|days: longest run',
        issue: 'chapter so far|chapters so far',
        years: 'year at sea|years at sea',
        followers: 'follower|followers',
        stars: 'star|stars',
      },
      shout: ['ゴゴゴ', 'ドン', 'ザッ'], project: 'Ability', open: 'Read', outro: 'To be continued', outroNote: 'The ship sails again tomorrow.',
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    },
    ar: {
      tagline: '', issue: 'الفصل', contributions: 'مساهمة في سنة|مساهمات في سنة|مساهمة في سنة',
      coverNote: s => (s.total ? 'كل خط خلفه يوم واحد.' : 'كل رحلة تبدأ بسطر واحد.'),
      story: (p, s) => [p.bio || 'أبني أشياء للويب.', s.active > 20 ? `حشرة تختبئ على هذه السفينة. ${counted(s.active, 'يوم|أيام|يوما')} والبحث لا يتوقف؟!` : 'صعد شخص جديد إلى السفينة.', 'وجدتك.'],
      powers: 'القدرات', noPowers: 'قدراتي؟ لم تكتب في الكتاب بعد.', gear: 'الكتاب', year: 'الرحلة',
      yearNote: s => (s.total ? `كل موجة أسبوع. أعلاها: ${num(s.bestWeek)}.` : 'بحر هادئ. الرحلة تبدأ اليوم.'),
      score: {
        total: 'مساهمة هذه السنة|مساهمات هذه السنة|مساهمة هذه السنة',
        active: 'يوم حراسة|أيام حراسة|يوم حراسة',
        best: 'في يوم واحد',
        bestWeek: 'في أسبوع واحد',
        streak: 'يوم متواصل|أيام متواصلة|يوما متواصلا',
        longest: 'يوم: أطول سلسلة|أيام: أطول سلسلة|يوما: أطول سلسلة',
        issue: 'فصل حتى الآن|فصول حتى الآن|فصلا حتى الآن',
        years: 'سنة في البحر|سنوات في البحر|سنة في البحر',
        followers: 'متابع|متابعين|متابعا',
        stars: 'نجمة|نجوم|نجمة',
      },
      shout: ['ゴゴゴ', 'ドン', 'ザッ'], project: 'القدرة', open: 'اقرأ', outro: 'يتبع', outroNote: 'السفينة تبحر من جديد غدا.',
      months: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
    },
  },
}
addType(sketch)
