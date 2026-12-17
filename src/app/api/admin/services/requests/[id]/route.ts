import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";
import { z } from "zod";

const updateReqSchema = z.object({
  status: z.enum([
    "MENUNGGU_VERIFIKASI",
    "DIVERIFIKASI",
    "SIAP_DIAMBIL",
    "SELESAI",
    "DITOLAK",
  ]),
  officerNote: z.string().max(500).optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireFeatureSession("services");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await request.json();
  const parsed = updateReqSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Status tidak valid" }, { status: 400 });
  }

  const updated = await prisma.serviceRequest.update({
    where: { id },
    data: {
      status: parsed.data.status,
      officerNote: parsed.data.officerNote || null,
    },
    include: { service: { select: { title: true } } },
  });

  await prisma.activityLog.create({
    data: {
      action: "UPDATE_SERVICE_REQUEST",
      entity: "ServiceRequest",
      entityId: updated.id,
      details: `Memperbarui pengajuan ${updated.requestCode} menjadi ${updated.status}`,
      userId: session.userId,
    },
  });

  return NextResponse.json({ request: updated });
}
