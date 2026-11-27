import { NextResponse } from "next/server";
import { getBackendReadiness } from "@/lib/data/directory-service";

export const dynamic = "force-dynamic";

export async function GET() {
  const readiness = getBackendReadiness();
  return NextResponse.json(
    {
      status: "ok",
      timestamp: new Date().toISOString(),
      services: readiness,
    },
    { status: 200 }
  );
}
