/** Manga: black ink, printed dots, speed lines, and one color. */
import dela from '../../letters/dela.json' with { type: 'json' }
import comicLetters from '../../letters/comic.json' with { type: 'json' }
import lalezar from '../../letters/lalezar.json' with { type: 'json' }
import baloo from '../../letters/baloo.json' with { type: 'json' }
import { addLetters } from '../../core/letter.ts'
import { addType, counted, num, type TypeDef } from '../../core/model.ts'
import { figure, heroes, INK, options } from './figure.ts'
import { panels } from './panels.ts'

addLetters('lalezar', lalezar); addLetters('baloo', baloo)
addLetters('dela', dela, 'lalezar'); addLetters('comic', comicLetters, 'baloo')

export const manga: TypeDef = {
  id: 'manga', name: 'Manga', pitch: 'Black ink, speed lines, one red sun.',
  palettes: [
    { id: 'weekly', name: 'Weekly magazine', c: { page: '#fcfbf6', paper: '#ffffff', ink: '#111012' } },
    { id: 'oldpaper', name: 'Old paper', c: { page: '#ecdfc2', paper: '#fbf4e2', ink: '#21170f' } },
    { id: 'flashback', name: 'Flashback', c: { page: '#111012', paper: '#ffffff', ink: '#111012', line: '#111012' } },
    { id: 'blueink', name: 'Blue ink', c: { page: '#eef3ff', paper: '#ffffff', ink: '#16296e' } },
    { id: 'pinkpages', name: 'Pink pages', c: { page: '#ffe3ea', paper: '#fff7f9', ink: '#5a1533' } },
  ],
  paints: [{ id: 'page', name: 'Page' }, { id: 'paper', name: 'Panels', on: INK, least: 10 }, { id: 'ink', name: 'Ink', on: '#ffffff', least: 9 }],
  heroes, options, figure, panels,
  words: {
    en: {
      tagline: '', issue: 'Chapter', contributions: 'contribution in a year|contributions in a year',
      coverNote: s => (s.total ? 'Every line is one day.' : 'Every legend starts with one line.'),
      story: (p, s) => [p.bio || 'I build things for the web.', s.active > 20 ? `${num(s.active)} days?! Don't you ever sleep?` : 'A new challenger?!', s.active > 20 ? 'Not before the tests are green!' : 'Watch me!'],
      powers: 'Techniques', noPowers: 'My techniques? Still a secret.', gear: 'Equipment', year: 'The climb',
      yearNote: s => (s.total ? `Every top is a week. The highest one: ${num(s.bestWeek)}.` : 'Every mountain starts flat. Today is day one.'),
      score: {
        total: 'contribution this year|contributions this year',
        active: 'day of training|days of training',
        best: 'hit in one day|hits in one day',
        bestWeek: 'hit in one week|hits in one week',
        streak: 'day combo',
        longest: 'day: longest combo|days: longest combo',
        issue: 'chapter so far|chapters so far',
        years: 'year of story|years of story',
        followers: 'reader|readers',
        stars: 'star|stars',
      },
      shout: ['ドン!', 'バン!', 'ゴゴゴ'], project: 'Chapter', open: 'Read', outro: 'To be continued', outroNote: 'Next chapter: tomorrow.',
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    },
    ar: {
      tagline: '', issue: 'الفصل', contributions: 'مساهمة في سنة|مساهمات في سنة|مساهمة في سنة',
      coverNote: s => (s.total ? 'كل خط يوم واحد.' : 'كل أسطورة تبدأ بسطر واحد.'),
      story: (p, s) => [p.bio || 'أبني أشياء للويب.', s.active > 20 ? `${counted(s.active, 'يوم|أيام|يوما')}؟! ألا تنام أبدا؟` : 'منافس جديد؟!', s.active > 20 ? 'ليس قبل أن تنجح الاختبارات!' : 'راقبني!'],
      powers: 'التقنيات', noPowers: 'تقنياتي؟ ما زالت سرا.', gear: 'العدة', year: 'الصعود',
      yearNote: s => (s.total ? `كل قمة أسبوع. أعلاها: ${num(s.bestWeek)}.` : 'كل جبل يبدأ أرضا مستوية. اليوم هو اليوم الأول.'),
      score: {
        total: 'مساهمة هذه السنة|مساهمات هذه السنة|مساهمة هذه السنة',
        active: 'يوم تدريب|أيام تدريب|يوم تدريب',
        best: 'ضربة في يوم واحد|ضربات في يوم واحد|ضربة في يوم واحد',
        bestWeek: 'ضربة في أسبوع|ضربات في أسبوع|ضربة في أسبوع',
        streak: 'يوم متواصل|أيام متواصلة|يوما متواصلا',
        longest: 'يوم: أطول سلسلة|أيام: أطول سلسلة|يوما: أطول سلسلة',
        issue: 'فصل حتى الآن|فصول حتى الآن|فصلا حتى الآن',
        years: 'سنة من القصة|سنوات من القصة|سنة من القصة',
        followers: 'قارئ|قراء|قارئا',
        stars: 'نجمة|نجوم|نجمة',
      },
      shout: ['ドン!', 'バン!', 'ゴゴゴ'], project: 'الفصل', open: 'اقرأ', outro: 'يتبع', outroNote: 'الفصل القادم: غدا.',
      months: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
    },
  },
}
addType(manga)
