/** Anime: painted skies, soft light, and a story that goes on tomorrow. */
import mincho from '../../letters/mincho.json' with { type: 'json' }
import maru from '../../letters/maru.json' with { type: 'json' }
import lalezar from '../../letters/lalezar.json' with { type: 'json' }
import baloo from '../../letters/baloo.json' with { type: 'json' }
import { addLetters } from '../../core/letter.ts'
import { shade, tint } from '../../core/color.ts'
import { addType, counted, num, type TypeDef } from '../../core/model.ts'
import { figure, heroes, options } from './figure.ts'
import { panels } from './panels.ts'

addLetters('lalezar', lalezar); addLetters('baloo', baloo)
addLetters('mincho', mincho, 'lalezar'); addLetters('maru', maru, 'baloo')

const night = { n1: '#0b1033', n2: '#27337a', n3: '#7a6cc4' }
export const anime: TypeDef = {
  id: 'anime', name: 'Anime', pitch: 'Painted skies and bright eyes.',
  palettes: [
    { id: 'golden', name: 'Golden hour', c: { sky1: '#3d57b0', sky2: '#ee8a70', sky3: '#ffd48c', cloud: '#fff1df', shade: '#f0a58f', land: '#33294f', land2: '#6a4d7c', sun: '#fff3c9', petal: '#ffd9c0', panel: '#211a3c', deep: '#1a1433', ink: '#0f0b22', accent: '#ff9a62', gold: '#ffd873', ...night } },
    { id: 'summer', name: 'Summer noon', c: { sky1: '#1c6fd0', sky2: '#57b1f0', sky3: '#d5f1ff', cloud: '#ffffff', shade: '#b4d9f4', land: '#1f5f52', land2: '#4d9c86', sun: '#ffffff', petal: '#ffffff', panel: '#0f3157', deep: '#0b2747', ink: '#071a30', accent: '#ffc043', gold: '#ffe27a', ...night } },
    { id: 'night', name: 'Blue night', c: { sky1: '#0a0f30', sky2: '#26337a', sky3: '#7b6fca', cloud: '#a9aee6', shade: '#5a60ad', land: '#070a1e', land2: '#1a2050', sun: '#fff6da', petal: '#c5d6ff', panel: '#0c1130', deep: '#070a20', ink: '#04061a', accent: '#86b8ff', gold: '#ffe394', ...night } },
    { id: 'spring', name: 'Spring petals', c: { sky1: '#6aa5e8', sky2: '#bcd2f7', sky3: '#ffe2ec', cloud: '#ffffff', shade: '#e7c6dc', land: '#6d5c9c', land2: '#ab93c8', sun: '#fffdf2', petal: '#ff9fbe', panel: '#41264f', deep: '#331c42', ink: '#1f0f2b', accent: '#ff9dbb', gold: '#ffe08a', n1: '#1c1440', n2: '#4a3a86', n3: '#c08ac8' } },
    { id: 'neon', name: 'Neon rain', c: { sky1: '#130a2d', sky2: '#4a1a72', sky3: '#dc4696', cloud: '#7a3aa6', shade: '#3a1866', land: '#0b0519', land2: '#241046', sun: '#ff7cc0', petal: '#69f0ff', panel: '#11082a', deep: '#0b0420', ink: '#06020f', accent: '#35e4e0', gold: '#ffe66b', n1: '#0d0524', n2: '#3a1464', n3: '#c43f97' } },
  ],
  paints: [
    { id: 'sky1', name: 'Sky, top' }, { id: 'sky2', name: 'Sky, middle' }, { id: 'sky3', name: 'Horizon' }, { id: 'cloud', name: 'Clouds', also: v => ({ shade: shade(v, 0.22) }) }, { id: 'sun', name: 'Sun' }, { id: 'petal', name: 'Petals' },
    { id: 'land', name: 'City', also: v => ({ land2: tint(v, 0.24) }) }, { id: 'n2', name: 'Night sky', on: '#ffffff', also: v => ({ n1: shade(v, 0.6), n3: tint(v, 0.34) }) },
    { id: 'panel', name: 'Windows', on: '#ffffff', least: 9, also: v => ({ deep: shade(v, 0.42), ink: shade(v, 0.66) }) }, { id: 'accent', name: 'Bars', on: 'panel' }, { id: 'gold', name: 'Numbers', on: 'panel' },
  ],
  heroes, options, figure, panels,
  words: {
    en: {
      tagline: '', issue: 'Episode', contributions: 'contribution|contributions',
      coverNote: s => (s.total ? 'One year. Every petal is a day.' : 'The first petal falls with the first commit.'),
      story: (p, s) => [p.bio || 'I build things for the web.', p.place ? `I live in ${p.place}, and I write code until the sun comes up.` : 'I write code until the sun comes up.', s.streak > 1 ? `Day ${num(s.streak)} in a row. Shall we continue?` : 'Shall we begin?'],
      powers: 'Status', noPowers: 'Skills are still loading...', gear: 'Items', year: 'A year of stars',
      yearNote: s => (s.total ? `Every star is a day. The shooting star is the best one: ${counted(s.best.count, 'contribution|contributions')}.` : 'The sky is waiting for its first star.'),
      score: {
        total: 'contribution this year|contributions this year',
        active: 'day of work|days of work',
        best: 'on the best day',
        bestWeek: 'in the best week',
        streak: 'day in a row|days in a row',
        longest: 'day: the longest run|days: the longest run',
        issue: 'episode so far|episodes so far',
        years: 'season|seasons',
        followers: 'fan|fans',
        stars: 'star|stars',
      },
      shout: [], project: 'EP', open: 'Watch', outro: 'Next episode', outroNote: 'A new day, a new commit. See you tomorrow!',
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    },
    ar: {
      tagline: '', issue: 'الحلقة', contributions: 'مساهمة|مساهمات|مساهمة',
      coverNote: s => (s.total ? 'سنة واحدة. كل بتلة يوم.' : 'تسقط أول بتلة مع أول مساهمة.'),
      story: (p, s) => [p.bio || 'أبني أشياء للويب.', p.place ? `أعيش في ${p.place}، وأكتب الشيفرة حتى تشرق الشمس.` : 'أكتب الشيفرة حتى تشرق الشمس.', s.streak > 1 ? `${counted(s.streak, 'يوم|أيام|يوما')} على التوالي. هل نكمل؟` : 'هل نبدأ؟'],
      powers: 'الحالة', noPowers: 'المهارات قيد التحميل...', gear: 'الأدوات', year: 'سنة من النجوم',
      yearNote: s => (s.total ? `كل نجمة يوم. الشهاب هو أفضل يوم: ${counted(s.best.count, 'مساهمة|مساهمات|مساهمة')}.` : 'السماء تنتظر أول نجمة.'),
      score: {
        total: 'مساهمة هذه السنة|مساهمات هذه السنة|مساهمة هذه السنة',
        active: 'يوم عمل|أيام عمل|يوم عمل',
        best: 'في أفضل يوم',
        bestWeek: 'في أفضل أسبوع',
        streak: 'يوم على التوالي|أيام على التوالي|يوما على التوالي',
        longest: 'يوم: أطول سلسلة|أيام: أطول سلسلة|يوما: أطول سلسلة',
        issue: 'حلقة حتى الآن|حلقات حتى الآن|حلقة حتى الآن',
        years: 'موسم|مواسم|موسما',
        followers: 'معجب|معجبين|معجبا',
        stars: 'نجمة|نجوم|نجمة',
      },
      shout: [], project: 'حلقة', open: 'شاهد', outro: 'الحلقة القادمة', outroNote: 'يوم جديد، مساهمة جديدة. نراك غدا!',
      months: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
    },
  },
}
addType(anime)
