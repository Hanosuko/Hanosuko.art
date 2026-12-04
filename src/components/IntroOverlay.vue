<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Volume2, VolumeX } from 'lucide-vue-next'
import { profile } from '@/config/profile'
import { useIntro } from '@/composables/useIntro'

const visible = ref(true)
const musicButton = ref<HTMLButtonElement | null>(null)
const { enter } = useIntro()

// Плеер выключен в profile.ts — выбирать нечего, остаётся одна кнопка входа
const hasMusic = profile.features.audioPlayer

// Музыка включается прямо в обработчике клика: браузер даёт звук только в ответ на действие посетителя
const dismiss = (music: boolean): void => {
  visible.value = false
  enter(music)
}

// Фокус сразу на «с музыкой» — Enter с клавиатуры входит со звуком, Tab переводит на «без»
onMounted(() => musicButton.value?.focus({ preventScroll: true }))
</script>

<template>
  <Transition name="intro">
    <div v-if="visible" class="intro" role="dialog" aria-modal="true" aria-labelledby="intro-title">
      <span id="intro-title" class="intro-text">welcome &gt;_&lt;</span>

      <div class="intro-actions">
        <template v-if="hasMusic">
          <button ref="musicButton" type="button" class="intro-button primary" @click="dismiss(true)">
            <Volume2 :size="18" aria-hidden="true" />
            <span>with music</span>
          </button>
          <button type="button" class="intro-button" @click="dismiss(false)">
            <VolumeX :size="18" aria-hidden="true" />
            <span>no music</span>
          </button>
        </template>
        <button v-else ref="musicButton" type="button" class="intro-button primary" @click="dismiss(false)">
          <span>enter</span>
        </button>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.intro {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: clamp(1.75rem, 5vh, 2.75rem);
  padding: 1.5rem;
  background: rgba(10, 10, 15, 0.35);
  backdrop-filter: blur(28px) saturate(140%);
  -webkit-backdrop-filter: blur(28px) saturate(140%);
  user-select: none;
}

.intro-text {
  font-family: 'Monocraft', monospace;
  font-size: clamp(1.5rem, 5vw, 2.75rem);
  letter-spacing: 0.04em;
  color: var(--color-text);
  text-shadow:
    0 0 18px var(--color-glow),
    0 0 42px var(--color-glow);
  animation: intro-pulse 1.8s ease-in-out infinite;
}

@keyframes intro-pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 0.92;
  }
  50% {
    transform: scale(1.04);
    opacity: 1;
  }
}

.intro-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.85rem;
}

.intro-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  min-width: 11.5rem;
  padding: 0.85rem 1.4rem;
  border-radius: 9999px;
  font-family: 'Monocraft', monospace;
  font-size: 0.95rem;
  letter-spacing: 0.03em;
  color: var(--color-text-muted);
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.12);
  cursor: pointer;
  transition:
    color 0.2s ease,
    background 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    transform 0.2s ease;
}

.intro-button.primary {
  color: var(--color-text);
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.22);
}

.intro-button:hover,
.intro-button:focus-visible {
  color: var(--color-text);
  border-color: var(--color-accent);
  box-shadow: 0 0 18px var(--color-glow);
  transform: translateY(-2px);
  outline: none;
}

.intro-button:active {
  transform: translateY(0) scale(0.97);
}

/* Телефон: кнопки друг под другом, во всю ширину — по ним легко попасть пальцем */
@media (max-width: 479px) {
  .intro-actions {
    flex-direction: column;
    width: min(100%, 18rem);
  }
}

@media (prefers-reduced-motion: reduce) {
  .intro-text {
    animation: none;
  }

  .intro-button:hover,
  .intro-button:focus-visible {
    transform: none;
  }
}

.intro-leave-active {
  transition: opacity 0.7s ease, backdrop-filter 0.7s ease, -webkit-backdrop-filter 0.7s ease;
}

.intro-leave-to {
  opacity: 0;
  backdrop-filter: blur(0px) saturate(100%);
  -webkit-backdrop-filter: blur(0px) saturate(100%);
}

.intro-leave-active .intro-text,
.intro-leave-active .intro-actions {
  transition: transform 0.7s ease, opacity 0.5s ease;
  animation: none;
  transform: scale(1.15);
  opacity: 0;
}
</style>
