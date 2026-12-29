# main-character: the plan

**State on 2026-12-29:** version 0.2 is public on GitHub, and the studio is online at https://arjeeah.github.io/main-character/. This page describes what is there.

**Goal:** a developer picks a type, picks a main character, makes it theirs, and takes home a full GitHub profile README that redraws itself every day.

**Who it is for:** anyone with a GitHub profile. No design skill, no server, no account.

## The flow

1. **Type:** comic, manga, anime or cartoon.
2. **Main character:** six originals per type. No DC, Marvel or other owned characters.
3. **Customize:** name, words, page colors, character colors, hair, head cover, glasses, beard, clothes, pose, panels, order. Everything has a way back.
4. **Take it home:** a ZIP with the README, the pictures, the settings file, the small program that draws them, and the GitHub workflow that starts it every day.

## How it is built

- **Core** (`src/core`): plain TypeScript with no runtime dependencies. `drawPanel(config, panel, profile)` returns pictures as text, `allFiles` returns the whole ZIP. The same code runs in the browser, in Node and in the daily workflow.
- **Types** (`src/types/*`): each type owns its palettes, characters, words and its own drawing of every panel. A new character is a few lines in one file.
- **Page colors**: people can change the colors of a palette by hand. Colors that belong together follow, and words always stay readable on their background (`pageColors`, `against`).
- **Words after numbers**: "1 day, 2 days" and the three Arabic forms "3 أيام، 11 يوما، 100 يوم" (`wordFor`).
- **Figure** (`src/figure`): one drawing rig for people, shared by manga (ink and screentone) and anime (color and light).
- **Letters** (`src/letters`): open-licence fonts turned into shapes ahead of time. GitHub blocks fonts inside pictures, so text is drawn, not typed. Latin, Arabic (joined and right to left) and a small set of Japanese sound effects. Names in other scripts, like Russian or Chinese, use the font of the reader.
- **Studio** (`studio`): React and Vite. It shows exactly the files the user will get.
- **Website**: the same studio on GitHub Pages. `.github/workflows/site.yml` builds it and puts it online after every push to `main`. There is no server of ours: the browser asks GitHub for the public numbers. A web page cannot read the calendar and has no key, so the year is an example until the first daily drawing, and private repos are not counted.
- **Command** (`cli`): `main-character` opens the studio on your computer, `main-character new <name>` makes the files without it, `main-character draw` draws them again. The daily workflow runs the same drawing code from the user's own repo.

## The components (panels)

| Panel | What it shows | Comic | Manga | Anime | Cartoon |
|---|---|---|---|---|---|
| Cover | name, character, the year | dots are days | speed lines are days | petals are days | flowers are weeks |
| Story | who you are | balloons | ink panels | visual novel box | theatre stage |
| Powers | languages or skills | power bars | fighter ranks | status window | crayons on a drawing pad |
| Gear | tools you use | stickers | inventory | item slots | toy blocks |
| Year | 365 days | night city | ink mountain | star sky | roller coaster |
| Score | three numbers you choose | POW, ZOOM, BOOM | cut-in panels | eye catches | balloons |
| Projects | cards that link out | missions | chapters | episodes | TV sets |
| Links | contact buttons | boxes | labels | glass | candies |
| Outro | see you tomorrow | next issue | to be continued | next episode | the end, until tomorrow |
| Words | your own Markdown | yes | yes | yes | yes |

## Rules it must keep

- Private work appears only as totals or percentages, never as a repo name. Project cards are typed in by the user.
- Pictures hold no scripts, no outside links and no fonts to download.
- Every picture has a real text description. Motion stops for people who ask for less motion.
- Each wide panel has a phone version, because GitHub shrinks wide pictures until the text is unreadable.
- Someone with zero contributions still gets a good picture and kind words.

## Done means

- Every type, character and panel draws without errors, wide and phone, with short, long, Arabic and empty input.
- The exported ZIP, unpacked in an empty folder, redraws itself with one command.
- Checked in Chrome and in Safari's engine, and by automated tests.

## Version 0.2: characters people make themselves

**Goal:** anyone can make a character from zero and change every part of it. If it is awesome, they open a pull request, and we may add it to the library.

1. **The maker** (`src/maker`): one new drawing rig for own characters, used in all four worlds. A part only says its shape and its color. The world decides about ink, shadows and light, so one character works as comic, manga, anime and cartoon.
   - Parts: who it is (human, robot, animals and more, or nobody), face, eyes, brows, nose, mouth, ears, hair front and back, beard, marks, glasses, mask, hat, neck, clothes, pattern, arms, things to hold, badge, cape or wings, sign behind the head, friend, effects.
   - Numbers: sliders for head, jaw, eyes, brows, nose, mouth, ears, hair, body, tilt, outline and light.
   - Colors: any color for skin, hair, hair ends, eyes, head cover, clothes, armor, cloth, light and edge light.
2. **Own drawings** (`layers`): a pen, ready shapes and SVG import. Every drawing can sit behind, on the body, on the head, on the face or in front, can be mirrored, can glow and can move. With "nobody" as a start, the whole character can be your own drawing.
3. **One file:** a character is a small JSON file with parts, numbers, colors and drawings. The settings (`config.json`) hold a full copy, so the daily drawing never needs our server or a newer version.
4. **Share it:** the studio checks the file and opens the GitHub page for a new file in `characters/`. GitHub makes the fork and the pull request. A workflow checks the file and draws it in all worlds.
5. **First character:** Dark Mode, made for Arjeeah with the same maker. "Light attracts bugs."
6. **Comic world:** a new palette (Noir) and a second cover scene, a street in the rain at night. Every drop is a day, and the neon signs are the languages.

## Not there yet

- npm. Then the start on your own computer is only `npx main-character`.
