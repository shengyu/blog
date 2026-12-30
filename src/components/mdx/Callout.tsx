import { AlertTriangle, BookOpen, Lightbulb } from "lucide-react";
import type { ReactNode } from "react";

type CalloutTone = "note" | "tip" | "warning";

interface CalloutProps {
  type?: CalloutTone;
  title?: string;
  children: ReactNode;
}

const toneMeta: Record<
  CalloutTone,
  { defaultTitle: string; borderClass: string; icon: typeof BookOpen }
> = {
  note: {
    defaultTitle: "Note",
    borderClass: "border-l-accent",
    icon: BookOpen,
  },
  tip: {
    defaultTitle: "Tip",
    borderClass: "border-l-emerald-700 dark:border-l-emerald-400",
    icon: Lightbulb,
  },
  warning: {
    defaultTitle: "Warning",
    borderClass: "border-l-amber-700 dark:border-l-amber-400",
    icon: AlertTriangle,
  },
};

export function Callout({ type = "note", title, children }: CalloutProps) {
  const meta = toneMeta[type] ?? toneMeta.note;
  const Icon = meta.icon;

  return (
    <aside
      className={`my-7 rounded-r-md border border-border border-l-3 ${meta.borderClass} bg-surface/75 px-5 py-4`}
    >
      <div className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-ink">
        <Icon className="h-4 w-4 text-accent" aria-hidden="true" />
        <span>{title ?? meta.defaultTitle}</span>
      </div>
      <div className="text-[0.975rem] leading-7 text-ink/90 [&>p+p]:mt-2.5 [&>p]:m-0">
        {children}
      </div>
    </aside>
  );
}
