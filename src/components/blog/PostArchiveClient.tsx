"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { CategoryCount, PostSummary, TagCount } from "@/lib/posts";
import { tagToSlug } from "@/lib/slug";

interface PostArchiveClientProps {
  posts: PostSummary[];
  categories: CategoryCount[];
  tags: TagCount[];
}

export function PostArchiveClient({
  posts,
  categories,
  tags,
}: PostArchiveClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const filteredPosts = useMemo(() => {
    if (selectedCategory === "All") return posts;
    return posts.filter((post) => post.category === selectedCategory);
  }, [posts, selectedCategory]);

  const groupedByYear = useMemo(() => {
    const groups = new Map<string, PostSummary[]>();
    for (const post of filteredPosts) {
      const year = post.date.slice(0, 4);
      const bucket = groups.get(year) ?? [];
      bucket.push(post);
      groups.set(year, bucket);
    }
    return Array.from(groups.entries());
  }, [filteredPosts]);

  return (
    <div className="space-y-12">
      {/* Category filter tabs */}
      <div className="border-b border-border">
        <div
          role="tablist"
          aria-label="Filter posts by category"
          className="flex flex-wrap gap-x-6 gap-y-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === "All"}
            onClick={() => setSelectedCategory("All")}
            className={`relative cursor-pointer pb-3 text-sm transition-colors duration-200 ${
              selectedCategory === "All"
                ? "font-medium text-ink after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:bg-accent"
                : "text-muted hover:text-ink"
            }`}
          >
            All <span className="tabular-nums text-muted">({posts.length})</span>
          </button>

          {categories.map(({ category, count }) => {
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedCategory(category)}
                className={`relative cursor-pointer pb-3 text-sm transition-colors duration-200 ${
                  isSelected
                    ? "font-medium text-ink after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:bg-accent"
                    : "text-muted hover:text-ink"
                }`}
              >
                {category}{" "}
                <span className="tabular-nums text-muted">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Year-grouped editorial list */}
      <div className="space-y-12">
        {groupedByYear.map(([year, yearPosts]) => (
          <section key={year} aria-labelledby={`year-${year}`}>
            <h2
              id={`year-${year}`}
              className="mb-4 font-serif text-xl font-medium tabular-nums text-muted"
            >
              {year}
            </h2>
            <ul className="divide-y divide-border border-t border-b border-border">
              {yearPosts.map((post) => (
                <li key={post.slug} className="py-6">
                  <article className="space-y-2">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-serif text-xl font-medium leading-snug text-ink">
                        <Link
                          href={`/blog/${post.slug}`}
                          className="transition-colors duration-200 hover:text-accent"
                        >
                          {post.title}
                        </Link>
                      </h3>
                      <time
                        dateTime={post.date}
                        className="shrink-0 text-sm tabular-nums text-muted"
                      >
                        {post.date}
                      </time>
                    </div>
                    <p className="max-w-2xl text-base text-muted">
                      {post.summary}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-sm text-muted">
                      <span>{post.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {post.readingMinutes} min read
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="flex flex-wrap items-center gap-x-2.5">
                        {post.tags.map((tag) => (
                          <Link
                            key={tag}
                            href={`/tags/${encodeURIComponent(tagToSlug(tag))}`}
                            className="transition-colors duration-200 hover:text-accent"
                          >
                            #{tag}
                          </Link>
                        ))}
                      </span>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {/* Tag index */}
      {tags.length > 0 && (
        <section aria-labelledby="all-tags-heading" className="pt-4">
          <h2
            id="all-tags-heading"
            className="mb-4 font-serif text-lg font-medium text-ink"
          >
            Browse by tag
          </h2>
          <div className="flex flex-wrap gap-x-5 gap-y-2.5 text-sm">
            {tags.map(({ tag, count }) => (
              <Link
                key={tag}
                href={`/tags/${encodeURIComponent(tagToSlug(tag))}`}
                className="text-muted underline decoration-border underline-offset-4 transition-colors duration-200 hover:text-accent hover:decoration-accent"
              >
                #{tag}{" "}
                <span className="tabular-nums text-muted/80">({count})</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
