import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { registerSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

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
    const roleCode = parsed.data.accountType;
    const role = await prisma.role.findUnique({
      where: { code: roleCode },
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

    if (roleCode === "UMKM") {
      const categoryId = parsed.data.businessCategoryId;
      if (!categoryId) {
        return NextResponse.json(
          { error: "Kategori UMKM wajib dipilih." },
          { status: 400 }
        );
      }
      const category = await prisma.umkmCategory.findUnique({
        where: { id: categoryId },
        select: { id: true },
      });
      if (!category) {
        return NextResponse.json(
          { error: "Kategori UMKM tidak ditemukan. Pilih kategori yang tersedia." },
          { status: 400 }
        );
      }
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const user = await prisma.$transaction(async (transaction) => {
      const createdUser = await transaction.user.create({
        data: {
          name: parsed.data.name,
          email: parsed.data.email,
          phone: parsed.data.phone,
          nik: parsed.data.nik,
          address: parsed.data.address,
          rt: parsed.data.rt,
          rw: parsed.data.rw,
          registrationStatus: "PENDING",
          isActive: false,
          passwordHash,
          roleId: role.id,
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: { select: { code: true, name: true } },
        },
      });

      if (parsed.data.accountType === "UMKM") {
        const businessName = parsed.data.businessName?.trim();
        const businessDescription = parsed.data.businessDescription?.trim();
        const businessLocation = parsed.data.businessLocation?.trim();
        const businessWhatsapp = parsed.data.businessWhatsapp?.trim();
        const businessCategoryId = parsed.data.businessCategoryId;
        if (
          !businessName ||
          !businessDescription ||
          !businessLocation ||
          !businessWhatsapp ||
          !businessCategoryId
        ) {
          throw new Error("Data usaha wajib dilengkapi sebelum mendaftar.");
        }
        const baseSlug = slugify(businessName) || "usaha";
        await transaction.umkm.create({
          data: {
            name: businessName,
            slug: `${baseSlug}-${createdUser.id.slice(-6)}`,
            ownerName: createdUser.name,
            description: businessDescription,
            products: parsed.data.businessProducts || null,
            location: businessLocation,
            whatsapp: businessWhatsapp,
            categoryId: businessCategoryId,
            ownerId: createdUser.id,
            isActive: false,
          },
        });
      }

      await transaction.activityLog.create({
        data: {
          action: "REGISTER_PENDING",
          entity: "User",
          entityId: createdUser.id,
          details: `${createdUser.name} mengajukan pendaftaran akun ${role.name}`,
          userId: createdUser.id,
        },
      });

      return createdUser;
    });

    return NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role.code,
          roleName: user.role.name,
        },
        requiresApproval: true,
      },
      { status: 201 }
    );
  } catch (error) {
    if (isUniqueConstraintViolation(error)) {
      return NextResponse.json(
        { error: "Email atau NIK sudah terdaftar. Periksa kembali data Anda." },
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
