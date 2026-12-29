/** Comic: bold ink, printed dots, loud words. */
import anton from '../../letters/anton.json' with { type: 'json' }
import bangers from '../../letters/bangers.json' with { type: 'json' }
import kalam from '../../letters/kalam.json' with { type: 'json' }
import lalezar from '../../letters/lalezar.json' with { type: 'json' }
import baloo from '../../letters/baloo.json' with { type: 'json' }
import { addLetters } from '../../core/letter.ts'
import { shade, tint } from '../../core/color.ts'
import { addType, counted, num, type TypeDef } from '../../core/model.ts'
import { figure, heroes, INK, options } from './figure.ts'
import { panels } from './panels.ts'

addLetters('lalezar', lalezar); addLetters('baloo', baloo)
addLetters('anton', anton, 'lalezar'); addLetters('bangers', bangers, 'lalezar'); addLetters('kalam', kalam, 'baloo')

export const comic: TypeDef = {
  id: 'comic', name: 'Comic', pitch: 'Bold ink, loud colors, POW.',
  palettes: [
    { id: 'sunday', name: 'Sunday page', c: { bg: '#ffd12e', beam: '#ffe57e', dot: '#f7961e', paper: '#fff8e6', note: '#fff3a6', hot: '#e5352b', sun: '#ffd12e', cool: '#2bb3dd', dark: '#1d2a50', pop: '#5a3a99', leaf: '#93d343', pink: '#ff7ab8' } },
    { id: 'midnight', name: 'Midnight', c: { bg: '#24357a', beam: '#2f4496', dot: '#4c7ae6', paper: '#eef2ff', note: '#fff3a6', hot: '#ff3d57', sun: '#ffd84a', cool: '#1f8fc4', dark: '#0f1738', pop: '#4a2c94', leaf: '#54d6a0', pink: '#ff7ab8' } },
    { id: 'villain', name: 'Villain', c: { bg: '#6f3fc2', beam: '#8152d6', dot: '#4a2590', paper: '#f4efff', note: '#e6ff9e', hot: '#a4d62b', sun: '#d9f24b', cool: '#3b2a6b', dark: '#1f1240', pop: '#8e2f8a', leaf: '#4fc27a', pink: '#ff6fb0' } },
    { id: 'bubblegum', name: 'Bubblegum', c: { bg: '#ff8fc4', beam: '#ffabd3', dot: '#f0589f', paper: '#fff2f8', note: '#fff6b8', hot: '#2f5bea', sun: '#ffe04f', cool: '#35bfc9', dark: '#3b1f63', pop: '#7a4fd0', leaf: '#7fdc8c', pink: '#ff9f68' } },
    { id: 'noir', name: 'Noir', c: { bg: '#4a4327', beam: '#575031', dot: '#2f2b1a', paper: '#efe6c4', note: '#eedfa4', hot: '#d5322b', sun: '#f0c24b', cool: '#5d5836', dark: '#1a190f', pop: '#37331f', leaf: '#a99d5c', pink: '#8f2a22' } },
    { id: 'newsprint', name: 'Old newsprint', c: { bg: '#e6d3a8', beam: '#efe1c0', dot: '#cf7f4d', paper: '#f7efdc', note: '#f6ecca', hot: '#b8402f', sun: '#e3b34a', cool: '#5b8fa3', dark: '#2c3347', pop: '#6a5078', leaf: '#8ba35a', pink: '#d58a83' } },
  ],
  paints: [
    { id: 'bg', name: 'Cover', also: v => ({ beam: tint(v, 0.38), dot: shade(v, 0.26) }) }, { id: 'dot', name: 'Dots' }, { id: 'hot', name: 'Title' }, { id: 'sun', name: 'Boxes', on: INK, also: v => ({ note: tint(v, 0.6) }) },
    { id: 'cool', name: 'Story' }, { id: 'pop', name: 'Gear' }, { id: 'dark', name: 'Night' }, { id: 'leaf', name: 'Extra 1' }, { id: 'pink', name: 'Extra 2' },
  ],
  scenes: [{ id: 'sun', name: 'Sunbeams' }, { id: 'rain', name: 'Rainy night' }],
  heroes, options, figure, panels,
  words: {
    en: {
      tagline: '', issue: 'Issue', contributions: 'contribution|contributions',
      coverNote: (s, scene) => (s.total ? `In one year! Every ${scene === 'rain' ? 'drop' : 'dot'} is a day.` : 'Every hero starts at zero. Watch this page!'),
      story: (p, s) => [p.bio || 'I build things for the web.', p.place ? `Meanwhile, in ${p.place}...` : 'Meanwhile, late at night...', s.streak > 1 ? `Day ${num(s.streak)} without a break!` : 'No bug gets away!'],
      powers: 'Powers', noPowers: 'Secret powers. Coming soon!', gear: 'Gadgets', year: 'The city never sleeps',
      yearNote: s => (s.total ? `Every building is a week. Every lit floor is a day of work. Best week: ${num(s.bestWeek)}.` : 'Every building is a week. The first lights come on with the first commit.'),
      score: {
        total: 'contribution this year|contributions this year',
        active: 'day in action|days in action',
        best: 'in one day',
        bestWeek: 'in one week',
        streak: 'day without a break|days without a break',
        longest: 'day: my record|days: my record',
        issue: 'week on GitHub|weeks on GitHub',
        years: 'year on GitHub|years on GitHub',
        followers: 'follower|followers',
        stars: 'star|stars',
      },
      shout: ['Pow!', 'Zoom!', 'Boom!'], project: 'Mission', open: 'Open it!', outro: 'To be continued!', outroNote: 'Next issue: tomorrow.',
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    },
    ar: {
      tagline: '', issue: 'العدد', contributions: 'مساهمة|مساهمات|مساهمة',
      coverNote: (s, scene) => (s.total ? `في سنة واحدة! كل ${scene === 'rain' ? 'قطرة مطر' : 'نقطة'} يوم.` : 'كل بطل يبدأ من الصفر. تابع هذه الصفحة!'),
      story: (p, s) => [p.bio || 'أبني أشياء للويب.', p.place ? `في هذه الأثناء، في ${p.place}...` : 'في هذه الأثناء، آخر الليل...', s.streak > 1 ? `${counted(s.streak, 'يوم|أيام|يوما')} بلا توقف!` : 'لا يهرب مني أي خطأ!'],
      powers: 'القوى', noPowers: 'قوى سرية. قريبا!', gear: 'العتاد', year: 'مدينة لا تنام',
      yearNote: s => (s.total ? `كل مبنى أسبوع، وكل طابق مضيء يوم عمل. أفضل أسبوع: ${num(s.bestWeek)}.` : 'كل مبنى أسبوع. تضيء أول نافذة مع أول مساهمة.'),
      score: {
        total: 'مساهمة هذه السنة|مساهمات هذه السنة|مساهمة هذه السنة',
        active: 'يوم عمل|أيام عمل|يوم عمل',
        best: 'في يوم واحد',
        bestWeek: 'في أسبوع واحد',
        streak: 'يوم بلا توقف|أيام بلا توقف|يوما بلا توقف',
        longest: 'يوم: رقمي القياسي|أيام: رقمي القياسي|يوما: رقمي القياسي',
        issue: 'أسبوع على GitHub|أسابيع على GitHub|أسبوعا على GitHub',
        years: 'سنة على GitHub|سنوات على GitHub|سنة على GitHub',
        followers: 'متابع|متابعين|متابعا',
        stars: 'نجمة|نجوم|نجمة',
      },
      shout: ['بوم!', 'زوووم!', 'طاخ!'], project: 'المهمة', open: 'افتحها!', outro: 'يتبع!', outroNote: 'العدد القادم: غدا.',
      months: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
    },
  },
}
addType(comic)
