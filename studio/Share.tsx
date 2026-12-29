/** Your character as a file: keep it, give it to a friend, or send it to the library. */
import { useState } from 'react'
import { characterFile, cleanCharacter, cleanLogin, HOME, slug, type Config, type Profile } from '../src/index.ts'
import type { Change } from './Parts.tsx'
import { copyText, facePng, saveFile } from './save.ts'
import { placeFor, sendPage } from './share.ts'
import { Field, Icon } from './ui.tsx'

export function Share({ cfg, login, typed, profile, change, onStory, say }: { cfg: Config; login: string; typed: { name: string; role: string; line: string; by: string }; profile: Profile; change: Change; onStory: () => void; say: (text: string) => void }) {
  const [mine, setMine] = useState(false), [by, setBy] = useState<string | null>(null), name = by ?? (typed.by || login), author = cleanLogin(name), id = slug(cfg.own!.name)
  const character = cleanCharacter({ ...cfg.own, by: author, look: cfg.look }, id), file = characterFile(character), page = sendPage(character), missing = [!typed.name.trim() && 'a name', !typed.role.trim() && 'what it does', !typed.line.trim() && 'what it says'].filter(Boolean) as string[]
  const ready = !missing.length && !!author && mine
  return (
    <div className="tools">
      <section className="block">
        <h2>Keep it</h2>
        <p className="note">One small file with everything: parts, colors, drawings and words. Open it again with “Open a file”, or give it to a friend.</p>
        <div className="row">
          <button type="button" className="plain" onClick={() => saveFile(`${id}.json`, file, 'application/json')}><Icon name="download" />Save the character</button>
          <button type="button" className="plain" onClick={() => { facePng(cfg, profile).then(b => saveFile(`${id}.png`, b)).catch(() => say('This browser could not make the picture. Try another one.')) }}><Icon name="download" />Save a picture</button>
        </div>
      </section>
      <section className="block offer">
        <h2>Is it awesome? Send it to us</h2>
        <p>Open a pull request with your character. We look at every one. If we love it, it goes into main-character: everybody can choose it, and your name stays on it.</p>
        {missing.length > 0 && <div className="miss"><p className="note bad"><Icon name="alert" />Still missing: {missing.join(', ')}.</p><button type="button" className="plain" onClick={onStory}><Icon name="edit" />Write it</button></div>}
        <Field label="Your GitHub name" value={name} max={39} onChange={v => { setBy(v); change(now => ({ own: { ...now.own, by: cleanLogin(v) } }), 'by') }} invalid={name && !author ? 'A GitHub name has letters, numbers and dashes.' : undefined} />
        <label className="tick"><input type="checkbox" checked={mine} onChange={e => setMine(e.target.checked)} /><span>I made it myself. It is not a character from a film, a game or a comic. Everybody may use it (MIT licence).</span></label>
        {ready ? <a className="go" href={page.url} target="_blank" rel="noreferrer" onClick={() => { void copyText(file) }}><Icon name="merge" />Open the pull request</a> : <button type="button" className="go" disabled><Icon name="merge" />Open the pull request</button>}
        <ol className="way">
          <li>GitHub opens. If it asks, press <b>Fork this repository</b>. That is your own copy, and it is free.</li>
          <li>{page.filled ? 'Your file is already in the page. Is the page empty? Paste: we copied the file for you.' : 'Your character is too big for the address, so we copied it for you. Paste it into the big field.'} The file is called <b>{placeFor(id)}</b>.</li>
          <li>Press <b>Commit changes</b>, then <b>Propose changes</b>, then <b>Create pull request</b>.</li>
        </ol>
        <p className="note">A robot checks the file and draws your character in all four worlds. Then a person looks at it. The library lives at <a href={HOME} target="_blank" rel="noreferrer">{HOME.replace('https://', '')}</a>.</p>
      </section>
    </div>
  )
}
