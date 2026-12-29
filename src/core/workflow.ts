/** The GitHub workflow that draws the README again every day. */
import { FOLDER, HOME } from './draw.ts'
import { hash } from './rand.ts'

export const WORKFLOW_PATH = '.github/workflows/main-character.yml'

/** Everyone gets a different minute, so not all profiles ask GitHub at the same time. From 10:00 UTC on, yesterday is over everywhere on earth. Earlier, an evening that is still going on in America would look like a broken streak. */
export function workflow(login: string): string {
  const seed = hash(login || 'main-character'), minute = 3 + (seed % 54), hour = 10 + (Math.floor(seed / 60) % 5)
  return `# Draws your README again every day. ${HOME}
name: Main character

on:
  schedule:
    # Every day at ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')} UTC.
    - cron: '${minute} ${hour} * * *'
  # A button on the Actions page.
  workflow_dispatch:
  push:
    paths:
      - ${FOLDER}/config.json
      - ${FOLDER}/draw.mjs
      - ${WORKFLOW_PATH}

permissions:
  contents: write

concurrency:
  group: main-character

jobs:
  draw:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - name: Draw the pictures
        run: node ${FOLDER}/draw.mjs
        env:
          GITHUB_TOKEN: \${{ github.token }}
      - name: Save them if something changed
        run: |
          git config user.name 'github-actions[bot]'
          git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
          git add -A
          git diff --cached --quiet || { git commit -m 'Draw a new day' && git push; }
`
}
