"use client";

import { ArrowRight, Search, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { OPEN_SEARCH_EVENT } from "@/components/layout/SiteHeader";
import { filterSearchItems, type SearchIndexItem } from "@/lib/search";

export function SearchDialog() {
  const router = useRouter();
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<SearchIndexItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const results = useMemo(
    () => filterSearchItems(items, query),
    [items, query],
  );

  const loadIndex = useCallback(async () => {
    if (loaded || loading) return;
    setLoading(true);
    try {
      const response = await fetch("/search-index.json");
      if (response.ok) {
        const data = (await response.json()) as SearchIndexItem[];
        setItems(data);
        setLoaded(true);
      }
    } finally {
      setLoading(false);
    }
  }, [loaded, loading]);

  const openModal = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) {
      dialog.showModal();
    }
    setActiveIndex(0);
    void loadIndex();
    window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  }, [loadIndex]);

  const closeModal = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
  }, [pathname]);

  const navigateToResult = useCallback(
    (slug: string) => {
      closeModal();
      setQuery("");
      router.push(`/blog/${slug}`);
    },
    [closeModal, router],
  );

  useEffect(() => {
    function handleOpenEvent() {
      openModal();
    }

    function handleGlobalKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        const dialog = dialogRef.current;
        if (dialog?.open) {
          closeModal();
        } else {
          openModal();
        }
        return;
      }

      if (
        event.key === "/" &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        const target = event.target as HTMLElement | null;
        const isEditable =
          target instanceof HTMLInputElement ||
          target instanceof HTMLTextAreaElement ||
          target?.isContentEditable;
        if (!isEditable && !dialogRef.current?.open) {
          event.preventDefault();
          openModal();
        }
      }
    }

    window.addEventListener(OPEN_SEARCH_EVENT, handleOpenEvent);
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => {
      window.removeEventListener(OPEN_SEARCH_EVENT, handleOpenEvent);
      window.removeEventListener("keydown", handleGlobalKeyDown);
    };
  }, [openModal, closeModal]);

  // Fallback light-dismiss for browsers without native dialog closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (event: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (event: PointerEvent) => {
      pressedOutside = isOutside(event);
    };
    const onPointerUp = (event: PointerEvent) => {
      if (pressedOutside && isOutside(event)) {
        dialog.close();
      }
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  function handleInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (results.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const selected = results[activeIndex];
      if (selected) {
        navigateToResult(selected.slug);
      }
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="search-dialog-title"
      onClose={() => {
        if (dialogRef.current) {
          dialogRef.current.returnValue = "";
        }
      }}
      {...({ closedby: "any" } as Record<string, string>)}
      className="m-auto mt-16 w-[min(92vw,38rem)] rounded-lg border border-border bg-surface-elevated p-0 text-ink shadow-2xl sm:mt-24"
    >
      <div className="flex items-center gap-3 border-b border-border px-4 py-3.5">
        <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
        <h1 id="search-dialog-title" className="sr-only">
          Search posts
        </h1>
        <input
          ref={inputRef}
          type="text"
          inputMode="search"
          autoComplete="off"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={handleInputKeyDown}
          placeholder="Search by title, tag, heading, or content..."
          aria-label="Search posts"
          autoFocus
          className="w-full bg-transparent text-base text-ink placeholder:text-muted focus:outline-none"
        />
        <button
          type="button"
          onClick={closeModal}
          aria-label="Close search"
          className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted transition-colors duration-200 hover:bg-surface hover:text-ink"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="max-h-[60dvh] overflow-y-auto px-2 py-2">
        {loading && !loaded ? (
          <p className="px-3 py-8 text-center text-sm text-muted">
            Loading search index...
          </p>
        ) : results.length === 0 ? (
          <p className="px-3 py-8 text-center text-sm text-muted">
            No posts match &ldquo;{query}&rdquo;.
          </p>
        ) : (
          <ul role="listbox" aria-label="Search results" className="space-y-1">
            {results.map((item, index) => {
              const isSelected = index === activeIndex;
              return (
                <li key={item.slug} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => navigateToResult(item.slug)}
                    className={`flex w-full cursor-pointer items-start justify-between gap-4 rounded-md px-3 py-3 text-left transition-colors duration-150 ${
                      isSelected ? "bg-surface text-ink" : "text-ink hover:bg-surface/60"
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="font-serif text-base font-medium leading-snug text-ink">
                        {item.title}
                      </p>
                      <p className="line-clamp-2 text-sm text-muted">
                        {item.summary}
                      </p>
                      <p className="text-xs tabular-nums text-muted">
                        {item.date} · {item.category} · {item.tags.join(" / ")}
                      </p>
                    </div>
                    <ArrowRight
                      className={`mt-1 h-4 w-4 shrink-0 transition-opacity duration-150 ${
                        isSelected ? "text-accent opacity-100" : "opacity-0"
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-border bg-surface/50 px-4 py-2.5 text-xs text-muted">
        <span>↑↓ Navigate · Enter Open · Esc Close</span>
        <span className="tabular-nums">
          {results.length} {results.length === 1 ? "result" : "results"}
        </span>
      </div>
    </dialog>
  );
}
