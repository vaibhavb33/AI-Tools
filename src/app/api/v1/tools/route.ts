import { NextRequest, NextResponse } from "next/server";
import { getCompareTools, getDirectoryTools, getCategoriesWithCounts } from "@/lib/data/directory-service";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const toolsParam = searchParams.get("tools");
  if (toolsParam !== null) {
    const slugs = toolsParam.split(",").filter(Boolean);
    const items = await getCompareTools(slugs);
    return NextResponse.json({ data: { items } }, { status: 200 });
  }

  const [tools, categories] = await Promise.all([
    getDirectoryTools({ limit: 24 }),
    getCategoriesWithCounts(),
  ]);

  return NextResponse.json({ data: { tools: tools.items, categories }, meta: { total: tools.total } }, { status: 200 });
}
