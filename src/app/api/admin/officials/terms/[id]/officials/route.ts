import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperAdminSession } from "@/lib/auth";
import { villageOfficialSchema } from "@/lib/village-officials";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireSuperAdminSession();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id: termId } = await params;
  const parsed = villageOfficialSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data perangkat tidak valid" },
      { status: 400 }
    );
  }

  const term = await prisma.villageOfficerTerm.findUnique({
    where: { id: termId },
    select: { id: true },
  });
  if (!term) return NextResponse.json({ error: "Periode tidak ditemukan" }, { status: 404 });

  const [duplicatePosition, headCount] = await Promise.all([
    prisma.villageOfficial.findFirst({
      where: { termId, position: parsed.data.position },
      select: { id: true },
    }),
    prisma.villageOfficial.count({ where: { termId, isVillageHead: true } }),
  ]);
  if (duplicatePosition) {
    return NextResponse.json({ error: "Jabatan tersebut sudah ada pada periode ini" }, { status: 409 });
  }
  if (headCount === 0 && !parsed.data.isVillageHead) {
    return NextResponse.json(
      { error: "Perangkat pertama pada periode ini harus ditandai sebagai Kepala Desa" },
      { status: 400 }
    );
  }

  const official = await prisma.$transaction(async (transaction) => {
    if (parsed.data.isVillageHead) {
      await transaction.villageOfficial.updateMany({
        where: { termId, isVillageHead: true },
        data: { isVillageHead: false },
      });
    }
    const created = await transaction.villageOfficial.create({
      data: { ...parsed.data, termId },
    });
    await transaction.activityLog.create({
      data: {
        action: "CREATE_VILLAGE_OFFICIAL",
        entity: "VillageOfficial",
        entityId: created.id,
        details: `Menambahkan ${created.position} pada periode perangkat`,
        userId: session.userId,
      },
    });
    return created;
  });

  return NextResponse.json({ official }, { status: 201 });
}
