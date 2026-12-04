<script setup lang="ts">
import { profile } from '@/config/profile'
import { usePhotoGallery } from '@/composables/usePhotoGallery'
import PhotoLightbox from '@/components/PhotoLightbox.vue'

const moments = profile.moments

const { photos, dropPhoto, ratios, onThumbLoad, viewing, lifted, setCell, thumb, onClosed } =
  usePhotoGallery(moments.photos)

const pad = (value: number): string => String(value).padStart(2, '0')
</script>

<template>
  <section v-if="photos.length" class="glass-card moments-card" aria-label="More photos">
    <header class="moments-header">
      <div class="moments-heading">
        <h2 class="moments-title">{{ moments.title }}</h2>
        <p v-if="moments.description" class="moments-description">{{ moments.description }}</p>
      </div>
      <span class="moments-count">{{ pad(photos.length) }} shots</span>
    </header>

    <div class="moments-grid">
      <button
        v-for="(photo, index) in photos"
        :key="index"
        :ref="(el) => setCell(el, index)"
        type="button"
        class="moment"
        :class="{ 'is-lifted': lifted === index }"
        :aria-label="`Open photo ${index + 1} of ${photos.length}`"
        @click="viewing = index"
      >
        <img
          class="moment-img"
          :src="photo.src"
          alt=""
          loading="lazy"
          decoding="async"
          @load="onThumbLoad(photo.src, $event)"
          @error="dropPhoto(photo.src)"
        />
        <span class="moment-shade" aria-hidden="true" />
        <span class="moment-index" aria-hidden="true">{{ pad(index + 1) }}</span>
        <span v-if="photo.description" class="moment-caption" aria-hidden="true">
          {{ photo.description }}
        </span>
      </button>
    </div>

    <PhotoLightbox
      v-model:index="viewing"
      :photos="photos"
      :title="moments.title"
      :ratios="ratios"
      :thumb="thumb"
      @closed="onClosed"
    />
  </section>
</template>

<style scoped>
.moments-card {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.25rem;
  border-radius: 1.5rem;
  width: 100%;
}

.moments-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.moments-heading {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  min-width: 0;
}

.moments-title {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-accent);
}

.moments-description {
  margin: 0;
  font-size: 0.78rem;
  line-height: 1.4;
  color: var(--color-text-muted, #a3a3a3);
}

.moments-count {
  flex-shrink: 0;
  padding: 0.45rem 0.8rem;
  border-radius: 0.7rem;
  background: var(--color-surface);
  border: 1px solid rgba(255, 255, 255, 0.06);
  font-size: 0.75rem;
  letter-spacing: 0.04em;
  color: var(--color-text-muted, #a3a3a3);
  font-variant-numeric: tabular-nums;
}

/* Бенто из повторяющегося узора на 7 фото: маленькое, высокое, широкое, высокое, маленькое,
   высокое, широкое. На четырёх колонках семь фото ровно закрывают три ряда:
     1 2 3 3
     4 2 5 6
     4 7 7 6
   Восьмое и дальше начинают узор заново ниже. dense подтягивает фото в пустые клетки,
   поэтому на двух колонках (телефон) раскладка тоже собирается без дыр */
.moments-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-auto-rows: 8.5rem;
  grid-auto-flow: row dense;
  gap: 0.5rem;
}

@container (min-width: 36rem) {
  .moments-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    grid-auto-rows: 9.5rem;
  }
}

@container (min-width: 56rem) {
  .moments-grid {
    grid-auto-rows: 11.5rem;
  }
}

.moment:nth-child(7n + 2),
.moment:nth-child(7n + 4),
.moment:nth-child(7n + 6) {
  grid-row: span 2;
}

.moment:nth-child(7n + 3),
.moment:nth-child(7n) {
  grid-column: span 2;
}

.moment {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  border-radius: 0.8rem;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: var(--color-background);
  color: inherit;
  cursor: zoom-in;
  /* Без этого скруглённые углы на миг пропадают, пока картинка внутри масштабируется */
  isolation: isolate;
  transition:
    border-color 0.25s ease,
    box-shadow 0.25s ease,
    transform 0.25s ease;
}

.moment-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}

/* Затемнение снизу — под подпись; появляется при наведении */
.moment-shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.72) 0%, rgba(0, 0, 0, 0.15) 45%, transparent 70%);
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
}

.moment-index {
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

.moment-caption {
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
  .moment:hover {
    border-color: var(--color-accent);
    box-shadow: 0 0 18px var(--color-glow);
    transform: translateY(-1px);
  }

  .moment:hover .moment-img {
    transform: scale(1.05);
  }

  .moment:hover .moment-shade,
  .moment:hover .moment-index,
  .moment:hover .moment-caption {
    opacity: 1;
    transform: none;
  }
}

.moment:focus-visible {
  outline: none;
  border-color: var(--color-accent);
  box-shadow: 0 0 18px var(--color-glow);
}

/* Фото этой плитки сейчас в просмотре */
.moment.is-lifted {
  visibility: hidden;
}

@media (prefers-reduced-motion: reduce) {
  .moment-img {
    transition: none;
  }

  .moment:hover .moment-img {
    transform: none;
  }
}
</style>
