import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { BufferAttribute, BufferGeometry, Color, LineSegments, Object3D, ShaderMaterial, Vector3 } from 'three'
import { chapter, jackpot, journey, reducedMotion } from '../state/journey'
import { pop } from '../state/sound'
import { seeded } from './kit'
import { sky } from './materials'
import { beside, uAtZ } from './route'

/** Monsoon: streaks in a box that wraps around the camera, so rain is everywhere for one draw call. */
export function Rain() {
  const ref = useRef<LineSegments>(null!)
  const camera = useThree((s) => s.camera)
  const geometry = useMemo(() => {
    const N = 2600
    const r = seeded(5)
    const base = new Float32Array(N * 6)
    const end = new Float32Array(N * 2)
    for (let i = 0; i < N; i++) {
      const v = [r() * 44, r() * 26, r() * 44]
      base.set([...v, ...v], i * 6)
      end[i * 2 + 1] = 1
    }
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(base, 3))
    g.setAttribute('aEnd', new BufferAttribute(end, 1))
    return g
  }, [])
  const material = useMemo(() => new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: sky.time, uCam: { value: new Vector3() }, uRain: sky.rain, uNight: sky.night },
    vertexShader: `
      attribute float aEnd; uniform float uTime; uniform vec3 uCam; varying float vFade;
      void main(){
        vec3 box = vec3(44., 26., 44.);
        vec3 p = position + vec3(uTime * 2.2, -uTime * 25., 0.);
        p = mod(p - uCam, box) - box * .5;
        vFade = smoothstep(22., 8., length(p.xz)) * (1. - aEnd * .85);
        p += uCam + vec3(-.08, .95, 0.) * aEnd;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
      }`,
    fragmentShader: `
      uniform float uRain, uNight; varying float vFade;
      void main(){ gl_FragColor = vec4(mix(vec3(.93,.97,1.), vec3(.6,.72,1.), uNight), vFade * uRain * .5); }`,
  }), [])
  useFrame(() => {
    ref.current.visible = !reducedMotion && journey.rain > 0.01
    material.uniforms.uCam.value.copy(camera.position)
  })
  return <lineSegments ref={ref} geometry={geometry} material={material} frustumCulled={false} renderOrder={5} />
}

const SHELLS = 9
const SPARKS = 320
const LIFE = 2.6

/** Fireworks over the fort, for visitors who arrive with all eight coins. */
export function Fireworks() {
  const refs = useRef<(Object3D | null)[]>([])
  const spot = useMemo(() => beside(-1168, 0), [])
  const from = useMemo(() => uAtZ(-1078), [])
  const geometry = useMemo(() => {
    const r = seeded(404)
    const dir = new Float32Array(SPARKS * 3)
    const rnd = new Float32Array(SPARKS)
    const v = new Vector3()
    for (let i = 0; i < SPARKS; i++) {
      v.set(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize().multiplyScalar(0.82 + r() * 0.18)
      v.toArray(dir, i * 3)
      rnd[i] = r()
    }
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(dir, 3))
    g.setAttribute('aRnd', new BufferAttribute(rnd, 1))
    return g
  }, [])
  const shells = useMemo(() => {
    const hue = ['#ffc51f', '#ff5a3c', '#2fd6b8', '#ff5fa8', '#7fb2ff', '#ffe9a8', '#b98cff', '#ff8a2a', '#5be37d']
    return Array.from({ length: SHELLS }, (_, i) => ({
      age: LIFE + i * 0.3,
      burst: true,
      material: new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uAge: { value: 9 }, uColor: { value: new Color(hue[i]) }, uSize: { value: 1 }, uPx: { value: 1 }, uNight: sky.night },
        vertexShader: `
          attribute float aRnd; uniform float uAge, uSize, uPx, uNight; varying float vLife, vRnd;
          void main(){
            float t = max(uAge, 0.);
            vec3 p = position * uSize * (1. - exp(-t * 2.3));
            p.y -= t * t * 1.5;
            vLife = 1. - smoothstep(.45, 1., t / ${LIFE.toFixed(1)} + aRnd * .18);
            vRnd = aRnd;
            vec4 mv = modelViewMatrix * vec4(p, 1.);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = uPx * (290. + aRnd * 190.) * (1.25 - uNight * .25) / -mv.z * step(0., uAge);
          }`,
        fragmentShader: `
          uniform vec3 uColor; uniform float uAge, uNight; varying float vLife, vRnd;
          void main(){
            float d = length(gl_PointCoord - .5) * 2.;
            float twinkle = .65 + .35 * sin(uAge * 24. + vRnd * 60.);
            float a = smoothstep(1., .25, d) * vLife * mix(1., twinkle, smoothstep(.8, 1.6, uAge));
            vec3 hot = mix(uColor, vec3(1.), smoothstep(.5, 0., d) * (.25 + uNight * .55));
            gl_FragColor = vec4(hot, a);
            #include <colorspace_fragment>
          }`,
      }),
    }))
  }, [])
  const { size, viewport } = useThree()
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const show = !reducedMotion && jackpot.get() && journey.u > from && chapter.get() === 'contact'
    shells.forEach((s, i) => {
      const m = refs.current[i]!
      s.age += dt
      if (s.age >= LIFE + 0.35 && show) {
        s.age = -Math.random() * 0.6
        s.burst = false
        m.position.set(spot.x + (Math.random() - 0.35) * 84, spot.y + 36 + Math.random() * 24, spot.z - 14 - Math.random() * 22)
        s.material.uniforms.uSize.value = 15 + Math.random() * 10
      }
      if (!s.burst && s.age >= 0) {
        s.burst = true
        pop()
      }
      m.visible = s.age >= 0 && s.age < LIFE
      s.material.uniforms.uAge.value = s.age
      s.material.uniforms.uPx.value = (size.height * viewport.dpr) / 860
    })
  })
  return (
    <>
      {shells.map((s, i) => (
        <points key={i} ref={(m) => void (refs.current[i] = m)} geometry={geometry} material={s.material} frustumCulled={false} renderOrder={4} />
      ))}
    </>
  )
}
