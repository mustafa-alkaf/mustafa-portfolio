import Lenis from 'lenis'
import { useEffect } from 'react'
import { stops, uAtZ } from '../world/route'
import { chapter, journey, playing, reducedMotion } from './journey'

let lenis: Lenis | null = null
let anchors: { y: number; u: number }[] = []

/** Page height scrolled per second while the film plays itself. */
const FILM_SPEED = 210

export function goTo(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  playing.set(false)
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
      if (a && b) journey.target = a.u + (b.u - a.u) * Math.min(Math.max((y - a.y) / Math.max(b.y - a.y, 1), 0), 1)
      let current = 'home'
      for (const el of chapters) if (el.getBoundingClientRect().top < window.innerHeight * 0.55) current = el.dataset.chapter!
      chapter.set(current)
    }

    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      if (playing.get()) {
        const end = document.documentElement.scrollHeight - window.innerHeight
        const next = window.scrollY + Math.max(FILM_SPEED * dt, 1)
        if (next >= end - 1) playing.set(false)
        if (lenis) lenis.scrollTo(next, { immediate: true, force: true })
        else window.scrollTo(0, next)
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
      window.removeEventListener('wheel', stop)
      window.removeEventListener('touchmove', stop)
      window.removeEventListener('keydown', key)
      lenis?.destroy()
      lenis = null
    }
  }, [])
}
