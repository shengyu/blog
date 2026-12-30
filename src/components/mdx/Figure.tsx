import type { ComponentPropsWithoutRef } from "react";

interface FigureProps {
  src: string;
  alt: string;
  caption?: string;
}

export function Figure({
  src,
  alt,
  caption,
  ...rest
}: FigureProps & Omit<ComponentPropsWithoutRef<"img">, "src" | "alt">) {
  return (
    <figure className="my-8">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="w-full rounded-md border border-border bg-surface object-cover"
        {...rest}
      />
      {caption && (
        <figcaption className="mt-2.5 text-center text-sm text-muted">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
