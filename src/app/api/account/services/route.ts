import { NextResponse } from "next/server";
import { requireRoleFeatureSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await requireRoleFeatureSession("citizen-services", ["MASYARAKAT"]);
  if (!session) return NextResponse.json({ error: "Tidak memiliki akses" }, { status: 403 });

  const requests = await prisma.serviceRequest.findMany({
    where: { applicantUserId: session.userId },
    select: {
      id: true,
      requestCode: true,
      applicantName: true,
      status: true,
      officerNote: true,
      createdAt: true,
      service: { select: { title: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ requests });
}
