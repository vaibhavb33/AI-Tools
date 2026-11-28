import type { Metadata } from "next";
import { DirectoryExplorer } from "@/components/tools/DirectoryExplorer";
import { getDirectoryTools } from "@/lib/data/directory-service";

export const metadata: Metadata = {
  title: "Open-Source & Local AI Tools",
  description: "Discover open-source AI tools, local inference runners, and self-hosted workspaces.",
  alternates: { canonical: "/tools/open-source" },
};

export const dynamic = "force-dynamic";

export default async function OpenSourceToolsPage() {
  const result = await getDirectoryTools({ openSource: true, limit: 12 });

  return (
    <DirectoryExplorer
      initialTools={result.items}
      totalCount={result.total}
      dataSource={result.dataSource}
      errorMessage={result.errorMessage}
      fixedOpenSource
      pageSize={12}
      heading="Open-Source & Self-Hosted AI Tools"
      subheading="Verified open-source AI software, local model runners, and privacy-first workflows."
    />
  );
}
