import { useEffect, useRef } from 'react'
import { projects, studies } from '../content'
import { focus, useStore } from '../state/journey'
import { openProject } from '../state/useJourneyScroll'
import { Stack } from './Chapters'

const asset = (src: string) => (/^https?:/.test(src) ? src : `./projects/${src}`)

/** The sheet beside a billboard. The page behind is held still while it is open. */
export function CloseUp() {
  const id = useStore(focus)
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const open = id !== null

  useEffect(() => {
    const d = dialog.current!
    if (open && !d.open) {
      opener.current = document.activeElement as HTMLElement | null
      d.showModal()
    } else if (!open && d.open) {
      d.close()
      opener.current?.focus({ preventScroll: true })
    }
  }, [open])
  useEffect(() => {
    if (!id) return
    dialog.current!.scrollTop = 0
    heading.current?.focus({ preventScroll: true })
  }, [id])

  const i = projects.findIndex((p) => p.id === id)
  const p = projects[i]
  const s = p && studies[p.id]
  const step = (n: number) => openProject(projects[(i + n + projects.length) % projects.length].id)

  return (
    <dialog
      ref={dialog}
      className="closeup"
      aria-labelledby="closeup-title"
      data-lenis-prevent
      onClose={() => focus.set(null)}
      onClick={(e) => e.target === dialog.current && focus.set(null)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1)
        if (e.key === 'ArrowLeft') step(-1)
      }}
    >
      {p && s && (
        <div className="sheet" key={p.id}>
          <h2 id="closeup-title" ref={heading} tabIndex={-1}>{p.title}</h2>
          <p className="meta">{p.kind}</p>
          {s.media?.map((m) => (
            <figure key={m.src} className="media">
              {m.type === 'video' ? <video src={asset(m.src)} controls muted loop playsInline preload="metadata" aria-label={m.alt} /> : <img src={asset(m.src)} alt={m.alt} loading="lazy" />}
            </figure>
          ))}
          {s.numbers && (
            <dl className="numbers">
              {s.numbers.map(([n, label]) => <div key={label}><dt>{n}</dt><dd>{label}</dd></div>)}
            </dl>
          )}
          <h3>What it's for</h3>
          <p>{s.need}</p>
          <h3>What I built</h3>
          <ul className="points">{s.built.map((b) => <li key={b}>{b}</li>)}</ul>
          <h3>How it fits together</h3>
          <ol className="flow">
            {s.flow.map((f) => <li key={f.label} className={f.mine ? 'mine' : undefined}>{f.label}{!f.mine && <span className="sr"> (not my part)</span>}</li>)}
          </ol>
          {s.flow.some((f) => !f.mine) && <p className="key">Yellow marks the parts I worked on.</p>}
          {s.hard && <><h3>What was hard</h3><p>{s.hard}</p></>}
          {s.result && <><h3>Result</h3><p>{s.result}</p></>}
          <Stack items={p.stack} />
          {p.link && <a className="link" href={p.link.href} target="_blank" rel="noreferrer">{p.link.label}</a>}
          {s.note && <p className="note">{s.note}</p>}
        </div>
      )}
      <div className="sheet-bar">
        <button type="button" className="btn" onClick={() => step(-1)}>Previous</button>
        <button type="button" className="btn" onClick={() => step(1)}>Next</button>
        <button type="button" className="btn primary" onClick={() => focus.set(null)}>Back to the road</button>
      </div>
    </dialog>
  )
}
