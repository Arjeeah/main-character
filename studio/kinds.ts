/** Names and short explanations for people. */
import type { Panel, PanelKind, ScoreId } from '../src/index.ts'

export const KIND: Record<PanelKind, { name: string; text: string }> = {
  cover: { name: 'Cover', text: 'Your name, your character and your year.' },
  story: { name: 'Story', text: 'Who you are, in three short lines.' },
  powers: { name: 'Powers', text: 'Your languages or skills.' },
  gear: { name: 'Gear', text: 'The tools you use.' },
  year: { name: 'Year', text: '365 days as one big picture.' },
  score: { name: 'Score', text: 'Three numbers you choose.' },
  projects: { name: 'Projects', text: 'One card for each thing you made. Cards are links.' },
  links: { name: 'Links', text: 'Buttons to find you.' },
  outro: { name: 'Ending', text: 'See you tomorrow.' },
  words: { name: 'Own words', text: 'Your own text between the pictures.' },
}

export const SCORE: Record<ScoreId, string> = {
  total: 'Contributions this year', active: 'Days with a contribution', best: 'Best day', bestWeek: 'Best week', streak: 'Days in a row, now',
  longest: 'Longest row of days', issue: 'Weeks on GitHub', years: 'Years on GitHub', followers: 'Followers', stars: 'Stars',
}

/** What a panel shows in the "add a panel" list before it has anything of its own. */
export const EXAMPLE: Partial<Record<PanelKind, Partial<Panel>>> = {
  gear: { tools: ['typescript', 'react', 'nodedotjs', 'laravel', 'flutter', 'docker', 'postgresql', 'git'] },
  projects: { projects: [{ name: 'My project', text: 'One line about what it does and who it helps.', url: '', tag: 'New', icon: 'star' }] },
  links: { links: [{ icon: 'web', label: 'My website', url: 'https://example.com' }] },
}
