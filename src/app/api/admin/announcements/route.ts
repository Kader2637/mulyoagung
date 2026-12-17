import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireFeatureSession } from "@/lib/auth";
import { announcementSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

export async function GET() {
  const session = await requireFeatureSession("announcements");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const announcements = await prisma.announcement.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ announcements });
}

export async function POST(request: Request) {
  const session = await requireFeatureSession("announcements");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = announcementSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data pengumuman tidak valid" },
      { status: 400 }
    );
  }

  const slug = `${slugify(parsed.data.title)}-${Date.now().toString().slice(-4)}`;
  const created = await prisma.announcement.create({
    data: {
      ...parsed.data,
      slug,
      authorId: session.userId,
    },
  });

  await prisma.activityLog.create({
    data: {
      action: "CREATE_ANNOUNCEMENT",
      entity: "Announcement",
      entityId: created.id,
      details: `Membuat pengumuman: ${created.title}`,
      userId: session.userId,
    },
  });

  return NextResponse.json({ announcement: created }, { status: 201 });
}
