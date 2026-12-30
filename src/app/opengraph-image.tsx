import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/site-config";

export const alt = siteConfig.title;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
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
            fontSize: 28,
            color: "#635B53",
          }}
        >
          <span style={{ color: "#9A4A2E", fontWeight: 600 }}>
            {siteConfig.name}
          </span>
          <span>{siteConfig.url.replace(/^https?:\/\//, "")}</span>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "24px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 60,
              fontWeight: 600,
              lineHeight: 1.15,
              letterSpacing: "-0.02em",
            }}
          >
            {siteConfig.author.tagline}
          </div>
          <div
            style={{
              fontSize: 28,
              color: "#635B53",
              lineHeight: 1.5,
              maxWidth: "940px",
            }}
          >
            I build platforms that help developers and AI agents ship software
            together.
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
          <span>AI Agents · Kubernetes · CI/CD · Distributed Systems · FinOps</span>
          <span>{siteConfig.author.handle}</span>
        </div>
      </div>
    ),
    size,
  );
}
