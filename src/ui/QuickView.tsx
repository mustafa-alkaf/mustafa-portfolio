import { useEffect, useRef } from 'react'
import { about, aiStory, certifications, education, hero, jobs, person, projects, skills, skillStops } from '../content'
import { quickView, useStore } from '../state/journey'
import { Proof } from './Chapters'

/** The whole portfolio as one plain page, for people with two minutes. */
export function QuickView() {
  const open = useStore(quickView)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = dialog.current!
    if (open && !d.open) {
      d.showModal()
      d.scrollTop = 0
    } else if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={dialog} className="quick" aria-labelledby="quick-title" data-lenis-prevent onClose={() => quickView.set(false)}>
      <div className="quick-top">
        <button type="button" className="btn primary" onClick={() => quickView.set(false)}>Back to the drive</button>
        <a className="btn" href="./resume.pdf" download="Habeeb-Mustafa-Alkaf-Resume.pdf">Download resume</a>
      </div>
      <div className="quick-page">
        <header>
          <h2 id="quick-title">{person.name}</h2>
          <p className="lead">{hero.support}</p>
          <p className="quick-links">
            <a className="link" href={`mailto:${person.email}`}>{person.email}</a>
            <a className="link" href={person.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            <a className="link" href={person.github} target="_blank" rel="noreferrer">GitHub</a>
          </p>
        </header>
        <p>{about.paragraphs[0]}</p>
        <dl className="quick-facts">
          {about.facts.map(([n, label]) => <div key={n}><dt>{n}</dt><dd>{label}</dd></div>)}
        </dl>

        <h3>Skills, and where I used them</h3>
        <Proof core={skillStops.flatMap((s) => s.core)} />
        <h4 className="full">Full list</h4>
        <dl className="groups">{skills.map(([g, items]) => <div key={g}><dt>{g}</dt><dd>{items.join(', ')}</dd></div>)}</dl>

        <h3>Experience</h3>
        {jobs.map((j) => (
          <div key={j.id} className="quick-row">
            <p className="when">{j.when}</p>
            <div>
              <h4>{j.role}, {j.org}</h4>
              <ul className="points">{j.points.slice(0, 3).map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          </div>
        ))}

        <h3>Projects</h3>
        <ul className="quick-projects">
          {projects.map((p) => (
            <li key={p.id}>
              <h4>{p.title}</h4>
              <p>{p.what} {p.points[0]}</p>
              <p className="meta">{p.stack.join(', ')}</p>
              {p.link && <a className="link" href={p.link.href} target="_blank" rel="noreferrer">{p.link.label}</a>}
            </li>
          ))}
        </ul>

        <h3>{aiStory.title}</h3>
        {aiStory.paragraphs.slice(2).map((p) => <p key={p} className="gap">{p}</p>)}
        <a className="link" href={aiStory.link.href} target="_blank" rel="noreferrer">{aiStory.link.label}</a>
        <p className="meta">{aiStory.note}</p>

        <h3>Education</h3>
        {education.map((e) => (
          <div key={e.title} className="quick-row">
            <p className="when">{e.when}</p>
            <div><h4>{e.title}</h4><p>{e.org}</p></div>
          </div>
        ))}

        <h3>Certifications and training</h3>
        <ul className="points">{certifications.map(([c, by]) => <li key={c}>{c}, {by}</li>)}</ul>
      </div>
    </dialog>
  )
}
