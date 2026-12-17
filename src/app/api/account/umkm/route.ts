import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRoleFeatureSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const businessSchema = z.object({
  ownerName: z.string().min(2).max(100),
  description: z.string().min(10).max(4000),
  products: z.string().max(2000).optional().nullable(),
  priceRange: z.string().max(100).optional().nullable(),
  location: z.string().min(3).max(300),
  whatsapp: z.string().min(8).max(20),
});

export async function GET() {
  const session = await requireRoleFeatureSession("umkm-profile", ["UMKM"]);
  if (!session) return NextResponse.json({ error: "Tidak memiliki akses" }, { status: 403 });
  const business = await prisma.umkm.findUnique({
    where: { ownerId: session.userId },
    select: {
      id: true,
      name: true,
      slug: true,
      ownerName: true,
      description: true,
      products: true,
      priceRange: true,
      location: true,
      whatsapp: true,
      imageUrl: true,
      isActive: true,
      category: { select: { name: true } },
      _count: { select: { catalogItems: true } },
      catalogItems: { select: { id: true, isAvailable: true } },
    },
  });
  return NextResponse.json({ business });
}

export async function PATCH(request: Request) {
  const session = await requireRoleFeatureSession("umkm-profile", ["UMKM"]);
  if (!session) return NextResponse.json({ error: "Tidak memiliki akses" }, { status: 403 });
  const parsed = businessSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Data usaha tidak valid" }, { status: 400 });
  }
  const business = await prisma.umkm.findUnique({ where: { ownerId: session.userId }, select: { id: true } });
  if (!business) return NextResponse.json({ error: "Belum ada profil usaha yang ditautkan ke akun ini" }, { status: 404 });
  const updated = await prisma.umkm.update({
    where: { id: business.id },
    data: parsed.data,
    select: {
      id: true,
      name: true,
      ownerName: true,
      description: true,
      products: true,
      priceRange: true,
      location: true,
      whatsapp: true,
      imageUrl: true,
    },
  });
  return NextResponse.json({ business: updated });
}
