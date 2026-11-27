import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <span className="rounded-full bg-subtle px-3 py-1 font-mono text-xs font-semibold text-muted">404</span>
      <h1 className="mt-4 text-3xl font-bold text-ink">Page Not Found</h1>
      <p className="mt-2 text-sm text-secondary">
        The requested tool or directory page could not be found, or has not been published yet.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/" className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white">
          Go Home
        </Link>
        <Link href="/tools" className="rounded-xl border border-line-strong px-4 py-2 text-sm font-semibold text-ink">
          Browse Tools
        </Link>
      </div>
    </div>
  );
}
