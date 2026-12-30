export const siteConfig = {
  name: "Shengyu",
  title: "Shengyu — Agent-Native Platform Engineering",
  description:
    "I build platforms that help developers and AI agents ship software together. Writing on AI agents, Kubernetes, CI/CD, distributed systems, and FinOps.",
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://shengyuliu.com"
  ).replace(/\/$/, ""),
  locale: "en",
  author: {
    name: "Shengyu",
    handle: "@shengyu",
    role: "Backend & Platform Engineer · Co-founder @ MofCloud",
    tagline: "Agent-Native Platform Engineering",
    bio: "I build platforms that help developers and AI agents ship software together. Focused on AI agents, Kubernetes, CI/CD, distributed systems, and FinOps.",
    location: "Global",
    github: "https://github.com/shengyu",
    x: "https://x.com/syliust",
    xHandle: "@syliust",
  },
  nav: [
    { href: "/blog", label: "Writing" },
    { href: "/about", label: "About" },
  ] as const,
} as const;

export type NavItem = (typeof siteConfig.nav)[number];
