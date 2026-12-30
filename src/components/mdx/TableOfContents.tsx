"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import type { TocHeading } from "@/lib/posts";

interface TableOfContentsProps {
  headings: TocHeading[];
}

export function TableOfContents({ headings }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? "");

  useEffect(() => {
    if (headings.length === 0) return;

    const elements = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top,
          );
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-96px 0px -65% 0px",
        threshold: 0,
      },
    );

    for (const element of elements) {
      observer.observe(element);
    }

    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) return null;

  return (
    <>
      {/* Mobile collapsible TOC */}
      <details className="mb-8 rounded-md border border-border bg-surface/60 px-4 py-3 xl:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium text-ink">
          <span>On this page</span>
          <ChevronDown className="h-4 w-4 text-muted" aria-hidden="true" />
        </summary>
        <nav
          aria-label="Table of contents"
          className="mt-3 border-t border-border pt-3"
        >
          <ul className="space-y-2 text-sm">
            {headings.map((heading) => (
              <li
                key={heading.id}
                className={heading.depth === 3 ? "pl-4" : ""}
              >
                <a
                  href={`#${heading.id}`}
                  className="block text-muted transition-colors duration-200 hover:text-accent"
                >
                  {heading.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </details>

      {/* Desktop sticky TOC */}
      <aside className="hidden h-full xl:block">
        <div className="sticky top-24">
          <p className="mb-3 text-sm font-medium text-ink">On this page</p>
          <nav aria-label="Table of contents">
            <ul className="space-y-2 border-l border-border text-sm">
              {headings.map((heading) => {
                const isActive = activeId === heading.id;
                return (
                  <li key={heading.id}>
                    <a
                      href={`#${heading.id}`}
                      aria-current={isActive ? "location" : undefined}
                      className={`block border-l-2 py-0.5 transition-colors duration-200 ${
                        heading.depth === 3 ? "pl-6" : "pl-3.5"
                      } ${
                        isActive
                          ? "-ml-px border-accent font-medium text-ink"
                          : "-ml-px border-transparent text-muted hover:border-muted/50 hover:text-ink"
                      }`}
                    >
                      {heading.text}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </aside>
    </>
  );
}
