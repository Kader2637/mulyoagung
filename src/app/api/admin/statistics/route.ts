import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";
import { z } from "zod";

const statsUpdateSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      label: z.string().min(2),
      value: z.number().int().min(0),
      unit: z.string().optional().nullable(),
      isDemoData: z.boolean(),
    })
  ),
});

export async function GET() {
  const session = await requireFeatureSession("statistics");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const statistics = await prisma.villageStatistic.findMany({
    orderBy: { displayOrder: "asc" },
  });
  return NextResponse.json({ statistics });
}

export async function PATCH(request: Request) {
  const session = await requireFeatureSession("statistics");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = statsUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data statistik tidak valid" }, { status: 400 });
  }

  for (const item of parsed.data.items) {
    await prisma.villageStatistic.update({
      where: { id: item.id },
      data: {
        label: item.label,
        value: item.value,
        unit: item.unit || null,
        isDemoData: item.isDemoData,
      },
    });
  }

  await prisma.activityLog.create({
    data: {
      action: "UPDATE_STATISTICS",
      entity: "VillageStatistic",
      details: "Memperbarui data statistik desa",
      userId: session.userId,
    },
  });

  const statistics = await prisma.villageStatistic.findMany({
    orderBy: { displayOrder: "asc" },
  });
  return NextResponse.json({ statistics });
}
