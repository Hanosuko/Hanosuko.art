<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { profile } from '@/config/profile'
import { usePhotoGallery } from '@/composables/usePhotoGallery'
import PhotoLightbox from '@/components/PhotoLightbox.vue'
import ResponsivePhoto from '@/components/ResponsivePhoto.vue'

// notched — справа сверху в карточке вырез под сетап: карточка идёт вниз по левой колонке
// и под сетапом заворачивает вправо, получается буква «L» со скруглённым внутренним углом
const props = withDefaults(defineProps<{ notched?: boolean }>(), { notched: false })

const gallery = profile.gallery

// Верхние фото и фото нижней полосы листаются в просмотре одним списком
const topSource = new Set(gallery.photos)
const { photos, dropPhoto, ratios, onThumbLoad, viewing, lifted, setCell, thumb, onClosed } =
  usePhotoGallery([...gallery.photos, ...gallery.more])

const entries = computed(() => photos.value.map((photo, index) => ({ photo, index })))
const top = computed(() => entries.value.filter((entry) => topSource.has(entry.photo)))
const more = computed(() => entries.value.filter((entry) => !topSource.has(entry.photo)))

// Своя раскладка для 1–6 верхних фото; седьмое и дальше встают парами ниже
const layout = computed(() => `count-${Math.min(top.value.length, 6)}`)

// ── Форма карточки ──────────────────────────────────────────────────────────────────────────
// Буква «L» не нарисуется рамкой и скруглением блока, поэтому фон режется по контуру (clip-path),
// а рамка и тень рисуются тем же контуром в SVG. Контур пересчитывается при любом изменении размеров
const card = ref<HTMLElement | null>(null)
const notch = ref<HTMLElement | null>(null)
const size = ref({ width: 0, height: 0 })
const shape = ref('')

const roundedRect = (w: number, h: number, r: number): string =>
  `M0 ${r}A${r} ${r} 0 0 1 ${r} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${h - r}` +
  `A${r} ${r} 0 0 1 ${w - r} ${h}H${r}A${r} ${r} 0 0 1 0 ${h - r}Z`

// (cx, cy) — внутренний угол буквы. Внутреннее скругление — радиус карточки плюс зазор до сетапа:
// дуга идёт ровно вдоль скругления угла сетапа, на одинаковом расстоянии от него
const lShape = (w: number, h: number, r: number, cx: number, cy: number, gap: number): string => {
  const rc = r + gap
  return (
    `M0 ${r}A${r} ${r} 0 0 1 ${r} 0H${cx - r}A${r} ${r} 0 0 1 ${cx} ${r}V${cy - rc}` +
    `A${rc} ${rc} 0 0 0 ${cx + rc} ${cy}H${w - r}A${r} ${r} 0 0 1 ${w} ${cy + r}V${h - r}` +
    `A${r} ${r} 0 0 1 ${w - r} ${h}H${r}A${r} ${r} 0 0 1 0 ${h - r}Z`
  )
}

const draw = (): void => {
  const el = card.value
  if (!el) return
  const width = el.offsetWidth
  const height = el.offsetHeight
  // Радиус задан в rem — переводим в пиксели по размеру шрифта страницы
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
  const radius = (parseFloat(getComputedStyle(el).getPropertyValue('--card-radius')) || 1.5) * rem
  size.value = { width, height }

  // Вырез — клетка сетапа в сетке карточки плюс зазор слева и снизу. На телефоне клетки нет
  // (display: none) — карточка обычная
  const cut = notch.value
  if (!cut || cut.offsetParent === null) {
    shape.value = roundedRect(width, height, radius)
    return
  }
  const box = el.getBoundingClientRect()
  const cell = cut.getBoundingClientRect()
  const gap = parseFloat(getComputedStyle(el.parentElement ?? el).columnGap) || 16
  const cx = cell.left - box.left - gap
  const cy = cell.bottom - box.top + gap
  shape.value = lShape(width, height, radius, cx, cy, gap)
}

let observer: ResizeObserver | null = null

onMounted(() => {
  draw()
  observer = new ResizeObserver(draw)
  if (card.value) observer.observe(card.value)
  if (notch.value) observer.observe(notch.value)
})

onBeforeUnmount(() => observer?.disconnect())

const bgStyle = computed(() => (shape.value ? { clipPath: `path('${shape.value}')` } : {}))

const pad = (value: number): string => String(value).padStart(2, '0')
</script>

<template>
  <section
    ref="card"
    class="photo-card"
    :class="{ 'is-notched': props.notched, 'has-more': more.length > 0 }"
    aria-label="Photo gallery"
  >
    <div class="photo-bg" :class="{ 'is-shaped': shape }" :style="bgStyle" aria-hidden="true" />

    <svg
      v-if="shape"
      class="photo-outline"
      :width="size.width"
      :height="size.height"
      :viewBox="`0 0 ${size.width} ${size.height}`"
      aria-hidden="true"
    >
      <defs>
        <clipPath id="photo-shape-clip">
          <path :d="shape" />
        </clipPath>
        <mask
          id="photo-shape-mask"
          maskUnits="userSpaceOnUse"
          :x="-80"
          :y="-80"
          :width="size.width + 160"
          :height="size.height + 160"
        >
          <rect :x="-80" :y="-80" :width="size.width + 160" :height="size.height + 160" fill="#fff" />
          <path :d="shape" fill="#000" />
        </mask>
        <filter
          id="photo-shape-blur"
          filterUnits="userSpaceOnUse"
          :x="-80"
          :y="-80"
          :width="size.width + 160"
          :height="size.height + 160"
        >
          <feGaussianBlur stdDeviation="12" />
        </filter>
      </defs>
      <!-- Тень только снаружи карточки, как у box-shadow: под полупрозрачным фоном её не видно -->
      <g mask="url(#photo-shape-mask)">
        <path
          :d="shape"
          transform="translate(0 10)"
          fill="#000"
          fill-opacity="0.45"
          filter="url(#photo-shape-blur)"
        />
      </g>
      <!-- Рамка в 1px внутри контура: линия в 2px, обрезанная по самой форме -->
      <path
        :d="shape"
        fill="none"
        stroke="rgba(41, 41, 41, 0.9)"
        stroke-width="2"
        clip-path="url(#photo-shape-clip)"
      />
    </svg>

    <div class="photo-top">
      <header class="photo-header">
        <h2 class="photo-title">{{ gallery.title }}</h2>
      </header>

      <div class="photo-grid" :class="layout">
        <button
          v-for="(entry, position) in top"
          :key="entry.index"
          :ref="(el) => setCell(el, entry.index)"
          type="button"
          class="photo-cell"
          :class="[`photo-cell-${position + 1}`, { 'is-lifted': lifted === entry.index }]"
          :aria-label="`Open photo ${entry.index + 1} of ${photos.length}`"
          @click="viewing = entry.index"
        >
          <ResponsivePhoto
            class="photo-img"
            :src="entry.photo.src"
            :style="entry.photo.position ? { objectPosition: entry.photo.position } : undefined"
            alt=""
            @load="onThumbLoad(entry.photo.src, $event)"
            @error="dropPhoto(entry.photo.src)"
          />
        </button>
      </div>
    </div>

    <div v-if="props.notched" ref="notch" class="photo-notch" aria-hidden="true" />

    <div v-if="more.length" class="photo-more">
      <div class="more-grid" :class="{ 'is-four': more.length === 4 }">
        <button
          v-for="entry in more"
          :key="entry.index"
          :ref="(el) => setCell(el, entry.index)"
          type="button"
          class="photo-cell more-cell"
          :class="{ 'is-lifted': lifted === entry.index }"
          :aria-label="`Open photo ${entry.index + 1} of ${photos.length}`"
          @click="viewing = entry.index"
        >
          <ResponsivePhoto
            class="photo-img"
            :src="entry.photo.src"
            :style="entry.photo.position ? { objectPosition: entry.photo.position } : undefined"
            alt=""
            @load="onThumbLoad(entry.photo.src, $event)"
            @error="dropPhoto(entry.photo.src)"
          />
          <span class="more-shade" aria-hidden="true" />
          <span class="more-index" aria-hidden="true">{{ pad(entry.index + 1) }}</span>
          <span v-if="entry.photo.description" class="more-caption" aria-hidden="true">
            {{ entry.photo.description }}
          </span>
        </button>
      </div>
    </div>

    <PhotoLightbox
      v-model:index="viewing"
      :photos="photos"
      :title="gallery.title"
      :ratios="ratios"
      :thumb="thumb"
      @closed="onClosed"
    />
  </section>
</template>

<style scoped>
.photo-card {
  --card-radius: 1.5rem;
  --card-pad: 1.25rem;
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: var(--card-pad);
  width: 100%;
}

/* Стекло карточки. Пока контур не посчитан — обычный скруглённый прямоугольник */
.photo-bg {
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: var(--card-radius);
  background: rgba(28, 28, 28, 0.7);
  backdrop-filter: blur(20px) saturate(120%);
  -webkit-backdrop-filter: blur(20px) saturate(120%);
  border: 1px solid rgba(41, 41, 41, 0.9);
  box-shadow: 0 10px 40px -12px rgba(0, 0, 0, 0.7);
}

.photo-bg.is-shaped {
  border: 0;
  border-radius: 0;
  box-shadow: none;
}

.photo-outline {
  position: absolute;
  top: 0;
  left: 0;
  z-index: -1;
  overflow: visible;
  pointer-events: none;
}

.photo-top {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  flex: 1 1 auto;
}

.photo-notch {
  display: none;
}

/* Десктоп: карточка — две колонки и два ряда общей сетки страницы (subgrid). Слева сверху —
   заголовок и коллаж, справа сверху — пустая клетка под сетап (вырез), снизу во всю ширину — полоса.
   Отступы карточки по внешним краям subgrid добавляет сам; у выреза их задаём вручную */
@media (min-width: 768px) {
  .photo-card {
    display: grid;
    grid-column: 1 / -1;
    grid-row: 1 / span 2;
    grid-template-columns: subgrid;
    grid-template-rows: subgrid;
    /* Зазоры — как у сетки страницы: свой gap сдвинул бы колонки и вырез под сетап */
    gap: normal;
  }

  .photo-top {
    grid-column: 1 / -1;
    grid-row: 1;
  }

  .photo-card.is-notched .photo-top {
    grid-column: 1;
    margin-right: var(--card-pad);
  }

  /* Коллаж уходит в зазор между рядами — до полосы остаётся тот же шаг, что между фото */
  .photo-card.has-more .photo-top {
    margin-bottom: calc(-1 * (1rem + var(--card-pad) - 0.5rem));
  }

  .photo-notch {
    display: block;
    grid-column: 2;
    grid-row: 1;
    pointer-events: none;
  }

  .photo-more {
    grid-column: 1 / -1;
    grid-row: 2;
    margin-top: var(--card-pad);
  }
}

.photo-header {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  text-align: center;
  flex-shrink: 0;
}

.photo-title {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-accent);
}

/* Бенто: 1-е фото широкое сверху, 2-е и 3-е — квадраты слева, 4-е — высокое справа
   (под вертикальное фото), 5-е и 6-е — нижний ряд. Ряды не ниже минимума, а если колонка
   длиннее — коллаж дотягивается до её низа и фото растут */
.photo-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-template-rows: minmax(10.5rem, 1.35fr);
  grid-auto-rows: minmax(8.5rem, 1fr);
  gap: 0.5rem;
  flex: 1 1 auto;
}

.photo-grid.count-1 {
  grid-template-areas: 'p1 p1';
}

.photo-grid.count-2 {
  grid-template-areas:
    'p1 p1'
    'p2 p2';
}

.photo-grid.count-3 {
  grid-template-areas:
    'p1 p1'
    'p2 p3';
}

.photo-grid.count-4 {
  grid-template-areas:
    'p1 p1'
    'p2 p4'
    'p3 p4';
}

.photo-grid.count-5 {
  grid-template-areas:
    'p1 p1'
    'p2 p4'
    'p3 p4'
    'p5 p5';
}

.photo-grid.count-6 {
  grid-template-areas:
    'p1 p1'
    'p2 p4'
    'p3 p4'
    'p5 p6';
}

.photo-cell-1 {
  grid-area: p1;
}

.photo-cell-2 {
  grid-area: p2;
}

.photo-cell-3 {
  grid-area: p3;
}

.photo-cell-4 {
  grid-area: p4;
}

.photo-cell-5 {
  grid-area: p5;
}

.photo-cell-6 {
  grid-area: p6;
}

/* Полоса под сетапом: узор на каждые 7 фото — маленькое, высокое, широкое, высокое, маленькое,
   высокое, широкое. На четырёх колонках семь фото ровно закрывают три ряда:
     1 2 3 3
     4 2 5 6
     4 7 7 6
   Восьмое и дальше начинают узор заново ниже. dense подтягивает фото в пустые клетки,
   поэтому на двух колонках (телефон) раскладка тоже собирается без дыр */
.photo-more {
  container-type: inline-size;
}

.more-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-auto-rows: 8.5rem;
  grid-auto-flow: row dense;
  gap: 0.5rem;
}

@container (min-width: 36rem) {
  .more-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    grid-auto-rows: 9.5rem;
  }
}

@container (min-width: 56rem) {
  .more-grid {
    grid-auto-rows: 11rem;
  }
}

.more-cell:nth-child(7n + 2),
.more-cell:nth-child(7n + 4),
.more-cell:nth-child(7n + 6) {
  grid-row: span 2;
}

.more-cell:nth-child(7n + 3),
.more-cell:nth-child(7n) {
  grid-column: span 2;
}

/* Четыре фото узор на 7 не закрывают — внизу осталась бы дыра. Для них своя раскладка в два ряда:
   1-е вертикальное, 2-е широкое на оба ряда, 3-е и 4-е — квадраты друг под другом:
     1 2 3
     1 2 4
   Колонки 3 : 7 : 2, а высота ряда равна ширине правой колонки (через ширину полосы, cqi):
   справа ровно квадраты, слева рамка 3:4, в середине около 7:4 — фото почти не обрезаются.
   На телефоне широкое уходит вниз на всю ширину:
     1 3
     1 4
     2 2 */
.more-grid.is-four {
  grid-template-columns: 3fr 2fr;
  grid-template-rows: repeat(2, calc((100cqi - 0.5rem) * 0.4)) calc(100cqi * 0.56);
  grid-template-areas:
    'a c'
    'a d'
    'b b';
}

@container (min-width: 36rem) {
  .more-grid.is-four {
    grid-template-columns: 3fr 7fr 2fr;
    grid-template-rows: repeat(2, calc((100cqi - 1rem) / 6));
    grid-template-areas:
      'a b c'
      'a b d';
  }
}

.more-grid.is-four .more-cell:nth-child(1) {
  grid-area: a;
}

.more-grid.is-four .more-cell:nth-child(2) {
  grid-area: b;
}

.more-grid.is-four .more-cell:nth-child(3) {
  grid-area: c;
}

.more-grid.is-four .more-cell:nth-child(4) {
  grid-area: d;
}

.photo-cell {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  border-radius: 0.8rem;
  overflow: hidden;
  isolation: isolate;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: var(--color-background);
  color: inherit;
  cursor: zoom-in;
  transition:
    border-color 0.25s ease,
    box-shadow 0.25s ease,
    transform 0.25s ease;
}

.photo-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.more-cell .photo-img {
  transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}

/* Затемнение снизу — под подпись; появляется при наведении */
.more-shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.72) 0%, rgba(0, 0, 0, 0.15) 45%, transparent 70%);
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
}

.more-index {
  position: absolute;
  top: 0.5rem;
  left: 0.5rem;
  padding: 0.15rem 0.4rem;
  border-radius: 0.4rem;
  background: rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  font-size: 0.65rem;
  letter-spacing: 0.06em;
  color: rgba(255, 255, 255, 0.85);
  opacity: 0;
  transform: translateY(-4px);
  transition:
    opacity 0.3s ease,
    transform 0.3s ease;
  pointer-events: none;
}

.more-caption {
  position: absolute;
  left: 0.75rem;
  right: 0.75rem;
  bottom: 0.65rem;
  font-size: 0.72rem;
  line-height: 1.35;
  text-align: left;
  color: #fff;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.6);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  opacity: 0;
  transform: translateY(6px);
  transition:
    opacity 0.3s ease,
    transform 0.3s ease;
  pointer-events: none;
}

@media (hover: hover) {
  .photo-cell:hover {
    border-color: var(--color-accent);
    box-shadow: 0 0 18px var(--color-glow);
    transform: translateY(-1px);
  }

  .more-cell:hover .photo-img {
    transform: scale(1.05);
  }

  .more-cell:hover .more-shade,
  .more-cell:hover .more-index,
  .more-cell:hover .more-caption {
    opacity: 1;
    transform: none;
  }
}

.photo-cell:focus-visible {
  outline: none;
  border-color: var(--color-accent);
  box-shadow: 0 0 18px var(--color-glow);
}

/* Фото этой плитки сейчас в просмотре */
.photo-cell.is-lifted {
  visibility: hidden;
}

@media (prefers-reduced-motion: reduce) {
  .more-cell .photo-img {
    transition: none;
  }

  .more-cell:hover .photo-img {
    transform: none;
  }
}
</style>
