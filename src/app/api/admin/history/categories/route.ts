import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";

const categorySchema = z.object({
  name: z.string().min(2),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().optional().nullable(),
  displayOrder: z.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
  isDemoData: z.boolean().default(true),
});

export async function GET() {
  const session = await requireFeatureSession("history");
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const categories = await prisma.historyCategory.findMany({
    include: { _count: { select: { entries: true } } },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
  });
  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  const session = await requireFeatureSession("history");
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = categorySchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data kategori tidak valid" },
      { status: 400 }
    );
  }

  const existing = await prisma.historyCategory.findUnique({
    where: { slug: parsed.data.slug },
    select: { id: true },
  });
  if (existing) {
    return NextResponse.json({ error: "Slug kategori sudah digunakan" }, { status: 409 });
  }

  const category = await prisma.historyCategory.create({
    data: parsed.data,
  });
  await prisma.activityLog.create({
    data: {
      action: "CREATE_HISTORY_CATEGORY",
      entity: "HistoryCategory",
      entityId: category.id,
      details: `Menambahkan kategori sejarah: ${category.name}`,
      userId: session.userId,
    },
  });
  return NextResponse.json({ category }, { status: 201 });
}
