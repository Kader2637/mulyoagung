import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validations";
import { SESSION_COOKIE_NAME, signSessionToken, type UserRoleCode } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = checkRateLimit(`login:${ip}`, 10, 5 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `Terlalu banyak percobaan masuk. Coba lagi dalam ${limit.resetInSeconds} detik.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data login tidak valid" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email.toLowerCase().trim() },
      include: { role: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Email atau kata sandi salah" },
        { status: 401 }
      );
    }

    if (user.registrationStatus === "PENDING") {
      return NextResponse.json(
        {
          code: "REGISTRATION_PENDING",
          error: "Pendaftaran Anda sedang menunggu persetujuan Admin Desa.",
        },
        { status: 403 }
      );
    }
    if (user.registrationStatus === "REJECTED") {
      return NextResponse.json(
        {
          code: "REGISTRATION_REJECTED",
          error:
            user.approvalNote ||
            "Pendaftaran Anda belum disetujui. Silakan hubungi Admin Desa.",
        },
        { status: 403 }
      );
    }
    if (!user.isActive) {
      return NextResponse.json(
        { error: "Email atau kata sandi salah" },
        { status: 401 }
      );
    }

    const validPassword = await bcrypt.compare(
      parsed.data.password,
      user.passwordHash
    );
    if (!validPassword) {
      return NextResponse.json(
        { error: "Email atau kata sandi salah" },
        { status: 401 }
      );
    }
    if (user.role.code === "ADMIN_DESA") {
      return NextResponse.json(
        { error: "Role Admin Desa sudah dinonaktifkan. Hubungi Super Admin." },
        { status: 403 }
      );
    }

    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role.code as UserRoleCode,
      roleName: user.role.name,
      mustChangePassword: user.mustChangePassword,
    });

    await prisma.activityLog.create({
      data: {
        action: "LOGIN",
        entity: "User",
        entityId: user.id,
        details: `${user.name} (${user.role.name}) masuk ke sistem`,
        userId: user.id,
      },
    });

    const response = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role.code,
        roleName: user.role.name,
        mustChangePassword: user.mustChangePassword,
      },
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
