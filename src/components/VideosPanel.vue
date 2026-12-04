<script setup lang="ts">
// Видео с YouTube. Список — profile.videos в src/config/profile.ts.
// До клика это только превью из проекта: плеер YouTube тяжёлый и без VPN в России часто не грузится
import { ref } from 'vue'
import { Play } from 'lucide-vue-next'
import { profile } from '@/config/profile'

const videos = profile.videos
const playing = ref<string | null>(null)

const play = (id: string): void => {
  // Музыка сайта не играет поверх видео: пауза обновит и кнопку плеера
  document.querySelectorAll('audio').forEach((audio) => audio.pause())
  playing.value = id
}

const embedUrl = (id: string): string => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`
const watchUrl = (id: string): string => `https://www.youtube.com/watch?v=${id}`
</script>

<template>
  <section class="glass-card videos-card" :aria-label="videos.title">
    <h2 class="videos-title">{{ videos.title }}</h2>

    <div class="videos-grid">
      <article v-for="(video, index) in videos.items" :key="video.id" class="video" :class="{ main: index === 0 }">
        <div class="frame">
          <iframe
            v-if="playing === video.id"
            :src="embedUrl(video.id)"
            :title="video.title"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerpolicy="strict-origin-when-cross-origin"
            allowfullscreen
          />
          <button v-else type="button" class="poster" :aria-label="`Смотреть: ${video.title}`" @click="play(video.id)">
            <img :src="video.thumbnail" alt="" :loading="index === 0 ? 'eager' : 'lazy'" decoding="async" />
            <span class="play" aria-hidden="true"><Play :size="index === 0 ? 26 : 20" fill="currentColor" /></span>
          </button>
        </div>
        <a class="caption" :href="watchUrl(video.id)" target="_blank" rel="noopener noreferrer">{{ video.title }}</a>
      </article>
    </div>
  </section>
</template>

<style scoped>
.videos-card {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.25rem 1.25rem 1.4rem;
  border-radius: 1.5rem;
}

/* Как заголовки My Server и My Setup */
.videos-title {
  margin: 0;
  color: var(--color-accent);
  font-size: 1.1rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-align: center;
  text-transform: uppercase;
}

.videos-grid {
  display: grid;
  gap: 1rem;
}

.video {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 0;
}

.frame {
  position: relative;
  aspect-ratio: 16 / 9;
  border-radius: 1rem;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: var(--color-background);
}

.frame iframe,
.poster {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
}

.poster {
  display: grid;
  place-items: center;
  padding: 0;
  background: none;
  cursor: pointer;
}

.poster img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.play {
  position: relative;
  display: grid;
  place-items: center;
  width: 3.5rem;
  height: 3.5rem;
  padding-left: 0.2rem;
  border-radius: 50%;
  color: #fff;
  background: rgba(0, 0, 0, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.15);
  transition: background-color 0.2s ease;
}

.video:not(.main) .play {
  width: 2.75rem;
  height: 2.75rem;
}

.caption {
  font-size: 0.85rem;
  font-weight: 700;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.video:not(.main) .caption {
  font-size: 0.78rem;
}

.poster:focus-visible,
.caption:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 3px;
  border-radius: 0.25rem;
}

@media (hover: hover) {
  .poster:hover img {
    transform: scale(1.03);
  }

  .poster:hover .play {
    background: var(--color-accent);
  }

  .caption:hover {
    text-decoration: underline;
    text-underline-offset: 0.25rem;
  }
}

/* Широкая плитка: большое видео слева, остальные столбиком справа. Кадр большого тянется
   на высоту столбика, превью обрезается по краям, а не оставляет пустоту */
@container (min-width: 560px) {
  .videos-grid {
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  }

  .video.main:only-child {
    grid-column: 1 / -1;
  }

  .video.main:not(:only-child) {
    grid-row: span 2;
  }

  .video.main:not(:only-child) .frame {
    flex: 1;
    aspect-ratio: auto;
    min-height: 0;
  }
}

@media (max-width: 640px) {
  .videos-card {
    padding: 1rem;
  }
}
</style>
