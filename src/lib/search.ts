import type { PostSummary } from "./posts";

export interface SearchIndexItem {
  slug: string;
  title: string;
  summary: string;
  date: string;
  category: string;
  tags: string[];
  headings: string[];
  excerpt: string;
}

export function buildSearchIndex(posts: PostSummary[]): SearchIndexItem[] {
  return posts.map((post) => ({
    slug: post.slug,
    title: post.title,
    summary: post.summary,
    date: post.date,
    category: post.category,
    tags: post.tags,
    headings: post.headings.map((heading) => heading.text),
    excerpt: post.plainText.slice(0, 600),
  }));
}

export function filterSearchItems(
  items: SearchIndexItem[],
  rawQuery: string,
): SearchIndexItem[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return items.slice(0, 8);

  const tokens = query.split(/\s+/).filter(Boolean);

  return items
    .map((item) => {
      const titleLower = item.title.toLowerCase();
      const summaryLower = item.summary.toLowerCase();
      const tagsLower = item.tags.join(" ").toLowerCase();
      const categoryLower = item.category.toLowerCase();
      const headingsLower = item.headings.join(" ").toLowerCase();
      const excerptLower = item.excerpt.toLowerCase();
      const combined = `${titleLower} ${summaryLower} ${tagsLower} ${categoryLower} ${headingsLower} ${excerptLower}`;

      if (!tokens.every((token) => combined.includes(token))) {
        return null;
      }

      let score = 0;
      for (const token of tokens) {
        if (titleLower.includes(token)) score += 10;
        if (tagsLower.includes(token) || categoryLower.includes(token)) score += 6;
        if (summaryLower.includes(token)) score += 4;
        if (headingsLower.includes(token)) score += 3;
        if (excerptLower.includes(token)) score += 1;
      }

      return { item, score };
    })
    .filter((entry): entry is { item: SearchIndexItem; score: number } => entry !== null)
    .sort((a, b) => b.score - a.score || b.item.date.localeCompare(a.item.date))
    .map((entry) => entry.item);
}
