import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  getPasswordChangeSession,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth";

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8, "Kata sandi baru minimal 8 karakter").max(128),
});

export async function POST(request: Request) {
  const session = await getPasswordChangeSession();
  if (!session) {
    return NextResponse.json({ error: "Sesi ganti kata sandi tidak valid" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Permintaan tidak valid" }, { status: 400 });
  }
  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data kata sandi tidak valid" },
      { status: 400 }
    );
  }
  if (parsed.data.currentPassword === parsed.data.newPassword) {
    return NextResponse.json({ error: "Kata sandi baru harus berbeda" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { passwordHash: true, mustChangePassword: true },
  });
  if (!user?.mustChangePassword) {
    return NextResponse.json({ error: "Akun ini tidak memerlukan perubahan kata sandi" }, { status: 409 });
  }
  if (!(await bcrypt.compare(parsed.data.currentPassword, user.passwordHash))) {
    return NextResponse.json({ error: "Kata sandi awal tidak benar" }, { status: 400 });
  }

  const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
  const updated = await prisma.user.updateMany({
    where: { id: session.userId, mustChangePassword: true },
    data: { passwordHash, mustChangePassword: false },
  });
  if (updated.count !== 1) {
    return NextResponse.json({ error: "Kata sandi akun sudah diperbarui" }, { status: 409 });
  }

  const token = await signSessionToken({ ...session, mustChangePassword: false });
  const response = NextResponse.json({
    user: { role: session.role, name: session.name },
  });
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
