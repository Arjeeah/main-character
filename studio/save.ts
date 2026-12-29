/** Hands files to the person. Nothing is sent anywhere. */
import { cleanConfig, drawHero, pageColors, type Config, type Profile } from '../src/index.ts'
import { url } from './ui.tsx'

export function saveFile(name: string, data: string | Uint8Array | Blob, kind = 'application/octet-stream'): void {
  const link = document.createElement('a'), at = URL.createObjectURL(data instanceof Blob ? data : new Blob([data as BlobPart], { type: kind }))
  link.href = at; link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(at), 10_000)
}

/** The same picture in another size. The size is the first thing in the file. */
export const resized = (svg: string, w: number, h: number): string => svg.replace(/ width="[\d.]+" height="[\d.]+"/, ` width="${w}" height="${h}"`)

/** The character as a square PNG, big enough for a GitHub profile picture. */
export async function facePng(cfg: Config, profile: Profile, size = 1000): Promise<Blob> {
  const c = pageColors(cfg), picture = new Image(), canvas = Object.assign(document.createElement('canvas'), { width: size, height: size }), pen = canvas.getContext('2d')!
  // A set size makes every browser draw the picture sharp.
  picture.src = url(resized(drawHero(cleanConfig({ ...cfg, motion: 'off' }, profile), profile, 'happy'), size, size * 1.1))
  await picture.decode()
  pen.fillStyle = c.bg ?? c.sky1 ?? c.page
  pen.fillRect(0, 0, size, size)
  // Most sites cut the picture to a circle, so a whole figure gets some room around it.
  if (cfg.type === 'cartoon') pen.drawImage(picture, size * 0.09, size * 0.05, size * 0.82, size * 0.902)
  else pen.drawImage(picture, 0, 0, size, size * 1.1)
  return new Promise((done, no) => canvas.toBlob(b => (b ? done(b) : no(new Error('The picture could not be made.'))), 'image/png'))
}

/**
 * Puts the ZIP into the repo with your own name. Every line needs the one before it, so the first problem stops everything.
 * It works in a new empty folder and with a fresh copy of the repo, because the daily drawing may have changed it. The newest ZIP counts: browsers call the second one "name (1).zip".
 */
export const commands = (me: string, file: string): string => `cd "$(mktemp -d)" &&
unzip -oq "$(command ls -t ~/Downloads/${file}*.zip | head -n 1)" -d new &&
{ gh repo clone ${me}/${me} || gh repo create ${me}/${me} --public --clone; } &&
cp -R new/. ${me}/ &&
cd ${me} &&
git add -A &&
git commit -m "I am the main character" &&
git push -u origin HEAD`

export async function copyText(text: string): Promise<boolean> { try { await navigator.clipboard.writeText(text); return true } catch { return false } }
