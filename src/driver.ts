import { certifications, education, jobs, now, person, projects, skills, studies, type Project } from './content'

/** The driver's own knowledge: answers looked up in content.ts, so they are never made up. */
export interface Reply {
  text: string
  /** Section or project worth driving to. */
  go?: { id: string; label: string; project?: boolean }
}

export const starters = ['What does Mustafa do?', 'Show me the AI projects', 'How much experience?', 'How do I get in touch?']

const clean = (s: string) => ` ${s.toLowerCase().replace(/c#/g, 'csharp').replace(/\.net/g, 'dotnet').replace(/[^a-z0-9]+/g, ' ').trim()} `
const has = (q: string, ...words: string[]) => words.some((w) => q.includes(` ${w}`))
const list = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`)

/** Other names people may use for a project. */
const aliases: Record<string, string[]> = {
  ehr: ['ehr', 'electronic health record', 'allergy', 'immunology'],
  ephd: ['ephd', 'public health'],
  meridian: ['company website', 'meridian website', 'meridian site'],
  kaizen: ['kaizen'],
  hvsite: ['product website', 'health vision website', 'health vision site'],
  hrms: ['hrms', 'hr management', 'hr system'],
  smartvision: ['smartvision', 'smart vision', 'object detection', 'yolo', 'opencv'],
  healthcare: ['health care center', 'healthcare center', 'disease', 'symptom', 'flask'],
  caresentinel: ['caresentinel', 'care sentinel', 'triage', 'clinic platform', 'master s project', 'm tech project'],
  portfolio: ['this portfolio', 'this site', 'this website', 'three js', 'threejs'],
}
const toProject = (p: Project) => ({ id: p.id, label: `See ${p.board}`, project: true })

export function answer(question: string): Reply {
  const q = clean(question)
  const [current, intern] = jobs

  const project = projects.find((p) => aliases[p.id].some((a) => q.includes(` ${a}`)))
  if (project) {
    const s = studies[project.id]
    return { text: `${project.board}. ${project.what} ${s.built.slice(0, 2).join(' ')}${s.result ? ` ${s.result}` : ''} Built with ${list(project.stack)}.`, go: toProject(project) }
  }
  if (has(q, 'contact', 'email', 'mail', 'reach', 'touch', 'hire', 'hiring', 'available', 'linkedin', 'phone', 'call '))
    return { text: `Mustafa would love to hear about a project, role or idea. Write to ${person.email}, or use the LinkedIn link at the end of the road.`, go: { id: 'contact', label: 'Drive to contact' } }
  if (has(q, 'resume', 'cv ', 'pdf')) return { text: 'The resume is a PDF. The download button is on the opening screen, and again at the end of the road.', go: { id: 'contact', label: 'Drive to contact' } }
  if (has(q, 'certif', 'course'))
    return { text: `Certifications and training: ${certifications.map(([c]) => c).join('; ')}.`, go: { id: 'education', label: 'Drive to education' } }
  if (has(q, 'study', 'studie', 'educat', 'degree', 'college', 'universit', 'm tech', 'mtech', 'b e ', 'cgpa', 'grade'))
    return { text: education.slice(0, 2).map((e) => `${e.title}, ${e.org}, ${e.when}.`).join(' ') + ' The B.E. finished with a CGPA of 8.34.', go: { id: 'education', label: 'Drive to education' } }
  if (has(q, 'ai ', 'ml ', 'machine learning', 'artificial', 'vision', 'deep learning')) {
    const ai = projects.filter((p) => p.stack.includes('Python'))
    return { text: `AI is where Mustafa is heading next. The projects so far: ${ai.map((p) => `${p.board}, ${p.what[0].toLowerCase()}${p.what.slice(1, -1)}`).join('; ')}.`, go: { id: 'ai', label: 'Drive to AI' } }
  }
  const tech = [...new Set(skills.flatMap(([, s]) => s))].filter((s) => clean(s).trim().length > 1 && q.includes(clean(s.replace(/\.js$/, ''))))
  if (tech.length) {
    const used = projects.filter((p) => tech.some((t) => p.stack.some((s) => clean(s).includes(clean(t.replace(/\.js$/, '')).trimEnd()))))
    return { text: `Yes, ${list(tech)} ${tech.length > 1 ? 'are' : 'is'} on Mustafa's skill list.${used.length ? ` Used in ${list(used.filter((p) => p.id !== 'portfolio').concat(used.filter((p) => p.id === 'portfolio')).slice(0, 4).map((p) => (p.id === 'portfolio' ? 'this portfolio' : p.board)))}.` : ''}`, go: used[0] ? toProject(used[0]) : { id: 'skills', label: 'Drive to skills' } }
  }
  const other = ['java', 'angular', 'vue', 'php', 'ruby', 'golang', 'go lang', 'rust', 'kotlin', 'swift', 'flutter', 'django', 'spring', 'aws', 'docker', 'kubernetes', 'mongodb', 'mysql', 'postgres', 'graphql', 'tensorflow', 'pytorch', 'redux'].find((t) => q.includes(` ${t} `))
  const where = other && projects.find((p) => p.stack.some((s) => clean(s).includes(` ${other}`)))
  if (where) return { text: `Yes, Mustafa uses ${where.stack.find((s) => clean(s).includes(` ${other}`))} in ${where.board}.`, go: toProject(where) }
  if (other) return { text: `I don't see ${other} on Mustafa's skill list. The full list is at the skills stop.`, go: { id: 'skills', label: 'Drive to skills' } }
  if (has(q, 'skill', 'stack', 'tech', 'language', 'framework', 'tool'))
    return { text: skills.slice(0, 3).map(([g, s]) => `${g}: ${s.slice(0, 6).join(', ')}.`).join(' '), go: { id: 'skills', label: 'Drive to skills' } }
  if (has(q, 'project', 'portfolio', 'built', 'build', 'made'))
    return { text: `There are ${projects.length}: ${list(projects.map((p) => p.board))}. Ask me about any of them.`, go: { id: 'projects', label: 'Drive to projects' } }
  if (has(q, 'experience', 'job', 'work', 'career', 'meridian', 'company', 'intern', 'year', 'role'))
    return { text: `Over a year of professional experience, all at ${current.org} ${intern.role} from ${intern.when.replace(' – ', ' to ')}, then full-time ${current.role} since May 2026.`, go: { id: 'experience', label: 'Drive to experience' } }
  if (has(q, 'now', 'current', 'next', 'learning')) return { text: `Right now: ${now.join('; ')}.`, go: { id: 'activities', label: 'Drive to activities' } }
  if (has(q, 'where', 'live', 'based', 'location', 'city', 'hyderabad')) return { text: 'Hyderabad, Telangana, India. That is the city you are driving through.', go: { id: 'home', label: 'Back to the Charminar' } }
  if (has(q, 'who', 'what does', 'what do', 'about', 'mustafa', 'yourself', 'introduce')) return { text: `Mustafa is a ${current.role} at Meridian Technology Solutions in Hyderabad, building web applications from the interface to the API, mostly in healthcare. An M.Tech in Computer Science is under way, and AI is where they're heading next.`, go: { id: 'about', label: 'Drive to About' } }
  if (has(q, 'hi ', 'hello', 'hey', 'salaam', 'salam', 'namaste')) return { text: 'Salaam! Ask me about Mustafa\'s work, projects, skills or studies, and I can take you there.' }
  return { text: `I only know what is on this road: Mustafa's work, projects, skills and studies. For anything else, write to ${person.email}.`, go: { id: 'contact', label: 'Drive to contact' } }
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
