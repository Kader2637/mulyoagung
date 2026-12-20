import ExcelJS from "exceljs";
import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminFeatureSession } from "@/lib/auth";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_IMPORT_ROWS = 200;
const REQUIRED_HEADERS = ["name", "email", "birthDate", "roleCode"];
const importUserSchema = z.object({
  name: z.string().trim().min(3, "Nama minimal 3 karakter").max(150),
  email: z.string().trim().email("Format email tidak valid").max(254),
  roleCode: z.enum(["PETUGAS_DESA", "MASYARAKAT", "UMKM"]),
  phone: z.string().trim().max(30).optional(),
  nik: z.string().regex(/^\d{16}$/, "NIK harus 16 digit angka").optional(),
  address: z.string().trim().max(500).optional(),
  rt: z.string().trim().max(10).optional(),
  rw: z.string().trim().max(10).optional(),
  umkmId: z.string().trim().optional(),
});

class UmkmOwnerConflict extends Error {}

function cellText(value: ExcelJS.CellValue | null | undefined): string {
  if (typeof value === "string" || typeof value === "number") return String(value).trim();
  if (value && typeof value === "object" && "text" in value) return String(value.text).trim();
  return "";
}

function validBirthDate(value: string) {
  const normalized = value.trim().padStart(8, "0");
  if (!/^\d{8}$/.test(normalized)) return null;
  const day = Number(normalized.slice(0, 2));
  const month = Number(normalized.slice(2, 4));
  const year = Number(normalized.slice(4, 8));
  const date = new Date(year, month - 1, day);
  if (
    year < 1900 ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day ||
    date > new Date()
  ) return null;
  return normalized;
}

export async function POST(request: Request) {
  const session = await requireAdminFeatureSession("settings");
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Berkas Excel tidak valid" }, { status: 400 });
  }
  const file = formData.get("file");
  if (!(file instanceof File) || !file.name.toLowerCase().endsWith(".xlsx")) {
    return NextResponse.json({ error: "Pilih berkas Excel .xlsx" }, { status: 400 });
  }
  if (file.size === 0 || file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: "Ukuran berkas harus di bawah 5 MB" }, { status: 400 });
  }

  const workbook = new ExcelJS.Workbook();
  try {
    await workbook.xlsx.load(await file.arrayBuffer());
  } catch {
    return NextResponse.json({ error: "Isi berkas Excel tidak dapat dibaca" }, { status: 400 });
  }

  const sheet = workbook.getWorksheet("Pengguna") || workbook.worksheets[0];
  if (!sheet || sheet.rowCount < 2) {
    return NextResponse.json({ error: "Worksheet tidak berisi data pengguna" }, { status: 400 });
  }
  if (sheet.rowCount - 1 > MAX_IMPORT_ROWS) {
    return NextResponse.json({ error: `Maksimal ${MAX_IMPORT_ROWS} pengguna per impor` }, { status: 400 });
  }

  const headerIndexes = new Map<string, number>();
  sheet.getRow(1).eachCell((cell, column) => {
    headerIndexes.set(cellText(cell.value).toLowerCase(), column);
  });
  const missingHeaders = REQUIRED_HEADERS.filter((header) => !headerIndexes.has(header));
  if (missingHeaders.length) {
    return NextResponse.json(
      { error: `Kolom wajib tidak ditemukan: ${missingHeaders.join(", ")}` },
      { status: 400 }
    );
  }

  const rowErrors: string[] = [];
  const imports: Array<{
    row: number;
    name: string;
    email: string;
    password: string;
    roleCode: "PETUGAS_DESA" | "MASYARAKAT" | "UMKM";
    phone?: string;
    nik?: string;
    address?: string;
    rt?: string;
    rw?: string;
    umkmId?: string;
  }> = [];
  const seenEmails = new Set<string>();
  const seenNiks = new Set<string>();
  const seenUmkmIds = new Set<string>();

  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const value = (header: string) => {
      const column = headerIndexes.get(header);
      return column ? row.getCell(column).value : null;
    };
    const nikValue = value("nik");
    if (typeof nikValue === "number" && nikValue !== 0) {
      rowErrors.push(`Baris ${rowNumber}: NIK harus disimpan sebagai teks agar 16 digit tidak berubah`);
      return;
    }
    const raw = {
      name: cellText(value("name")),
      email: cellText(value("email")).toLowerCase(),
      birthDate: cellText(value("birthDate")),
      roleCode: cellText(value("roleCode")),
      phone: cellText(value("phone")),
      nik: cellText(value("nik")),
      address: cellText(value("address")),
      rt: cellText(value("rt")),
      rw: cellText(value("rw")),
      umkmId: cellText(value("umkmId")),
    };
    if (Object.values(raw).every((field) => !field)) return;

    const parsed = importUserSchema.safeParse({
      ...raw,
      phone: raw.phone || undefined,
      nik: raw.nik || undefined,
      address: raw.address || undefined,
      rt: raw.rt || undefined,
      rw: raw.rw || undefined,
      umkmId: raw.umkmId || undefined,
    });
    const birthDate = validBirthDate(raw.birthDate);
    if (!parsed.success) {
      rowErrors.push(`Baris ${rowNumber}: ${parsed.error.issues[0]?.message || "Data tidak valid"}`);
      return;
    }
    if (!birthDate) {
      rowErrors.push(`Baris ${rowNumber}: tanggal lahir harus ddmmyyyy yang valid`);
      return;
    }
    if (seenEmails.has(parsed.data.email)) {
      rowErrors.push(`Baris ${rowNumber}: email duplikat di dalam berkas`);
      return;
    }
    seenEmails.add(parsed.data.email);
    if (parsed.data.nik && seenNiks.has(parsed.data.nik)) {
      rowErrors.push(`Baris ${rowNumber}: NIK duplikat di dalam berkas`);
      return;
    }
    if (parsed.data.nik) seenNiks.add(parsed.data.nik);
    if (parsed.data.roleCode === "UMKM" && !parsed.data.umkmId) {
      rowErrors.push(`Baris ${rowNumber}: umkmId wajib untuk akun UMKM`);
      return;
    }
    if (parsed.data.roleCode !== "UMKM" && parsed.data.umkmId) {
      rowErrors.push(`Baris ${rowNumber}: umkmId hanya boleh diisi untuk role UMKM`);
      return;
    }
    if (parsed.data.umkmId && seenUmkmIds.has(parsed.data.umkmId)) {
      rowErrors.push(`Baris ${rowNumber}: umkmId digunakan lebih dari satu kali`);
      return;
    }
    if (parsed.data.umkmId) seenUmkmIds.add(parsed.data.umkmId);

    imports.push({
      row: rowNumber,
      ...parsed.data,
      password: birthDate,
    });
  });

  if (!imports.length && !rowErrors.length) {
    rowErrors.push("Tidak ada baris pengguna yang dapat diimpor.");
  }
  if (rowErrors.length) {
    return NextResponse.json({ error: "Perbaiki data Excel terlebih dahulu.", rowErrors }, { status: 400 });
  }

  const [existingUsers, roles, businesses] = await Promise.all([
    prisma.user.findMany({
      where: {
        OR: [
          { email: { in: imports.map((item) => item.email) } },
          { nik: { in: imports.flatMap((item) => item.nik ? [item.nik] : []) } },
        ],
      },
      select: { email: true, nik: true },
    }),
    prisma.role.findMany({
      where: { code: { in: ["PETUGAS_DESA", "MASYARAKAT", "UMKM"] } },
      select: { id: true, code: true },
    }),
    prisma.umkm.findMany({
      where: { id: { in: imports.flatMap((item) => item.umkmId ? [item.umkmId] : []) } },
      select: { id: true, ownerId: true },
    }),
  ]);
  const existingEmails = new Set(existingUsers.map((user) => user.email.toLowerCase()));
  const existingNiks = new Set(existingUsers.flatMap((user) => user.nik ? [user.nik] : []));
  for (const item of imports) {
    if (existingEmails.has(item.email)) rowErrors.push(`Baris ${item.row}: email sudah terdaftar`);
    if (item.nik && existingNiks.has(item.nik)) rowErrors.push(`Baris ${item.row}: NIK sudah terdaftar`);
    if (item.umkmId && !businesses.some((business) => business.id === item.umkmId && !business.ownerId)) {
      rowErrors.push(`Baris ${item.row}: UMKM tidak ditemukan atau sudah memiliki akun`);
    }
  }
  if (rowErrors.length) {
    return NextResponse.json({ error: "Perbaiki data Excel terlebih dahulu.", rowErrors }, { status: 400 });
  }

  const roleIds = new Map(roles.map((role) => [role.code, role.id]));
  if (imports.some((item) => !roleIds.has(item.roleCode))) {
    return NextResponse.json({ error: "Role yang dibutuhkan belum tersedia di database." }, { status: 409 });
  }

  try {
    await prisma.$transaction(async (transaction) => {
      for (const item of imports) {
        const passwordHash = await bcrypt.hash(item.password, 12);
        const roleId = roleIds.get(item.roleCode);
        if (!roleId) throw new Error(`Role ${item.roleCode} belum tersedia`);
        const user = await transaction.user.create({
          data: {
            name: item.name,
            email: item.email,
            phone: item.phone || null,
            nik: item.nik || null,
            address: item.address || null,
            rt: item.rt || null,
            rw: item.rw || null,
            passwordHash,
            mustChangePassword: true,
            roleId,
          },
          select: { id: true },
        });
        if (item.umkmId) {
          const claimed = await transaction.umkm.updateMany({
            where: { id: item.umkmId, ownerId: null },
            data: { ownerId: user.id },
          });
          if (claimed.count !== 1) throw new UmkmOwnerConflict();
        }
      }
      await transaction.activityLog.create({
        data: {
          action: "IMPORT_USERS",
          entity: "User",
          details: `${imports.length} akun dibuat melalui impor Excel`,
          userId: session.userId,
        },
      });
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "Email atau NIK sudah digunakan oleh akun lain." }, { status: 409 });
    }
    if (error instanceof UmkmOwnerConflict) {
      return NextResponse.json({ error: "Profil UMKM sudah dimiliki akun lain." }, { status: 409 });
    }
    console.error("User import error:", error);
    return NextResponse.json({ error: "Gagal menyimpan data impor pengguna." }, { status: 500 });
  }
  return NextResponse.json({ imported: imports.length });
}
