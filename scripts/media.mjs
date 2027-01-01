import { copyFile, mkdir, readdir } from 'node:fs/promises'
import { basename } from 'node:path'
import sharp from 'sharp'

const output = 'src/generated'
await mkdir(output, { recursive: true })

// Keep source artwork intact. Produce only the resolutions used by the UI.
async function encode(file, width, suffix = '') {
  const name = basename(file).replace(/\.[^.]+$/, '')
  await sharp(file)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 85, effort: 4 })
    .toFile(`${output}/${name}${suffix}.webp`)
}

for (const file of await readdir('public')) {
  if (!file.endsWith('.png')) continue
  for (const width of [384, 768]) await encode('public/' + file, width, '-' + width)
}

// Ship the licenses with the two self-hosted font subsets.
await mkdir('static/licenses', { recursive: true })
for (const family of ['playfair-display', 'plus-jakarta-sans']) {
  await copyFile(`node_modules/@fontsource-variable/${family}/LICENSE`, `static/licenses/${family}.txt`)
}

// Use the original shell mark at up to 3x the navbar size.
await sharp('public/icon.svg').resize(108,108,{fit:'contain',background:'#00000000'})
  .png().toFile('static/shell.png')
