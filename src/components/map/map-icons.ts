import L from "leaflet";

export interface CategoryMeta {
  code: string;
  label: string;
  color: string;
  svgPath: string;
}

export const LOCATION_CATEGORIES: Record<string, CategoryMeta> = {
  KANTOR_DESA: {
    code: "KANTOR_DESA",
    label: "Kantor Desa",
    color: "#176B45",
    svgPath:
      '<path d="M3 21h18"/><path d="M6 21V7l6-4 6 4v14"/><path d="M10 21v-5h4v5"/>',
  },
  BALAI_DESA: {
    code: "BALAI_DESA",
    label: "Balai Desa",
    color: "#0D9488",
    svgPath:
      '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  },
  SEKOLAH: {
    code: "SEKOLAH",
    label: "Sekolah",
    color: "#D97706",
    svgPath:
      '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
  },
  PUSKESMAS_POSYANDU: {
    code: "PUSKESMAS_POSYANDU",
    label: "Puskesmas / Posyandu",
    color: "#DC2626",
    svgPath:
      '<path d="M12 6v12"/><path d="M6 12h12"/>',
  },
  MASJID_IBADAH: {
    code: "MASJID_IBADAH",
    label: "Masjid / Tempat Ibadah",
    color: "#7C3AED",
    svgPath:
      '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  },
  TEMPAT_IBADAH: {
    code: "TEMPAT_IBADAH",
    label: "Masjid / Tempat Ibadah",
    color: "#7C3AED",
    svgPath:
      '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  },
  UMKM: {
    code: "UMKM",
    label: "UMKM",
    color: "#20A36A",
    svgPath:
      '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M2 7h20"/>',
  },
  WISATA: {
    code: "WISATA",
    label: "Wisata",
    color: "#059669",
    svgPath:
      '<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>',
  },
  LAPANGAN: {
    code: "LAPANGAN",
    label: "Lapangan",
    color: "#2563EB",
    svgPath:
      '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>',
  },
  FASILITAS_UMUM: {
    code: "FASILITAS_UMUM",
    label: "Fasilitas Umum",
    color: "#0284C7",
    svgPath:
      '<rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/>',
  },
  LOKASI_PENTING: {
    code: "LOKASI_PENTING",
    label: "Tempat Penting Lainnya",
    color: "#E11D48",
    svgPath:
      '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  },
};

export function getCategoryMeta(category: string): CategoryMeta {
  return (
    LOCATION_CATEGORIES[category] ?? {
      code: category,
      label: category,
      color: "#176B45",
      svgPath:
        '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    }
  );
}

export function createCategoryPinIcon(category: string, isSelected = false) {
  const meta = getCategoryMeta(category);
  const size = isSelected ? 40 : 32;
  const ring = isSelected
    ? `box-shadow:0 0 0 6px ${meta.color}33, 0 8px 18px rgba(0,0,0,0.28);transform:scale(1.08);`
    : `box-shadow:0 4px 12px rgba(0,0,0,0.22);`;

  return L.divIcon({
    className: "custom-desa-pin",
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${meta.color};border:2.5px solid #ffffff;${ring}display:flex;align-items:center;justify-content:center;color:#ffffff;">
      <svg width="${isSelected ? 18 : 15}" height="${isSelected ? 18 : 15}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${meta.svgPath}</svg>
    </div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -(size / 2)],
  });
}
