import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";
import { locationSchema } from "@/lib/validations";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireFeatureSession("map");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await request.json();

  // Support quick toggle of isActive
  if (typeof body.isActive === "boolean" && Object.keys(body).length === 1) {
    const updated = await prisma.villageLocation.update({
      where: { id },
      data: { isActive: body.isActive },
    });
    return NextResponse.json({ location: updated });
  }

  const parsed = locationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data tidak valid" },
      { status: 400 }
    );
  }

  const catRecord = await prisma.locationCategory.findUnique({
    where: { code: parsed.data.category },
  });

  const updated = await prisma.villageLocation.update({
    where: { id },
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
      action: "UPDATE_LOCATION",
      entity: "VillageLocation",
      entityId: updated.id,
      details: `Memperbarui titik peta: ${updated.name}`,
      userId: session.userId,
    },
  });

  return NextResponse.json({ location: updated });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireFeatureSession("map");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const deleted = await prisma.villageLocation.delete({ where: { id } });

  await prisma.activityLog.create({
    data: {
      action: "DELETE_LOCATION",
      entity: "VillageLocation",
      entityId: id,
      details: `Menghapus titik peta: ${deleted.name}`,
      userId: session.userId,
    },
  });

  return NextResponse.json({ success: true });
}
