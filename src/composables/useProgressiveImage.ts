import { computed, ref, watch } from 'vue'
import { pickAnimated } from '@/utils/avifAlpha'

export interface ProgressiveSource {
  static: string
  animated: string | null
  // Замена animated для браузеров без прозрачности в анимированном AVIF
  animatedFallback?: string
}

// Сначала лёгкая статичная картинка, анимированная подменяет её, когда догрузится.
// При prefers-reduced-motion анимация не грузится вовсе.
export function useProgressiveImage(source: () => ProgressiveSource | null) {
  const animatedReady = ref<string | null>(null)
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // Следим за адресом, а не за объектом: обновление статуса Discord создаёт новый объект
  // с теми же картинками, и анимация каждый раз сбрасывалась бы на статичный кадр
  watch(
    () => source()?.animated,
    (target) => {
      animatedReady.value = null
      if (!target || reduceMotion) return
      void pickAnimated({ src: target, fallbackSrc: source()?.animatedFallback }).then((url) => {
        const image = new Image()
        image.onload = () => {
          if (source()?.animated === target) animatedReady.value = url
        }
        image.src = url
      })
    },
    { immediate: true },
  )

  return computed(() => animatedReady.value ?? source()?.static ?? null)
}
