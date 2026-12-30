import type { Metadata } from "next";
import { PostArchiveClient } from "@/components/blog/PostArchiveClient";
import { getAllCategories, getAllPosts, getAllTags } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Writing",
  description:
    "Chronological archive of engineering notes, essays, and experiments.",
  alternates: {
    canonical: "/blog",
  },
};

export default function BlogArchivePage() {
  const posts = getAllPosts();
  const categories = getAllCategories(posts);
  const tags = getAllTags(posts);

  return (
    <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
      <header className="mb-10">
        <h1 className="font-serif text-4xl font-medium tracking-tight text-ink">
          Writing
        </h1>
        <p className="mt-3 text-base text-muted">
          Notes on agent-native platform engineering, distributed systems, and
          FinOps.{" "}
          <span className="tabular-nums">
            {posts.length} {posts.length === 1 ? "post" : "posts"}
          </span>{" "}
          published.
        </p>
      </header>

      <PostArchiveClient posts={posts} categories={categories} tags={tags} />
    </div>
  );
}
