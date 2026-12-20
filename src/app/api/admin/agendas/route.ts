import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";
import { contentUrlSchema } from "@/lib/validations";
import { z } from "zod";

const agendaSchema = z.object({
  title: z.string().min(3),
  category: z.string().min(2),
  description: z.string().min(5),
  imageUrl: contentUrlSchema,
  location: z.string().min(2),
  eventDate: z.string().min(4),
  startTime: z.string().min(2),
  endTime: z.string().optional().nullable(),
  isPublished: z.boolean().default(true),
});

export async function GET() {
  const session = await requireFeatureSession("agendas");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const agendas = await prisma.villageAgenda.findMany({
    orderBy: { eventDate: "asc" },
  });
  return NextResponse.json({ agendas });
}

export async function POST(request: Request) {
  const session = await requireFeatureSession("agendas");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = agendaSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data agenda tidak valid" },
      { status: 400 }
    );
  }

  const created = await prisma.villageAgenda.create({
    data: {
      ...parsed.data,
      imageUrl: parsed.data.imageUrl || null,
      eventDate: new Date(parsed.data.eventDate),
      endTime: parsed.data.endTime || null,
    },
  });

  await prisma.activityLog.create({
    data: {
      action: "CREATE_AGENDA",
      entity: "VillageAgenda",
      entityId: created.id,
      details: `Menambahkan agenda desa: ${created.title}`,
      userId: session.userId,
    },
  });

  return NextResponse.json({ agenda: created }, { status: 201 });
}
