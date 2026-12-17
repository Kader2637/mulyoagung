import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";
import { potentialSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

export async function GET() {
  const session = await requireFeatureSession("potentials");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const potentials = await prisma.villagePotential.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ potentials });
}

export async function POST(request: Request) {
  const session = await requireFeatureSession("potentials");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = potentialSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data potensi tidak valid" },
      { status: 400 }
    );
  }

  const slug = `${slugify(parsed.data.title)}-${Date.now().toString().slice(-4)}`;
  const created = await prisma.villagePotential.create({
    data: {
      ...parsed.data,
      slug,
      location: parsed.data.location || null,
      imageUrl: parsed.data.imageUrl || null,
    },
  });

  await prisma.activityLog.create({
    data: {
      action: "CREATE_POTENTIAL",
      entity: "VillagePotential",
      entityId: created.id,
      details: `Menambahkan potensi desa: ${created.title}`,
      userId: session.userId,
    },
  });

  return NextResponse.json({ potential: created }, { status: 201 });
}
