/** Stories for people who have a character but no words yet. */
import type { Rand } from '../src/core/rand.ts'

const IDEAS: [name: string, ar: string, role: string, line: string][] = [
  ['Captain Cache', 'القبطان كاش', 'Remembers everything', 'I have seen this before.'], ['Lady Lint', 'السيدة لنت', 'Finds what others miss', 'One space too many.'], ['Doctor Diff', 'الدكتور دِف', 'Sees every change', 'What did you do last night?'],
  ['Agent Null', 'العميل نَل', 'Was never here', 'There is nothing to see.'], ['The Merge Queen', 'ملكة الدمج', 'Ends every conflict', 'You are both right. Mostly.'], ['Semicolon', 'الفاصلة المنقوطة', 'Always there at the end', 'You forgot me again.'],
  ['Sudo', 'سودو', 'Says it once, and it happens', 'Say please.'], ['Night Build', 'بناء الليل', 'Works while you sleep', 'It was green when I left.'], ['Professor Regex', 'البروفيسور ريجكس', 'Reads what nobody can read', 'It is easy after three coffees.'],
  ['Miss Pixel', 'الآنسة بكسل', 'Moves things by one pixel', 'Left. No, the other left.'], ['Kernel Panic', 'ذعر النواة', 'Calm on the outside', 'Everything is fine.'], ['Baron Backup', 'البارون باك أب', 'Has three of everything', 'Did you test the restore?'],
  ['Token', 'توكن', 'Opens every door', 'I expire at midnight.'], ['The Refactor', 'سيد الترتيب', 'The same thing, but better', 'I only changed everything.'], ['Ping', 'بينغ', 'The fastest answer in town', 'Pong.'], ['Loop', 'لوب', 'Never gives up', 'Again. Again. Again.'],
  ['Commit Kid', 'فتى الكوميت', 'One green square a day', 'Small steps, every day.'], ['Friday Deploy', 'نشر الجمعة', 'Lives without fear', 'What could go wrong?'], ['Root', 'روت', 'Goes deep', 'It all starts with me.'], ['Stacker', 'ستاكر', 'Last in, first out', 'One more on top.'],
  ['Echo', 'صدى', 'Says it back', 'Hello, world. Hello, world.'], ['Patch', 'باتش', 'Fixes it before you see it', 'Try it again now.'], ['Mainframe', 'العقل الكبير', 'Older than your framework', 'We did this in 1974.'], ['Tab', 'تاب', 'Has strong opinions', 'Never spaces.'],
]
export const idea = (r: Rand, not = ''): { name: string; ar: string; role: string; line: string } => { const [name, ar, role, line] = r.pick(IDEAS.filter(x => x[0] !== not)); return { name, ar, role, line } }
