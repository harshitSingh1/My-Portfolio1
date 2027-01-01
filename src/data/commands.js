import { projects } from './projects.js'

export const certificates = [
  'Working as a Software Engineer at a Start Up Job Simulation · Forage · Jul 2026',
  'Deloitte Cyber Job Simulation · Forage · Apr 2026',
  'Certified System Administrator · ServiceNow · Apr 2025',
  'Certified Application Developer · ServiceNow · Apr 2025',
  'Skyscanner Front-End Software Engineering Job Simulation · Forage · Feb 2025',
]
export const socials = [
  ['Email', 'mailto:sharshitsingh007@gmail.com'],
  ['GitHub', 'https://github.com/harshitSingh1'],
  ['LinkedIn', 'https://linkedin.com/in/harshit-singh-06834221b'],
]
const info = {
  intro: ['Harshit Singh · Software engineer', 'B.Tech in Computer Science and Engineering, Cybersecurity · Bennett University · 2025 · CGPA 9.34', 'I build full-stack applications with a focus on AI, networking and security.'],
  achievements: ['9 hackathon wins · 20+ projects', 'DevTrack open source contributor · 5,291 Vitest tests passed', 'TCS iON NQT-IT · 600/600 each in programming and reasoning', '5 stars in C++ on HackerRank', '1,000+ problems solved on LeetCode and CodeChef'],
  certificates: [...certificates.map((item,i) => (i+1)+'. '+item), 'Try “view cert 1”.'],
  projects: [...projects.map((p,i) => (i+1)+'. '+p.title+' · '+p.summary), 'Try “view project 1”.'],
  contact: ['sharshitsingh007@gmail.com', '+91 6394441778'],
}
export const experiments = {
  'weather storm':'Storm currents for 12 seconds.',
  feed:'A shower of food for the school.',
  whale:'A whale is passing through.',
  'lights off':'Deep-sea lighting for 12 seconds.',
  matrix:'Code rain for 12 seconds.',
  'gravity 0':'The lab instruments are floating.',
  party:'Bioluminescence at full spectrum.',
  'subo sleep':'SUBO is off duty.',
  'subo dance':'SUBO is dancing.',
  coffee:'SUBO has discovered espresso.',
  reset:'Ocean restored.',
}
export const commands = ['help', 'resume', ...Object.keys(info), 'skills', 'view project ', 'view cert ', 'clear', ...Object.keys(experiments), 'sudo hire harshit', 'git log']

export function respond(raw) {
  const command = raw.trim().toLowerCase().replace(/\s+/g, ' ')
  if (Object.hasOwn(experiments,command)) return {lines:[experiments[command]],effect:command}
  if (command === 'git log') return {
    lines:['Digital Ocean · development log','6f7693c  Added marine life and weather','b38f5e6  Gave SUBO a personality','390e621  Built the interactive surface','20da0b1  Taught fish to swim against currents'],
    links:[['Browse history','https://github.com/harshitSingh1/My-Portfolio1/commits/feature/digital-ocean/']],
  }
  if (command === 'sudo hire harshit') return {
    lines:['Checking credentials… 9 hackathon wins.','Running culture fit… SUBO approves.','One dependency missing: an interview.'],
    links:[['Schedule a conversation','mailto:sharshitsingh007@gmail.com?subject=Interview%20invitation'],['Review résumé','./Harshit-Singh-Resume.pdf']],
  }
  if (command === 'resume' || command === 'résumé') return {lines:['Harshit Singh · Software Engineer'],links:[['Recruiter mode','./recruiter.html'],['Résumé PDF','./Harshit-Singh-Resume.pdf']]}
  if (command === 'nautilus') return {lines:['Hidden log 01 · Nautilus','SUBO found a spiral shell. Inside is a tiny note. Try “abyss”.']}
  if (command === 'abyss') return {lines:['Hidden log 02 · 4,000 m','A bottle rises from the seabed. The message inside reads “What would you build if you could breathe underwater?”'],links:[['Send an answer','#contact']]}
  if (command === 'clear') return null
  if (command === 'help') return {lines:['Available commands:', 'intro · projects · skills · achievements · certificates · contact · resume · clear', 'view project <number> · view cert <number>', 'Lab: '+Object.keys(experiments).join(' · '),'git log · sudo hire harshit','↑ ↓ history · Tab completes a unique command · Esc closes']}
  if (command === 'achievements') return {lines:info.achievements,links:[['Explore achievements','#achievements']]}
  if (Object.hasOwn(info,command)) return {lines:info[command], links:command === 'contact' ? socials : []}
  if (command === 'skills') return {lines:[...new Set(projects.flatMap(p => p.technologies))],links:[['Explore the reef','#skills']]}
  const match = command.match(/^view (project|cert) ([1-9]\d*)$/)
  if (match) {
    const i = Number(match[2])-1
    if (match[1] === 'cert' && certificates[i]) return {lines:[certificates[i]]}
    const p = projects[i]
    if (match[1] === 'project' && p) return {
      lines:[p.title, p.description, p.technologies.join(' · ')],
      links:p.links.map(link => [link.text,link.url]),
    }
  }
  return {lines:['No match. Type “help” or pick a command above.']}
}
