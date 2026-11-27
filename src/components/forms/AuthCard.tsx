"use client";

import React, { useState } from "react";
import Link from "next/link";
import { getBrowserSupabaseClient } from "@/lib/supabase/client";

export function AuthCard({ mode }: { mode: "login" | "register" }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<{ type: "idle" | "loading" | "sent" | "error"; message?: string }>({
    type: "idle",
  });

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ type: "loading" });

    const supabase = getBrowserSupabaseClient();
    if (!supabase) {
      setStatus({
        type: "error",
        message: "Supabase Auth is not configured yet. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
      });
      return;
    }

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/dashboard` },
    });

    if (error) {
      setStatus({ type: "error", message: error.message });
      return;
    }

    setStatus({ type: "sent", message: "Check your email for a one-time sign-in link." });
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-2xl border border-line bg-surface p-7 shadow-sm">
        <h1 className="text-2xl font-bold text-ink">
          {mode === "login" ? "Sign In to VeriStack" : "Create Your Account"}
        </h1>
        <p className="mt-1.5 text-sm text-secondary">
          Browsing, searching, and comparing remain 100% open. Sign in to sync saved stacks, submit tools, or manage
          domain claims.
        </p>

        {status.message && (
          <div
            role={status.type === "error" ? "alert" : "status"}
            className={`mt-4 rounded-xl p-3 text-xs font-semibold ${
              status.type === "error"
                ? "bg-[var(--status-danger-bg)] text-[var(--status-danger-fg)]"
                : "bg-[var(--status-verified-bg)] text-[var(--status-verified-fg)]"
            }`}
          >
            {status.message}
          </div>
        )}

        <form onSubmit={handleMagicLink} className="mt-5 space-y-4">
          <div>
            <label htmlFor="auth-email" className="mb-1.5 block text-sm font-semibold text-ink">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink"
            />
          </div>
          <button
            type="submit"
            disabled={status.type === "loading"}
            className="w-full rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover disabled:opacity-60"
          >
            {status.type === "loading" ? "Sending..." : "Send Magic Link"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-muted">
          {mode === "login" ? (
            <>
              Need an account?{" "}
              <Link href="/register" className="font-semibold text-brand hover:underline">
                Register
              </Link>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-brand hover:underline">
                Sign In
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
