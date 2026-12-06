<script setup lang="ts">
import { withBase } from 'vitepress'
import { featuredProjects } from '../data/projects'
import ProjectCard from './ProjectCard.vue'
</script>

<template>
  <div class="home-extra">
    <section class="home-section">
      <div class="section-head">
        <div>
          <p class="section-kicker">PROJECTS</p>
          <h2>精选项目</h2>
        </div>
        <a class="section-link" :href="withBase('/projects/')">全部项目 →</a>
      </div>
      <div class="projects-grid">
        <ProjectCard
          v-for="project in featuredProjects"
          :key="project.name"
          :project="project"
        />
      </div>
    </section>

    <section class="home-section">
      <div class="section-head">
        <div>
          <p class="section-kicker">WRITING</p>
          <h2>写作与分享</h2>
        </div>
        <a class="section-link" :href="withBase('/blog/')">全部文章 →</a>
      </div>
      <div class="home-panels">
        <a class="home-panel" :href="withBase('/blog/')">
          <h3>技术博客</h3>
          <p>音频编码、深度学习、工具效率与学习方法的长期记录，使用 Markdown 维护，持续更新。</p>
          <span class="home-panel__more">进入博客 →</span>
        </a>
        <div class="home-panel">
          <h3>公众号「来知晓」</h3>
          <p>个人成长向内容，聚焦技术、读书与职场思考。原则是去繁就简，知道晓术。</p>
          <span class="home-panel__more">去繁就简 · 知道晓术</span>
        </div>
        <div class="home-panel">
          <h3>最近在关注</h3>
          <p>音频编码与语音增强的工程落地、深度学习的系统性补课，以及把重复劳动交给脚本。</p>
          <span class="home-panel__more">保持输入，稳定输出</span>
        </div>
      </div>
    </section>
  </div>
</template>
