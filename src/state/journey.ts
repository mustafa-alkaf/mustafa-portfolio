import { useSyncExternalStore } from 'react'
import { coins } from '../content'
import { COIN_FROM, COIN_STEP, LANE, uAtZ } from '../world/route'

/** Values the 3D scene and HUD read every frame. Deliberately outside React. */
export const journey = {
  /** Where scroll wants the auto to be, 0..1 along the road. */
  target: 0,
  /** Where it is, after smoothing. */
  u: 0,
  /** Metres per second, for wheel spin and body lean. */
  speed: 0,
  /** 0 = day, 1 = night, animated. */
  night: 0,
  /** Metres right of the road's centre line. India drives on the left. */
  side: LANE,
  /** 0..1, animated: free drive, project close-up, rain. */
  drive: 0,
  focus: 0,
  rain: 0,
  /** Set by the traffic: metres of open road ahead, and how far left and right the auto can go. */
  clear: Infinity,
  left: -Infinity,
  right: Infinity,
}

export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

function store<T>(initial: T) {
  let value = initial
  const subs = new Set<() => void>()
  return {
    get: () => value,
    set(next: T) {
      if (Object.is(next, value)) return
      value = next
      subs.forEach((f) => f())
    },
    subscribe(f: () => void) {
      subs.add(f)
      return () => void subs.delete(f)
    },
  }
}
type Store<T> = ReturnType<typeof store<T>>
export const useStore = <T,>(s: Store<T>) => useSyncExternalStore(s.subscribe, s.get)

export type Theme = 'light' | 'dark'
export const theme = store<Theme>(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')
journey.night = theme.get() === 'dark' ? 1 : 0

export function setTheme(next: Theme) {
  document.documentElement.dataset.theme = next
  try {
    localStorage.setItem('theme', next)
  } catch {
    /* private mode: the choice just isn't remembered */
  }
  theme.set(next)
}

export const chapter = store('home')
/** The stop nearest to the auto, for the narration. */
export const passing = store('home')
export const narrating = store(false)
export const playing = store(false)
export const collected = store(0)
/** Stays true once all eight coins have been picked up: the fort answers with fireworks. */
export const jackpot = store(false)
/** Project id whose billboard the camera is parked at. */
export const focus = store<string | null>(null)
export const driving = store(false)
export const raining = store(false)
export const quickView = store(false)
export const chatOpen = store(false)

/** What the visitor is pressing in free drive. */
export const pedals = { gas: 0, steer: 0 }
export const worldReady = store(false)

export const coinU = coins.map((_, i) => uAtZ(COIN_FROM + COIN_STEP * i))
