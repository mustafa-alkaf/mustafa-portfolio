import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { type BufferGeometry, Color, InstancedBufferAttribute, InstancedMesh, Object3D, Shape, Vector3 } from 'three'
import { journey, reducedMotion } from '../state/journey'
import { model as autoBody } from './Auto'
import { Kit, seeded } from './kit'
import { lit, solid } from './materials'
import { at, beside, heading, LANE, ROAD_HALF, ROAD_LENGTH, shift } from './route'

const dummy = new Object3D()
const p = new Vector3()
const h = new Vector3()
const tint = new Color()

/** Like `solid`, but each instance can dissolve: used for whatever comes too close to the camera. */
const dissolving = solid.clone()
dissolving.onBeforeCompile = (s) => {
  s.vertexShader = `attribute float fade;\nvarying float vFade;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFade = fade;')
  s.fragmentShader = `varying float vFade;\n${s.fragmentShader}`.replace(
    '#include <clipping_planes_fragment>',
    '#include <clipping_planes_fragment>\nif (vFade < 0.999 && fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) >= vFade) discard;',
  )
}
function fades(g: BufferGeometry, n: number) {
  const a = new InstancedBufferAttribute(new Float32Array(n).fill(1), 1)
  g.setAttribute('fade', a)
  return a
}

const lens = new Vector3()
const ray = new Vector3()
const spot = new Vector3()
const ramp = (x: number) => Math.min(Math.max(x, 0), 1)
/** Call once a frame: the line from the camera to the auto. */
function sightline(camera: Vector3) {
  lens.copy(camera)
  at(journey.u, ray)
  shift(journey.u, journey.side, ray)
  ray.y += 1.5
  ray.sub(lens)
}
/** 1 = solid, 0 = gone. Things dissolve right at the lens and where they would hide the auto. */
function visibility(foot: Vector3) {
  spot.copy(foot).sub(lens)
  spot.y += 0.9
  const near = ramp((spot.length() - 3.4) / 2.6)
  const along = ramp(spot.dot(ray) / ray.lengthSq())
  if (along > 0.75) return near
  return Math.min(near, ramp((spot.addScaledVector(ray, -along).length() - 1.7) / 1.3))
}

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

/** Half length and half width of the visitor's auto. */
const MINE = { half: 2.3, wide: 1.09 }
const CRUISE = 8.5

export interface Vehicle { start: number; home: number; side: number; lane: 1 | -1; gap: number; paint: string }

/**
 * Everyone else on the road, all oncoming. They keep to their lane, move over when the
 * auto is in it, and stop rather than touch it.
 */
export function Traffic() {
  const fleets = useMemo(() => {
    const r = seeded(303)
    const paints = ['#f4f5f7', '#c23a2e', '#3a6db8', '#c9ced6', '#f0b429', '#2f7f6d']
    const kinds = [
      { ...car(), scale: 1.12, half: 2.4, wide: 1.02, n: 15, paint: true },
      { ...scooter(), scale: 1.2, half: 1.3, wide: 0.45, n: 13, paint: true },
      { body: autoBody(), lamps: new Kit().ball(0.17, '#fff', 0, 0.86, 1.46, [1, 1, 0.45]).build(), scale: 1.2, half: 1.9, wide: 0.92, n: 9, paint: false },
    ]
    const total = kinds.reduce((t, k) => t + k.n, 0)
    let slot = 0
    return kinds.map((k, f) => ({
      ...k,
      fade: fades(k.body, k.n),
      // One speed for all, so nobody ever drives through the vehicle ahead.
      list: Array.from({ length: k.n }, (_, i): Vehicle => {
        const start = ((slot++ * 17) % total + r() * 0.35) / total
        const home = -LANE + (r() - 0.5) * (f === 1 ? 1 : 0.3)
        return { start, home, side: home, lane: 1, gap: 0, paint: paints[(i * 5 + f) % 6] }
      }),
    }))
  }, [])
  const bodies = useRef<(InstancedMesh | null)[]>([])
  const lamps = useRef<(InstancedMesh | null)[]>([])
  const flow = useRef({ travelled: 0, speed: CRUISE })

  useLayoutEffect(() => {
    fleets.forEach((f, k) => {
      if (f.paint) f.list.forEach((v, i) => bodies.current[k]!.setColorAt(i, tint.set(v.paint)))
    })
  }, [fleets])

  useFrame(({ camera }, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const mine = journey.u * ROAD_LENGTH
    const me = journey.side
    const fl = flow.current
    // Everyone slows together, so the queue behind a stopped vehicle never bunches up.
    const pace = journey.clear < 1.5 ? 0 : journey.clear < 16 ? CRUISE * 0.4 : CRUISE
    fl.speed = pace === 0 ? 0 : fl.speed + (pace - fl.speed) * (1 - Math.exp(-dt * 3))
    if (!reducedMotion) fl.travelled += fl.speed * dt
    sightline(camera.position)
    let clear = Infinity
    let left = -Infinity
    let right = Infinity
    fleets.forEach((f, k) => {
      const reach = f.half + MINE.half
      const wide = f.wide + MINE.wide
      const edge = ROAD_HALF - f.wide + 0.1
      f.list.forEach((v, i) => {
        const u = 1 - ((v.start + fl.travelled / ROAD_LENGTH) % 1)
        const gap = (v.gap = u * ROAD_LENGTH - mine)
        // The auto brakes 0.4 m short, which leaves a vehicle nose to nose with it free to pull across.
        const beside = gap > -reach - 0.5 && gap < reach + 0.15

        let goal = v.home
        if (gap > -reach && gap < 85) {
          // Close up it holds its side, unless everyone has stopped and it has to go round.
          if (gap > 24 || fl.speed < 1) {
            if (me > 0.5) v.lane = -1
            else if (me < 0.1) v.lane = 1
          }
          goal = v.lane > 0 ? Math.max(v.home, me + wide + 0.3) : Math.min(-v.home, me - wide - 0.3)
          goal = Math.min(Math.max(goal, -edge), edge)
          // Level with the auto, a vehicle may only move away from it.
          if (beside && (goal - v.side) * (v.side - me) < 0) goal = v.side
        } else v.lane = 1
        const quick = fl.speed < 1 ? 2 : 1
        const slide = Math.max(-5 * quick * dt, Math.min(5 * quick * dt, (goal - v.side) * (1 - Math.exp(-dt * 4 * quick))))
        v.side += slide

        const off = v.side - me
        if (gap > 0 && gap < 85 && Math.abs(off) < wide) clear = Math.min(clear, Math.max(gap - reach, 0))
        else if (beside && off > 0) right = Math.min(right, v.side - wide)
        else if (beside) left = Math.max(left, v.side + wide)

        at(u, p)
        shift(u, v.side, p)
        heading(u, h)
        dummy.position.copy(p)
        dummy.lookAt(p.x - h.x, p.y - h.y, p.z - h.z)
        dummy.rotateY((-slide / Math.max(dt, 0.001)) * 0.07)
        dummy.scale.setScalar(f.scale)
        dummy.updateMatrix()
        bodies.current[k]!.setMatrixAt(i, dummy.matrix)
        const seen = (f.fade.array[i] = visibility(p))
        if (seen < 0.6) dummy.matrix.scale(h.setScalar(0.0001))
        lamps.current[k]!.setMatrixAt(i, dummy.matrix)
      })
      f.fade.needsUpdate = true
      bodies.current[k]!.instanceMatrix.needsUpdate = true
      lamps.current[k]!.instanceMatrix.needsUpdate = true
    })
    journey.clear = clear
    journey.left = left
    journey.right = right
  })

  return (
    <>
      {fleets.map((f, k) => (
        <group key={k}>
          <instancedMesh ref={(m) => void (bodies.current[k] = m)} args={[f.body, dissolving, f.n]} frustumCulled={false} castShadow />
          <instancedMesh ref={(m) => void (lamps.current[k] = m)} args={[f.lamps, lit.lamp.material, f.n]} frustumCulled={false} />
        </group>
      ))}
    </>
  )
}

/** Shoppers in the bazaar, commuters in HITEC City, students at the campus and the bunting. */
export function People() {
  const { shapes, crowd, fade } = useMemo(() => {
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
    const shapes = [person(false), person(true)]
    const lists = [0, 1].map((d) => crowd.filter((c) => c.dress === d))
    return { shapes, crowd: lists, fade: lists.map((l, k) => fades(shapes[k], l.length)) }
  }, [])
  const refs = useRef<(InstancedMesh | null)[]>([])
  useLayoutEffect(() => {
    crowd.forEach((list, k) => list.forEach((c, i) => refs.current[k]!.setColorAt(i, tint.set(c.paint))))
  }, [crowd])
  useFrame(({ clock, camera }) => {
    const t = reducedMotion ? 0 : clock.elapsedTime
    sightline(camera.position)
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
          dummy.scale.setScalar(c.size)
          fade[k].array[i] = visibility(dummy.position)
        }
        dummy.updateMatrix()
        refs.current[k]!.setMatrixAt(i, dummy.matrix)
      })
      fade[k].needsUpdate = true
      refs.current[k]!.instanceMatrix.needsUpdate = true
    })
  })
  return (
    <>
      {shapes.map((g, k) => (
        <instancedMesh key={k} ref={(m) => void (refs.current[k] = m)} args={[g, dissolving, crowd[k].length]} frustumCulled={false} castShadow />
      ))}
    </>
  )
}
