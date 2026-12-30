import fs from "node:fs";
import path from "node:path";
import GithubSlugger from "github-slugger";
import matter from "gray-matter";
import { z } from "zod";
import { tagToSlug } from "./slug";

export { tagToSlug };

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export const postFrontmatterSchema = z.object({
  title: z.string().trim().min(1, "title cannot be empty"),
  date: z
    .union([z.string(), z.date()])
    .transform((val) =>
      val instanceof Date ? val.toISOString().slice(0, 10) : val.trim(),
    )
    .refine((val) => DATE_PATTERN.test(val), "date must use YYYY-MM-DD format"),
  updated: z
    .union([z.string(), z.date()])
    .optional()
    .transform((val) => {
      if (val === undefined) return undefined;
      return val instanceof Date ? val.toISOString().slice(0, 10) : val.trim();
    })
    .refine(
      (val) => val === undefined || DATE_PATTERN.test(val),
      "updated must use YYYY-MM-DD format",
    ),
  summary: z.string().trim().min(1, "summary cannot be empty"),
  category: z.string().trim().min(1, "category cannot be empty"),
  tags: z
    .array(z.string().trim().min(1))
    .min(1, "at least one tag is required")
    .transform((tags) => Array.from(new Set(tags))),
  lang: z.string().trim().min(2).optional(),
  draft: z.boolean().optional().default(false),
  featured: z.boolean().optional().default(false),
});

export type PostFrontmatter = z.infer<typeof postFrontmatterSchema>;

export interface TocHeading {
  id: string;
  text: string;
  depth: 2 | 3;
}

export interface PostSummary extends PostFrontmatter {
  slug: string;
  readingMinutes: number;
  headings: TocHeading[];
  plainText: string;
}

export interface PostDetail extends PostSummary {
  content: string;
}

export interface TagCount {
  tag: string;
  count: number;
}

export interface CategoryCount {
  category: string;
  count: number;
}

const DEFAULT_POSTS_DIR = path.join(process.cwd(), "content", "posts");

export function estimateReadingMinutes(markdown: string): number {
  const withoutCode = markdown.replace(/```[\s\S]*?```/g, " ");
  const cjkMatches = withoutCode.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) ?? [];
  const latinMatches =
    withoutCode
      .replace(/[\u4e00-\u9fff\u3400-\u4dbf]/g, " ")
      .match(/[A-Za-z0-9_]+/g) ?? [];

  const minutes = cjkMatches.length / 300 + latinMatches.length / 200;
  return Math.max(1, Math.ceil(minutes));
}

export function stripMarkdownToPlainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_~>|-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractHeadings(markdown: string): TocHeading[] {
  const slugger = new GithubSlugger();
  const headings: TocHeading[] = [];
  const lines = markdown.split(/\r?\n/);
  let inFence = false;
  let fenceChar = "";

  for (const line of lines) {
    const trimmed = line.trim();
    const fenceMatch = trimmed.match(/^(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1][0];
      if (!inFence) {
        inFence = true;
        fenceChar = marker;
      } else if (marker === fenceChar) {
        inFence = false;
        fenceChar = "";
      }
      continue;
    }

    if (inFence) continue;

    const headingMatch = line.match(/^(#{2,3})\s+(.+?)\s*#*\s*$/);
    if (!headingMatch) continue;

    const depth = headingMatch[1].length as 2 | 3;
    const rawText = headingMatch[2]
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[*_~]/g, "")
      .trim();

    if (!rawText) continue;

    headings.push({
      id: slugger.slug(rawText),
      text: rawText,
      depth,
    });
  }

  return headings;
}

export function slugFromFilename(filename: string): string {
  return filename
    .replace(/\.mdx?$/i, "")
    .replace(/^\d{4}-\d{2}-\d{2}-/, "")
    .trim()
    .toLowerCase();
}

export function parsePostFile(filePath: string, slug: string): PostDetail {
  const raw = fs.readFileSync(/*turbopackIgnore: true*/ filePath, "utf-8");
  const { data, content } = matter(raw);
  const parsed = postFrontmatterSchema.safeParse(data);

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".") || "frontmatter"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid frontmatter in ${path.basename(filePath)}: ${details}`);
  }

  return {
    ...parsed.data,
    slug,
    content: content.trim(),
    readingMinutes: estimateReadingMinutes(content),
    headings: extractHeadings(content),
    plainText: stripMarkdownToPlainText(content),
  };
}

export interface LoadPostsOptions {
  includeDrafts?: boolean;
  postsDir?: string;
}

export function getAllPostDetails(options: LoadPostsOptions = {}): PostDetail[] {
  const postsDir = options.postsDir ?? DEFAULT_POSTS_DIR;
  const includeDrafts =
    options.includeDrafts ?? process.env.NODE_ENV !== "production";

  if (!fs.existsSync(/*turbopackIgnore: true*/ postsDir)) {
    return [];
  }

  const files = fs
    .readdirSync(/*turbopackIgnore: true*/ postsDir)
    .filter((file) => /\.mdx?$/i.test(file) && !file.startsWith("_"));

  const seenSlugs = new Set<string>();
  const posts: PostDetail[] = [];

  for (const file of files) {
    const slug = slugFromFilename(file);
    if (seenSlugs.has(slug)) {
      throw new Error(`Duplicate post slug detected: "${slug}"`);
    }
    seenSlugs.add(slug);

    const post = parsePostFile(
      path.join(/*turbopackIgnore: true*/ postsDir, file),
      slug,
    );
    if (!includeDrafts && post.draft) continue;
    posts.push(post);
  }

  return posts.sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return a.slug.localeCompare(b.slug);
  });
}

export function getAllPosts(options: LoadPostsOptions = {}): PostSummary[] {
  return getAllPostDetails(options).map((post) => {
    const { content: _content, ...summary } = post;
    void _content;
    return summary;
  });
}

export function getPostBySlug(
  slug: string,
  options: LoadPostsOptions = {},
): PostDetail | null {
  const normalized = slug.trim().toLowerCase();
  return (
    getAllPostDetails(options).find((post) => post.slug === normalized) ?? null
  );
}

export function getAllTags(posts?: PostSummary[]): TagCount[] {
  const list = posts ?? getAllPosts();
  const counts = new Map<string, number>();

  for (const post of list) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, "en"));
}

export function getAllCategories(posts?: PostSummary[]): CategoryCount[] {
  const list = posts ?? getAllPosts();
  const counts = new Map<string, number>();

  for (const post of list) {
    counts.set(post.category, (counts.get(post.category) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([category, count]) => ({ category, count }))
    .sort(
      (a, b) =>
        b.count - a.count || a.category.localeCompare(b.category, "en"),
    );
}

export function getPostsByTag(
  tagOrSlug: string,
  posts?: PostSummary[],
): PostSummary[] {
  const decoded = decodeURIComponent(tagOrSlug);
  const targetSlug = tagToSlug(decoded);
  const list = posts ?? getAllPosts();
  return list.filter((post) =>
    post.tags.some(
      (item) =>
        item.toLowerCase() === decoded.toLowerCase() ||
        tagToSlug(item) === targetSlug,
    ),
  );
}

export function resolveTagLabel(
  tagOrSlug: string,
  posts?: PostSummary[],
): string | null {
  const decoded = decodeURIComponent(tagOrSlug);
  const targetSlug = tagToSlug(decoded);
  const list = posts ?? getAllPosts();
  for (const post of list) {
    for (const item of post.tags) {
      if (
        item.toLowerCase() === decoded.toLowerCase() ||
        tagToSlug(item) === targetSlug
      ) {
        return item;
      }
    }
  }
  return null;
}

export function getAdjacentPosts(
  slug: string,
  posts?: PostSummary[],
): { newer: PostSummary | null; older: PostSummary | null } {
  const list = posts ?? getAllPosts();
  const index = list.findIndex((post) => post.slug === slug);
  if (index === -1) return { newer: null, older: null };

  return {
    newer: index > 0 ? list[index - 1] : null,
    older: index < list.length - 1 ? list[index + 1] : null,
  };
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function formatDateLong(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  const monthName = MONTHS[Number(month) - 1];
  if (!year || !monthName || !day) return isoDate;
  return `${monthName} ${Number(day)}, ${year}`;
}

export function formatDateShort(isoDate: string): string {
  return isoDate;
}
