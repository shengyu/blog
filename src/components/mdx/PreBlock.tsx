"use client";

import { Check, Copy } from "lucide-react";
import { type ComponentPropsWithoutRef, useRef, useState } from "react";

interface PreBlockProps extends ComponentPropsWithoutRef<"pre"> {
  "data-language"?: string;
}

export function PreBlock({ children, className = "", ...props }: PreBlockProps) {
  const preRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const language = props["data-language"];

  async function handleCopy() {
    const text = preRef.current?.innerText ?? "";
    if (!text) return;

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="group relative">
      <div className="flex items-center justify-between border-b border-border/80 bg-surface/65 px-4 py-1.5 text-xs text-muted">
        <span className="font-mono tracking-tight">
          {language && language !== "plaintext" ? language : "code"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Code copied" : "Copy code"}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded px-2 py-0.5 text-xs text-muted transition-colors duration-200 hover:bg-bg hover:text-ink"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span className="text-accent">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre ref={preRef} className={className} {...props}>
        {children}
      </pre>
    </div>
  );
}
