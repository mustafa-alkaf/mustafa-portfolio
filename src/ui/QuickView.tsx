import { useEffect, useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react'
import { about, activities, aiStory, certifications, contactLine, education, hero, jobs, person, projects, shortSkill, skills, skillStops, usedIn, type Project } from '../content'
import { quickView, reducedMotion, theme, useStore } from '../state/journey'
import { openProject } from '../state/useJourneyScroll'
import { boardArt } from '../world/paint'
import { CopyEmail, Stack } from './Chapters'
import { MiniAuto, ThemeSwitch } from './Hud'
import { TinyNet } from './TinyNet'
import '../quick.css'

const sections = [['top', 'Home'], ['work', 'Experience'], ['projects', 'Projects'], ['skills', 'Skills'], ['ai', 'AI'], ['studies', 'Education'], ['beyond', 'Activities'], ['contact', 'Contact']] as const
const RESUME = { href: './resume.pdf', download: 'Habeeb-Mustafa-Alkaf-Resume.pdf' }
const atWork = projects.filter((p) => /^(Professional|Company)/.test(p.kind))
const own = projects.filter((p) => !atWork.includes(p))
const road = [...jobs].reverse()
/** Keeps hyphenated words such as "A-Z" on one line. */
const whole = (s: string) => s.replace(/-(?=\w)/g, '-\u2060')
const leave = () => quickView.set(false)

const glide = (id: string) => document.getElementById(`q-${id}`)?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })

/** A picture of the city that follows the day and night switch. */
function Scene({ name, alt }: { name: string; alt: string }) {
  const t = useStore(theme)
  return <img src={`./scenes/${name}-${t === 'dark' ? 'night' : 'day'}.webp`} alt={alt} />
}

/** Counts up the number inside a fact such as "100+" once it is on screen. */
function Count({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const [digits] = value.match(/[\d.]+/)!
    const places = digits.split('.')[1]?.length ?? 0
    const el = ref.current!
    if (reducedMotion) return
    const show = (k: number) => (el.textContent = value.replace(digits, (+digits * k).toFixed(places)))
    show(0)
    let raf = 0
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      seen.disconnect()
      const from = performance.now()
      const tick = (now: number) => {
        const t = Math.min(Math.max((now - from) / 1400, 0), 1)
        show(1 - (1 - t) ** 4)
        if (t < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    })
    seen.observe(el)
    return () => {
      seen.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [value])
  return <><span ref={ref} aria-hidden="true">{value}</span><span className="sr">{value}</span></>
}

/** The same painting that hangs beside the road. */
function Billboard({ project }: { project: Project }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const art = boardArt(project)
    ref.current!.replaceChildren(art.image as HTMLCanvasElement)
    art.dispose()
  }, [project])
  return <div className="q-board" aria-hidden="true"><div ref={ref} /></div>
}

function ProjectCard({ p }: { p: Project }) {
  return (
    <li id={`q-${p.id}`} className="q-project" data-see>
      <Billboard project={p} />
      <div className="q-card">
        <h4>{whole(p.title)}</h4>
        <p className="meta">{p.kind}</p>
        <p>{p.what} {p.points[0]}</p>
        <Stack items={p.stack} />
        <div className="actions tight">
          <button type="button" className="link" onClick={() => { leave(); openProject(p.id) }}>See it on the road</button>
          {p.link && <a className="link" href={p.link.href} target="_blank" rel="noreferrer">{p.link.label}</a>}
        </div>
      </div>
    </li>
  )
}

const flash = (id: string) => {
  glide(id)
  const el = document.getElementById(`q-${id}`)
  el?.classList.remove('q-flash')
  requestAnimationFrame(() => el?.classList.add('q-flash'))
}

/** Fifteen emergencies, and how many were caught. */
const Caught = ({ label, n }: { label: string; n: number }) => (
  <div className="q-caught">
    <p><b>{n} of 15</b> {label}</p>
    <div aria-hidden="true">{Array.from({ length: 15 }, (_, i) => <i key={i} className={i < n ? 'hit' : undefined} style={{ transitionDelay: `${i * 70}ms` }} />)}</div>
  </div>
)

const Bunting = () => <div className="q-bunting" aria-hidden="true">{Array.from({ length: 30 }, (_, i) => <i key={i} />)}</div>

function Band({ id, children }: { id: string; children: ReactNode }) {
  return <section id={`q-${id}`} className={`q-band q-${id}`}><div className="q-in">{children}</div></section>
}

/** Keeps the menu, the little auto on it and the reveals in step with the scroll. */
function useScrolling(dialog: RefObject<HTMLDialogElement | null>) {
  useEffect(() => {
    const d = dialog.current!
    const links = [...d.querySelectorAll<HTMLElement>('.q-nav a')]
    const bands = sections.map(([id]) => document.getElementById(`q-${id}`)!)
    const marker = d.querySelector<HTMLElement>('.q-bar .marker')!
    let raf = 0
    let current = -1
    const update = () => {
      raf = 0
      const k = d.scrollTop / Math.max(d.scrollHeight - d.clientHeight, 1)
      marker.style.transform = `translateX(${(24 + k * (d.clientWidth - 48)).toFixed(1)}px)`
      d.style.setProperty('--y', String(Math.round(d.scrollTop)))
      const line = d.clientHeight * 0.4
      let i = k > 0.995 ? bands.length - 1 : 0
      bands.forEach((b, n) => { if (b.getBoundingClientRect().top < line) i = Math.max(i, n) })
      if (i === current) return
      current = i
      links.forEach((l, n) => (n === i ? l.setAttribute('aria-current', 'location') : l.removeAttribute('aria-current')))
      // On phones the menu is a strip that scrolls sideways.
      const strip = links[0].parentElement!
      strip.scrollTo({ left: links[i].offsetLeft - strip.clientWidth / 2 + links[i].offsetWidth / 2, behavior: reducedMotion ? 'auto' : 'smooth' })
    }
    const ask = () => (raf ||= requestAnimationFrame(update))
    update()
    d.addEventListener('scroll', ask, { passive: true })
    window.addEventListener('resize', ask)
    const seen = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return
      e.target.classList.add('seen')
      seen.unobserve(e.target)
    }), { rootMargin: '0px 0px -14% 0px' })
    d.querySelectorAll('[data-see]').forEach((el) => seen.observe(el))
    return () => {
      cancelAnimationFrame(raf)
      seen.disconnect()
      d.removeEventListener('scroll', ask)
      window.removeEventListener('resize', ask)
    }
  }, [dialog])
}

function Page({ dialog }: { dialog: RefObject<HTMLDialogElement | null> }) {
  useScrolling(dialog)
  return (
    <>
      <header className="q-bar">
        <nav className="q-nav" aria-label="On this page">
          {sections.map(([id, label]) => <a key={id} href={`#q-${id}`} onClick={(e) => { e.preventDefault(); glide(id) }}>{label}</a>)}
        </nav>
        <div className="q-tools">
          <ThemeSwitch />
          <button type="button" className="btn primary" onClick={leave}>Back to the drive</button>
        </div>
        <span className="marker"><MiniAuto /></span>
      </header>

      <Band id="top">
        <div className="q-intro">
          <h2 id="quick-title">{person.name}</h2>
          <p className="q-role">{hero.support}</p>
          <p>{about.paragraphs[0]}</p>
          <div className="actions">
            <button type="button" className="btn primary" onClick={() => glide('projects')}>See my projects</button>
            <a className="btn" {...RESUME}>Download resume</a>
          </div>
        </div>
        <div className="q-arch"><Scene name="bridge" alt="Mustafa's yellow auto crossing a cable bridge, from the 3D city on this site" /></div>
      </Band>

      <dl className="q-meter">
        {about.facts.map(([n, label]) => <div key={n}><dt><Count value={n} /></dt><dd>{label}</dd></div>)}
      </dl>

      <Band id="work">
        <div className="q-aside">
          <h3>Experience</h3>
          <p className="lead">One company: intern first, then full-time.</p>
          <div className="q-photo" data-see><Scene name="city" alt="The auto driving into a district of colourful towers" /></div>
        </div>
        <ol className="q-road">
          {road.map((j) => (
            <li key={j.id} data-see>
              <p className="q-sign">{j.step}</p>
              <h4>{j.role}</h4>
              <p className="meta">{j.org}<br />{j.when}</p>
              <ul className="points">{j.points.slice(0, 4).map((x) => <li key={x}>{x}</li>)}</ul>
            </li>
          ))}
        </ol>
      </Band>

      <Band id="projects">
        <h3>Projects</h3>
        <h4 className="q-group">At work</h4>
        <ul className="q-boards">{atWork.map((p) => <ProjectCard key={p.id} p={p} />)}</ul>
        <h4 className="q-group">My own</h4>
        <ul className="q-boards">{own.map((p) => <ProjectCard key={p.id} p={p} />)}</ul>
      </Band>

      <Band id="skills">
        <h3>Skills, and where I used them</h3>
        <p className="lead">Pick a project to jump to it.</p>
        <div className="q-gantry">
          {skillStops.map(({ id, group, core }) => (
            <div key={id} className={`q-plate ${id}`} data-see>
              <h4>{group}</h4>
              <dl>
                {core.map((s) => (
                  <div key={s}>
                    <dt>{shortSkill(s)}</dt>
                    <dd>{usedIn(s).map((p) => <button key={p.id} type="button" onClick={() => flash(p.id)}>{p.board}</button>)}</dd>
                  </div>
                ))}
              </dl>
              <p><b>Also</b> {skills.find(([g]) => g === group)![1].filter((s) => !core.includes(s)).join(', ')}</p>
            </div>
          ))}
        </div>
        <dl className="q-rest">{skills.filter(([g]) => !skillStops.some((s) => s.group === g)).map(([g, items]) => <div key={g}><dt>{g}</dt><dd>{items.join(', ')}</dd></div>)}</dl>
      </Band>

      <Band id="ai">
        <div>
          <h3>{aiStory.title}</h3>
          {aiStory.paragraphs.slice(2).map((p) => <p key={p}>{p}</p>)}
          <div className="q-chart" data-see>
            <Caught label="emergencies caught by the model alone" n={6} />
            <Caught label="caught with the safety rules in front" n={15} />
          </div>
          <a className="link" href={aiStory.link.href} target="_blank" rel="noreferrer">{aiStory.link.label}</a>
          <p className="meta">{aiStory.note}</p>
        </div>
        <div className="q-net">
          <h4>{aiStory.net.title}</h4>
          <p>{aiStory.net.text}</p>
          <TinyNet />
        </div>
      </Band>

      <div className="q-lawn"><Scene name="college" alt="A pink granite college beside the road, with banners for the B.E. and the M.Tech" /></div>
      <Band id="studies">
        <h3>Education</h3>
        <ul className="q-arcade">
          {education.map((e) => (
            <li key={e.title} data-see>
              <h4>{e.title}</h4>
              <p className="q-when">{e.when}</p>
              <p className="meta">{e.org}</p>
              <p>{e.detail}</p>
            </li>
          ))}
        </ul>
        <h3>Certifications and training</h3>
        <ul className="q-wall">
          {certifications.map(([name, by]) => <li key={name} data-see><div><h4>{whole(name)}</h4><p className="meta">{by}</p><i aria-hidden="true" /></div></li>)}
        </ul>
      </Band>

      <Band id="beyond">
        <Bunting />
        <h3>Leadership and activities</h3>
        <ul className="q-stalls">
          {activities.map(([role, where, what]) => <li key={role} data-see><h4>{role}</h4><p className="meta">{where}</p><p>{what}</p></li>)}
        </ul>
      </Band>

      <Band id="contact">
        <h3>Get in touch</h3>
        <p className="lead">{contactLine}</p>
        <a className="q-mail" href={`mailto:${person.email}`}>{person.email}</a>
        <div className="actions">
          <CopyEmail />
          <a className="btn" href={person.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a className="btn" href={person.github} target="_blank" rel="noreferrer">GitHub</a>
          <a className="btn" {...RESUME}>Download resume</a>
        </div>
        <button type="button" className="link" onClick={() => { leave() }}>Or go back and take the scenic route</button>
      </Band>
      <div className="q-end" aria-hidden="true"><span><MiniAuto /></span></div>
    </>
  )
}

/** The whole portfolio as one page, for people with two minutes. */
export function QuickView() {
  const open = useStore(quickView)
  const dialog = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const d = dialog.current!
    if (open && !d.open) {
      d.showModal()
      d.scrollTop = 0
    } else if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={dialog} className="quick" aria-labelledby="quick-title" data-lenis-prevent onClose={leave}>
      {open && <Page dialog={dialog} />}
    </dialog>
  )
}
