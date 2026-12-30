<p align="center">
  <img src="docs/pictures/rain.svg" width="100%" alt="Main Character as a dark comic cover: a hooded hero with a red scarf and glowing eyes in a street at night. It rains, people carry umbrellas, and the neon signs are programming languages.">
</p>

# main-character

**Your GitHub README as a comic, a manga, an anime, a cartoon or a pen sketch. You are the main character.**

<p align="center">
  <img src="docs/pictures/comic.svg" width="49%" alt="Main Character as a comic cover: a hero with a mask and a raised fist, on a yellow page with dots.">
  <img src="docs/pictures/manga.svg" width="49%" alt="Main Character as a manga page: a rival with spiky hair and a red scarf in front of a red sun.">
  <img src="docs/pictures/anime.svg" width="49%" alt="Main Character as an anime scene: a mage with purple hair under an evening sky, petals in the air.">
  <img src="docs/pictures/cartoon.svg" width="49%" alt="Main Character as a cartoon: a friendly green bug on a flower field under a smiling sun.">
  <img src="docs/pictures/sketch.svg" width="49%" alt="Main Character as a pen sketch: an inspector with black hair and a white scarf, drawn in rough pen strokes, and a big ship in the rain at night.">
</p>

Most profiles use the same badges and the same stats card. Here you pick a world, pick a character, change everything you see, and take home a full README. It draws itself again every day with your real numbers.

- **30 original characters in 5 worlds.** Change hair, hijab, glasses, beard, hat, clothes, pose and colors.
- **Or create your own from zero.** Face, hair, clothes, magic, light, and your own drawings on top. It works in all five worlds.
- **No account and no server.** The pictures and the small program that draws them live in your own repo.
- **English and Arabic.** Arabic letters are joined and run from right to left.
- **Made for phones too.** GitHub shrinks wide pictures until nobody can read them, so every wide panel has a phone version.
- **Made for everyone.** Every picture has a text for screen readers, and nothing moves for people who ask for less motion.

## Start

**Open the studio in your browser: [arjeeah.github.io/main-character](https://arjeeah.github.io/main-character/).** There is nothing to install. A web page cannot read your GitHub calendar, so there the year is an example until the first daily drawing.

Or start it on your own computer. Then you see your real year at once, and it can count the languages of your private repos.

You need [Node](https://nodejs.org) 20.19 or newer. Then one line is enough:

```bash
npx https://github.com/Arjeeah/main-character/releases/download/v0.2.0/main-character-0.2.0.tgz
```

main-character is not on npm yet, so this line takes it from GitHub. npm 12 wants your OK for that: write `npx --allow-remote=all` before the address.

Your browser opens the studio:

<p align="center">
  <img src="docs/pictures/studio.jpg" width="100%" alt="The studio, step 3. On the left: looks, words, panels and page colors. On the right: the README as it looks on GitHub.">
</p>

1. **World.** Type your GitHub name. The five covers are drawn with your name and your year.
2. **Character.** Pick the one that is you, or create your own from zero.
3. **Make it yours.** Colors, face, clothes, words, panels and their order. You see your README while you change it, on a computer and on a phone, on a light and on a dark page. Undo always works.
4. **Take it home.** One ZIP with everything, and the steps to put it on GitHub.

You can also stay in the terminal. `npm install --global` with the same address gives you a short command:

```bash
main-character new your-github-name --type anime --hero mage
main-character new your-github-name --type comic --character my-character.json
```

`main-character --help` shows the rest.

## The characters

### Comic

<p>
  <img src="docs/pictures/comic-tireless.svg" width="15%" alt="The Tireless: a dark hood and glowing glasses">
  <img src="docs/pictures/comic-debugger.svg" width="15%" alt="The Debugger: a red hijab and round glasses">
  <img src="docs/pictures/comic-cache.svg" width="15%" alt="Captain Cache: curly hair and a green mask">
  <img src="docs/pictures/comic-nullhunter.svg" width="15%" alt="Null Hunter: a white helmet with a dark visor">
  <img src="docs/pictures/comic-merge.svg" width="15%" alt="Merge Master: a green cap and a wide visor">
  <img src="docs/pictures/comic-legacy.svg" width="15%" alt="Old Legacy: a grey beard and round glasses">
</p>

### Manga

<p>
  <img src="docs/pictures/manga-rookie.svg" width="15%" alt="The Rookie: messy black hair and a plaster on the cheek">
  <img src="docs/pictures/manga-rival.svg" width="15%" alt="The Rival: white spiky hair and a red scarf">
  <img src="docs/pictures/manga-reviewer.svg" width="15%" alt="The Reviewer: straight black hair, glasses and a suit">
  <img src="docs/pictures/manga-strategist.svg" width="15%" alt="The Strategist: a black hijab and a calm look">
  <img src="docs/pictures/manga-sensei.svg" width="15%" alt="The Sensei: a long white beard and closed eyes">
  <img src="docs/pictures/manga-finalbug.svg" width="15%" alt="The Final Bug: red horns, a mask and long black hair">
</p>

### Anime

<p>
  <img src="docs/pictures/anime-daydreamer.svg" width="15%" alt="The Daydreamer: pink hair and headphones">
  <img src="docs/pictures/anime-pilot.svg" width="15%" alt="The Star Pilot: blue hair and flying goggles">
  <img src="docs/pictures/anime-mage.svg" width="15%" alt="The Code Mage: purple hair and a big hat">
  <img src="docs/pictures/anime-quiet.svg" width="15%" alt="The Quiet One: silver hair and a red scarf">
  <img src="docs/pictures/anime-sunrise.svg" width="15%" alt="The Sunrise: a golden hijab and brown eyes">
  <img src="docs/pictures/anime-spark.svg" width="15%" alt="The Spark: red spiky hair and a headband">
</p>

### Cartoon

<p>
  <img src="docs/pictures/cartoon-quack.svg" width="15%" alt="Quack: a yellow rubber duck">
  <img src="docs/pictures/cartoon-bolt.svg" width="15%" alt="Bolt: a blue robot that waves">
  <img src="docs/pictures/cartoon-byte.svg" width="15%" alt="Byte: a sleepy orange cat">
  <img src="docs/pictures/cartoon-boo.svg" width="15%" alt="Boo: a friendly white ghost">
  <img src="docs/pictures/cartoon-beans.svg" width="15%" alt="Beans: a hot cup of coffee with a pencil">
  <img src="docs/pictures/cartoon-glitch.svg" width="15%" alt="Glitch: a green and purple bug">
</p>

### Sketch

<p>
  <img src="docs/pictures/sketch-inspector.svg" width="15%" alt="The Inspector: black hair, wide eyes, a scar on the brow and a white scarf">
  <img src="docs/pictures/sketch-navigator.svg" width="15%" alt="The Navigator: white hair, dark eyes and a black scarf">
  <img src="docs/pictures/sketch-stowaway.svg" width="15%" alt="The Stowaway: black hair, a black scarf and a white coat">
  <img src="docs/pictures/sketch-captain.svg" width="15%" alt="The Captain: white hair, a scar on the brow and a white coat">
  <img src="docs/pictures/sketch-lookout.svg" width="15%" alt="The Lookout: black hair, wide eyes and a white coat">
  <img src="docs/pictures/sketch-engineer.svg" width="15%" alt="The Engineer: white hair, dark eyes and a scar on the brow">
</p>

## Create your own character

<p align="center">
  <img src="docs/pictures/maker.jpg" width="100%" alt="The character maker. On the left: a big picture of the character and the same character in four worlds. On the right: groups of parts, from hair to magic.">
</p>

In step 2, choose **Create your own**. Start from zero, from a surprise, or from a character that somebody made. Then change everything:

| | What you can change |
|---|---|
| Who | Human, robot, cat, fox, dragon, ghost, skeleton and more, with the size of the head and the shoulders |
| Face, eyes, mouth, hair | The form of the face, ears, nose, eyes, eyebrows, glasses, mouth, beard, 20 kinds of hair, and where everything sits |
| Clothes and arms | Outfits, patterns, scarf, badge, gloves, how it stands, and what it holds |
| Magic and light | Wings, a cape with your real year inside, signs, sparks, a little friend, and light from both sides |
| Draw | Your own drawings: ready shapes, your hand, point by point, or an SVG from Figma. They move with the character |
| Story | A name, an Arabic name, what it does and what it says |

Every change shows at once, in all five worlds. Your character is one small file that you can keep, open again, and give to a friend.

## Send us your character

Is your character awesome? Open a pull request with it. We look at every one. If we love it, it goes into main-character, everybody can choose it, and your name stays on it.

1. In the studio, open the **Share** page of your character and choose **Open the pull request**.
2. GitHub opens with your file. Choose **Propose changes**, then **Create pull request**.

That is all. You need no tools on your computer. A robot checks the file and draws your character in all five worlds, then a person looks at it. The rules are short: you made it yourself, it is not from a film, a game or a comic, and everybody may use it.

These are in the library now:

<!-- characters:start -->
<p>
  <img src="docs/characters/dark-mode.svg" width="15%" alt="Dark Mode by Arjeeah: hunts bugs at night">
  <img src="docs/characters/grandma-git.svg" width="15%" alt="Grandma Git by Arjeeah: remembers every commit">
  <img src="docs/characters/nova.svg" width="15%" alt="Nova by Arjeeah: ships at the speed of light">
  <img src="docs/characters/sudo-cat.svg" width="15%" alt="Sudo Cat by Arjeeah: does what it wants">
  <img src="docs/characters/the-fennec.svg" width="15%" alt="The Fennec by Arjeeah: hears every bug">
  <img src="docs/characters/the-last-semicolon.svg" width="15%" alt="The Last Semicolon by Arjeeah: ends every line">
</p>
<!-- characters:end -->

## The panels

A README is a list of panels. Add, remove, repeat and move them as you like. Every world draws them in its own way.

| Panel | What it shows |
|---|---|
| Cover | Your name, your character and your year. The comic has two scenes: sunbeams, or a rainy night where every drop is a day and the neon signs are your languages |
| Story | Who you are, in three short lines |
| Powers | Your languages or skills, in percent |
| Gear | The tools you use, from about 150 logos |
| Year | 365 days as one big picture |
| Score | Three numbers you choose |
| Projects | One card for each thing you made. A card is a link |
| Links | Buttons to your website, email and profiles |
| Ending | See you tomorrow |
| Words | Your own text, in Markdown |

<p align="center">
  <img src="docs/pictures/panel-year.svg" width="49%" alt="The year as a comic: a city at night. Every building is a week, every lit floor is a day of work.">
  <img src="docs/pictures/panel-powers.svg" width="49%" alt="Powers as an anime: a status window with five languages.">
  <img src="docs/pictures/panel-story.svg" width="49%" alt="The story as a manga page with three panels.">
  <img src="docs/pictures/panel-arabic.svg" width="49%" alt="The story in Arabic, as an anime scene.">
  <img src="docs/pictures/panel-gear.svg" width="49%" alt="Gear as a cartoon: tool logos on toy blocks.">
  <img src="docs/pictures/panel-score.svg" width="49%" alt="The score as a comic: POW, ZOOM and BOOM with three numbers.">
</p>

The same project card in the five worlds:

<p align="center">
  <img src="docs/pictures/card-comic.svg" width="19%" alt="A project card as a comic mission.">
  <img src="docs/pictures/card-manga.svg" width="19%" alt="A project card as a manga chapter.">
  <img src="docs/pictures/card-anime.svg" width="19%" alt="A project card as an anime episode.">
  <img src="docs/pictures/card-cartoon.svg" width="19%" alt="A project card as an old cartoon TV.">
  <img src="docs/pictures/card-sketch.svg" width="19%" alt="A project card as a page of a pen sketch, with an ink seal.">
</p>

## How it stays fresh

The ZIP holds a small program, `main-character/draw.mjs`, and a GitHub workflow that starts it once a day. The program reads your public numbers from GitHub, draws the pictures again, and saves them only if something changed. It needs no key from you and downloads no packages.

It changes only its own files in `main-character/` and the part of your README between these two lines. Everything else in your README is yours:

```html
<!-- main-character:start -->
<!-- main-character:end -->
```

To change your look later, open `main-character/config.json` in the studio, or edit it by hand.

**Private work.** The studio on your computer can count the languages of your private repos, if you ask for it and the `gh` tool is signed in. Only percentages leave that step, never the name of a repo. The daily run cannot see private repos, so these percentages are written into your settings and stay as they are until you read them again in the studio.

## Use it in your own site

The same pictures work outside GitHub. Add main-character to your project with `npm install` and the address from [Start](#start):

```tsx
import { Hero, Panel } from 'main-character/react'

<Hero settings={{ type: 'cartoon', hero: 'quack' }} mood="happy" width={200} />
<Panel settings={{ type: 'anime', hero: 'mage', name: 'Noor' }} panel={{ kind: 'cover' }} />
```

Without React:

```ts
import { cleanConfig, drawPanel, sampleProfile } from 'main-character'

const profile = sampleProfile() // or: await fetchProfile('your-github-name', { token })
const settings = cleanConfig({ type: 'manga', hero: 'rival', panels: [{ kind: 'year' }] }, profile)
const [picture] = drawPanel(settings, settings.panels[0], profile)
picture.wide.svg // a complete SVG file, as text
```

The core has no dependencies.

## Add a character or a world

The easy way for a character is [the studio](#send-us-your-character): it needs no code. [CONTRIBUTING.md](CONTRIBUTING.md) shows the rest: new hats, new panels, new worlds. A new world is one folder.

Please bring only characters you invented. Heroes that belong to a comic or anime company cannot be part of this project.

## Licence

[MIT](LICENSE) for the code and the characters. The letters come from open fonts, and the tool logos belong to their owners. Two of the logos, Vue and Sass, may not be used to earn money. [CREDITS.md](CREDITS.md) has the details.
