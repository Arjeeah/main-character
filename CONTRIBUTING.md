# Help main-character grow

Thank you for helping.

## Send a character, without code

1. Open the studio, choose **Create your own** in step 2, and make somebody amazing.
2. Give it a name, a job and a sentence (**Story**).
3. On the **Share** page, choose **Open the pull request**. GitHub makes your own copy of this project and opens a page for the new file. If the page is empty, paste: the studio copied the file for you.
4. Choose **Commit changes**, **Propose changes**, then **Create pull request**.

One character is one file in `characters/`, for example `characters/dark-mode.json`. Your GitHub name is in it (`by`) and stays on the character.

What happens then:

- A robot checks the file: only parts that exist, words that fit, not too heavy, and not the same as another one. It draws the character in all four worlds. If something is wrong, it tells you what to change.
- A person looks at it. We love characters with an idea: who is it, and why does it make a developer smile?
- When we add it, it shows up in the studio and in the README, with your name.

What we cannot take: characters, logos or names from films, games, comics or companies, real people without their yes, and anything that hurts people.

## Work on the code

To work on the project you need [Node](https://nodejs.org) 22.18 or newer. (To use it, 20.19 is enough.)

```bash
git clone https://github.com/Arjeeah/main-character.git
cd main-character
npm install      # it also builds everything, so `npm start` opens the finished studio
npm run dev      # the studio on http://localhost:5199, it follows your changes
npm run check    # types and tests, a few seconds
```

## Where things are

| Folder | What is in it |
|---|---|
| `src/types/<world>` | One world: its colors, characters, words and drawings |
| `src/figure` | The body, face, hair and clothes that manga and anime share |
| `src/core` | Settings, numbers from GitHub, letters, SVG, README, ZIP |
| `src/draw` | The small program that runs in the user's repo every day |
| `src/maker` | The parts of characters that people create: face, hair, clothes, magic, own drawings |
| `characters` | One file for each character that people sent |
| `studio` | The web studio (React) |
| `cli` | The `main-character` command and the local server of the studio |
| `tools` | Scripts that turn fonts and logos into shapes, check the characters, and draw the pictures of the README |

## A new ready character of one world

The characters that people create live in `characters/` and work in every world. Each world also has six of its own. For one of those, add one line to `heroes` in `src/types/<world>/figure.ts`:

```ts
{ id: 'gardener', name: 'The Gardener', ar: 'البستاني', role: 'Grows small repos', line: 'This one needs more light.',
  look: { ...base, hair: 'curls', hairc: '#6b3a1e', eyes: 'bright', eye: '#4faa54', outfit: 'cloak', main: '#3fa796', trim: '#f2b33d' } },
```

`look` gives the start value of every option of that world. The options are in the same file, or in `src/figure/figure.ts` for manga and anime. The studio builds its buttons from them, so there is nothing to change in the studio.

If it needs a new hat, add it to the option list and draw it where the other hats are drawn. The tests draw every option of every character, so `npm run check` tells you if something is missing.

## A new part for the character maker

A new hat, a new pair of wings, a new animal: add its name to the list in the file of that part, for example `HAT_LIST` in `src/maker/hats.ts`, and draw it next to the others. One drawing works in all four worlds, because the world decides about ink, shadows and light. The studio finds the new part by itself, and the tests draw it everywhere.

Old character files must keep working: do not rename or remove a part.

## New page colors

Add an object to `palettes` in `src/types/<world>/index.ts`, with the same color names as the others. Look at every panel with it: text must stay easy to read.

## A new scene for a cover

A world can have more than one picture behind the hero. Add its id and name to `scenes` in `src/types/<world>/index.ts`, and draw it when `c.panel.scene` has that id. The first scene is the normal one. The studio shows the choice by itself. `src/types/comic/street.ts` is an example: the street in the rain.

## A new logo

Add its [Simple Icons](https://simpleicons.org) name to `tools/icons.ts`. Then run `npm run icons` and `npm run credits`.

## A new world

1. Make `src/types/<world>/` with an `index.ts` that calls `addType`. `TypeDef` in `src/core/model.ts` lists what a world needs: palettes, characters, options, words in English and Arabic, the character, and nine panels.
2. Add its id to `TypeId` in `src/core/model.ts`, to `src/types/index.ts` and to `TYPE_IDS` in `tools/pack-draw.ts`. Add `src/draw/<world>.ts`, like the others.
3. Give the studio its colors in `studio/worlds.css`.

The tests find the new world by themselves.

## Rules

- **Only characters you invented.** No heroes, logos or names that belong to a comic, anime or film company.
- **Draw text with `write()`.** GitHub shows README pictures in a sealed box: no fonts, no scripts, no links to other files.
- **Move things with `sheet.anim()`.** Then they stand still for people who ask for less motion.
- **Use `c.rnd`, never `Math.random()`.** The same numbers must give the same file. If not, every profile would get a new commit every day.
- **Every wide panel has a phone version, and every picture has an `alt` text.**
- **Words come in English and Arabic.** Numbers change the word: see `wordFor` in `src/core/model.ts`.
- **Never show the name of a private repo.** Private work is only a total or a percentage.

## Before you send it

- `npm run check` passes.
- You looked at it: wide and phone, light and dark page, a long name, an Arabic name, and a profile with no contributions.
- If a picture in the README changed: `npm run pictures`.
- If a file in `characters/` changed: `npm run characters`. (For a pull request with only a character file you do not need this. It happens by itself when we add it.)
