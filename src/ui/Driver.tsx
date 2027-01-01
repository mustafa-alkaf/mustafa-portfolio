import { useEffect, useRef, useState, type FormEvent } from 'react'
import { answer, askServer, DRIVER_URL, greeting, type Action, type Command, type Reply, type Turn } from '../driver'
import { chatOpen, driving, passing, playing, quickView, raining, reducedMotion, setTheme, useStore } from '../state/journey'
import { goTo, openProject } from '../state/useJourneyScroll'

type Line = Turn & Omit<Reply, 'text'>

/** The driver, drawn like the one at the wheel. */
const Face = () => (
  <svg className="face" viewBox="0 0 48 48" aria-hidden="true">
    <circle cx="24" cy="24" r="24" fill="#0f8f5f" />
    <path d="M7 48c0-10 7-14 17-14s17 4 17 14z" fill="#2c5fb8" />
    <path d="M20 29h8v7q-4 4-8 0z" fill="#9c6845" />
    <ellipse cx="24" cy="22" rx="9.6" ry="11" fill="#b97f58" />
    <path d="M13.6 21c-1-9 4-13.500 10.400-13.500S35.400 12 34.400 21c-1.400-4-3-6-4-6.500-4 1.600-9 1.500-12.800 0-1 .5-2.600 2.500-4 6.500z" fill="#221a17" />
    <circle cx="20.200" cy="21.500" r="1.300" fill="#221a17" /><circle cx="27.800" cy="21.500" r="1.300" fill="#221a17" />
    <path d="M19.400 27q4.600-2.600 9.200 0-1.800 1.600-4.600.7-2.800.9-4.600-.7z" fill="#221a17" />
  </svg>
)

const commands: Record<Command, () => void> = {
  rain: () => raining.set(true),
  dry: () => raining.set(false),
  night: () => setTheme('dark'),
  day: () => setTheme('light'),
  play: () => { chatOpen.set(false); playing.set(true) },
  drive: () => { chatOpen.set(false); playing.set(false); driving.set(true) },
  quick: () => { playing.set(false); quickView.set(true) },
}

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms))

function Do({ action }: { action: Action }) {
  if (action.kind === 'link') {
    const web = action.href.startsWith('http')
    return <a href={action.href} download={action.file} target={web ? '_blank' : undefined} rel={web ? 'noreferrer' : undefined}>{action.label}</a>
  }
  const leave = () => {
    if (window.innerWidth < 720 || action.project) chatOpen.set(false)
    ;(action.project ? openProject : goTo)(action.id)
  }
  return <button type="button" onClick={leave}>{action.label}</button>
}

export function Driver() {
  const open = useStore(chatOpen)
  const stop = useStore(passing)
  const [lines, setLines] = useState<Line[]>([])
  const [busy, setBusy] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const request = useRef<AbortController | null>(null)

  useEffect(() => {
    if (!open) return
    if (window.matchMedia('(pointer: fine)').matches) input.current?.focus({ preventScroll: true })
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && chatOpen.set(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open])
  useEffect(() => {
    // Long answers start at the question, so the first words are never scrolled away.
    const box = log.current
    const asked = [...(box?.querySelectorAll<HTMLElement>('.line.user') ?? [])].pop()
    box?.scrollTo({ top: asked ? asked.offsetTop - 14 : 0, behavior: reducedMotion ? 'auto' : 'smooth' })
  }, [lines, busy, open])
  useEffect(() => () => request.current?.abort(), [])

  const ask = async (text: string) => {
    const question = text.trim().slice(0, 300)
    if (!question || busy) return
    const topic = [...lines].reverse().find((l) => l.topic)?.topic
    const { text: said, ...extras } = answer(question, topic)
    const asked: Line[] = [...lines, { role: 'user', text: question }]
    setLines(asked)
    setBusy(true)
    if (input.current) input.current.value = ''
    let reply: Line = { role: 'assistant', text: said, ...extras }
    if (DRIVER_URL && !extras.run) {
      const control = (request.current = new AbortController())
      const limit = setTimeout(() => control.abort(), 30000)
      try {
        let heard = ''
        await askServer(asked.slice(-7).map(({ role, text }) => ({ role, text })), control.signal, (soFar) => {
          heard = soFar
          setLines([...asked, { role: 'assistant', text: soFar }])
        })
        reply = { ...reply, text: heard }
      } catch {
        // Server asleep, over its limit or cut off: fall back to the built-in answer.
      }
      clearTimeout(limit)
    } else if (!reducedMotion) await pause(520)
    setBusy(false)
    setLines([...asked, reply])
    if (extras.run) {
      if (!reducedMotion) await pause(extras.run === 'play' || extras.run === 'drive' || extras.run === 'quick' ? 900 : 250)
      commands[extras.run]()
    }
  }

  if (!open) return null
  const last = lines[lines.length - 1]
  const hello = greeting(stop)
  const waiting = busy && last?.role === 'user'
  const next = busy ? [] : ((last ? last.next : hello.next) ?? [])
  return (
    <section className="chat" aria-label="Ask the driver" data-lenis-prevent>
      <header>
        <Face />
        <div>
          <h2>Ask the driver</h2>
          <p>Knows this road by heart</p>
        </div>
        <button type="button" className="chat-close" onClick={() => chatOpen.set(false)}>Close</button>
      </header>
      <div className="chat-log" ref={log} role="log">
        {lines.length === 0 && <div className="line assistant" key={hello.text}><p>{hello.text}</p></div>}
        {lines.map((l, i) => (
          <div key={i} className={`line ${l.role}`}>
            <p>{l.text}</p>
            {l.tags && <ul className="tags">{l.tags.map((t) => <li key={t}>{t}</li>)}</ul>}
            {l.actions && <div className="line-actions">{l.actions.map((a) => <Do key={a.label} action={a} />)}</div>}
          </div>
        ))}
        {waiting && <div className="line assistant dots" aria-label="The driver is thinking"><i /><i /><i /></div>}
        {next.length > 0 && (
          <div className="starters" role="group" aria-label="Suggested questions">{next.map((s) => <button key={s} type="button" onClick={() => void ask(s)}>{s}</button>)}</div>
        )}
      </div>
      <form onSubmit={(e: FormEvent) => { e.preventDefault(); void ask(input.current!.value) }}>
        <input ref={input} type="text" aria-label="Your question" placeholder="Ask, or say “make it rain”" maxLength={300} autoComplete="off" enterKeyHint="send" />
        <button type="submit" className="btn primary" disabled={busy}>Ask</button>
      </form>
      <p className="chat-note">{DRIVER_URL ? "Written by AI from this site's content, so it can make mistakes. Please don't share private details." : "Answers come straight from this site's content."}</p>
    </section>
  )
}
