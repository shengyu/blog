# AGENTS.md

Guidance for coding and writing agents working in this repository.

## Project Overview

Personal blog rebuilt from scratch with a **warm literary paper reading aesthetic** and deployed on **Vercel**.

- **Framework**: Next.js 16 (App Router, Turbopack), React 19, TypeScript (`strict`)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/postcss`, CSS-first `@theme inline`, `@custom-variant dark`)
- **Content**: Local MDX files in `content/posts/*.mdx`, parsed with `gray-matter` + `zod`, compiled in React Server Components via `@mdx-js/mdx`
- **Syntax Highlighting**: `rehype-pretty-code` + `shiki` (`vitesse-light` / `vitesse-dark` dual CSS-variable themes, zero client JS)
- **Theme**: `next-themes` (`attribute="class"`, `defaultTheme="system"`, `enableSystem`) synced with CSS `color-scheme`
- **Package Manager**: `pnpm` (`Node.js >= 20.9.0`)
- **Testing**: Vitest (`tests/**/*.test.ts`)

## Commands

```bash
pnpm dev        # Start local dev server (http://localhost:3000)
pnpm typecheck  # TypeScript strict check (tsc --noEmit)
pnpm lint       # ESLint (eslint-config-next flat config)
pnpm test       # Run unit tests once (vitest run)
pnpm test:watch # Run unit tests in watch mode
pnpm build      # Production build & static prerender verification
pnpm start      # Serve production build locally
```

## Repository Structure

```text
content/posts/              # Blog articles (.mdx); files prefixed with "_" are ignored
src/
  app/
    layout.tsx              # Root layout, Google Fonts, ThemeProvider, Header/Footer, SearchDialog
    globals.css             # Tailwind v4 tokens, editorial prose styles, Shiki & <dialog> CSS
    page.tsx                # Homepage (editorial masthead + latest posts + project preview)
    blog/page.tsx           # Year-grouped archive with category tabs & tag links
    blog/[slug]/page.tsx    # SSG article detail page + sticky TOC + JSON-LD BlogPosting
    tags/[tag]/page.tsx     # SSG per-tag archive (supports Chinese & English tags)
    projects/page.tsx       # Projects showcase (data from src/data/projects.ts)
    about/page.tsx          # Author bio & Colophon
    rss.xml/route.ts        # Static RSS 2.0 feed
    search-index.json/route.ts # Static full-text search index
    sitemap.ts              # Dynamic sitemap covering all static, post, and tag routes
    robots.ts               # robots.txt
    opengraph-image.tsx     # Default 1200x630 warm-paper OG card
    blog/[slug]/opengraph-image.tsx # Per-post 1200x630 OG card
  components/
    layout/                 # SiteHeader, SiteFooter, ThemeProvider, ThemeToggle
    blog/                   # PostArchiveClient
    mdx/                    # mdx-components, Callout, Figure, PreBlock, TableOfContents
    search/                 # SearchDialog (native <dialog>, Cmd/Ctrl+K and "/")
  data/
    projects.ts             # Structured project entries
  lib/
    site-config.ts          # Central site metadata, author bio, nav links, site URL
    posts.ts                # Post loader, Zod schema, reading time, TOC extraction, aggregators
    mdx.tsx                 # RSC MDX evaluation & rehype/remark pipeline
    search.ts               # Search index builder & multi-token scoring filter
    rss.ts                  # RSS 2.0 XML builder
tests/
  content.test.ts           # Unit tests for parsing, TOC slugs, search, and RSS
```

## Authoring Blog Posts

1. Place articles in `content/posts/` using the naming convention `YYYY-MM-DD-your-slug.mdx`. The URL slug automatically strips the leading `YYYY-MM-DD-` date prefix.
2. Required and optional YAML frontmatter (validated strictly by `postFrontmatterSchema` in `src/lib/posts.ts`):

```yaml
---
title: "Post title"              # Required, non-empty string
date: "2026-12-30"               # Required, YYYY-MM-DD
updated: "2026-12-31"            # Optional, YYYY-MM-DD
summary: "One-sentence summary"  # Required, non-empty string
category: "Platform Engineering" # Required, non-empty string
tags: ["Platform Engineering"]   # Required, non-empty string array (auto-deduplicated)
lang: "en"                       # Optional BCP-47 language tag applied to <article lang> and JSON-LD
featured: false                  # Optional, default false
draft: false                     # Optional, default false (hidden in production builds)
---
```

3. **Heading hierarchy**: Start body headings at `##` (`h2`) and `###` (`h3`). Do not use `#` (`h1`) inside MDX body content because the page renders the post `title` as `<h1>`, and TOC extraction tracks `h2` / `h3` using `github-slugger` (matching `rehype-slug`).
4. **Custom MDX components** (registered globally in `src/components/mdx/mdx-components.tsx`):
   - `<Callout type="note | tip | warning" title="...">...</Callout>`
   - `<Figure src="/images/..." alt="..." caption="..." />`
   - Fenced code blocks support `title="path/to/file.ts"` and line highlights `{2,4-6}`, rendered with a language header and one-click copy button.
5. **Personalization**: Update site identity, bio, and links in `src/lib/site-config.ts`, and project listings in `src/data/projects.ts`.

## Architecture & Implementation Guardrails

- **Next.js 16 async route APIs**: `params` and `searchParams` are `Promise`s; always `await` them in pages, metadata generators, and OG routes.
- **Turbopack file tracing**: Keep `/*turbopackIgnore: true*/` on dynamic test-override `fs` calls in `src/lib/posts.ts` so production builds do not trace the entire repository.
- **React 19 ESLint compliance**: Do not call `setState` synchronously inside `useEffect`. Use `useSyncExternalStore` for client-hydration checks (as in `ThemeToggle.tsx`).
- **Shiki inline vs. block code**: Keep `defaultLang: { block: "plaintext" }` in `src/lib/mdx.tsx` and keep block `display: grid` CSS scoped to `figure[data-rehype-pretty-code-figure] pre > code` so inline `<code>` never renders as a block element.
- **Sticky TOC layout**: Both the grid column wrapper in `src/app/blog/[slug]/page.tsx` and `<aside>` in `TableOfContents.tsx` must retain `h-full` so `sticky top-24` has full article scroll height.
- **Native `<dialog>` search modal**: Open with `showModal()`, do not add redundant `role="dialog"` / `aria-modal` / manual Esc handlers, keep `closedby="any"` with the pointer-outside fallback, keep `overscroll-behavior: contain` on `dialog:modal` and `dialog::backdrop`, and auto-close on `pathname` changes.
- **OpenGraph (`next/og`)**: Any `<div>` with multiple children inside `opengraph-image.tsx` must declare `display: "flex"`. Avoid fetching remote fonts at build time so builds stay fast and reliable.

## Visual Design Discipline

- **Palette**:
  - Light ("Paper"): `--bg: #faf7f2`, `--surface: #f2ece1`, `--ink: #1f1b18`, `--muted: #635b53`, `--accent: #9a4a2e`, `--border: #e5ddd0`
  - Dark ("Evening Study"): `--bg: #161412`, `--surface: #201d1a`, `--ink: #efeae2`, `--muted: #a49b90`, `--accent: #d88a6c`, `--border: #2e2925`
- **Typography**: `Newsreader` (serif headings) + `Inter` (body prose capped at `65ch`) + `JetBrains Mono` (code only). Use `tabular-nums` for dates, reading times, and counts.
- **Restraint**: Open directly into content (no marketing hero banners), start sections directly with headings (no eyebrow kickers or decorative non-interactive pills/badges), separate lists with whitespace and `1px` hairline borders, and never use `transition-all`.

## Verification Checklist

Before committing or pushing changes:

1. Run `pnpm typecheck && pnpm lint && pnpm test`.
2. Run `pnpm build` and confirm all static/SSG routes prerender cleanly with zero warnings.
3. For layout, theme, or MDX component changes, verify both desktop (`1440×900`) and mobile (`390×844`) views in light and dark modes with zero horizontal overflow or console errors.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
