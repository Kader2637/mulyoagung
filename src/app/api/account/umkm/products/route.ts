import { NextResponse } from "next/server";
import { requireRoleFeatureSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { umkmProductSchema } from "@/lib/validations";

async function getOwnedBusinessId(userId: string) {
  const business = await prisma.umkm.findUnique({
    where: { ownerId: userId },
    select: { id: true },
  });
  return business?.id ?? null;
}

export async function GET() {
  const session = await requireRoleFeatureSession("umkm-profile", ["UMKM"]);
  if (!session) {
    return NextResponse.json({ error: "Tidak memiliki akses" }, { status: 403 });
  }

  const umkmId = await getOwnedBusinessId(session.userId);
  if (!umkmId) {
    return NextResponse.json(
      { error: "Belum ada profil usaha yang ditautkan ke akun ini" },
      { status: 404 }
    );
  }

  const products = await prisma.umkmProduct.findMany({
    where: { umkmId },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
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

  const umkmId = await getOwnedBusinessId(session.userId);
  if (!umkmId) {
    return NextResponse.json(
      { error: "Belum ada profil usaha yang ditautkan ke akun ini" },
      { status: 404 }
    );
  }

  const product = await prisma.umkmProduct.create({
    data: { ...parsed.data, umkmId },
  });
  return NextResponse.json({ product }, { status: 201 });
}
