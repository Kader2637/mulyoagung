import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serviceRequestSchema } from "@/lib/validations";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { requireRoleFeatureSession } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const applicantSession = await requireRoleFeatureSession(
      "citizen-services",
      ["MASYARAKAT"]
    );
    if (!applicantSession) {
      return NextResponse.json(
        { error: "Masuk dengan akun Masyarakat untuk mengajukan layanan surat" },
        { status: 401 }
      );
    }

    const ip = getClientIp(request);
    const limit = checkRateLimit(`service-req:${ip}`, 8, 10 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Terlalu banyak pengajuan. Silakan coba beberapa saat lagi." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = serviceRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pengajuan tidak valid" },
        { status: 400 }
      );
    }

    const service = await prisma.publicService.findUnique({
      where: { id: parsed.data.serviceId },
    });
    if (!service) {
      return NextResponse.json(
        { error: "Layanan tidak ditemukan" },
        { status: 404 }
      );
    }

    const year = new Date().getFullYear();
    const rand = Math.floor(1000 + Math.random() * 9000);
    const requestCode = `REQ-${year}-${rand}`;

    const serviceRequest = await prisma.serviceRequest.create({
      data: {
        requestCode,
        serviceId: parsed.data.serviceId,
        applicantName: parsed.data.applicantName,
        nik: parsed.data.nik,
        phone: parsed.data.phone,
        applicantUserId: applicantSession.userId,
        notes: parsed.data.notes || null,
        status: "MENUNGGU_VERIFIKASI",
      },
    });

    await prisma.activityLog.create({
      data: {
        action: "CREATE_SERVICE_REQUEST",
        entity: "ServiceRequest",
        entityId: serviceRequest.id,
        details: `Pengajuan awal ${requestCode} untuk ${service.title}`,
      },
    });

    return NextResponse.json({ request: serviceRequest }, { status: 201 });
  } catch (error) {
    console.error("Service request error:", error);
    return NextResponse.json(
      { error: "Gagal mengirim pengajuan awal" },
      { status: 500 }
    );
  }
}
