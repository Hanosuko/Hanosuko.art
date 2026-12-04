<script setup lang="ts">
// Просмотр проекта: десктоп и телефон показывают одну и ту же страницу целиком.
// Экраны переключаются вкладками, стрелками, клавишами ← → и свайпом; внутри кадра страница
// прокручивается, и второй кадр едет следом — на ту же долю страницы.
import { computed, nextTick, ref, watch } from 'vue'
import { ArrowLeft, ArrowRight } from 'lucide-vue-next'
import type { Project } from '@/config/portfolio'

const props = defineProps<{ project: Project }>()

const setIndex = ref(0)
const index = ref(0)
const tabs = ref<HTMLElement | null>(null)
const desktopFrame = ref<HTMLElement | null>(null)
const mobileFrame = ref<HTMLElement | null>(null)

const current = computed(() => props.project.sets[setIndex.value]!)
const screen = computed(() => current.value.screens[index.value]!)
// Один экран и без переключателя — листать нечего, полоса со вкладками и стрелки не нужны
const single = computed(() => props.project.sets.length === 1 && current.value.screens.length === 1)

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
    // Первая часть кадра: остальные подгрузятся сами, когда до них долистают
    new Image().src = item.desktop[0]!
    new Image().src = item.mobile[0]!
  }
}

const onPointerEnter = (event: PointerEvent): void => {
  // Палец касается блока и при обычной прокрутке — на телефоне ждём первого листания
  if (event.pointerType === 'mouse') preload()
}

// Кадры прокручиваются вместе. Чужой scroll от нашей же подстройки пропускаем, иначе кадры дёргают друг друга
let echo: HTMLElement | null = null
const follow = (event: Event): void => {
  const from = event.currentTarget as HTMLElement
  if (echo === from) {
    echo = null
    return
  }
  const to = from === desktopFrame.value ? mobileFrame.value : desktopFrame.value
  const range = from.scrollHeight - from.clientHeight
  if (!to || range <= 0) return
  const top = Math.round((from.scrollTop / range) * (to.scrollHeight - to.clientHeight))
  if (Math.abs(to.scrollTop - top) < 1) return
  echo = to
  to.scrollTop = top
}

watch([setIndex, index], async () => {
  preload()
  await nextTick()
  echo = null
  for (const frame of [desktopFrame.value, mobileFrame.value]) frame?.scrollTo({ top: 0 })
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
          {{ link.label }}
          <!-- Пиксельная ↗ в сетке 6×6: квадратные «пиксели» под Monocraft, без скруглений Lucide -->
          <svg class="pixel-arrow" viewBox="0 0 6 6" width="12" height="12" aria-hidden="true">
            <path d="M2 0h4v2h-1v-1h-3zM5 2h1v2h-1zM4 1h1v1h-1zM3 2h1v1h-1zM2 3h1v1h-1zM1 4h1v1h-1zM0 5h1v1h-1z" />
          </svg>
        </a>
      </div>
    </header>

    <!-- Клавиши ловит весь просмотр: работают и с вкладок, и со стрелок, и после клика по скриншоту -->
    <div
      class="viewer"
      :class="{ single }"
      role="group"
      tabindex="-1"
      :aria-label="`Скриншоты ${project.title}`"
      @keydown.left.exact.prevent="go(-1)"
      @keydown.right.exact.prevent="go(1)"
      @pointerenter="onPointerEnter"
      @focusin.once="preload"
    >
      <div v-if="!single" class="bar">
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

      <template v-if="!single">
        <button type="button" class="arrow prev" aria-label="Предыдущий экран" @click="go(-1)">
          <ArrowLeft :size="18" aria-hidden="true" />
        </button>
        <button type="button" class="arrow next" aria-label="Следующий экран" @click="go(1)">
          <ArrowRight :size="18" aria-hidden="true" />
        </button>
      </template>

      <!-- tabindex: кадр прокручивается и с клавиатуры, стрелками ↑ ↓ -->
      <div
        ref="desktopFrame"
        class="shot desktop"
        tabindex="0"
        :aria-label="`${project.title}, ${screen.title}: десктоп`"
        @scroll.passive="follow"
        @touchstart.passive="onTouchStart"
        @touchend.passive="onTouchEnd"
      >
        <div :key="screen.desktop[0]" class="page">
          <img
            v-for="(part, i) in screen.desktop"
            :key="part"
            :src="part"
            :alt="i === 0 ? `${project.title}, ${screen.title}: страница целиком на десктопе` : ''"
            width="1800"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
      <div
        ref="mobileFrame"
        class="shot mobile"
        tabindex="0"
        :aria-label="`${project.title}, ${screen.title}: телефон`"
        @scroll.passive="follow"
        @touchstart.passive="onTouchStart"
        @touchend.passive="onTouchEnd"
      >
        <div :key="screen.mobile[0]" class="page">
          <img
            v-for="(part, i) in screen.mobile"
            :key="part"
            :src="part"
            :alt="i === 0 ? `${project.title}, ${screen.title}: страница целиком на телефоне` : ''"
            width="520"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
    </div>

    <p class="note">{{ current.note ?? 'Страницы сняты целиком: листай внутри кадра.' }}</p>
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
  gap: 0.5rem;
  /* «д» без хвоста ниже строки — иначе в короткой подписи «Код» буква кажется съехавшей */
  font-family: 'Monocraft Flat De', 'Monocraft', 'Courier New', monospace;
  min-height: 2.75rem;
  padding: 0 1rem;
  border-radius: 0.85rem;
  background: rgba(255, 255, 255, 0.07);
  font-size: 0.8rem;
  transition: background-color 0.2s ease;
}

.pixel-arrow {
  flex: none;
  fill: currentColor;
  shape-rendering: crispEdges;
}

/* Кадры 16:9 и 390:844 (экран телефона). Колонки в той же пропорции, поэтому кадры всегда одной высоты:
   (16 / 9) : (390 / 844) ≈ 3.847 : 1 */
.viewer {
  display: grid;
  grid-template:
    'bar arrows' auto
    'desktop mobile' auto / minmax(0, 3.847fr) minmax(0, 1fr);
  align-items: center;
  gap: 0.75rem 1rem;
  outline: none;
}

.viewer.single {
  grid-template: 'desktop mobile' auto / minmax(0, 3.847fr) minmax(0, 1fr);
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
  overflow: hidden auto;
  background: #0c0c0c;
  /* Тонкая линия по краю: тёмный скриншот не сливается с плиткой */
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.12);
  scrollbar-color: rgba(255, 255, 255, 0.35) transparent;
  scrollbar-width: thin;
}

.desktop {
  grid-area: desktop;
  aspect-ratio: 16 / 9;
  border-radius: 0.85rem;
}

.mobile {
  grid-area: mobile;
  aspect-ratio: 390 / 844;
  border-radius: 1.25rem;
}

.page {
  animation: appear 0.25s ease;
}

/* Части длинного кадра встают встык, без щелей */
.page img {
  display: block;
  width: 100%;
  height: auto;
}

@keyframes appear {
  from {
    opacity: 0;
  }
}

button:focus-visible,
a:focus-visible,
.shot:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

/* Полоса вкладок обрезает всё снаружи, поэтому рамка фокуса — внутрь */
.tabs button:focus-visible {
  outline-offset: -4px;
  border-radius: 0.65rem;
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

  .viewer,
  .viewer.single {
    grid-template: 'bar' auto 'desktop' auto 'mobile' auto / minmax(0, 1fr);
  }

  /* Листается только телефонный кадр, десктоп едет за ним. Иначе на телефоне страница застревает
     в двух кадрах подряд: палец, проводящий мимо них, должен листать саму страницу */
  .desktop {
    overflow-y: hidden;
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
  .page {
    animation: none;
  }

  .project a,
  .project button {
    transition: none;
  }
}
</style>
