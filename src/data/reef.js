import { projects } from './projects.js'

export const colonies = [
  { name: 'Frontend', color: '#e9adff', skills: ['React','Next.js','TypeScript','Tailwind','JavaScript','React Query'], other: 'HTML / CSS' },
  { name: 'Backend', color: '#ffaf87', skills: ['Node.js','Express','REST API'], other: 'Python, C++, Java, debugging' },
  { name: 'Data & cloud', color: '#ffe182', skills: ['MongoDB','Supabase'], other: 'MySQL, AWS, Linux, Docker, Git, CLI, Kubernetes, Firebase, networking and security' },
  { name: 'AI & tools', color: '#7eefff', skills: ['ElevenLabs','AI APIs','Chrome Extension (MV3)','DOM Mutation'] },
]

export function examplesFor(skill) {
  return projects.filter(project => project.technologies.includes(skill))
}
