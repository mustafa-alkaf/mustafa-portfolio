/**
 * Records the narration in src/content.ts with Kokoro, an open-source voice that runs on this computer.
 * Needs macOS (for afconvert) and: npm install --no-save kokoro-js
 *
 *   npm run narrate                  records only the lines that changed
 *   npm run narrate -- am_fenrir     records every line again in another voice
 */
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { say } from '../src/content.ts'

const { KokoroTTS } = await import(process.env.KOKORO ?? 'kokoro-js')
const root = join(import.meta.dirname, '..')
const manifest = join(root, 'src/voice.json')
const voice = process.argv[2] ?? 'am_michael'
const old = process.argv[2] ? {} : JSON.parse(readFileSync(manifest, 'utf8'))

/** Spelled the way they are said. */
const spoken = [
  [/C#/g, 'C sharp'], [/ASP\.NET/g, 'A.S.P. dot net'], [/\bEPHD\b/g, 'E.P.H.D.'], [/\bHRMS\b/g, 'H.R.M.S.'], [/\bEHR\b/g, 'E.H.R.'],
  [/HITEC/g, 'high-tech'], [/YOLOv3/g, 'YOLO version three'], [/M\.Tech/g, 'M Tech']
]
/** Names the voice gets wrong, corrected as sounds (IPA) rather than spelling. */
const sounds = [[/m[ˈˌ]?ʌst[ˈˌ]?ɑːfə/g, 'mˈʊstəfɑː'], [/s[ˈˌ]?æl[ˈˌ]?ɑːm/g, 'səlˈɑːm']]

/** Silence before each line: 0.6 s at 24 kHz. */
const LEAD = 14400

const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' })
const tokenizer = tts.tokenizer
tts.tokenizer = (ipa, options) => tokenizer(sounds.reduce((t, [a, b]) => t.replace(a, b), ipa), options)
mkdirSync(join(root, 'public/voice'), { recursive: true })
for (const [id, line] of Object.entries(say)) {
  if (old[id] === line) continue
  const text = spoken.reduce((t, [a, b]) => t.replace(a, b), line)
  let clip = await tts.generate(text, { voice, speed: 1.15 })
  // Short lines come out hurried; give those more room.
  if (text.split(' ').length / (clip.audio.length / clip.sampling_rate) > 2.9) clip = await tts.generate(text, { voice, speed: 1 })
  // Trim the silence at both ends and bring every line to the same loudness.
  const a = clip.audio
  let from = 0
  let to = a.length - 1
  while (from < to && Math.abs(a[from]) < 0.004) from++
  while (to > from && Math.abs(a[to]) < 0.01) to--
  const speech = a.slice(Math.max(0, from - 1200), Math.min(a.length, to + 2400))
  // Safari and wireless headphones swallow the first moments of a sound, so let them swallow silence.
  const cut = new Float32Array(LEAD + speech.length)
  cut.set(speech, LEAD)
  const rms = Math.sqrt(speech.reduce((s, x) => s + x * x, 0) / speech.length)
  const peak = cut.reduce((m, x) => Math.max(m, Math.abs(x)), 0)
  const gain = Math.min(0.11 / rms, 0.92 / peak)
  clip.audio = cut.map((x) => x * gain)
  const wav = join(tmpdir(), `narrate-${id}.wav`)
  await clip.save(wav)
  execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '64000', wav, join(root, `public/voice/${id}.m4a`)])
  rmSync(wav)
  old[id] = line
  console.log(id, (cut.length / clip.sampling_rate).toFixed(1), 's')
}
writeFileSync(manifest, `${JSON.stringify(Object.fromEntries(Object.keys(say).map((id) => [id, old[id]])), null, 2)}\n`)
