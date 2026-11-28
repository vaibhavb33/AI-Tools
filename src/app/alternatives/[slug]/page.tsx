import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DirectoryExplorer } from "@/components/tools/DirectoryExplorer";
import { getDirectoryTools, getToolBySlug } from "@/lib/data/directory-service";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tool = await getToolBySlug(slug);
  if (!tool) return { title: "Alternatives Not Found", robots: { index: false, follow: false } };

  return {
    title: `Verified Alternatives to ${tool.name}`,
    description: `Compare free, open-source, and self-hosted alternatives to ${tool.name}.`,
    alternates: { canonical: `/alternatives/${tool.slug}` },
  };
}

export default async function AlternativesPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = await getToolBySlug(slug);
  if (!tool) notFound();

  const result = await getDirectoryTools({ category: tool.categorySlug, limit: 24 });
  const alternatives = result.items.filter((t) => t.slug !== tool.slug);

  return (
    <DirectoryExplorer
      initialTools={alternatives}
      totalCount={alternatives.length}
      dataSource={result.dataSource}
      heading={`Verified Alternatives to ${tool.name}`}
      subheading={`Filter competing tools in ${tool.categoryName} by honest pricing, open-source status, and deployment.`}
    />
  );
}
