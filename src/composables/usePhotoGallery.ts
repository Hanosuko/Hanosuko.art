import { computed, nextTick, ref, watch, type ComponentPublicInstance } from 'vue'
import type { GalleryPhoto } from '@/types/profile'

// Общая логика плиток с фото и просмотра на весь экран: пропуск фото без файла, пропорции,
// открытое фото и «поднятая» плитка, откуда фото вылетает и куда возвращается
export const usePhotoGallery = (source: GalleryPhoto[]) => {
  // Фото, которое не загрузилось (файла нет), убираем — раскладка перестраивается под оставшиеся
  const missing = ref(new Set<string>())
  const photos = computed(() => source.filter((photo) => !missing.value.has(photo.src)))

  const dropPhoto = (src: string): void => {
    missing.value = new Set(missing.value).add(src)
  }

  // Пропорции фото: просмотр ставит по ним рамку ещё до того, как картинка отрисуется
  const ratios = ref<Record<string, number>>({})

  const onThumbLoad = (src: string, event: Event): void => {
    const { naturalWidth, naturalHeight } = event.target as HTMLImageElement
    if (naturalWidth && naturalHeight) ratios.value = { ...ratios.value, [src]: naturalWidth / naturalHeight }
  }

  // Открытое в просмотре фото. Его плитка прячется, пока фото не долетит обратно, — будто фото
  // поднялось с плашки, а не скопировалось
  const viewing = ref<number | null>(null)
  const lifted = ref<number | null>(null)

  watch(viewing, (index) => {
    if (index !== null) lifted.value = index
  })

  const cells: (HTMLElement | null)[] = []

  const setCell = (el: Element | ComponentPublicInstance | null, index: number): void => {
    cells[index] = el instanceof HTMLElement ? el : null
  }

  // Где плитка на экране: фото вылетает из неё и возвращается в неё. Размер — по картинке внутри рамки.
  // src — уже скачанная копия из плитки: просмотр показывает её, пока грузится исходник
  const thumb = (index: number): { rect: DOMRect; radius: number; src: string } | null => {
    const cell = cells[index]
    const img = cell?.querySelector('img')
    if (!cell || !img) return null
    const radius = parseFloat(getComputedStyle(cell).borderTopLeftRadius) - cell.clientLeft
    return { rect: img.getBoundingClientRect(), radius: Math.max(radius, 0), src: img.complete ? img.currentSrc : '' }
  }

  // Фокус возвращается на плитку фото, на котором закрыли, — с клавиатуры можно листать дальше.
  // Ждём перерисовки: скрытую плитку браузер сфокусировать не даст
  const onClosed = (index: number): void => {
    lifted.value = null
    void nextTick(() => cells[index]?.focus({ preventScroll: true }))
  }

  return { photos, dropPhoto, ratios, onThumbLoad, viewing, lifted, setCell, thumb, onClosed }
}
