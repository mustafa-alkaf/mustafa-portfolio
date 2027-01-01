import { CanvasTexture, SRGBColorSpace } from 'three'
import type { Project } from '../content'

export const FONT = '"Overpass Variable", sans-serif'

export function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d')!)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  return t
}

const palette: Record<string, [bg: string, ink: string, pop: string]> = {
  ehr: ['#0e6f6b', '#ffffff', '#ffd23f'],
  ephd: ['#f4b41a', '#1c2440', '#c8371f'],
  websites: ['#16305c', '#ffffff', '#ffc51f'],
  hrms: ['#3557b7', '#ffffff', '#9fe0d0'],
  smartvision: ['#171b2e', '#ffffff', '#4be3a4'],
  healthcare: ['#e9f3ee', '#143b3a', '#d8433b'],
  caresentinel: ['#4b2465', '#ffffff', '#ffd23f'],
  portfolio: ['#ffc51f', '#1a1f2e', '#ffffff'],
}

/** Emblems are original drawings, not product screenshots: the client work is private. */
const emblems: Record<string, (g: CanvasRenderingContext2D, ink: string, pop: string, bg: string) => void> = {
  ehr(g, ink, pop) {
    g.strokeStyle = ink
    g.strokeRect(-130, -150, 260, 300)
    g.fillStyle = ink
    g.fillRect(-55, -175, 110, 48)
    g.strokeStyle = pop
    g.beginPath()
    ;[[-100, 10], [-50, 10], [-25, -60], [15, 85], [42, 10], [100, 10]].forEach(([x, y]) => g.lineTo(x, y))
    g.stroke()
  },
  ephd(g, ink, pop) {
    for (const y of [95, 0, -95]) {
      g.fillStyle = y === 0 ? pop : ink
      g.beginPath()
      g.ellipse(0, y + 32, 130, 38, 0, 0, Math.PI)
      g.lineTo(-130, y - 22)
      g.ellipse(0, y - 22, 130, 38, 0, Math.PI, Math.PI * 2)
      g.fill()
    }
  },
  hrms(g, ink, pop) {
    ;[[-95, 25, 0.8, ink], [95, 25, 0.8, ink], [0, 0, 1.1, pop]].forEach(([x, y, s, c]) => {
      g.save()
      g.translate(x as number, y as number)
      g.scale(s as number, s as number)
      g.fillStyle = c as string
      g.beginPath()
      g.arc(0, -70, 48, 0, 7)
      g.fill()
      g.beginPath()
      g.arc(0, 90, 88, Math.PI, 0)
      g.fill()
      g.restore()
    })
  },
  smartvision(g, ink, pop) {
    g.fillStyle = '#ffc51f'
    g.fillRect(-120, -10, 210, 90)
    g.fillRect(-80, -75, 120, 70)
    g.fillStyle = ink
    for (const x of [-70, 45]) {
      g.beginPath()
      g.arc(x, 85, 28, 0, 7)
      g.fill()
    }
    g.strokeStyle = pop
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      g.beginPath()
      g.moveTo(x * 165, y * 140 - y * 60)
      g.lineTo(x * 165, y * 140)
      g.lineTo(x * 165 - x * 60, y * 140)
      g.stroke()
    }
    g.fillStyle = pop
    g.font = `800 38px ${FONT}`
    g.fillText('auto', -90, -102)
  },
  healthcare(g, ink, pop) {
    g.fillStyle = pop
    g.fillRect(-36, -150, 72, 200)
    g.fillRect(-100, -86, 200, 72)
    g.fillStyle = ink
    ;[30, 62, 96, 50, 80, 110, 66, 38, 74, 28].forEach((h, i) => g.fillRect(-140 + i * 30, 118 - h / 2, 14, h))
  },
  caresentinel(g, ink, pop, bg) {
    g.fillStyle = ink
    g.beginPath()
    g.moveTo(0, -172)
    g.quadraticCurveTo(70, -128, 142, -122)
    g.quadraticCurveTo(150, 92, 0, 172)
    g.quadraticCurveTo(-150, 92, -142, -122)
    g.quadraticCurveTo(-70, -128, 0, -172)
    g.fill()
    g.fillStyle = bg
    g.beginPath()
    g.roundRect(-46, -112, 92, 222, 46)
    g.fill()
    ;['#e5402f', pop, '#3fc98a'].forEach((c, i) => {
      g.fillStyle = c
      g.beginPath()
      g.arc(0, -66 + i * 65, 27, 0, 7)
      g.fill()
    })
  },
  portfolio(g, ink, pop) {
    g.fillStyle = ink
    g.beginPath()
    g.moveTo(-160, 150)
    g.lineTo(160, 150)
    g.lineTo(34, -150)
    g.lineTo(-34, -150)
    g.fill()
    g.fillStyle = pop
    ;[[-130, 16], [-60, 26], [30, 38], [110, 34]].forEach(([y, h], i) => g.fillRect(-4 - i * 2, y, 8 + i * 4, h))
  },
}

/** The three websites share one billboard, a panel each. */
const sites: [name: string[], bg: string, ink: string, pop: string, emblem: (g: CanvasRenderingContext2D, ink: string, pop: string) => void][] = [
  [['Meridian'], '#2a57a5', '#ffffff', '#ffc51f', (g, ink, pop) => {
    g.strokeStyle = ink
    for (const rx of [150, 92, 32]) {
      g.beginPath()
      g.ellipse(0, 0, rx, 150, 0, 0, 7)
      g.stroke()
    }
    g.strokeStyle = pop
    g.beginPath()
    g.moveTo(-150, 0)
    g.lineTo(150, 0)
    g.stroke()
  }],
  [['Kaizen', 'Health'], '#f3efe4', '#17352e', '#e2572b', (g, ink, pop) => {
    ;[70, 130, 190, 260].forEach((h, i) => {
      g.fillStyle = i === 3 ? pop : ink
      g.fillRect(-150 + i * 80, 140 - h, 58, h)
    })
  }],
  [['Health', 'Vision'], '#c8382c', '#fff8ea', '#ffd23f', (g, ink, pop) => {
    g.fillStyle = ink
    g.beginPath()
    g.moveTo(-170, 0)
    g.quadraticCurveTo(0, -190, 170, 0)
    g.quadraticCurveTo(0, 190, -170, 0)
    g.fill()
    g.fillStyle = pop
    g.beginPath()
    g.arc(0, 0, 66, 0, 7)
    g.fill()
    g.fillStyle = '#7c1a12'
    g.fillRect(-12, -40, 24, 80)
    g.fillRect(-40, -12, 80, 24)
  }],
]
function websitesArt(g: CanvasRenderingContext2D, pop: string) {
  g.fillStyle = pop
  g.font = `900 108px ${FONT}`
  g.fillText('Frontend built solo', 48, 134)
  sites.forEach(([name, bg, ink, tint, emblem], i) => {
    const x = 48 + i * 402
    g.fillStyle = bg
    g.beginPath()
    g.roundRect(x, 186, 380, 420, 26)
    g.fill()
    g.save()
    g.translate(x + 190, 318)
    g.scale(0.56, 0.56)
    g.lineWidth = 20
    g.lineJoin = g.lineCap = 'round'
    emblem(g, ink, tint)
    g.restore()
    g.fillStyle = ink
    g.font = `900 72px ${FONT}`
    g.textAlign = 'center'
    name.forEach((w, j) => g.fillText(w, x + 190, (name.length > 1 ? 492 : 526) + j * 70))
    g.textAlign = 'left'
  })
}

export function boardArt(p: Project) {
  const [bg, ink, pop] = palette[p.id]
  return canvasTexture(1280, 652, (g) => {
    g.fillStyle = bg
    g.fillRect(0, 0, 1280, 652)
    g.textBaseline = 'alphabetic'
    if (p.id === 'websites') return websitesArt(g, pop)
    g.fillStyle = ink
    const words = p.board.split(' ')
    let size = 170
    const fits = () => {
      g.font = `900 ${size}px ${FONT}`
      return words.every((w) => g.measureText(w).width < 760) && words.length * size * 0.95 < 540
    }
    while (!fits()) size -= 4
    const lh = size * 0.95
    const top = 326 - (words.length * lh) / 2 + size * 0.78
    words.forEach((w, i) => g.fillText(w, 64, top + i * lh))
    g.save()
    g.translate(1040, 326)
    g.lineWidth = 20
    g.lineJoin = g.lineCap = 'round'
    emblems[p.id](g, ink, pop, bg)
    g.restore()
  })
}

const signs: Record<string, [bg: string, plate: string, pop: string]> = {
  Frontend: ['#1b4fa3', '#ffffff', '#ffd23f'],
  Backend: ['#a3312a', '#fff8ea', '#ffd23f'],
  'AI and data': ['#171b2e', '#4be3a4', '#4be3a4'],
}
/** A road sign: the group's name over six plates, one skill each. */
export function skillArt(group: string, names: string[]) {
  const [bg, plate, pop] = signs[group]
  return canvasTexture(1484, 588, (g) => {
    g.fillStyle = bg
    g.fillRect(0, 0, 1484, 588)
    g.fillStyle = pop
    g.font = `900 132px ${FONT}`
    g.textBaseline = 'alphabetic'
    g.fillText(group, 46, 146)
    names.forEach((n, i) => {
      const x = 42 + (i % 3) * 474
      const y = 206 + Math.floor(i / 3) * 178
      g.fillStyle = plate
      g.beginPath()
      g.roundRect(x, y, 452, 156, 20)
      g.fill()
      g.fillStyle = '#171d2f'
      let size = 86
      do g.font = `900 ${(size -= 2)}px ${FONT}`
      while (g.measureText(n).width > 408)
      g.textAlign = 'center'
      g.fillText(n, x + 226, y + 78 + size * 0.34)
      g.textAlign = 'left'
    })
  })
}

/** One bold line on cloth: the degrees on the college and the title of the certificate wall. */
export function bannerArt(text: string, bg: string, ink: string) {
  return canvasTexture(1024, 227, (g) => {
    g.fillStyle = bg
    g.fillRect(0, 0, 1024, 227)
    g.fillStyle = ink
    g.textAlign = 'center'
    let size = 170
    do g.font = `900 ${(size -= 2)}px ${FONT}`
    while (g.measureText(text).width > 920)
    g.fillText(text, 512, 113 + size * 0.35)
  })
}

const ribbons = ['#c8382c', '#0e6f6b', '#3557b7', '#3557b7', '#0e6f6b', '#c8382c']
/** A framed page in the site's own style. It names the course and issuer, and copies nobody's certificate. */
export function certificateArt(name: string, by: string, i: number) {
  return canvasTexture(744, 444, (g) => {
    const ribbon = ribbons[i % ribbons.length]
    g.fillStyle = '#fffaf0'
    g.fillRect(0, 0, 744, 444)
    g.fillStyle = ribbon
    g.fillRect(0, 0, 744, 34)
    g.fillStyle = '#1a1f2e'
    const words = name.split(' ')
    // Two lines, split where they come out most even.
    const cut = words.map((_, j) => Math.abs(words.slice(0, j).join(' ').length - words.slice(j).join(' ').length)).reduce((b, v, j, all) => (v < all[b] ? j : b), 0)
    const lines = words.length > 1 ? [words.slice(0, cut || 1).join(' '), words.slice(cut || 1).join(' ')] : [name]
    let size = 128
    do g.font = `900 ${(size -= 2)}px ${FONT}`
    while (lines.some((l) => g.measureText(l).width > 656))
    const top = lines.length > 1 ? 190 - size * 0.5 : 190
    lines.forEach((l, j) => g.fillText(l, 44, top + size * (0.35 + j)))
    g.fillStyle = '#35405a'
    size = 62
    do g.font = `700 ${(size -= 1)}px ${FONT}`
    while (g.measureText(by).width > 530)
    g.fillText(by, 44, 392)
    g.fillStyle = ribbon
    for (const x of [-26, 8]) g.fillRect(646 + x, 360, 20, 74)
    g.fillStyle = '#ffc51f'
    g.beginPath()
    g.arc(647, 346, 48, 0, 7)
    g.fill()
    g.strokeStyle = ribbon
    g.lineWidth = 6
    g.beginPath()
    g.arc(647, 346, 34, 0, 7)
    g.stroke()
  })
}
