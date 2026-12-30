import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  formatDateShort,
  getAllTags,
  getPostsByTag,
  resolveTagLabel,
  tagToSlug,
} from "@/lib/posts";

interface TagPageProps {
  params: Promise<{ tag: string }>;
}

export async function generateStaticParams() {
  return getAllTags().map(({ tag }) => ({ tag: tagToSlug(tag) }));
}

export async function generateMetadata({
  params,
}: TagPageProps): Promise<Metadata> {
  const { tag } = await params;
  const label = resolveTagLabel(tag) ?? decodeURIComponent(tag);
  return {
    title: `#${label}`,
    description: `All posts tagged with ${label}.`,
    alternates: {
      canonical: `/tags/${encodeURIComponent(tagToSlug(label))}`,
    },
  };
}

export default async function TagPage({ params }: TagPageProps) {
  const { tag } = await params;
  const label = resolveTagLabel(tag);
  const posts = getPostsByTag(tag);

  if (!label || posts.length === 0) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
      <div className="mb-8">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors duration-200 hover:text-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to all writing
        </Link>
      </div>

      <header className="mb-10">
        <h1 className="font-serif text-4xl font-medium tracking-tight text-ink">
          #{label}
        </h1>
        <p className="mt-3 text-base text-muted">
          <span className="tabular-nums">
            {posts.length} {posts.length === 1 ? "post" : "posts"}
          </span>{" "}
          tagged with #{label}.
        </p>
      </header>

      <ul className="divide-y divide-border border-t border-b border-border">
        {posts.map((post) => (
          <li key={post.slug} className="py-6">
            <article className="space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-serif text-xl font-medium leading-snug text-ink">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="transition-colors duration-200 hover:text-accent"
                  >
                    {post.title}
                  </Link>
                </h2>
                <time
                  dateTime={post.date}
                  className="shrink-0 text-sm tabular-nums text-muted"
                >
                  {formatDateShort(post.date)}
                </time>
              </div>
              <p className="text-base text-muted">{post.summary}</p>
              <p className="text-sm text-muted">
                {post.category} ·{" "}
                <span className="tabular-nums">
                  {post.readingMinutes} min read
                </span>
              </p>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}
