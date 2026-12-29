/** Cartoon: bright hills, round friends, and letters that jump. */
import bubble from '../../letters/bubble.json' with { type: 'json' }
import grand from '../../letters/grand.json' with { type: 'json' }
import lalezar from '../../letters/lalezar.json' with { type: 'json' }
import baloo from '../../letters/baloo.json' with { type: 'json' }
import { addLetters } from '../../core/letter.ts'
import { shade, tint } from '../../core/color.ts'
import { addType, counted, num, type TypeDef } from '../../core/model.ts'
import { figure, heroes, INK, options } from './figure.ts'
import { panels } from './panels.ts'

addLetters('lalezar', lalezar); addLetters('baloo', baloo)
addLetters('bubble', bubble, 'lalezar'); addLetters('grand', grand, 'baloo')

export const cartoon: TypeDef = {
  id: 'cartoon', name: 'Cartoon', pitch: 'Round friends, big colors, silly rides.',
  palettes: [
    { id: 'candy', name: 'Candy park', c: { sky1: '#5fcdfb', sky2: '#d6f5ff', cloud: '#ffffff', sun: '#ffd93b', hill1: '#b7e892', hill2: '#84d678', hill3: '#55c06a', stem: '#23824a', pink: '#ff7db0', gold: '#ffc928', blue: '#8f7bff', accent: '#ff6b5e', paper: '#fffaf0', wall: '#ffe3b0', stage: '#f2506e', floor: '#e0985c', desk: '#8fd8f5', wood: '#f4ecff' } },
    { id: 'sunset', name: 'Sunset show', c: { sky1: '#ff8a5c', sky2: '#ffe29a', cloud: '#fff2dc', sun: '#fff0a0', hill1: '#ffb37a', hill2: '#f58a7a', hill3: '#e0688a', stem: '#8a2f5e', pink: '#ff9dc0', gold: '#ffd23f', blue: '#7a68e8', accent: '#ff5a5a', paper: '#fff6e6', wall: '#ffd0b0', stage: '#7a4fd0', floor: '#d98050', desk: '#ffb48a', wood: '#ffe9d6' } },
    { id: 'moon', name: 'Moon camp', c: { sky1: '#231f5c', sky2: '#6a5bd0', cloud: '#8f86e0', sun: '#fff1c0', hill1: '#5148a8', hill2: '#40388f', hill3: '#332c78', stem: '#7fd6a4', pink: '#ff8fc4', gold: '#ffd75e', blue: '#79b8ff', accent: '#ff7a6b', paper: '#fff8ea', wall: '#b9b2f2', stage: '#4a3fa8', floor: '#a878d8', desk: '#7a6fd8', wood: '#cfc8ff', night: 'yes' } },
    { id: 'ocean', name: 'Blue lagoon', c: { sky1: '#1fb5c9', sky2: '#c5f7e6', cloud: '#f2fffb', sun: '#ffe066', hill1: '#8fe3cf', hill2: '#5accc0', hill3: '#ffd98f', stem: '#148a7a', pink: '#ff8a7a', gold: '#ffc83d', blue: '#4a8cff', accent: '#ff6f59', paper: '#f7fffb', wall: '#b5ecf2', stage: '#0f8fae', floor: '#e6b06a', desk: '#6fd9d2', wood: '#ffffff' } },
    { id: 'toybox', name: 'Toy box', c: { sky1: '#ffcf3f', sky2: '#fff1b8', cloud: '#ffffff', sun: '#ff8a4a', hill1: '#ff9d8a', hill2: '#5aa9ff', hill3: '#43c78a', stem: '#1c7a4e', pink: '#ff6fa8', gold: '#ffe14d', blue: '#4a7dff', accent: '#f4453c', paper: '#ffffff', wall: '#ffe98a', stage: '#2f7df0', floor: '#ff9f55', desk: '#ffd65a', wood: '#ffffff' } },
  ],
  paints: [
    { id: 'sky1', name: 'Sky', also: v => ({ sky2: tint(v, 0.7) }) }, { id: 'sun', name: 'Sun' }, { id: 'hill2', name: 'Hills', also: v => ({ hill1: tint(v, 0.34), hill3: shade(v, 0.2), stem: shade(v, 0.5) }) },
    { id: 'stage', name: 'Curtain' }, { id: 'desk', name: 'Desk' }, { id: 'wall', name: 'Wall' }, { id: 'floor', name: 'Wood' }, { id: 'paper', name: 'Paper', on: INK },
    { id: 'accent', name: 'Letters 1' }, { id: 'gold', name: 'Letters 2' }, { id: 'blue', name: 'Letters 3' }, { id: 'pink', name: 'Letters 4' },
  ],
  heroes, options, figure, panels,
  words: {
    en: {
      tagline: '', issue: 'Show', contributions: 'contribution|contributions',
      coverNote: s => (s.total ? 'Every flower is one week of work.' : 'The first seed is in the ground.'),
      story: (p, s) => [p.bio || 'Hello! I make things for the web.', p.place ? `I live in ${p.place}, inside a very warm laptop.` : 'I live inside a very warm laptop.', s.streak > 1 ? `Day ${num(s.streak)} in a row. My keyboard needs a nap!` : 'Ready? Let us play!'],
      powers: 'My crayons', noPowers: 'The crayons are still in the box.', gear: 'My toys', year: 'The big ride',
      yearNote: s => (s.total ? `This track is my year. The highest hill: ${counted(s.bestWeek, 'contribution|contributions')} in one week.` : 'The track is ready. The ride starts with the first commit.'),
      score: {
        total: 'contribution this year|contributions this year',
        active: 'day of work|days of work',
        best: 'on the best day',
        bestWeek: 'in the best week',
        streak: 'day in a row|days in a row',
        longest: 'day: the longest run|days: the longest run',
        issue: 'show so far|shows so far',
        years: 'year on air|years on air',
        followers: 'friend|friends',
        stars: 'gold star|gold stars',
      },
      shout: [], project: 'Show', open: 'Play', outro: 'The end!', outroNote: 'Only for today. Come back tomorrow for more.',
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    },
    ar: {
      tagline: '', issue: 'العرض', contributions: 'مساهمة|مساهمات|مساهمة',
      coverNote: s => (s.total ? 'كل زهرة أسبوع من العمل.' : 'أول بذرة في الأرض.'),
      story: (p, s) => [p.bio || 'مرحبا! أصنع أشياء للويب.', p.place ? `أعيش في ${p.place}، داخل حاسوب دافئ جدا.` : 'أعيش داخل حاسوب دافئ جدا.', s.streak > 1 ? `${counted(s.streak, 'يوم|أيام|يوما')} على التوالي. لوحة المفاتيح تحتاج قيلولة!` : 'جاهزون؟ هيا نلعب!'],
      powers: 'ألواني', noPowers: 'الألوان ما زالت في العلبة.', gear: 'ألعابي', year: 'الرحلة الكبيرة',
      yearNote: s => (s.total ? `هذا المسار هو سنتي. أعلى تل: ${counted(s.bestWeek, 'مساهمة|مساهمات|مساهمة')} في أسبوع واحد.` : 'المسار جاهز. تبدأ الرحلة مع أول مساهمة.'),
      score: {
        total: 'مساهمة هذه السنة|مساهمات هذه السنة|مساهمة هذه السنة',
        active: 'يوم عمل|أيام عمل|يوم عمل',
        best: 'في أفضل يوم',
        bestWeek: 'في أفضل أسبوع',
        streak: 'يوم على التوالي|أيام على التوالي|يوما على التوالي',
        longest: 'يوم: أطول سلسلة|أيام: أطول سلسلة|يوما: أطول سلسلة',
        issue: 'عرض حتى الآن|عروض حتى الآن|عرضا حتى الآن',
        years: 'سنة على الشاشة|سنوات على الشاشة|سنة على الشاشة',
        followers: 'صديق|أصدقاء|صديقا',
        stars: 'نجمة ذهبية|نجوم ذهبية|نجمة ذهبية',
      },
      shout: [], project: 'عرض', open: 'شغل', outro: 'النهاية!', outroNote: 'لليوم فقط. عد غدا لتشاهد المزيد.',
      months: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
    },
  },
}
addType(cartoon)
