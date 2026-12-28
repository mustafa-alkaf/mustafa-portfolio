import { useMemo } from 'react'
import { BufferAttribute, BufferGeometry, Color, DoubleSide, MeshLambertMaterial, PlaneGeometry, ShaderMaterial, Vector3 } from 'three'
import { sky } from './materials'
import { at, groundAt, heading, LAKE, roadAtZ, ROAD_HALF, ROAD_LENGTH } from './route'

const flat = new MeshLambertMaterial({ vertexColors: true, flatShading: true })

function terrain() {
  // Columns bunch up near the road, where the eye is.
  const nx = 84
  const nz = 330
  const zFrom = 130
  const zTo = -1330
  const pos: number[] = []
  const colr: number[] = []
  const xs = Array.from({ length: nx + 1 }, (_, i) => {
    const t = (i / nx) * 2 - 1
    return Math.sign(t) * (Math.abs(t) * 60 + Math.abs(t) ** 3 * 300)
  })
  const grid: Vector3[][] = []
  for (let j = 0; j <= nz; j++) {
    const z = zFrom + ((zTo - zFrom) * j) / nz
    const cx = roadAtZ(z).x
    grid.push(xs.map((x) => new Vector3(cx + x, groundAt(cx + x, z), z)))
  }
  const low = new Color('#7fae5b')
  const dry = new Color('#b9b266')
  const high = new Color('#5f9660')
  const rock = new Color('#b98f73')
  const sand = new Color('#dcc48d')
  const c = new Color()
  const n = new Vector3()
  const e = new Vector3()
  const tri = (p: Vector3, q: Vector3, r: Vector3) => {
    n.copy(q).sub(p).cross(e.copy(r).sub(p)).normalize()
    const y = (p.y + q.y + r.y) / 3
    const wobble = Math.sin(p.x * 0.11) * Math.cos(p.z * 0.07) * 0.5 + 0.5
    c.copy(low).lerp(dry, wobble * 0.75).lerp(high, Math.min(Math.max((y - 6) / 18, 0), 1))
    if (n.y < 0.8) c.lerp(rock, Math.min((0.8 - n.y) * 4, 0.9))
    if (y < LAKE.level + 1.4) c.copy(sand)
    for (const v of [p, q, r]) {
      pos.push(v.x, v.y, v.z)
      colr.push(c.r, c.g, c.b)
    }
  }
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const [p, q, r, s] = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]]
      tri(p, q, r)
      tri(p, r, s)
    }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setAttribute('color', new BufferAttribute(new Float32Array(colr), 3))
  g.computeVertexNormals()
  return g
}

/** Asphalt, lane markings and the yellow-and-black kerbs of Hyderabad, as one mesh. */
function road() {
  const pos: number[] = []
  const nor: number[] = []
  const colr: number[] = []
  const c = new Color()
  const p = new Vector3()
  const h = new Vector3()
  const steps = Math.round(ROAD_LENGTH / 1.5)
  const rows = Array.from({ length: steps + 1 }, (_, i) => {
    at(i / steps, p)
    heading(i / steps, h)
    const l = Math.hypot(h.x, h.z)
    return { p: p.clone(), rx: -h.z / l, rz: h.x / l }
  })
  const point = (i: number, side: number, y: number) => {
    const r = rows[i]
    return [r.p.x + r.rx * side, r.p.y + y, r.p.z + r.rz * side]
  }
  const quad = (i: number, a: [number, number], b: [number, number], color: string, normal: number[]) => {
    c.set(color)
    const A = point(i, ...a)
    const B = point(i, ...b)
    const C = point(i + 1, ...b)
    const D = point(i + 1, ...a)
    for (const v of [A, B, C, A, C, D]) {
      pos.push(...v)
      nor.push(...normal)
      colr.push(c.r, c.g, c.b)
    }
  }
  const up = [0, 1, 0]
  const W = ROAD_HALF
  for (let i = 0; i < steps; i++) {
    quad(i, [-W, 0], [W, 0], '#4b515e', up)
    if (i % 4 < 2) quad(i, [-0.09, 0.02], [0.09, 0.02], '#f5efe0', up)
    quad(i, [-W + 0.25, 0.02], [-W + 0.4, 0.02], '#e9e4d6', up)
    quad(i, [W - 0.4, 0.02], [W - 0.25, 0.02], '#e9e4d6', up)
    const kerb = i % 2 ? '#ffc51f' : '#23262e'
    for (const s of [-1, 1]) {
      const [lo, hi] = s < 0 ? [-W - 0.4, -W] : [W, W + 0.4]
      quad(i, [lo, 0.2], [hi, 0.2], kerb, up)
      quad(i, [s * W, 0], [s * W, 0.2], kerb, [-s * rows[i].rx, 0, -s * rows[i].rz])
      const e = s * (W + 0.4)
      quad(i, [e, 0.2], [e, -0.6], kerb, [s * rows[i].rx, 0, s * rows[i].rz])
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3))
  g.setAttribute('color', new BufferAttribute(new Float32Array(colr), 3))
  return g
}

const roadMaterial = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide })
/** In the rain the asphalt darkens, mirrors the sky at a low angle, and drops ring its puddles. */
roadMaterial.onBeforeCompile = (s) => {
  Object.assign(s.uniforms, { uRain: sky.rain, uTime: sky.time, uTop: sky.top, uHorizon: sky.horizon })
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSpot;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSpot = (modelMatrix * vec4(position, 1.)).xyz;')
  s.fragmentShader = s.fragmentShader
    .replace('#include <common>', `#include <common>
      varying vec3 vSpot; uniform float uRain, uTime; uniform vec3 uTop, uHorizon;
      float dropHash(vec2 p){ return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.55); }`)
    .replace('#include <opaque_fragment>', `
      if (uRain > .01) {
        vec3 v = normalize(cameraPosition - vSpot);
        float puddle = smoothstep(-.35, .75, sin(vSpot.x * .9 + sin(vSpot.z * .37) * 2.) * sin(vSpot.z * .53 + vSpot.x * .3));
        vec2 cell = floor(vSpot.xz * 1.6); float r = dropHash(cell);
        float age = fract(uTime * 1.3 + r);
        float d = length(fract(vSpot.xz * 1.6) - .5 - (r - .5) * .4);
        float ring = smoothstep(.05, .0, abs(d - age * .42)) * (1. - age) * smoothstep(40., 8., distance(cameraPosition, vSpot));
        float mirror = pow(1. - max(v.y, 0.), 3.) * (.35 + puddle * .6);
        outgoingLight *= 1. - uRain * .38;
        outgoingLight = mix(outgoingLight, mix(uHorizon, uTop, .25), uRain * clamp(mirror + ring * .35 * puddle, 0., .85));
      }
      #include <opaque_fragment>`)
}

const water = new ShaderMaterial({
  uniforms: { uTop: sky.top, uHorizon: sky.horizon, uNight: sky.night, uTime: sky.time },
  vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `
    uniform vec3 uTop, uHorizon; uniform float uNight, uTime; varying vec3 vW;
    void main(){
      vec3 v = normalize(cameraPosition - vW);
      float w = sin(vW.x*.55+uTime*.9+sin(vW.z*.31+uTime*.5)*1.6) * sin(vW.z*.8-uTime*.7+sin(vW.x*.23)*2.);
      float f = pow(1. - max(v.y + w*.05, 0.), 2.4);
      vec3 deep = mix(vec3(.02,.25,.33), vec3(.01,.03,.12), uNight);
      vec3 col = mix(deep, mix(uTop, uHorizon, .55), f);
      float r = sin(vW.x*1.9 + sin(vW.z*.7+uTime)*2.) * sin(vW.z*4.6 - uTime*1.3 + sin(vW.x*.6)*1.5);
      float glint = smoothstep(.55, 1., r) * smoothstep(-.2, .8, w) * .42 * smoothstep(170., 30., distance(cameraPosition, vW));
      col += glint * mix(vec3(1.,.95,.8), vec3(.25,.7,.72), uNight) * (.35 + f);
      float d = distance(cameraPosition, vW);
      col = mix(col, uHorizon, smoothstep(70., 330., d));
      gl_FragColor = vec4(col, 1.);
      #include <colorspace_fragment>
    }`,
})

export function Ground() {
  const land = useMemo(terrain, [])
  const strip = useMemo(road, [])
  const lake = useMemo(() => new PlaneGeometry(420, 176).rotateX(-Math.PI / 2), [])
  return (
    <>
      <mesh geometry={land} material={flat} receiveShadow />
      <mesh geometry={strip} material={roadMaterial} receiveShadow />
      <mesh geometry={lake} material={water} position={[-18, LAKE.level, (LAKE.from + LAKE.to) / 2]} />
    </>
  )
}
