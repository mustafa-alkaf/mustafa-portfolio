import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { BackSide, Color, DirectionalLight, Fog, HemisphereLight, Mesh, ShaderMaterial, Vector3 } from 'three'
import { journey, raining, reducedMotion, theme } from '../state/journey'
import { halo, lit, pool, sky } from './materials'
import { at } from './route'

const c = (h: string) => new Color(h)
/** Three keyframes: morning, the sunset the switch passes through, night. */
const keys = {
  top: [c('#3b9ad6'), c('#5a4b9c'), c('#080d2b')],
  horizon: [c('#d3ecf2'), c('#ff9d6c'), c('#2c3a72')],
  sun: [c('#fff1d8'), c('#ff9a5a'), c('#b4c4ff')],
  sunPower: [2.9, 2.1, 1.25],
  up: [c('#eaf3ff'), c('#e8b4bd'), c('#7f8fd0')],
  down: [c('#b9ad8c'), c('#8a5c58'), c('#3a3c62')],
  hemiPower: [2.3, 1.7, 1.75],
}
/** What the monsoon pulls the sky towards, by day and by night. */
const storm = { top: [c('#7d8c9c'), c('#0a0e20')], horizon: [c('#b3bec7'), c('#232b48')] }
const grey = new Color()
const mixC = (k: Color[], n: number, out: Color) => (n < 0.5 ? out.copy(k[0]).lerp(k[1], n * 2) : out.copy(k[1]).lerp(k[2], n * 2 - 1))
const mixN = (k: number[], n: number) => (n < 0.5 ? k[0] + (k[1] - k[0]) * n * 2 : k[1] + (k[2] - k[1]) * (n * 2 - 1))

const skyShader = {
  vertexShader: `varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position,1.); gl_Position = p.xyww; }`,
  fragmentShader: `
    uniform vec3 uTop, uHorizon; uniform float uNight, uTime, uRain; varying vec3 vDir;
    float hash(vec3 p){ p = fract(p*.3183099+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
    void main(){
      vec3 d = normalize(vDir);
      float h = max(d.y, 0.);
      vec3 col = mix(uHorizon, uTop, smoothstep(0., .62, pow(h, .72)));
      // The sun drops behind the hills while the moon climbs.
      float clear = 1. - uRain * .92;
      vec3 sun = normalize(vec3(.62, mix(.42, -.34, uNight), -.8));
      float s = max(dot(d, sun), 0.);
      float dusk = 1. - abs(uNight - .5) * 2.;
      col += vec3(1.,.72,.4) * (pow(s, 10.) * (.12 + dusk * .35) + pow(s, 90.) * .3) * (1. - smoothstep(.6, 1., uNight)) * clear;
      col = mix(col, vec3(1.,.97,.86), smoothstep(.9988, .9992, s) * (1. - smoothstep(.7, .95, uNight)) * clear);
      vec3 moon = normalize(vec3(.5, mix(-.4, .5, uNight), -.8));
      float m = max(dot(d, moon), 0.);
      vec3 bite = normalize(moon + vec3(.024, .014, .0));
      float disc = smoothstep(.9990, .9993, m) * (1. - smoothstep(.9988, .9992, dot(d, bite)));
      float n = smoothstep(.55, 1., uNight) * clear;
      col += vec3(.45,.55,.95) * pow(m, 60.) * .22 * n;
      col = mix(col, vec3(1.,.96,.84), disc * n);
      vec3 g = d * 170.; vec3 cell = floor(g); float r = hash(cell);
      float star = step(.9965, r) * smoothstep(.42, .0, length(fract(g) - .5));
      star *= .55 + .45 * sin(uTime * (1. + r * 2.) + r * 900.);
      col += star * n * smoothstep(.02, .3, d.y) * 1.2;
      gl_FragColor = vec4(col, 1.);
      #include <colorspace_fragment>
    }`,
}

const p = new Vector3()

export function Atmosphere({ shadows }: { shadows: boolean }) {
  const { scene } = useThree()
  const sun = useRef<DirectionalLight>(null!)
  const hemi = useRef<HemisphereLight>(null!)
  const dome = useRef<Mesh>(null!)
  const material = useMemo(
    () => new ShaderMaterial({ ...skyShader, side: BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: { uTop: sky.top, uHorizon: sky.horizon, uNight: sky.night, uTime: sky.time, uRain: sky.rain } }),
    [],
  )
  useMemo(() => {
    scene.fog = new Fog('#ffffff', 70, 330)
  }, [scene])

  useFrame((_, dt) => {
    const goal = theme.get() === 'dark' ? 1 : 0
    const step = reducedMotion ? 1 : Math.min(dt, 0.05) / 1.7
    journey.night += Math.max(-step, Math.min(step, goal - journey.night))
    const n = journey.night * journey.night * (3 - 2 * journey.night)

    const wet = raining.get() ? 1 : 0
    const pour = reducedMotion ? 1 : Math.min(dt, 0.05) / 1.4
    journey.rain += Math.max(-pour, Math.min(pour, wet - journey.rain))
    const r = journey.rain
    sky.rain.value = r

    sky.night.value = n
    if (!reducedMotion) sky.time.value += Math.min(dt, 0.05)
    mixC(keys.top, n, sky.top.value)
    mixC(keys.horizon, n, sky.horizon.value)
    sky.top.value.lerp(grey.copy(storm.top[0]).lerp(storm.top[1], n), r * 0.85)
    sky.horizon.value.lerp(grey.copy(storm.horizon[0]).lerp(storm.horizon[1], n), r * 0.85)
    const fog = scene.fog as Fog
    fog.near = 70 - r * 38
    fog.far = 330 - r * 110
    fog.color.copy(sky.horizon.value)

    mixC(keys.sun, n, sun.current.color)
    sun.current.intensity = mixN(keys.sunPower, n) * (1 - r * 0.62)
    mixC(keys.up, n, hemi.current.color)
    mixC(keys.down, n, hemi.current.groundColor)
    hemi.current.intensity = mixN(keys.hemiPower, n) * (1 - r * 0.12)

    // Windows come on during the second half of the sunset.
    const on = Math.max(0, Math.min(1, (n - 0.35) / 0.4 + r * 0.45))
    for (const g of Object.values(lit)) {
      g.material.color.copy(g.day).multiplyScalar(1 - on * 0.6)
      g.material.emissiveIntensity = on * g.strength
    }
    halo.opacity = on * 0.75
    pool.opacity = on * 0.42

    // Light travels with the auto, snapped to whole metres so shadow edges don't crawl.
    at(journey.u, p)
    p.set(Math.round(p.x), Math.round(p.y), Math.round(p.z) - 16)
    sun.current.target.position.copy(p)
    sun.current.position.set(p.x + 62, p.y + 78, p.z + 34)
    sun.current.target.updateMatrixWorld()
  })

  return (
    <>
      <mesh ref={dome} material={material} frustumCulled={false} renderOrder={-10}>
        <sphereGeometry args={[1, 48, 32]} />
      </mesh>
      <hemisphereLight ref={hemi} />
      <directionalLight ref={sun} castShadow={shadows} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.06}>
        <orthographicCamera attach="shadow-camera" args={[-62, 62, 62, -62, 1, 220]} />
      </directionalLight>
    </>
  )
}
