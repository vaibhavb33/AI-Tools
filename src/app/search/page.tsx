import type { Metadata } from "next";
import { DirectoryExplorer } from "@/components/tools/DirectoryExplorer";
import { getDirectoryTools } from "@/lib/data/directory-service";

export const metadata: Metadata = {
  title: "Search AI Tools",
  robots: { index: false, follow: true },
};

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const result = await getDirectoryTools({ q, limit: 12 });

  return (
    <DirectoryExplorer
      initialTools={result.items}
      totalCount={result.total}
      dataSource={result.dataSource}
      errorMessage={result.errorMessage}
      initialQuery={q}
      pageSize={12}
      heading={q ? `Search Results: "${q}"` : "Search Verified AI Tools"}
      subheading="Hybrid keyword and task-first filtering across verified listings."
    />
  );
}
