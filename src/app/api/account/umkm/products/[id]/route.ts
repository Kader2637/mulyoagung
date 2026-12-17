import { NextResponse } from "next/server";
import { requireRoleFeatureSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { umkmProductSchema } from "@/lib/validations";

type RouteContext = { params: Promise<{ id: string }> };

async function getOwnedBusinessId(userId: string) {
  const business = await prisma.umkm.findUnique({
    where: { ownerId: userId },
    select: { id: true },
  });
  return business?.id ?? null;
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const session = await requireRoleFeatureSession("umkm-profile", ["UMKM"]);
  if (!session) {
    return NextResponse.json({ error: "Tidak memiliki akses" }, { status: 403 });
  }

  const parsed = umkmProductSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data produk tidak valid" },
      { status: 400 }
    );
  }

  const { id } = await params;
  const umkmId = await getOwnedBusinessId(session.userId);
  if (!umkmId) {
    return NextResponse.json(
      { error: "Belum ada profil usaha yang ditautkan ke akun ini" },
      { status: 404 }
    );
  }

  const result = await prisma.umkmProduct.updateMany({
    where: { id, umkmId },
    data: parsed.data,
  });
  if (result.count === 0) {
    return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 });
  }

  const product = await prisma.umkmProduct.findUnique({ where: { id } });
  return NextResponse.json({ product });
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const session = await requireRoleFeatureSession("umkm-profile", ["UMKM"]);
  if (!session) {
    return NextResponse.json({ error: "Tidak memiliki akses" }, { status: 403 });
  }

  const { id } = await params;
  const umkmId = await getOwnedBusinessId(session.userId);
  if (!umkmId) {
    return NextResponse.json(
      { error: "Belum ada profil usaha yang ditautkan ke akun ini" },
      { status: 404 }
    );
  }

  const result = await prisma.umkmProduct.deleteMany({ where: { id, umkmId } });
  if (result.count === 0) {
    return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
