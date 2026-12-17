import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";
import { z } from "zod";

const patchSchema = z.object({
  title: z.string().min(2).optional(),
  subtitle: z.string().optional().nullable(),
  imageUrl: z.string().min(2).optional(),
  focalPoint: z.enum(["center", "top", "bottom", "left", "right"]).optional(),
  displayOrder: z.number().int().min(0).optional(),
  isPrimary: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireFeatureSession("hero");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await request.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
  }

  if (parsed.data.isPrimary) {
    await prisma.heroSlide.updateMany({ data: { isPrimary: false } });
  }

  const updated = await prisma.heroSlide.update({
    where: { id },
    data: parsed.data,
  });

  return NextResponse.json({ slide: updated });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireFeatureSession("hero");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  await prisma.heroSlide.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
