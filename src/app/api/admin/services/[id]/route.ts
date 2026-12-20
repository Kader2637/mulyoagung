import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";
import { serviceSchema } from "@/lib/validations";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireFeatureSession("services");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body: unknown = await request.json();
  const parsed = serviceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data layanan tidak valid" },
      { status: 400 }
    );
  }

  const existing = await prisma.publicService.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return NextResponse.json({ error: "Layanan tidak ditemukan" }, { status: 404 });

  const service = await prisma.publicService.update({
    where: { id },
    data: {
      title: parsed.data.title,
      category: parsed.data.category,
      summary: parsed.data.summary,
      description: parsed.data.description,
      procedure: parsed.data.procedure,
      estimatedTime: parsed.data.estimatedTime,
      fee: parsed.data.fee,
      officeHours: parsed.data.officeHours || "Senin - Jumat, 08.00 - 15.00 WIB",
      isActive: parsed.data.isActive,
      requirements: {
        deleteMany: {},
        create: (parsed.data.requirements || []).map((requirement, index) => ({
          title: requirement.title,
          description: requirement.description || null,
          isRequired: requirement.isRequired,
          displayOrder: index + 1,
        })),
      },
    },
    include: { requirements: { orderBy: { displayOrder: "asc" } } },
  });

  return NextResponse.json({ service });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireFeatureSession("services");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const existing = await prisma.publicService.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return NextResponse.json({ error: "Layanan tidak ditemukan" }, { status: 404 });

  await prisma.publicService.update({ where: { id }, data: { isActive: false } });
  return NextResponse.json({ success: true });
}
