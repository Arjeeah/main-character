/** Writes CREDITS.md: who drew the letters and the logos, and under which licence. Run `npm run credits` after changing fonts or logos. */
import fs from 'node:fs'
import path from 'node:path'
import * as simple from 'simple-icons'

const ROOT = path.resolve(import.meta.dirname, '..'), read = (...p: string[]) => fs.readFileSync(path.join(ROOT, ...p), 'utf8').replace(/^\ufeff/, '').replaceAll('\r', '')
const title = (pkg: string) => pkg.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ')

const drawn = fs.readdirSync(path.join(ROOT, 'src/letters')).sort().map(f => JSON.parse(read('src/letters', f)).from as string)
const licence = (pkg: string) => read('node_modules/@fontsource', pkg, 'LICENSE')
const owner = (pkg: string) => licence(pkg).split(/This Font Software is licensed/)[0].replace(/\s+/g, ' ').replace(/^Copyright (\(c\) )?/, '').replaceAll('|', ', ').trim()
const ofl = licence(drawn[0]).slice(licence(drawn[0]).indexOf('SIL OPEN FONT LICENSE')).replace(/^-+$/gm, '').replace(/\n{3,}/g, '\n\n').trim()
for (const pkg of [...drawn, 'rubik']) if (!/SIL Open Font License, Version 1\.1/i.test(licence(pkg))) throw new Error(`${pkg} is not under the SIL Open Font License 1.1`)

interface Logo { slug: string; title: string; source: string; license?: { type: string; url: string } }
const logos = new Map(Object.values(simple as unknown as Record<string, Logo>).filter(x => x?.slug).map(x => [x.slug, x])), used = Object.keys(JSON.parse(read('src/core/icons.json')))
const own = used.flatMap(k => { const x = logos.get(k); return x?.license && x.license.type !== 'CC0-1.0' ? [x] : [] })

// The built studio has React inside. Its licence asks to keep the notice with every copy.
const react = read('node_modules/react/LICENSE').trim()
for (const pkg of ['react-dom', 'scheduler']) if (read('node_modules', pkg, 'LICENSE').trim() !== react) throw new Error(`${pkg} has another notice than React`)

const text = `# Credits and licences

The code, the drawings and the characters of main-character are original and under the [MIT licence](LICENSE).
The parts below were made by other people. Their own licences count for them.

## Letters

GitHub does not load fonts inside README pictures. So main-character keeps its letters as shapes, in \`src/letters\`.
The shapes were made from these fonts and stay under the SIL Open Font License 1.1. The full text is at the end of this file.

| Made from | Copyright |
|---|---|
${drawn.sort().map(pkg => `| ${title(pkg)} | ${owner(pkg)} |`).join('\n')}

The studio itself also uses Rubik: ${owner('rubik')}.

## Logos

The shapes of the tool logos come from [Simple Icons](https://simpleicons.org), which gives them away under CC0 1.0.
The logos and names belong to their owners. Here they only say "I use this" or "find me there". It does not mean that the owners know or support this project.

Some owners give their logo a licence of its own. That licence counts for the logo, not the MIT licence.
The ones with **NC** may not be used to earn money:

| Logo | Licence | Where it comes from |
|---|---|---|
${own.map(x => `| ${x.title} | [${x.license!.type.includes('-NC') ? `**${x.license!.type}**` : x.license!.type}](${x.license!.url}) | ${x.source} |`).join('\n')}

They were changed in one way: they are drawn in one color.
The signs for website, email, phone, LinkedIn, support, code, star, app and blog were drawn for this project.

## React

The built studio has [React](https://react.dev) inside (\`react\`, \`react-dom\` and \`scheduler\`), under this licence:

\`\`\`text
${react}
\`\`\`

## SIL Open Font License 1.1

\`\`\`text
${ofl}
\`\`\`
`
fs.writeFileSync(path.join(ROOT, 'CREDITS.md'), text)
console.log(`CREDITS.md: ${drawn.length + 1} fonts, ${own.length} logos with an own licence, ${(text.length / 1024).toFixed(0)} KB`)
