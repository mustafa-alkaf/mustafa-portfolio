import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import { NeutralToneMapping, PCFShadowMap } from 'three'
import { quickView, useStore } from '../state/journey'
import { Atmosphere } from './Atmosphere'
import { Auto } from './Auto'
import { CameraRig } from './CameraRig'
import { Ground } from './Ground'
import { Landmarks } from './Landmarks'
import { People, Traffic } from './Street'
import { Fireworks, Rain } from './Weather'

const small = window.matchMedia('(max-width: 820px)').matches

/** Trades resolution for smoothness on slower machines. */
function Governor({ max }: { max: number }) {
  const setDpr = useThree((s) => s.setDpr)
  const s = useRef({ time: 0, frames: 0, dpr: max, wait: 2 })
  useFrame((_, dt) => {
    const g = s.current
    if (dt > 0.2) return // tab was hidden
    if (g.wait > 0) return void (g.wait -= dt)
    g.time += dt
    if (++g.frames < 60) return
    const fps = g.frames / g.time
    g.time = g.frames = 0
    const next = fps < 45 ? Math.max(0.75, g.dpr - 0.25) : g.dpr
    if (next !== g.dpr) {
      g.dpr = next
      g.wait = 1
      setDpr(next)
    }
  })
  return null
}

export default function World() {
  const reading = useStore(quickView)
  const max = Math.min(window.devicePixelRatio, small ? 1.5 : 1.75)
  return (
    <Canvas
      frameloop={reading ? 'never' : 'always'} // nobody can see the city behind the one-page view
      dpr={max}
      shadows={{ type: PCFShadowMap }}
      gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: NeutralToneMapping, toneMappingExposure: 1.02 }}
      camera={{ near: 0.5, far: 700, fov: 50 }}
    >
      <CameraRig />
      <Atmosphere shadows />
      <Ground />
      <Landmarks />
      <Auto />
      <Traffic />
      <People />
      <Rain />
      <Fireworks />
      <Governor max={max} />
    </Canvas>
  )
}
