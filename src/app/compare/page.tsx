import type { Metadata } from "next";
import { CompareMatrix } from "@/components/tools/CompareMatrix";
import { getCompareTools } from "@/lib/data/directory-service";

export const metadata: Metadata = {
  title: "Compare AI Tools Side-by-Side",
  description: "Compare up to 4 verified AI tools across pricing tiers, deployments, API, and privacy specs.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/compare" },
};

export const dynamic = "force-dynamic";

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ tools?: string }>;
}) {
  const { tools = "" } = await searchParams;
  const slugs = tools.split(",").filter(Boolean);
  const items = slugs.length > 0 ? await getCompareTools(slugs) : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-ink">Side-by-Side Tool Comparison</h1>
      <p className="mt-2 mb-6 text-sm text-secondary">
        Compare verified pricing floors, deployment models, API/MCP readiness, and documented limitations. Unverified
        fields render explicitly as Not Verified.
      </p>
      <CompareMatrix tools={items} />
    </div>
  );
}
