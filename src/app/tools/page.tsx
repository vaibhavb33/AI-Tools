import type { Metadata } from "next";
import { DirectoryExplorer } from "@/components/tools/DirectoryExplorer";
import { getDirectoryTools } from "@/lib/data/directory-service";

export const metadata: Metadata = {
  title: "Explore All AI Tools",
  description: "Filter verified AI tools by honest pricing tier, deployment mode, open-source license, API, and privacy claims.",
  alternates: { canonical: "/tools" },
};

export const dynamic = "force-dynamic";

export default async function ExploreToolsPage() {
  const result = await getDirectoryTools({ limit: 12 });

  return (
    <DirectoryExplorer
      initialTools={result.items}
      totalCount={result.total}
      dataSource={result.dataSource}
      errorMessage={result.errorMessage}
      pageSize={12}
      heading="Explore All Verified AI Tools"
      subheading="Un-gated faceted search across verified pricing tiers, deployment modes, and privacy specs."
    />
  );
}
