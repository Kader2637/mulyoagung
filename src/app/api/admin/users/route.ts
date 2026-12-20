import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireAdminFeatureSession } from "@/lib/auth";
import { z } from "zod";

const createUserSchema = z.object({
  name: z.string().min(3),
  email: z.string().email(),
  phone: z.string().optional(),
  password: z.string().min(8),
  roleCode: z.enum(["PETUGAS_DESA", "MASYARAKAT", "UMKM"]),
  umkmId: z.string().optional(),
});

class UmkmOwnerConflict extends Error {}
type CreatedUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  isActive: boolean;
  role: { code: string; name: string };
};

export async function GET() {
  const session = await requireAdminFeatureSession("settings");
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      isActive: true,
      mustChangePassword: true,
      registrationStatus: true,
      createdAt: true,
      role: { select: { code: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ users });
}

export async function POST(request: Request) {
  const session = await requireAdminFeatureSession("settings");
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await request.json();
  const parsed = createUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data pengguna tidak valid" },
      { status: 400 }
    );
  }

  const existing = await prisma.user.findUnique({
    where: { email: parsed.data.email.toLowerCase().trim() },
  });
  if (existing) {
    return NextResponse.json({ error: "Email sudah terdaftar" }, { status: 400 });
  }

  const role = await prisma.role.findUnique({
    where: { code: parsed.data.roleCode },
  });
  if (!role) {
    return NextResponse.json({ error: "Role tidak ditemukan" }, { status: 400 });
  }

  let umkmId: string | null = null;
  if (parsed.data.roleCode === "UMKM") {
    if (!parsed.data.umkmId) {
      return NextResponse.json({ error: "Pilih profil usaha untuk akun UMKM" }, { status: 400 });
    }
    const business = await prisma.umkm.findUnique({
      where: { id: parsed.data.umkmId },
      select: { id: true, ownerId: true },
    });
    if (!business || business.ownerId) {
      return NextResponse.json(
        { error: "Profil UMKM tidak ditemukan atau sudah memiliki akun pemilik" },
        { status: 400 }
      );
    }
    umkmId = business.id;
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  let created: CreatedUser;
  try {
    created = await prisma.$transaction(async (transaction) => {
      const user = await transaction.user.create({
        data: {
          name: parsed.data.name,
          email: parsed.data.email.toLowerCase().trim(),
          phone: parsed.data.phone || null,
          passwordHash,
          roleId: role.id,
        },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          isActive: true,
          role: { select: { code: true, name: true } },
        },
      });
      if (umkmId) {
        const claimed = await transaction.umkm.updateMany({
          where: { id: umkmId, ownerId: null },
          data: { ownerId: user.id },
        });
        if (claimed.count !== 1) throw new UmkmOwnerConflict();
      }
      return user;
    });
  } catch (error) {
    if (error instanceof UmkmOwnerConflict) {
      return NextResponse.json(
        { error: "Profil UMKM baru saja ditautkan ke akun lain" },
        { status: 409 }
      );
    }
    throw error;
  }

  return NextResponse.json({ user: created }, { status: 201 });
}
