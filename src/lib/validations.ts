import { z } from "zod";

export const contentUrlSchema = z
  .string()
  .refine(
    (value) =>
      value === "" ||
      /^https?:\/\/\S+$/i.test(value) ||
      /^\/(?!\/)\S*$/.test(value),
    "URL harus berupa tautan HTTP(S) atau path lokal"
  )
  .optional()
  .nullable();

export const loginSchema = z.object({
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(6, "Kata sandi minimal 6 karakter"),
});

export const registerSchema = z.object({
  accountType: z.enum(["MASYARAKAT", "UMKM"]),
  name: z.string().trim().min(3, "Nama minimal 3 karakter").max(100),
  email: z.string().trim().email("Format email tidak valid").toLowerCase(),
  phone: z.string()
    .trim()
    .min(9, "Nomor telepon tidak valid")
    .max(20, "Nomor telepon maksimal 20 karakter")
    .regex(/^[+\d\s()-]+$/, "Nomor telepon tidak valid"),
  nik: z.string().regex(/^\d{16}$/, "NIK harus terdiri dari 16 digit angka"),
  address: z.string().trim().min(5, "Alamat wajib diisi").max(255),
  rt: z.string().regex(/^\d{1,3}$/, "RT harus berupa 1–3 digit angka"),
  rw: z.string().regex(/^\d{1,3}$/, "RW harus berupa 1–3 digit angka"),
  businessName: z.string().trim().min(3).max(150).optional(),
  businessCategoryId: z.string().trim().min(1).optional(),
  businessDescription: z.string().trim().max(3000).optional(),
  businessProducts: z.string().trim().max(1000).optional(),
  businessLocation: z.string().trim().min(3).max(255).optional(),
  businessWhatsapp: z
    .string()
    .trim()
    .min(9, "Nomor WhatsApp usaha tidak valid")
    .max(20, "Nomor WhatsApp maksimal 20 karakter")
    .regex(/^[+\d\s()-]+$/, "Nomor WhatsApp usaha tidak valid")
    .optional(),
  password: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter")
    .max(72, "Kata sandi maksimal 72 karakter"),
  confirmPassword: z.string().min(1, "Konfirmasi kata sandi wajib diisi"),
}).refine((value) => value.password === value.confirmPassword, {
  path: ["confirmPassword"],
  message: "Konfirmasi kata sandi tidak cocok",
}).superRefine((value, context) => {
  if (value.accountType !== "UMKM") return;
  const requiredBusinessFields = [
    ["businessName", value.businessName, "Nama usaha wajib diisi"],
    ["businessCategoryId", value.businessCategoryId, "Kategori usaha wajib dipilih"],
    ["businessDescription", value.businessDescription, "Deskripsi usaha wajib diisi"],
    ["businessLocation", value.businessLocation, "Lokasi usaha wajib diisi"],
    ["businessWhatsapp", value.businessWhatsapp, "Nomor WhatsApp usaha wajib diisi"],
  ] as const;
  for (const [field, fieldValue, message] of requiredBusinessFields) {
    if (!fieldValue?.trim()) {
      context.addIssue({ code: "custom", path: [field], message });
    }
  }
  if (value.businessDescription && value.businessDescription.trim().length < 10) {
    context.addIssue({
      code: "custom",
      path: ["businessDescription"],
      message: "Deskripsi usaha minimal 10 karakter",
    });
  }
  if (value.businessWhatsapp && value.businessWhatsapp.trim().length < 9) {
    context.addIssue({
      code: "custom",
      path: ["businessWhatsapp"],
      message: "Nomor WhatsApp usaha tidak valid",
    });
  }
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
  photoUrl: z.string().max(2048).optional().nullable(),
}).superRefine((value, context) => {
  if (value.status === "DITOLAK" && value.note.trim().length < 5) {
    context.addIssue({
      code: "custom",
      path: ["note"],
      message: "Alasan penolakan minimal 5 karakter",
    });
  }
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

export const umkmProductSchema = z.object({
  name: z.string().trim().min(2, "Nama produk minimal 2 karakter").max(120),
  description: z.string().trim().min(5, "Deskripsi produk minimal 5 karakter").max(2000),
  price: z.number().int().min(0, "Harga tidak boleh negatif").optional().nullable(),
  imageUrl: contentUrlSchema,
  isAvailable: z.boolean().default(true),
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

export const hamletSchema = z.object({
  name: z.string().trim().min(2, "Nama dusun minimal 2 karakter").max(120),
  description: z.string().trim().min(10, "Deskripsi minimal 10 karakter").max(10000),
  coverImageUrl: contentUrlSchema,
  websiteUrl: contentUrlSchema,
  headName: z.string().trim().max(120).optional().nullable(),
  address: z.string().trim().max(255).optional().nullable(),
  location: z.string().trim().max(255).optional().nullable(),
  areaHectares: z.number().min(0).optional().nullable(),
  population: z.number().int().min(0).default(0),
  householdCount: z.number().int().min(0).default(0),
  latitude: z.number().min(-90).max(90).optional().nullable(),
  longitude: z.number().min(-180).max(180).optional().nullable(),
  isPublished: z.boolean().default(false),
  isDemoData: z.boolean().optional(),
});

export const hamletStatisticSchema = z.object({
  key: z.string().trim().min(1).max(80).regex(/^[a-z0-9_-]+$/).optional(),
  label: z.string().trim().min(2).max(120),
  value: z.number().int().min(0),
  unit: z.string().trim().max(40).optional().nullable(),
  displayOrder: z.number().int().min(0).default(0),
});

export const hamletGallerySchema = z.object({
  title: z.string().trim().min(2).max(150),
  caption: z.string().trim().max(2000).optional().nullable(),
  imageUrl: z
    .string()
    .trim()
    .min(1, "Foto wajib diisi")
    .refine(
      (value) =>
        /^https?:\/\/\S+$/i.test(value) || /^\/(?!\/)\S*$/.test(value),
      "URL harus berupa tautan HTTP(S) atau path lokal"
    ),
  isPublished: z.boolean().default(false),
});

export const hamletAgendaSchema = z.object({
  title: z.string().trim().min(3).max(180),
  category: z.string().trim().min(2).max(80),
  description: z.string().trim().min(5).max(10000),
  imageUrl: contentUrlSchema,
  location: z.string().trim().min(2).max(255),
  eventDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal tidak valid")
    .refine((value) => {
      const date = new Date(`${value}T00:00:00.000Z`);
      return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
    }, "Tanggal tidak valid"),
  startTime: z.string().min(2).max(40),
  endTime: z.string().max(40).optional().nullable(),
  isPublished: z.boolean().default(false),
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
