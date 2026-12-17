import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStaffSession, requireSuperAdminSession } from "@/lib/auth";
import {
  ADMIN_FEATURE_KEYS,
  ADMIN_FEATURES,
  defaultFeatureAccess,
  FEATURE_ROLES,
} from "@/lib/admin-features";

const updateSchema = z.object({
  access: z.array(
    z.object({
      roleCode: z.enum(["PETUGAS_DESA", "MASYARAKAT", "UMKM"]),
      featureKey: z.enum(ADMIN_FEATURE_KEYS),
      enabled: z.boolean(),
    })
  ),
});

export async function GET() {
  const session = await requireStaffSession();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  if (session.role !== "SUPERADMIN") {
    const roleAccess = await prisma.roleFeatureAccess.findMany({
      where: { role: { code: session.role } },
      select: { featureKey: true, enabled: true },
    });
    const overrides = new Map(roleAccess.map((item) => [item.featureKey, item.enabled]));
    return NextResponse.json({
      features: ADMIN_FEATURES.filter((feature) =>
        overrides.get(feature.key) ?? defaultFeatureAccess(session.role, feature.key)
      ).map((feature) => feature.key),
    });
  }

  const roles = await prisma.role.findMany({
    where: { code: { in: FEATURE_ROLES.map((role) => role.code) } },
    include: { featureAccess: true },
  });
  const access = FEATURE_ROLES.map((role) => {
    const dbRole = roles.find((item) => item.code === role.code);
    const overrides = new Map(
      dbRole?.featureAccess.map((item) => [item.featureKey, item.enabled]) ?? []
    );
    return {
      roleCode: role.code,
      roleName: role.name,
      features: ADMIN_FEATURES.map((feature) => ({
        key: feature.key,
        enabled:
          overrides.get(feature.key) ??
          defaultFeatureAccess(role.code, feature.key),
      })),
    };
  });

  return NextResponse.json({ features: ADMIN_FEATURES, access });
}

export async function PUT(request: Request) {
  const session = await requireSuperAdminSession();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = updateSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Pengaturan fitur tidak valid" }, { status: 400 });
  }

  const roles = await prisma.role.findMany({
    where: { code: { in: FEATURE_ROLES.map((role) => role.code) } },
    select: { id: true, code: true },
  });
  if (roles.length !== FEATURE_ROLES.length) {
    return NextResponse.json(
      { error: "Role belum tersedia. Jalankan seeding database terlebih dahulu." },
      { status: 409 }
    );
  }
  const roleIds = new Map(roles.map((role) => [role.code, role.id]));

  await prisma.$transaction(
    parsed.data.access.map((item) => {
      const roleId = roleIds.get(item.roleCode);
      if (!roleId) throw new Error(`Role ${item.roleCode} tidak ditemukan`);
      return prisma.roleFeatureAccess.upsert({
        where: {
          roleId_featureKey: { roleId, featureKey: item.featureKey },
        },
        create: { roleId, featureKey: item.featureKey, enabled: item.enabled },
        update: { enabled: item.enabled },
      });
    })
  );

  await prisma.activityLog.create({
    data: {
      action: "UPDATE_FEATURE_ACCESS",
      entity: "RoleFeatureAccess",
      details: `Memperbarui akses ${parsed.data.access.length} fitur`,
      userId: session.userId,
    },
  });

  return NextResponse.json({ success: true });
}
