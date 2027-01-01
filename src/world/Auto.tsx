import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, ConeGeometry, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, PointLight, Shape, SpotLight, Vector3 } from 'three'
import { journey, reducedMotion } from '../state/journey'
import { Kit } from './kit'
import { halo, lit, pool, solid } from './materials'
import { canvasTexture, FONT } from './paint'
import { at, heading, ROAD_LENGTH, shift } from './route'

const YELLOW = '#ffc51f'
const BLACK = '#1d2029'

/** The hero vehicle: a Hyderabad auto-rickshaw. Forward is +Z; profiles are drawn as (z, y). */
export function model() {
  const k = new Kit()
  const side = (pts: (s: Shape) => void, width: number, color: string, x = 0) => {
    const s = new Shape()
    pts(s)
    // Extrusion runs along local Z; yaw it so the outline's x-axis becomes forward.
    k.slab(s, width, color, x, 0, 0, -Math.PI / 2, 10)
  }
  // Rear tub
  side((s) => { s.moveTo(-1.42, 0.42); s.quadraticCurveTo(-1.56, 0.8, -1.46, 1.08); s.lineTo(-0.2, 1.08); s.lineTo(-0.2, 0.42) }, 1.42, YELLOW)
  side((s) => { s.moveTo(-1.5, 0.6); s.lineTo(-1.52, 0.74); s.lineTo(-0.19, 0.74); s.lineTo(-0.19, 0.6) }, 1.45, '#0f8f5f')
  // Floor and sills
  k.box(1.36, 0.14, 1.6, BLACK, 0, 0.36, 0.35)
  for (const x of [-0.67, 0.67]) side((s) => { s.moveTo(-0.25, 0.42); s.lineTo(-0.25, 0.62); s.lineTo(0.5, 0.56); s.lineTo(0.78, 0.8); s.lineTo(0.95, 0.42) }, 0.08, YELLOW, x)
  // Nose
  side((s) => { s.moveTo(0.72, 0.42); s.lineTo(1.3, 0.42); s.quadraticCurveTo(1.55, 0.62, 1.44, 0.92); s.quadraticCurveTo(1.36, 1.2, 1.12, 1.24); s.lineTo(0.92, 1.22); s.lineTo(0.72, 0.7) }, 1.16, YELLOW)
  side((s) => { s.moveTo(1.34, 0.5); s.lineTo(1.5, 0.62); s.lineTo(1.515, 0.7); s.lineTo(1.3, 0.7) }, 1.0, BLACK)
  // Canopy: roof, curved back and quarter panels
  side((s) => { s.moveTo(-1.5, 1.06); s.lineTo(-1.46, 1.7); s.quadraticCurveTo(-1.4, 2.08, -1.05, 2.13); s.lineTo(0.62, 2.13); s.quadraticCurveTo(0.9, 2.1, 0.92, 1.98); s.lineTo(0.6, 2.0); s.lineTo(-1.0, 2.0); s.quadraticCurveTo(-1.3, 1.96, -1.35, 1.68); s.lineTo(-1.38, 1.06) }, 1.46, BLACK)
  for (const x of [-0.7, 0.7]) {
    side((s) => { s.moveTo(-1.44, 1.06); s.lineTo(-1.4, 1.75); s.quadraticCurveTo(-1.3, 2.04, -1.0, 2.05); s.lineTo(-0.72, 2.05); s.quadraticCurveTo(-0.98, 1.6, -0.86, 1.06) }, 0.05, BLACK, x)
    k.rod(new Vector3(x * 0.96, 1.06, -0.24), new Vector3(x * 0.96, 2.03, -0.3), 0.028, '#c9ced6')
    k.rod(new Vector3(x * 0.8, 1.2, 1.12), new Vector3(x * 0.94, 2.02, 0.82), 0.04, BLACK)
    // Mirrors
    k.rod(new Vector3(x * 0.8, 1.3, 1.06), new Vector3(x * 1.3, 1.42, 1.14), 0.018, BLACK)
    k.box(0.2, 0.16, 0.04, BLACK, x * 1.4, 1.36, 1.14)
  }
  side((s) => { s.moveTo(-1.44, 1.96); s.lineTo(-1.44, 2.02); s.lineTo(0.94, 2.02); s.lineTo(0.94, 1.96) }, 1.49, YELLOW)
  // Seats
  k.box(1.24, 0.18, 0.55, '#7a2f2a', 0, 0.78, -0.62).box(1.24, 0.62, 0.14, '#8d3a33', 0, 0.98, -0.98)
  k.box(0.6, 0.14, 0.4, '#2f3644', 0, 0.76, 0.1)
  // Driver
  k.box(0.46, 0.54, 0.28, '#2c5fb8', 0, 0.9, 0.12).cyl(0.07, 0.07, 0.1, '#b97f58', 0, 1.43, 0.13, 8)
  k.ball(0.175, '#c58d64', 0, 1.62, 0.15).ball(0.19, '#221a18', 0, 1.67, 0.11, [1, 0.88, 1])
  for (const x of [-1, 1]) {
    k.rod(new Vector3(x * 0.25, 1.36, 0.14), new Vector3(x * 0.33, 1.12, 0.42), 0.06, '#2c5fb8', 7)
    k.rod(new Vector3(x * 0.33, 1.12, 0.42), new Vector3(x * 0.26, 1.24, 0.78), 0.045, '#c58d64', 7)
    k.rod(new Vector3(x * 0.12, 0.92, 0.2), new Vector3(x * 0.16, 0.86, 0.58), 0.085, '#28303f', 7)
    k.rod(new Vector3(x * 0.16, 0.86, 0.58), new Vector3(x * 0.16, 0.5, 0.66), 0.07, '#28303f', 7)
  }
  // Handlebar
  k.rod(new Vector3(0, 1.0, 0.95), new Vector3(0, 1.24, 0.8), 0.03, BLACK).rod(new Vector3(-0.34, 1.25, 0.78), new Vector3(0.34, 1.25, 0.78), 0.03, BLACK)
  // Front mudguard, bumpers, lamp housings
  side((s) => { s.moveTo(0.86, 0.42); s.quadraticCurveTo(1.16, 0.82, 1.5, 0.4); s.lineTo(1.42, 0.38); s.quadraticCurveTo(1.16, 0.7, 0.93, 0.42) }, 0.3, BLACK)
  k.box(1.4, 0.1, 0.1, '#c9ced6', 0, 0.42, -1.52)
  for (const x of [-0.52, 0.52]) k.box(0.2, 0.12, 0.05, '#ff8a1f', x, 0.98, 1.38)
  return k.build()
}

function wheel() {
  const k = new Kit()
  const disc = (r: number, w: number, c: string) => {
    const g = new Kit().cyl(r, r, w, c, 0, -w / 2, 0, 20).build()
    k.add(g, c, 0, 0, 0, [0, 0, Math.PI / 2])
  }
  disc(0.3, 0.16, '#20232b')
  disc(0.17, 0.18, '#cfd4db')
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2
    k.box(0.19, 0.07, 0.07, '#5b6472', 0, Math.sin(a) * 0.1 - 0.035, Math.cos(a) * 0.1)
  }
  return k.build()
}

export const SCALE = 1.45
const p = new Vector3()
const h = new Vector3()
const h2 = new Vector3()

export function Auto() {
  const root = useRef<Group>(null!)
  const body = useRef<Group>(null!)
  const front = useRef<Group>(null!)
  const wheels = useRef<(Mesh | null)[]>([])
  const spot = useRef<SpotLight>(null!)
  const cabin = useRef<PointLight>(null!)
  const lastSide = useRef(journey.side)
  const lean = useRef(0)
  const aim = useMemo(() => {
    const o = new Object3D()
    o.position.set(0, 0, 14)
    return o
  }, [])
  const shell = useMemo(model, [])
  const tyre = useMemo(wheel, [])
  const lamps = useMemo(() => new Kit().ball(0.17, '#fff', 0, 0.86, 1.46, [1, 1, 0.45]).build(), [])
  const glass = useMemo(() => new MeshLambertMaterial({ color: '#cfeefa', transparent: true, opacity: 0.32, depthWrite: false }), [])
  const tail = useMemo(() => new MeshLambertMaterial({ color: '#b3231b', emissive: '#ff2a1a' }), [])
  const beam = useMemo(() => {
    const geometry = new ConeGeometry(2.1, 9, 28, 1, true).translate(0, -4.5, 0).rotateX(-Math.PI / 2)
    const map = canvasTexture(8, 128, (g) => {
      const l = g.createLinearGradient(0, 0, 0, 128)
      l.addColorStop(0, '#5a4a2c')
      l.addColorStop(1, '#000')
      g.fillStyle = l
      g.fillRect(0, 0, 8, 128)
    })
    return { geometry, material: new MeshBasicMaterial({ map, transparent: true, blending: AdditiveBlending, depthWrite: false, opacity: 0 }) }
  }, [])
  const rear = useMemo(() => {
    const map = canvasTexture(768, 288, (g) => {
      g.fillStyle = YELLOW
      g.fillRect(0, 0, 768, 288)
      g.strokeStyle = '#0f8f5f'
      g.lineWidth = 12
      g.strokeRect(18, 18, 732, 252)
      g.textAlign = 'center'
      g.fillStyle = '#1a1f2e'
      let size = 190
      do g.font = `900 ${(size -= 4)}px ${FONT}`
      while (g.measureText('MUSTAFA').width > 660)
      g.fillText('MUSTAFA', 384, 144 + size * 0.36)
    })
    return new MeshLambertMaterial({ map, emissive: '#ffffff', emissiveMap: map })
  }, [])

  useFrame(({ clock }) => {
    const u = journey.u
    at(u, p)
    shift(u, journey.side, p)
    heading(u, h)
    heading(Math.min(u + 0.008, 1), h2)
    root.current.position.copy(p)
    root.current.lookAt(p.x + h.x, p.y + h.y, p.z + h.z)
    // Nose follows the steering when it changes lane.
    const slide = journey.side - lastSide.current
    lastSide.current = journey.side
    lean.current += (Math.max(-0.12, Math.min(0.12, slide)) - lean.current) * 0.15
    root.current.rotateY(-lean.current * 2.6)
    const turn = h.z * h2.x - h.x * h2.z
    const t = clock.elapsedTime
    const go = Math.min(Math.abs(journey.speed) / 18, 1)
    const calm = reducedMotion ? 0 : 1
    body.current.position.y = calm * (Math.sin(t * 27) * 0.007 + Math.sin(t * 9) * 0.02 * go)
    body.current.rotation.z += (calm * (turn * go * 0.9 + Math.sin(t * 6.3) * 0.012 * go) - body.current.rotation.z) * 0.12
    body.current.rotation.x = calm * Math.sin(t * 7.7) * 0.008 * go
    front.current.rotation.y += (turn * 2.4 - front.current.rotation.y) * 0.15
    const spin = (u * ROAD_LENGTH) / (0.3 * SCALE)
    wheels.current.forEach((w) => w && (w.rotation.x = spin))
    const n = Math.max(0, (journey.night - 0.4) / 0.6)
    spot.current.intensity = n * 420
    beam.material.opacity = n * 0.5
    tail.emissiveIntensity = 0.15 + n * 0.85
    rear.emissiveIntensity = 0.1 + n * 0.45
    // Under the Charminar the walls are close enough for this light to bleach them.
    const inside = Math.max(0, 1 - Math.abs(p.z + 1) / 26)
    cabin.current.intensity = n * 60 * (1 - Math.min(1, inside * 2.4) * 0.72)
  })

  return (
    <group ref={root}>
      <group scale={SCALE}>
        <group ref={body}>
          <mesh geometry={shell} material={solid} castShadow receiveShadow />
          <mesh geometry={lamps} material={lit.lamp.material} />
          <mesh position={[0, 1.62, 0.98]} rotation-x={-0.36} material={glass}><planeGeometry args={[1.16, 0.84]} /></mesh>
          <mesh position={[0, 0.8, -1.545]} rotation-y={Math.PI} material={rear}><planeGeometry args={[1.02, 0.382]} /></mesh>
          {[-0.6, 0.6].map((x) => (
            <mesh key={x} position={[x, 0.86, -1.53]} material={tail}><boxGeometry args={[0.13, 0.2, 0.07]} /></mesh>
          ))}
          <mesh position={[0, 1.56, -1.475]} rotation={[0.06, Math.PI, 0]} material={glass}><planeGeometry args={[0.72, 0.3]} /></mesh>
          <mesh position={[0, 0.86, 1.5]} rotation-x={0.09} geometry={beam.geometry} material={beam.material} />
          <sprite position={[0, 0.86, 1.62]} material={halo} scale={1.7} />
        </group>
        <group ref={front} position={[0, 0.3, 1.18]}>
          <mesh ref={(m) => void (wheels.current[0] = m)} geometry={tyre} material={solid} castShadow />
        </group>
        {[-0.58, 0.58].map((x, i) => (
          <mesh key={x} ref={(m) => void (wheels.current[i + 1] = m)} position={[x, 0.3, -0.98]} geometry={tyre} material={solid} castShadow />
        ))}
        <mesh position={[0, 0.04, 5.4]} rotation-x={-Math.PI / 2} material={pool} scale={[1, 1.9, 1]} renderOrder={3}><planeGeometry args={[5, 5]} /></mesh>
      </group>
      <spotLight ref={spot} position={[0, 1.6, 2]} target={aim} angle={0.5} penumbra={0.7} distance={48} decay={1.7} color="#ffe2ad" />
      {/* Warm fill so the auto stays the brightest thing on the road at night */}
      <pointLight ref={cabin} position={[1.2, 5, -5]} distance={22} decay={1.6} color="#ffd9a0" />
      <primitive object={aim} />
    </group>
  )
}
