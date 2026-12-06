import { createContentLoader } from 'vitepress'

export interface Post {
  title: string
  url: string
  date: string
  category: string
  tags: string[]
  description: string
}

declare const data: Post[]
export { data }

export default createContentLoader('blog/posts/*.md', {
  excerpt: true,
  transform(raw): Post[] {
    return raw
      .map(({ url, frontmatter }) => ({
        title: frontmatter.title as string,
        url,
        date: frontmatter.date as string,
        category: (frontmatter.category as string) ?? '随笔',
        tags: (frontmatter.tags as string[]) ?? [],
        description: (frontmatter.description as string) ?? ''
      }))
      .sort((a, b) => +new Date(b.date) - +new Date(a.date))
  }
})
