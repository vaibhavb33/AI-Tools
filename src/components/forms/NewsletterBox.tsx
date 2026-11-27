"use client";

import React, { useState } from "react";

export function NewsletterBox() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<{ type: "idle" | "submitting" | "done" | "error"; text?: string }>({
    type: "idle",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ type: "submitting" });
    try {
      const res = await fetch("/api/v1/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatus({ type: "error", text: json.error?.message ?? "Subscription unavailable." });
        return;
      }
      setStatus({ type: "done", text: json.data?.message ?? "Confirmation queued." });
      setEmail("");
    } catch {
      setStatus({ type: "error", text: "Network error. Please try again." });
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-line bg-surface p-6 sm:p-8">
      <div className="max-w-xl">
        <h2 className="text-xl font-bold text-ink">Weekly Verified AI Digest</h2>
        <p className="mt-1 text-sm text-secondary">
          Newly verified tools, open-source drops, and real pricing changes. Double opt-in, zero spam.
        </p>
        {status.text && (
          <p
            role={status.type === "error" ? "alert" : "status"}
            className={`mt-2 text-xs font-semibold ${
              status.type === "error" ? "text-[var(--status-danger-fg)]" : "text-[var(--status-verified-fg)]"
            }`}
          >
            {status.text}
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-label="Email address for weekly digest"
          placeholder="you@company.com"
          className="rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-sm text-ink sm:w-64"
        />
        <button
          type="submit"
          disabled={status.type === "submitting"}
          className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover disabled:opacity-60"
        >
          {status.type === "submitting" ? "Sending..." : "Subscribe Free"}
        </button>
      </form>
    </div>
  );
}
