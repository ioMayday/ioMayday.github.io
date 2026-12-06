<script setup lang="ts">
import type { Project } from '../data/projects'

defineProps<{
  project: Project
}>()
</script>

<template>
  <a class="project-card" :href="project.repo" target="_blank" rel="noreferrer">
    <div class="project-card__head">
      <span class="project-card__name">{{ project.name }}</span>
      <span class="project-badge" :class="`project-badge--${project.visibility}`">
        {{ project.visibility === 'private' ? '私有' : '公开' }}
      </span>
    </div>
    <p class="project-card__desc">{{ project.description }}</p>
    <div class="project-card__foot">
      <span v-for="tag in project.tags" :key="tag" class="project-tag">{{ tag }}</span>
      <span v-if="project.stars" class="project-star">★ {{ project.stars }}</span>
    </div>
  </a>
</template>
