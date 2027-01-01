// Builds public/resume.pdf from src/content.ts, so the resume and the site never disagree.
// Run with: npm run resume   (needs Google Chrome installed)
import { chromium } from 'playwright-core'
import * as c from '../src/content.ts'

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const list = (items) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`
const row = (left, right) => `<div class="row"><b>${esc(left)}</b><span>${esc(right)}</span></div>`
const bare = (u) => u.replace('https://', '')
const academic = c.projects.filter((p) => /^(M\.Tech|B\.E\.)/.test(p.kind)).sort((a, b) => +b.kind.startsWith('M') - +a.kind.startsWith('M'))

const html = `<!doctype html><meta charset="utf-8"><title>${c.person.name} - Resume</title><style>
@page { size: A4; margin: 13mm 15mm }
body { font: 9.6pt/1.4 Helvetica, Arial, sans-serif; color: #1a1f2e; margin: 0 }
h1 { font-size: 22pt; margin: 0; letter-spacing: -.02em } .sub { font-size: 10.5pt; margin: 2pt 0 } a { color: inherit; text-decoration: none }
h2 { font-size: 11pt; margin: 11pt 0 4pt; padding-bottom: 2pt; border-bottom: 1.5pt solid #ffc51f; break-after: avoid }
ul { margin: 2pt 0 6pt; padding-left: 13pt } li { margin: 1.2pt 0 } p { margin: 2pt 0 }
.row { display: flex; justify-content: space-between; gap: 12pt; break-after: avoid } .row span { white-space: nowrap; color: #4b5874 } .org { color: #4b5874 }
</style>
<h1>${c.person.name}</h1>
<p class="sub">Full-Stack Developer: React, Next.js, TypeScript, C# / ASP.NET Core</p>
<p style="font-size:9pt;white-space:nowrap">Hyderabad, Telangana, India | <a href="mailto:${c.person.email}">${c.person.email}</a> | <a href="${c.person.linkedin}">${bare(c.person.linkedin)}</a> | <a href="${c.person.github}">${bare(c.person.github)}</a></p>
<h2>Summary</h2><p>Full-stack developer building healthcare web applications with React, Next.js, TypeScript and C# / ASP.NET Core. Pursuing an M.Tech in Computer Science and moving into AI / ML.</p>
<h2>Experience</h2>${c.jobs.map((j) => `${row(`${j.role} (${j.type})`, j.when)}<p class="org">${j.org}, Hyderabad</p>${list(j.points)}`).join('')}
<h2>Projects</h2>${academic.map((p) => `${row(p.title, p.stack.join(', '))}<p class="org">${esc(p.kind)}</p>${list(p.points)}`).join('')}
<h2>Skills</h2>${c.skills.map(([g, s]) => `<p><b>${g}:</b> ${esc(s.join(', '))}</p>`).join('')}
<h2>Education</h2>${c.education.map((e) => `${row(e.title, e.when)}<p class="org">${esc(e.org)}</p><p>${esc(e.detail)}</p>`).join('')}
<h2>Certifications and training</h2>${list(c.certifications.map(([n, by]) => `${n}: ${by}`))}
<h2>Leadership</h2>${list(c.activities.slice(0, 3).map(([r, w, d]) => `${r}, ${w}. ${d}`))}`

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage()
await page.setContent(html)
await page.pdf({ path: 'public/resume.pdf', preferCSSPageSize: true, printBackground: true })
await browser.close()
