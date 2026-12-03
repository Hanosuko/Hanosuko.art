<script setup lang="ts">
// Портфолио под плитками главной. Тексты и списки — в src/config/portfolio.ts
import { ArrowUpRight } from 'lucide-vue-next'
import { portfolio } from '@/config/portfolio'
import ProjectShowcase from './ProjectShowcase.vue'
</script>

<template>
  <div id="portfolio" class="portfolio" lang="ru">
    <header class="hero">
      <h2>{{ portfolio.headline }}</h2>
      <p>{{ portfolio.intro }}</p>
    </header>

    <section id="projects">
      <h3>Проекты</h3>
      <div class="projects">
        <ProjectShowcase v-for="project in portfolio.projects" :key="project.id" :project="project" />
      </div>
    </section>

    <section id="experience">
      <h3>Опыт</h3>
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
      <h3>Стек</h3>
      <dl class="skills">
        <div v-for="group in portfolio.skills" :key="group.title">
          <dt>{{ group.title }}</dt>
          <dd>{{ group.items.join(', ') }}</dd>
        </div>
      </dl>
    </section>

    <section id="open-source">
      <h3>Открытый код</h3>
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
  </div>
</template>

<style scoped>
.portfolio {
  display: flex;
  flex-direction: column;
  gap: clamp(3rem, 7vw, 5rem);
  width: 100%;
  max-width: 72rem;
  padding: clamp(2rem, 6vw, 4rem) 0;
}

.hero h2 {
  max-width: 20ch;
  margin: 0 0 1rem;
  font-size: clamp(1.6rem, 4.6vw, 3rem);
  line-height: 1.15;
  font-weight: 700;
  text-wrap: balance;
}

.hero p {
  max-width: 44rem;
  margin: 0;
  color: var(--color-text-muted);
  line-height: 1.7;
}

h3 {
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
