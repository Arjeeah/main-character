/** Step 4: take the files home and put them on GitHub. */
import { useMemo, useState, type ReactNode } from 'react'
import { allFiles, cleanLogin, configText, heroOf, num, OWN, readmePart, workflow, WORKFLOW_PATH, zip, type Config } from '../src/index.ts'
import { Face, pictures } from './Page.tsx'
import { commands, copyText, facePng, saveFile } from './save.ts'
import type { State } from './state.ts'
import { Icon, Pick, url } from './ui.tsx'

function Copy({ text, children }: { text: string; children: ReactNode }) {
  const [state, setState] = useState<'' | 'yes' | 'no'>('')
  return <button type="button" className="plain" onClick={async () => { setState((await copyText(text)) ? 'yes' : 'no'); setTimeout(() => setState(''), 2500) }}><Icon name={state === 'yes' ? 'check' : 'copy'} /><span aria-live="polite">{state === 'yes' ? 'Copied' : state === 'no' ? 'The browser said no. Select it by hand.' : children}</span></button>
}
const Go = ({ to, children }: { to: string; children: ReactNode }) => <a className="plain" href={to} target="_blank" rel="noreferrer">{children}<Icon name="out" /></a>

/** Before you give your name, the pictures show an example person. That person does not belong in your settings. */
export const settings = (s: State, cfg: Config): string => configText(cleanLogin(s.draft.login) ? cfg : { ...cfg, login: '', name: s.draft.name.trim(), emblem: s.draft.emblem.trim() })

export function Home({ s, cfg, onName, onCreate }: { s: State; cfg: Config; onName: () => void; onCreate?: () => void }) {
  const [busy, setBusy] = useState(false), [done, setDone] = useState(''), [bad, setBad] = useState(''), [faceBad, setFaceBad] = useState(''), [way, setWay] = useState<'web' | 'terminal'>('web')
  // Not from `cfg`: before you give your name, that one holds the name of the example.
  const me = cleanLogin(s.draft.login), repo = `https://github.com/${me}/${me}`, branch = s.profile.home ?? 'main', { name } = heroOf(cfg), file = `${me || 'my'}-readme`
  const files = useMemo(() => allFiles(cfg, s.profile, ''), [cfg, s.profile]), part = useMemo(() => readmePart(cfg, cfg.panels.flatMap(p => pictures(cfg, p, s.profile))), [cfg, s.profile])
  const cover = useMemo(() => { const p = cfg.panels.find(x => x.kind === 'cover') ?? cfg.panels.find(x => x.kind !== 'words'); return p && pictures(cfg, p, s.profile)[0] }, [cfg, s.profile]), daily = workflow(me)
  const take = async () => {
    setBusy(true); setBad('')
    try {
      const code = await fetch(`draw/${cfg.type}.mjs`).then(r => (r.ok && /javascript/.test(r.headers.get('content-type') ?? '') ? r.text() : ''), () => '')
      if (!code) throw new Error('The daily program could not be loaded. Check your connection and try again.')
      const data = zip(allFiles(cfg, s.profile, code))
      saveFile(`${file}.zip`, data, 'application/zip')
      setDone(`${file}.zip, ${num(data.length / 1024)} KB`)
    } catch (e) { setBad(e instanceof Error ? e.message : String(e)) } finally { setBusy(false) }
  }
  return (
    <main className="home">
      <div className="home-head">
        <div>
          <h1 tabIndex={-1}>Take it home</h1>
          <p className="lead">One ZIP with your README, all pictures, your settings, and the small program that draws them again every day.</p>
          {me ? <button type="button" className="go big" onClick={take} disabled={busy}><Icon name="download" />{busy ? 'Packing…' : 'Download my README'}</button> : <button type="button" className="go big" onClick={onName}>Add your GitHub name first<Icon name="next" /></button>}
          <p className={bad ? 'note bad' : 'note'} role="status">{bad ? <><Icon name="alert" />{bad}</> : done ? <><Icon name="check" />Saved {done}.</> : me ? 'Nothing is uploaded. Your browser makes the file.' : 'The daily drawing needs to know whose year it is.'}</p>
          {!!me && s.profile.sample && <p className="card warn"><Icon name="alert" /><span>The year in these pictures is an example. Do step 3 below, and your real year replaces it a minute later.</span></p>}
        </div>
        {cover && <img className="home-cover" src={url(cover.wide.svg)} alt={cover.alt} width={cover.wide.w} height={cover.wide.h} />}
      </div>

      {!!me && <section className="card steps">
        <h2>Put it on GitHub</h2>
        <Pick look="tabs" hidden label="How do you want to do it?" value={way} onChange={setWay} options={[{ id: 'web', name: 'In the browser' }, { id: 'terminal', name: 'In the terminal' }]} />
        {way === 'web' ? <ol>
          <li><h3>Make a repo with your own name</h3>{s.profile.home ? <><p>You already have it: <b>{me}/{me}</b>. GitHub shows its README on your profile. Go to step 2.</p><Go to={repo}>Look at the repo</Go></> : <><p>GitHub shows its README on your profile. It must be public and called <b>{me}</b>. If you already have it, go to step 2.</p><Go to={`https://github.com/new?name=${me}&visibility=public`}>Make the repo</Go></>}</li>
          <li><h3>Put the files in</h3><p>Open the ZIP. Drag <b>README.md</b> and the <b>main-character</b> folder onto this page, then press “Commit changes”. If there is a README.md already, this one takes its place. GitHub keeps the old one in the history.</p><p className="on-phone"><b>On a phone?</b> A folder needs a computer. Send the ZIP to yours, open the studio there, press “Open a file”, choose <b>config.json</b> from the ZIP, and go on with this step.</p><Go to={`${repo}/upload/${branch}`}>Open the upload page</Go></li>
          <li><h3>Turn on the daily drawing</h3><p>One more file starts it: <b>{WORKFLOW_PATH}</b>. Computers hide that folder, so add the file here. If the page is empty, copy the file and paste it. Then press “Commit changes”. You do this only once.</p><div className="row"><Go to={`${repo}/new/${branch}?filename=${encodeURIComponent(WORKFLOW_PATH)}&value=${encodeURIComponent(daily)}`}>Add the file</Go><Copy text={daily}>Copy the file</Copy></div></li>
          <li><h3>Look at yourself</h3><p>Your profile is ready. From now on it draws itself again every day.</p><Go to={`https://github.com/${me}`}>Open my profile</Go></li>
        </ol> : <Terminal me={me} file={file} />}
      </section>}

      <div className="home-more">
        <section className="card"><h2>You already have a README?</h2><p>Keep it. Bring only the <b>main-character</b> folder to GitHub, not the new README.md. Then copy this part into your README, where you want the pictures, and leave the two marker lines in. The daily drawing only changes what is between them.</p><Copy text={part}>Copy the README part</Copy></section>
        <section className="card face-card"><Face cfg={cfg} profile={s.profile} /><div><h2>A matching profile picture</h2><p>{name} as a square picture, for GitHub and everywhere else.</p><button type="button" className="plain" onClick={() => { setFaceBad(''); facePng(cfg, s.profile).then(b => saveFile(`${file.replace('-readme', '')}-picture.png`, b)).catch(() => setFaceBad('This browser could not make the picture. Try another one.')) }}><Icon name="download" />Save the picture</button><div role="status">{faceBad && <p className="note bad"><Icon name="alert" />{faceBad}</p>}</div></div></section>
        {onCreate && <section className="card"><h2>{cfg.hero === OWN ? `Is ${name} awesome?` : 'Create your own character'}</h2><p>{cfg.hero === OWN ? 'Then send your character to us as a pull request. If we love it, it goes into main-character, and everybody can choose it, with your name on it.' : 'Every part can be yours: the face, the hair, the clothes, even your own drawings. If it is awesome, send it to us as a pull request, and it may become part of main-character.'}</p><button type="button" className="plain" onClick={onCreate}><Icon name={cfg.hero === OWN ? 'merge' : 'plus'} />{cfg.hero === OWN ? 'Share it' : 'Create one'}</button></section>}
        <section className="card"><h2>Change it later</h2><p>Keep this small settings file. Open it here again and go on where you stopped. It is also in the ZIP.</p><button type="button" className="plain" onClick={() => saveFile('config.json', settings(s, cfg), 'application/json')}><Icon name="download" />Save my settings</button></section>
        <section className="card"><h2>What is in the ZIP</h2><details><summary>{files.length} files</summary><ul className="files">{files.map(f => <li key={f.path}><span>{f.path}</span>{f.path.endsWith('draw.mjs') ? 'about 1 MB' : `${num(Math.max(1, f.data.length / 1024))} KB`}</li>)}</ul></details><p>The characters are original and free to use. The letters and the tool logos have their own licences, see the <a href="credits.txt" target="_blank" rel="noreferrer">credits</a>.</p></section>
      </div>
    </main>
  )
}

function Terminal({ me, file }: { me: string; file: string }) {
  const lines = commands(me, file)
  return <div className="terminal"><p>Download your README first. These lines take the newest ZIP from your Downloads folder, make or open your repo <b>{me}</b>, put the files in and send them to GitHub. You need <a href="https://cli.github.com" target="_blank" rel="noreferrer">the gh tool</a>. A README.md that is already there will be replaced; git keeps the old one.</p><pre tabIndex={0}><code>{lines}</code></pre><Copy text={lines}>Copy the commands</Copy><p>Does GitHub say no to the workflow file? Run <code>gh auth refresh -s workflow</code> once, then the last line again.</p></div>
}
