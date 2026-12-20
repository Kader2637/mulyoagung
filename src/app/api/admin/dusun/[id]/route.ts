import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";
import { hamletSchema } from "@/lib/validations";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const session = await requireFeatureSession("hamlets");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const hamlet = await prisma.hamlet.findUnique({
    where: { id },
    include: {
      statistics: { orderBy: { displayOrder: "asc" } },
      gallery: { orderBy: { createdAt: "desc" } },
      news: { orderBy: { publishedAt: "desc" } },
      potentials: { orderBy: { createdAt: "desc" } },
      agendas: { orderBy: { eventDate: "asc" } },
    },
  });
  if (!hamlet) return NextResponse.json({ error: "Dusun tidak ditemukan" }, { status: 404 });
  return NextResponse.json({ hamlet });
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const session = await requireFeatureSession("hamlets");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body: unknown = await request.json();
  const parsed = hamletSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data dusun tidak valid" },
      { status: 400 }
    );
  }

  const existing = await prisma.hamlet.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Dusun tidak ditemukan" }, { status: 404 });
  const hamlet = await prisma.hamlet.update({
    where: { id },
    data: {
      ...parsed.data,
      coverImageUrl: parsed.data.coverImageUrl || null,
      websiteUrl: parsed.data.websiteUrl || null,
      headName: parsed.data.headName || null,
      address: parsed.data.address || null,
      location: parsed.data.location || null,
      areaHectares: parsed.data.areaHectares ?? null,
      latitude: parsed.data.latitude ?? null,
      longitude: parsed.data.longitude ?? null,
      isDemoData: parsed.data.isDemoData ?? existing.isDemoData,
    },
  });

  await prisma.activityLog.create({
    data: {
      action: "UPDATE_HAMLET",
      entity: "Hamlet",
      entityId: id,
      details: `Memperbarui dusun: ${hamlet.name}`,
      userId: session.userId,
    },
  });
  return NextResponse.json({ hamlet });
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const session = await requireFeatureSession("hamlets");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const existing = await prisma.hamlet.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Dusun tidak ditemukan" }, { status: 404 });

  await prisma.hamlet.delete({ where: { id } });
  await prisma.activityLog.create({
    data: {
      action: "DELETE_HAMLET",
      entity: "Hamlet",
      entityId: id,
      details: `Menghapus dusun: ${existing.name}`,
      userId: session.userId,
    },
  });
  return NextResponse.json({ success: true });
}
