import { AdditiveBlending, CanvasTexture, Color, MeshBasicMaterial, MeshLambertMaterial, SpriteMaterial, SRGBColorSpace } from 'three'

/** Shared by every baked mesh. */
export const solid = new MeshLambertMaterial({ vertexColors: true })

/** Windows and lamps: dark glass by day, lit by night. Animated in Atmosphere. */
const glow = (day: string, night: string, strength: number) => {
  const material = new MeshLambertMaterial({ color: day, emissive: night, emissiveIntensity: 0, vertexColors: true })
  // Let vertex colours dim the glow as well, so every window is a little different.
  material.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= vColor.rgb;')
  }
  return { material, day: new Color(day), night: new Color(night), strength }
}
export const lit = {
  warm: glow('#3d5a73', '#ffb347', 1),
  cool: glow('#6fb3cc', '#4fc3e8', 0.75),
  // The colour of each tower is in its geometry.
  glass: glow('#ffffff', '#7f93c8', 0.5),
  cable: glow('#f4f1ea', '#36d6c3', 1),
  lamp: glow('#fff3d6', '#ffd58a', 1.4),
}

function radial() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  r.addColorStop(0, 'rgba(255,255,255,1)')
  r.addColorStop(0.25, 'rgba(255,255,255,.42)')
  r.addColorStop(0.6, 'rgba(255,255,255,.09)')
  r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 128, 128)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  return t
}
export const softDot = radial()

/** Fake light pools and halos; opacity follows the night value. */
export const halo = new SpriteMaterial({ map: softDot, color: '#ffc46b', blending: AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: true })
export const pool = new MeshBasicMaterial({ map: softDot, color: '#ffb35c', blending: AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, polygonOffset: true, polygonOffsetFactor: -4 })

/** Colours of the sky, shared by the dome, the fog and the lake. */
export const sky = {
  top: { value: new Color() },
  horizon: { value: new Color() },
  night: { value: 0 },
  time: { value: 0 },
  rain: { value: 0 },
}
