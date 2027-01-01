import { useFrame, useThree } from '@react-three/fiber'
import { useMemo } from 'react'
import { PerspectiveCamera, Vector3 } from 'three'
import { driving, focus, journey, reducedMotion, worldReady } from '../state/journey'
import { boards } from './buildings'
import { projects } from '../content'
import { at, boardSide, groundAt, heading, ROAD_LENGTH, shift, stops, uAtZ } from './route'

/**
 * The film's shot list. Between stops the camera eases from one framing to the next.
 * swing: angle around the auto (0 = behind). shift: moves the scene right (+) or left (-)
 * to leave room for the text panel.
 */
interface Shot { z: number; swing: number; dist: number; height: number; ahead: number; look: number; fov: number; shift: number }
const shot = (z: number, swing: number, dist: number, height: number, ahead: number, look: number, fov: number, shift: number): Shot => ({ z, swing, dist, height, ahead, look, fov, shift })

const shots: Shot[] = [
  shot(stops.home, 0.52, 15, 2.6, 14, 8.2, 52, 0.17),
  shot(6, 0.12, 11, 3, 14, 5, 58, 0.06),
  shot(-18, 0, 10, 3.2, 14, 3, 58, 0.04),
  shot(stops.about, -0.1, 10.5, 4.4, 14, 2.8, 52, 0.2),
  shot(stops.facts, 0.16, 10.5, 4, 14, 3, 52, 0.2),
  shot(-190, 0.3, 16, 6, 16, 4, 50, 0),
  shot(-262, 1.05, 46, 13, 12, 8, 46, 0),
  shot(-318, 0.8, 40, 9, 14, 8, 48, 0),
  shot(-376, 0.12, 15, 5, 22, 10, 56, -0.08),
  shot(stops['job-intern'], -0.12, 13, 4, 22, 9, 58, -0.21),
  shot(stops['job-fulltime'], -0.1, 13, 4, 22, 8.5, 56, -0.21),
  shot(stops.timeline, -0.12, 13, 4.6, 20, 7, 54, -0.21),
  shot(stops['projects-title'], 0.1, 15, 5, 18, 4.5, 54, 0),
  ...projects.map((p) => shot(stops[p.id], boardSide(p.id) * 0.02, 12, 3.8, 15, 3.8, 52, boardSide(p.id) * 0.08)),
  shot(stops['skills-title'], 0.1, 14, 6, 16, 3.4, 54, 0),
  shot(stops['skills-frontend'], 0.08, 13, 4.4, 18, 4.6, 54, -0.2),
  shot(stops['skills-ai'], 0.08, 13, 4.4, 18, 4.6, 54, -0.2),
  shot(stops['skills-tools'], 0.1, 13, 4.4, 16, 4, 53, -0.2),
  // Both turn to face what stands on the left: the college, then the wall of certificates.
  shot(stops.education, 1.28, 32, 7, 10, 7.5, 52, -0.2),
  shot(stops.certifications, 0.74, 17, 5, 9, 6.6, 50, -0.2),
  shot(stops.activities, -0.12, 12.5, 4, 14, 4, 54, 0.2),
  shot(stops.now, 0.15, 14, 5, 20, 9, 54, -0.2),
  shot(stops.ai, 0.06, 19, 5, 34, 9, 56, 0.19),
  shot(stops['ai-net'], 0.07, 19, 5, 38, 10, 56, 0.19),
  shot(stops.contact, 0.08, 19, 5, 40, 12.5, 56, 0.19),
]

/** Free drive: a chase camera straight behind the auto. */
const chase = { swing: 0, dist: 11.5, height: 4.7, ahead: 17, look: 2.6, fov: 60, shift: 0 }
const eye = new Vector3()
const board = new Vector3()
const boardEye = new Vector3()
let parked = false

const auto = new Vector3()
const ahead = new Vector3()
const dir = new Vector3()
const pos = new Vector3()
const look = new Vector3()

export function CameraRig() {
  const camera = useThree((s) => s.camera) as PerspectiveCamera
  const size = useThree((s) => s.size)
  const track = useMemo(() => shots.map((s) => ({ ...s, u: uAtZ(s.z) })), [])
  const intro = useMemo(() => ({ t: reducedMotion ? 1 : 0, frames: 0 }), [])
  const stopUs = useMemo(() => Object.values(stops).map(uAtZ).sort((a, b) => a - b), [])

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const before = journey.u
    if (reducedMotion && !driving.get()) {
      // No travelling shots: cut to the nearest stop instead.
      journey.u = stopUs.reduce((best, s) => (Math.abs(s - journey.target) < Math.abs(best - journey.target) ? s : best))
    } else {
      journey.u += (journey.target - journey.u) * (1 - Math.exp(-dt * 5))
    }
    journey.speed = ((journey.u - before) * ROAD_LENGTH) / Math.max(dt, 0.001)

    const u = journey.u
    let i = 0
    while (i < track.length - 2 && track[i + 1].u < u) i++
    const [a, b] = [track[i], track[i + 1]]
    let k = Math.min(Math.max((u - a.u) / (b.u - a.u), 0), 1)
    k = k * k * (3 - 2 * k)
    const glide = (from: number, on: boolean, rate: number) => (reducedMotion ? +on : from + (+on - from) * (1 - Math.exp(-dt * rate)))
    journey.drive = glide(journey.drive, driving.get(), 3)
    journey.focus = glide(journey.focus, focus.get() !== null, 3.4)
    const m = (key: Exclude<keyof Shot, 'z'>) => {
      const v = a[key] + (b[key] - a[key]) * k
      return v + (chase[key] - v) * journey.drive
    }

    const portrait = size.width / size.height < 0.9
    at(u, auto)
    shift(u, journey.side * 0.5, auto)
    heading(u, dir, 0.012)
    const yaw = Math.atan2(-dir.x, -dir.z) + m('swing') * (portrait ? 0.7 : 1)
    // Phones open on a wider, level shot so the headline gets clear sky above the Charminar.
    const opening = portrait ? (1 - Math.min(Math.max((u - track[0].u) / (track[2].u - track[0].u), 0), 1)) * (1 - journey.drive) : 0
    const dist = m('dist') * (portrait ? 1.12 + opening * 1.75 : 1)
    pos.set(auto.x + Math.sin(yaw) * dist, auto.y + m('height'), auto.z + Math.cos(yaw) * dist)
    pos.y = Math.max(pos.y, groundAt(pos.x, pos.z) + 1.6)
    at(u + m('ahead') / ROAD_LENGTH, ahead)
    look.copy(auto).lerp(ahead, 0.75)
    look.y = auto.y + m('look') * (1 - opening) + m('height') * opening

    // Opening shot: descend from above the rooftops.
    if (intro.t < 1 && ++intro.frames > 2) intro.t = Math.min(1, intro.t + dt / 3.2)
    const e = (1 - intro.t) ** 3
    pos.y += e * 34
    pos.z += e * 26
    pos.x += e * 16
    if (intro.frames === 3 || reducedMotion) worldReady.set(true)

    // Project close-up: fly to a spot squarely in front of the billboard.
    const target = boards.find((x) => x.project.id === focus.get())
    if (target) {
      const reach = portrait ? 23 : 14
      eye.set(target.x, target.y + 5.6, target.z)
      const hop = parked && !reducedMotion ? 1 - Math.exp(-dt * 3.4) : 1
      board.lerp(eye, hop)
      eye.set(target.x + Math.sin(target.yaw) * reach, target.y + 5.9, target.z + Math.cos(target.yaw) * reach)
      boardEye.lerp(eye, hop)
      parked = true
    }
    const f = journey.focus < 0.001 ? 0 : journey.focus
    if (f === 0) parked = false
    if (f > 0) {
      pos.lerp(boardEye, f)
      look.lerp(board, f)
    }

    camera.position.copy(pos)
    camera.lookAt(look)
    camera.fov = m('fov') + (50 - m('fov')) * f + (portrait ? 14 : 0)
    camera.aspect = size.width / size.height
    camera.setViewOffset(size.width, size.height, portrait ? 0 : -(m('shift') + (0.235 - m('shift')) * f) * size.width, portrait ? size.height * (0.06 - opening * 0.31 + f * 0.24) : 0, size.width, size.height)
  }, -1)
  return null
}
