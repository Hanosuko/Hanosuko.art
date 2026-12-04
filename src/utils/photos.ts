// Фото из src/assets/photos/ и их уменьшенные копии из src/assets/photos/sizes/
// (делает scripts/photo-sizes.mjs, см. README, раздел «Фото»)

const photoAssets = import.meta.glob('/src/assets/photos/*.{avif,gif,jpeg,jpg,png,webp}', {
  eager: true,
  import: 'default',
  query: '?url',
}) as Record<string, string>

const copyAssets = import.meta.glob('/src/assets/photos/sizes/*.webp', {
  eager: true,
  import: 'default',
  query: '?url',
}) as Record<string, string>

// Адрес фото по имени файла: из src/assets/photos/ (с хэшем, кэшируется на год),
// а если там нет — из public/photos/
export const photoUrl = (filename: string): string =>
  photoAssets[`/src/assets/photos/${filename}`] ?? `/photos/${filename}`

export interface PhotoSources {
  // Копии и исходник для srcset
  srcset: string
  // Ширина / высота: рамка встаёт по пропорциям ещё до загрузки
  ratio: number
}

// <фото>.<хэш>.<ширина>x<высота исходника>.<ширина копии>w.webp
const COPY = /\/([^/]+)\.[0-9a-f]{8}\.(\d+)x(\d+)\.(\d+)w\.webp$/

const copies = new Map<string, { width: number; height: number; list: string[] }>()
for (const [path, url] of Object.entries(copyAssets)) {
  const match = COPY.exec(path)
  if (!match) continue
  const [, stem, width, height, copyWidth] = match as unknown as [string, string, string, string, string]
  const entry = copies.get(stem) ?? { width: Number(width), height: Number(height), list: [] }
  entry.list.push(`${url} ${copyWidth}w`)
  copies.set(stem, entry)
}

const sources = new Map<string, PhotoSources>()
for (const [path, url] of Object.entries(photoAssets)) {
  if (!/\.(jpe?g|png|webp)$/i.test(path)) continue
  const stem = path.slice(path.lastIndexOf('/') + 1).replace(/\.[^.]+$/, '')
  const entry = copies.get(stem)
  if (!entry) continue
  sources.set(url, {
    srcset: [...entry.list, `${url} ${entry.width}w`].join(', '),
    ratio: entry.width / entry.height,
  })
}

// Копии фото по его адресу; null — копий нет (GIF, фото из public/ или скрипт ещё не запускали)
export const photoSources = (src: string): PhotoSources | null => sources.get(src) ?? null
