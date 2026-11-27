"use client";

import React, { useState } from "react";
import { CANONICAL_CATEGORIES, DEPLOYMENT_LABELS, PRICING_MODEL_META } from "@/lib/taxonomy";
import type { DeploymentType, PricingModel } from "@/types/directory";

const PRICING_LIST: PricingModel[] = [
  "free_forever",
  "free_no_card",
  "open_source_byok",
  "freemium",
  "free_trial",
  "paid",
  "contact_sales",
];

const DEPLOY_LIST: DeploymentType[] = [
  "web",
  "api",
  "self_hosted",
  "local_cli",
  "mcp_server",
  "desktop_mac",
  "desktop_win",
  "browser_extension",
];

export function SubmissionForm() {
  const [toolName, setToolName] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [pricingUrl, setPricingUrl] = useState("");
  const [pricingModel, setPricingModel] = useState<PricingModel>("freemium");
  const [primaryCategorySlug, setPrimaryCategorySlug] = useState(CANONICAL_CATEGORIES[0].slug);
  const [deployments, setDeployments] = useState<DeploymentType[]>(["web"]);
  const [description, setDescription] = useState("");
  const [submitterEmail, setSubmitterEmail] = useState("");
  const [status, setStatus] = useState<{ type: "idle" | "submitting" | "success" | "error"; message?: string }>({
    type: "idle",
  });

  const toggleDeploy = (d: DeploymentType) => {
    setDeployments((prev) => (prev.includes(d) ? (prev.length > 1 ? prev.filter((x) => x !== d) : prev) : [...prev, d]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ type: "submitting" });

    try {
      const res = await fetch("/api/v1/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toolName,
          websiteUrl,
          pricingUrl,
          pricingModel,
          primaryCategorySlug,
          deployments,
          description,
          submitterEmail,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatus({ type: "error", message: json.error?.message ?? "Submission failed validation." });
        return;
      }
      setStatus({
        type: "success",
        message: `Submission queued for domain verification (${json.data.canonicalDomain}).`,
      });
    } catch {
      setStatus({ type: "error", message: "Network error submitting form. Please try again." });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-line bg-surface p-6 shadow-sm">
      {status.type === "error" && (
        <div role="alert" className="rounded-xl border border-red-300 bg-[var(--status-danger-bg)] p-3.5 text-sm text-[var(--status-danger-fg)]">
          {status.message}
        </div>
      )}
      {status.type === "success" && (
        <div role="status" className="rounded-xl border border-emerald-300 bg-[var(--status-verified-bg)] p-3.5 text-sm text-[var(--status-verified-fg)]">
          {status.message}
        </div>
      )}

      <div>
        <label htmlFor="websiteUrl" className="mb-1.5 block text-sm font-semibold text-ink">
          Official Website URL *
        </label>
        <input
          id="websiteUrl"
          type="url"
          required
          value={websiteUrl}
          onChange={(e) => setWebsiteUrl(e.target.value)}
          placeholder="https://your-ai-tool.com"
          className="w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="toolName" className="mb-1.5 block text-sm font-semibold text-ink">
            Tool Name *
          </label>
          <input
            id="toolName"
            type="text"
            required
            minLength={2}
            maxLength={100}
            value={toolName}
            onChange={(e) => setToolName(e.target.value)}
            placeholder="Tool Name"
            className="w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink"
          />
        </div>

        <div>
          <label htmlFor="category" className="mb-1.5 block text-sm font-semibold text-ink">
            Primary Category *
          </label>
          <select
            id="category"
            value={primaryCategorySlug}
            onChange={(e) => setPrimaryCategorySlug(e.target.value)}
            className="w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink"
          >
            {CANONICAL_CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="pricingModel" className="mb-1.5 block text-sm font-semibold text-ink">
            Pricing Model *
          </label>
          <select
            id="pricingModel"
            value={pricingModel}
            onChange={(e) => setPricingModel(e.target.value as PricingModel)}
            className="w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink"
          >
            {PRICING_LIST.map((m) => (
              <option key={m} value={m}>
                {PRICING_MODEL_META[m].label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="pricingUrl" className="mb-1.5 block text-sm font-semibold text-ink">
            Official Pricing Page URL
          </label>
          <input
            id="pricingUrl"
            type="url"
            value={pricingUrl}
            onChange={(e) => setPricingUrl(e.target.value)}
            placeholder="https://your-ai-tool.com/pricing"
            className="w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink"
          />
        </div>
      </div>

      <div>
        <span className="mb-2 block text-sm font-semibold text-ink">Supported Deployments *</span>
        <div className="flex flex-wrap gap-2">
          {DEPLOY_LIST.map((d) => {
            const active = deployments.includes(d);
            return (
              <button
                key={d}
                type="button"
                onClick={() => toggleDeploy(d)}
                aria-pressed={active}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active ? "bg-brand text-white" : "border border-line-strong bg-surface text-secondary hover:bg-subtle"
                }`}
              >
                {DEPLOYMENT_LABELS[d]}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label htmlFor="description" className="mb-1.5 block text-sm font-semibold text-ink">
          Factual Description (20–2000 chars) *
        </label>
        <textarea
          id="description"
          rows={4}
          required
          minLength={20}
          maxLength={2000}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe core workflows, supported models/formats, and free-tier limits without hype..."
          className="w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink"
        />
      </div>

      <div>
        <label htmlFor="submitterEmail" className="mb-1.5 block text-sm font-semibold text-ink">
          Contact Email *
        </label>
        <input
          id="submitterEmail"
          type="email"
          required
          value={submitterEmail}
          onChange={(e) => setSubmitterEmail(e.target.value)}
          placeholder="founder@your-ai-tool.com"
          className="w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink"
        />
      </div>

      <button
        type="submit"
        disabled={status.type === "submitting"}
        className="w-full rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-hover disabled:opacity-60 sm:w-auto"
      >
        {status.type === "submitting" ? "Validating..." : "Submit for Free Merit Verification"}
      </button>
    </form>
  );
}
