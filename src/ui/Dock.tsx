import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { chapter, chatOpen, collected, driving, jackpot, journey, narrating, pedals, playing, quickView, raining, useStore } from '../state/journey'
import { canSpeak, setNarrating } from '../state/narration'
import { honk, setSound } from '../state/sound'
import { route } from './Hud'

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
)
const icons = {
  drive: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM3.4 10.5l6.7 1M20.6 10.5l-6.7 1M12 14v7',
  voice: 'M4 15v-3a8 8 0 0 1 16 0v3M4 14h3.5v6H6a2 2 0 0 1-2-2ZM20 14h-3.5v6H18a2 2 0 0 0 2-2Z',
  sound: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5ZM15.5 9a4 4 0 0 1 0 6M18 6.3a8 8 0 0 1 0 11.4',
  rain: 'M7 14.5a4 4 0 0 1-.3-8 5.5 5.5 0 0 1 10.5 1.3 3.4 3.4 0 0 1-.2 6.7M8.5 17.5 7.5 20.5M12.5 16.5l-1.3 4M16.5 17.5l-1 3',
  ask: 'M4 5.5h16v11h-8.5L7 20.5v-4H4ZM8 9.5h8M8 12.5h5',
  quick: 'M6 3.5h9l3.5 3.5v13.5H6ZM9.5 10.5h5.5M9.5 13.7h5.5M9.5 17h3',
}

function Tile({ name, label, on, onClick }: { name: keyof typeof icons; label: ReactNode; on?: boolean; onClick: () => void }) {
  return (
    <button type="button" className="tile" aria-pressed={on} onClick={onClick}>
      {icon(icons[name])}
      <span>{label}</span>
    </button>
  )
}

function FreeDrive() {
  const at = useStore(chapter)
  const got = useStore(collected)
  const dial = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const down = new Set<string>()
    const read = () => {
      const is = (...k: string[]) => +k.some((x) => down.has(x))
      pedals.gas = is('ArrowUp', 'KeyW') - is('ArrowDown', 'KeyS')
      pedals.steer = is('ArrowRight', 'KeyD') - is('ArrowLeft', 'KeyA')
    }
    const press = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as Element).closest?.('input')) return
      if (e.code === 'Escape') return driving.set(false)
      const onButton = (e.target as Element).closest?.('button, a')
      if (e.code === 'KeyH' || (e.code === 'Space' && !onButton)) {
        e.preventDefault()
        if (!e.repeat) honk()
      } else if (/^(Arrow|Key[WASD]$)/.test(e.code)) {
        e.preventDefault()
        down.add(e.code)
        read()
      }
    }
    const lift = (e: KeyboardEvent) => {
      down.delete(e.code)
      read()
    }
    const clear = () => {
      down.clear()
      read()
    }
    window.addEventListener('keydown', press)
    window.addEventListener('keyup', lift)
    window.addEventListener('blur', clear)
    const id = setInterval(() => dial.current && (dial.current.textContent = String(Math.round(Math.abs(journey.speed) * 2.4))), 120)
    return () => {
      window.removeEventListener('keydown', press)
      window.removeEventListener('keyup', lift)
      window.removeEventListener('blur', clear)
      clearInterval(id)
      clear()
    }
  }, [])

  const hold = (key: 'gas' | 'steer', value: number) => ({
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId)
      pedals[key] = value
    },
    onPointerUp: () => void (pedals[key] = 0),
    onPointerCancel: () => void (pedals[key] = 0),
    onContextMenu: (e: { preventDefault(): void }) => e.preventDefault(),
  })

  return (
    <div className="cockpit">
      <div className="pad left">
        <button type="button" aria-label="Steer left" {...hold('steer', -1)}>{icon('M15 5l-7 7 7 7')}</button>
        <button type="button" aria-label="Steer right" {...hold('steer', 1)}>{icon('M9 5l7 7-7 7')}</button>
      </div>
      <div className="dash">
        <p className="speed"><span ref={dial}>0</span> km/h</p>
        <p className="where">{route.find(([id]) => id === at)?.[1]}<span>{got}/8 coins</span></p>
        <p className="keys">Arrow keys or WASD to drive, H for the horn. Traffic makes way for you.</p>
        <div className="dash-actions">
          <button type="button" className="btn" onClick={honk}>Horn</button>
          <button type="button" className="btn primary" onClick={() => driving.set(false)}>Park and read</button>
        </div>
      </div>
      <div className="pad right">
        <button type="button" aria-label="Brake or reverse" {...hold('gas', -1)}>{icon('M5 9l7 7 7-7')}</button>
        <button type="button" aria-label="Accelerate" {...hold('gas', 1)}>{icon('M5 15l7-7 7 7')}</button>
      </div>
    </div>
  )
}

/** Tells visitors the coins were worth collecting. */
function Reward() {
  const won = useStore(jackpot)
  const at = useStore(chapter)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    if (!won) return
    setShown(true)
    const id = setTimeout(() => setShown(false), 7000)
    return () => clearTimeout(id)
  }, [won])
  return (
    <div className="toast-slot" role="status">
      {shown && at !== 'contact' && <p className="toast"><span className="coin" aria-hidden="true" />All eight coins. There are fireworks waiting at the fort.</p>}
    </div>
  )
}

export function Dock() {
  const free = useStore(driving)
  const rain = useStore(raining)
  const chat = useStore(chatOpen)
  const voice = useStore(narrating)
  const [sound, toggleSound] = useState(false)
  return (
    <>
      <Reward />
      {free ? (
        <FreeDrive />
      ) : (
        <div className="dock" role="toolbar" aria-label="Ride controls">
          <Tile name="drive" label="Drive" onClick={() => { playing.set(false); chatOpen.set(false); driving.set(true) }} />
          {canSpeak && <Tile name="voice" label="Narrate" on={voice} onClick={() => setNarrating(!voice)} />}
          <Tile name="sound" label="Sound" on={sound} onClick={() => { setSound(!sound); toggleSound(!sound) }} />
          <Tile name="rain" label="Rain" on={rain} onClick={() => raining.set(!rain)} />
          <Tile name="ask" label={<>Ask<span className="wide"> driver</span></>} on={chat} onClick={() => chatOpen.set(!chat)} />
          <Tile name="quick" label={<>Quick<span className="wide"> view</span></>} onClick={() => { playing.set(false); quickView.set(true) }} />
        </div>
      )}
    </>
  )
}
