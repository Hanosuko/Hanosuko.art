<script setup lang="ts">
// Страница /portfolio. Тексты и списки — в src/config/portfolio.ts
import { ArrowLeft, ArrowUpRight } from 'lucide-vue-next'
import { identity } from '@/config/identity'
import { portfolio } from '@/config/portfolio'
import ProjectShowcase from './ProjectShowcase.vue'
</script>

<template>
  <main class="page">
    <nav class="top" aria-label="Навигация">
      <a href="/"><ArrowLeft :size="16" aria-hidden="true" /> {{ identity.nickname }}</a>
      <span>
        <a href="#projects">Проекты</a>
        <a href="#experience">Опыт</a>
        <a href="#skills">Стек</a>
      </span>
    </nav>

    <header class="hero">
      <img :src="identity.avatarUrl" :alt="identity.nickname" width="96" height="96" />
      <h1>{{ portfolio.headline }}</h1>
      <p>{{ portfolio.intro }}</p>
      <div class="contacts">
        <a v-for="item in portfolio.contacts" :key="item.url" :href="item.url" target="_blank" rel="noopener noreferrer">
          {{ item.label }}
        </a>
      </div>
    </header>

    <section id="projects">
      <h2>Проекты</h2>
      <div class="projects">
        <ProjectShowcase v-for="(project, i) in portfolio.projects" :key="project.id" :project="project" :eager="i === 0" />
      </div>
    </section>

    <section id="experience">
      <h2>Опыт</h2>
      <ul class="rows">
        <li v-for="job in portfolio.experience" :key="job.name">
          <a :href="job.url" target="_blank" rel="noopener noreferrer">
            <strong>{{ job.name }}</strong>
            <span>{{ job.role }}</span>
            <span class="side">{{ job.period }}</span>
            <ArrowUpRight class="go" :size="16" aria-hidden="true" />
          </a>
        </li>
      </ul>
    </section>

    <section id="skills">
      <h2>Стек</h2>
      <dl class="skills">
        <div v-for="group in portfolio.skills" :key="group.title">
          <dt>{{ group.title }}</dt>
          <dd>{{ group.items.join(', ') }}</dd>
        </div>
      </dl>
    </section>

    <section id="open-source">
      <h2>Открытый код</h2>
      <ul class="rows">
        <li v-for="repo in portfolio.openSource" :key="repo.name">
          <a :href="repo.url" target="_blank" rel="noopener noreferrer">
            <strong>{{ repo.name }}</strong>
            <span>{{ repo.text }}</span>
            <span class="side">{{ repo.stack }}</span>
            <ArrowUpRight class="go" :size="16" aria-hidden="true" />
          </a>
        </li>
      </ul>
    </section>
  </main>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: clamp(3.5rem, 8vw, 6rem);
  max-width: 72rem;
  margin: 0 auto;
  padding:
    max(1.25rem, env(safe-area-inset-top))
    max(1.25rem, env(safe-area-inset-right))
    max(4rem, env(safe-area-inset-bottom))
    max(1.25rem, env(safe-area-inset-left));
}

.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  font-size: 0.8rem;
}

.top span {
  display: flex;
  gap: clamp(0.75rem, 3vw, 1.5rem);
}

.top a {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.75rem;
  color: var(--color-text-muted);
}

.hero img {
  border-radius: 1.5rem;
}

.hero h1 {
  max-width: 20ch;
  margin: 1.5rem 0 1rem;
  font-size: clamp(1.75rem, 5.4vw, 3.6rem);
  line-height: 1.15;
  font-weight: 700;
  text-wrap: balance;
}

.hero p {
  max-width: 44rem;
  margin: 0;
  color: var(--color-text-muted);
  font-size: 1rem;
  line-height: 1.7;
}

.contacts {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1.75rem;
}

.contacts a {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  padding: 0 1.1rem;
  border: 1px solid #3a3a3a;
  border-radius: 0.75rem;
  font-size: 0.85rem;
}

.contacts a:first-child {
  border-color: var(--color-text);
  background: var(--color-text);
  color: var(--color-background);
  font-weight: 700;
}

section {
  scroll-margin-top: 1.5rem;
}

h2 {
  margin: 0 0 1.25rem;
  font-size: clamp(1.3rem, 3vw, 1.9rem);
  font-weight: 700;
}

.projects {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.5rem;
}

.rows {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid #2c2c2c;
}

.rows li {
  border-bottom: 1px solid #2c2c2c;
}

.rows a {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 6fr) minmax(0, 3fr) auto;
  align-items: center;
  gap: 1rem;
  padding: 1.1rem 0;
  font-size: 0.9rem;
  line-height: 1.5;
}

.rows strong {
  overflow-wrap: anywhere;
}

.rows span {
  color: var(--color-text-muted);
}

.side {
  text-align: right;
}

.go {
  color: var(--color-text-muted);
  transition: transform 0.2s ease;
}

.skills {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
  gap: 1.75rem 2.5rem;
  margin: 0;
}

.skills dt {
  margin-bottom: 0.4rem;
  font-weight: 700;
}

.skills dd {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.9rem;
  line-height: 1.7;
}

a:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 3px;
}

@media (hover: hover) {
  .top a:hover,
  .rows a:hover span {
    color: var(--color-text);
  }

  .rows a:hover .go {
    transform: translate(2px, -2px);
  }
}

@media (max-width: 640px) {
  .rows a {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 0.2rem 1rem;
  }

  .rows strong,
  .rows span {
    grid-column: 1;
  }

  .side {
    text-align: left;
  }

  .side:empty {
    display: none;
  }

  .go {
    grid-column: 2;
    grid-row: 1;
  }
}
</style>
