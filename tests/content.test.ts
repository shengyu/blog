import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  estimateReadingMinutes,
  extractHeadings,
  getAdjacentPosts,
  getAllCategories,
  getAllPosts,
  getAllTags,
  getPostsByTag,
  parsePostFile,
  resolveTagLabel,
  slugFromFilename,
  tagToSlug,
} from "@/lib/posts";
import { generateRssXml } from "@/lib/rss";
import { buildSearchIndex, filterSearchItems } from "@/lib/search";

const tempDirs: string[] = [];

function createTempPostsDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "blog-posts-test-"));
  tempDirs.push(dir);
  return dir;
}

function seedFixturePosts(dir: string) {
  fs.writeFileSync(
    path.join(dir, "2026-12-30-alpha.mdx"),
    `---
title: "AI-Native Platform Architecture"
date: "2026-12-30"
summary: "Why coding agents turn CI/CD into a feedback loop."
category: "Platform Engineering"
tags: ["AI Agents", "CI/CD"]
---
## Isolated sandboxes

Keep standing secrets out of agent containers.
`,
  );
  fs.writeFileSync(
    path.join(dir, "2026-12-18-beta.mdx"),
    `---
title: "构建零客户端开销的 MDX 流水线"
date: "2026-12-18"
summary: "结合 Zod 与 Shiki 实现双主题代码高亮。"
category: "工程实践"
tags: ["MDX", "CI/CD"]
---
## 服务端编译

使用 Shiki 预渲染语法高亮。
`,
  );
  fs.writeFileSync(
    path.join(dir, "2026-11-24-gamma.mdx"),
    `---
title: "Notes on Distributed Systems"
date: "2026-11-24"
summary: "Reliability patterns for 500 repositories."
category: "Platform Engineering"
tags: ["Distributed Systems"]
---
## Backpressure

Throttle concurrent merges safely.
`,
  );
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe("post parsing and metadata", () => {
  it("loads repository posts sorted newest first with valid fields", () => {
    const posts = getAllPosts();
    expect(posts.length).toBeGreaterThanOrEqual(1);

    for (let i = 1; i < posts.length; i += 1) {
      expect(posts[i - 1].date >= posts[i].date).toBe(true);
    }
  });

  it("derives clean slugs from dated filenames", () => {
    expect(slugFromFilename("2026-12-30-hello-world.mdx")).toBe("hello-world");
    expect(slugFromFilename("plain-slug.md")).toBe("plain-slug");
  });

  it("extracts headings while ignoring fenced code blocks and preserves Chinese slugs", () => {
    const markdown = `
## 为什么选择这套技术栈

\`\`\`bash
## 这是代码注释，不应出现在目录中
\`\`\`

### 在服务端完成 MDX 编译与校验
`;
    const headings = extractHeadings(markdown);
    expect(headings).toEqual([
      { id: "为什么选择这套技术栈", text: "为什么选择这套技术栈", depth: 2 },
      {
        id: "在服务端完成-mdx-编译与校验",
        text: "在服务端完成 MDX 编译与校验",
        depth: 3,
      },
    ]);
  });

  it("estimates reading minutes for mixed Chinese and English text", () => {
    const shortText = "这是一段简短测试文本。";
    expect(estimateReadingMinutes(shortText)).toBe(1);

    const longChinese = "写作".repeat(450); // 900 chars -> ~3 mins
    expect(estimateReadingMinutes(longChinese)).toBe(3);
  });

  it("filters drafts when includeDrafts is false and rejects invalid frontmatter", () => {
    const dir = createTempPostsDir();
    fs.writeFileSync(
      path.join(dir, "2026-12-01-published.mdx"),
      `---
title: "Published"
date: "2026-12-01"
summary: "Summary"
category: "工程"
tags: ["Next.js"]
lang: "en"
---
Body text.
`,
    );
    fs.writeFileSync(
      path.join(dir, "2026-12-02-wip.mdx"),
      `---
title: "WIP Draft"
date: "2026-12-02"
summary: "Draft summary"
category: "工程"
tags: ["Next.js"]
draft: true
---
Draft body.
`,
    );

    const published = getAllPosts({ postsDir: dir, includeDrafts: false });
    expect(published).toHaveLength(1);
    expect(published[0].lang).toBe("en");
    expect(getAllPosts({ postsDir: dir, includeDrafts: true })).toHaveLength(2);

    const badFile = path.join(dir, "bad.mdx");
    fs.writeFileSync(
      badFile,
      `---
title: "Missing date"
summary: "Oops"
category: "工程"
tags: ["Next.js"]
---
Body
`,
    );
    expect(() => parsePostFile(badFile, "bad")).toThrow(/Invalid frontmatter/);
  });
});

describe("tags, categories, search, and RSS", () => {
  it("aggregates tags, categories, and adjacent post links", () => {
    const dir = createTempPostsDir();
    seedFixturePosts(dir);
    const posts = getAllPosts({ postsDir: dir });
    const tags = getAllTags(posts);
    const categories = getAllCategories(posts);

    expect(tags.length).toBe(4);
    expect(categories.length).toBe(2);

    const cicdPosts = getPostsByTag("ci-cd", posts);
    expect(cicdPosts).toHaveLength(2);
    expect(tagToSlug("CI/CD")).toBe("ci-cd");
    expect(tagToSlug("AI Agents")).toBe("ai-agents");
    expect(resolveTagLabel("ci-cd", posts)).toBe("CI/CD");

    const middle = posts[1];
    const adjacent = getAdjacentPosts(middle.slug, posts);
    expect(adjacent.newer?.slug).toBe(posts[0].slug);
    expect(adjacent.older?.slug).toBe(posts[2].slug);
  });

  it("matches Chinese and English queries in search index", () => {
    const dir = createTempPostsDir();
    seedFixturePosts(dir);
    const posts = getAllPosts({ postsDir: dir });
    const index = buildSearchIndex(posts);

    const englishResults = filterSearchItems(index, "coding agents");
    expect(englishResults[0]?.slug).toBe("alpha");

    const chineseResults = filterSearchItems(index, "双主题");
    expect(chineseResults[0]?.slug).toBe("beta");

    const emptyResults = filterSearchItems(index, "不存在的关键词xyz");
    expect(emptyResults).toHaveLength(0);
  });

  it("generates valid RSS 2.0 XML with escaped entities", () => {
    const posts = getAllPosts();
    const xml = generateRssXml(posts);

    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml).toContain('<rss version="2.0"');
    expect(xml).toContain("<item>");
    expect(xml).toContain(`/blog/${posts[0].slug}`);
  });
});
