<script setup lang="ts">
import { computed, ref } from 'vue'
import { projects } from '../data/projects'
import ProjectCard from './ProjectCard.vue'

const filters = [
  { key: 'all', label: '全部' },
  { key: 'public', label: '公开项目' },
  { key: 'private', label: '私有项目' }
] as const

type FilterKey = (typeof filters)[number]['key']

const active = ref<FilterKey>('all')

const visible = computed(() =>
  active.value === 'all'
    ? projects
    : projects.filter((project) => project.visibility === active.value)
)

function count(key: FilterKey) {
  return key === 'all' ? projects.length : projects.filter((project) => project.visibility === key).length
}
</script>

<template>
  <div class="project-explorer">
    <div class="project-filters" role="tablist" aria-label="项目筛选">
      <button
        v-for="filter in filters"
        :key="filter.key"
        class="project-filter"
        :class="{ 'is-active': active === filter.key }"
        role="tab"
        :aria-selected="active === filter.key"
        @click="active = filter.key"
      >
        {{ filter.label }}
        <span class="project-filter__count">{{ count(filter.key) }}</span>
      </button>
    </div>
    <div class="projects-grid">
      <ProjectCard v-for="project in visible" :key="project.name" :project="project" />
    </div>
  </div>
</template>
