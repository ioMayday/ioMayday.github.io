export type ProjectVisibility = 'public' | 'private'

export interface Project {
  name: string
  repo: string
  description: string
  tags: string[]
  visibility: ProjectVisibility
  language?: string
  stars?: number
  featured?: boolean
}

export const projects: Project[] = [
  {
    name: 'Tsinghua_Youth_AI',
    repo: 'https://github.com/ioMayday/Tsinghua_Youth_AI',
    description:
      '清华大学「青年 AI 自强计划」课程学习笔记与练习源码，覆盖机器学习、深度学习的基础推导与代码实践。',
    tags: ['Python', '机器学习', '课程笔记'],
    visibility: 'public',
    language: 'Python',
    stars: 5,
    featured: true
  },
  {
    name: 'KnowledgeMiner',
    repo: 'https://github.com/ioMayday/KnowledgeMiner',
    description:
      '个人知识树构建：抽取概念之间的连接，自动迭代与可视化，让零散的学习输入长成一棵可探索的树。',
    tags: ['知识管理', '可视化', '长期学习'],
    visibility: 'public',
    featured: true
  },
  {
    name: 'xishuashua',
    repo: 'https://github.com/ioMayday/xishuashua',
    description:
      '「喜刷刷」学习小游戏：黑化忍者（黑话题库）与刷题高手闯关，纯前端实现，打开即玩。',
    tags: ['JavaScript', '小游戏', '练习'],
    visibility: 'public',
    language: 'JavaScript',
    featured: true
  },
  {
    name: 'd2l_ai',
    repo: 'https://github.com/ioMayday/d2l_ai',
    description:
      '《动手学深度学习》学习梳理：从 know_why 的理论原理，到 know_how 的实践踩坑，再到 know_story 的人物与思考。',
    tags: ['深度学习', '学习笔记'],
    visibility: 'public'
  },
  {
    name: 'pytools',
    repo: 'https://github.com/ioMayday/pytools',
    description:
      '常用 Python 脚本工具箱：音频处理、数据整理与自用提效脚本，持续沉淀可复用的工程小工具。',
    tags: ['Python', '工具链', '音频'],
    visibility: 'public',
    language: 'Python',
    featured: true
  },
  {
    name: 'leetcode_sol',
    repo: 'https://github.com/ioMayday/leetcode_sol',
    description: 'C/C++ 的 LeetCode 题解与优化记录，重点整理思路演进与边界条件。',
    tags: ['C', '算法', '题解'],
    visibility: 'public',
    language: 'C'
  },
  {
    name: 'my_code_pattern',
    repo: 'https://github.com/ioMayday/my_code_pattern',
    description: '常用代码模块与优秀编码技巧整理，例如递归调试时的缩进打印技巧。',
    tags: ['C', '代码模式', '技巧'],
    visibility: 'public',
    language: 'C'
  },
  {
    name: 'ArmedBrain',
    repo: 'https://github.com/ioMayday/ArmedBrain',
    description:
      '个人「大脑武器库」：把书籍与文章分类化地存下来，并通过公众号「来知晓」输出深度思考。',
    tags: ['读书', '知识体系', '写作'],
    visibility: 'public'
  },
  {
    name: 'MyArticles',
    repo: 'https://github.com/ioMayday/MyArticles',
    description:
      '跨平台个人文章汇总库：公众号、知乎与 CSDN 的原创与精选内容，也是本站博客的长期内容来源。',
    tags: ['Markdown', '写作', '内容管理'],
    visibility: 'private',
    featured: true
  },
  {
    name: 'little_lotus',
    repo: 'https://github.com/ioMayday/little_lotus',
    description:
      '「小荷花教室练功房」：创意源自噜妹儿，面向小学班级的课堂积分管理网页，以成长水位图记录学习与运动表现，纯前端单文件、数据本地保存。',
    tags: ['教育', '纯前端', '数据可视化'],
    visibility: 'private',
    featured: true
  }
]

export const featuredProjects = projects.filter((project) => project.featured)
