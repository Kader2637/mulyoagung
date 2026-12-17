import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";
import { serviceSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

export async function GET() {
  const session = await requireFeatureSession("services");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [services, requests] = await Promise.all([
    prisma.publicService.findMany({
      include: { requirements: { orderBy: { displayOrder: "asc" } } },
      orderBy: { createdAt: "asc" },
    }),
    prisma.serviceRequest.findMany({
      include: { service: { select: { title: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return NextResponse.json({ services, requests });
}

export async function POST(request: Request) {
  const session = await requireFeatureSession("services");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = serviceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data layanan tidak valid" },
      { status: 400 }
    );
  }

  const slug = `${slugify(parsed.data.title)}-${Date.now().toString().slice(-4)}`;
  const created = await prisma.publicService.create({
    data: {
      title: parsed.data.title,
      slug,
      category: parsed.data.category,
      summary: parsed.data.summary,
      description: parsed.data.description,
      procedure: parsed.data.procedure,
      estimatedTime: parsed.data.estimatedTime,
      fee: parsed.data.fee,
      officeHours: parsed.data.officeHours || "Senin - Jumat, 08.00 - 15.00 WIB",
      isActive: parsed.data.isActive,
      requirements: parsed.data.requirements
        ? {
            create: parsed.data.requirements.map((r, idx) => ({
              title: r.title,
              description: r.description || null,
              isRequired: r.isRequired,
              displayOrder: idx + 1,
            })),
          }
        : undefined,
    },
    include: { requirements: true },
  });

  return NextResponse.json({ service: created }, { status: 201 });
}
