import ExcelJS from "exceljs";
import { NextResponse } from "next/server";
import { requireAdminFeatureSession } from "@/lib/auth";

export async function GET() {
  const session = await requireAdminFeatureSession("settings");
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "DesaConnect";
  workbook.created = new Date();
  const sheet = workbook.addWorksheet("Pengguna");
  sheet.columns = [
    { header: "name", key: "name", width: 28 },
    { header: "email", key: "email", width: 32 },
    { header: "birthDate", key: "birthDate", width: 18 },
    { header: "roleCode", key: "roleCode", width: 22 },
    { header: "phone", key: "phone", width: 18 },
    { header: "nik", key: "nik", width: 22 },
    { header: "address", key: "address", width: 38 },
    { header: "rt", key: "rt", width: 10 },
    { header: "rw", key: "rw", width: 10 },
    { header: "umkmId", key: "umkmId", width: 28 },
  ];
  sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF176B45" } };
  sheet.views = [{ state: "frozen", ySplit: 1 }];
  for (const column of ["birthDate", "phone", "nik", "rt", "rw"]) {
    sheet.getColumn(column).numFmt = "@";
  }

  const instructions = workbook.addWorksheet("Petunjuk");
  instructions.addRows([
    ["Kolom", "Cara mengisi"],
    ["name", "Nama lengkap, wajib."],
    ["email", "Email aktif dan unik, wajib."],
    ["birthDate", "Tanggal lahir format ddmmyyyy, contoh 02051990. Ini menjadi kata sandi awal."],
    ["roleCode", "Isi PETUGAS_DESA, MASYARAKAT, atau UMKM."],
    ["phone", "Nomor telepon, opsional. Simpan sebagai teks agar angka nol awal tidak hilang."],
    ["nik", "NIK 16 digit, opsional. Simpan sebagai teks."],
    ["address, rt, rw", "Alamat dan wilayah, opsional."],
    ["umkmId", "Wajib hanya untuk role UMKM. Isi ID profil usaha yang belum memiliki pemilik."],
    ["Keamanan", "Pengguna impor wajib mengganti kata sandi tanggal lahir saat login pertama."],
  ]);
  instructions.columns = [{ width: 24 }, { width: 100 }];
  instructions.getRow(1).font = { bold: true };

  const buffer = await workbook.xlsx.writeBuffer();
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="template-impor-pengguna.xlsx"',
      "Cache-Control": "no-store",
    },
  });
}
