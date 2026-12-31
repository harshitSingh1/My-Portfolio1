export const echoes = {
  home: 'A brass key turns in the sand. Its tag reads “nautilus”. Try it in the terminal.',
  about: 'A turtle drifts past with a tiny paper airplane tucked under its shell.',
  skills: 'A cleaner shrimp is debugging the reef. One bug remains.',
  experience: 'A jellyfish flashes three dots, three dashes, three dots. SUBO flashes back.',
  projects: 'Eight illuminated windows. Someone is still coding in the sunken city.',
  achievements: 'A comb jelly splits the beam into a ribbon of rainbows.',
  contact: 'A sealed bottle rests by the dome. Its label reads “abyss”. Try it in the terminal.',
}

export function scan(previous, id) {
  const found = previous.found.includes(id) ? previous.found : [...previous.found,id]
  return { found, id, pulse:previous.pulse+1 }
}
