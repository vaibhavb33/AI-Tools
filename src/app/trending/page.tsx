import type { Metadata } from "next";
import { DirectoryExplorer } from "@/components/tools/DirectoryExplorer";
import { getDirectoryTools } from "@/lib/data/directory-service";

export const metadata: Metadata = {
  title: "Trending AI Tools",
  description: "Organic momentum leaderboard ranked by verified saves, clicks, and anti-brigading signals.",
  alternates: { canonical: "/trending" },
};

export const dynamic = "force-dynamic";

export default async function TrendingPage() {
  const result = await getDirectoryTools({ sort: "trending", limit: 12 });

  return (
    <DirectoryExplorer
      initialTools={result.items}
      totalCount={result.total}
      dataSource={result.dataSource}
      errorMessage={result.errorMessage}
      initialSort="trending"
      pageSize={12}
      heading="Trending AI Tools"
      subheading="Ranked organically by verified user saves and utility—never influenced by paid placements."
    />
  );
}
