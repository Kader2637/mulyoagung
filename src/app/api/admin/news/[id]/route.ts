import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";
import { newsSchema } from "@/lib/validations";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireFeatureSession("news");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await request.json();
  const parsed = newsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data berita tidak valid" },
      { status: 400 }
    );
  }

  const updated = await prisma.news.update({
    where: { id },
    data: {
      ...parsed.data,
      imageUrl: parsed.data.imageUrl || null,
    },
  });

  await prisma.activityLog.create({
    data: {
      action: "UPDATE_NEWS",
      entity: "News",
      entityId: updated.id,
      details: `Memperbarui berita: ${updated.title}`,
      userId: session.userId,
    },
  });

  return NextResponse.json({ news: updated });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireFeatureSession("news");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const deleted = await prisma.news.delete({ where: { id } });

  await prisma.activityLog.create({
    data: {
      action: "DELETE_NEWS",
      entity: "News",
      entityId: id,
      details: `Menghapus berita: ${deleted.title}`,
      userId: session.userId,
    },
  });

  return NextResponse.json({ success: true });
}
