import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import {
  type CanvasTexture, CircleGeometry, Color, ConeGeometry, DoubleSide, Group, IcosahedronGeometry, InstancedMesh, Matrix4,
  Mesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, PlaneGeometry, Quaternion, Raycaster, Vector2, Vector3,
} from 'three'
import { certifications, coins, skillStops } from '../content'
import { coinU, collected, driving, focus, jackpot, journey, reducedMotion } from '../state/journey'
import { openProject } from '../state/useJourneyScroll'
import {
  boardPlane, boards, bunting, CAMPUS, CLOCK, FRAME, frames, GALLERY, gallery, milestones, oldLandmarks, PALACE, cableBridge, campus, charminar, fort, oldCity, streetLamps, techCity, billboards,
  type Baked,
} from './buildings'
import { Kit, seeded } from './kit'
import { halo, lit, pool, solid } from './materials'
import { bannerArt, boardArt, canvasTexture, certificateArt, FONT, skillArt } from './paint'
import { at, beside, groundAt, heading, LAKE, LANE, roadAtZ, ROAD_HALF, ROAD_LENGTH, stops, uAtZ } from './route'

function Mesh3({ baked }: { baked: Baked }) {
  return (
    <>
      <mesh geometry={baked.solid} material={solid} castShadow receiveShadow />
      {(['warm', 'cool', 'cable', 'lamp'] as const).map((k) => baked[k] && <mesh key={k} geometry={baked[k]} material={lit[k].material} />)}
      {baked.glass && <mesh geometry={baked.glass} material={lit.glass.material} castShadow receiveShadow />}
    </>
  )
}

const dummy = new Object3D()

function Lamps() {
  const { baked, bulbs } = useMemo(streetLamps, [])
  const disc = useMemo(() => new CircleGeometry(4.2, 24).rotateX(-Math.PI / 2), [])
  const pools = useRef<InstancedMesh>(null!)
  useLayoutEffect(() => {
    bulbs.forEach((b, i) => {
      dummy.position.set(b.x, b.y - 5.7, b.z)
      dummy.rotation.set(0, 0, 0)
      dummy.updateMatrix()
      pools.current.setMatrixAt(i, dummy.matrix)
    })
    pools.current.computeBoundingSphere()
  }, [bulbs])
  return (
    <>
      <Mesh3 baked={baked} />
      <instancedMesh ref={pools} args={[disc, pool, bulbs.length]} renderOrder={2} />
      {bulbs.map((b, i) => (
        <sprite key={i} position={b} material={halo} scale={3.4} />
      ))}
    </>
  )
}

/** Trees and shrubs, scattered with a fixed seed and kept off roads and buildings. */
function Greenery() {
  const { crown, palm, bush, spots } = useMemo(() => {
    const crown = new Kit().cyl(0.16, 0.26, 2, '#7a5a41', 0, 0, 0, 6).rock(1.5, '#4f9a55', 0, 3, 0, [1, 0.9, 1]).rock(1.05, '#66ad5b', 0.7, 3.8, 0.3).rock(0.9, '#458b50', -0.8, 3.4, -0.4).build()
    const p = new Kit().cyl(0.14, 0.24, 6, '#94714f', 0, 0, 0, 6)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      const lean = new Quaternion().setFromAxisAngle(new Vector3(Math.cos(a), 0, -Math.sin(a)), 1.85)
      const frond = new ConeGeometry(0.36, 2.9, 4).translate(0, 1.45, 0)
      frond.applyMatrix4(new Matrix4().compose(new Vector3(0, 6, 0), lean, new Vector3(1, 1, 1)))
      p.add(frond, i % 2 ? '#4f9d54' : '#63ad58')
    }
    const palm = p.build()
    const bush = new Kit().rock(0.7, '#6faa52', 0, 0.35, 0, [1.2, 0.8, 1]).rock(0.5, '#88bb5a', 0.6, 0.3, 0.2).build()
    const rnd = seeded(9)
    const spots: [Matrix4[], Matrix4[], Matrix4[]] = [[], [], []]
    for (let i = 0; i < 2100; i++) {
      const z = 80 - rnd() * 1290
      const side = rnd() < 0.5 ? -1 : 1
      const d = 6.2 + rnd() ** 1.7 * 100
      const inOldCity = z > -152
      const inTech = z < -378 && z > -550
      const inCampus = z < -884 && z > -986 && side < 0
      const inFort = z < -1056 && z > -1150
      if (z < LAKE.from + 6 && z > LAKE.to - 6) continue
      if ((inOldCity && d < 28) || (inTech && d < 62 && !(d < 9 && d > 6.4)) || (inCampus && d < 68) || (inFort && d < 22)) continue
      if (z > -36 && d < 30) continue
      if (side > 0 && Math.abs(z - CLOCK.z) < 9 && d < 26) continue
      if (side < 0 && Math.abs(z - PALACE.z) < 40 && d < 86) continue // a clear view of the palace
      if (z > -90 && side < 0) continue // open sky behind the headline
      if (side > 0 && z < -775 && z > -880 && d < 24) continue // camera side of the coin run
      if (side > 0 && z < -870 && z > -965 && d < 34) continue // camera side of the campus
      if (z < -560 && z > -790 && d < 19) continue // keep billboards clear
      const s = beside(z, side * d)
      const y = groundAt(s.x, s.z)
      if (y < LAKE.level + 0.6) continue
      const r = rnd()
      const kind = d < 14 && r < 0.35 ? 2 : r < 0.3 ? 1 : r < 0.84 ? 0 : 2
      const k = 0.75 + rnd() * 0.75
      spots[kind].push(new Matrix4().compose(new Vector3(s.x, y - 0.1, s.z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), rnd() * 6.3), new Vector3(k, k * (0.85 + rnd() * 0.35), k)))
    }
    return { crown, palm, bush, spots }
  }, [])
  const set = (list: Matrix4[]) => (m: InstancedMesh | null) => {
    if (!m) return
    const tint = new Color()
    list.forEach((x, i) => {
      m.setMatrixAt(i, x)
      const v = ((i * 7919) % 100) / 100
      m.setColorAt(i, tint.setRGB(0.86 + v * 0.28, 0.9 + v * 0.14, 0.82 + v * 0.1))
    })
    m.instanceMatrix.needsUpdate = true
    m.computeBoundingSphere()
  }
  return (
    <>
      {[crown, palm, bush].map((g, i) => (
        <instancedMesh key={i} ref={set(spots[i])} args={[g, solid, spots[i].length]} castShadow receiveShadow />
      ))}
    </>
  )
}

/** Charminar's pigeons: they wait on the plaza, then lift off as the auto reaches them. */
function Pigeons() {
  const COUNT = 90
  const ref = useRef<InstancedMesh>(null!)
  const geometry = useMemo(() => {
    const k = new Kit()
    k.ball(0.17, '#8b94a6', 0, 0, 0, [0.8, 0.75, 1.7], 6)
    k.ball(0.1, '#5d6b86', 0, 0.12, 0.26, [1, 1, 1], 6)
    for (const s of [-1, 1]) k.box(0.5, 0.03, 0.34, '#c9d0dc', s * 0.3, 0.04, 0, s * 0.35)
    return k.build()
  }, [])
  const birds = useMemo(() => {
    const r = seeded(41)
    return Array.from({ length: COUNT }, () => {
      const a = r() * 6.28
      const d = 11.5 + r() * 7
      return { x: Math.sin(a) * d, z: -4 + Math.cos(a) * d, yaw: r() * 6.28, turn: (r() - 0.5) * 3, rate: 0.7 + r() * 0.6, wait: r() * 0.35, phase: r() * 9 }
    }).filter((b) => Math.abs(b.x) > 4.6)
  }, [])
  const [from, to] = useMemo(() => [uAtZ(29), uAtZ(-34)], [])
  useFrame(({ clock }) => {
    const t = Math.min(Math.max((journey.u - from) / (to - from), 0), 1)
    ref.current.visible = journey.u < uAtZ(-110)
    if (!ref.current.visible) return
    birds.forEach((b, i) => {
      const f = Math.max(0, (t - b.wait * 0.6) / (1 - b.wait * 0.6)) * b.rate
      const fly = Math.min(f * 7, 1)
      const a = b.yaw + f * b.turn
      dummy.position.set(b.x + Math.sin(a) * f * 34, 0.12 + f ** 0.8 * 34, b.z + Math.cos(a) * f * 34 - f * 12)
      dummy.rotation.set(-0.3 * fly, a, reducedMotion ? 0 : Math.sin(clock.elapsedTime * 14 + b.phase) * 0.5 * fly)
      dummy.scale.set(0.28 + fly * 0.9, 1.15, 1.15)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={ref} args={[geometry, solid, birds.length]} frustumCulled={false} castShadow />
}

/** Sankranti kites over the old city, and soft low-poly clouds along the route. */
function Skylife() {
  const kites = useRef<Group>(null!)
  const list = useMemo(() => {
    const r = seeded(12)
    const cloth = ['#e4483b', '#ffc51f', '#0f9d8a', '#2f63c7', '#d43f7a', '#ff7f32']
    return Array.from({ length: 13 }, (_, i) => {
      const k = new Kit()
      const c = cloth[i % 6]
      k.add(new CircleGeometry(1.25, 4), c).add(new CircleGeometry(0.62, 4), '#fff6e0', 0, 0, 0.02)
      for (let j = 0; j < 5; j++) k.add(new CircleGeometry(0.2, 3), cloth[(i + j) % 6], Math.sin(j) * 0.25, -1.5 - j * 0.45, 0, [0, 0, j])
      return { g: k.build(), x: (r() - 0.5) * 74, y: 24 + r() * 20, z: 6 - r() * 170, p: r() * 9 }
    })
  }, [])
  const clouds = useMemo(() => {
    const r = seeded(77)
    const k = new Kit()
    for (let i = 0; i < 30; i++) {
      const z = 20 - i * 44
      const s = beside(Math.max(z, -1140), (r() < 0.5 ? -1 : 1) * (60 + r() * 120))
      const y = 52 + r() * 34
      for (let j = 0; j < 5; j++) k.rock(5 + r() * 4, '#ffffff', s.x + (j - 2) * 6.5, y + r() * 2.6, s.z + r() * 6, [1.25, 0.6, 1])
    }
    return k.build()
  }, [])
  const cloudMaterial = useMemo(() => new MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: 0.92, emissive: '#ffffff', emissiveIntensity: 0.25 }), [])
  const kiteMaterial = useMemo(() => new MeshLambertMaterial({ vertexColors: true, side: DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.08 }), [])
  useFrame(({ clock }) => {
    const n = journey.night
    cloudMaterial.opacity = 0.92 - n * 0.72
    cloudMaterial.emissiveIntensity = 0.3 * (1 - n)
    if (reducedMotion) return
    const t = clock.elapsedTime
    kites.current.children.forEach((m, i) => {
      const k = list[i]
      m.position.set(k.x + Math.sin(t * 0.5 + k.p) * 2.4, k.y + Math.sin(t * 0.8 + k.p * 2) * 1.3, k.z)
      m.rotation.set(-0.15, Math.sin(t * 0.4 + k.p) * 0.4, Math.sin(t * 0.9 + k.p) * 0.3)
    })
  })
  return (
    <>
      <mesh geometry={clouds} material={cloudMaterial} />
      <group ref={kites}>
        {list.map((k, i) => (
          <mesh key={i} geometry={k.g} material={kiteMaterial} position={[k.x, k.y, k.z]} />
        ))}
      </group>
    </>
  )
}

function Metro() {
  const ref = useRef<Group>(null!)
  const base = useMemo(() => roadAtZ(-478).clone(), [])
  const { body, windows } = useMemo(() => {
    const k = new Kit()
    const w = new Kit()
    for (let i = 0; i < 4; i++) {
      const x = i * 10.4
      k.box(10, 2.7, 2.6, '#eef1f4', x, 0.3, 0).box(10.02, 0.5, 2.64, '#d8372f', x, 0.7, 0).box(9.4, 0.3, 2, '#9aa4b0', x, 3, 0)
      for (let j = 0; j < 5; j++) w.box(1.3, 0.95, 2.68, '#fff', x - 3.6 + j * 1.8, 1.55, 0)
    }
    return { body: k.build(), windows: w.build() }
  }, [])
  useFrame(({ clock }) => {
    ref.current.position.x = base.x - 190 + ((reducedMotion ? 7 : clock.elapsedTime) * 19) % 380
  })
  return (
    <group ref={ref} position={[base.x, base.y + 10.5, -478]}>
      <mesh geometry={body} material={solid} castShadow />
      <mesh geometry={windows} material={lit.warm.material} />
    </group>
  )
}

function Boards() {
  const materials = useMemo(() => boards.map((b) => new MeshLambertMaterial({ map: boardArt(b.project), emissive: '#ffffff', emissiveMap: boardArt(b.project), emissiveIntensity: 0.1 })), [])
  const faces = useRef<(Mesh | null)[]>([])
  const hovered = useRef(-1)
  const camera = useThree((s) => s.camera)

  // The page's text sits above the canvas, so billboard clicks are picked up from the window.
  useEffect(() => {
    const ray = new Raycaster()
    ray.far = 60
    const point = new Vector2()
    const hit = (e: MouseEvent) => {
      const el = e.target as Element | null
      if (driving.get() || focus.get() || !el || el.closest('a, button, input, dialog, .panel, .gantry, .hero, .bar, .dock, .chat, .menu')) return -1
      point.set((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2)
      ray.setFromCamera(point, camera)
      const found = ray.intersectObjects(faces.current.filter((m) => m !== null))[0]
      return found ? faces.current.indexOf(found.object as Mesh) : -1
    }
    const click = (e: MouseEvent) => {
      const i = hit(e)
      if (i >= 0) openProject(boards[i].project.id)
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const i = hit(e)
      if (i === hovered.current) return
      hovered.current = i
      document.documentElement.style.cursor = i >= 0 ? 'pointer' : ''
    }
    window.addEventListener('click', click)
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      window.removeEventListener('click', click)
      window.removeEventListener('pointermove', move)
      document.documentElement.style.cursor = ''
    }
  }, [camera])
  useFrame(() => materials.forEach((m, i) => (m.emissiveIntensity = 0.1 + journey.night * 0.62 + (hovered.current === i ? 0.16 : 0))))
  return (
    <>
      {boards.map((b, i) => (
        <group key={b.project.id} position={[b.x, b.y, b.z]} rotation-y={b.yaw}>
          <mesh ref={(m) => void (faces.current[i] = m)} geometry={boardPlane} material={materials[i]} position={[0, 5.6, 0]} />
        </group>
      ))}
    </>
  )
}

/** Lane of each coin in free drive: -1 ours, 1 oncoming. */
const DODGE = [-1, 1, 1, -1, 1, -1, -1, 1]

/** Skill coins hang over the road and are collected as the auto passes; scrolling back returns them. */
function Coins() {
  const refs = useRef<(Group | null)[]>([])
  const spots = useMemo(() => coinU.map((u) => {
    const h = heading(u, new Vector3())
    const len = Math.hypot(h.x, h.z)
    return { p: at(u, new Vector3()), yaw: Math.atan2(-h.x, -h.z), rx: -h.z / len, rz: h.x / len }
  }), [])
  const taken = useRef<number[]>(coins.map(() => 0))
  const rim = useMemo(() => new Kit().add(new Kit().cyl(1.15, 1.15, 0.22, '#d98e04', 0, -0.11, 0, 36).build(), '#e09a0c', 0, 0, 0, [Math.PI / 2, 0, 0]).build(), [])
  const face = useMemo(() => new CircleGeometry(1.06, 40), [])
  const faces = useMemo(() => coins.map((name) => new MeshBasicMaterial({
    map: canvasTexture(320, 320, (g) => {
      g.fillStyle = '#ffd23f'
      g.fillRect(0, 0, 320, 320)
      g.strokeStyle = '#c47d00'
      g.lineWidth = 9
      g.beginPath()
      g.arc(160, 160, 138, 0, 7)
      g.stroke()
      g.fillStyle = '#2b2005'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      const lines = name.length > 8 && name.includes(' ') ? name.split(' ') : [name]
      let size = 104
      do g.font = `900 ${(size -= 3)}px ${FONT}`
      while (lines.some((l) => g.measureText(l).width > 226))
      lines.forEach((l, i) => g.fillText(l, 160, 168 + (i - (lines.length - 1) / 2) * size))
    }),
  })), [])
  useFrame(({ clock }, dt) => {
    let got = 0
    const free = driving.get()
    refs.current.forEach((g, i) => {
      if (!g) return
      const past = (journey.u - coinU[i]) * ROAD_LENGTH + 2.4 // metres past the coin
      // Scrolling collects every coin. In free drive they sit in both lanes and have to be steered into.
      const side = LANE * (1 - journey.drive * (DODGE[i] < 0 ? 0 : 2))
      let pop: number
      if (free) {
        if (taken.current[i] > 0 || (past > 0 && past < 5 && Math.abs(journey.side - side) < 1.5)) taken.current[i] = Math.min(1, taken.current[i] + dt * 1.8)
        pop = taken.current[i]
        if (pop > 0) got++
      } else {
        pop = taken.current[i] = Math.min(Math.max(past / 4.5, 0), 1)
        if (past > 0) got++
      }
      g.position.x = spots[i].p.x + spots[i].rx * side
      g.position.z = spots[i].p.z + spots[i].rz * side
      g.visible = pop < 1
      const s = pop < 0.35 ? 1 + pop * 1.5 : Math.max(0.001, 1.52 * (1 - (pop - 0.35) / 0.65))
      g.scale.setScalar(s)
      const t = reducedMotion ? 0 : clock.elapsedTime
      g.position.y = spots[i].p.y + 2.5 + Math.sin(t * 2 + i) * 0.14 + pop * 4.5
      g.rotation.y = spots[i].yaw + Math.sin(t * 1.4 + i * 0.7) * 0.45 + pop * 5
    })
    collected.set(got)
    if (got === coins.length) jackpot.set(true)
  })
  return (
    <>
      {spots.map((s, i) => (
        <group key={i} ref={(g) => void (refs.current[i] = g)} position={[s.p.x, s.p.y + 2.5, s.p.z]}>
          <mesh geometry={rim} material={solid} castShadow />
          <mesh geometry={face} material={faces[i]} position-z={0.12} />
          <mesh geometry={face} material={faces[i]} position-z={-0.12} rotation-y={Math.PI} />
        </group>
      ))}
    </>
  )
}

/** Overhead signs through the skills stretch: one per group, with its main skills. */
function SkillSigns() {
  const signs = useMemo(() => skillStops.map((s) => {
    const p = beside(stops[s.id] - 17, 0)
    const map = skillArt(s.group, s.sign)
    return { p, material: new MeshLambertMaterial({ map, emissive: '#ffffff', emissiveMap: map }) }
  }), [])
  const frame = useMemo(() => {
    const k = new Kit()
    for (const x of [-5.7, 5.7]) k.cyl(0.2, 0.26, 11.2, '#59637a', x, -0.6, -0.4, 10)
    for (const y of [6.7, 9.9]) k.box(11.6, 0.22, 0.22, '#59637a', 0, y, -0.4)
    k.box(10.9, 4.5, 0.24, '#2a3140', 0, 6.05, -0.14)
    return k.build()
  }, [])
  const face = useMemo(() => new PlaneGeometry(10.6, 4.2), [])
  useFrame(() => signs.forEach((s) => (s.material.emissiveIntensity = 0.12 + journey.night * 0.6)))
  return (
    <>
      {signs.map(({ p, material }, i) => (
        <group key={i} position={[p.x, p.y, p.z]} rotation-y={p.yaw}>
          <mesh geometry={frame} material={solid} castShadow />
          <mesh geometry={face} material={material} position={[0, 8.3, 0]} />
        </group>
      ))}
    </>
  )
}

/** The degrees, hung on the college, and the certificates, which unroll on their wall as the auto draws near. */
function Studies() {
  const art = useMemo(() => {
    const lit = (map: CanvasTexture) => new MeshLambertMaterial({ map, emissive: '#ffffff', emissiveMap: map })
    return {
      degrees: [bannerArt('B.E. 2021 – 2025', '#0e6f6b', '#ffffff'), bannerArt('M.Tech 2026 – 2028', '#ffc51f', '#1a1f2e')].map(lit),
      title: lit(bannerArt('Certifications', '#1f3f7d', '#ffffff')),
      papers: certifications.map(([, by, name], i) => lit(certificateArt(name, by.split(', 20')[0], i))),
    }
  }, [])
  const banner = useMemo(() => new PlaneGeometry(15.8, 3.5), [])
  const plate = useMemo(() => new PlaneGeometry(11.2, 2.48), [])
  // Hung from the top edge, so they unroll downwards.
  const paper = useMemo(() => new PlaneGeometry(FRAME.w, FRAME.h).translate(0, -FRAME.h / 2, 0), [])
  const papers = useRef<(Mesh | null)[]>([])
  const near = useMemo(() => uAtZ(stops.certifications + 38) * ROAD_LENGTH, [])
  useFrame(() => {
    const glow = 0.1 + journey.night * 0.45
    for (const m of [...art.degrees, art.title, ...art.papers]) m.emissiveIntensity = glow
    const past = journey.u * ROAD_LENGTH - near
    papers.current.forEach((m, i) => {
      const t = Math.min(Math.max((past - i * 3) / 9, 0), 1)
      m!.scale.y = Math.max(0.02, 1 - (1 - t) ** 3)
    })
  })
  return (
    <>
      <group position={[CAMPUS.x, CAMPUS.y, CAMPUS.z]} rotation-y={CAMPUS.yaw}>
        {art.degrees.map((m, i) => <mesh key={i} geometry={banner} material={m} position={[i ? 16.4 : -16.4, 9.9, 5.1]} />)}
      </group>
      <group position={[GALLERY.x, GALLERY.y, GALLERY.z]} rotation-y={GALLERY.yaw}>
        <mesh geometry={plate} material={art.title} position={[0, 12.35, 0.47]} />
        {frames.map((f, i) => <mesh key={i} ref={(m) => void (papers.current[i] = m)} geometry={paper} material={art.papers[i]} position={[f.x, f.y + FRAME.h / 2, 0.82]} />)}
      </group>
    </>
  )
}

/** The destination: a neural network above the fort, with signals running through its layers. */
function Network() {
  const group = useRef<Group>(null!)
  const nodesRef = useRef<InstancedMesh>(null!)
  const pulseRef = useRef<InstancedMesh>(null!)
  const place = useMemo(() => {
    const s = beside(-1172, 0)
    return { x: s.x + 1, y: 22 + 15, z: s.z, yaw: s.yaw }
  }, [])
  const { nodes, edges, wires } = useMemo(() => {
    const layers = [4, 6, 7, 6, 3]
    const nodes: Vector3[] = []
    const ids: number[][] = []
    layers.forEach((n, l) => {
      ids.push([])
      for (let i = 0; i < n; i++) {
        ids[l].push(nodes.length)
        nodes.push(new Vector3((l - 2) * 7.5, (i - (n - 1) / 2) * 3.7, Math.sin(i * 1.7 + l) * 2.2))
      }
    })
    const edges: [Vector3, Vector3][] = []
    const k = new Kit()
    for (let l = 0; l < 4; l++) for (const a of ids[l]) for (const b of ids[l + 1]) {
      edges.push([nodes[a], nodes[b]])
      k.rod(nodes[a], nodes[b], 0.035, '#ffffff', 3)
    }
    return { nodes, edges, wires: k.build() }
  }, [])
  const ball = useMemo(() => new IcosahedronGeometry(0.72, 3), [])
  const spark = useMemo(() => new IcosahedronGeometry(0.2, 1), [])
  const wireMaterial = useMemo(() => new MeshBasicMaterial({ transparent: true, depthWrite: false }), [])
  const nodeMaterial = useMemo(() => new MeshLambertMaterial({ emissive: '#ffb41f' }), [])
  const pulseMaterial = useMemo(() => new MeshBasicMaterial({ color: '#ffffff' }), [])
  const PULSES = 70
  useLayoutEffect(() => {
    dummy.rotation.set(0, 0, 0)
    nodes.forEach((n, i) => {
      dummy.position.copy(n)
      dummy.scale.setScalar(1)
      dummy.updateMatrix()
      nodesRef.current.setMatrixAt(i, dummy.matrix)
    })
  }, [nodes])
  const day = useMemo(() => ({ wire: new Color('#1d3b6b'), node: new Color('#ffb81c'), pulse: new Color('#d8372f') }), [])
  const night = useMemo(() => ({ wire: new Color('#5fd8e6'), node: new Color('#ffc545'), pulse: new Color('#ffffff') }), [])
  useFrame(({ clock }) => {
    group.current.visible = journey.u > uAtZ(-930)
    if (!group.current.visible) return
    const n = journey.night
    wireMaterial.color.copy(day.wire).lerp(night.wire, n)
    wireMaterial.opacity = 0.42 - n * 0.08
    nodeMaterial.color.copy(day.node)
    nodeMaterial.emissiveIntensity = 0.12 + n * 0.8
    pulseMaterial.color.copy(day.pulse).lerp(night.pulse, n)
    const t = reducedMotion ? 3 : clock.elapsedTime
    group.current.rotation.y = place.yaw + Math.sin(t * 0.22) * 0.22
    for (let i = 0; i < PULSES; i++) {
      const [a, b] = edges[(i * 37) % edges.length]
      dummy.position.copy(a).lerp(b, (t * 0.45 + i * 0.173) % 1)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.setScalar(1)
      dummy.updateMatrix()
      pulseRef.current.setMatrixAt(i, dummy.matrix)
    }
    pulseRef.current.instanceMatrix.needsUpdate = true
  })
  return (
    <group ref={group} position={[place.x, place.y, place.z]}>
      <mesh geometry={wires} material={wireMaterial} />
      <instancedMesh ref={nodesRef} args={[ball, nodeMaterial, nodes.length]} frustumCulled={false} />
      <instancedMesh ref={pulseRef} args={[spark, pulseMaterial, PULSES]} frustumCulled={false} />
      {nodes.map((n, i) => (
        <sprite key={i} position={n} material={halo} scale={5} />
      ))}
    </group>
  )
}

/** Yellow-topped kilometre stones where each chapter begins. */
function Milestones() {
  const list = useMemo(() => milestones.map(({ label, z }) => {
    const s = beside(z, -(ROAD_HALF + 1.5))
    return {
      s,
      y: roadAtZ(z).y,
      map: canvasTexture(256, 320, (g) => {
        g.fillStyle = '#fbf8ef'
        g.fillRect(0, 0, 256, 320)
        g.fillStyle = '#ffc51f'
        g.fillRect(0, 0, 256, 130)
        g.fillStyle = '#1a1f2e'
        g.textAlign = 'center'
        let size = 76
        do g.font = `900 ${(size -= 2)}px ${FONT}`
        while (g.measureText(label).width > 214)
        g.fillText(label, 128, 226)
      }),
    }
  }), [])
  const stone = useMemo(() => new Kit().box(1.5, 1.5, 0.5, '#fbf8ef', 0, -0.1).add(new Kit().cyl(0.75, 0.75, 0.5, '#fff', 0, -0.25, 0, 24).build(), '#ffc51f', 0, 1.4, 0, [Math.PI / 2, 0, 0]).build(), [])
  return (
    <>
      {list.map(({ s, y, map }, i) => (
        <group key={i} position={[s.x, y, s.z]} rotation-y={s.yaw + 0.15}>
          <mesh geometry={stone} material={solid} castShadow />
          <mesh position={[0, 0.62, 0.262]}><planeGeometry args={[1.42, 1.52]} /><meshLambertMaterial map={map} /></mesh>
        </group>
      ))}
    </>
  )
}

export function Landmarks() {
  const sites = useMemo(() => [charminar(), oldCity(), oldLandmarks(), cableBridge(), techCity(), billboards(), campus(), gallery(), fort(), bunting()], [])
  return (
    <>
      {sites.map((b, i) => (
        <Mesh3 key={i} baked={b} />
      ))}
      <Lamps />
      <Greenery />
      <Pigeons />
      <Skylife />
      <Metro />
      <Boards />
      <Coins />
      <SkillSigns />
      <Studies />
      <Milestones />
      <Network />
    </>
  )
}
