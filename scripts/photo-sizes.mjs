// Уменьшенные копии фото из src/assets/photos/ для плиток галереи и сетапа. Плитки шириной
// в пару сотен пикселей, а исходники — по 1440 px: браузер берёт из srcset самую лёгкую копию,
// которой хватит на плотность экрана, а исходник грузится только в просмотре на весь экран.
//
//   npm run photos                         — сделать недостающие копии, убрать устаревшие
//                                            (сам запускается перед dev и build)
//   node scripts/photo-sizes.mjs --check   — только проверить, ничего не пережимая
//
// Копия называется <фото>.<хэш исходника>.<ширина>x<высота исходника>.<ширина копии>w.webp и лежит
// в src/assets/photos/sizes/. Размер исходника нужен сайту: исходник встаёт в srcset самой крупной
// копией, а по пропорциям рамка просмотра знает форму фото до загрузки. По хэшу видно, что исходник
// заменили: копии старого фото удаляются, и плитка берёт исходник, пока копии не пересобраны.
// Нужен cwebp: brew install webp

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const photosDir = path.join(root, 'src/assets/photos')
const sizesDir = path.join(photosDir, 'sizes')
const WIDTHS = [480, 960, 1440]
const SOURCE = /\.(jpe?g|png|webp)$/i
const COPY = /^(.+)\.([0-9a-f]{8})\.(\d+)x(\d+)\.(\d+)w\.webp$/

const checkOnly = process.argv.includes('--check')

const hasCwebp = (() => {
  try {
    execFileSync('cwebp', ['-version'], { stdio: 'ignore' })
    return true
  } catch {
    return false
  }
})()

// Размер исходника: cwebp печатает его при пережатии, но проще прочитать заголовок самим
const dimensions = (file) => {
  const data = readFileSync(file)
  if (data.toString('latin1', 0, 4) === 'RIFF') {
    const chunk = data.toString('latin1', 12, 16)
    if (chunk === 'VP8X') return { width: data.readUIntLE(24, 3) + 1, height: data.readUIntLE(27, 3) + 1 }
    if (chunk === 'VP8L') {
      const bits = data.readUInt32LE(21)
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 }
    }
    if (chunk === 'VP8 ') return { width: data.readUInt16LE(26) & 0x3fff, height: data.readUInt16LE(28) & 0x3fff }
  }
  if (data.readUInt32BE(0) === 0x89504e47) return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) }
  if (data[0] === 0xff && data[1] === 0xd8) {
    for (let offset = 2; offset < data.length; ) {
      const marker = data[offset + 1]
      const length = data.readUInt16BE(offset + 2)
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { width: data.readUInt16BE(offset + 7), height: data.readUInt16BE(offset + 5) }
      }
      offset += length + 2
    }
  }
  throw new Error(`Не прочитать размер: ${path.relative(root, file)}`)
}

const sources = readdirSync(photosDir).filter((name) => SOURCE.test(name))
const copies = existsSync(sizesDir) ? readdirSync(sizesDir).filter((name) => COPY.test(name)) : []

let missing = 0
let removed = 0
let made = 0

const wanted = new Set()

for (const name of sources) {
  const file = path.join(photosDir, name)
  const stem = name.replace(SOURCE, '')
  const hash = createHash('sha1').update(readFileSync(file)).digest('hex').slice(0, 8)
  const { width, height } = dimensions(file)

  // Только копии уже исходника: сам исходник — самый крупный вариант
  for (const w of WIDTHS.filter((w) => w < width)) {
    const copy = `${stem}.${hash}.${width}x${height}.${w}w.webp`
    wanted.add(copy)
    if (copies.includes(copy)) continue
    if (checkOnly || !hasCwebp) {
      missing++
      continue
    }
    mkdirSync(sizesDir, { recursive: true })
    execFileSync('cwebp', ['-q', '80', '-m', '6', '-metadata', 'none', '-resize', String(w), '0', file, '-o', path.join(sizesDir, copy)], {
      stdio: 'ignore',
    })
    made++
  }
}

// Копии заменённых и удалённых фото: со старой картинкой в плитке хуже, чем с тяжёлым исходником.
// Удаляются и при --check — иначе сборка показала бы старое фото
for (const copy of copies) {
  if (wanted.has(copy)) continue
  rmSync(path.join(sizesDir, copy))
  removed++
}

if (made) console.log(`photo-sizes: сделано копий — ${made}`)
if (removed) console.log(`photo-sizes: удалено устаревших копий — ${removed}`)
if (missing) {
  console.warn(
    `photo-sizes: не хватает копий — ${missing}, плитки возьмут исходники. ` +
      (hasCwebp ? 'Запусти: npm run photos' : 'Поставь cwebp (brew install webp) и запусти: npm run photos'),
  )
}
