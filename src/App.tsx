import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { useStore, worldReady } from './state/journey'
import { useJourneyScroll } from './state/useJourneyScroll'
import { Chapters } from './ui/Chapters'
import { CloseUp } from './ui/CloseUp'
import { Dock } from './ui/Dock'
import { Driver } from './ui/Driver'
import { Hud } from './ui/Hud'
import { Narrator } from './ui/Narrator'
import { QuickView } from './ui/QuickView'

// Billboards and coins paint text to canvas, so the font has to be there first.
const World = lazy(async () => {
  await Promise.race([
    Promise.all([document.fonts.load('900 64px "Overpass Variable"'), document.fonts.load('800 64px "Overpass Variable"')]),
    new Promise((r) => setTimeout(r, 2500)),
  ])
  return import('./world/World')
})

/** Without WebGL the page is still a complete portfolio on a painted sky. */
class Safe extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export function App() {
  useJourneyScroll()
  const ready = useStore(worldReady)
  const [mount, setMount] = useState(false)
  // Let the headline paint before the heavy work of building the city begins.
  useEffect(() => {
    const id = setTimeout(() => setMount(true), 60)
    return () => clearTimeout(id)
  }, [])
  return (
    <>
      <a className="skip" href="#about">Skip to content</a>
      <div className={`stage${ready ? ' ready' : ''}`} aria-hidden="true">
        {mount && (
          <Safe>
            <Suspense fallback={null}>
              <World />
            </Suspense>
          </Safe>
        )}
      </div>
      <Hud />
      <Chapters />
      <Narrator />
      <Dock />
      <Driver />
      <CloseUp />
      <QuickView />
    </>
  )
}
