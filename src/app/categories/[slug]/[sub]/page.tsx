import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DirectoryExplorer } from "@/components/tools/DirectoryExplorer";
import { getDirectoryTools } from "@/lib/data/directory-service";
import { findSubcategoryBySlug } from "@/lib/taxonomy";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; sub: string }>;
}): Promise<Metadata> {
  const { slug, sub } = await params;
  const match = findSubcategoryBySlug(slug, sub);
  if (!match) return { title: "Subcategory Not Found", robots: { index: false, follow: false } };

  return {
    title: `${match.sub.name} — ${match.parent.name}`,
    description: match.sub.description,
    alternates: { canonical: `/categories/${match.parent.slug}/${match.sub.slug}` },
  };
}

export default async function SubcategoryPage({
  params,
}: {
  params: Promise<{ slug: string; sub: string }>;
}) {
  const { slug, sub } = await params;
  const match = findSubcategoryBySlug(slug, sub);
  if (!match) notFound();

  const result = await getDirectoryTools({ category: match.parent.slug, subcategory: match.sub.slug, limit: 12 });

  return (
    <div>
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="text-xs text-muted">
          <Link href="/" className="hover:text-brand">Home</Link> ›{" "}
          <Link href="/categories" className="hover:text-brand">Categories</Link> ›{" "}
          <Link href={`/categories/${match.parent.slug}`} className="hover:text-brand">{match.parent.name}</Link> ›{" "}
          <span className="text-ink">{match.sub.name}</span>
        </nav>
      </div>
      <DirectoryExplorer
        initialTools={result.items}
        totalCount={result.total}
        dataSource={result.dataSource}
        errorMessage={result.errorMessage}
        initialCategory={match.parent.slug}
        initialSubcategory={match.sub.slug}
        pageSize={12}
        heading={`${match.parent.name}: ${match.sub.name}`}
        subheading={match.sub.description}
      />
    </div>
  );
}
