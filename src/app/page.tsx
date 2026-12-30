import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { projects } from "@/data/projects";
import { formatDateShort, getAllPosts } from "@/lib/posts";
import { siteConfig } from "@/lib/site-config";
import { tagToSlug } from "@/lib/slug";

export default function HomePage() {
  const posts = getAllPosts();
  const latestPosts = posts.slice(0, 6);
  const highlightedProjects = projects.slice(0, 3);

  return (
    <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
      {/* Editorial masthead opening directly into content */}
      <section className="border-b border-border pb-12">
        <h1 className="font-serif text-4xl font-medium tracking-tight text-ink sm:text-5xl">
          {siteConfig.author.tagline}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-8 text-muted">
          {siteConfig.author.bio}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-6 text-sm">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 font-medium text-accent transition-colors duration-200 hover:text-accent-hover"
          >
            Read all writing
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/about"
            className="text-muted underline decoration-border underline-offset-4 transition-colors duration-200 hover:text-ink"
          >
            About
          </Link>
          <Link
            href="/rss.xml"
            className="text-muted underline decoration-border underline-offset-4 transition-colors duration-200 hover:text-ink"
          >
            RSS feed
          </Link>
        </div>
      </section>

      {/* Latest Writing */}
      <section aria-labelledby="latest-writing" className="pt-12">
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <h2
            id="latest-writing"
            className="font-serif text-2xl font-medium tracking-tight text-ink"
          >
            Recent writing
          </h2>
          <Link
            href="/blog"
            className="text-sm tabular-nums text-muted transition-colors duration-200 hover:text-accent"
          >
            All {posts.length} {posts.length === 1 ? "post" : "posts"}
          </Link>
        </div>

        <ul className="divide-y divide-border border-t border-b border-border">
          {latestPosts.map((post) => (
            <li key={post.slug} className="py-7">
              <article className="space-y-2.5">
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
                    {formatDateShort(post.date)}
                  </time>
                </div>

                <p className="text-base leading-7 text-muted">{post.summary}</p>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-sm text-muted">
                  <span>{post.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {post.readingMinutes} min read
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="flex flex-wrap gap-x-2.5">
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

      {/* Selected Projects (only shown when projects are populated) */}
      {highlightedProjects.length > 0 && (
        <section aria-labelledby="selected-projects" className="pt-16">
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <h2
              id="selected-projects"
              className="font-serif text-2xl font-medium tracking-tight text-ink"
            >
              Selected projects
            </h2>
            <Link
              href="/projects"
              className="text-sm text-muted transition-colors duration-200 hover:text-accent"
            >
              View all
            </Link>
          </div>

          <ul className="divide-y divide-border border-t border-b border-border">
            {highlightedProjects.map((project) => (
              <li key={project.name} className="py-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-serif text-lg font-medium text-ink">
                    {project.repoUrl ? (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="transition-colors duration-200 hover:text-accent"
                      >
                        {project.name}
                      </a>
                    ) : (
                      project.name
                    )}
                  </h3>
                  <span className="text-sm tabular-nums text-muted">
                    {project.year}
                  </span>
                </div>
                <p className="mt-1.5 text-base leading-7 text-muted">
                  {project.summary}
                </p>
                <p className="mt-2 text-sm text-muted/90">
                  {project.stack.join(" · ")}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
