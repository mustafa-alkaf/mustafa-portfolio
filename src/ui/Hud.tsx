import { useEffect, useRef, useState } from 'react'
import { coins } from '../content'
import { chapter, collected, driving, playing, reducedMotion, setTheme, theme, useStore } from '../state/journey'
import { goTo } from '../state/useJourneyScroll'

export const route = [
  ['home', 'Home'],
  ['about', 'About'],
  ['experience', 'Experience'],
  ['projects', 'Projects'],
  ['skills', 'Skills'],
  ['education', 'Education'],
  ['activities', 'Activities'],
  ['ai', 'AI'],
  ['contact', 'Contact'],
] as const

export function MiniAuto() {
  return (
    <svg viewBox="0 0 44 32" width="34" height="25" aria-hidden="true">
      <path d="M4 15V9q0-6 7-6h16q4 0 6 4l4 9z" fill="#1d2029" />
      <path d="M17 7h9q3 0 4 3l2 6H17z" fill="#cfeefa" />
      <path d="M3 14h13v5h11l3-4h6q5 1 5 7v3H3z" fill="#ffc51f" />
      <path d="M3 19h13v2H3z" fill="#0f8f5f" />
      <circle cx="11" cy="26" r="5" fill="#20232b" /><circle cx="11" cy="26" r="2.2" fill="#cfd4db" />
      <circle cx="35" cy="26" r="5" fill="#20232b" /><circle cx="35" cy="26" r="2.2" fill="#cfd4db" />
    </svg>
  )
}

export function ThemeSwitch() {
  const t = useStore(theme)
  const dark = t === 'dark'
  return (
    <button type="button" className="switch" role="switch" aria-checked={dark} aria-label="Night mode" title={dark ? 'Switch to day' : 'Switch to night'} onClick={() => setTheme(dark ? 'light' : 'dark')}>
      <span className="switch-disc" />
    </button>
  )
}

export function Hud() {
  const current = useStore(chapter)
  const isPlaying = useStore(playing)
  const got = useStore(collected)
  const [open, setOpen] = useState(false)
  const nav = useRef<HTMLElement>(null)
  const marker = useRef<HTMLSpanElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)

  // The nav bar is a map: the little auto sits at your exact position between two chapters.
  useEffect(() => {
    let raf = 0
    let x = -1
    const tick = () => {
      const links = [...nav.current!.querySelectorAll<HTMLElement>('a')]
      const narrow = links[0].offsetParent === null
      let goal: number
      if (narrow) {
        const max = document.documentElement.scrollHeight - window.innerHeight
        goal = 20 + (window.scrollY / Math.max(max, 1)) * (window.innerWidth - 40)
      } else {
        const probe = window.innerHeight * 0.55
        const tops = route.map(([id]) => document.getElementById(id)!.getBoundingClientRect().top - probe)
        let i = 0
        while (i < tops.length - 1 && tops[i + 1] < 0) i++
        const mid = (n: number) => links[n].offsetLeft + links[n].offsetWidth / 2
        const f = i < tops.length - 1 ? Math.min(Math.max(-tops[i] / (tops[i + 1] - tops[i]), 0), 1) : 0
        goal = i < tops.length - 1 ? mid(i) + (mid(i + 1) - mid(i)) * f : mid(i)
      }
      x = x < 0 || reducedMotion ? goal : x + (goal - x) * 0.18
      marker.current!.style.transform = `translateX(${x.toFixed(1)}px)`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    if (!open) return
    const close = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      menuButton.current?.focus()
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [open])

  const link = ([id, label]: (typeof route)[number]) => (
    <a
      key={id}
      href={`#${id}`}
      aria-current={current === id ? 'location' : undefined}
      onClick={(e) => {
        e.preventDefault()
        setOpen(false)
        goTo(id)
      }}
    >
      {label}
    </a>
  )

  return (
    <>
      <header className="bar">
        <button
          ref={menuButton}
          type="button"
          className="menu-button"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen(!open)}
        >
          <span className="menu-icon" aria-hidden="true" />
          {route.find(([id]) => id === current)?.[1]}
        </button>
        <button type="button" className="play" onClick={() => { driving.set(false); playing.set(!isPlaying) }}>
          <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
            {isPlaying ? <path d="M4 3h4v14H4zM12 3h4v14h-4z" /> : <path d="M5 2.5v15l12-7.5z" />}
          </svg>
          <span>{isPlaying ? 'Pause' : <>Play<span className="wide"> the drive</span></>}</span>
        </button>
        <nav ref={nav} className="route" aria-label="Main">
          {route.map(link)}
        </nav>
        <span ref={marker} className="marker"><MiniAuto /></span>
        <div className="bar-end">
          {got > 0 && (
            <p className="purse" title={`${got} of ${coins.length} skills collected`}>
              <span className="coin" aria-hidden="true" />
              {got}/{coins.length}
            </p>
          )}
          <ThemeSwitch />
        </div>
      </header>
      {open && (
        <nav id="menu" className="menu" aria-label="Menu">
          {route.map(link)}
        </nav>
      )}
    </>
  )
}
