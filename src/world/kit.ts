import {
  BoxGeometry, BufferAttribute, BufferGeometry, Color, ConeGeometry, CylinderGeometry, Euler,
  ExtrudeGeometry, IcosahedronGeometry, Matrix4, Path, Quaternion, Shape, SphereGeometry, Vector2, Vector3,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

type Rot = [number, number, number]
const col = new Color()

/** Collects coloured primitives and bakes them into one mesh, so a whole street is a single draw call. */
export class Kit {
  private parts: BufferGeometry[] = []
  private frame = new Matrix4()
  private n = 0

  /** `vary` dims each part differently, so lit windows don't look stamped out. */
  constructor(private vary = false) {}

  /** Everything added afterwards is placed relative to this spot. */
  origin(x = 0, y = 0, z = 0, yaw = 0) {
    this.frame.compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(0, yaw, 0)), new Vector3(1, 1, 1))
    return this
  }

  add(source: BufferGeometry, color: string, x = 0, y = 0, z = 0, rot: Rot = [0, 0, 0], scale: Rot = [1, 1, 1]) {
    const g = source.index ? source.toNonIndexed() : source.clone()
    for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal') g.deleteAttribute(name)
    g.clearGroups()
    g.applyMatrix4(new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(...rot)), new Vector3(...scale)))
    g.applyMatrix4(this.frame)
    col.set(color)
    if (this.vary) {
      const t = (Math.sin(++this.n * 91.7) * 4375.85) % 1
      const v = 0.42 + Math.abs(t) * 0.58
      col.setRGB(v, v * (0.82 + v * 0.18), v * (0.6 + v * 0.4))
    }
    const n = g.attributes.position.count
    const data = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) col.toArray(data, i * 3)
    g.setAttribute('color', new BufferAttribute(data, 3))
    this.parts.push(g)
    return this
  }

  /** Box standing on y. */
  box(w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0, yaw = 0) {
    return this.add(new BoxGeometry(w, h, d), color, x, y + h / 2, z, [0, yaw, 0])
  }
  /** Cylinder standing on y. */
  cyl(top: number, bottom: number, h: number, color: string, x = 0, y = 0, z = 0, seg = 12) {
    return this.add(new CylinderGeometry(top, bottom, h, seg), color, x, y + h / 2, z)
  }
  cone(r: number, h: number, color: string, x = 0, y = 0, z = 0, seg = 12) {
    return this.add(new ConeGeometry(r, h, seg), color, x, y + h / 2, z)
  }
  ball(r: number, color: string, x = 0, y = 0, z = 0, scale: Rot = [1, 1, 1], detail = 12) {
    return this.add(new SphereGeometry(r, detail, Math.round(detail * 0.7)), color, x, y, z, [0, 0, 0], scale)
  }
  rock(r: number, color: string, x = 0, y = 0, z = 0, scale: Rot = [1, 1, 1]) {
    return this.add(new IcosahedronGeometry(r, 1), color, x, y, z, [0, 0, 0], scale)
  }
  /** Flat outline pushed through by depth, centred on z. */
  slab(shape: Shape, depth: number, color: string, x = 0, y = 0, z = 0, yaw = 0, curveSegments = 10) {
    const g = new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments })
    g.translate(0, 0, -depth / 2)
    return this.add(g, color, x, y, z, [0, yaw, 0])
  }
  /** Thin rod between two points. */
  rod(p: Vector3, q: Vector3, r: number, color: string, seg = 5) {
    const dir = q.clone().sub(p)
    const g = new CylinderGeometry(r, r, dir.length(), seg, 1, true)
    g.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir.normalize()))
    const m = p.clone().add(q).multiplyScalar(0.5)
    return this.add(g, color, m.x, m.y, m.z)
  }

  build() {
    const merged = mergeGeometries(this.parts)
    this.parts.forEach((p) => p.dispose())
    this.parts = []
    return merged
  }
}

/** Pointed Indo-Islamic arch outline, standing on y = 0. */
export function archPath<T extends { moveTo(x: number, y: number): unknown; lineTo(x: number, y: number): unknown; quadraticCurveTo(a: number, b: number, x: number, y: number): unknown }>(path: T, w: number, h: number, x = 0, y = 0) {
  const s = h * 0.55
  path.moveTo(x - w / 2, y)
  path.lineTo(x - w / 2, y + s)
  path.quadraticCurveTo(x - w / 2, y + h * 0.86, x, y + h)
  path.quadraticCurveTo(x + w / 2, y + h * 0.86, x + w / 2, y + s)
  path.lineTo(x + w / 2, y)
  path.lineTo(x - w / 2, y)
  return path
}

/**
 * An outline with an archway cut up into it from the ground. The opening is part of the outline rather than
 * a hole: a hole that touches the bottom edge leaves a strip of wall lying across the threshold.
 */
export function gateway(outer: Vector2[], w: number, h: number) {
  const inner = archPath(new Path(), w, h).getPoints(14).slice(0, -1)
  return new Shape([...outer, ...inner.reverse()])
}
export const archPoints = (w: number, h: number) => archPath(new Path(), w, h).getPoints(14).slice(0, -1)
export const block = (w: number, h: number) => [new Vector2(-w / 2, 0), new Vector2(-w / 2, h), new Vector2(w / 2, h), new Vector2(w / 2, 0)]

/** Seeded random so the city is identical on every visit. */
export function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
