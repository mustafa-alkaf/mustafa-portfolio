import Lenis from 'lenis'
import { useEffect } from 'react'
import { LANE, ROAD_HALF, ROAD_LENGTH, stops, uAtZ } from '../world/route'
import { chapter, driving, focus, journey, passing, pedals, playing, quickView, reducedMotion } from './journey'
import { filmWaits } from './narration'

let lenis: Lenis | null = null
let anchors: { y: number; u: number }[] = []

const places = Object.entries(stops).map(([id, z]) => ({ id, u: uAtZ(z) }))

/** Page height scrolled per second while the film plays itself. */
const FILM_SPEED = 210

/** Free drive, in metres per second. */
const TOP_SPEED = 27
const PUSH = 15

function jump(y: number) {
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true })
  else window.scrollTo(0, y)
}

/** Page position that shows a point on the road; the reverse of what scrolling does. */
function yFor(u: number) {
  let i = 0
  while (i < anchors.length - 2 && anchors[i + 1].u < u) i++
  const a = anchors[i]
  const b = anchors[i + 1]
  return a && b ? a.y + (b.y - a.y) * Math.min(Math.max((u - a.u) / Math.max(b.u - a.u, 1e-6), 0), 1) : 0
}

/** Parks the camera in front of a project's billboard, with the page waiting at the same project. */
export function openProject(id: string) {
  playing.set(false)
  driving.set(false)
  jump(yFor(uAtZ(stops[id])))
  focus.set(id)
}

export function goTo(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  playing.set(false)
  driving.set(false)
  // Long hops get longer flights, but never tedious ones.
  const far = Math.abs(el.getBoundingClientRect().top) / window.innerHeight
  if (lenis) lenis.scrollTo(el, { duration: Math.min(1.2 + far * 0.16, 3.6) })
  else el.scrollIntoView()
  history.replaceState(null, '', id === 'home' ? location.pathname + location.search : `#${id}`)
}

/** Ties scroll position to the road: when a [data-stop] is centred on screen, the auto is at that stop. */
export function useJourneyScroll() {
  useEffect(() => {
    if (!reducedMotion) lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.9 })

    const measure = () => {
      const vh = window.innerHeight
      const max = document.documentElement.scrollHeight - vh
      anchors = [...document.querySelectorAll<HTMLElement>('[data-stop]')]
        .map((el) => {
          const r = el.getBoundingClientRect()
          return { y: Math.min(Math.max(r.top + window.scrollY + r.height / 2 - vh / 2, 0), max), u: uAtZ(stops[el.dataset.stop!]) }
        })
        .sort((a, b) => a.y - b.y)
    }

    const chapters = [...document.querySelectorAll<HTMLElement>('[data-chapter]')]
    const read = () => {
      const y = window.scrollY
      let i = 0
      while (i < anchors.length - 2 && anchors[i + 1].y < y) i++
      const a = anchors[i]
      const b = anchors[i + 1]
      if (a && b && !driving.get()) journey.target = a.u + (b.u - a.u) * Math.min(Math.max((y - a.y) / Math.max(b.y - a.y, 1), 0), 1)
      let current = 'home'
      for (const el of chapters) if (el.getBoundingClientRect().top < window.innerHeight * 0.55) current = el.dataset.chapter!
      chapter.set(current)
      let near = places[0]
      for (const s of places) if (Math.abs(s.u - journey.target) < Math.abs(near.u - journey.target)) near = s
      passing.set(near.id)
    }

    /** Moves sideways, but not into a vehicle alongside. */
    const steer = (to: number) => {
      const from = journey.side
      journey.side = to > from ? Math.max(from, Math.min(to, journey.right)) : Math.min(from, Math.max(to, journey.left))
    }

    let speed = 0
    const drive = (dt: number) => {
      const braking = pedals.gas * speed < 0
      speed += (pedals.gas * PUSH * (braking ? 2.2 : 1) - speed * (pedals.gas ? PUSH / TOP_SPEED : 0.9)) * dt
      // Brakes for anything still in the way, and never moves past it.
      const room = Math.max(journey.clear - 0.4, 0)
      speed = Math.min(Math.max(speed, -8), Math.sqrt(44 * room))
      const next = Math.min(journey.target + (speed * dt) / ROAD_LENGTH, journey.u + room / ROAD_LENGTH)
      journey.target = Math.min(Math.max(next, anchors[0].u), anchors[anchors.length - 1].u)
      const edge = ROAD_HALF - 1.05
      steer(Math.min(Math.max(journey.side + pedals.steer * Math.min(speed / 7, 1) * 5.2 * dt, -edge), edge))
      jump(yFor(journey.target))
    }

    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      if (driving.get()) drive(dt)
      else {
        speed = 0
        steer(journey.side + (LANE - journey.side) * (1 - Math.exp(-dt * 3)))
      }
      if (playing.get() && !filmWaits()) {
        const end = document.documentElement.scrollHeight - window.innerHeight
        const next = window.scrollY + Math.max(FILM_SPEED * dt, 1)
        if (next >= end - 1) playing.set(false)
        jump(next)
      }
      lenis?.raf(now)
      read()
      raf = requestAnimationFrame(tick)
    }

    // Any deliberate input hands control back to the visitor.
    const stop = () => playing.set(false)
    const key = (e: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', 'Escape'].includes(e.key)) stop()
    }
    window.addEventListener('wheel', stop, { passive: true })
    window.addEventListener('touchmove', stop, { passive: true })
    window.addEventListener('keydown', key)

    // The page holds still behind a close-up, the quick view and free drive.
    const hold = () => {
      const held = driving.get() || quickView.get() || focus.get() !== null
      const root = document.documentElement
      root.classList.toggle('held', held)
      root.dataset.mode = driving.get() ? 'drive' : focus.get() ? 'focus' : ''
      if (held) lenis?.stop()
      else lenis?.start()
    }
    const release = [driving, quickView, focus].map((s) => s.subscribe(hold))

    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(document.body)
    if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView()
    read()
    journey.u = journey.target
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      watch.disconnect()
      release.forEach((f) => f())
      window.removeEventListener('wheel', stop)
      window.removeEventListener('touchmove', stop)
      window.removeEventListener('keydown', key)
      lenis?.destroy()
      lenis = null
    }
  }, [])
}
