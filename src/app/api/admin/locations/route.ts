import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";
import { locationSchema } from "@/lib/validations";

export async function GET() {
  const session = await requireFeatureSession("map");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [locations, categories] = await Promise.all([
    prisma.villageLocation.findMany({
      include: { locationCat: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.locationCategory.findMany({ orderBy: { name: "asc" } }),
  ]);
  return NextResponse.json({ locations, categories });
}

export async function POST(request: Request) {
  const session = await requireFeatureSession("map");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = locationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data lokasi tidak valid" },
      { status: 400 }
    );
  }

  const catRecord = await prisma.locationCategory.findUnique({
    where: { code: parsed.data.category },
  });

  const created = await prisma.villageLocation.create({
    data: {
      name: parsed.data.name,
      category: parsed.data.category,
      categoryId: catRecord?.id || null,
      description: parsed.data.description || null,
      address: parsed.data.address || null,
      photoUrl: parsed.data.photoUrl || null,
      operatingHours: parsed.data.operatingHours || null,
      latitude: parsed.data.latitude,
      longitude: parsed.data.longitude,
      isActive: parsed.data.isActive,
    },
  });

  await prisma.activityLog.create({
    data: {
      action: "CREATE_LOCATION",
      entity: "VillageLocation",
      entityId: created.id,
      details: `Menambahkan titik peta: ${created.name}`,
      userId: session.userId,
    },
  });

  return NextResponse.json({ location: created }, { status: 201 });
}
