---
title: 博客
---

<script setup lang="ts">
import { data as posts } from './posts.data'
import { withBase } from 'vitepress'

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}
</script>

# 博客

记录技术、读书与工作中的思考。文章使用 Markdown 编写，新增 `docs/blog/posts/` 下的文件后会自动出现在这里。

<div class="post-list">
  <a v-for="post in posts" :key="post.url" class="post-item" :href="withBase(post.url)">
    <div class="post-item__meta">
      <span>{{ formatDate(post.date) }}</span>
      <span class="post-item__category">{{ post.category }}</span>
      <span v-for="tag in post.tags" :key="tag">#{{ tag }}</span>
    </div>
    <div class="post-item__title">{{ post.title }}</div>
    <p class="post-item__desc">{{ post.description }}</p>
  </a>
</div>
