import { useEffect, useRef, useState } from 'react'
import { reducedMotion } from '../state/journey'

/** A real neural network, small enough to train between two frames: 2 inputs, two layers of 8, 1 output. */
const SIZES = [2, 8, 8, 1]
type Dot = { x: number; y: number; yellow: boolean }

class Net {
  w: Float64Array[] = []
  private m: Float64Array[] = []
  private v: Float64Array[] = []
  private grad: Float64Array[] = []
  private out = SIZES.map((n) => new Float64Array(n))
  steps = 0

  constructor() {
    for (let l = 1; l < SIZES.length; l++) {
      const n = (SIZES[l - 1] + 1) * SIZES[l] // one extra per neuron for its bias
      this.w.push(Float64Array.from({ length: n }, () => (Math.random() * 2 - 1) * 0.9))
      this.m.push(new Float64Array(n))
      this.v.push(new Float64Array(n))
      this.grad.push(new Float64Array(n))
    }
  }

  /** How sure it is that a dot here would be yellow, 0 to 1. */
  guess(x: number, y: number) {
    this.out[0][0] = x
    this.out[0][1] = y
    this.w.forEach((w, l) => {
      const from = this.out[l]
      const to = this.out[l + 1]
      const row = from.length + 1
      for (let j = 0; j < to.length; j++) {
        let s = w[j * row + from.length]
        for (let i = 0; i < from.length; i++) s += w[j * row + i] * from[i]
        to[j] = l === this.w.length - 1 ? 1 / (1 + Math.exp(-s)) : Math.tanh(s)
      }
    })
    return this.out[this.out.length - 1][0]
  }

  /** One pass over every dot: guess, measure the error, nudge each weight against it (Adam). */
  learn(dots: Dot[]) {
    this.grad.forEach((g) => g.fill(0))
    let right = 0
    for (const d of dots) {
      const p = this.guess(d.x, d.y)
      if (p > 0.5 === d.yellow) right++
      let delta = Float64Array.of(p - +d.yellow)
      for (let l = this.w.length - 1; l >= 0; l--) {
        const from = this.out[l]
        const row = from.length + 1
        const back = new Float64Array(from.length)
        for (let j = 0; j < delta.length; j++) {
          for (let i = 0; i < from.length; i++) {
            this.grad[l][j * row + i] += delta[j] * from[i]
            back[i] += delta[j] * this.w[l][j * row + i]
          }
          this.grad[l][j * row + from.length] += delta[j]
        }
        for (let i = 0; i < back.length; i++) back[i] *= 1 - from[i] ** 2
        delta = back
      }
    }
    const t = ++this.steps
    this.w.forEach((w, l) => {
      for (let i = 0; i < w.length; i++) {
        const g = this.grad[l][i] / dots.length
        this.m[l][i] = 0.9 * this.m[l][i] + 0.1 * g
        this.v[l][i] = 0.999 * this.v[l][i] + 0.001 * g * g
        w[i] -= (0.012 * (this.m[l][i] / (1 - 0.9 ** t))) / (Math.sqrt(this.v[l][i] / (1 - 0.999 ** t)) + 1e-8)
      }
    })
    return right / dots.length
  }
}

const puzzles: ((x: number, y: number) => boolean)[] = [
  (x, y) => Math.hypot(x, y) < 0.52,
  (x, y) => y > Math.sin(x * 3.6) * 0.45,
  (x, y) => x * y > 0,
]
function scatter(puzzle: number) {
  const dots: Dot[] = []
  while (dots.length < 90) {
    const x = Math.random() * 1.84 - 0.92
    const y = Math.random() * 1.84 - 0.92
    dots.push({ x, y, yellow: puzzles[puzzle](x, y) })
  }
  return dots
}

const GRID = 44

export function TinyNet() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const status = useRef<HTMLParagraphElement>(null)
  const [puzzle, setPuzzle] = useState(0)
  const act = useRef<{ surprise: (x?: number, y?: number) => void }>({ surprise: () => {} })

  useEffect(() => {
    const c = canvas.current!
    const g = c.getContext('2d')
    if (!g) return
    const net = new Net()
    const dots = scatter(puzzle)
    const field = document.createElement('canvas')
    field.width = field.height = GRID
    const f = field.getContext('2d')!
    const image = f.createImageData(GRID, GRID)
    let right = 0
    let calm = 0

    const draw = () => {
      for (let i = 0; i < GRID * GRID; i++) {
        const p = net.guess(((i % GRID) + 0.5) / GRID * 2 - 1, (Math.floor(i / GRID) + 0.5) / GRID * 2 - 1)
        image.data.set([24 + p * 210, 92 + p * 84, 84 - p * 40, 255], i * 4)
      }
      f.putImageData(image, 0, 0)
      const s = c.width
      g.imageSmoothingEnabled = true
      g.drawImage(field, 0, 0, s, s)
      g.lineWidth = s * 0.006
      for (const d of dots) {
        const x = (d.x + 1) / 2 * s
        const y = (d.y + 1) / 2 * s
        const r = s * 0.0155
        g.beginPath()
        // Shape as well as colour, so the two kinds can always be told apart.
        if (d.yellow) g.arc(x, y, r * 1.1, 0, 7)
        else g.rect(x - r, y - r, r * 2, r * 2)
        g.fillStyle = d.yellow ? '#ffd23f' : '#57e0b4'
        g.strokeStyle = '#141a2e'
        g.fill()
        g.stroke()
      }
      status.current!.textContent = `Attempt ${net.steps}: ${Math.round(right * 100)}% right`
    }
    const train = (n: number) => {
      for (let i = 0; i < n; i++) right = net.learn(dots)
      calm = right === 1 ? calm + n : 0
    }
    act.current.surprise = (x = Math.random() * 1.5 - 0.75, y = Math.random() * 1.5 - 0.75) => {
      const yellow = net.guess(x, y) <= 0.5 // whatever it doesn't expect here
      for (let i = 0; i < 6; i++) dots.push({ x: x + (i ? (Math.random() - 0.5) * 0.16 : 0), y: y + (i ? (Math.random() - 0.5) * 0.16 : 0), yellow })
      if (dots.length > 170) dots.splice(0, 6)
      calm = 0
      if (reducedMotion) {
        train(1500)
        draw()
      }
    }

    if (reducedMotion) {
      train(1500)
      return draw()
    }
    draw()
    let raf = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (calm > 500) return // it has it; rest until the next surprise
      train(1)
      draw()
    }
    // Only works while someone can see it.
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf)
      if (e.isIntersecting) raf = requestAnimationFrame(tick)
    })
    seen.observe(c)
    return () => {
      seen.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [puzzle])

  return (
    <div className="tinynet">
      <canvas
        ref={canvas}
        width={720}
        height={720}
        role="img"
        aria-label="A square filled with yellow and green dots. The background colour shows what the network currently believes."
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          act.current.surprise((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1)
        }}
      />
      <p ref={status} className="score" />
      <div className="actions tight">
        <button type="button" className="btn primary" onClick={() => act.current.surprise()}>Surprise it</button>
        <button type="button" className="btn" onClick={() => setPuzzle((puzzle + 1) % puzzles.length)}>New puzzle</button>
      </div>
    </div>
  )
}
