// Пережимает анимированный PNG (APNG) в анимированный AVIF — эффекты профиля и украшения Discord
// весят мегабайты, в AVIF они легче в разы. Длительность каждого кадра сохраняется.
//
//   node scripts/apng-to-avif.mjs <вход.png> <выход.avif> [качество 0–100, по умолчанию 50] [ширина]
//
// Нужны ffmpeg и avifenc: brew install ffmpeg libavif

import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

const [input, output, quality = '50', width] = process.argv.slice(2)
if (!input || !output) {
  console.error('node scripts/apng-to-avif.mjs <вход.png> <выход.avif> [качество] [ширина]')
  process.exit(1)
}

// Длительности кадров лежат в чанках fcTL: числитель и знаменатель доли секунды
const frameDelays = (file) => {
  const data = readFileSync(file)
  const delays = []
  for (let offset = 8; offset < data.length; ) {
    const length = data.readUInt32BE(offset)
    if (data.toString('latin1', offset + 4, offset + 8) === 'fcTL') {
      delays.push({ num: data.readUInt16BE(offset + 28), den: data.readUInt16BE(offset + 30) || 100 })
    }
    offset += length + 12
  }
  return delays
}

const gcd = (a, b) => (b ? gcd(b, a % b) : a)
const delays = frameDelays(input)
if (!delays.length) throw new Error(`${input} — не анимированный PNG`)
// Общий знаменатель всех кадров: длительности остаются точными, без округления до миллисекунд
const timescale = delays.reduce((scale, { num, den }) => {
  const part = den / (gcd(num, den) || 1)
  return (scale * part) / gcd(scale, part)
}, 1)

const dir = mkdtempSync(path.join(tmpdir(), 'apng-'))
try {
  const scale = width ? ['-vf', `scale=${width}:-2:flags=lanczos`] : []
  execFileSync('ffmpeg', ['-v', 'error', '-f', 'apng', '-i', input, ...scale, '-fps_mode', 'passthrough', '-pix_fmt', 'rgba', path.join(dir, '%04d.png')])
  const frames = readdirSync(dir).sort()
  if (frames.length !== delays.length) throw new Error(`кадров ${frames.length}, а длительностей ${delays.length}`)
  execFileSync('avifenc', [
    '-q', quality, '--qalpha', quality, '-s', '4', '-j', 'all', '--timescale', String(timescale), '-o', output,
    ...frames.flatMap((name, i) => ['--duration', String((delays[i].num * timescale) / delays[i].den), path.join(dir, name)]),
  ])
} finally {
  rmSync(dir, { recursive: true, force: true })
}

const kb = (file) => `${Math.round(statSync(file).size / 1024)} КБ`
console.log(`${output}: ${kb(input)} → ${kb(output)}`)
