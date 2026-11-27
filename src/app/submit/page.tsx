import type { Metadata } from "next";
import { SubmissionForm } from "@/components/forms/SubmissionForm";

export const metadata: Metadata = {
  title: "Submit an AI Tool (Free Merit Review)",
  description: "Submit an AI product for free verification against official homepage and pricing documentation.",
  alternates: { canonical: "/submit" },
};

export default function SubmitToolPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-ink">Submit an AI Tool (100% Free)</h1>
      <p className="mt-2 mb-6 text-sm text-secondary">
        No listing fees and no reciprocal backlink requirements. Every submission undergoes canonical domain
        deduplication, SSRF-safe URL verification, and editorial review before publishing.
      </p>
      <SubmissionForm />
    </div>
  );
}
