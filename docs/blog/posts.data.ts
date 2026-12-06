import { createContentLoader } from 'vitepress'

export interface Post {
  title: string
  url: string
  date: string
  year: string
  category: string
  platform: string
  tags: string[]
  author: string
  description: string
}

declare const data: Post[]
export { data }

function normalizeDate(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  if (typeof value === 'string') return value.slice(0, 10)
  return ''
}

export default createContentLoader(['blog/posts/*.md', 'blog/articles/*.md'], {
  transform(raw): Post[] {
    return raw
      .map(({ url, frontmatter }) => {
        const date = normalizeDate(frontmatter.date)
        return {
          title: (frontmatter.title as string) ?? '未命名文章',
          url,
          date,
          year: date ? date.slice(0, 4) : '未标注日期',
          category: (frontmatter.category as string) ?? '随笔',
          platform: (frontmatter.platform as string) ?? '',
          tags: (frontmatter.tags as string[]) ?? [],
          author: (frontmatter.author as string) ?? '来知晓',
          description: (frontmatter.description as string) ?? ''
        }
      })
      .sort((a, b) => {
        if (a.date && b.date) return b.date.localeCompare(a.date)
        if (a.date) return -1
        if (b.date) return 1
        return a.title.localeCompare(b.title, 'zh-CN')
      })
  }
})
