import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import { projects } from "@/data/projects";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Projects",
  description: "Open-source tools, platform experiments, and engineering work.",
  alternates: {
    canonical: "/projects",
  },
};

export default function ProjectsPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
      <header className="mb-12">
        <h1 className="font-serif text-4xl font-medium tracking-tight text-ink">
          Projects
        </h1>
        <p className="mt-3 text-base text-muted">
          Open-source tools and platform engineering experiments.
        </p>
      </header>

      {projects.length === 0 ? (
        <div className="border-t border-b border-border py-12 text-base text-muted">
          <p>Project list coming soon.</p>
          <p className="mt-3">
            In the meantime, browse public repositories on{" "}
            <a
              href={siteConfig.author.github}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline decoration-border underline-offset-4 transition-colors duration-200 hover:text-accent-hover"
            >
              GitHub ({siteConfig.author.handle})
            </a>
            .
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-border border-t border-b border-border">
          {projects.map((project) => (
            <li key={project.name} className="py-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-serif text-2xl font-medium text-ink">
                  {project.name}
                </h2>
                <span className="text-sm tabular-nums text-muted">
                  {project.year}
                </span>
              </div>

              <p className="mt-3 max-w-2xl text-base leading-7 text-muted">
                {project.summary}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-sm">
                <span className="text-muted">{project.stack.join(" · ")}</span>

                <div className="flex items-center gap-5">
                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-accent transition-colors duration-200 hover:text-accent-hover"
                    >
                      Source
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-muted transition-colors duration-200 hover:text-ink"
                    >
                      Live
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
