import { getAllPosts } from "@/lib/posts";
import { buildSearchIndex } from "@/lib/search";

export const dynamic = "force-static";

export function GET() {
  const posts = getAllPosts();
  const index = buildSearchIndex(posts);

  return Response.json(index, {
    headers: {
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
