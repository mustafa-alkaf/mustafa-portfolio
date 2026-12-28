import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, InstancedMesh, Object3D, Shape, Vector3 } from 'three'
import { driving, journey, reducedMotion } from '../state/journey'
import { honk } from '../state/sound'
import { model as autoBody } from './Auto'
import { Kit, seeded } from './kit'
import { lit, solid } from './materials'
import { at, beside, heading, LANE, ROAD_LENGTH, shift } from './route'

const dummy = new Object3D()
const p = new Vector3()
const h = new Vector3()
const tint = new Color()

/** Side view drawn as (length, height), pushed through to the vehicle's width. Forward is +Z. */
const profile = (k: Kit, pts: [number, number][], width: number, color: string) => {
  const s = new Shape()
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)))
  k.slab(s, width, color, 0, 0, 0, -Math.PI / 2)
}
const tyres = (k: Kit, r: number, w: number, spots: [number, number][]) => {
  for (const [x, z] of spots) k.add(new Kit().cyl(r, r, w, '#20232b', 0, -w / 2, 0, 14).build(), '#20232b', x, r, z, [0, 0, Math.PI / 2])
}

function car() {
  const k = new Kit()
  profile(k, [[-2, 0.35], [-2.05, 0.95], [2, 0.88], [2.1, 0.6], [2.05, 0.35]], 1.75, '#ffffff')
  profile(k, [[-1.65, 0.93], [-1.25, 1.52], [0.55, 1.52], [1.2, 0.9]], 1.5, '#33404f')
  k.box(1.52, 0.07, 1.85, '#ffffff', 0, 1.5, -0.35)
  k.box(1.8, 0.14, 0.12, '#2a2d36', 0, 0.38, 2.05)
  tyres(k, 0.36, 0.24, [[-0.8, 1.25], [0.8, 1.25], [-0.8, -1.25], [0.8, -1.25]])
  const l = new Kit().box(0.36, 0.17, 0.08, '#fff', -0.6, 0.64, 2.06).box(0.36, 0.17, 0.08, '#fff', 0.6, 0.64, 2.06)
  return { body: k.build(), lamps: l.build() }
}

function scooter() {
  const k = new Kit()
  profile(k, [[-0.95, 0.4], [-1, 0.78], [-0.2, 0.84], [-0.05, 0.42], [0.5, 0.4], [0.62, 1.08], [0.74, 1.08], [0.72, 0.3], [-0.2, 0.28]], 0.36, '#ffffff')
  tyres(k, 0.28, 0.14, [[0, 0.82], [0, -0.66]])
  k.rod(new Vector3(-0.34, 1.16, 0.6), new Vector3(0.34, 1.16, 0.6), 0.03, '#20232b')
  k.box(0.4, 0.58, 0.26, '#35589a', 0, 0.86, -0.25).ball(0.18, '#f0c13a', 0, 1.62, -0.2)
  for (const x of [-1, 1]) {
    k.rod(new Vector3(x * 0.2, 1.36, -0.2), new Vector3(x * 0.28, 1.18, 0.55), 0.055, '#35589a')
    k.rod(new Vector3(x * 0.13, 0.9, -0.15), new Vector3(x * 0.15, 0.5, 0.25), 0.08, '#28303f')
  }
  return { body: k.build(), lamps: new Kit().ball(0.1, '#fff', 0, 0.95, 0.76).build() }
}

/** Everyone else on the road. All of it is oncoming, so it never blocks the auto's own lane. */
export function Traffic() {
  const fleets = useMemo(() => {
    const r = seeded(303)
    const paints = ['#f4f5f7', '#c23a2e', '#3a6db8', '#c9ced6', '#f0b429', '#2f7f6d']
    const kinds = [
      { ...car(), scale: 1.12, half: 2.4, n: 15, paint: true },
      { ...scooter(), scale: 1.2, half: 1.3, n: 13, paint: true },
      { body: autoBody(), lamps: new Kit().ball(0.17, '#fff', 0, 0.86, 1.46, [1, 1, 0.45]).build(), scale: 1.2, half: 1.9, n: 9, paint: false },
    ]
    const total = kinds.reduce((t, k) => t + k.n, 0)
    let slot = 0
    return kinds.map((k, f) => ({
      ...k,
      // One speed for all, so nobody ever drives through the vehicle ahead.
      list: Array.from({ length: k.n }, (_, i) => ({ start: ((slot++ * 17) % total + r() * 0.35) / total, side: -LANE + (r() - 0.5) * (f === 1 ? 1 : 0.3), paint: paints[(i * 5 + f) % 6], hit: 0 })),
    }))
  }, [])
  const bodies = useRef<(InstancedMesh | null)[]>([])
  const lamps = useRef<(InstancedMesh | null)[]>([])
  const time = useRef(0)

  useLayoutEffect(() => {
    fleets.forEach((f, k) => {
      if (f.paint) f.list.forEach((v, i) => bodies.current[k]!.setColorAt(i, tint.set(v.paint)))
    })
  }, [fleets])

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    if (!reducedMotion) time.current += dt
    const mine = journey.u * ROAD_LENGTH
    fleets.forEach((f, k) => {
      f.list.forEach((v, i) => {
        const u = 1 - ((v.start + (time.current * 8.5) / ROAD_LENGTH) % 1)
        const gap = u * ROAD_LENGTH - mine
        // The camera follows close behind the auto, so vehicles bow out once they are past it.
        const size = gap < -5 ? Math.max(0, 1 + (gap + 5) / 3) : 1
        at(u, p)
        shift(u, v.side, p)
        heading(u, h)
        dummy.position.copy(p)
        dummy.lookAt(p.x - h.x, p.y - h.y, p.z - h.z)
        dummy.scale.setScalar(Math.max(size, 0.0001) * f.scale)
        dummy.updateMatrix()
        bodies.current[k]!.setMatrixAt(i, dummy.matrix)
        lamps.current[k]!.setMatrixAt(i, dummy.matrix)
        v.hit = Math.max(0, v.hit - dt)
        if (driving.get() && v.hit === 0 && Math.abs(gap) < f.half + 1.7 && Math.abs(v.side - journey.side) < (k === 1 ? 1.35 : 1.95)) {
          v.hit = 2
          journey.bumped = true
          honk()
        }
      })
      bodies.current[k]!.instanceMatrix.needsUpdate = true
      lamps.current[k]!.instanceMatrix.needsUpdate = true
    })
  })

  return (
    <>
      {fleets.map((f, k) => (
        <group key={k}>
          <instancedMesh ref={(m) => void (bodies.current[k] = m)} args={[f.body, solid, f.n]} frustumCulled={false} castShadow />
          <instancedMesh ref={(m) => void (lamps.current[k] = m)} args={[f.lamps, lit.lamp.material, f.n]} frustumCulled={false} />
        </group>
      ))}
    </>
  )
}

/** Shoppers in the bazaar, commuters in HITEC City, students at the campus and the bunting. */
export function People() {
  const { shapes, crowd } = useMemo(() => {
    const person = (dress: boolean) => {
      const k = new Kit()
      if (dress) k.cyl(0.17, 0.36, 1.08, '#ffffff', 0, 0.08, 0, 9).cyl(0.2, 0.17, 0.42, '#ffffff', 0, 1.12, 0, 9)
      else k.box(0.15, 0.78, 0.19, '#4a5162', -0.1, 0.03, 0.05).box(0.15, 0.78, 0.19, '#4a5162', 0.1, 0.03, -0.05).box(0.43, 0.66, 0.25, '#ffffff', 0, 0.8, 0)
      for (const s of [-1, 1]) k.rod(new Vector3(s * 0.23, 1.42, 0), new Vector3(s * 0.31, 0.86, s * 0.1), 0.055, '#ffffff')
      k.ball(0.155, '#a5714d', 0, 1.68, 0, [1, 1.12, 1], 9).ball(0.17, '#1f1917', 0, 1.74, -0.035, [1, 0.95, 1], 9)
      return k.build()
    }
    const r = seeded(58)
    const cloth = ['#e4483b', '#f7f3e8', '#0f9d8a', '#f2a71b', '#5a86d6', '#d43f7a', '#cfe0a8', '#b9a4e0']
    const crowd: { z: number; side: number; span: number; pace: number; phase: number; dress: number; paint: string; size: number }[] = []
    const put = (n: number, from: number, to: number, near: number, wide: number) => {
      for (let i = 0; i < n; i++)
        crowd.push({ z: from + (to - from) * r(), side: (r() < 0.5 ? -1 : 1) * (near + r() * wide), span: 5 + r() * 11, pace: 0.7 + r() * 0.6, phase: r() * 60, dress: r() < 0.42 ? 1 : 0, paint: cloth[Math.floor(r() * 8)], size: 1.08 + r() * 0.16 })
    }
    put(64, -34, -146, 4.9, 1.9)
    put(26, -392, -536, 5.1, 2.6)
    put(18, -900, -960, 5, 2.6)
    put(24, -968, -1032, 4.7, 0.6)
    return { shapes: [person(false), person(true)], crowd: [0, 1].map((d) => crowd.filter((c) => c.dress === d)) }
  }, [])
  const refs = useRef<(InstancedMesh | null)[]>([])
  useLayoutEffect(() => {
    crowd.forEach((list, k) => list.forEach((c, i) => refs.current[k]!.setColorAt(i, tint.set(c.paint))))
  }, [crowd])
  useFrame(({ clock }) => {
    const t = reducedMotion ? 0 : clock.elapsedTime
    at(journey.u, p)
    const mine = p.z
    crowd.forEach((list, k) => {
      list.forEach((c, i) => {
        // Each person strolls up and down their own stretch of pavement.
        const walk = (t * c.pace + c.phase) % (c.span * 2)
        const back = walk > c.span
        const z = c.z - (back ? c.span * 2 - walk : walk)
        if (Math.abs(z - mine) > 170) {
          dummy.scale.setScalar(0.0001)
          dummy.position.set(0, -50, 0)
        } else {
          const s = beside(z, c.side)
          const step = t * c.pace * 5.5 + c.phase
          dummy.position.set(s.x, s.y - 0.13 + Math.abs(Math.sin(step)) * 0.05, s.z)
          dummy.rotation.set(0, s.yaw + (back ? 0 : Math.PI), Math.sin(step) * 0.05)
          // Step out of shot between the auto and the camera behind it.
          dummy.scale.setScalar(c.size * Math.max(0.0001, Math.min(1, 1 - (z - mine - 1) / 2.5)))
        }
        dummy.updateMatrix()
        refs.current[k]!.setMatrixAt(i, dummy.matrix)
      })
      refs.current[k]!.instanceMatrix.needsUpdate = true
    })
  })
  return (
    <>
      {shapes.map((g, k) => (
        <instancedMesh key={k} ref={(m) => void (refs.current[k] = m)} args={[g, solid, crowd[k].length]} frustumCulled={false} castShadow />
      ))}
    </>
  )
}
