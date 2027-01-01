import { projects } from './projects.js'

export const colonies = [
  { name: 'Frontend', color: '#e9adff', skills: ['React','Next.js','TypeScript','Tailwind','JavaScript','React Query','Zustand'], other: 'HTML, CSS, AngularJS and Radix UI' },
  { name: 'Backend', color: '#ffaf87', skills: ['Node.js','Express','REST API'], other: 'Python, C++, Java, SQL, FastAPI and GraphQL' },
  { name: 'Data & cloud', color: '#ffe182', skills: ['MongoDB','Supabase','PostgreSQL','Firestore','Cloudflare Workers'], other: 'MySQL, AWS, Linux, Docker, Git, CLI, CI/CD, networking and security' },
  { name: 'AI & tools', color: '#7eefff', skills: ['ElevenLabs','AI APIs','Chrome Extension (MV3)','DOM Mutation'], other: 'Gemini, MCP, Zod, Vitest and Playwright' },
]

export function examplesFor(skill) {
  return projects.filter(project => project.technologies.includes(skill))
}

export const additional = [[],['Python','C++'],['AWS','Git'],[]]

export function relatedTo(skill) {
  const matches=examplesFor(skill)
  return new Set(matches.flatMap(project=>project.technologies).filter(name=>name!==skill))
}
