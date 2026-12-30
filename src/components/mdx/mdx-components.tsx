import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";
import { Callout } from "./Callout";
import { Figure } from "./Figure";
import { PreBlock } from "./PreBlock";

function MdxAnchor({
  href = "",
  children,
  ...props
}: ComponentPropsWithoutRef<"a">) {
  if (href.startsWith("/") || href.startsWith("#")) {
    return (
      <Link href={href} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  );
}

function MdxTable({ children, ...props }: ComponentPropsWithoutRef<"table">) {
  return (
    <div className="my-7 overflow-x-auto">
      <table {...props}>{children}</table>
    </div>
  );
}

export const mdxComponents = {
  a: MdxAnchor,
  pre: PreBlock,
  table: MdxTable,
  Callout,
  Figure,
};
