"use client";

import { Menu, Rss, Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { siteConfig } from "@/lib/site-config";
import { ThemeToggle } from "./ThemeToggle";

export const OPEN_SEARCH_EVENT = "blog:open-search";

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function openSearch() {
    setMobileMenuOpen(false);
    window.dispatchEvent(new CustomEvent(OPEN_SEARCH_EVENT));
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-5 sm:px-8">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="font-serif text-xl font-semibold tracking-tight text-ink transition-colors duration-200 hover:text-accent"
          >
            {siteConfig.name}
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 sm:flex"
          >
            {siteConfig.nav.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative py-1 text-sm transition-colors duration-200 ${
                    isActive
                      ? "font-medium text-ink after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[1.5px] after:bg-accent"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={openSearch}
            aria-label="Open search"
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-border bg-surface/60 px-2.5 text-sm text-muted transition-colors duration-200 hover:border-muted/40 hover:bg-surface hover:text-ink"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded border border-border bg-bg px-1.5 py-0.5 font-sans text-xs tabular-nums text-muted md:inline">
              ⌘K
            </kbd>
          </button>

          <Link
            href="/rss.xml"
            aria-label="RSS feed"
            title="RSS feed"
            className="hidden h-9 w-9 items-center justify-center rounded-md text-muted transition-colors duration-200 hover:bg-surface hover:text-ink sm:inline-flex"
          >
            <Rss className="h-4 w-4" aria-hidden="true" />
          </Link>

          <ThemeToggle />

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-muted transition-colors duration-200 hover:bg-surface hover:text-ink sm:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-border bg-bg px-5 py-4 sm:hidden"
        >
          <ul className="flex flex-col gap-3">
            {siteConfig.nav.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={isActive ? "page" : undefined}
                    className={`block py-1 text-base transition-colors duration-200 ${
                      isActive ? "font-medium text-accent" : "text-ink"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li className="border-t border-border pt-3">
              <Link
                href="/rss.xml"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink"
              >
                <Rss className="h-4 w-4" aria-hidden="true" />
                RSS feed
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
