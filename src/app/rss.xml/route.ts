import { getAllPosts } from "@/lib/posts";
import { generateRssXml } from "@/lib/rss";

export const dynamic = "force-static";

export function GET() {
  const posts = getAllPosts();
  const xml = generateRssXml(posts);

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
