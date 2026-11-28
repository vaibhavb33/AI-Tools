"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, FolderTree, Globe, Inbox, Loader2, LogOut, Plus, ShieldCheck, Wrench } from "lucide-react";
import { AixploriaSourcePanel } from "@/components/admin/AixploriaSourcePanel";
import { getBrowserSupabaseClient } from "@/lib/supabase/client";
import { CANONICAL_CATEGORIES, PRICING_MODEL_META } from "@/lib/taxonomy";
import type { PricingModel, ToolStatus, VerificationState } from "@/types/directory";

interface AdminToolRecord {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  summary: string;
  website_url: string;
  pricing_url: string | null;
  pricing_model: PricingModel;
  starting_price_usd: number | null;
  free_tier_summary: string | null;
  status: ToolStatus;
  verification_status: VerificationState;
  is_open_source: boolean;
  has_api: boolean;
  mcp_compatible: boolean;
  tool_categories?: Array<{
    is_primary: boolean;
    categories?: { id: string; slug: string; name: string } | null;
  }>;
}

interface AdminSubmissionRecord {
  id: string;
  tool_name: string;
  website_url: string;
  pricing_url: string | null;
  pricing_model: PricingModel;
  submitter_email: string;
  notes: string | null;
  status: string;
  created_at: string;
  categories?: { slug: string; name: string } | null;
}

interface AdminCategoryRecord {
  id: string;
  parent_id: string | null;
  slug: string;
  name: string;
  description: string;
  is_active: boolean;
  sort_order: number;
}

interface ReadinessProps {
  supabaseConfigured: boolean;
  typesenseConfigured: boolean;
  redisConfigured: boolean;
}

export function AdminConsole({ readiness }: { readiness: ReadinessProps }) {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [authState, setAuthState] = useState<"checking" | "signed_out" | "forbidden" | "ready">("checking");
  const [authError, setAuthError] = useState<string | null>(null);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginStatus, setLoginStatus] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<"tools" | "submissions" | "categories" | "aixploria" | "system">("tools");
  const [tools, setTools] = useState<AdminToolRecord[]>([]);
  const [submissions, setSubmissions] = useState<AdminSubmissionRecord[]>([]);
  const [categories, setCategories] = useState<AdminCategoryRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [editingTool, setEditingTool] = useState<AdminToolRecord | null>(null);
  const [showAddTool, setShowAddTool] = useState(false);

  const [newTool, setNewTool] = useState({
    name: "",
    tagline: "",
    summary: "",
    websiteUrl: "https://",
    pricingUrl: "",
    pricingModel: "free_no_card" as PricingModel,
    startingPriceUsd: "",
    freeTierSummary: "",
    primaryCategorySlug: CANONICAL_CATEGORIES[0].slug,
    status: "published" as ToolStatus,
    verificationStatus: "verified" as VerificationState,
    isOpenSource: false,
    hasApi: false,
    mcpCompatible: false,
  });

  const [newCategory, setNewCategory] = useState({
    slug: "",
    name: "",
    description: "",
    parentSlug: "",
  });

  const apiFetch = useCallback(
    async (path: string, init?: RequestInit) => {
      if (!accessToken) throw new Error("Not authenticated");
      const res = await fetch(path, {
        ...init,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
          ...(init?.headers ?? {}),
        },
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error?.message ?? `Request failed (${res.status})`);
      }
      return json;
    },
    [accessToken]
  );

  const loadAllAdminData = useCallback(
    async (token: string) => {
      setLoadingData(true);
      setAuthError(null);
      try {
        const headers = { Authorization: `Bearer ${token}` };
        const [toolsRes, subsRes, catsRes] = await Promise.all([
          fetch("/api/v1/admin/tools", { headers }),
          fetch("/api/v1/admin/submissions", { headers }),
          fetch("/api/v1/admin/categories", { headers }),
        ]);

        if (toolsRes.status === 401) {
          setAuthState("signed_out");
          return;
        }
        if (toolsRes.status === 403) {
          const errJson = await toolsRes.json();
          setAuthError(errJson?.error?.message ?? "Admin/Moderator role required.");
          setAuthState("forbidden");
          return;
        }

        const [toolsJson, subsJson, catsJson] = await Promise.all([
          toolsRes.json(),
          subsRes.json(),
          catsRes.json(),
        ]);

        setTools(toolsJson.data?.items ?? []);
        setSubmissions(subsJson.data?.items ?? []);
        setCategories(catsJson.data?.items ?? []);
        setAuthState("ready");
      } catch (err) {
        setFeedback({ type: "err", text: (err as Error).message });
      } finally {
        setLoadingData(false);
      }
    },
    []
  );

  useEffect(() => {
    const supabase = getBrowserSupabaseClient();
    if (!supabase) {
      setAuthState("signed_out");
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      const session = data.session;
      if (!session) {
        setAuthState("signed_out");
        return;
      }
      setAccessToken(session.access_token);
      setUserEmail(session.user.email ?? null);
      loadAllAdminData(session.access_token);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setAccessToken(null);
        setUserEmail(null);
        setAuthState("signed_out");
        return;
      }
      setAccessToken(session.access_token);
      setUserEmail(session.user.email ?? null);
      loadAllAdminData(session.access_token);
    });

    return () => sub.subscription.unsubscribe();
  }, [loadAllAdminData]);

  const handlePasswordSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginStatus(null);
    const supabase = getBrowserSupabaseClient();
    if (!supabase) return;

    const { error } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password: loginPassword,
    });
    if (error) {
      setLoginStatus(error.message);
    }
  };

  const handleMagicLink = async () => {
    setLoginStatus(null);
    const supabase = getBrowserSupabaseClient();
    if (!supabase || !loginEmail) {
      setLoginStatus("Enter your admin email address first.");
      return;
    }
    const { error } = await supabase.auth.signInWithOtp({
      email: loginEmail,
      options: { emailRedirectTo: `${window.location.origin}/admin` },
    });
    setLoginStatus(error ? error.message : "Magic sign-in link sent to your email.");
  };

  const handleSignOut = async () => {
    const supabase = getBrowserSupabaseClient();
    if (supabase) await supabase.auth.signOut();
  };

  const handleQuickPatchTool = async (
    id: string,
    payload: Partial<{ status: ToolStatus; verificationStatus: VerificationState }>
  ) => {
    setFeedback(null);
    try {
      await apiFetch(`/api/v1/admin/tools/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      setFeedback({ type: "ok", text: "Tool updated and persisted to Supabase." });
      if (accessToken) await loadAllAdminData(accessToken);
    } catch (err) {
      setFeedback({ type: "err", text: (err as Error).message });
    }
  };

  const handleCreateTool = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await apiFetch("/api/v1/admin/tools", {
        method: "POST",
        body: JSON.stringify({
          ...newTool,
          startingPriceUsd: newTool.startingPriceUsd ? Number(newTool.startingPriceUsd) : null,
        }),
      });
      setFeedback({ type: "ok", text: `Added "${newTool.name}" to Supabase.` });
      setShowAddTool(false);
      setNewTool({
        name: "",
        tagline: "",
        summary: "",
        websiteUrl: "https://",
        pricingUrl: "",
        pricingModel: "free_no_card",
        startingPriceUsd: "",
        freeTierSummary: "",
        primaryCategorySlug: CANONICAL_CATEGORIES[0].slug,
        status: "published",
        verificationStatus: "verified",
        isOpenSource: false,
        hasApi: false,
        mcpCompatible: false,
      });
      if (accessToken) await loadAllAdminData(accessToken);
    } catch (err) {
      setFeedback({ type: "err", text: (err as Error).message });
    }
  };

  const handleSaveEditedTool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTool) return;
    setFeedback(null);
    const primaryCat =
      editingTool.tool_categories?.find((tc) => tc.is_primary)?.categories?.slug ?? undefined;

    try {
      await apiFetch(`/api/v1/admin/tools/${editingTool.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: editingTool.name,
          tagline: editingTool.tagline,
          summary: editingTool.summary,
          websiteUrl: editingTool.website_url,
          pricingUrl: editingTool.pricing_url ?? "",
          pricingModel: editingTool.pricing_model,
          startingPriceUsd: editingTool.starting_price_usd,
          freeTierSummary: editingTool.free_tier_summary,
          status: editingTool.status,
          verificationStatus: editingTool.verification_status,
          isOpenSource: editingTool.is_open_source,
          hasApi: editingTool.has_api,
          mcpCompatible: editingTool.mcp_compatible,
          primaryCategorySlug: primaryCat,
        }),
      });
      setFeedback({ type: "ok", text: `Saved changes to "${editingTool.name}".` });
      setEditingTool(null);
      if (accessToken) await loadAllAdminData(accessToken);
    } catch (err) {
      setFeedback({ type: "err", text: (err as Error).message });
    }
  };

  const handleReviewSubmission = async (submissionId: string, action: "approve" | "reject") => {
    setFeedback(null);
    try {
      await apiFetch("/api/v1/admin/submissions", {
        method: "PATCH",
        body: JSON.stringify({ submissionId, action }),
      });
      setFeedback({
        type: "ok",
        text: action === "approve" ? "Submission approved and published to directory." : "Submission rejected.",
      });
      if (accessToken) await loadAllAdminData(accessToken);
    } catch (err) {
      setFeedback({ type: "err", text: (err as Error).message });
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await apiFetch("/api/v1/admin/categories", {
        method: "POST",
        body: JSON.stringify({
          slug: newCategory.slug,
          name: newCategory.name,
          description: newCategory.description,
          parentSlug: newCategory.parentSlug || null,
        }),
      });
      setFeedback({ type: "ok", text: `Category "${newCategory.name}" created.` });
      setNewCategory({ slug: "", name: "", description: "", parentSlug: "" });
      if (accessToken) await loadAllAdminData(accessToken);
    } catch (err) {
      setFeedback({ type: "err", text: (err as Error).message });
    }
  };

  const handleToggleCategory = async (cat: AdminCategoryRecord) => {
    setFeedback(null);
    try {
      await apiFetch("/api/v1/admin/categories", {
        method: "PATCH",
        body: JSON.stringify({ id: cat.id, isActive: !cat.is_active }),
      });
      if (accessToken) await loadAllAdminData(accessToken);
    } catch (err) {
      setFeedback({ type: "err", text: (err as Error).message });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink">Admin Moderation &amp; Provenance Console</h1>
          <p className="mt-1 text-sm text-secondary">
            RBAC-protected tool CRUD, verification, pricing updates, category taxonomy, and submission approvals.
          </p>
        </div>

        {userEmail && (
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-muted">{userEmail}</span>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line-strong px-3 py-1.5 text-xs font-semibold text-ink hover:bg-subtle"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        )}
      </div>

      {/* Infrastructure cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-surface p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted">Supabase PostgreSQL</div>
          <div className="mt-1 text-base font-bold text-ink">
            {readiness.supabaseConfigured ? "Configured" : "Pending Environment Keys"}
          </div>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted">Typesense Search</div>
          <div className="mt-1 text-base font-bold text-ink">
            {readiness.typesenseConfigured ? "Configured" : "PostgreSQL Fallback Active"}
          </div>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted">Upstash Redis</div>
          <div className="mt-1 text-base font-bold text-ink">
            {readiness.redisConfigured ? "Configured" : "In-Memory Rate Limit"}
          </div>
        </div>
      </div>

      {authState === "checking" && (
        <div className="mt-8 flex items-center gap-2 rounded-2xl border border-line bg-surface p-8 text-sm text-secondary">
          <Loader2 className="h-4 w-4 animate-spin text-brand" /> Verifying administrator session...
        </div>
      )}

      {authState === "signed_out" && (
        <div className="mx-auto mt-8 max-w-md rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <h2 className="text-lg font-bold text-ink">Administrator Sign In Required</h2>
          <p className="mt-1 text-xs text-secondary">
            Admin write endpoints enforce Supabase Auth JWT verification and <code className="font-mono">profiles.role</code> RBAC.
          </p>
          {loginStatus && (
            <div className="mt-3 rounded-xl bg-subtle p-3 text-xs font-semibold text-ink">{loginStatus}</div>
          )}
          <form onSubmit={handlePasswordSignIn} className="mt-4 space-y-3">
            <input
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="admin@yourdomain.com"
              className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink"
            />
            <input
              type="password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="Password (or leave blank for Magic Link)"
              className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover"
              >
                Sign In with Password
              </button>
              <button
                type="button"
                onClick={handleMagicLink}
                className="flex-1 rounded-xl border border-line-strong px-4 py-2 text-xs font-semibold text-ink hover:bg-subtle"
              >
                Send Magic Link
              </button>
            </div>
          </form>
        </div>
      )}

      {authState === "forbidden" && (
        <div role="alert" className="mt-8 rounded-2xl border border-amber-300 bg-[var(--status-warning-bg)] p-6">
          <h2 className="text-base font-bold text-[var(--status-warning-fg)]">403 — Admin Role Required</h2>
          <p className="mt-1 text-sm text-[var(--status-warning-fg)]">{authError}</p>
          {userEmail && (
            <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-950 p-3 text-xs text-slate-100">
              {`UPDATE public.profiles SET role = 'admin' WHERE email = '${userEmail}';`}
            </pre>
          )}
        </div>
      )}

      {authState === "ready" && (
        <div className="mt-8">
          {feedback && (
            <div
              role={feedback.type === "err" ? "alert" : "status"}
              className={`mb-4 rounded-xl p-3 text-xs font-semibold ${
                feedback.type === "err"
                  ? "bg-[var(--status-danger-bg)] text-[var(--status-danger-fg)]"
                  : "bg-[var(--status-verified-bg)] text-[var(--status-verified-fg)]"
              }`}
            >
              {feedback.text}
            </div>
          )}

          {/* Tabs */}
          <div className="mb-6 flex flex-wrap gap-2 border-b border-line pb-3">
            <button
              type="button"
              onClick={() => setActiveTab("tools")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold ${
                activeTab === "tools" ? "bg-brand text-white" : "bg-surface text-secondary hover:bg-subtle"
              }`}
            >
              <Wrench className="h-3.5 w-3.5" /> Tools ({tools.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("submissions")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold ${
                activeTab === "submissions" ? "bg-brand text-white" : "bg-surface text-secondary hover:bg-subtle"
              }`}
            >
              <Inbox className="h-3.5 w-3.5" /> Submissions ({submissions.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("categories")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold ${
                activeTab === "categories" ? "bg-brand text-white" : "bg-surface text-secondary hover:bg-subtle"
              }`}
            >
              <FolderTree className="h-3.5 w-3.5" /> Categories ({categories.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("aixploria")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold ${
                activeTab === "aixploria" ? "bg-brand text-white" : "bg-surface text-secondary hover:bg-subtle"
              }`}
            >
              <Globe className="h-3.5 w-3.5" /> AIxploria Source
            </button>
          </div>

          {loadingData && (
            <div className="mb-4 flex items-center gap-2 text-xs text-muted">
              <Loader2 className="h-4 w-4 animate-spin" /> Syncing with Supabase...
            </div>
          )}

          {/* TOOLS TAB */}
          {activeTab === "tools" && (
            <div className="space-y-6">
              <div className="flex justify-between">
                <h2 className="text-lg font-bold text-ink">Directory Tools</h2>
                <button
                  type="button"
                  onClick={() => setShowAddTool((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover"
                >
                  <Plus className="h-3.5 w-3.5" /> {showAddTool ? "Close Form" : "Add Verified Tool"}
                </button>
              </div>

              {showAddTool && (
                <form onSubmit={handleCreateTool} className="grid grid-cols-1 gap-4 rounded-2xl border border-line bg-surface p-6 md:grid-cols-2">
                  <input
                    required
                    placeholder="Tool Name"
                    value={newTool.name}
                    onChange={(e) => setNewTool({ ...newTool, name: e.target.value })}
                    className="rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink"
                  />
                  <input
                    required
                    type="url"
                    placeholder="Official Website URL (https://...)"
                    value={newTool.websiteUrl}
                    onChange={(e) => setNewTool({ ...newTool, websiteUrl: e.target.value })}
                    className="rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink"
                  />
                  <input
                    required
                    minLength={10}
                    maxLength={180}
                    placeholder="Short Tagline (10-180 chars)"
                    value={newTool.tagline}
                    onChange={(e) => setNewTool({ ...newTool, tagline: e.target.value })}
                    className="rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink md:col-span-2"
                  />
                  <textarea
                    required
                    minLength={20}
                    rows={3}
                    placeholder="Factual Summary (min 20 chars)"
                    value={newTool.summary}
                    onChange={(e) => setNewTool({ ...newTool, summary: e.target.value })}
                    className="rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink md:col-span-2"
                  />
                  <select
                    value={newTool.primaryCategorySlug}
                    onChange={(e) => setNewTool({ ...newTool, primaryCategorySlug: e.target.value })}
                    className="rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink"
                  >
                    {CANONICAL_CATEGORIES.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={newTool.pricingModel}
                    onChange={(e) => setNewTool({ ...newTool, pricingModel: e.target.value as PricingModel })}
                    className="rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink"
                  >
                    {Object.entries(PRICING_MODEL_META).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="url"
                    placeholder="Official Pricing Page URL (optional)"
                    value={newTool.pricingUrl}
                    onChange={(e) => setNewTool({ ...newTool, pricingUrl: e.target.value })}
                    className="rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink"
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Starting USD/mo (optional)"
                    value={newTool.startingPriceUsd}
                    onChange={(e) => setNewTool({ ...newTool, startingPriceUsd: e.target.value })}
                    className="rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink"
                  />
                  <input
                    placeholder="Verified Free Tier Summary (optional)"
                    value={newTool.freeTierSummary}
                    onChange={(e) => setNewTool({ ...newTool, freeTierSummary: e.target.value })}
                    className="rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink md:col-span-2"
                  />
                  <div className="flex flex-wrap gap-4 text-xs text-secondary md:col-span-2">
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={newTool.isOpenSource}
                        onChange={(e) => setNewTool({ ...newTool, isOpenSource: e.target.checked })}
                      />{" "}
                      Open Source
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={newTool.hasApi}
                        onChange={(e) => setNewTool({ ...newTool, hasApi: e.target.checked })}
                      />{" "}
                      API
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={newTool.mcpCompatible}
                        onChange={(e) => setNewTool({ ...newTool, mcpCompatible: e.target.checked })}
                      />{" "}
                      MCP Compatible
                    </label>
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover md:col-span-2"
                  >
                    Create Tool Record
                  </button>
                </form>
              )}

              {editingTool && (
                <form onSubmit={handleSaveEditedTool} className="space-y-4 rounded-2xl border border-brand bg-surface p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-ink">Editing: {editingTool.name}</h3>
                    <button
                      type="button"
                      onClick={() => setEditingTool(null)}
                      className="text-xs font-semibold text-muted hover:text-ink"
                    >
                      Cancel
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <input
                      value={editingTool.name}
                      onChange={(e) => setEditingTool({ ...editingTool, name: e.target.value })}
                      className="rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink"
                    />
                    <input
                      value={editingTool.website_url}
                      onChange={(e) => setEditingTool({ ...editingTool, website_url: e.target.value })}
                      className="rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink"
                    />
                    <input
                      value={editingTool.tagline}
                      onChange={(e) => setEditingTool({ ...editingTool, tagline: e.target.value })}
                      className="rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink md:col-span-2"
                    />
                    <textarea
                      rows={3}
                      value={editingTool.summary}
                      onChange={(e) => setEditingTool({ ...editingTool, summary: e.target.value })}
                      className="rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink md:col-span-2"
                    />
                    <select
                      value={editingTool.pricing_model}
                      onChange={(e) => setEditingTool({ ...editingTool, pricing_model: e.target.value as PricingModel })}
                      className="rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink"
                    >
                      {Object.entries(PRICING_MODEL_META).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Starting USD/mo"
                      value={editingTool.starting_price_usd ?? ""}
                      onChange={(e) =>
                        setEditingTool({
                          ...editingTool,
                          starting_price_usd: e.target.value === "" ? null : Number(e.target.value),
                        })
                      }
                      className="rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink"
                    />
                    <input
                      placeholder="Free Tier Summary"
                      value={editingTool.free_tier_summary ?? ""}
                      onChange={(e) => setEditingTool({ ...editingTool, free_tier_summary: e.target.value || null })}
                      className="rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink md:col-span-2"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-brand px-5 py-2 text-xs font-semibold text-white hover:bg-brand-hover"
                  >
                    Save Tool &amp; Pricing Updates
                  </button>
                </form>
              )}

              <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-line bg-subtle text-muted">
                    <tr>
                      <th className="px-4 py-3">Tool</th>
                      <th className="px-4 py-3">Pricing</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Verification</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {tools.map((t) => (
                      <tr key={t.id}>
                        <td className="px-4 py-3 font-semibold text-ink">{t.name}</td>
                        <td className="px-4 py-3 text-secondary">{PRICING_MODEL_META[t.pricing_model]?.shortLabel}</td>
                        <td className="px-4 py-3">{t.status}</td>
                        <td className="px-4 py-3">{t.verification_status}</td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingTool(t)}
                              className="rounded-lg border border-line px-2.5 py-1 font-semibold hover:bg-subtle"
                            >
                              Edit
                            </button>
                            {t.verification_status !== "verified" && (
                              <button
                                type="button"
                                onClick={() => handleQuickPatchTool(t.id, { verificationStatus: "verified" })}
                                className="inline-flex items-center gap-1 rounded-lg bg-[var(--status-verified-bg)] px-2.5 py-1 font-semibold text-[var(--status-verified-fg)]"
                              >
                                <ShieldCheck className="h-3 w-3" /> Verify
                              </button>
                            )}
                            {t.status !== "published" ? (
                              <button
                                type="button"
                                onClick={() => handleQuickPatchTool(t.id, { status: "published" })}
                                className="rounded-lg bg-brand px-2.5 py-1 font-semibold text-white"
                              >
                                Publish
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleQuickPatchTool(t.id, { status: "draft" })}
                                className="rounded-lg border border-line px-2.5 py-1 font-semibold text-secondary hover:bg-subtle"
                              >
                                Unpublish
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SUBMISSIONS TAB */}
          {activeTab === "submissions" && (
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-ink">Tool Submissions Queue</h2>
              {submissions.length === 0 ? (
                <div className="rounded-2xl border border-line bg-surface p-8 text-center text-sm text-secondary">
                  No tool submissions in queue.
                </div>
              ) : (
                submissions.map((sub) => (
                  <div key={sub.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5">
                    <div>
                      <div className="flex items-center gap-2">
                        <strong className="text-sm text-ink">{sub.tool_name}</strong>
                        <span className="rounded-full bg-subtle px-2.5 py-0.5 text-[11px] font-semibold text-secondary">
                          {sub.status}
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-muted">
                        {sub.website_url} · {sub.submitter_email} · {sub.categories?.name ?? "Uncategorized"}
                      </div>
                      {sub.notes && <p className="mt-2 text-xs text-secondary">{sub.notes}</p>}
                    </div>
                    {(sub.status === "pending_fetch" || sub.status === "pending_review") && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleReviewSubmission(sub.id, "approve")}
                          className="inline-flex items-center gap-1 rounded-xl bg-brand px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Approve &amp; Publish
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReviewSubmission(sub.id, "reject")}
                          className="rounded-xl border border-line-strong px-3 py-1.5 text-xs font-semibold text-ink hover:bg-subtle"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* CATEGORIES TAB */}
          {activeTab === "categories" && (
            <div className="space-y-6">
              <form onSubmit={handleCreateCategory} className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-surface p-5 md:grid-cols-4">
                <input
                  required
                  placeholder="slug (e.g. voice-cloning)"
                  value={newCategory.slug}
                  onChange={(e) => setNewCategory({ ...newCategory, slug: e.target.value })}
                  className="rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink"
                />
                <input
                  required
                  placeholder="Category Name"
                  value={newCategory.name}
                  onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                  className="rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink"
                />
                <select
                  value={newCategory.parentSlug}
                  onChange={(e) => setNewCategory({ ...newCategory, parentSlug: e.target.value })}
                  className="rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink"
                >
                  <option value="">Top-Level Category</option>
                  {categories
                    .filter((c) => !c.parent_id)
                    .map((c) => (
                      <option key={c.id} value={c.slug}>
                        Subcategory of {c.name}
                      </option>
                    ))}
                </select>
                <button
                  type="submit"
                  className="rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover"
                >
                  Add Category
                </button>
              </form>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                {categories.map((cat) => (
                  <div key={cat.id} className="flex items-center justify-between rounded-xl border border-line bg-surface p-4">
                    <div>
                      <div className="text-sm font-bold text-ink">{cat.name}</div>
                      <div className="font-mono text-[11px] text-muted">{cat.slug}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleCategory(cat)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        cat.is_active
                          ? "bg-[var(--status-verified-bg)] text-[var(--status-verified-fg)]"
                          : "bg-subtle text-muted"
                      }`}
                    >
                      {cat.is_active ? "Active" : "Disabled"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          {/* AIXPLORIA SOURCE TAB */}
          {activeTab === "aixploria" && accessToken && (
            <AixploriaSourcePanel accessToken={accessToken} />
          )}
        </div>
      )}
    </div>
  );
}
