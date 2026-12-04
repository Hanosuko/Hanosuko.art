<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { photoSources } from '@/utils/photos'

// Фото в рамке с object-fit: cover. Из уменьшенных копий (srcset) браузер берёт самую лёгкую,
// которой хватит на плотность экрана. Нужная ширина считается по рамке: при cover фото шире рамки,
// если рамка вытянута сильнее самого фото. Пока рамка не измерена, адреса не ставим — иначе
// браузер успел бы начать качать копию под ширину экрана
const props = defineProps<{ src: string }>()

const sources = computed(() => photoSources(props.src))
const img = ref<HTMLImageElement | null>(null)
const width = ref(0)
const loaded = ref(false)

// Плотность экрана выше 2x на фото глазом не видна, а весит копия втрое больше: на таких экранах
// просим у браузера ширину как для 2x
const density = Math.min(1, 2 / (window.devicePixelRatio || 1))

let observer: ResizeObserver | null = null

onMounted(() => {
  if (!sources.value || !img.value) return
  observer = new ResizeObserver(([entry]) => {
    if (!entry) return
    const { width: w, height: h } = entry.contentRect
    const need = Math.ceil((Math.max(w, h * (sources.value?.ratio ?? 1)) * density) / 10) * 10
    // Только растёт: копию поменьше браузер всё равно не возьмёт, раз уже скачал крупнее
    if (need > width.value) width.value = need
  })
  observer.observe(img.value)
})

onBeforeUnmount(() => observer?.disconnect())

const ready = computed(() => !sources.value || width.value > 0)
</script>

<template>
  <img
    ref="img"
    class="responsive-photo"
    :class="{ 'is-loaded': loaded }"
    loading="lazy"
    decoding="async"
    :sizes="ready && sources ? `${width}px` : undefined"
    :srcset="ready ? sources?.srcset : undefined"
    :src="ready ? src : undefined"
    @load="loaded = true"
  />
</template>

<style scoped>
/* Фото проявляется, когда догрузится, а не появляется рывком сверху вниз */
.responsive-photo:not(.is-loaded) {
  opacity: 0;
}

.responsive-photo.is-loaded {
  animation: photo-in 0.35s ease;
}

@keyframes photo-in {
  from {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .responsive-photo.is-loaded {
    animation: none;
  }
}
</style>
