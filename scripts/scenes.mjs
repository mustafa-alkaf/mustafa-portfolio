// Photographs the 3D city for the one-page view, by day and by night, into public/scenes.
// Run with: npm run scenes   (needs Google Chrome installed)
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

/** Name, stop on the road, and the part of a 1920 x 1080 frame to keep. */
const scenes = [
  ['bridge', 'bridge', { x: 560, y: 0, width: 920, height: 1080 }],
  ['city', 'job-intern', { x: 200, y: 60, width: 1360, height: 1020 }],
  ['college', 'education', { x: 0, y: 130, width: 1920, height: 800 }],
  ['fort', 'ai', { x: 0, y: 0, width: 1920, height: 1080 }],
]

const server = await createServer({ server: { port: 5299 }, logLevel: 'error' })
await server.listen()
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
await mkdir('public/scenes', { recursive: true })
await Promise.all([['day', 'light'], ['night', 'dark']].map(async ([time, colorScheme]) => {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, colorScheme })
  await page.goto('http://localhost:5299/')
  await page.waitForSelector('.stage.ready')
  await page.addStyleTag({ content: 'body > #root > :not(.stage), .skip { opacity: 0 !important }' })
  await page.waitForTimeout(3600)
  for (const [name, stop, clip] of scenes) {
    if (name === 'fort' && time === 'day') continue // that section is always night
    await page.evaluate((s) => {
      const r = document.querySelector(`[data-stop="${s}"]`).getBoundingClientRect()
      scrollTo(0, scrollY + r.top + r.height / 2 - innerHeight / 2)
    }, stop)
    await page.waitForTimeout(3200)
    const png = (await page.screenshot({ clip })).toString('base64')
    const webp = await page.evaluate(async (src) => {
      const img = new Image()
      img.src = `data:image/png;base64,${src}`
      await img.decode()
      const c = document.createElement('canvas')
      c.width = img.width
      c.height = img.height
      c.getContext('2d').drawImage(img, 0, 0)
      return c.toDataURL('image/webp', 0.82).split(',')[1]
    }, png)
    await writeFile(`public/scenes/${name}-${time}.webp`, Buffer.from(webp, 'base64'))
  }
}))
await browser.close()
await server.close()
