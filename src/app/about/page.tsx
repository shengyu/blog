import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "About",
  description: `About ${siteConfig.author.name} — ${siteConfig.author.role}.`,
  alternates: {
    canonical: "/about",
  },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
      <header className="mb-10 border-b border-border pb-8">
        <h1 className="font-serif text-4xl font-medium tracking-tight text-ink">
          About
        </h1>
        <p className="mt-3 text-base text-muted">{siteConfig.author.role}</p>
      </header>

      <div className="prose-editorial">
        <p>
          I am {siteConfig.author.name}, co-founder at <strong>MofCloud</strong>{" "}
          and a backend and platform engineer working with Go, Java, Kubernetes,
          and cloud-native infrastructure.
        </p>

        <blockquote>
          I build platforms that help developers and AI agents ship software
          together.
        </blockquote>

        <h2>Areas of focus</h2>
        <ul>
          <li>
            <strong>AI Agents</strong>: engineering workflows, sandboxes, and
            verification pipelines for coding and operations agents
          </li>
          <li>
            <strong>Kubernetes &amp; Distributed Systems</strong>: cloud-native
            scheduling, reliability, and multi-repository platform governance
          </li>
          <li>
            <strong>CI/CD &amp; Developer Platforms</strong>: fast, auditable
            delivery foundations built for both human engineers and agents
          </li>
          <li>
            <strong>FinOps</strong>: cloud and AI workload cost attribution,
            efficiency, and unit-economics guardrails
          </li>
        </ul>

        <h2>Colophon</h2>
        <p>
          This site runs at <code>shengyuliu.com</code> and is built with{" "}
          <strong>Next.js 16 (App Router)</strong>, <strong>TypeScript</strong>,
          and <strong>Tailwind CSS v4</strong>. Posts are authored as local{" "}
          <strong>MDX</strong> files, highlighted at build time with{" "}
          <code>rehype-pretty-code</code> and <code>Shiki</code>, and deployed
          on Vercel.
        </p>

        <h2>Elsewhere</h2>
        <p>
          You can find me on{" "}
          <a
            href={siteConfig.author.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>{" "}
          and{" "}
          <a
            href={siteConfig.author.x}
            target="_blank"
            rel="noopener noreferrer"
          >
            X ({siteConfig.author.xHandle})
          </a>
          , or subscribe via the <Link href="/rss.xml">RSS feed</Link>.
        </p>
      </div>
    </div>
  );
}
