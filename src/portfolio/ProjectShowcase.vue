<script setup lang="ts">
// Просмотр проекта: браузер и телефон показывают один и тот же экран и листаются вместе —
// стрелками, вкладками под рамками, клавишами ← → и свайпом.
import { computed, nextTick, ref, watch } from 'vue'
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-vue-next'
import type { Project } from '@/config/portfolio'

const props = defineProps<{ project: Project; eager?: boolean }>()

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

// Соседний экран качается заранее, но только после первого действия: до него страница лёгкая
watch([setIndex, index], async () => {
  const list = current.value.screens
  for (const step of [1, -1]) {
    const near = list[(index.value + step + list.length) % list.length]!
    new Image().src = near.desktop
    new Image().src = near.mobile
  }
  await nextTick()
  const row = tabs.value
  const tab = row?.querySelector<HTMLElement>('[aria-current="true"]')
  // Не scrollIntoView: он двигает и саму страницу
  if (row && tab) row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' })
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
      <div>
        <h3 :id="`project-${project.id}`" class="title">{{ project.title }}</h3>
        <p class="role">{{ project.role }}</p>
      </div>
      <a class="open" :href="project.url" target="_blank" rel="noopener noreferrer">
        Открыть сайт <ExternalLink :size="15" aria-hidden="true" />
      </a>
    </header>

    <p class="description">{{ project.description }}</p>
    <ul class="stack" aria-label="Стек проекта">
      <li v-for="item in project.stack" :key="item">{{ item }}</li>
    </ul>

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

    <div
      class="viewer"
      role="group"
      tabindex="0"
      :aria-label="`Скриншоты ${project.title}, листаются стрелками`"
      @keydown.left.prevent="go(-1)"
      @keydown.right.prevent="go(1)"
      @touchstart.passive="onTouchStart"
      @touchend.passive="onTouchEnd"
    >
      <figure class="browser">
        <div class="bar" aria-hidden="true">
          <i /><i /><i />
          <span>{{ current.address }}</span>
        </div>
        <div class="browser-screen">
          <Transition name="fade">
            <img
              :key="screen.desktop"
              :src="screen.desktop"
              :alt="`${project.title}, ${screen.title}: десктоп`"
              width="1800"
              height="1125"
              :loading="eager ? 'eager' : 'lazy'"
              decoding="async"
            />
          </Transition>
        </div>
      </figure>
      <figure class="phone">
        <div class="phone-screen">
          <Transition name="fade">
            <img
              :key="screen.mobile"
              :src="screen.mobile"
              :alt="`${project.title}, ${screen.title}: телефон`"
              width="640"
              height="1385"
              :loading="eager ? 'eager' : 'lazy'"
              decoding="async"
            />
          </Transition>
        </div>
      </figure>
    </div>

    <div class="controls">
      <button type="button" class="arrow" aria-label="Предыдущий экран" @click="go(-1)">
        <ArrowLeft :size="18" aria-hidden="true" />
      </button>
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
      <button type="button" class="arrow" aria-label="Следующий экран" @click="go(1)">
        <ArrowRight :size="18" aria-hidden="true" />
      </button>
    </div>
    <p v-if="current.note" class="note">{{ current.note }}</p>
  </article>
</template>

<style scoped>
.project {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: clamp(1rem, 3vw, 2rem);
  border-radius: 1.5rem;
  min-width: 0;
}

.head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem 1rem;
}

.title {
  margin: 0;
  font-size: clamp(1.4rem, 3vw, 2rem);
  font-weight: 700;
  line-height: 1.2;
}

.role,
.description,
.note {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.85rem;
  line-height: 1.6;
}

.role {
  margin-top: 0.3rem;
}

.description {
  max-width: 46rem;
  color: var(--color-text);
  font-size: 0.95rem;
}

.open {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.75rem;
  padding: 0 1rem;
  border-radius: 0.75rem;
  background: var(--color-text);
  color: var(--color-background);
  font-size: 0.85rem;
  font-weight: 700;
}

.stack {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--color-text-muted);
  font-size: 0.8rem;
}

.sets {
  display: flex;
  gap: 0.25rem;
  width: fit-content;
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
  cursor: pointer;
  min-height: 2.5rem;
  border-radius: 0.65rem;
  font-size: 0.8rem;
  transition:
    color 0.2s ease,
    background-color 0.2s ease;
}

.sets button {
  padding: 0 1.1rem;
}

.sets button[aria-pressed='true'],
.tabs button[aria-current='true'] {
  background: #333;
  color: var(--color-text);
}

/* Рамки рядом и почти одной высоты: ни один кадр не закрывает другой */
.viewer {
  display: grid;
  grid-template-columns: minmax(0, 3.35fr) minmax(0, 1fr);
  align-items: center;
  gap: clamp(0.75rem, 2vw, 1.5rem);
  border-radius: 1rem;
}

.viewer:focus-visible,
button:focus-visible,
.open:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 3px;
}

figure {
  margin: 0;
}

.browser {
  overflow: hidden;
  border: 1px solid #3a3a3a;
  border-radius: 0.9rem;
  background: #1e1e1e;
}

.bar {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  height: 2.2rem;
  padding: 0 0.9rem;
}

.bar i {
  width: 0.6rem;
  height: 0.6rem;
  border-radius: 50%;
  background: #4a4a4a;
}

.bar span {
  margin-left: 0.75rem;
  color: var(--color-text-muted);
  font-size: 0.72rem;
}

.browser-screen,
.phone-screen {
  position: relative;
  overflow: hidden;
  background: #0c0c0c;
}

.browser-screen {
  aspect-ratio: 1800 / 1125;
}

.phone {
  padding: 0.4rem;
  border: 1px solid #4a4a4a;
  border-radius: 1.6rem;
  background: #111;
}

.phone-screen {
  aspect-ratio: 640 / 1385;
  border-radius: 1.2rem;
}

.browser-screen img,
.phone-screen img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.controls {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.arrow {
  display: grid;
  place-items: center;
  flex: none;
  width: 2.75rem;
  min-height: 2.75rem;
  background: #2a2a2a;
  color: var(--color-text);
}

.tabs {
  position: relative;
  display: flex;
  flex: 1;
  gap: 0.25rem;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
}

.tabs::-webkit-scrollbar {
  display: none;
}

.tabs button {
  flex: none;
  padding: 0 0.9rem;
}

.tabs button:first-child {
  margin-left: auto;
}

.tabs button:last-child {
  margin-right: auto;
}

@media (hover: hover) {
  .sets button:hover,
  .tabs button:hover {
    color: var(--color-text);
  }

  .arrow:hover {
    background: #3a3a3a;
  }
}

/* На узком экране телефон встаёт под браузер и становится крупнее, чтобы его можно было прочитать */
@media (max-width: 640px) {
  .viewer {
    grid-template-columns: minmax(0, 1fr);
  }

  .phone {
    width: 64%;
    margin: 0 auto;
  }

  .bar {
    height: 1.7rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .fade-enter-active,
  .fade-leave-active {
    transition: none;
  }
}
</style>
