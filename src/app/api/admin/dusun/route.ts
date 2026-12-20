import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";
import { hamletSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

export async function GET() {
  const session = await requireFeatureSession("hamlets");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const hamlets = await prisma.hamlet.findMany({
    include: {
      _count: {
        select: { statistics: true, gallery: true, news: true, potentials: true, agendas: true },
      },
    },
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ hamlets });
}

export async function POST(request: Request) {
  const session = await requireFeatureSession("hamlets");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body: unknown = await request.json();
  const parsed = hamletSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data dusun tidak valid" },
      { status: 400 }
    );
  }

  const baseSlug = slugify(parsed.data.name) || "dusun";
  const existing = await prisma.hamlet.findUnique({ where: { slug: baseSlug } });
  const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-6)}` : baseSlug;
  const hamlet = await prisma.hamlet.create({
    data: {
      ...parsed.data,
      slug,
      coverImageUrl: parsed.data.coverImageUrl || null,
      websiteUrl: parsed.data.websiteUrl || null,
      headName: parsed.data.headName || null,
      address: parsed.data.address || null,
      location: parsed.data.location || null,
      areaHectares: parsed.data.areaHectares ?? null,
      latitude: parsed.data.latitude ?? null,
      longitude: parsed.data.longitude ?? null,
    },
  });

  await prisma.activityLog.create({
    data: {
      action: "CREATE_HAMLET",
      entity: "Hamlet",
      entityId: hamlet.id,
      details: `Menambahkan dusun: ${hamlet.name}`,
      userId: session.userId,
    },
  });
  return NextResponse.json({ hamlet }, { status: 201 });
}
