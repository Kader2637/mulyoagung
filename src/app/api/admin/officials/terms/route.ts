import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperAdminSession } from "@/lib/auth";
import { villageOfficerTermDetailsSchema } from "@/lib/village-officials";

export async function GET() {
  const session = await requireSuperAdminSession();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const terms = await prisma.villageOfficerTerm.findMany({
    include: { officials: { orderBy: [{ displayOrder: "asc" }, { position: "asc" }] } },
    orderBy: [{ isCurrent: "desc" }, { displayOrder: "asc" }, { startYear: "desc" }],
  });
  return NextResponse.json({ terms });
}

export async function POST(request: Request) {
  const session = await requireSuperAdminSession();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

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
  if (existing) {
    return NextResponse.json({ error: "Slug periode sudah digunakan" }, { status: 409 });
  }

  const term = await prisma.$transaction(async (transaction) => {
    if (parsed.data.isCurrent) {
      await transaction.villageOfficerTerm.updateMany({
        where: { isCurrent: true },
        data: { isCurrent: false },
      });
    }
    const created = await transaction.villageOfficerTerm.create({
      data: parsed.data,
      include: { officials: { orderBy: [{ displayOrder: "asc" }, { position: "asc" }] } },
    });
    await transaction.activityLog.create({
      data: {
        action: "CREATE_VILLAGE_OFFICER_TERM",
        entity: "VillageOfficerTerm",
        entityId: created.id,
        details: `Menambahkan struktur perangkat periode ${created.periodLabel}`,
        userId: session.userId,
      },
    });
    return created;
  });
  return NextResponse.json({ term }, { status: 201 });
}
