import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";
import { contentUrlSchema } from "@/lib/validations";

const entrySchema = z.object({
  categoryId: z.string().min(1),
  title: z.string().min(2),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  year: z.string().optional().nullable(),
  description: z.string().min(5),
  imageUrl: contentUrlSchema,
  evidenceUrl: contentUrlSchema,
  evidenceDescription: z.string().optional().nullable(),
  isDemoData: z.boolean().default(true),
  displayOrder: z.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
});

export async function GET() {
  const session = await requireFeatureSession("history");
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const entries = await prisma.historyEntry.findMany({
    include: { category: { select: { id: true, name: true, slug: true } } },
    orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ entries });
}

export async function POST(request: Request) {
  const session = await requireFeatureSession("history");
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = entrySchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data sejarah tidak valid" },
      { status: 400 }
    );
  }

  const [existing, category] = await Promise.all([
    prisma.historyEntry.findUnique({
      where: { slug: parsed.data.slug },
      select: { id: true },
    }),
    prisma.historyCategory.findUnique({
      where: { id: parsed.data.categoryId },
      select: { id: true },
    }),
  ]);
  if (existing) {
    return NextResponse.json({ error: "Slug cerita sudah digunakan" }, { status: 409 });
  }
  if (!category) {
    return NextResponse.json({ error: "Kategori sejarah tidak ditemukan" }, { status: 400 });
  }

  const entry = await prisma.historyEntry.create({ data: parsed.data });
  await prisma.activityLog.create({
    data: {
      action: "CREATE_HISTORY_ENTRY",
      entity: "HistoryEntry",
      entityId: entry.id,
      details: `Menambahkan sejarah: ${entry.title}`,
      userId: session.userId,
    },
  });
  return NextResponse.json({ entry }, { status: 201 });
}
