import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";
import { newsSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

export async function GET() {
  const session = await requireFeatureSession("news");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const news = await prisma.news.findMany({
    orderBy: { createdAt: "desc" },
    include: { author: { select: { name: true } } },
  });
  return NextResponse.json({ news });
}

export async function POST(request: Request) {
  const session = await requireFeatureSession("news");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = newsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data berita tidak valid" },
      { status: 400 }
    );
  }

  const baseSlug = slugify(parsed.data.title);
  const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

  const created = await prisma.news.create({
    data: {
      ...parsed.data,
      slug,
      imageUrl: parsed.data.imageUrl || null,
      authorId: session.userId,
    },
  });

  await prisma.activityLog.create({
    data: {
      action: "CREATE_NEWS",
      entity: "News",
      entityId: created.id,
      details: `Menerbitkan berita: ${created.title}`,
      userId: session.userId,
    },
  });

  return NextResponse.json({ news: created }, { status: 201 });
}
