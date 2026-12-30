<div align="center">

# shengyuliu.com

**Agent-Native Platform Engineering — personal writing & engineering notes.**

[![Next.js 16](https://img.shields.io/badge/Next.js-16-1F1B18?style=flat-square&logo=nextdotjs&logoColor=FAF7F2)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-1F1B18?style=flat-square&logo=react&logoColor=FAF7F2)](https://react.dev/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-1F1B18?style=flat-square&logo=tailwindcss&logoColor=FAF7F2)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-1F1B18?style=flat-square&logo=typescript&logoColor=FAF7F2)](https://www.typescriptlang.org/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-9A4A2E?style=flat-square&logo=vercel&logoColor=FAF7F2)](https://shengyuliu.com)

[Live Site](https://shengyuliu.com) · [Writing](https://shengyuliu.com/blog) · [RSS Feed](https://shengyuliu.com/rss.xml) · [Agent Guide](./AGENTS.md)

</div>

---

## Overview

A static-first personal blog built from scratch with a warm literary paper aesthetic (`Paper` light mode and `Evening Study` dark mode). Articles live as local `.mdx` files validated at build time, compiled in React Server Components with zero client-side syntax-highlighting JavaScript, and prerendered cleanly on Vercel.

## Architecture

```mermaid
flowchart LR
    MDX["content/posts/*.mdx"] --> Loader["posts.ts<br/>gray-matter · zod · TOC"]
    Loader --> RSC["mdx.tsx<br/>@mdx-js/mdx · Shiki"]
    RSC --> Pages["SSG Routes<br/>/ · /blog/[slug] · /tags/[tag]"]
    Loader --> Search["/search-index.json"]
    Search --> Dialog["Native Dialog Search (⌘K)"]
    Loader --> Feeds["/rss.xml · /sitemap.xml · /opengraph-image"]
```

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **Framework** | Next.js 16 (App Router, Turbopack) + React 19 | Static & SSG rendering, native SEO & OG routes |
| **Styling** | Tailwind CSS v4 (`@theme inline`) + `next-themes` | CSS-first warm paper tokens synced with `color-scheme` |
| **Content** | `@mdx-js/mdx` + `gray-matter` + `zod` | Strict frontmatter validation & RSC MDX compilation |
| **Code Blocks** | `rehype-pretty-code` + `shiki` | Dual-theme highlighting (`vitesse-light` / `vitesse-dark`), zero client JS |
| **Search & TOC** | Native `<dialog>` + `github-slugger` | `⌘K` / `/` full-text search, sticky desktop TOC, collapsible mobile TOC |
| **Quality** | TypeScript (`strict`) · ESLint · Vitest | Automated type, lint, content schema, search, and RSS checks |

## Design Tokens

| Mode | Canvas | Surface | Ink | Muted | Accent |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Paper (Light)** | `#FAF7F2` | `#F2ECE1` | `#1F1B18` | `#635B53` | `#9A4A2E` |
| **Evening Study (Dark)** | `#161412` | `#201D1A` | `#EFEAE2` | `#A49B90` | `#D88A6C` |

Typography pairs **Newsreader** (serif headings) with **Inter** (prose capped at `65ch`) and **JetBrains Mono** (code blocks only), using `tabular-nums` for dates and reading times.

## Quick Start

Requires **Node.js >= 20.9.0** and **pnpm**.

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

| Command | Purpose |
| :--- | :--- |
| `pnpm dev` | Start local Turbopack development server |
| `pnpm typecheck` | Run strict TypeScript check (`tsc --noEmit`) |
| `pnpm lint` | Run ESLint (`eslint-config-next` flat config) |
| `pnpm test` | Run Vitest unit tests once (`tests/content.test.ts`) |
| `pnpm build` | Build production bundle and verify all static/SSG routes |
| `pnpm start` | Serve production build locally |

## Authoring Posts

Create a new file in `content/posts/` named `YYYY-MM-DD-your-slug.mdx` (the date prefix is stripped automatically from the URL):

```mdx
---
title: "Post Title"
date: "2026-12-30"
summary: "Concise one-sentence summary for cards and meta descriptions."
category: "Platform Engineering"
tags: ["Platform Engineering", "AI Agents"]
lang: "en"
featured: false
draft: false
---

Start body sections at `##` so sticky TOC extraction matches rendered headings.

<Callout type="note" title="Optional title">
  Supports `note`, `tip`, and `warning` variants.
</Callout>
```

> [!TIP]
> Set `draft: true` to preview work-in-progress posts in `pnpm dev` while excluding them automatically from production `pnpm build` output.

## Repository Layout

```text
├── content/posts/          # Local MDX articles
├── src/
│   ├── app/                # App Router pages, RSS, sitemap, robots, search index, OG images
│   ├── components/         # Layout shell, archive filter, MDX components, <dialog> search
│   ├── data/projects.ts    # Optional projects showcase entries
│   └── lib/                # Site config, post loader, Zod schema, MDX compiler, search, RSS
├── tests/                  # Vitest suite for frontmatter, TOC slugs, search, and RSS
└── AGENTS.md               # Engineering guardrails and verification checklist
```

## Deployment

Designed for zero-config deployment on **Vercel**:

1. Import `shengyu/blog` in Vercel (auto-detects Next.js 16 and `pnpm`).
2. Attach your custom domain (`shengyuliu.com`) under **Settings → Domains**.
3. Optionally configure `NEXT_PUBLIC_SITE_URL=https://shengyuliu.com` in **Environment Variables** (also used as the default fallback in `src/lib/site-config.ts`).
