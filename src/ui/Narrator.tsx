import { projects, say } from '../content'
import { boardSide } from '../world/route'
import { chatOpen, driving, passing, playing, useStore } from '../state/journey'

const panelOnRight = new Set(['job-fulltime', 'job-intern', 'timeline', 'skills-frontend', 'skills-backend', 'skills-ai', 'skills-tools', 'education', 'certifications', 'now', ...projects.filter((p) => boardSide(p.id) < 0).map((p) => p.id)])
const noPanel = new Set(['bridge', 'projects-title', 'skills-title'])

/** One line about wherever the auto is, on the side of the screen the page text leaves free. */
export function Narrator() {
  const id = useStore(passing)
  const free = useStore(driving)
  const film = useStore(playing)
  const chat = useStore(chatOpen)
  if (!say[id] || chat || (id === 'home' && !film && !free)) return null
  const place = free ? 'free' : noPanel.has(id) ? 'middle' : panelOnRight.has(id) ? 'left' : 'right'
  // Screen readers get the same line inside the page itself.
  return <p key={`${id}${place}`} className={`caption ${place}`} aria-hidden="true">{say[id]}</p>
}
