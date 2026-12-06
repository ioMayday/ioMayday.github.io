# ioMayday.github.io

ioMayday 的个人主页，基于 [VitePress](https://vitepress.dev/) 构建，通过 GitHub Actions 部署到 GitHub Pages。博客文章在构建时从私有仓库 `MyArticles` 自动同步，原始 Markdown 不会提交到公开仓库。

- 项目页汇总公开仓库与私有仓库的主题介绍。
- 博客页会自动收集 `docs/blog/posts/` 下的 Markdown 文章并按日期排序，新增文章只需要放入文件。
- 站点支持本地搜索、深浅色主题与移动端布局。

## 本地开发

```bash
npm install
npm run docs:dev
```

`docs:dev` 和 `docs:build` 前会自动执行文章同步。默认从 `../../MyArticles` 读取，也可以用环境变量指定：

```bash
ARTICLES_REPO=/path/to/MyArticles npm run sync:articles
```

构建与预览：

```bash
npm run docs:build
npm run docs:preview
```

## 内容结构

| 路径                                       | 说明                                 |
| ------------------------------------------ | ------------------------------------ |
| `docs/index.md`                          | 首页                                 |
| `docs/projects/index.md`                 | 项目汇总                             |
| `docs/about/index.md`                    | 关于                                 |
| `docs/blog/index.md`                     | 博客列表（分类、标签、时间线）       |
| `docs/blog/posts/`                       | 手写博客文章                         |
| `docs/blog/articles/`                    | 从 `MyArticles` 生成，已 gitignore |
| `scripts/sync-articles.mjs`              | 私有文章同步脚本                     |
| `docs/.vitepress/theme/data/projects.ts` | 项目卡片数据                         |
| `docs/.vitepress/theme/custom.css`       | 主题样式                             |
| `.github/workflows/deploy.yml`           | GitHub Pages 部署                    |

## 私有文章同步

同步脚本会递归读取 `MyArticles` 中的 `公众号推文`、`知乎`、`跨平台`、`转载` 四个目录，并自动完成：

- GBK / GB18030 编码转换为 UTF-8。
- 提取标题、日期、分类、标签、作者与摘要。
- 文件名中的 `YYMMDD` 作为发布日期；没有日期的文章使用 git 首次提交日期。
- `跨平台` 下的技术子目录转换为分类，例如 `LeetCode刷题` → `LeetCode`、`语音处理` → `语音处理`。
- 跳过重复文章、`draft: true` 文章与文件名含「草稿 / draft」的文件。
- 清理 `[toc]`、失效的 Windows 本地图片路径，并转义会被 Vue 误判为标签的普通文本。

生成的文章只存在于构建现场，不会提交到公开仓库。

### 配置私有仓访问

1. 在 GitHub **Settings → Developer settings → Personal access tokens → Fine-grained tokens** 新建令牌：
   - Repository access：仅选择 `MyArticles`。
   - Permissions：`Contents` 设为 **Read-only**。
2. 打开公开仓库 **Settings → Secrets and variables → Actions**，新建 Secret：
   - Name：`DOCS_REPO_TOKEN`
   - Secret：粘贴上一步的令牌。
3. 推送 `master` 或手动运行 `Deploy to GitHub Pages`。

没有配置 `DOCS_REPO_TOKEN` 时，构建会自动跳过私有文章，站点仍会使用 `docs/blog/posts/` 中的手写文章。

### 自动更新时机

- 推送到公开仓库 `master`。
- 手动运行 `Deploy to GitHub Pages`。
- 外部仓库发送 `repository_dispatch` 事件 `update-articles`。
- 每天 UTC 20:00 定时兜底同步。

如需私有仓库一更新就立即部署，需要在 `MyArticles` 仓库中放一个**对公开仓库有写权限**的 PAT：

- Token 的 Repository access 选择 `ioMayday/ioMayday.github.io`，**不是** `MyArticles`。
- Permissions 选择 `Contents: Read and write`，不是 `Actions`。
- Secret 名称 `SITE_DISPATCH_TOKEN`，必须添加在 **`MyArticles`** 仓库的 Settings → Secrets and variables → Actions 中。
- `MyArticles` 的 Actions 必须是启用状态。

```yaml
name: Trigger Site Build

on:
  push:
    branches: [master]
  workflow_dispatch:

jobs:
  trigger:
    runs-on: ubuntu-latest
    env:
      GH_TOKEN: ${{ secrets.SITE_DISPATCH_TOKEN }}
    steps:
      - name: Check dispatch token
        run: |
          if [ -z "$GH_TOKEN" ]; then
            echo "::error::Missing SITE_DISPATCH_TOKEN in MyArticles repository secrets."
            exit 1
          fi

      - name: Dispatch public site build
        run: gh api --method POST /repos/ioMayday/ioMayday.github.io/dispatches -f event_type=update-articles
```

配置后到 `MyArticles` → **Actions → Trigger Site Build → Run workflow** 手动测试。成功时，公开仓库的 Actions 会新增一条 `repository_dispatch` 运行记录。若没有记录，优先检查 Secret 所在仓库、Token 权限范围和 Actions 是否启用。

## 新增手写文章

在 `docs/blog/posts/` 下新建 `.md` 文件：

```markdown
---
title: 文章标题
date: 2026-12-06
category: 分类
tags: [标签一, 标签二]
author: 来知晓
description: 一句话摘要
---

正文内容。
```

文件会自动出现在 `/blog/` 列表与时间线中。

## 新增项目

编辑 `docs/.vitepress/theme/data/projects.ts`，在 `projects` 数组中增加一项。设置 `featured: true` 可同时出现在首页精选项目。

## 部署

首次部署前，在仓库 **Settings → Pages → Build and deployment** 中将 **Source** 设为 **GitHub Actions**。

之后每次推送到 `master` 分支，`.github/workflows/deploy.yml` 会自动构建并发布到 [https://iomayday.github.io/](https://iomayday.github.io/)。

## 隐私提醒

同步后的文章虽然不会以 Markdown 源码提交到公开仓库，但构建出的 HTML 页面是公开的。不要在同步目录中放置密钥、客户信息等不能公开的内容；草稿文章请加 `draft: true` 或在文件名中标注「草稿 / draft」。
