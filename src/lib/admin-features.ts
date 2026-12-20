export const ADMIN_FEATURE_KEYS = [
  "dashboard",
  "hero",
  "news",
  "announcements",
  "agendas",
  "gallery",
  "potentials",
  "umkm",
  "complaints",
  "services",
  "map",
  "statistics",
  "settings",
  "history",
  "hamlets",
  "citizen-profile",
  "citizen-complaints",
  "citizen-services",
  "umkm-profile",
] as const;

export const ADMIN_FEATURES = [
  { key: "dashboard", label: "Dashboard" },
  { key: "hero", label: "Hero Slideshow" },
  { key: "news", label: "Berita" },
  { key: "announcements", label: "Pengumuman" },
  { key: "agendas", label: "Agenda Desa" },
  { key: "gallery", label: "Galeri Desa" },
  { key: "potentials", label: "Potensi Desa" },
  { key: "umkm", label: "Data UMKM" },
  { key: "complaints", label: "Pengaduan" },
  { key: "services", label: "Layanan Admin" },
  { key: "map", label: "Peta Lokasi" },
  { key: "statistics", label: "Statistik" },
  { key: "settings", label: "Pengaturan" },
  { key: "history", label: "Sejarah Desa" },
  { key: "hamlets", label: "Manajemen Dusun" },
  { key: "citizen-profile", label: "Profil Masyarakat" },
  { key: "citizen-complaints", label: "Pengaduan Milik Sendiri" },
  { key: "citizen-services", label: "Layanan Milik Sendiri" },
  { key: "umkm-profile", label: "Profil & Produk UMKM Milik Sendiri" },
] as const;

export type AdminFeatureKey = (typeof ADMIN_FEATURES)[number]["key"];

export const FEATURE_ROLES = [
  { code: "MASYARAKAT", name: "Masyarakat" },
  { code: "PETUGAS_DESA", name: "Petugas Desa" },
  { code: "UMKM", name: "UMKM" },
] as const;

export function defaultFeatureAccess(roleCode: string, featureKey: string) {
  if (roleCode === "PETUGAS_DESA") {
    return ["dashboard", "complaints", "services", "map"].includes(featureKey);
  }
  if (roleCode === "MASYARAKAT") {
    return ["dashboard", "citizen-profile", "citizen-complaints", "citizen-services"].includes(featureKey);
  }
  if (roleCode === "UMKM") {
    return ["dashboard", "umkm-profile"].includes(featureKey);
  }
  return false;
}
