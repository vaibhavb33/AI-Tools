import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DirectoryExplorer } from "@/components/tools/DirectoryExplorer";
import { getDirectoryTools } from "@/lib/data/directory-service";
import { findCategoryBySlug } from "@/lib/taxonomy";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = findCategoryBySlug(slug);
  if (!category) return { title: "Category Not Found", robots: { index: false, follow: false } };

  return {
    title: `${category.name} AI Tools`,
    description: category.description,
    alternates: { canonical: `/categories/${category.slug}` },
  };
}

export default async function CategoryDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = findCategoryBySlug(slug);
  if (!category) notFound();

  const result = await getDirectoryTools({ category: category.slug, limit: 12 });

  return (
    <div>
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-3 text-xs text-muted">
          <Link href="/" className="hover:text-brand">Home</Link> ›{" "}
          <Link href="/categories" className="hover:text-brand">Categories</Link> ›{" "}
          <span className="text-ink">{category.name}</span>
        </nav>
        <div className="flex flex-wrap gap-2">
          {category.subcategories.map((sub) => (
            <Link
              key={sub.slug}
              href={`/categories/${category.slug}/${sub.slug}`}
              className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-secondary hover:border-brand hover:text-brand"
            >
              {sub.name}
            </Link>
          ))}
        </div>
      </div>
      <DirectoryExplorer
        initialTools={result.items}
        totalCount={result.total}
        dataSource={result.dataSource}
        errorMessage={result.errorMessage}
        initialCategory={category.slug}
        pageSize={12}
        heading={category.name}
        subheading={category.description}
      />
    </div>
  );
}
