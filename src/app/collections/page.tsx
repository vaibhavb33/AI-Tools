import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Curated AI Tool Collections",
  description: "Explore workflow-oriented AI tool stacks organized around real use cases.",
  alternates: { canonical: "/collections" },
};

const CURATED_STACKS = [
  {
    title: "Private Local & Open-Source Stack",
    badge: "Open Source & Local",
    description: "Explore self-hosted interfaces, local CLI runners, and no-training workflows.",
    href: "/tools/open-source",
  },
  {
    title: "Zero-Card Free Productivity Stack",
    badge: "Free Forever / No Card",
    description: "Filter strictly for tools with genuine free tiers verified against vendor pricing pages.",
    href: "/tools/free",
  },
  {
    title: "Coding, DevTools & MCP Ecosystem",
    badge: "Developer Stack",
    description: "Repository-aware coding assistants, Model Context Protocol servers, and testing agents.",
    href: "/categories/coding-mcp",
  },
];

export default function CollectionsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-ink">Curated Workflow Collections</h1>
      <p className="mt-2 max-w-2xl text-sm text-secondary">
        Organized tool stacks structured by deployment, privacy posture, and pricing honesty.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
        {CURATED_STACKS.map((stack) => (
          <Link
            key={stack.title}
            href={stack.href}
            className="rounded-2xl border border-line bg-surface p-6 shadow-sm transition-colors hover:border-brand"
          >
            <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand">
              {stack.badge}
            </span>
            <h2 className="mt-3 text-lg font-bold text-ink">{stack.title}</h2>
            <p className="mt-1.5 text-sm text-secondary">{stack.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
