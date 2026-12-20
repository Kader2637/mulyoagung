import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSuperAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const reviewSchema = z
  .object({
    userId: z.string().min(1),
    decision: z.enum(["APPROVE", "REJECT"]),
    note: z.string().trim().min(5, "Alasan penolakan minimal 5 karakter").max(1000).optional(),
  })
  .superRefine((value, context) => {
    if (value.decision === "REJECT" && (value.note?.trim().length || 0) < 5) {
      context.addIssue({
        code: "custom",
        path: ["note"],
        message: "Alasan penolakan minimal 5 karakter",
      });
    }
  });

class RegistrationAlreadyReviewedError extends Error {}

export async function GET() {
  const session = await requireSuperAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const registrations = await prisma.user.findMany({
      where: { registrationStatus: "PENDING" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        nik: true,
        address: true,
        rt: true,
        rw: true,
        createdAt: true,
        role: { select: { code: true, name: true } },
        umkmProfile: {
          select: {
            name: true,
            description: true,
            location: true,
            whatsapp: true,
            category: { select: { name: true } },
          },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ registrations });
  } catch (error) {
    console.error("Registration list error:", error);
    return NextResponse.json(
      { error: "Gagal memuat antrean persetujuan akun." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const session = await requireSuperAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Permintaan peninjauan tidak valid" },
      { status: 400 }
    );
  }

  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data peninjauan tidak valid" },
      { status: 400 }
    );
  }

  const approved = parsed.data.decision === "APPROVE";
  try {
    const registration = await prisma.$transaction(async (transaction) => {
      const updated = await transaction.user.updateMany({
        where: {
          id: parsed.data.userId,
          registrationStatus: "PENDING",
        },
        data: {
          registrationStatus: approved ? "APPROVED" : "REJECTED",
          approvalNote: approved ? null : parsed.data.note?.trim(),
          reviewedAt: new Date(),
          isActive: approved,
        },
      });
      if (updated.count !== 1) {
        throw new RegistrationAlreadyReviewedError();
      }

      const user = await transaction.user.findUniqueOrThrow({
        where: { id: parsed.data.userId },
        select: { id: true, name: true, role: { select: { code: true } } },
      });

      if (user.role.code === "UMKM") {
        await transaction.umkm.updateMany({
          where: { ownerId: user.id },
          data: { isActive: approved },
        });
      }

      await transaction.activityLog.create({
        data: {
          action: approved ? "REGISTRATION_APPROVED" : "REGISTRATION_REJECTED",
          entity: "User",
          entityId: user.id,
          details: `${session.name} ${approved ? "menyetujui" : "menolak"} pendaftaran ${user.name}`,
          userId: session.userId,
        },
      });

      return { id: user.id, name: user.name };
    });

    return NextResponse.json({
      registration,
      status: approved ? "APPROVED" : "REJECTED",
    });
  } catch (error) {
    if (error instanceof RegistrationAlreadyReviewedError) {
      return NextResponse.json(
        { error: "Pendaftaran ini sudah ditinjau atau tidak ditemukan." },
        { status: 409 }
      );
    }
    console.error("Registration review error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan hasil peninjauan pendaftaran." },
      { status: 500 }
    );
  }
}
