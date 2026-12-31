import { copyFile, mkdir, readdir } from 'node:fs/promises'
import { basename } from 'node:path'
import sharp from 'sharp'

const output = 'src/generated'
await mkdir(output, { recursive: true })

// Keep source artwork intact. Produce only the resolutions used by the UI.
async function encode(file, width, suffix = '') {
  const animated = file.endsWith('.gif')
  const name = basename(file).replace(/\.[^.]+$/, '')
  await sharp(file, { animated })
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: animated ? 76 : 85, effort: 4 })
    .toFile(`${output}/${name}${suffix}.webp`)
}

for (const file of await readdir('public')) {
  if (!file.endsWith('.png')) continue
  for (const width of [384, 768]) await encode('public/' + file, width, '-' + width)
}

const widths = {
  'rock-plant1.gif': 400, 'rock-plant4.png': 500, 'rock-plant5.png': 600,
  'plant2.gif': 200, 'plants3.png': 300, 'treasure.gif': 160,
  'crab1.gif': 160, 'starfish1.gif': 140, 'fish1.gif': 200, 'octopus.png': 240,
}
for (const [file, width] of Object.entries(widths)) {
  const source = 'src/assets/images/' + file
  await encode(source, width)
  if (file.endsWith('.gif')) {
    await sharp(source, {pages:1}).resize({width,withoutEnlargement:true}).webp()
      .toFile(output+'/'+basename(file,'.gif')+'-still.webp')
  }
}

// Ship the licenses with the two self-hosted font subsets.
await mkdir('static/licenses', { recursive: true })
for (const family of ['playfair-display', 'plus-jakarta-sans']) {
  await copyFile(`node_modules/@fontsource-variable/${family}/LICENSE`, `static/licenses/${family}.txt`)
}

// Use the original shell mark at up to 3x the navbar size.
await sharp('public/icon.svg').resize(108,108,{fit:'contain',background:'#00000000'})
  .png().toFile('static/shell.png')
