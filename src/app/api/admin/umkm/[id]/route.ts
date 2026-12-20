import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";
import { umkmSchema } from "@/lib/validations";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireFeatureSession("umkm");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const umkm = await prisma.umkm.findUnique({
    where: { id },
    include: {
      category: true,
      catalogItems: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!umkm) return NextResponse.json({ error: "Data UMKM tidak ditemukan" }, { status: 404 });
  return NextResponse.json({ umkm });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireFeatureSession("umkm");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await request.json();
  const parsed = umkmSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data UMKM tidak valid" },
      { status: 400 }
    );
  }

  const updated = await prisma.umkm.update({
    where: { id },
    data: {
      ...parsed.data,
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
      action: "UPDATE_UMKM",
      entity: "Umkm",
      entityId: updated.id,
      details: `Memperbarui UMKM: ${updated.name}`,
      userId: session.userId,
    },
  });

  return NextResponse.json({ umkm: updated });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireFeatureSession("umkm");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const deleted = await prisma.umkm.delete({ where: { id } });

  await prisma.activityLog.create({
    data: {
      action: "DELETE_UMKM",
      entity: "Umkm",
      entityId: id,
      details: `Menghapus UMKM: ${deleted.name}`,
      userId: session.userId,
    },
  });

  return NextResponse.json({ success: true });
}
