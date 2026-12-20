import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminFeatureSession, requireFeatureSession } from "@/lib/auth";
import { contentUrlSchema } from "@/lib/validations";
import { z } from "zod";

const profileSchema = z.object({
  villageName: z.string().min(3),
  district: z.string().min(2),
  regency: z.string().min(2),
  province: z.string().min(2),
  tagline: z.string().min(3),
  description: z.string().min(10),
  vision: z.string().min(5),
  mission: z.string().min(5),
  history: z.string().min(5),
  address: z.string().min(5),
  email: z.string().email(),
  phone: z.string().min(5),
  whatsapp: z.string().optional().nullable(),
  heroVideoUrl: contentUrlSchema,
  latitude: z.number(),
  longitude: z.number(),
  isDemoData: z.boolean(),
});

export async function GET() {
  const session = await requireFeatureSession("settings");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = await prisma.villageProfile.findFirst();
  return NextResponse.json({ profile });
}

export async function PATCH(request: Request) {
  const session = await requireAdminFeatureSession("settings");
  if (!session) {
    return NextResponse.json(
      { error: "Hanya Admin Desa yang dapat mengubah pengaturan profil desa" },
      { status: 403 }
    );
  }

  const body = await request.json();
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data profil tidak valid" },
      { status: 400 }
    );
  }

  const existing = await prisma.villageProfile.findFirst();
  const profileData = {
    ...parsed.data,
    heroVideoUrl: parsed.data.heroVideoUrl || null,
  };
  const profile = existing
    ? await prisma.villageProfile.update({
        where: { id: existing.id },
        data: profileData,
      })
    : await prisma.villageProfile.create({ data: profileData });

  await prisma.activityLog.create({
    data: {
      action: "UPDATE_PROFILE",
      entity: "VillageProfile",
      entityId: profile.id,
      details: "Memperbarui profil & pengaturan desa",
      userId: session.userId,
    },
  });

  return NextResponse.json({ profile });
}
