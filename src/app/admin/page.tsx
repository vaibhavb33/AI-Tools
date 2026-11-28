import type { Metadata } from "next";
import { AdminConsole } from "@/components/admin/AdminConsole";
import { getBackendReadiness } from "@/lib/data/directory-service";

export const metadata: Metadata = {
  title: "Admin Moderation & System Status",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function AdminDashboardPage() {
  const readiness = getBackendReadiness();
  return <AdminConsole readiness={readiness} />;
}
