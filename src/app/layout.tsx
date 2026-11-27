import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeAndWorkspaceProvider } from "@/components/providers/ThemeAndWorkspaceProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SearchCommandModal } from "@/components/search/SearchCommandModal";
import { CompareTray } from "@/components/tools/CompareTray";
import { PwaSupport } from "@/components/pwa/PwaSupport";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://aitoolsdirectory-three.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "VeriStack — Verified AI Tools Directory",
    template: "%s | VeriStack",
  },
  description:
    "Discover, filter, and compare verified AI tools with honest pricing tiers, API/MCP readiness, deployment specs, and source provenance.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "VeriStack",
    title: "VeriStack — Verified AI Tools Directory",
    description:
      "Verified AI tools directory with transparent pricing classifications, open-source/local filters, and side-by-side comparisons.",
  },
  twitter: {
    card: "summary_large_image",
    title: "VeriStack — Verified AI Tools Directory",
    description:
      "Discover verified AI tools without fake free tags, dead links, or pay-to-rank noise.",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "VeriStack",
  },
};

export const viewport: Viewport = {
  themeColor: "#2563EB",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" className={`${plusJakarta.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <body className="min-h-screen flex flex-col font-sans bg-canvas text-ink">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-brand focus:text-white"
        >
          Skip to main content
        </a>
        <ThemeAndWorkspaceProvider>
          <SiteHeader />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <SiteFooter />
          <SearchCommandModal />
          <CompareTray />
          <PwaSupport />
        </ThemeAndWorkspaceProvider>
      </body>
    </html>
  );
}
