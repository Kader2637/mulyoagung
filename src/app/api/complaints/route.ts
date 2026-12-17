import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, requireStaffSession } from "@/lib/auth";
import { complaintCreateSchema } from "@/lib/validations";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { generateTicketNumber } from "@/lib/utils";

export async function GET() {
  const session = await requireStaffSession();
  if (!session) {
    return NextResponse.json({ error: "Tidak memiliki akses" }, { status: 401 });
  }

  const complaints = await prisma.complaint.findMany({
    include: {
      category: true,
      updates: {
        orderBy: { createdAt: "desc" },
        include: { updatedBy: { select: { name: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ complaints });
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = checkRateLimit(`complaint:${ip}`, 5, 10 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `Batas pengiriman pengaduan tercapai. Silakan coba lagi dalam ${limit.resetInSeconds} detik.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = complaintCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pengaduan tidak valid" },
        { status: 400 }
      );
    }

    const category = await prisma.complaintCategory.findUnique({
      where: { id: parsed.data.categoryId },
    });
    if (!category) {
      return NextResponse.json(
        { error: "Kategori laporan tidak ditemukan" },
        { status: 400 }
      );
    }

    let ticketNumber = generateTicketNumber();
    const existing = await prisma.complaint.findUnique({
      where: { ticketNumber },
    });
    if (existing) {
      ticketNumber = `${generateTicketNumber()}${Math.floor(Math.random() * 9)}`;
    }

    const reporterSession = await getSession();
    const complaint = await prisma.complaint.create({
      data: {
        ticketNumber,
        reporterName: parsed.data.reporterName,
        reporterPhone: parsed.data.reporterPhone,
        reporterEmail: parsed.data.reporterEmail || null,
        categoryId: parsed.data.categoryId,
        title: parsed.data.title,
        description: parsed.data.description,
        locationText: parsed.data.locationText,
        latitude: parsed.data.latitude ?? null,
        longitude: parsed.data.longitude ?? null,
        photoUrl: parsed.data.photoUrl || null,
        reporterUserId:
          reporterSession?.role === "MASYARAKAT"
            ? reporterSession.userId
            : null,
        status: "MENUNGGU",
        updates: {
          create: {
            status: "MENUNGGU",
            note: "Laporan berhasil dikirim oleh masyarakat dan menunggu peninjauan petugas desa.",
          },
        },
      },
      include: { category: true },
    });

    await prisma.activityLog.create({
      data: {
        action: "CREATE_COMPLAINT",
        entity: "Complaint",
        entityId: complaint.id,
        details: `Tiket baru ${complaint.ticketNumber}: ${complaint.title}`,
      },
    });

    return NextResponse.json({ complaint }, { status: 201 });
  } catch (error) {
    console.error("Create complaint error:", error);
    return NextResponse.json(
      { error: "Gagal mengirim laporan pengaduan" },
      { status: 500 }
    );
  }
}
