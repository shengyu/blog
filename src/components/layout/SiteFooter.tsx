import Link from "next/link";
import { projects } from "@/data/projects";
import { siteConfig } from "@/lib/site-config";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-5 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className="tabular-nums">
          © {year} {siteConfig.author.name} · shengyuliu.com
        </p>
        <div className="flex flex-wrap items-center gap-5">
          <Link
            href="/blog"
            className="transition-colors duration-200 hover:text-ink"
          >
            Writing
          </Link>
          {projects.length > 0 && (
            <Link
              href="/projects"
              className="transition-colors duration-200 hover:text-ink"
            >
              Projects
            </Link>
          )}
          <Link
            href="/about"
            className="transition-colors duration-200 hover:text-ink"
          >
            About
          </Link>
          <Link
            href="/rss.xml"
            className="transition-colors duration-200 hover:text-ink"
          >
            RSS
          </Link>
          <a
            href={siteConfig.author.github}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors duration-200 hover:text-ink"
          >
            GitHub
          </a>
          <a
            href={siteConfig.author.x}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors duration-200 hover:text-ink"
          >
            X
          </a>
        </div>
      </div>
    </footer>
  );
}
