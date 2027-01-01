import { say } from '../content'
import recorded from '../voice.json'
import { stops } from '../world/route'
import { narrating, passing, playing } from './journey'

/**
 * Plays the recorded line for each stop. Off until the visitor switches it on.
 * Recordings come from `npm run narrate`; a line edited since then stays silent and only shows as a caption.
 */
const lines = recorded as Record<string, string>
const file = (id: string) => `${import.meta.env.BASE_URL}voice/${id}.m4a`
const order = Object.keys(stops).sort((a, b) => stops[b] - stops[a])

export const voice = { busy: false, line: '' }
let settle = 0
/** One element for every line: phones only let audio start on an element that was first played by a tap. */
let player: HTMLAudioElement | null = null

function done() {
  voice.busy = false
  if (narrating.get() && passing.get() !== voice.line) queue()
}

function speak() {
  const id = passing.get()
  if (!narrating.get() || voice.busy || id === voice.line || !say[id] || lines[id] !== say[id]) return
  if (!player) {
    player = new Audio()
    player.onended = player.onerror = done
  }
  voice.line = id
  voice.busy = true
  player.src = file(id)
  player.play().catch(() => narrating.get() && done())
  const next = order[order.indexOf(id) + 1]
  if (next) void fetch(file(next)).catch(() => {})
}

/** Waits until the auto has settled on a stop, so a jump down the road doesn't read out every sign. */
function queue() {
  clearTimeout(settle)
  settle = window.setTimeout(speak, 200)
}
passing.subscribe(() => narrating.get() && queue())

/** Call from a click: browsers only allow sound after one. */
export function setNarrating(on: boolean) {
  narrating.set(on)
  clearTimeout(settle)
  player?.pause()
  voice.busy = false
  voice.line = ''
  if (on) speak()
}
document.addEventListener('visibilitychange', () => {
  if (!player || !voice.busy) return
  if (document.hidden) player.pause()
  else void player.play().catch(done)
})

/** While the film plays itself, it waits at a stop until its line has been read. */
export const filmWaits = () => playing.get() && voice.busy && voice.line !== passing.get()
