import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperAdminSession } from "@/lib/auth";
import { villageOfficialSchema } from "@/lib/village-officials";

type RouteContext = {
  params: Promise<{ id: string; officialId: string }>;
};

export async function PATCH(request: Request, { params }: RouteContext) {
  const session = await requireSuperAdminSession();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id: termId, officialId } = await params;
  const parsed = villageOfficialSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data perangkat tidak valid" },
      { status: 400 }
    );
  }

  const current = await prisma.villageOfficial.findFirst({
    where: { id: officialId, termId },
  });
  if (!current) return NextResponse.json({ error: "Perangkat tidak ditemukan" }, { status: 404 });

  const [duplicatePosition, otherHeadCount] = await Promise.all([
    prisma.villageOfficial.findFirst({
      where: { termId, position: parsed.data.position, NOT: { id: officialId } },
      select: { id: true },
    }),
    prisma.villageOfficial.count({
      where: { termId, isVillageHead: true, NOT: { id: officialId } },
    }),
  ]);
  if (duplicatePosition) {
    return NextResponse.json({ error: "Jabatan tersebut sudah ada pada periode ini" }, { status: 409 });
  }
  if (current.isVillageHead && !parsed.data.isVillageHead && otherHeadCount === 0) {
    return NextResponse.json(
      { error: "Periode wajib memiliki tepat satu Kepala Desa" },
      { status: 400 }
    );
  }

  const official = await prisma.$transaction(async (transaction) => {
    if (parsed.data.isVillageHead) {
      await transaction.villageOfficial.updateMany({
        where: { termId, isVillageHead: true, NOT: { id: officialId } },
        data: { isVillageHead: false },
      });
    }
    const updated = await transaction.villageOfficial.update({
      where: { id: officialId },
      data: parsed.data,
    });
    await transaction.activityLog.create({
      data: {
        action: "UPDATE_VILLAGE_OFFICIAL",
        entity: "VillageOfficial",
        entityId: updated.id,
        details: `Memperbarui profil ${updated.position}`,
        userId: session.userId,
      },
    });
    return updated;
  });

  return NextResponse.json({ official });
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const session = await requireSuperAdminSession();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id: termId, officialId } = await params;
  const current = await prisma.villageOfficial.findFirst({
    where: { id: officialId, termId },
  });
  if (!current) return NextResponse.json({ error: "Perangkat tidak ditemukan" }, { status: 404 });

  if (current.isVillageHead) {
    const otherHeadCount = await prisma.villageOfficial.count({
      where: { termId, isVillageHead: true, NOT: { id: officialId } },
    });
    if (otherHeadCount === 0) {
      return NextResponse.json(
        { error: "Tambahkan atau tetapkan Kepala Desa pengganti sebelum menghapus profil ini" },
        { status: 400 }
      );
    }
  }

  await prisma.$transaction(async (transaction) => {
    await transaction.villageOfficial.delete({ where: { id: officialId } });
    await transaction.activityLog.create({
      data: {
        action: "DELETE_VILLAGE_OFFICIAL",
        entity: "VillageOfficial",
        entityId: current.id,
        details: `Menghapus profil ${current.position}`,
        userId: session.userId,
      },
    });
  });

  return NextResponse.json({ success: true });
}
