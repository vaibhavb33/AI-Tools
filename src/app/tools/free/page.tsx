import type { Metadata } from "next";
import { DirectoryExplorer } from "@/components/tools/DirectoryExplorer";
import { getDirectoryTools } from "@/lib/data/directory-service";

export const metadata: Metadata = {
  title: "Free AI Tools (Verified No-Card & Free Forever)",
  description: "Browse verified AI tools with genuine free-forever plans, free no-card tiers, or open-source BYOK access.",
  alternates: { canonical: "/tools/free" },
};

export const dynamic = "force-dynamic";

export default async function FreeToolsPage() {
  const pricing = ["free_forever", "free_no_card", "open_source_byok"] as const;
  const result = await getDirectoryTools({
    pricing: [...pricing],
    limit: 12,
  });

  return (
    <DirectoryExplorer
      initialTools={result.items}
      totalCount={result.total}
      dataSource={result.dataSource}
      errorMessage={result.errorMessage}
      fixedPricing={[...pricing]}
      pageSize={12}
      heading="Verified Free AI Tools"
      subheading="Filtered strictly to Free Forever, Free Tier (No Card), and Open-Source / BYOK listings."
    />
  );
}
