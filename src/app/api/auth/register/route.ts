import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { registerSchema } from "@/lib/validations";

function isUniqueConstraintViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

export async function POST(request: Request) {
  const limit = checkRateLimit(
    `register:${getClientIp(request)}`,
    5,
    15 * 60 * 1000
  );
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Terlalu banyak percobaan daftar. Coba lagi dalam ${limit.resetInSeconds} detik.`,
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Permintaan pendaftaran tidak valid" },
      { status: 400 }
    );
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message || "Data pendaftaran tidak valid",
      },
      { status: 400 }
    );
  }
  if (Buffer.byteLength(parsed.data.password, "utf8") > 72) {
    return NextResponse.json(
      { error: "Kata sandi maksimal 72 byte" },
      { status: 400 }
    );
  }

  try {
    const role = await prisma.role.findUnique({
      where: { code: "MASYARAKAT" },
      select: { id: true, name: true },
    });
    if (!role) {
      return NextResponse.json(
        {
          error:
            "Pendaftaran belum tersedia karena data role Masyarakat belum disiapkan. Hubungi Super Admin.",
        },
        { status: 503 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const user = await prisma.$transaction(async (transaction) => {
      const createdUser = await transaction.user.create({
        data: {
          name: parsed.data.name,
          email: parsed.data.email,
          phone: parsed.data.phone || null,
          passwordHash,
          roleId: role.id,
        },
        select: {
          id: true,
          name: true,
          email: true,
        },
      });

      await transaction.activityLog.create({
        data: {
          action: "REGISTER",
          entity: "User",
          entityId: createdUser.id,
          details: `${createdUser.name} membuat akun masyarakat`,
          userId: createdUser.id,
        },
      });

      return createdUser;
    });

    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: "MASYARAKAT",
      roleName: role.name,
    });
    const response = NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: "MASYARAKAT",
          roleName: role.name,
        },
      },
      { status: 201 }
    );

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    if (isUniqueConstraintViolation(error)) {
      return NextResponse.json(
        { error: "Email sudah terdaftar. Gunakan email lain atau masuk." },
        { status: 409 }
      );
    }
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Pendaftaran gagal karena terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
