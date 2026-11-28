import type { Metadata } from "next";
import Link from "next/link";
import { getCategoriesWithCounts } from "@/lib/data/directory-service";

export const metadata: Metadata = {
  title: "AI Tool Categories & Subcategories",
  description: "Explore 12 curated AI tool categories and workflow subcategories.",
  alternates: { canonical: "/categories" },
};

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const categories = await getCategoriesWithCounts();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-ink">AI Tool Categories</h1>
      <p className="mt-2 max-w-2xl text-sm text-secondary">
        A disciplined 12-category taxonomy paired with curated subcategories so discovery stays fast and crawlable.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div key={cat.slug} className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <Link href={`/categories/${cat.slug}`} className="text-lg font-bold text-ink hover:text-brand">
                {cat.name}
              </Link>
              <span className="shrink-0 rounded-full bg-subtle px-2.5 py-0.5 text-xs font-semibold text-muted">
                {cat.toolCount ?? 0} tools
              </span>
            </div>
            <p className="mt-1.5 text-sm text-secondary">{cat.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {cat.subcategories.map((sub) => (
                <Link
                  key={sub.slug}
                  href={`/categories/${cat.slug}/${sub.slug}`}
                  className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand hover:underline"
                >
                  {sub.name}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
