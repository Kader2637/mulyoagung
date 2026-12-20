import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperAdminSession } from "@/lib/auth";
import { villageOfficerTermDetailsSchema } from "@/lib/village-officials";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireSuperAdminSession();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const term = await prisma.villageOfficerTerm.findUnique({
    where: { id },
    include: { officials: { orderBy: [{ displayOrder: "asc" }, { position: "asc" }] } },
  });
  if (!term) return NextResponse.json({ error: "Periode tidak ditemukan" }, { status: 404 });
  return NextResponse.json({ term });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireSuperAdminSession();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const parsed = villageOfficerTermDetailsSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data periode perangkat tidak valid" },
      { status: 400 }
    );
  }
  const existing = await prisma.villageOfficerTerm.findUnique({
    where: { slug: parsed.data.slug },
    select: { id: true },
  });
  if (existing && existing.id !== id) {
    return NextResponse.json({ error: "Slug periode sudah digunakan" }, { status: 409 });
  }

  const term = await prisma.$transaction(async (transaction) => {
    if (parsed.data.isCurrent) {
      await transaction.villageOfficerTerm.updateMany({
        where: { isCurrent: true, NOT: { id } },
        data: { isCurrent: false },
      });
    }
    const updated = await transaction.villageOfficerTerm.update({
      where: { id },
      data: parsed.data,
      include: { officials: { orderBy: [{ displayOrder: "asc" }, { position: "asc" }] } },
    });
    await transaction.activityLog.create({
      data: {
        action: "UPDATE_VILLAGE_OFFICER_TERM",
        entity: "VillageOfficerTerm",
        entityId: updated.id,
        details: `Memperbarui struktur perangkat periode ${updated.periodLabel}`,
        userId: session.userId,
      },
    });
    return updated;
  });
  return NextResponse.json({ term });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireSuperAdminSession();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  await prisma.villageOfficerTerm.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
