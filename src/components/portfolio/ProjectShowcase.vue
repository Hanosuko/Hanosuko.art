<script setup lang="ts">
// Просмотр проекта: десктоп и телефон показывают один и тот же экран и листаются вместе —
// вкладками, стрелками, клавишами ← → и свайпом.
import { computed, nextTick, ref, watch } from 'vue'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-vue-next'
import type { Project } from '@/config/portfolio'

const props = defineProps<{ project: Project }>()

const setIndex = ref(0)
const index = ref(0)
const tabs = ref<HTMLElement | null>(null)

const current = computed(() => props.project.sets[setIndex.value]!)
const screen = computed(() => current.value.screens[index.value]!)

const selectSet = (next: number): void => {
  setIndex.value = next
  index.value = 0
}

const go = (step: number): void => {
  const total = current.value.screens.length
  index.value = (index.value + step + total) % total
}

// Остальные экраны качаются, только когда человек начал смотреть проект: до этого страница лёгкая
const preload = (): void => {
  for (const item of current.value.screens) {
    new Image().src = item.desktop
    new Image().src = item.mobile
  }
}

const onPointerEnter = (event: PointerEvent): void => {
  // Палец касается блока и при обычной прокрутке — на телефоне ждём первого листания
  if (event.pointerType === 'mouse') preload()
}

watch([setIndex, index], async () => {
  preload()
  await nextTick()
  const row = tabs.value
  const tab = row?.querySelector<HTMLElement>('[aria-current="true"]')
  // Не scrollIntoView: он двигает и саму страницу
  if (row && tab) row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2 })
})

let startX = 0
let startY = 0
const onTouchStart = (event: TouchEvent): void => {
  startX = event.touches[0]!.clientX
  startY = event.touches[0]!.clientY
}
const onTouchEnd = (event: TouchEvent): void => {
  const dx = event.changedTouches[0]!.clientX - startX
  const dy = event.changedTouches[0]!.clientY - startY
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1)
}
</script>

<template>
  <article class="project glass-card" :aria-labelledby="`project-${project.id}`">
    <header class="head">
      <div class="about">
        <h3 :id="`project-${project.id}`">{{ project.title }}</h3>
        <p>{{ project.description }}</p>
        <p class="stack">{{ project.stack.join(', ') }}</p>
      </div>
      <div class="links">
        <a v-for="link in project.links" :key="link.url" :href="link.url" target="_blank" rel="noopener noreferrer">
          {{ link.label }} <ArrowUpRight :size="14" aria-hidden="true" />
        </a>
      </div>
    </header>

    <!-- Клавиши ловит весь просмотр: работают и с вкладок, и со стрелок, и после клика по скриншоту -->
    <div
      class="viewer"
      role="group"
      tabindex="-1"
      :aria-label="`Скриншоты ${project.title}`"
      @keydown.left.exact.prevent="go(-1)"
      @keydown.right.exact.prevent="go(1)"
      @pointerenter="onPointerEnter"
      @focusin.once="preload"
    >
      <div class="bar">
        <div v-if="project.sets.length > 1" class="sets">
          <button
            v-for="(set, i) in project.sets"
            :key="set.id"
            type="button"
            :aria-pressed="i === setIndex"
            @click="selectSet(i)"
          >
            {{ set.label }}
          </button>
        </div>
        <div ref="tabs" class="tabs">
          <button
            v-for="(item, i) in current.screens"
            :key="item.title"
            type="button"
            :aria-current="i === index"
            @click="index = i"
          >
            {{ item.title }}
          </button>
        </div>
      </div>

      <button type="button" class="arrow prev" aria-label="Предыдущий экран" @click="go(-1)">
        <ArrowLeft :size="18" aria-hidden="true" />
      </button>
      <button type="button" class="arrow next" aria-label="Следующий экран" @click="go(1)">
        <ArrowRight :size="18" aria-hidden="true" />
      </button>

      <div class="shot desktop" @touchstart.passive="onTouchStart" @touchend.passive="onTouchEnd">
        <Transition name="fade">
          <img
            :key="screen.desktop"
            :src="screen.desktop"
            :alt="`${project.title}, ${screen.title}: десктоп`"
            width="1800"
            height="1125"
            loading="lazy"
            decoding="async"
          />
        </Transition>
      </div>
      <div class="shot mobile" @touchstart.passive="onTouchStart" @touchend.passive="onTouchEnd">
        <Transition name="fade">
          <img
            :key="screen.mobile"
            :src="screen.mobile"
            :alt="`${project.title}, ${screen.title}: телефон`"
            width="640"
            height="1385"
            loading="lazy"
            decoding="async"
          />
        </Transition>
      </div>
    </div>

    <p v-if="current.note" class="note">{{ current.note }}</p>
  </article>
</template>

<style scoped>
.project {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  min-width: 0;
  padding: 1.25rem;
  border-radius: 1.5rem;
}

.head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem 2rem;
}

.about {
  display: grid;
  flex: 1 1 24rem;
  gap: 0.5rem;
  min-width: 0;
}

h3,
p {
  margin: 0;
}

h3 {
  font-size: 1.35rem;
  font-weight: 700;
  line-height: 1.2;
}

p {
  font-size: 0.9rem;
  line-height: 1.6;
  text-wrap: pretty;
}

.stack,
.note {
  color: var(--color-text-muted);
  font-size: 0.78rem;
}

.links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.links a {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.75rem;
  padding: 0 1rem;
  border-radius: 0.85rem;
  background: rgba(255, 255, 255, 0.07);
  font-size: 0.8rem;
  transition: background-color 0.2s ease;
}

/* Колонки в пропорциях скриншотов (1800×1125 и 640×1385), поэтому кадры всегда одной высоты */
.viewer {
  display: grid;
  grid-template:
    'bar arrows' auto
    'desktop mobile' auto / minmax(0, 3.4625fr) minmax(0, 1fr);
  align-items: center;
  gap: 0.75rem 1rem;
  outline: none;
}

.bar {
  grid-area: bar;
  display: flex;
  align-items: center;
  gap: 0.5rem 1.25rem;
  min-width: 0;
}

.sets {
  display: flex;
  flex: none;
  padding: 0.25rem;
  border-radius: 0.85rem;
  background: var(--color-background);
}

.sets button,
.tabs button,
.arrow {
  border: 0;
  background: none;
  color: var(--color-text-muted);
  font-size: 0.8rem;
  cursor: pointer;
  transition:
    color 0.2s ease,
    background-color 0.2s ease;
}

.sets button {
  flex: 1;
  min-height: 2.25rem;
  padding: 0 1rem;
  border-radius: 0.65rem;
}

.sets button[aria-pressed='true'] {
  background: #333;
  color: var(--color-text);
}

.tabs {
  position: relative;
  display: flex;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
}

.tabs::-webkit-scrollbar {
  display: none;
}

.tabs button {
  flex: none;
  min-height: 2.75rem;
  padding: 0 0.75rem;
}

.tabs button[aria-current='true'] {
  color: var(--color-text);
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 0.5rem;
}

.arrow {
  grid-area: arrows;
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 0.85rem;
  background: rgba(255, 255, 255, 0.07);
  color: var(--color-text);
}

.next {
  justify-self: end;
}

.shot {
  position: relative;
  overflow: hidden;
  background: #0c0c0c;
}

/* Тонкая линия поверх кадра: тёмный скриншот не сливается с плиткой */
.shot::after {
  content: '';
  position: absolute;
  inset: 0;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: inherit;
  pointer-events: none;
}

.desktop {
  grid-area: desktop;
  aspect-ratio: 1800 / 1125;
  border-radius: 0.85rem;
}

.mobile {
  grid-area: mobile;
  aspect-ratio: 640 / 1385;
  border-radius: 1.25rem;
}

.shot img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

button:focus-visible,
a:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

/* Полоса вкладок обрезает всё снаружи, поэтому рамка фокуса — внутрь */
.tabs button:focus-visible {
  outline-offset: -4px;
  border-radius: 0.65rem;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (hover: hover) {
  .sets button:hover,
  .tabs button:hover {
    color: var(--color-text);
  }

  .links a:hover,
  .arrow:hover {
    background: rgba(255, 255, 255, 0.14);
  }
}

@media (min-width: 641px) {
  /* Без переключателя «Сайт / Админка» первая вкладка встаёт ровно по краю кадра */
  .tabs:first-child {
    margin-left: -0.75rem;
  }
}

@media (max-width: 900px) {
  .head {
    flex-direction: column;
  }

  .about {
    flex: none;
  }
}

/* Телефон: кадр телефона под десктопным, стрелки по бокам от него — под большими пальцами */
@media (max-width: 640px) {
  .project {
    padding: 1rem;
  }

  .viewer {
    grid-template: 'bar' auto 'desktop' auto 'mobile' auto / minmax(0, 1fr);
  }

  .bar {
    flex-direction: column;
    align-items: stretch;
  }

  .sets button {
    min-height: 2.5rem;
  }

  .tabs button {
    flex: 1 0 auto;
    padding: 0 0.5rem;
  }

  .arrow {
    grid-area: mobile;
  }

  .mobile {
    justify-self: center;
    width: 54%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .fade-enter-active,
  .fade-leave-active,
  .project a,
  .project button {
    transition: none;
  }
}
</style>
