import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";
import { complaintUpdateStatusSchema } from "@/lib/validations";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireFeatureSession("complaints");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await request.json();
  const parsed = complaintUpdateStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data tindak lanjut tidak valid" },
      { status: 400 }
    );
  }

  const existing = await prisma.complaint.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Laporan tidak ditemukan" }, { status: 404 });
  }

  const updated = await prisma.complaint.update({
    where: { id },
    data: {
      status: parsed.data.status,
      updates: {
        create: {
          status: parsed.data.status,
          note: parsed.data.note,
          photoUrl: parsed.data.photoUrl || null,
          updatedById: session.userId,
        },
      },
    },
    include: {
      category: true,
      updates: {
        orderBy: { createdAt: "desc" },
        include: { updatedBy: { select: { name: true } } },
      },
    },
  });

  await prisma.activityLog.create({
    data: {
      action: "UPDATE_COMPLAINT",
      entity: "Complaint",
      entityId: updated.id,
      details: `Memperbarui tiket ${updated.ticketNumber} menjadi ${updated.status}`,
      userId: session.userId,
    },
  });

  return NextResponse.json({ complaint: updated });
}
