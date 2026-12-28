import { useEffect, useRef, useState, type FormEvent } from 'react'
import { answer, askServer, DRIVER_URL, starters, type Reply, type Turn } from '../driver'
import { chatOpen, useStore } from '../state/journey'
import { goTo, openProject } from '../state/useJourneyScroll'

type Line = Turn & { go?: Reply['go'] }

export function Driver() {
  const open = useStore(chatOpen)
  const [lines, setLines] = useState<Line[]>([])
  const [busy, setBusy] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const request = useRef<AbortController | null>(null)

  useEffect(() => {
    if (!open) return
    input.current?.focus({ preventScroll: true })
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && chatOpen.set(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open])
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight })
  }, [lines, busy])
  useEffect(() => () => request.current?.abort(), [])

  const ask = async (text: string) => {
    const question = text.trim().slice(0, 300)
    if (!question || busy) return
    const known = answer(question)
    const asked: Line[] = [...lines, { role: 'user', text: question }]
    setLines(asked)
    if (input.current) input.current.value = ''
    let reply: Line = { role: 'assistant', text: known.text, go: known.go }
    if (DRIVER_URL) {
      setBusy(true)
      const control = (request.current = new AbortController())
      const limit = setTimeout(() => control.abort(), 30000)
      try {
        await askServer(asked.slice(-7).map(({ role, text }) => ({ role, text })), control.signal, (soFar) => {
          reply = { role: 'assistant', text: soFar }
          setLines([...asked, reply])
        })
        reply = { ...reply, go: known.go }
      } catch {
        // Server asleep, over its limit or cut off: fall back to the built-in answer.
        reply = { role: 'assistant', text: known.text, go: known.go }
      }
      clearTimeout(limit)
      setBusy(false)
    }
    setLines([...asked, reply])
  }

  if (!open) return null
  const waiting = busy && lines[lines.length - 1]?.role === 'user'
  return (
    <section className="chat" aria-label="Ask the driver" data-lenis-prevent>
      <header>
        <h2>Ask the driver</h2>
        <button type="button" className="chat-close" onClick={() => chatOpen.set(false)}>Close</button>
      </header>
      <div className="chat-log" ref={log} role="log">
        <p className="line assistant">Where to? Ask me anything about Mustafa's work, and I'll take you there.</p>
        {lines.map((l, i) => (
          <div key={i} className={`line ${l.role}`}>
            <p>{l.text}</p>
            {l.go && (
              <button type="button" onClick={() => { if (window.innerWidth < 720 || l.go!.project) chatOpen.set(false); (l.go!.project ? openProject : goTo)(l.go!.id) }}>{l.go.label}</button>
            )}
          </div>
        ))}
        {waiting && <p className="line assistant">Thinking…</p>}
        {lines.length === 0 && (
          <div className="starters">{starters.map((s) => <button key={s} type="button" onClick={() => void ask(s)}>{s}</button>)}</div>
        )}
      </div>
      <form onSubmit={(e: FormEvent) => { e.preventDefault(); void ask(input.current!.value) }}>
        <input ref={input} type="text" aria-label="Your question" placeholder="Ask about skills, projects…" maxLength={300} autoComplete="off" enterKeyHint="send" />
        <button type="submit" className="btn primary" disabled={busy}>Ask</button>
      </form>
      <p className="chat-note">{DRIVER_URL ? "Written by AI from this site's content, so it can make mistakes. Please don't share private details." : "Answers are looked up in this site's content."}</p>
    </section>
  )
}
