import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";

const patchSchema = z.object({
  name: z.string().min(2).optional(),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  description: z.string().optional().nullable(),
  displayOrder: z.number().int().min(0).optional(),
  isPublished: z.boolean().optional(),
  isDemoData: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireFeatureSession("history");
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const parsed = patchSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Data kategori tidak valid" }, { status: 400 });
  }

  if (parsed.data.slug) {
    const existing = await prisma.historyCategory.findUnique({
      where: { slug: parsed.data.slug },
      select: { id: true },
    });
    if (existing && existing.id !== id) {
      return NextResponse.json({ error: "Slug kategori sudah digunakan" }, { status: 409 });
    }
  }

  const category = await prisma.historyCategory.update({
    where: { id },
    data: parsed.data,
  });
  await prisma.activityLog.create({
    data: {
      action: "UPDATE_HISTORY_CATEGORY",
      entity: "HistoryCategory",
      entityId: category.id,
      details: `Memperbarui kategori sejarah: ${category.name}`,
      userId: session.userId,
    },
  });
  return NextResponse.json({ category });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireFeatureSession("history");
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  await prisma.historyCategory.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
