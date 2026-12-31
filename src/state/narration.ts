import { say } from '../content'
import { narrating, passing, playing } from './journey'

/** Reads the captions aloud with the browser's own voices. Off until the visitor switches it on. */
export const canSpeak = 'speechSynthesis' in window

export const voice = { busy: false, line: '' }
let settle = 0
let limit = 0
let current: SpeechSynthesisUtterance | null = null

/** Spelled the way they are said. */
const spoken: [RegExp, string][] = [
  [/C#/g, 'C sharp'], [/ASP\.NET/g, 'A S P dot net'], [/\bEHR\b/g, 'E H R'], [/\bEPHD\b/g, 'E P H D'], [/\bHRMS\b/g, 'H R M S'],
  [/\bHR\b/g, 'H R'], [/\bUI\b/g, 'U I'], [/\bAPI\b/g, 'A P I'], [/\bAI\b/g, 'A I'], [/YOLOv3/g, 'yolo version 3'], [/M\.Tech/g, 'M Tech'],
]

function pick() {
  const all = speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en'))
  const score = (v: SpeechSynthesisVoice) =>
    (/natural|neural|enhanced|premium|google/i.test(v.name) ? 4 : 0) + (/en[-_]IN/i.test(v.lang) ? 3 : /en[-_](GB|US)/i.test(v.lang) ? 1 : 0) + (v.default ? 1 : 0)
  return all.sort((a, b) => score(b) - score(a))[0]
}

function done() {
  clearTimeout(limit)
  voice.busy = false
  current = null
  if (narrating.get() && passing.get() !== voice.line) queue()
}

function speak() {
  const id = passing.get()
  if (!narrating.get() || voice.busy || id === voice.line || !say[id]) return
  voice.line = id
  try {
    const u = new SpeechSynthesisUtterance(spoken.reduce((t, [from, to]) => t.replace(from, to), say[id]))
    const v = pick()
    if (v) u.voice = v
    u.lang = v?.lang ?? 'en-IN'
    u.onend = u.onerror = () => current === u && done()
    speechSynthesis.speak(u)
    current = u
    voice.busy = true
    // Some browsers never report the end; don't let that stall the film.
    limit = window.setTimeout(() => {
      speechSynthesis.cancel()
      if (current === u) done()
    }, 11000)
  } catch (e) {
    console.warn('Narration is not available', e) // the captions still show
  }
}

/** Waits until the auto has settled on a stop, so a jump down the road doesn't read out every sign. */
function queue() {
  clearTimeout(settle)
  settle = window.setTimeout(speak, 350)
}
passing.subscribe(() => narrating.get() && queue())

/** Call from a click: browsers only allow speech after one. */
export function setNarrating(on: boolean) {
  narrating.set(on)
  if (!canSpeak) return
  speechSynthesis.cancel()
  clearTimeout(settle)
  clearTimeout(limit)
  voice.busy = false
  voice.line = ''
  current = null
  if (on) speak()
}
window.addEventListener('pagehide', () => canSpeak && speechSynthesis.cancel())

/** While the film plays itself, it waits at a stop until its line has been read. */
export const filmWaits = () => playing.get() && voice.busy && voice.line !== passing.get()
