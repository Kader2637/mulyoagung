import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRoleFeatureSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const profileSchema = z.object({
  name: z.string().min(2).max(100),
  phone: z.string().max(30).optional().nullable(),
});

export async function GET() {
  const session = await requireRoleFeatureSession("citizen-profile", ["MASYARAKAT"]);
  if (!session) return NextResponse.json({ error: "Tidak memiliki akses" }, { status: 403 });

  const profile = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, email: true, phone: true, role: { select: { name: true } } },
  });
  if (!profile) return NextResponse.json({ error: "Akun tidak ditemukan" }, { status: 404 });
  return NextResponse.json({ profile });
}

export async function PATCH(request: Request) {
  const session = await requireRoleFeatureSession("citizen-profile", ["MASYARAKAT"]);
  if (!session) return NextResponse.json({ error: "Tidak memiliki akses" }, { status: 403 });

  const parsed = profileSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Profil tidak valid" }, { status: 400 });
  }
  const profile = await prisma.user.update({
    where: { id: session.userId },
    data: { name: parsed.data.name, phone: parsed.data.phone || null },
    select: { id: true, name: true, email: true, phone: true },
  });
  return NextResponse.json({ profile });
}
