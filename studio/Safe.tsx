/** If a screen ever breaks, people get their work back instead of an empty page. */
import { Component, type ReactNode } from 'react'
import { forget } from './state.ts'
import { Icon } from './ui.tsx'

export class Safe extends Component<{ children: ReactNode }, { broken: string }> {
  state = { broken: '' }
  static getDerivedStateFromError(e: unknown) { return { broken: e instanceof Error ? e.message : String(e) } }
  render() {
    if (!this.state.broken) return this.props.children
    return (
      <main className="oops"><section className="card">
        <h1 tabIndex={-1}>Something broke</h1>
        <p>Your work is saved in this browser. Load the page again to go on.</p>
        <p className="note"><Icon name="alert" />{this.state.broken}</p>
        <div className="row"><button type="button" className="go" onClick={() => location.reload()}>Load again</button><button type="button" className="plain" onClick={() => { forget(); location.reload() }}>Start from zero</button></div>
      </section></main>
    )
  }
}
