import { aiStory, certifications, education, jobs, now, person, projects, skillStops, skills, studies, usedIn, type Project } from './content'

/** The driver's own knowledge: answers looked up in content.ts, so they are never made up. */
export type Action =
  | { kind: 'go'; id: string; label: string; project?: boolean }
  | { kind: 'link'; href: string; label: string; file?: string }
export type Command = 'rain' | 'dry' | 'night' | 'day' | 'play' | 'drive' | 'quick'
export interface Reply {
  text: string
  /** Shown as chips under the text. */
  tags?: string[]
  actions?: Action[]
  /** Questions worth asking next. */
  next?: string[]
  /** Something the driver does straight away. */
  run?: Command
  /** Project the answer is about, so "what was hard about it?" makes sense afterwards. */
  topic?: string
}

const clean = (s: string) => ` ${s.toLowerCase().replace(/c#/g, 'csharp').replace(/\.net/g, 'dotnet').replace(/[^a-z0-9]+/g, ' ').trim()} `
const has = (q: string, ...words: string[]) => words.some((w) => q.includes(` ${w}`))
const list = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`)
const lower = (s: string) => s[0].toLowerCase() + s.slice(1)

/** Other names people may use for a project. */
const aliases: Record<string, string[]> = {
  ehr: ['ehr', 'electronic health record', 'allergy', 'immunology', 'health vision ehr'],
  ephd: ['ephd', 'public health'],
  websites: ['websites', 'production website', 'company website', 'meridian website', 'meridian site', 'kaizen', 'product website', 'health vision website', 'health vision site'],
  hrms: ['hrms', 'hr management', 'hr system'],
  smartvision: ['smartvision', 'smart vision', 'object detection'],
  healthcare: ['health care center', 'healthcare center', 'disease', 'symptom'],
  caresentinel: ['caresentinel', 'care sentinel', 'triage', 'clinic platform', 'master s project', 'm tech project'],
  portfolio: ['this portfolio', 'this site', 'this website', 'this game', 'three js', 'threejs'],
}

/** Words worth rescuing from a typo. */
const words = ['project', 'projects', 'experience', 'education', 'skills', 'contact', 'resume', 'python', 'docker', 'typescript', 'javascript', 'react', 'intern', 'internship', 'certificates', 'portfolio', 'websites', 'caresentinel', 'smartvision', 'kaizen', 'meridian', 'machine', 'learning', 'college', 'postgresql', 'fastapi', 'studying', 'frontend', 'backend', 'linkedin', 'github', 'reach']
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + +(a[i - 1] !== b[j - 1]))
    row = next
  }
  return row[b.length]
}
const repair = (w: string) => (w.length < 5 || words.includes(w) ? w : (words.find((v) => distance(w, v) <= (w.length > 7 ? 2 : 1)) ?? w))

const go = (id: string, label: string): Action => ({ kind: 'go', id, label })
const email: Action = { kind: 'link', href: `mailto:${person.email}`, label: 'Send an email' }
const resume: Action = { kind: 'link', href: './resume.pdf', label: 'Download the resume', file: 'Habeeb-Mustafa-Alkaf-Resume.pdf' }
const called = (p: Project) => ({ portfolio: 'this portfolio', websites: 'the three websites' })[p.id] ?? p.board
const about = (p: Project) => `Tell me about ${called(p)}`
const after = (p: Project) => projects[(projects.indexOf(p) + 1) % projects.length]
const hardness = (p: Project) => `What was hard about ${called(p)}?`

function onProject(p: Project, q: string): Reply {
  const s = studies[p.id]
  const actions: Action[] = [{ kind: 'go', id: p.id, label: 'See it up close', project: true }]
  if (p.link) actions.push({ kind: 'link', ...p.link })
  if (s.hard && has(q, 'hard', 'challeng', 'difficult', 'tough', 'problem', 'learn')) return { text: s.hard, actions, next: [about(p), about(after(p))], topic: p.id }
  return { text: `${p.what} ${p.points.slice(0, 2).join(' ')}`, tags: p.stack, actions, next: [...(s.hard ? [hardness(p)] : []), about(after(p))], topic: p.id }
}

export function answer(question: string, topic?: string): Reply {
  const q = ` ${clean(question).trim().split(' ').map(repair).join(' ')} `
  const [current, intern] = jobs
  const jobsAction = go('experience', 'Drive to experience')
  const projectsAction = go('projects', 'Drive to projects')
  const contact = go('contact', 'Drive to contact')

  const project = projects.find((p) => aliases[p.id].some((a) => q.includes(` ${a}`)))
  if (project) return onProject(project, q)
  // Things the driver can do
  if (has(q, 'stop the rain', 'stop rain', 'no rain', 'stop raining')) return { text: 'And the clouds clear. Dry roads again.', run: 'dry', next: ['Make it night', 'Play the drive'] }
  if (has(q, 'rain', 'monsoon')) return { text: 'Wipers on. Here comes the monsoon.', run: 'rain', next: ['Stop the rain', 'Make it night'] }
  if (has(q, 'night', 'dark')) return { text: 'Lights on. The city looks good at this hour.', run: 'night', next: ['Make it day', 'Make it rain'] }
  if (has(q, 'make it day', 'daytime', 'day mode', 'light mode', 'morning', 'sunny')) return { text: 'Good morning, Hyderabad.', run: 'day', next: ['Make it rain', 'Play the drive'] }
  if (has(q, 'let me drive', 'i want to drive', 'can i drive', 'free drive')) return { text: 'All yours. Mind the traffic.', run: 'drive' }
  if (has(q, 'play the', 'start the', 'tour', 'film', 'show me around')) return { text: "Sit back. I'll take you past everything.", run: 'play' }
  if (has(q, 'quick', 'one page', 'short version', 'summary', 'in a hurry')) return { text: 'Here is everything on one page.', run: 'quick' }

  const last = projects.find((p) => p.id === topic)
  if (last && has(q, 'about it ', 'was it ', 'is it ', 'its ', 'this one', 'this project', 'that project', 'tell me more', 'more about', 'hard', 'challeng', 'difficult')) return onProject(last, q)

  // What people who hire ask
  if (has(q, 'salary', 'ctc', 'notice period', 'relocat', 'available', 'availability', 'open to', 'remote', 'visa'))
    return { text: "That isn't painted on any sign here, so I won't guess. Mustafa can tell you directly.", actions: [email, contact], next: ['Why should I hire Mustafa?', 'How much experience?'] }
  if (has(q, 'why should', 'why hire', 'strength', 'stand out', 'special', 'good at', 'reason'))
    return { text: 'Three reasons. Mustafa ships health record features from database to UI. They built three production websites single-handedly. And they went from intern to full-time in six months, and now review code and help train new interns.', actions: [resume, contact], next: ['Show me the best project', 'How do I get in touch?'] }
  if (has(q, 'best', 'favourite', 'favorite', 'proud', 'impressive', 'start with', 'recommend')) {
    const p = projects.find((x) => x.id === 'caresentinel')!
    return { ...onProject(p, ' '), text: `For AI, I'd stop at CareSentinel: ${lower(p.what)} For client work, ask me about the three websites.`, next: ['Tell me about the three websites', hardness(p)] }
  }
  if (has(q, 'solo', 'alone', 'single handed', 'on their own', 'by themsel'))
    return { text: 'The frontends of three production websites, Meridian, Kaizen Health and Health Vision, plus CareSentinel and this portfolio.', actions: [projectsAction], next: ['Tell me about the three websites', 'What is CareSentinel?'] }
  if (has(q, 'contact', 'email', 'mail', 'reach', 'touch', 'hire', 'hiring', 'linkedin', 'github', 'phone', 'call '))
    return { text: `The quickest way is email: ${person.email}. Mustafa would love to hear about a project, role or idea.`, actions: [email, { kind: 'link', href: person.linkedin, label: 'LinkedIn' }, { kind: 'link', href: person.github, label: 'GitHub' }], next: ['Can I see the resume?'] }
  if (has(q, 'resume', 'cv ', 'pdf')) return { text: 'Two pages, ready to print.', actions: [resume], next: ['Why should I hire Mustafa?', 'How do I get in touch?'] }

  if (has(q, 'certif', 'course', 'training')) return { text: `Most of it points at Python and machine learning. ${certifications.slice(0, 3).map(([c]) => c).join('; ')}, and ${certifications.length - 3} more.`, actions: [go('education', 'Drive to education')], next: ['What is Mustafa studying?', 'Show me the AI projects'] }
  if (has(q, 'study', 'studie', 'educat', 'degree', 'college', 'universit', 'm tech', 'mtech', 'b e ', 'cgpa', 'grade', 'master'))
    return { text: `An ${education[0].title} at ${education[0].org}, alongside the full-time job. Before that, a ${education[1].title}, finished in June 2025 with a CGPA of 8.34.`, actions: [go('education', 'Drive to education')], next: ["Tell me about the master's project", 'Any certificates?'] }
  if (has(q, 'ai ', 'ml ', 'machine learning', 'artificial', 'vision', 'deep learning')) {
    const ai = projects.filter((p) => p.stack.includes('Python'))
    return { text: `That's where this road leads. There are ${ai.length} AI projects so far: ${list(ai.map(called))}.`, actions: [go('ai', 'Drive to AI'), { kind: 'link', ...aiStory.link }], next: [...ai].reverse().map(about).slice(0, 3) }
  }
  const tech = [...new Set(skills.flatMap(([, s]) => s))].filter((s) => clean(s).trim().length > 1 && q.includes(clean(s.replace(/\.js$/, ''))))
  if (tech.length) {
    const used = [...new Set(tech.flatMap(usedIn))]
    return {
      text: `Yes, ${list(tech)} ${tech.length > 1 ? 'are' : 'is'} on Mustafa's skill list.${used.length ? ` You can see ${tech.length > 1 ? 'them' : 'it'} at work in ${list(used.slice(0, 4).map((p) => called(p)))}.` : ''}`,
      actions: used[0] ? [{ kind: 'go', id: used[0].id, label: `See ${used[0].board}`, project: true }] : [go('skills', 'Drive to skills')],
      next: [...used.slice(0, 2).map(about), 'What else is on the skill list?'],
      topic: used[0]?.id,
    }
  }
  const other = ['java', 'angular', 'vue', 'php', 'ruby', 'golang', 'go lang', 'rust', 'kotlin', 'swift', 'flutter', 'django', 'spring', 'aws', 'kubernetes', 'mongodb', 'mysql', 'postgres', 'graphql', 'tensorflow', 'pytorch', 'redux', 'docker'].find((t) => q.includes(` ${t} `))
  const where = other && projects.find((p) => p.stack.some((s) => clean(s).includes(` ${other}`)))
  if (where) return { text: `Yes, Mustafa uses ${where.stack.find((s) => clean(s).includes(` ${other}`))} in ${where.board}.`, actions: [{ kind: 'go', id: where.id, label: `See ${where.board}`, project: true }], topic: where.id }
  if (other) return { text: `I don't see ${other} on Mustafa's skill list, and I won't pretend. Here's what is there.`, tags: skillStops.flatMap((s) => s.sign.slice(0, 3)), actions: [go('skills', 'Drive to skills')] }
  if (has(q, 'skill', 'stack', 'tech', 'language', 'framework', 'tool', 'frontend', 'backend')) {
    const group = skillStops.filter((s) => q.includes(s.group.toLowerCase()))
    return { text: group.length === 1 ? `On the ${group[0].group.toLowerCase()}:` : 'Frontend, backend, and a growing AI side. The main ones:', tags: (group.length === 1 ? group : skillStops).flatMap((s) => s.sign.slice(0, group.length === 1 ? 6 : 4)), actions: [go('skills', 'Drive to skills')], next: ['Where was Python used?', 'Do they know C#?'] }
  }
  if (has(q, 'project', 'portfolio', 'built', 'build', 'made'))
    return { text: `There are ${projects.length} billboards on this road. Pick one.`, actions: [projectsAction], next: projects.filter((p) => p.id !== 'portfolio').map(about) }
  if (has(q, 'health', 'medical', 'clinic', 'hospital'))
    return { text: 'Healthcare is the thread through most of it: Health Vision EHR and EPHD at work, a website for Kaizen Health, and CareSentinel and Health Care Center as their own projects.', actions: [projectsAction], next: ['Tell me about Health Vision EHR', 'What is CareSentinel?'] }
  if (has(q, 'intern', 'full time', 'start', 'begin'))
    return { text: `That's where it started, in November 2025. As an intern Mustafa designed and built the company website and the whole EPHD frontend. Six months later, they were made full-time.`, actions: [jobsAction], next: ['What does Mustafa do now?', 'Tell me about EPHD'] }
  if (has(q, 'experience', 'job', 'work', 'career', 'meridian', 'company', 'year', 'role', 'do now', 'does mustafa do'))
    return { text: `Mustafa joined Meridian Technology Solutions as an intern in November 2025 and has been a full-time ${current.role} there since May 2026, building health record software from the database to the screen.`, tags: current.stack.slice(0, 6), actions: [jobsAction], next: [`What did Mustafa do as an ${intern.type.startsWith('Intern') ? 'intern' : 'engineer'}?`, 'Tell me about Health Vision EHR'] }
  if (has(q, 'now', 'current', 'next', 'learning')) return { text: `Right now: ${now.map(lower).join('; ')}.`, actions: [go('activities', 'Drive to activities')], next: ['Show me the AI projects'] }
  if (has(q, 'where', 'live', 'based', 'location', 'city', 'hyderabad')) return { text: 'Hyderabad, India. You are driving through a small version of it.', actions: [go('home', 'Back to the Charminar')], next: ['Make it night', 'Make it rain'] }
  if (has(q, 'who are you', 'your name', 'are you real', 'are you a', 'who is driving')) return { text: "I'm the driver of this auto. I know everything painted on this road, and nothing else.", next: starters }
  if (has(q, 'who', 'about', 'mustafa', 'introduce')) return { text: 'Mustafa is a full-stack developer in Hyderabad who builds healthcare software by day and is studying for an M.Tech in Computer Science. AI is where they are heading next.', actions: [go('about', 'Drive to About'), resume], next: ['How much experience?', 'Show me the AI projects'] }
  if (has(q, 'thank', 'great', 'cool', 'nice', 'awesome', 'bye')) return { text: 'Any time. The meter is off, so stay as long as you like.', next: starters.slice(1) }
  if (has(q, 'hi ', 'hello', 'hey', 'salaam', 'salam', 'namaste', 'help')) return { text: 'Salaam! Ask about work, projects, skills or studies. I can also change the weather.', next: [...starters.slice(0, 2), 'Make it rain'] }
  return { text: "That one isn't on my route. I know Mustafa's work, projects, skills and studies; for anything else, ask them directly.", actions: [email], next: starters }
}

export const starters = ['What does Mustafa do?', 'Why should I hire Mustafa?', 'Show me the AI projects', 'How do I get in touch?']

/** What the driver says first, which depends on where the auto is. */
export function greeting(stop: string): Reply {
  const p = projects.find((x) => x.id === stop)
  if (p) return { text: `${p.id === 'portfolio' ? "You're riding through this one" : `We're just passing ${called(p)}`}. Want to hear about it?`, next: [about(p), ...(studies[p.id].hard ? [hardness(p)] : []), 'Show me the best project'] }
  if (['bridge', 'job-intern', 'job-fulltime', 'timeline'].includes(stop)) return { text: "This stretch is about work. Ask me how it started, or what Mustafa does now.", next: ['What did Mustafa do as an intern?', 'What does Mustafa do now?', 'Why should I hire Mustafa?'] }
  if (stop.startsWith('skills')) return { text: 'Skills on every sign here. Name one, and I can tell you where it was used.', next: ['Where was Python used?', 'Do they know C#?', 'What about FastAPI?'] }
  if (stop === 'education' || stop === 'certifications') return { text: "That's the campus. Want to know what Mustafa is studying?", next: ['What is Mustafa studying?', "Tell me about the master's project", 'Any certificates?'] }
  if (stop === 'ai' || stop === 'ai-net') return { text: 'Nearly at the fort. This is where the road turns to AI.', next: ['Show me the AI projects', 'What is CareSentinel?', 'What was hard about CareSentinel?'] }
  if (stop === 'contact') return { text: 'End of the road. Shall I put you in touch?', next: ['How do I get in touch?', 'Can I see the resume?', 'Why should I hire Mustafa?'] }
  return { text: "Salaam! Where to? Ask me about Mustafa's work and I'll take you there.", next: starters }
}

export interface Turn { role: 'user' | 'assistant'; text: string }

/** Set at build time when the optional AI server is running; see the README. */
export const DRIVER_URL: string | undefined = import.meta.env.VITE_DRIVER_URL

/** Streams an AI answer. Throws if the server can't answer, and the caller uses `answer` instead. */
export async function askServer(turns: Turn[], signal: AbortSignal, onText: (soFar: string) => void) {
  const res = await fetch(DRIVER_URL!, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ turns }), signal })
  if (!res.ok || !res.body) throw new Error(`driver server: ${res.status}`)
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
  let text = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    onText((text += value))
  }
  if (!text.trim()) throw new Error('driver server: empty answer')
}
