import { BoxGeometry, BufferGeometry, Path, PlaneGeometry, Shape, Vector3 } from 'three'
import { projects } from '../content'
import { archPath, Kit, seeded } from './kit'
import { beside, groundAt, LAKE, roadAtZ, ROAD_HALF, stops } from './route'

export interface Baked {
  solid: BufferGeometry
  warm?: BufferGeometry
  cool?: BufferGeometry
  glass?: BufferGeometry
  cable?: BufferGeometry
  lamp?: BufferGeometry
}

const STONE = '#efd9ad'
const STONE_SHADE = '#d9bd8b'
const STONE_DARK = '#a98a5f'

/** Four arches, four minarets. The road runs straight through it. */
export function charminar(): Baked {
  const k = new Kit().origin(0, 0, -4)
  const warm = new Kit(true).origin(0, 0, -4)
  const S = 17
  const H = 15
  for (let side = 0; side < 4; side++) {
    const yaw = (side * Math.PI) / 2
    const dx = Math.sin(yaw) * (S / 2 - 0.6)
    const dz = Math.cos(yaw) * (S / 2 - 0.6)
    const wall = new Shape()
    wall.moveTo(-S / 2, 0)
    wall.lineTo(-S / 2, H)
    wall.lineTo(S / 2, H)
    wall.lineTo(S / 2, 0)
    wall.lineTo(-S / 2, 0)
    wall.holes.push(archPath(new Path(), 10, 11.6, 0, 0))
    k.slab(wall, 1.2, STONE, dx, 0, dz, yaw, 14)
    // Raised rim around the arch
    const rim = archPath(new Shape(), 11.4, 12.7)
    rim.holes.push(archPath(new Path(), 9.8, 11.45))
    k.slab(rim, 1.7, STONE_SHADE, dx, 0, dz, yaw, 14)
    // Upper arcade and its lattice windows
    const upper = new Shape()
    upper.moveTo(-S / 2 + 1.4, 0)
    upper.lineTo(-S / 2 + 1.4, 5.6)
    upper.lineTo(S / 2 - 1.4, 5.6)
    upper.lineTo(S / 2 - 1.4, 0)
    upper.lineTo(-S / 2 + 1.4, 0)
    for (let i = -3; i <= 3; i++) upper.holes.push(archPath(new Path(), 1.35, 3, i * 1.95, 0.9))
    const ux = Math.sin(yaw) * (S / 2 - 1.7)
    const uz = Math.cos(yaw) * (S / 2 - 1.7)
    k.slab(upper, 0.6, STONE, ux, H + 1, uz, yaw, 6)
    warm.add(new BoxGeometry(S - 4, 4, 0.1), '#fff', Math.sin(yaw) * (S / 2 - 2.3), H + 3.4, Math.cos(yaw) * (S / 2 - 2.3), [0, yaw, 0])
    // Small arcade strip above the great arch
    for (let i = -5; i <= 5; i++) {
      const g = archPath(new Shape(), 0.8, 1.3, i * 1.25, 13)
      warm.slab(g, 1.3, '#fff', dx, 0, dz, yaw, 4)
    }
  }
  k.box(S + 1.6, 0.5, S + 1.6, STONE_SHADE, 0, H, 0)
  k.box(S + 0.8, 0.5, S + 0.8, STONE, 0, H + 0.5, 0)
  k.box(S - 1.4, 0.5, S - 1.4, STONE_SHADE, 0, H + 6.6, 0)
  for (let i = 0; i < 40; i++) {
    const t = (i % 10) * 1.6 - 7.2
    const s = Math.floor(i / 10)
    k.box(0.75, 0.9, 0.3, STONE, s < 2 ? t : s === 2 ? -7.6 : 7.6, H + 7.1, s === 0 ? -7.6 : s === 1 ? 7.6 : t, s < 2 ? 0 : Math.PI / 2)
  }
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const [mx, mz] = [(x * S) / 2, (z * S) / 2]
      k.cyl(1.75, 2.1, 1.4, STONE_SHADE, mx, 0, mz, 16)
      k.cyl(1.5, 1.7, 14, STONE, mx, 1.4, mz, 16)
      let y = 15.4
      for (let tier = 0; tier < 4; tier++) {
        const r = 1.5 - tier * 0.12
        k.cyl(r + 0.85, r, 0.7, STONE_SHADE, mx, y, mz, 16)
        k.cyl(r + 0.9, r + 0.9, 0.55, STONE, mx, y + 0.7, mz, 16)
        k.cyl(r - 0.18, r, 4.2, STONE, mx, y + 1.2, mz, 16)
        for (let a = 0; a < 6; a++) {
          const t = (a / 6) * Math.PI * 2
          warm.box(0.42, 1.7, 0.14, '#fff', mx + Math.sin(t) * (r - 0.06), y + 2.3, mz + Math.cos(t) * (r - 0.06), t)
        }
        y += 5.2
      }
      k.cyl(1.7, 1.1, 0.5, STONE_SHADE, mx, y, mz, 16)
      k.ball(1.32, STONE, mx, y + 1.4, mz, [1, 1.12, 1], 16)
      k.cone(0.42, 1.2, STONE_DARK, mx, y + 2.7, mz, 8)
      k.cyl(0.07, 0.07, 1.6, '#e0a92e', mx, y + 3.6, mz, 6)
      k.ball(0.2, '#e0a92e', mx, y + 4.4, mz, [1, 1, 1], 8)
    }
  // Paved plaza
  k.cyl(21, 21, 0.2, '#d8c7a6', 0, -0.32, 0, 40)
  return { solid: k.build(), warm: warm.build() }
}

/** Bazaar lanes on both sides of the old-city road. */
export function oldCity(): Baked {
  const k = new Kit()
  const warm = new Kit(true)
  const rnd = seeded(27)
  const walls = ['#f3b8a0', '#f6d58b', '#a9d6cd', '#f1e4cb', '#e99a86', '#b9cfe6', '#e8c5d3', '#cfe0a8']
  const cloth = ['#e4483b', '#0f9d8a', '#f2a71b', '#2f63c7', '#d43f7a']
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)]
  for (const side of [-1, 1])
    for (let z = -30; z > -148; ) {
      const w = 6.5 + rnd() * 3.5
      const mid = z - w / 2
      z -= w + (rnd() < 0.16 ? 4 : 0.25)
      const depth = 7 + rnd() * 3
      const floors = 2 + Math.floor(rnd() * 2.4)
      const h = floors * 3.3 + 0.6
      const at = beside(mid, side * (ROAD_HALF + 4.6 + depth / 2 + rnd() * 0.8))
      const y = groundAt(at.x, at.z) - 0.6
      const yaw = at.yaw + (side > 0 ? -Math.PI / 2 : Math.PI / 2) // front (+z) faces the road
      k.origin(at.x, y, at.z, yaw)
      warm.origin(at.x, y, at.z, yaw)
      const f = depth / 2
      const wall = pick(walls)
      k.box(w, h + 0.6, depth, wall)
      k.box(w + 0.4, 0.35, depth + 0.4, '#fbf3e2', 0, h + 0.4, 0)
      k.box(w, 0.8, 0.2, wall, 0, h + 0.7, f)
      // Shopfront, awning, signboard
      k.box(w - 1, 2.5, 0.12, '#3b3340', 0, 0.6, f + 0.02)
      if (rnd() < 0.7) warm.box(w - 1.6, 1.9, 0.1, '#fff', 0, 0.8, f + 0.06)
      const aw = pick(cloth)
      const stripes = 6
      for (let i = 0; i < stripes; i++) k.add(new BoxGeometry((w - 0.6) / stripes, 0.1, 1.9), i % 2 ? '#fff6e6' : aw, -(w - 0.6) / 2 + ((i + 0.5) * (w - 0.6)) / stripes, 3.35, f + 0.85, [0.32, 0, 0])
      k.box(w - 1.2, 0.75, 0.18, pick(cloth), 0, 3.72, f + 0.06)
      // Arched upstairs windows with shutters and balconies
      const cols = Math.max(2, Math.round(w / 2.7))
      const shutter = pick(['#2f7f86', '#7c4a35', '#3a5d9c', '#5a7f45'])
      for (let fl = 1; fl < floors; fl++)
        for (let i = 0; i < cols; i++) {
          const x = -w / 2 + ((i + 0.5) * w) / cols
          const wy = 0.6 + fl * 3.3 + 0.95
          k.slab(archPath(new Shape(), 1.5, 2.25), 0.16, '#fbf3e2', x, wy - 0.08, f + 0.02, 0, 5)
          const pane = archPath(new Shape(), 1.1, 1.9)
          if (rnd() < 0.62) warm.slab(pane, 0.2, '#fff', x, wy, f + 0.05, 0, 5)
          else k.slab(pane, 0.2, '#41566b', x, wy, f + 0.05, 0, 5)
          k.box(0.5, 1.35, 0.08, shutter, x - 0.95, wy, f + 0.1)
          k.box(0.5, 1.35, 0.08, shutter, x + 0.95, wy, f + 0.1)
        }
      if (rnd() < 0.45) {
        k.box(w * 0.6, 0.2, 1.2, '#fbf3e2', 0, 4.35, f + 0.6)
        for (let i = 0; i <= 6; i++) k.box(0.09, 0.85, 0.09, '#6b4a3a', -w * 0.29 + (i * w * 0.58) / 6, 4.55, f + 1.12)
        k.box(w * 0.6, 0.1, 0.12, '#6b4a3a', 0, 5.4, f + 1.12)
      }
      if (rnd() < 0.5) {
        // Rooftop water tank
        const tx = (rnd() - 0.5) * w * 0.5
        k.cyl(0.9, 0.9, 1.5, rnd() < 0.5 ? '#2a2d36' : '#f0efe9', tx, h + 1, -1, 12)
      }
    }
  return { solid: k.build(), warm: warm.build() }
}

/** The Durgam Cheruvu cable bridge, which really does light up at night. */
export function cableBridge(): Baked {
  const k = new Kit()
  const cable = new Kit()
  const from = LAKE.from - 4
  const to = LAKE.to + 4
  for (let z = from; z > to; z -= 3) {
    const p = beside(z - 1.5, 0)
    const y = roadAtZ(z - 1.5).y
    k.origin(p.x, y, p.z, p.yaw)
    k.box(10.6, 0.9, 3.3, '#dfe4ea', 0, -1.08)
    k.box(0.16, 0.9, 0.16, '#f4f6f8', -5, -0.2)
    k.box(0.16, 0.9, 0.16, '#f4f6f8', 5, -0.2)
    k.box(0.12, 0.12, 3.3, '#f4f6f8', -5, 0.7)
    k.box(0.12, 0.12, 3.3, '#f4f6f8', 5, 0.7)
    cable.origin(p.x, y, p.z, p.yaw)
    cable.box(0.08, 0.16, 3.3, '#fff', -5.35, -0.6).box(0.08, 0.16, 3.3, '#fff', 5.35, -0.6)
  }
  k.origin()
  cable.origin()
  for (const z of [-252, -322]) {
    const base = beside(z, 0)
    const y = roadAtZ(z).y
    const TOP = 34
    for (const s of [-1, 1]) {
      const foot = beside(z, s * 7.4)
      const head = beside(z, s * 1.5)
      k.rod(new Vector3(foot.x, -9, foot.z), new Vector3(foot.x, y, foot.z), 1.1, '#e9edf1', 10)
      k.rod(new Vector3(foot.x, y - 0.6, foot.z), new Vector3(head.x, y + TOP - 6, head.z), 0.85, '#f4f6f8', 10)
      k.rod(new Vector3(head.x, y + TOP - 6.4, head.z), new Vector3(head.x, y + TOP, head.z), 0.7, '#f4f6f8', 10)
      for (let i = 1; i <= 9; i++)
        for (const dir of [-1, 1]) {
          const zz = z + dir * i * 3.7
          const end = beside(zz, s * 5)
          cable.rod(new Vector3(head.x, y + TOP - 0.6 - (9 - i) * 0.85, head.z), new Vector3(end.x, roadAtZ(zz).y + 0.3, end.z), 0.075, '#fff', 4)
        }
    }
    k.origin(base.x, y, base.z, base.yaw).box(16.4, 1.2, 2, '#e9edf1', 0, -2.2).box(4.4, 1, 1.4, '#f4f6f8', 0, TOP - 7).origin()
  }
  return { solid: k.build(), cable: cable.build() }
}

export const MERIDIAN = { z: -440, side: -19 }

/** HITEC City: glass towers, a round Cyber Towers, and the Meridian office. */
export function techCity(): Baked {
  const k = new Kit()
  const warm = new Kit(true)
  const cool = new Kit(true)
  const glass = new Kit()
  const rnd = seeded(83)
  const place = (z: number, side: number) => {
    const p = beside(z, side)
    const y = groundAt(p.x, p.z) - 0.5
    const yaw = p.yaw + (side > 0 ? -Math.PI / 2 : Math.PI / 2)
    for (const kit of [k, warm, cool, glass]) kit.origin(p.x, y, p.z, yaw)
  }
  const tower = (w: number, d: number, h: number, frame: string) => {
    glass.box(w, h, d, '#fff')
    const floors = Math.floor(h / 2.6)
    for (let i = 0; i <= floors; i++) k.box(w + 0.35, 0.42, d + 0.35, frame, 0, i * 2.6, 0)
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(0.7, h + 0.6, 0.7, frame, (x * w) / 2, 0, (z * d) / 2)
    k.box(w * 0.5, 1.6, d * 0.5, '#c8d0d8', 0, h + 0.3, 0)
    const cols = Math.floor(w / 1.7)
    for (let f = 0; f < floors; f++)
      for (let c = 0; c < cols; c++) {
        const r = rnd()
        if (r > 0.5) continue
        const kit = r < 0.34 ? warm : cool
        const x = -w / 2 + ((c + 0.5) * w) / cols
        kit.box(1.15, 1.5, 0.08, '#fff', x, f * 2.6 + 0.8, d / 2 + 0.05)
        if (rnd() < 0.7) kit.box(0.08, 1.5, 1.15, '#fff', (rnd() < 0.5 ? -1 : 1) * (w / 2 + 0.05), f * 2.6 + 0.8, -d / 2 + ((c + 0.5) * d) / cols)
      }
  }
  const frames = ['#f2f4f6', '#dfe6ec', '#e8dcc8', '#cfd9e2', '#f0e6d6']
  for (const side of [-1, 1])
    for (let z = -388; z > -540; z -= 19) {
      if (side > 0 && z < -425 && z > -455) continue // Cyber Towers
      if (side < 0 && z < -425 && z > -455) continue // Meridian
      place(z - rnd() * 4, side * (18 + rnd() * 7))
      tower(10 + rnd() * 4, 10 + rnd() * 3, 16 + rnd() * 30, frames[Math.floor(rnd() * frames.length)])
      if (rnd() < 0.8) {
        place(z - 8, side * (40 + rnd() * 9))
        tower(12, 12, 28 + rnd() * 28, frames[Math.floor(rnd() * frames.length)])
      }
    }
  place(-440, 23)
  glass.cyl(10.4, 10.4, 21, '#fff', 0, 0, 0, 36)
  for (let i = 0; i <= 8; i++) k.cyl(10.9, 10.9, 0.7, '#f3ead9', 0, i * 2.6, 0, 36)
  k.cyl(4, 4, 3, '#f3ead9', 0, 21, 0, 24)
  for (let f = 0; f < 8; f++)
    for (let i = 0; i < 28; i++)
      if (rnd() < 0.45) {
        const a = (i / 28) * Math.PI * 2
        warm.box(1.4, 1.4, 0.1, '#fff', Math.sin(a) * 10.42, f * 2.6 + 0.9, Math.cos(a) * 10.42, a)
      }
  place(MERIDIAN.z, MERIDIAN.side)
  tower(17, 11, 15.6, '#ffffff')
  k.box(18, 4.2, 12, '#16305c', 0, 15.8, 0)
  k.box(7, 0.4, 4, '#ffc51f', 0, 3.6, 7)
  k.box(0.3, 3.6, 0.3, '#ffffff', -3, 0, 8.6).box(0.3, 3.6, 0.3, '#ffffff', 3, 0, 8.6)

  // Metro viaduct over the road
  const m = roadAtZ(-478)
  const [mx, my] = [m.x, m.y]
  for (const kit of [k, warm]) kit.origin(mx, my, -478)
  k.box(320, 1.1, 5, '#d5d9dd', 0, 9.4, 0)
  k.box(320, 0.9, 0.3, '#eef1f3', 0, 10.5, 2.4).box(320, 0.9, 0.3, '#eef1f3', 0, 10.5, -2.4)
  for (let x = -144; x <= 144; x += 18) if (Math.abs(x) > 6) k.cyl(0.95, 1.1, 16, '#c3c9cf', x, -6.4, 0, 12).box(1.8, 1, 5, '#c3c9cf', x, 8.4, 0)
  return { solid: k.build(), warm: warm.build(), cool: cool.build(), glass: glass.build() }
}

/** Frames for the project billboards. The artwork is applied separately. */
export const boards = projects.map((p) => {
  const z = stops[p.id] - 14.5
  const spot = beside(z, 9.6)
  return { project: p, x: spot.x, z: spot.z, y: groundAt(spot.x, spot.z), yaw: spot.yaw - 0.3 }
})
export function billboards(): Baked {
  const k = new Kit()
  const lamp = new Kit()
  for (const b of boards) {
    k.origin(b.x, b.y, b.z, b.yaw)
    lamp.origin(b.x, b.y, b.z, b.yaw)
    k.box(10.6, 5.6, 0.35, '#2a3140', 0, 2.8, -0.22)
    for (const x of [-3.4, 3.4]) k.cyl(0.2, 0.24, 9, '#59637a', x, -1, -0.62, 8)
    k.box(10.4, 0.12, 0.9, '#59637a', 0, 2.66, 0.4)
    for (const x of [-3.4, 0, 3.4]) {
      k.box(0.08, 0.08, 1.2, '#59637a', x, 8.55, 0.5)
      lamp.box(0.7, 0.18, 0.3, '#fff', x, 8.42, 1.1)
    }
  }
  return { solid: k.build(), lamp: lamp.build() }
}

const GRANITE = '#e2b09c'
const GRANITE_LIGHT = '#f0cdbb'
/** Modelled on the pink granite Arts College at Osmania University. */
export function campus(): Baked {
  const k = new Kit()
  const warm = new Kit(true)
  const p = beside(-934, -30)
  const y = groundAt(p.x, p.z) - 0.4
  const yaw = p.yaw + Math.PI / 2 - 0.35
  for (const kit of [k, warm]) kit.origin(p.x, y, p.z, yaw)
  k.box(62, 0.8, 24, '#e9dcc6', 0, -0.2, 2)
  const gate = new Shape()
  gate.moveTo(-8, 0)
  gate.lineTo(-8, 19)
  gate.lineTo(8, 19)
  gate.lineTo(8, 0)
  gate.lineTo(-8, 0)
  gate.holes.push(archPath(new Path(), 9, 14.5))
  k.slab(gate, 5, GRANITE_LIGHT, 0, 0.6, 3, 0, 14)
  k.box(17.4, 0.7, 6.4, GRANITE, 0, 19.6, 3)
  k.box(14, 18, 5, GRANITE, 0, 0.6, -2)
  warm.slab(archPath(new Shape(), 8.4, 13.8), 0.3, '#fff', 0, 0.6, 0.6, 0, 12)
  k.slab(archPath(new Shape(), 3, 6), 0.5, '#6d3f36', 0, 0.6, 0.8, 0, 8)
  for (const s of [-1, 1]) {
    k.box(17, 11.5, 9, GRANITE, s * 16.4, 0.4, 0)
    k.box(17.8, 0.6, 9.8, GRANITE_LIGHT, s * 16.4, 11.9, 0)
    k.box(6.5, 14.5, 11, GRANITE_LIGHT, s * 27, 0.4, 0.4)
    k.box(7.2, 0.6, 11.7, GRANITE, s * 27, 14.9, 0.4)
    for (let i = 0; i < 5; i++)
      for (const f of [0, 1]) {
        const x = s * (9.6 + i * 3.3)
        k.slab(archPath(new Shape(), 2.2, 4), 0.3, GRANITE_LIGHT, x, 1.6 + f * 5.2, 4.5, 0, 6)
        warm.slab(archPath(new Shape(), 1.5, 3.3), 0.4, '#fff', x, 1.8 + f * 5.2, 4.55, 0, 6)
      }
    for (const f of [0, 1]) warm.slab(archPath(new Shape(), 2.6, 4.2), 0.4, '#fff', s * 27, 2 + f * 6, 5.85, 0, 6)
  }
  for (let i = 0; i < 6; i++) k.box(18 - i * 0.4, 0.22, 1, '#f3e6d2', 0, 0.4 - i * 0.16, 6 + i * 0.8)
  return { solid: k.build(), warm: warm.build() }
}

/** Golconda-style ramparts on the last hill. */
export function fort(): Baked {
  const k = new Kit()
  const warm = new Kit(true)
  const wall = '#cfa877'
  const cap = '#e3c497'
  const merlons = (r: number, x: number, y: number, z: number) => {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      k.slab(archPath(new Shape(), 0.95, 1.3), 0.45, cap, x + Math.sin(a) * r, y, z + Math.cos(a) * r, a, 3)
    }
  }
  for (const s of [-1, 1]) {
    for (let z = -1066; z > -1142; z -= 5) {
      const p = beside(z - 2.5, s * 12)
      const y = roadAtZ(z - 2.5).y
      k.origin(p.x, y - 6, p.z, p.yaw)
      k.box(1.8, 9.4, 5.5, wall)
      for (const o of [-1.3, 1.3]) k.slab(archPath(new Shape(), 1.5, 1.4), 0.7, cap, s * 0.4, 9.4, o, Math.PI / 2, 3)
    }
    for (const z of [-1064, -1104, -1142]) {
      const p = beside(z, s * 13)
      const y = roadAtZ(z).y
      k.origin(p.x, y - 7, p.z)
      warm.origin(p.x, y - 7, p.z)
      k.cyl(3.6, 4.5, 13, wall, 0, 0, 0, 18)
      k.cyl(4.1, 3.7, 0.8, cap, 0, 13, 0, 18)
      merlons(3.6, 0, 13.8, 0)
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.4
        warm.slab(archPath(new Shape(), 0.7, 1.4), 0.4, '#fff', Math.sin(a) * 3.75, 9.6, Math.cos(a) * 3.75, a, 4)
      }
    }
  }
  return { solid: k.build(), warm: warm.build() }
}

export const milestones = ([['ABOUT', 'about'], ['WORK', 'job-fulltime'], ['PROJECTS', 'projects-title'], ['SKILLS', 'skills-title'], ['STUDY', 'education'], ['AI', 'contact']] as const)
  .map(([label, stop]) => ({ label, z: stops[stop] - 10 }))

/** Street lamps along the whole route; also returns where each bulb hangs. */
export function streetLamps() {
  const k = new Kit()
  const lamp = new Kit()
  const bulbs: Vector3[] = []
  let side = 1
  for (let z = 56; z > -1130; z -= 21) {
    if (z > -32 || milestones.some((m) => Math.abs(m.z - z) < 7)) continue
    side = z < -548 && z > -945 ? -1 : -side // billboards own the right verge
    const p = beside(z, side * (ROAD_HALF + 1.15))
    const y = roadAtZ(z).y
    k.origin(p.x, y, p.z, p.yaw)
    lamp.origin(p.x, y, p.z, p.yaw)
    k.cyl(0.07, 0.12, 6.4, '#3c4658', 0, -0.4, 0, 6)
    k.box(1.7, 0.1, 0.12, '#3c4658', -side * 0.75, 5.9, 0)
    lamp.box(0.85, 0.12, 0.26, '#fff', -side * 1.35, 5.76, 0)
    const b = beside(z, side * (ROAD_HALF - 0.2))
    bulbs.push(new Vector3(b.x, y + 5.75, b.z))
  }
  return { baked: { solid: k.build(), lamp: lamp.build() } as Baked, bulbs }
}

/** Bunting strung across the road for the activities stretch. */
export function bunting(): Baked {
  const k = new Kit()
  const lamp = new Kit()
  const cloth = ['#e4483b', '#ffc51f', '#0f9d8a', '#2f63c7', '#d43f7a']
  const tri = new Shape()
  tri.moveTo(-0.34, 0)
  tri.lineTo(0.34, 0)
  tri.lineTo(0, -0.85)
  let n = 0
  for (let z = -966; z > -1034; z -= 8.5) {
    const p = beside(z, 0)
    const y = roadAtZ(z).y
    k.origin(p.x, y, p.z, p.yaw)
    lamp.origin(p.x, y, p.z, p.yaw)
    for (const s of [-1, 1]) k.cyl(0.09, 0.12, 8.2, '#f2efe6', s * 5.6, -0.5, 0, 6)
    for (let i = 0; i < 14; i++) {
      const t = (i + 0.5) / 14
      const sag = 7.6 - Math.sin(t * Math.PI) * 1.5
      k.slab(tri, 0.03, cloth[n++ % 5], -5.6 + t * 11.2, sag, 0)
      lamp.ball(0.09, '#fff', -5.6 + (i / 14) * 11.2, 7.62 - Math.sin((i / 14) * Math.PI) * 1.5, 0, [1, 1, 1], 6)
    }
  }
  return { solid: k.build(), lamp: lamp.build() }
}

export const boardPlane = new PlaneGeometry(10.2, 5.2)
