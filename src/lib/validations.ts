import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(6, "Kata sandi minimal 6 karakter"),
});

export const registerSchema = z.object({
  name: z.string().min(3, "Nama minimal 3 karakter").max(100),
  email: z.string().email("Format email tidak valid"),
  phone: z.string().min(9, "Nomor telepon tidak valid").max(20).optional().or(z.literal("")),
  password: z.string().min(8, "Kata sandi minimal 8 karakter"),
});

export const complaintCreateSchema = z.object({
  reporterName: z.string().min(3, "Nama pelapor minimal 3 karakter").max(100),
  reporterPhone: z.string().min(9, "Nomor WhatsApp/HP tidak valid").max(20),
  reporterEmail: z.string().email("Format email tidak valid").optional().or(z.literal("")),
  categoryId: z.string().min(1, "Kategori laporan wajib dipilih"),
  title: z.string().min(5, "Judul laporan minimal 5 karakter").max(150),
  description: z.string().min(15, "Deskripsi kejadian minimal 15 karakter").max(3000),
  locationText: z.string().min(3, "Lokasi kejadian wajib diisi").max(255),
  latitude: z.number().min(-90).max(90).optional().nullable(),
  longitude: z.number().min(-180).max(180).optional().nullable(),
  photoUrl: z.string().optional().nullable(),
});

export const complaintUpdateStatusSchema = z.object({
  status: z.enum(["MENUNGGU", "DIPROSES", "SELESAI", "DITOLAK"]),
  note: z.string().min(3, "Catatan tindak lanjut wajib diisi").max(1000),
});

export const newsSchema = z.object({
  title: z.string().min(5, "Judul minimal 5 karakter").max(200),
  category: z.string().min(2, "Kategori wajib diisi"),
  excerpt: z.string().min(10, "Ringkasan minimal 10 karakter").max(500),
  content: z.string().min(20, "Isi berita minimal 20 karakter"),
  imageUrl: z.string().optional().nullable(),
  isPublished: z.boolean().default(true),
});

export const announcementSchema = z.object({
  title: z.string().min(5, "Judul minimal 5 karakter").max(200),
  category: z.string().min(2, "Kategori wajib diisi"),
  priority: z.enum(["NORMAL", "PENTING", "MENDESAK"]).default("NORMAL"),
  content: z.string().min(10, "Isi pengumuman minimal 10 karakter"),
  isPublished: z.boolean().default(true),
});

export const umkmSchema = z.object({
  name: z.string().min(3, "Nama usaha minimal 3 karakter").max(150),
  ownerName: z.string().min(3, "Nama pemilik minimal 3 karakter").max(100),
  categoryId: z.string().min(1, "Kategori UMKM wajib dipilih"),
  description: z.string().min(10, "Deskripsi minimal 10 karakter"),
  products: z.string().optional().nullable(),
  priceRange: z.string().optional().nullable(),
  location: z.string().min(3, "Lokasi usaha wajib diisi"),
  whatsapp: z.string().min(9, "Nomor WhatsApp tidak valid").max(20),
  imageUrl: z.string().optional().nullable(),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
});

export const potentialSchema = z.object({
  title: z.string().min(3, "Judul potensi minimal 3 karakter").max(150),
  category: z.string().min(2, "Kategori wajib dipilih"),
  summary: z.string().min(10, "Ringkasan minimal 10 karakter").max(400),
  description: z.string().min(15, "Deskripsi minimal 15 karakter"),
  location: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  isPublished: z.boolean().default(true),
});

export const LOCATION_CATEGORY_CODES = [
  "KANTOR_DESA",
  "BALAI_DESA",
  "SEKOLAH",
  "PUSKESMAS_POSYANDU",
  "MASJID_IBADAH",
  "TEMPAT_IBADAH",
  "UMKM",
  "WISATA",
  "LAPANGAN",
  "FASILITAS_UMUM",
  "LOKASI_PENTING",
] as const;

export const locationSchema = z.object({
  name: z.string().min(3, "Nama lokasi minimal 3 karakter").max(150),
  category: z.enum(LOCATION_CATEGORY_CODES),
  description: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  photoUrl: z.string().optional().nullable(),
  operatingHours: z.string().max(120).optional().nullable(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  isActive: z.boolean().default(true),
});

export const boundarySchema = z.object({
  name: z.string().min(2, "Nama wilayah/layer minimal 2 karakter").max(150),
  type: z.enum(["DESA", "DUSUN", "JALAN", "SUNGAI", "LAINNYA"]).default("DESA"),
  geojson: z.record(z.string(), z.any()),
  strokeColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Format warna hex tidak valid").default("#176B45"),
  fillColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Format warna hex tidak valid").default("#20A36A"),
  fillOpacity: z.number().min(0).max(1).default(0.16),
  isOfficial: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const serviceSchema = z.object({
  title: z.string().min(3, "Nama layanan minimal 3 karakter").max(150),
  category: z.string().min(2, "Kategori wajib diisi"),
  summary: z.string().min(10, "Ringkasan minimal 10 karakter"),
  description: z.string().min(10, "Deskripsi minimal 10 karakter"),
  procedure: z.string().min(10, "Prosedur minimal 10 karakter"),
  estimatedTime: z.string().min(2, "Estimasi waktu wajib diisi"),
  fee: z.string().min(1, "Biaya wajib diisi"),
  officeHours: z.string().optional(),
  isActive: z.boolean().default(true),
  requirements: z
    .array(
      z.object({
        title: z.string().min(2),
        description: z.string().optional().nullable(),
        isRequired: z.boolean().default(true),
      })
    )
    .optional(),
});

export const serviceRequestSchema = z.object({
  serviceId: z.string().min(1, "Layanan wajib dipilih"),
  applicantName: z.string().min(3, "Nama pemohon minimal 3 karakter"),
  nik: z.string().length(16, "NIK harus terdiri dari 16 digit angka").regex(/^\d+$/, "NIK hanya boleh berisi angka"),
  phone: z.string().min(9, "Nomor HP/WhatsApp tidak valid"),
  notes: z.string().max(1000).optional().nullable(),
});
