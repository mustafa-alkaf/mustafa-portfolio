import { chapter, collected, driving, journey } from './journey'
import { ROAD_LENGTH, uAtZ } from '../world/route'

/**
 * Every sound is synthesised here; there are no audio files.
 * Nothing plays until the visitor turns sound on or presses the horn.
 */
let ctx: AudioContext | null = null
let ambient: GainNode
let direct: GainNode
let layers: { engine: GainNode; putt: OscillatorNode; puttTone: OscillatorNode; road: GainNode; crowd: GainNode; crickets: GainNode; rain: GainNode }
let on = false
let raf = 0

function noise(c: AudioContext, seconds = 3) {
  const b = c.createBuffer(1, c.sampleRate * seconds, c.sampleRate)
  const d = b.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return b
}

function build() {
  const c = new AudioContext()
  ctx = c
  const out = c.createDynamicsCompressor()
  out.connect(c.destination)
  ambient = c.createGain()
  ambient.gain.value = 0
  ambient.connect(out)
  direct = c.createGain()
  direct.gain.value = 0.5
  direct.connect(out)

  const buffer = noise(c)
  const hiss = (type: BiquadFilterType, freq: number, q: number) => {
    const src = c.createBufferSource()
    src.buffer = buffer
    src.loop = true
    const f = c.createBiquadFilter()
    f.type = type
    f.frequency.value = freq
    f.Q.value = q
    src.connect(f)
    src.start(0, Math.random() * 2)
    return f
  }
  const layer = (...from: AudioNode[]) => {
    const g = c.createGain()
    g.gain.value = 0
    from.forEach((n) => n.connect(g))
    g.connect(ambient)
    return g
  }
  const lfo = (freq: number, depth: number, target: AudioParam, type: OscillatorType = 'sine') => {
    const o = c.createOscillator()
    o.type = type
    o.frequency.value = freq
    const g = c.createGain()
    g.gain.value = depth
    o.connect(g).connect(target)
    o.start()
    return o
  }

  // Auto engine: a low buzz chopped into the familiar putt-putt.
  const tone = c.createOscillator()
  tone.type = 'sawtooth'
  tone.frequency.value = 52
  const muffler = c.createBiquadFilter()
  muffler.type = 'lowpass'
  muffler.frequency.value = 420
  const chop = c.createGain()
  chop.gain.value = 0.5
  tone.connect(muffler)
  hiss('bandpass', 240, 1.2).connect(muffler)
  muffler.connect(chop)
  tone.start()
  const putt = lfo(11, 0.5, chop.gain, 'square')

  // Bazaar: three voice-like bands that swell at different rates.
  const voices = [430, 780, 1500].map((f, i) => {
    const g = c.createGain()
    g.gain.value = 0.5
    hiss('bandpass', f, 3.5).connect(g)
    lfo(0.7 + i * 0.63, 0.3, g.gain)
    lfo(3.1 + i * 1.3, 0.2, g.gain)
    return g
  })

  // Crickets: a high tone, trilled, in bursts.
  const chirp = c.createOscillator()
  chirp.frequency.value = 4300
  chirp.start()
  const trill = c.createGain()
  trill.gain.value = 0.5
  lfo(27, 0.5, trill.gain)
  const burst = c.createGain()
  burst.gain.value = 0.35
  lfo(0.9, 0.35, burst.gain)
  chirp.connect(trill).connect(burst)

  layers = {
    engine: layer(chop),
    putt,
    puttTone: tone,
    road: layer(hiss('lowpass', 320, 0.4)),
    crowd: layer(...voices),
    crickets: layer(burst),
    rain: layer(hiss('highpass', 1400, 0.3)),
  }
  document.addEventListener('visibilitychange', () => (document.hidden ? c.suspend() : c.resume()))
}

const near = (from: number, to: number) => {
  const m = (z: number) => uAtZ(z) * ROAD_LENGTH
  const d = Math.max(m(from) - journey.u * ROAD_LENGTH, journey.u * ROAD_LENGTH - m(to), 0)
  return Math.max(0, 1 - d / 60)
}

function mix() {
  raf = requestAnimationFrame(mix)
  const t = ctx!.currentTime
  const set = (p: AudioParam, v: number) => p.setTargetAtTime(v, t, 0.12)
  const go = Math.min(Math.abs(journey.speed) / 26, 1)
  set(layers.putt.frequency, 10 + go * 17)
  set(layers.puttTone.frequency, 48 + go * 46)
  set(layers.engine.gain, 0.16 + go * 0.13)
  set(layers.road.gain, 0.02 + go * 0.16)
  const market = near(10, -148)
  const city = Math.max(market, near(-390, -540) * 0.35, near(-966, -1034) * 0.6)
  set(layers.crowd.gain, city * (0.42 - journey.night * 0.12))
  set(layers.crickets.gain, journey.night * (1 - market) * 0.13 * (1 - journey.rain))
  set(layers.rain.gain, journey.rain * 0.17)
}

export function setSound(next: boolean) {
  on = next
  if (next && !ctx) build()
  if (!ctx) return
  void ctx.resume()
  ambient.gain.setTargetAtTime(next ? 0.8 : 0, ctx.currentTime, 0.15)
  cancelAnimationFrame(raf)
  if (next) mix()
}

function note(freq: number, at: number, length: number, type: OscillatorType, level: number, slideTo = freq) {
  const o = ctx!.createOscillator()
  const g = ctx!.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, at)
  o.frequency.exponentialRampToValueAtTime(slideTo, at + length)
  g.gain.setValueAtTime(0, at)
  g.gain.linearRampToValueAtTime(level, at + 0.012)
  g.gain.setValueAtTime(level, at + length * 0.6)
  g.gain.exponentialRampToValueAtTime(0.0008, at + length)
  o.connect(g).connect(direct)
  o.start(at)
  o.stop(at + length + 0.02)
}

/** The horn is a direct press, so it sounds even while the ambience is off. */
export function honk() {
  if (!ctx) build()
  void ctx!.resume()
  const t = ctx!.currentTime + 0.01
  for (const [at, len] of [[0, 0.13], [0.19, 0.24]]) {
    note(410, t + at, len, 'square', 0.13)
    note(515, t + at, len, 'sawtooth', 0.11)
  }
}

export function pop() {
  if (!on || !ctx) return
  const src = ctx.createBufferSource()
  src.buffer = noise(ctx, 0.7)
  const f = ctx.createBiquadFilter()
  f.type = 'lowpass'
  f.frequency.setValueAtTime(1500, ctx.currentTime)
  f.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.6)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.32, ctx.currentTime)
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.65)
  src.connect(f).connect(g).connect(direct)
  src.start()
}

let purse = collected.get()
collected.subscribe(() => {
  const got = collected.get()
  // Climbs a scale, one step per coin. Quiet when a menu jump sweeps past several at once.
  if (on && ctx && got > purse && (driving.get() || chapter.get() === 'skills')) {
    const step = [0, 2, 4, 5, 7, 9, 11, 12][got - 1]
    const base = 659 * 2 ** (step / 12)
    note(base, ctx.currentTime, 0.09, 'triangle', 0.2)
    note(base * 1.5, ctx.currentTime + 0.08, 0.32, 'triangle', 0.18)
  }
  purse = got
})
