import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";
import { z } from "zod";

const patchBoundarySchema = z.object({
  name: z.string().min(2).optional(),
  type: z.enum(["DESA", "DUSUN", "JALAN", "SUNGAI", "LAINNYA"]).optional(),
  strokeColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  fillColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  fillOpacity: z.number().min(0).max(1).optional(),
  isOfficial: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireFeatureSession("map");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await request.json();
  const parsed = patchBoundarySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data pembaruan tidak valid" }, { status: 400 });
  }

  const updated = await prisma.villageBoundary.update({
    where: { id },
    data: parsed.data,
  });

  return NextResponse.json({ boundary: updated });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireFeatureSession("map");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const deleted = await prisma.villageBoundary.delete({ where: { id } });

  await prisma.activityLog.create({
    data: {
      action: "DELETE_BOUNDARY",
      entity: "VillageBoundary",
      entityId: id,
      details: `Menghapus layer GeoJSON: ${deleted.name}`,
      userId: session.userId,
    },
  });

  return NextResponse.json({ success: true });
}
