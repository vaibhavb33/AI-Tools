import type { Metadata } from "next";
import Link from "next/link";
import { EDITORIAL_ARTICLES } from "@/lib/editorial";

export const metadata: Metadata = {
  title: "Editorial Guides & Verification Methodology",
  description: "Buyer frameworks, pricing verification standards, and local vs. cloud AI evaluation guides.",
  alternates: { canonical: "/editorial" },
};

export default function EditorialIndexPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-ink">Editorial Guides &amp; Methodology</h1>
      <p className="mt-2 text-sm text-secondary">
        Practical evaluation guides and transparent directory verification standards.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
        {EDITORIAL_ARTICLES.map((article) => (
          <Link
            key={article.slug}
            href={`/editorial/${article.slug}`}
            className="rounded-2xl border border-line bg-surface p-6 shadow-sm transition-colors hover:border-brand"
          >
            <div className="flex items-center justify-between text-xs text-muted">
              <span className="rounded-full bg-brand-soft px-2.5 py-0.5 font-semibold text-brand">
                {article.category}
              </span>
              <span>{article.readMinutes} min read · {article.updatedAt}</span>
            </div>
            <h2 className="mt-3 text-xl font-bold text-ink">{article.title}</h2>
            <p className="mt-2 text-sm text-secondary">{article.summary}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
