<script setup lang="ts">
// Портфолио под плитками главной. Тексты и списки — в src/config/portfolio.ts
import { ArrowUpRight, Send } from 'lucide-vue-next'
import { portfolio } from '@/config/portfolio'
import { profile } from '@/config/profile'
import ProjectShowcase from './ProjectShowcase.vue'

// Адрес один на весь сайт: profile.ts → social
const telegram = profile.social.find((link) => link.kind === 'telegram')
</script>

<template>
  <section id="portfolio" class="portfolio" lang="ru" aria-labelledby="portfolio-title">
    <header class="tile glass-card intro">
      <div>
        <h2 id="portfolio-title">{{ portfolio.headline }}</h2>
        <p>{{ portfolio.intro }}</p>
      </div>
      <a v-if="telegram" class="contact" :href="telegram.url" target="_blank" rel="noopener noreferrer">
        <Send :size="16" aria-hidden="true" /> Написать в Telegram
      </a>
    </header>

    <ProjectShowcase v-for="project in portfolio.projects" :key="project.id" :project="project" />

    <div class="pair">
      <section class="tile glass-card">
        <h3>Стек</h3>
        <dl class="rows">
          <div v-for="group in portfolio.skills" :key="group.title" class="row skill">
            <dt>{{ group.title }}</dt>
            <dd>{{ group.items.join(', ') }}</dd>
          </div>
        </dl>
      </section>

      <section class="tile glass-card">
        <h3>Опыт</h3>
        <ul class="rows">
          <li v-for="job in portfolio.experience" :key="job.name" class="row job">
            <a :href="job.url" target="_blank" rel="noopener noreferrer">
              {{ job.name }}<ArrowUpRight :size="14" aria-hidden="true" />
            </a>
            <span class="role">{{ job.role }}</span>
            <span class="muted">{{ job.about }}</span>
            <span v-if="job.period" class="muted period">{{ job.period }}</span>
          </li>
        </ul>
      </section>
    </div>

    <section class="tile glass-card">
      <h3>Открытый код</h3>
      <ul class="repos">
        <li v-for="repo in portfolio.openSource" :key="repo.name">
          <a :href="repo.url" target="_blank" rel="noopener noreferrer">
            {{ repo.name }}<ArrowUpRight :size="14" aria-hidden="true" />
          </a>
          <span class="muted">{{ repo.text }}</span>
        </li>
      </ul>
    </section>
  </section>
</template>

<style scoped>
/* Та же сетка, что у плиток выше: ширина, зазор и колонки 5:7 — см. .bento в App.vue */
.portfolio {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
  width: 100%;
  max-width: 72rem;
  font-size: 0.85rem;
  line-height: 1.5;
}

.pair {
  display: grid;
  gap: inherit;
}

.tile {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-width: 0;
  padding: 1.25rem;
  border-radius: 1.5rem;
}

h2,
h3,
p,
ul,
dl,
dd {
  margin: 0;
  padding: 0;
  list-style: none;
}

.intro {
  flex-flow: row wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem 2rem;
}

.intro > div {
  flex: 1 1 26rem;
  min-width: 0;
}

h2 {
  margin-bottom: 0.6rem;
  font-size: clamp(1.25rem, 2.6vw, 1.6rem);
  font-weight: 700;
  line-height: 1.3;
  text-wrap: balance;
}

.intro p {
  max-width: 46rem;
  color: var(--color-text-muted);
  font-size: 0.9rem;
  line-height: 1.6;
  text-wrap: pretty;
}

.contact {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  min-height: 2.75rem;
  padding: 0 1.1rem;
  border-radius: 0.85rem;
  background: var(--color-text);
  color: var(--color-background);
  font-weight: 700;
  transition: opacity 0.2s ease;
}

/* Как заголовки плиток My Server и My Setup */
.tile > h3 {
  color: var(--color-accent);
  font-size: 1.1rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-align: center;
  text-transform: uppercase;
}

/* Отступ последней строки уходит в отступ плитки, иначе снизу пустовато */
.rows {
  display: grid;
  flex: 1;
  margin-bottom: -0.6rem;
}

.row {
  display: grid;
  align-content: center;
  gap: 0.15rem 1rem;
  padding: 0.6rem 0;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
}

.skill dt,
.muted {
  color: var(--color-text-muted);
  font-size: 0.78rem;
}

.job {
  grid-template-columns: minmax(0, 1fr) auto;
}

.role,
.period {
  text-align: right;
}

.job a,
.repos a {
  justify-self: start;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.job svg,
.repos svg {
  display: inline;
  /* Ширина в строке — ноль: стрелка не уезжает одна на новую строку, а встаёт в зазор колонок */
  margin: 0 calc(-14px - 0.35rem) 0 0.35rem;
  color: var(--color-text-muted);
}

.repos {
  display: grid;
  gap: 1rem 1.5rem;
}

.repos li {
  display: grid;
  align-content: start;
  gap: 0.25rem;
}

a:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 3px;
  border-radius: 0.25rem;
}

.contact:focus-visible {
  border-radius: 0.85rem;
}

@media (hover: hover) {
  .contact:hover {
    opacity: 0.85;
  }

  .job a:hover,
  .repos a:hover {
    text-decoration: underline;
    text-underline-offset: 0.25rem;
  }
}

@media (min-width: 768px) {
  .pair {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  /* Строк в стеке и опыте поровну: линии соседних плиток совпадают */
  .rows {
    grid-auto-rows: 1fr;
  }

  .repos {
    grid-template-columns: repeat(3, auto);
  }
}

@media (min-width: 1024px) {
  .pair {
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  }
}

@media (max-width: 767px) {
  .portfolio {
    gap: 0.75rem;
  }
}

@media (max-width: 640px) {
  .tile {
    padding: 1rem;
  }

  .contact {
    flex: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .contact {
    transition: none;
  }
}
</style>
