import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import './custom.css'
import HomeExtra from './components/HomeExtra.vue'
import ProjectGrid from './components/ProjectGrid.vue'
import ProjectCard from './components/ProjectCard.vue'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('HomeExtra', HomeExtra)
    app.component('ProjectGrid', ProjectGrid)
    app.component('ProjectCard', ProjectCard)
  }
} satisfies Theme
