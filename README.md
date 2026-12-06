# ioMayday.github.io

ioMayday 的个人主页，基于 [VitePress](https://vitepress.dev/) 构建，通过 GitHub Actions 部署到 GitHub Pages。

## 本地开发

```bash
npm install
npm run docs:dev
```

构建与预览：

```bash
npm run docs:build
npm run docs:preview
```

## 内容结构

| 路径 | 说明 |
| --- | --- |
| `docs/index.md` | 首页 |
| `docs/projects/index.md` | 项目汇总 |
| `docs/about/index.md` | 关于 |
| `docs/blog/index.md` | 博客列表 |
| `docs/blog/posts/` | 博客文章（自动收集） |
| `docs/.vitepress/theme/data/projects.ts` | 项目卡片数据 |
| `docs/.vitepress/theme/custom.css` | 主题样式 |

## 新增博客文章

在 `docs/blog/posts/` 下新建 `.md` 文件：

```markdown
---
title: 文章标题
date: 2026-12-06
category: 分类
tags: [标签一, 标签二]
description: 一句话摘要
---

正文内容。
```

文件会自动出现在 `/blog/` 列表中，并按日期倒序排列。

## 新增项目

编辑 `docs/.vitepress/theme/data/projects.ts`，在 `projects` 数组中增加一项。设置 `featured: true` 可同时出现在首页精选项目。

## 部署

首次部署前，在仓库 **Settings → Pages → Build and deployment** 中将 **Source** 设为 **GitHub Actions**。

之后每次推送到 `master` 分支，`.github/workflows/deploy.yml` 会自动构建并发布到 <https://iomayday.github.io/>。
