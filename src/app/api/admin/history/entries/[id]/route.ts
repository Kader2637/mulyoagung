import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";
import { contentUrlSchema } from "@/lib/validations";

const patchSchema = z.object({
  categoryId: z.string().min(1).optional(),
  title: z.string().min(2).optional(),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  year: z.string().optional().nullable(),
  description: z.string().min(5).optional(),
  imageUrl: contentUrlSchema,
  evidenceUrl: contentUrlSchema,
  evidenceDescription: z.string().optional().nullable(),
  isDemoData: z.boolean().optional(),
  displayOrder: z.number().int().min(0).optional(),
  isPublished: z.boolean().optional(),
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
    return NextResponse.json({ error: "Data sejarah tidak valid" }, { status: 400 });
  }

  if (parsed.data.slug) {
    const existing = await prisma.historyEntry.findUnique({
      where: { slug: parsed.data.slug },
      select: { id: true },
    });
    if (existing && existing.id !== id) {
      return NextResponse.json({ error: "Slug cerita sudah digunakan" }, { status: 409 });
    }
  }
  if (parsed.data.categoryId) {
    const category = await prisma.historyCategory.findUnique({
      where: { id: parsed.data.categoryId },
      select: { id: true },
    });
    if (!category) {
      return NextResponse.json({ error: "Kategori sejarah tidak ditemukan" }, { status: 400 });
    }
  }

  const entry = await prisma.historyEntry.update({
    where: { id },
    data: parsed.data,
  });
  await prisma.activityLog.create({
    data: {
      action: "UPDATE_HISTORY_ENTRY",
      entity: "HistoryEntry",
      entityId: entry.id,
      details: `Memperbarui sejarah: ${entry.title}`,
      userId: session.userId,
    },
  });
  return NextResponse.json({ entry });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireFeatureSession("history");
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  await prisma.historyEntry.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
