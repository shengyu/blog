import { ImageResponse } from "next/og";
import { getAllPosts, getPostBySlug } from "@/lib/posts";
import { siteConfig } from "@/lib/site-config";

export const alt = "Blog Post OpenGraph Image";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export async function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export default async function PostOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  const title = post?.title ?? siteConfig.title;
  const metaLine = post
    ? `${post.date}  ·  ${post.readingMinutes} min read`
    : siteConfig.name;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FAF7F2",
          color: "#1F1B18",
          padding: "72px 80px",
          border: "16px solid #F2ECE1",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "2px solid #E5DDD0",
            paddingBottom: "24px",
            fontSize: 26,
            color: "#635B53",
          }}
        >
          <span style={{ color: "#9A4A2E", fontWeight: 600 }}>
            {siteConfig.name}
          </span>
          <span>{metaLine}</span>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
          }}
        >
          <div
            style={{
              fontSize: 52,
              fontWeight: 600,
              lineHeight: 1.25,
              letterSpacing: "-0.02em",
              maxWidth: "820px",
            }}
          >
            {title}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 22,
            color: "#635B53",
          }}
        >
          <span>{siteConfig.author.name}</span>
          <span>{siteConfig.url.replace(/^https?:\/\//, "")}</span>
        </div>
      </div>
    ),
    size,
  );
}
