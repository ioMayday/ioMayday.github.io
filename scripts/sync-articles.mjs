#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sourceRoot = path.resolve(
  process.env.ARTICLES_REPO || path.join(projectRoot, '../../MyArticles')
)
const outRoot = path.join(projectRoot, 'docs/blog/articles')
const author = '来知晓'

const sourceDirs = ['公众号推文', '知乎', '跨平台', '转载']
const categoryLabels = {
  LeetCode刷题: 'LeetCode',
  Python世界: 'Python'
}
const platformPriority = {
  公众号推文: 0,
  知乎: 1,
  转载: 2,
  跨平台: 3
}

const tagRules = [
  { tag: '算法', re: /LeetCode|算法|题解|二分|动态规划|回溯|DFS|BFS|滑窗|递归|排序|二叉树|链表|栈|队列|KMP/i },
  { tag: 'C/C++', re: /\bC\+\+|C刷题|C学习|C实践|C语言|指针|qsort|sizeof|const|内存|宏定义|gdb|gcc|makefile|左值|右值|补码/i },
  { tag: 'Python', re: /Python|pandas|numpy|pip|脚本/i },
  { tag: 'AI', re: /机器学习|深度学习|神经网络|TensorFlow|PyTorch|Kmeans|MNIST|模型训练|人工智能|\bAI\b/i },
  { tag: '音频', re: /语音|音频|PCM|WAV|编码|霍夫曼|采样|分贝|\bdB\b|降噪|回声/i },
  { tag: '工具', re: /工具|神器|效率|VSCode|Git|Ubuntu|Windows|Mac|软件|插件|快捷键|Markdown/i },
  { tag: '读书', re: /读书|阅读|书评|《|读后感/i },
  { tag: '投资', re: /投资|理财|股票|基金|巴菲特|段永平|滚雪球|价值投资/i },
  { tag: '职场', re: /职场|同事|领导|华为|菊厂|面试|晋升|涨薪|管理|沟通/i },
  { tag: '学习', re: /学习|入门|教程|方法|知识体系|成长|复盘/i },
  { tag: '写作', re: /写作|文章|表达/i },
  { tag: '创业', re: /创业|商业|公司|企业家|乔布斯|任正非|黄峥|张一鸣/i },
  { tag: '经济', re: /经济|金融|市场/i },
  { tag: '科技', re: /芯片|科技|5G|通信|自动驾驶|计算机视觉/i },
  { tag: '生活', re: /生活|健康|熬夜|睡眠|运动|跑步/i },
  { tag: '人文', re: /电影|音乐|艺术|历史|哲学|人生|人文/i }
]

function fail(message) {
  console.error(`[sync-articles] ${message}`)
  process.exit(1)
}

function warnAndExit(message) {
  fs.rmSync(outRoot, { recursive: true, force: true })
  console.warn(`[sync-articles] ${message}`)
  process.exit(0)
}

if (!fs.existsSync(sourceRoot)) {
  warnAndExit(`未找到文章仓库 ${sourceRoot}，跳过同步（站点仍会使用已有示例文章）`)
}

const hasSource = sourceDirs.some((dir) => fs.existsSync(path.join(sourceRoot, dir)))
if (!hasSource) {
  warnAndExit(`文章仓库 ${sourceRoot} 中没有找到文章目录，跳过同步`)
}

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules' || entry.name.startsWith('.')) continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full, files)
    else if (entry.isFile() && entry.name.endsWith('.md') && entry.name !== 'README.md') files.push(full)
  }
  return files
}

function decode(buffer) {
  const data = buffer[0] === 0xef && buffer[1] === 0xbb && buffer[2] === 0xbf ? buffer.subarray(3) : buffer
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(data)
  } catch {
    return new TextDecoder('gb18030').decode(data)
  }
}

function stripFrontmatter(text) {
  if (!text.startsWith('---\n')) return text
  const end = text.indexOf('\n---', 3)
  if (end === -1) return text
  return text.slice(end + 4).replace(/^\n+/, '')
}

function isDraft(text, filename) {
  if (/草稿|draft/i.test(path.basename(filename))) return true
  const frontmatter = text.match(/^---\n([\s\S]*?)\n---/)
  return Boolean(frontmatter && /^draft:\s*true\s*$/im.test(frontmatter[1]))
}

function cleanInline(text) {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`~]/g, '')
    .replace(/<[^>]+>/g, '')
    .trim()
}

function filenameTitle(filename) {
  return path.basename(filename, '.md').replace(/^\d{6}_/, '').trim()
}

function extractTitle(text, filename) {
  const fallback = filenameTitle(filename)
  const lines = text.split('\n').slice(0, 30)
  for (const line of lines) {
    const match = line.match(/^#\s+(.+?)\s*$/)
    if (!match) continue
    const title = cleanInline(match[1])
    if (title.length >= 2 && !/^[-_*=~\s]+$/.test(title) && !/coding[:=]/i.test(title)) return title
  }
  return fallback
}

function parseFilenameDate(filename) {
  const match = path.basename(filename).match(/^(\d{2})(\d{2})(\d{2})_/)
  if (!match) return ''
  const year = 2000 + Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(Date.UTC(year, month - 1, day))
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return ''
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function gitDate(relativePath) {
  const git = (args) => {
    try {
      return execFileSync('git', ['-C', sourceRoot, ...args], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore']
      }).trim()
    } catch {
      return ''
    }
  }
  const added = git(['log', '--diff-filter=A', '--follow', '--format=%ad', '--date=short', '--', relativePath])
  if (added) return added.split('\n').pop()
  const last = git(['log', '-1', '--format=%ad', '--date=short', '--', relativePath])
  return last.split('\n').pop() || ''
}

function resolveCategory(relativePath) {
  const parts = relativePath.split(path.sep)
  const top = parts[0]
  const platform = top === '公众号推文' ? '公众号' : top
  let category = platform
  if (top === '跨平台' && parts.length > 2) {
    category = categoryLabels[parts[1]] || parts[1]
  }
  return { platform, category }
}

function buildTags(title, category) {
  const tags = []
  for (const rule of tagRules) {
    if (tags.length >= 3) break
    if (rule.re.test(title) && !tags.includes(rule.tag)) tags.push(rule.tag)
  }
  if (!tags.length) tags.push(['公众号', '知乎', '转载', '跨平台'].includes(category) ? '随笔' : category)
  return tags.slice(0, 3)
}

function buildDescription(text, category) {
  const lines = text.split('\n')
  const buffer = []
  let inFence = false
  for (const raw of lines) {
    const line = raw.trim()
    if (line.startsWith('```')) {
      inFence = !inFence
      continue
    }
    if (inFence) continue
    if (!line) {
      if (buffer.length) break
      continue
    }
    if (
      line.startsWith('#') ||
      line.startsWith('>') ||
      line.startsWith('![') ||
      line.startsWith('---') ||
      line.startsWith('<') ||
      line.startsWith('@[toc]') ||
      line.startsWith('[toc]') ||
      /^\*\*目录\*\*/.test(line) ||
      /^(标题|作者|公众号|来源|简介)[:：]/.test(line) ||
      /^\*\*Git项目地址\*\*/.test(line)
    ) {
      if (buffer.length) break
      continue
    }
    buffer.push(line)
    if (buffer.join(' ').length >= 120) break
  }
  const textOnly = cleanInline(buffer.join(' ')).replace(/\s+/g, ' ').trim()
  if (!textOnly) return `${category}主题文章，来自来知晓的长期记录。`
  return textOnly.length > 100 ? `${textOnly.slice(0, 100)}…` : textOnly
}

function sanitizeAngles(text) {
  let inFence = false
  return text
    .split('\n')
    .map((line) => {
      const trimmed = line.trim()
      if (trimmed.startsWith('```') || trimmed.startsWith('~~~')) {
        inFence = !inFence
        return line
      }
      if (inFence || /^( {4}|\t)/.test(line)) return line
      return line
        .split(/(`[^`]*`)/)
        .map((part, index) => {
          if (index % 2 === 1) return part
          return part.replace(/<(?!(?:br|img)\b|\/[a-z]|!--|!doctype|https?:\/\/|mailto:)/gi, '&lt;')
        })
        .join('')
    })
    .join('\n')
}

function cleanBody(text) {
  let body = stripFrontmatter(text).replace(/\r\n?/g, '\n').replace(/﻿/g, '')
  body = body
    .split('\n')
    .filter((line, index) => {
      const trimmed = line.trim()
      if (/^@?\[toc\](\(.*\))?$/i.test(trimmed)) return false
      if (/^\**目录\**$/.test(trimmed)) return false
      if (/^(标题|题目)[:：]/.test(trimmed)) return false
      if (index < 20 && /^>\s*(作者|公众号|简介)[:：]/.test(trimmed)) return false
      if (index < 20 && /^\*\*公众号\*\*[:：]/.test(trimmed)) return false
      return true
    })
    .join('\n')
  body = body.replace(/!\[[^\]]*\]\((?:[A-Za-z]:[\\/])[^)]*\)/g, '')
  body = body.replace(/<img\b[^>]*src=["'](?:[A-Za-z]:[\\/])[^>]*>/gi, '')
  body = sanitizeAngles(body)
  return body.replace(/^\n+/, '').replace(/\n{3,}/g, '\n\n').trim()
}

function slugify(title) {
  const slug = title
    .replace(/[`~!@#$%^&*()+=_[\]{}\\|;:'",.<>/?，。！？：；、（）【】“”‘’·…—–]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)
  return slug || 'article'
}

function normalizeTitle(title) {
  return title.replace(/[\s\-_—，。！？：；、“”‘’（）()\[\]【】:,.!?]/g, '').toLowerCase()
}

function metaHtml(date, category, tags) {
  const parts = [`<span>作者：${author}</span>`]
  if (date) parts.push(`<span>${date}</span>`)
  parts.push(`<span class="post-meta__category">${category}</span>`)
  if (tags.length) parts.push(`<span class="post-meta__tags">${tags.map((tag) => `#${tag}`).join(' ')}</span>`)
  return `<div class="post-meta">\n  ${parts.join('\n  ')}\n</div>`
}

function composeBody(body, title, meta) {
  const lines = body.split('\n')
  const h1Index = lines.findIndex((line) => /^#\s+/.test(line))
  if (h1Index === -1) return `# ${title}\n\n${meta}\n\n${body}`.trim()
  lines[h1Index] = `# ${title}`
  lines.splice(h1Index + 1, 0, '', meta)
  return lines.join('\n').trim()
}

function writeArticle(article) {
  const frontmatter = [
    '---',
    `title: ${JSON.stringify(article.title)}`,
    article.date ? `date: ${article.date}` : null,
    `category: ${JSON.stringify(article.category)}`,
    `platform: ${JSON.stringify(article.platform)}`,
    `tags: ${JSON.stringify(article.tags)}`,
    `author: ${JSON.stringify(author)}`,
    `description: ${JSON.stringify(article.description)}`,
    '---'
  ]
    .filter(Boolean)
    .join('\n')

  const content = `${frontmatter}\n\n${article.body}\n`
  fs.writeFileSync(path.join(outRoot, article.filename), content, 'utf8')
}

const files = sourceDirs
  .flatMap((dir) => {
    const full = path.join(sourceRoot, dir)
    return fs.existsSync(full) ? walk(full) : []
  })
  .sort()

const candidates = []
let drafts = 0
for (const file of files) {
  const relativePath = path.relative(sourceRoot, file)
  const text = decode(fs.readFileSync(file))
  if (isDraft(text, file)) {
    drafts += 1
    continue
  }
  const { platform, category } = resolveCategory(relativePath)
  const title = extractTitle(text, file)
  const date = parseFilenameDate(file) || gitDate(relativePath)
  const tags = buildTags(title, category)
  const description = buildDescription(text, category)
  const body = cleanBody(text)

  candidates.push({
    relativePath,
    platform,
    category,
    title,
    date,
    tags,
    description,
    body,
    priority: platformPriority[relativePath.split(path.sep)[0]] ?? 9
  })
}

const byTitle = new Map()
let duplicates = 0
for (const article of candidates) {
  const key = `${normalizeTitle(article.title)}|${article.date}`
  const existing = byTitle.get(key)
  if (!existing) {
    byTitle.set(key, article)
    continue
  }
  duplicates += 1
  if (article.priority < existing.priority) byTitle.set(key, article)
}

const selected = [...byTitle.values()].sort((a, b) => {
  if (a.date && b.date && a.date !== b.date) return b.date.localeCompare(a.date)
  if (a.date && !b.date) return -1
  if (!a.date && b.date) return 1
  return a.title.localeCompare(b.title, 'zh-CN')
})

fs.rmSync(outRoot, { recursive: true, force: true })
fs.mkdirSync(outRoot, { recursive: true })

const usedFilenames = new Set()
const categoryCount = {}
for (const article of selected) {
  let slug = slugify(article.title)
  let filename = `${article.date || 'undated'}-${slug}.md`
  let index = 2
  while (usedFilenames.has(filename)) {
    filename = `${article.date || 'undated'}-${slug}-${index}.md`
    index += 1
  }
  usedFilenames.add(filename)
  article.filename = filename
  article.body = composeBody(article.body, article.title, metaHtml(article.date, article.category, article.tags))
  writeArticle(article)
  categoryCount[article.category] = (categoryCount[article.category] || 0) + 1
}

const categories = Object.entries(categoryCount)
  .sort((a, b) => b[1] - a[1])
  .map(([name, count]) => `${name} ${count}`)
  .join(' / ')

console.log(`[sync-articles] 已同步 ${selected.length} 篇（跳过重复 ${duplicates} 篇，草稿 ${drafts} 篇）`)
console.log(`[sync-articles] 分类：${categories}`)
console.log(`[sync-articles] 输出：${path.relative(projectRoot, outRoot)}`)
