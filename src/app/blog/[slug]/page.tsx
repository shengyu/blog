import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TableOfContents } from "@/components/mdx/TableOfContents";
import { renderMdxContent } from "@/lib/mdx";
import {
  formatDateLong,
  getAdjacentPosts,
  getAllPosts,
  getPostBySlug,
  tagToSlug,
} from "@/lib/posts";
import { siteConfig } from "@/lib/site-config";

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return {};

  const canonicalUrl = `${siteConfig.url}/blog/${post.slug}`;

  return {
    title: post.title,
    description: post.summary,
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      type: "article",
      url: canonicalUrl,
      title: post.title,
      description: post.summary,
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: [siteConfig.author.name],
      tags: post.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.summary,
    },
  };
}

export default async function BlogPostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const content = await renderMdxContent(post.content);
  const { newer, older } = getAdjacentPosts(post.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.summary,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    author: {
      "@type": "Person",
      name: siteConfig.author.name,
      url: siteConfig.author.github,
    },
    mainEntityOfPage: `${siteConfig.url}/blog/${post.slug}`,
    inLanguage: post.lang ?? siteConfig.locale,
    keywords: post.tags.join(", "),
  };

  return (
    <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mb-10">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors duration-200 hover:text-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to writing
        </Link>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,65ch)_220px] xl:justify-between xl:gap-16">
        <article lang={post.lang} className="min-w-0">
          <header className="mb-10 border-b border-border pb-8">
            <h1 className="font-serif text-3xl font-medium leading-tight tracking-tight text-ink sm:text-4xl">
              {post.title}
            </h1>

            <p className="mt-4 text-base leading-7 text-muted">
              {post.summary}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
              <time dateTime={post.date} className="tabular-nums">
                {formatDateLong(post.date)}
              </time>
              {post.updated && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    Updated {formatDateLong(post.updated)}
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{post.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {post.readingMinutes} min read
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-sm">
              {post.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/tags/${encodeURIComponent(tagToSlug(tag))}`}
                  className="text-muted underline decoration-border underline-offset-4 transition-colors duration-200 hover:text-accent hover:decoration-accent"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          </header>

          {/* Mobile TOC appears inline above prose */}
          <div className="xl:hidden">
            <TableOfContents headings={post.headings} />
          </div>

          <div className="prose-editorial">{content}</div>

          {/* Adjacent article navigation */}
          {(newer || older) && (
            <nav
              aria-label="Adjacent posts"
              className="mt-16 grid grid-cols-1 gap-6 border-t border-border pt-8 sm:grid-cols-2"
            >
              <div>
                {newer && (
                  <Link
                    href={`/blog/${newer.slug}`}
                    className="group block space-y-1"
                  >
                    <span className="inline-flex items-center gap-1 text-sm text-muted">
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      Newer post
                    </span>
                    <p className="font-serif text-lg font-medium text-ink transition-colors duration-200 group-hover:text-accent">
                      {newer.title}
                    </p>
                  </Link>
                )}
              </div>

              <div className="sm:text-right">
                {older && (
                  <Link
                    href={`/blog/${older.slug}`}
                    className="group block space-y-1"
                  >
                    <span className="inline-flex items-center gap-1 text-sm text-muted sm:justify-end">
                      Older post
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <p className="font-serif text-lg font-medium text-ink transition-colors duration-200 group-hover:text-accent">
                      {older.title}
                    </p>
                  </Link>
                )}
              </div>
            </nav>
          )}
        </article>

        {/* Desktop sticky TOC */}
        <div className="hidden h-full xl:block">
          <TableOfContents headings={post.headings} />
        </div>
      </div>
    </div>
  );
}
