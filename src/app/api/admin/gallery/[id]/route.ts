import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireFeatureSession("gallery");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  await prisma.villageGalleryItem.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
