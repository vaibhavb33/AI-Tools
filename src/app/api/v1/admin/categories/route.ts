import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffActor } from "@/lib/auth/admin-guard";

const createCategorySchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9-]+$/).min(2).max(80),
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(400).default(""),
  parentSlug: z.string().trim().optional().nullable(),
  iconName: z.string().trim().max(40).default("Layers"),
  sortOrder: z.number().int().min(0).max(500).default(10),
});

const patchCategorySchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().max(400).optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(500).optional(),
});

export async function GET(req: NextRequest) {
  const auth = await requireStaffActor(req);
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.service
    .from("categories")
    .select("*")
    .order("parent_id", { ascending: true, nullsFirst: true })
    .order("sort_order", { ascending: true });

  if (error) {
    return NextResponse.json({ error: { code: "DATABASE_ERROR", message: error.message } }, { status: 500 });
  }

  return NextResponse.json({ data: { items: data ?? [] } }, { status: 200 });
}

export async function POST(req: NextRequest) {
  const auth = await requireStaffActor(req);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Invalid JSON." } }, { status: 400 });
  }

  const parsed = createCategorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Invalid category payload.", details: parsed.error.issues } },
      { status: 400 }
    );
  }

  let parentId: string | null = null;
  if (parsed.data.parentSlug) {
    const { data: parent } = await auth.service
      .from("categories")
      .select("id")
      .eq("slug", parsed.data.parentSlug)
      .maybeSingle();
    if (!parent) {
      return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Parent category not found." } }, { status: 400 });
    }
    parentId = parent.id;
  }

  const { data, error } = await auth.service
    .from("categories")
    .insert({
      slug: parsed.data.slug,
      name: parsed.data.name,
      description: parsed.data.description,
      parent_id: parentId,
      icon_name: parsed.data.iconName,
      sort_order: parsed.data.sortOrder,
    })
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: { code: "DATABASE_ERROR", message: error?.message ?? "Failed to create category." } }, { status: 500 });
  }

  return NextResponse.json({ data: { item: data } }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireStaffActor(req);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Invalid JSON." } }, { status: 400 });
  }

  const parsed = patchCategorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Invalid category update.", details: parsed.error.issues } },
      { status: 400 }
    );
  }

  const patch: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) patch.name = parsed.data.name;
  if (parsed.data.description !== undefined) patch.description = parsed.data.description;
  if (parsed.data.isActive !== undefined) patch.is_active = parsed.data.isActive;
  if (parsed.data.sortOrder !== undefined) patch.sort_order = parsed.data.sortOrder;

  const { data, error } = await auth.service
    .from("categories")
    .update(patch)
    .eq("id", parsed.data.id)
    .select("*")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: { code: "DATABASE_ERROR", message: error.message } }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: { code: "NOT_FOUND", message: "Category not found." } }, { status: 404 });
  }

  return NextResponse.json({ data: { item: data } }, { status: 200 });
}
