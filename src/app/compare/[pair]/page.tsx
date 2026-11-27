import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { CompareMatrix } from "@/components/tools/CompareMatrix";
import { getCompareTools } from "@/lib/data/directory-service";
import { normalizeComparePair } from "@/lib/security/url";

function parsePair(pair: string): [string, string] | null {
  const parts = pair.split("-vs-");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  return [parts[0], parts[1]];
}

export async function generateMetadata({ params }: { params: Promise<{ pair: string }> }): Promise<Metadata> {
  const { pair } = await params;
  const parsed = parsePair(pair);
  if (!parsed) return { title: "Comparison Not Found", robots: { index: false, follow: false } };
  const [a, b] = normalizeComparePair(parsed[0], parsed[1]);
  return {
    title: `${a} vs ${b} — Verified Comparison`,
    alternates: { canonical: `/compare/${a}-vs-${b}` },
  };
}

export default async function CanonicalComparePairPage({ params }: { params: Promise<{ pair: string }> }) {
  const { pair } = await params;
  const parsed = parsePair(pair);
  if (!parsed) notFound();

  const [a, b] = normalizeComparePair(parsed[0], parsed[1]);
  const canonicalPair = `${a}-vs-${b}`;
  if (pair !== canonicalPair) {
    permanentRedirect(`/compare/${canonicalPair}`);
  }

  const tools = await getCompareTools([a, b]);
  if (tools.length < 2) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-ink">
        {tools[0].name} vs {tools[1].name}
      </h1>
      <p className="mt-2 mb-6 text-sm text-secondary">
        Verified side-by-side comparison backed by official vendor specifications.
      </p>
      <CompareMatrix tools={tools} />
    </div>
  );
}
