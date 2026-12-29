/** Everything that goes into the README repo. */
import { drawPanel, FOLDER, type Picture } from './draw.ts'
import type { Config } from './model.ts'
import { digest, type Profile } from './profile.ts'
import { newReadme } from './readme.ts'
import { workflow, WORKFLOW_PATH } from './workflow.ts'
import type { OutFile } from './zip.ts'

export const drawAll = (cfg: Config, profile: Profile): Picture[] => { const s = digest(profile); return cfg.panels.flatMap(p => drawPanel(cfg, p, profile, s)) }

export const pictureFiles = (pictures: Picture[]): OutFile[] =>
  pictures.flatMap(p => [{ path: `${FOLDER}/${p.name}.svg`, data: p.wide.svg }, ...(p.phone ? [{ path: `${FOLDER}/${p.name}-phone.svg`, data: p.phone.svg }] : [])])

export const configText = (cfg: Config): string => JSON.stringify(cfg, null, 2) + '\n'

/** The README, the pictures, the settings, the program that draws them again, and the daily workflow. */
export function allFiles(cfg: Config, profile: Profile, drawCode: string): OutFile[] {
  const pictures = drawAll(cfg, profile)
  return [
    { path: 'README.md', data: newReadme(cfg, pictures) }, ...pictureFiles(pictures),
    { path: `${FOLDER}/config.json`, data: configText(cfg) }, { path: `${FOLDER}/draw.mjs`, data: drawCode }, { path: WORKFLOW_PATH, data: workflow(cfg.login) },
  ]
}
