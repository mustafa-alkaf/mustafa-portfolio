import { CatmullRomCurve3, Vector3 } from 'three'
import { projects } from '../content'

/**
 * The whole site is one road. It always travels towards -Z, so any Z value
 * identifies exactly one point on it; landmarks and page sections are placed by Z.
 */
const points: [number, number, number][] = [
  [0, 0, 74], [0, 0, 30], [0, 0, -10], [0, 0, -45], [8, 0, -90], [10, 0, -135],
  [-8, 1, -180], [-20, 4, -225], [-20, 6, -290], [-14, 5, -345], [8, 2, -395], [26, 1, -450],
  [18, 1, -510], [-14, 1, -570], [-36, 1, -640], [-28, 1, -710], [4, 1, -780], [26, 2, -850],
  [16, 3, -910], [-12, 4, -970], [-26, 9, -1030], [-8, 17, -1090], [14, 22, -1150],
]

const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)), false, 'centripetal')
curve.arcLengthDivisions = 1600
const N = 2600
const samples = curve.getSpacedPoints(N)

export const ROAD_LENGTH = curve.getLength()
export const ROAD_HALF = 3.6
/** Lane centre for the auto; oncoming traffic uses the mirror image. */
export const LANE = -1.7

export function at(u: number, out: Vector3) {
  const f = Math.min(Math.max(u, 0), 1) * N
  const i = Math.min(Math.floor(f), N - 1)
  return out.copy(samples[i]).lerp(samples[i + 1], f - i)
}

const a = new Vector3()
/** Unit direction of travel, averaged over a few metres so it never twitches. */
export function heading(u: number, out: Vector3, span = 0.004) {
  at(u - span, a)
  return at(Math.min(u + span, 1), out).sub(a).normalize()
}

export function uAtZ(z: number) {
  let lo = 0
  let hi = N
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (samples[mid].z > z) lo = mid
    else hi = mid
  }
  const s = samples[lo]
  const e = samples[hi]
  return (lo + Math.min(Math.max((s.z - z) / (s.z - e.z), 0), 1)) / N
}

const b = new Vector3()
export function roadAtZ(z: number) {
  at(uAtZ(z), b)
  return b
}

const c = new Vector3()
const h = new Vector3()
/** A spot beside the road: `side` metres to the right of travel (negative = left). */
export function beside(z: number, side: number) {
  const u = uAtZ(z)
  at(u, c)
  heading(u, h)
  const len = Math.hypot(h.x, h.z)
  return { x: c.x - (h.z / len) * side, y: c.y, z: c.z + (h.x / len) * side, yaw: Math.atan2(-h.x, -h.z) }
}

const d = new Vector3()
/** Moves a point on the road sideways: `side` metres to the right of travel. */
export function shift(u: number, side: number, p: Vector3) {
  heading(u, d)
  const len = Math.hypot(d.x, d.z)
  p.x -= (d.z / len) * side
  p.z += (d.x / len) * side
  return p
}

const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(Math.max((x - e0) / (e1 - e0), 0), 1)
  return t * t * (3 - 2 * t)
}

const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}
const noise = (x: number, y: number) => {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  const p = hash(ix, iy) * (1 - ux) + hash(ix + 1, iy) * ux
  const q = hash(ix, iy + 1) * (1 - ux) + hash(ix + 1, iy + 1) * ux
  return p * (1 - uy) + q * uy
}

export const LAKE = { from: -212, to: -362, level: -2.6 }

export function groundAt(x: number, z: number) {
  const road = roadAtZ(z)
  const d = Math.abs(x - road.x)
  // Cities sit on level ground; open country starts rolling soon after the kerb.
  const city = Math.max(smooth(-150, -110, z), smooth(-380, -400, z) * smooth(-550, -520, z), smooth(-880, -900, z) * smooth(-990, -960, z))
  const flat = smooth(9 + city * 32, 60 + city * 35, d)
  const hills = (noise(x * 0.018 + 7, z * 0.018) * 15 + noise(x * 0.06, z * 0.06 + 3) * 3.5) * (0.5 + smooth(50, 170, d) * 1.7)
  let y = road.y - 0.14 + (road.y * -0.45 + hills - 1.5) * flat
  const lake = smooth(LAKE.from, LAKE.from - 18, z) * smooth(LAKE.to, LAKE.to + 18, z) * (1 - smooth(90, 150, d))
  y += (-8 - y) * lake
  return y
}

/** Where the auto is when each page section is centred on screen. */
export const stops: Record<string, number> = {
  home: 30,
  about: -42,
  facts: -112,
  bridge: -288,
  'job-intern': -412,
  'job-fulltime': -462,
  timeline: -505,
  'projects-title': -545,
  'skills-title': -775,
  'skills-frontend': -806,
  'skills-backend': -834,
  'skills-ai': -858,
  'skills-tools': -881,
  education: -905,
  certifications: -950,
  activities: -992,
  now: -1036,
  ai: -1064,
  'ai-net': -1088,
  contact: -1112,
}
/** The billboards share the stretch between the two signs evenly, however many there are. */
projects.forEach((p, i) => (stops[p.id] = -563 - (i * 188) / (projects.length - 1)))
/** Billboards alternate: 1 stands on the right of the road, -1 on the left. The text takes the other side. */
export const boardSide = (id: string) => (projects.findIndex((p) => p.id === id) % 2 ? -1 : 1)

export const COIN_FROM = -792
export const COIN_STEP = -9.2
