import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";
import { z } from "zod";

const gallerySchema = z.object({
  title: z.string().min(2),
  category: z.string().min(2),
  caption: z.string().optional().nullable(),
  imageUrl: z.string().min(2),
  isPublished: z.boolean().default(true),
});

export async function GET() {
  const session = await requireFeatureSession("gallery");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const items = await prisma.villageGalleryItem.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const session = await requireFeatureSession("gallery");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = gallerySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data galeri tidak valid" },
      { status: 400 }
    );
  }

  const created = await prisma.villageGalleryItem.create({
    data: {
      ...parsed.data,
      caption: parsed.data.caption || null,
    },
  });

  return NextResponse.json({ item: created }, { status: 201 });
}
