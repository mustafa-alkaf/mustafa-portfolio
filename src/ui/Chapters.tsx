import { useState, type ReactNode } from 'react'
import {
  about, activities, certifications, coins, contactLine, education, hero, jobs, now, person, posts, projects, skills, timeline,
} from '../content'
import { collected, jackpot, quickView, useStore } from '../state/journey'
import { goTo, openProject } from '../state/useJourneyScroll'

function Panel({ stop, side = 'left', children }: { stop: string; side?: 'left' | 'right'; children: ReactNode }) {
  return (
    <div className={`scene ${side}`}>
      <div className="panel" data-stop={stop}>{children}</div>
    </div>
  )
}

/** Overhead road sign that opens a chapter. */
function Gantry({ stop, title, children }: { stop: string; title: string; children: ReactNode }) {
  return (
    <div className="scene gantry-scene">
      <div className="gantry" data-stop={stop}>
        <h2>{title}</h2>
        <p>{children}</p>
      </div>
    </div>
  )
}

export const Stack = ({ items }: { items: string[] }) => (
  <ul className="stack" aria-label="Tech stack">
    {items.map((s) => <li key={s}>{s}</li>)}
  </ul>
)

function SkillCoins() {
  const got = useStore(collected)
  return (
    <ul className="coins" aria-label="Core skills">
      {coins.map((c, i) => <li key={c} className={i < got ? 'got' : undefined}>{c}</li>)}
    </ul>
  )
}

function Arrived() {
  return useStore(jackpot) ? <p className="arrived"><span className="coin" aria-hidden="true" />You arrived with all eight skills. The fireworks are for you.</p> : null
}

function CopyEmail() {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  return (
    <button
      type="button"
      className="btn"
      onClick={() =>
        navigator.clipboard.writeText(person.email).then(
          () => setState('copied'),
          () => setState('failed'),
        )
      }
    >
      <span aria-live="polite">{state === 'copied' ? 'Email copied' : state === 'failed' ? "Couldn't copy; select it above" : 'Copy email'}</span>
    </button>
  )
}

export function Chapters() {
  const jump = (id: string) => (e: { preventDefault(): void }) => {
    e.preventDefault()
    goTo(id)
  }
  return (
    <main>
      <section id="home" data-chapter="home" className="home">
        <div className="hero" data-stop="home">
          <h1>{hero.headline}</h1>
          <p className="hero-sub">{hero.sub}</p>
          <p className="hero-support">{hero.support}</p>
          <div className="actions">
            <a className="btn primary" href="#projects" onClick={jump('projects')}>View my work</a>
            <a className="btn" href="#contact" onClick={jump('contact')}>Get in touch</a>
            <a className="btn" href="./resume.pdf" download="Habeeb-Mustafa-Alkaf-Resume.pdf">Download resume</a>
          </div>
          <button type="button" className="short" onClick={() => quickView.set(true)}>Short on time? Read it all on one page</button>
        </div>
      </section>

      <section id="about" data-chapter="about">
        <Panel stop="about">
          <h2>About me</h2>
          {about.paragraphs.map((p) => <p key={p}>{p}</p>)}
        </Panel>
        <Panel stop="facts">
          <h3>Quick facts</h3>
          <dl className="facts">
            {about.facts.map(([n, label]) => (
              <div key={n}><dt>{n}</dt><dd>{label}</dd></div>
            ))}
          </dl>
        </Panel>
      </section>

      <section id="experience" data-chapter="experience">
        <div className="scenic" data-stop="bridge" />
        {jobs.map((j, i) => (
          <Panel key={j.id} stop={j.id} side="right">
            {i === 0 && <h2>Work experience</h2>}
            <h3>{j.role}</h3>
            <p className="meta">{j.org}<br />{j.type}, {j.when}, Hyderabad</p>
            <ul className="points">{j.points.map((p) => <li key={p}>{p}</li>)}</ul>
            <Stack items={j.stack} />
          </Panel>
        ))}
        <Panel stop="timeline" side="right">
          <h3>Career timeline</h3>
          <ol className="timeline">
            {timeline.map(([when, what]) => <li key={when}><time>{when}</time><span>{what}</span></li>)}
          </ol>
        </Panel>
      </section>

      <section id="projects" data-chapter="projects">
        <Gantry stop="projects-title" title="Projects">
          Nine billboards ahead: company and client work first, then my own. Client code is private, so those are described, not linked. Click any billboard to see it up close.
        </Gantry>
        {projects.map((p) => (
          <Panel key={p.id} stop={p.id}>
            <h3>{p.title}</h3>
            <p className="meta">{p.kind}</p>
            <p>{p.what}</p>
            <ul className="points">{p.points.map((x) => <li key={x}>{x}</li>)}</ul>
            <Stack items={p.stack} />
            <div className="actions">
              <button type="button" className="btn primary" onClick={() => openProject(p.id)}>See it up close</button>
              {p.link && <a className="btn" href={p.link.href} target="_blank" rel="noreferrer">{p.link.label}</a>}
            </div>
          </Panel>
        ))}
      </section>

      <section id="skills" data-chapter="skills">
        <Gantry stop="skills-title" title="Skills">Collect all eight on the way through.</Gantry>
        <div className="coin-run" />
        <Panel stop="skills" side="right">
          <h3>Tech stack</h3>
          <SkillCoins />
          <dl className="groups">
            {skills.map(([g, items]) => <div key={g}><dt>{g}</dt><dd>{items.join(', ')}</dd></div>)}
          </dl>
        </Panel>
      </section>

      <section id="education" data-chapter="education">
        <Panel stop="education" side="right">
          <h2>Education</h2>
          {education.map((e) => (
            <div key={e.title} className="entry">
              <h3>{e.title}</h3>
              <p className="meta">{e.org}<br />{e.when}</p>
              <p>{e.detail}</p>
            </div>
          ))}
        </Panel>
        <Panel stop="certifications" side="right">
          <h3>Certifications and training</h3>
          <dl className="groups">
            {certifications.map(([c, by]) => <div key={c}><dt>{c}</dt><dd>{by}</dd></div>)}
          </dl>
        </Panel>
      </section>

      <section id="activities" data-chapter="activities">
        <Panel stop="activities">
          <h2>Leadership and activities</h2>
          {activities.map(([role, where, what]) => (
            <div key={role} className="entry">
              <h3>{role}</h3>
              <p className="meta">{where}</p>
              <p>{what}</p>
            </div>
          ))}
        </Panel>
        <Panel stop="now" side="right">
          <h3>What I'm working on now</h3>
          <ul className="points">{now.map((n) => <li key={n}>{n}</li>)}</ul>
          <h3 className="second">Writing</h3>
          <ul className="points">{posts.map((p) => <li key={p}>{p}</li>)}</ul>
          <a className="link" href={person.linkedin} target="_blank" rel="noreferrer">Read my posts on LinkedIn</a>
        </Panel>
      </section>

      <section id="contact" data-chapter="contact">
        <Panel stop="contact">
          <h2>Get in touch</h2>
          <Arrived />
          <p className="lead">{contactLine}</p>
          <a className="email" href={`mailto:${person.email}`}>{person.email}</a>
          <div className="actions">
            <a className="btn primary" href={`mailto:${person.email}`}>Send an email</a>
            <CopyEmail />
          </div>
          <div className="actions tight">
            <a className="link" href={person.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            <a className="link" href={person.github} target="_blank" rel="noreferrer">GitHub</a>
            <a className="link" href="./resume.pdf" download="Habeeb-Mustafa-Alkaf-Resume.pdf">Resume</a>
          </div>
          <p className="colophon">{person.name}, Hyderabad, Telangana, India</p>
        </Panel>
      </section>
    </main>
  )
}
