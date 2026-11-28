import type { Metadata } from "next";
import { DirectoryExplorer } from "@/components/tools/DirectoryExplorer";
import { getDirectoryTools } from "@/lib/data/directory-service";

export const metadata: Metadata = {
  title: "New AI Launches (Verified Releases)",
  description: "Chronological feed of newly verified AI tools that passed reachability and pricing checks.",
  alternates: { canonical: "/launches" },
};

export const dynamic = "force-dynamic";

export default async function LaunchesPage() {
  const result = await getDirectoryTools({ sort: "newest", limit: 12 });

  return (
    <DirectoryExplorer
      initialTools={result.items}
      totalCount={result.total}
      dataSource={result.dataSource}
      errorMessage={result.errorMessage}
      initialSort="newest"
      pageSize={12}
      heading="New AI Launches"
      subheading="Verified launches ordered chronologically after passing URL health and moderation checks."
    />
  );
}
