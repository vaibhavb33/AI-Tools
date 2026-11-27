import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Offline Mode",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <h1 className="text-2xl font-bold text-ink">You Are Currently Offline</h1>
      <p className="mt-3 text-sm text-secondary">
        Previously visited public tool profiles and category pages remain accessible when cached. Live directory search
        and external tool links require an active internet connection.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white"
      >
        Return to Cached Home
      </Link>
    </div>
  );
}
