import { NextResponse } from "next/server";
import { requireRoleFeatureSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await requireRoleFeatureSession("citizen-complaints", ["MASYARAKAT"]);
  if (!session) return NextResponse.json({ error: "Tidak memiliki akses" }, { status: 403 });

  const complaints = await prisma.complaint.findMany({
    where: { reporterUserId: session.userId },
    select: {
      id: true,
      ticketNumber: true,
      title: true,
      status: true,
      locationText: true,
      createdAt: true,
      category: { select: { name: true } },
      updates: {
        select: { status: true, note: true, createdAt: true },
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ complaints });
}
