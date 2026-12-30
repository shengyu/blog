import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-24 sm:px-8">
      <h1 className="font-serif text-4xl font-medium tracking-tight text-ink">
        Page not found
      </h1>
      <p className="mt-4 max-w-xl text-base text-muted">
        The page you requested does not exist or has moved. Return home or press
        ⌘K to search posts.
      </p>
      <div className="mt-8 flex items-center gap-6 text-sm">
        <Link
          href="/"
          className="font-medium text-accent transition-colors duration-200 hover:text-accent-hover"
        >
          Go home
        </Link>
        <Link
          href="/blog"
          className="text-muted underline decoration-border underline-offset-4 transition-colors duration-200 hover:text-ink"
        >
          Browse writing
        </Link>
      </div>
    </div>
  );
}
