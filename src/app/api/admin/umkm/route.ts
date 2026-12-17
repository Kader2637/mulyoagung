import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";
import { umkmSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

export async function GET() {
  const session = await requireFeatureSession("umkm");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [umkms, categories] = await Promise.all([
    prisma.umkm.findMany({
      include: { category: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.umkmCategory.findMany({ orderBy: { name: "asc" } }),
  ]);

  return NextResponse.json({ umkms, categories });
}

export async function POST(request: Request) {
  const session = await requireFeatureSession("umkm");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = umkmSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data UMKM tidak valid" },
      { status: 400 }
    );
  }

  const slug = `${slugify(parsed.data.name)}-${Date.now().toString().slice(-4)}`;
  const created = await prisma.umkm.create({
    data: {
      ...parsed.data,
      slug,
      products: parsed.data.products || null,
      priceRange: parsed.data.priceRange || null,
      imageUrl: parsed.data.imageUrl || null,
      latitude: parsed.data.latitude ?? null,
      longitude: parsed.data.longitude ?? null,
    },
    include: { category: true },
  });

  await prisma.activityLog.create({
    data: {
      action: "CREATE_UMKM",
      entity: "Umkm",
      entityId: created.id,
      details: `Menambahkan UMKM: ${created.name}`,
      userId: session.userId,
    },
  });

  return NextResponse.json({ umkm: created }, { status: 201 });
}
