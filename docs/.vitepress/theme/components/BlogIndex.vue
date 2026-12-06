<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import { data as posts } from '../../../blog/posts.data'

const categoryOrder = [
  '公众号',
  '知乎',
  'LeetCode',
  'Python',
  '机器学习',
  '深度学习',
  '语音处理',
  '计算机基础',
  '经验总结',
  '跨平台',
  '转载'
]

const activeCategory = ref('全部')
const activeTag = ref('')
const query = ref('')

const categories = computed(() => {
  const counts = new Map<string, number>()
  for (const post of posts) counts.set(post.category, (counts.get(post.category) ?? 0) + 1)
  return [...counts.entries()].sort((a, b) => {
    const orderA = categoryOrder.indexOf(a[0])
    const orderB = categoryOrder.indexOf(b[0])
    if (orderA !== -1 || orderB !== -1) {
      return (orderA === -1 ? 999 : orderA) - (orderB === -1 ? 999 : orderB)
    }
    return b[1] - a[1]
  })
})

const tags = computed(() => {
  const counts = new Map<string, number>()
  for (const post of posts) {
    for (const tag of post.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1)
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-CN'))
    .slice(0, 24)
})

const filtered = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  return posts.filter((post) => {
    if (activeCategory.value !== '全部' && post.category !== activeCategory.value) return false
    if (activeTag.value && !post.tags.includes(activeTag.value)) return false
    if (keyword) {
      const haystack = `${post.title} ${post.description} ${post.tags.join(' ')} ${post.category}`.toLowerCase()
      if (!haystack.includes(keyword)) return false
    }
    return true
  })
})

const timeline = computed(() => {
  const groups = new Map<string, typeof posts>()
  for (const post of filtered.value) {
    const year = post.year
    if (!groups.has(year)) groups.set(year, [])
    groups.get(year)!.push(post)
  }
  return [...groups.entries()].sort((a, b) => {
    if (a[0] === '未标注日期') return 1
    if (b[0] === '未标注日期') return -1
    return b[0].localeCompare(a[0])
  })
})

function toggleTag(tag: string) {
  activeTag.value = activeTag.value === tag ? '' : tag
}

function formatDate(date: string) {
  return date ? date.replaceAll('-', '.') : '日期未标注'
}
</script>

<template>
  <div class="blog-index">
    <div class="blog-stats">
      <div class="blog-stat">
        <strong>{{ posts.length }}</strong>
        <span>篇文章</span>
      </div>
      <div class="blog-stat">
        <strong>{{ categories.length }}</strong>
        <span>个分类</span>
      </div>
      <div class="blog-stat">
        <strong>{{ tags.length }}</strong>
        <span>个热门标签</span>
      </div>
      <div class="blog-stat">
        <strong>{{ posts[0]?.author ?? '来知晓' }}</strong>
        <span>作者</span>
      </div>
    </div>

    <div class="blog-controls">
      <label class="blog-search">
        <span class="blog-search__label">搜索</span>
        <input v-model="query" type="search" placeholder="按标题、摘要或标签搜索" />
      </label>

      <div class="blog-filter-row">
        <span class="blog-filter-label">分类</span>
        <button
          class="blog-chip"
          :class="{ 'is-active': activeCategory === '全部' }"
          @click="activeCategory = '全部'"
        >
          全部
          <span class="blog-chip__count">{{ posts.length }}</span>
        </button>
        <button
          v-for="[category, count] in categories"
          :key="category"
          class="blog-chip"
          :class="{ 'is-active': activeCategory === category }"
          @click="activeCategory = category"
        >
          {{ category }}
          <span class="blog-chip__count">{{ count }}</span>
        </button>
      </div>

      <div class="blog-filter-row">
        <span class="blog-filter-label">标签</span>
        <button
          v-for="[tag, count] in tags"
          :key="tag"
          class="blog-chip blog-chip--tag"
          :class="{ 'is-active': activeTag === tag }"
          @click="toggleTag(tag)"
        >
          #{{ tag }}
          <span class="blog-chip__count">{{ count }}</span>
        </button>
        <button v-if="activeTag" class="blog-clear" @click="activeTag = ''">清除标签</button>
      </div>

      <p class="blog-result">
        当前显示 {{ filtered.length }} 篇
        <template v-if="activeTag">，标签 #{{ activeTag }}</template>
        <template v-if="activeCategory !== '全部'">，分类 {{ activeCategory }}</template>
      </p>
    </div>

    <div v-if="timeline.length" class="timeline">
      <section v-for="[year, items] in timeline" :key="year" class="timeline-year">
        <div class="timeline-year__head">
          <span class="timeline-year__dot" />
          <h2>{{ year }}</h2>
          <span class="timeline-year__count">{{ items.length }} 篇</span>
        </div>
        <div class="timeline-items">
          <a
            v-for="post in items"
            :key="post.url"
            class="timeline-item"
            :href="withBase(post.url)"
          >
            <div class="timeline-item__date">{{ formatDate(post.date) }}</div>
            <div class="timeline-item__body">
              <div class="timeline-item__meta">
                <span class="post-category">{{ post.category }}</span>
                <span v-for="tag in post.tags" :key="tag" class="post-tag">#{{ tag }}</span>
              </div>
              <div class="timeline-item__title">{{ post.title }}</div>
              <p class="timeline-item__desc">{{ post.description }}</p>
              <div class="timeline-item__author">作者：{{ post.author }}</div>
            </div>
          </a>
        </div>
      </section>
    </div>

    <div v-else class="timeline-empty">
      没有匹配的文章，试试清空筛选条件。
    </div>
  </div>
</template>
