import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";
import { z } from "zod";

const heroSlideSchema = z.object({
  title: z.string().min(2),
  subtitle: z.string().optional().nullable(),
  imageUrl: z.string().min(2),
  focalPoint: z.enum(["center", "top", "bottom", "left", "right"]).default("center"),
  displayOrder: z.number().int().min(0).default(0),
  isPrimary: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export async function GET() {
  const session = await requireFeatureSession("hero");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const slides = await prisma.heroSlide.findMany({
    orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json({ slides });
}

export async function POST(request: Request) {
  const session = await requireFeatureSession("hero");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = heroSlideSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data slide hero tidak valid" },
      { status: 400 }
    );
  }

  if (parsed.data.isPrimary) {
    await prisma.heroSlide.updateMany({ data: { isPrimary: false } });
  }

  const created = await prisma.heroSlide.create({
    data: {
      ...parsed.data,
      subtitle: parsed.data.subtitle || null,
    },
  });

  await prisma.activityLog.create({
    data: {
      action: "CREATE_HERO_SLIDE",
      entity: "HeroSlide",
      entityId: created.id,
      details: `Menambahkan slide hero: ${created.title}`,
      userId: session.userId,
    },
  });

  return NextResponse.json({ slide: created }, { status: 201 });
}
