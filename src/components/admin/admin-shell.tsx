"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
  BarChart3,
  CalendarDays,
  ClipboardCheck,
  Compass,
  ExternalLink,
  FileText,
  Film,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  MapPin,
  Megaphone,
  Menu,
  MessageSquareWarning,
  Newspaper,
  Settings,
  Store,
  X,
  Shield,
  Landmark,
  Users,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { SessionPayload } from "@/lib/auth";
import { ADMIN_FEATURES, type AdminFeatureKey } from "@/lib/admin-features";

const ADMIN_GROUPS = [
  {
    group: "Utama",
    items: [
      { label: "Dashboard", href: "", icon: LayoutDashboard, feature: "dashboard" },
    ],
  },
  {
    group: "Konten & Publikasi",
    items: [
      { label: "Hero Slideshow", href: "hero", icon: Film, feature: "hero" },
      { label: "Berita", href: "berita", icon: Newspaper, feature: "news" },
      { label: "Pengumuman", href: "pengumuman", icon: Megaphone, feature: "announcements" },
      { label: "Agenda Desa", href: "agenda", icon: CalendarDays, feature: "agendas" },
      { label: "Galeri Desa", href: "galeri", icon: ImageIcon, feature: "gallery" },
      { label: "Potensi Desa", href: "potensi", icon: Compass, feature: "potentials" },
      { label: "Data UMKM", href: "umkm", icon: Store, feature: "umkm" },
      { label: "Manajemen Dusun", href: "dusun", icon: MapPin, feature: "hamlets" },
      { label: "Sejarah Desa", href: "sejarah", icon: Landmark, feature: "history" },
      { label: "Struktur Perangkat", href: "perangkat", icon: Landmark, superadminOnly: true },
    ],
  },
  {
    group: "Layanan & Wilayah",
    items: [
      { label: "Pengaduan", href: "pengaduan", icon: MessageSquareWarning, feature: "complaints" },
      { label: "Layanan Admin", href: "layanan", icon: FileText, feature: "services" },
      { label: "Peta Lokasi", href: "peta", icon: MapPin, feature: "map" },
    ],
  },
  {
    group: "Sistem",
    items: [
      { label: "Statistik", href: "statistik", icon: BarChart3, feature: "statistics" },
      { label: "Persetujuan Akun", href: "pendaftaran", icon: ClipboardCheck, superadminOnly: true },
      { label: "Pengaturan", href: "pengaturan", icon: Settings, feature: "settings" },
      { label: "Manajemen Pengguna", href: "pengguna", icon: Users, feature: "settings" },
      { label: "Akses Fitur", href: "akses-fitur", icon: Shield, superadminOnly: true },
    ],
  },
];

export function AdminShell({
  session,
  children,
  basePath = "/superadmin",
  villageName,
}: {
  session: SessionPayload;
  children: React.ReactNode;
  basePath?: "/superadmin" | "/petugas";
  villageName?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [enabledFeatures, setEnabledFeatures] = useState<Set<string>>(
    () =>
      session.role === "SUPERADMIN"
        ? new Set(ADMIN_FEATURES.map((feature) => feature.key))
        : new Set()
  );
  const [featuresLoading, setFeaturesLoading] = useState(session.role !== "SUPERADMIN");

  useEffect(() => {
    if (session.role === "SUPERADMIN") return;

    fetch("/api/admin/features")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Gagal memuat hak akses fitur");
        setEnabledFeatures(new Set(data.features as AdminFeatureKey[]));
      })
      .catch((error: unknown) => {
        toast.error(error instanceof Error ? error.message : "Gagal memuat hak akses fitur");
      })
      .finally(() => setFeaturesLoading(false));
  }, [session.role]);

  const portalGroups = ADMIN_GROUPS.map((group) => ({
    ...group,
    items: group.items.map((item) => ({
      ...item,
      href: item.href ? `${basePath}/${item.href}` : basePath,
    })),
  }));
  const visibleGroups = portalGroups.map((group) => ({
    ...group,
    items: group.items.filter((item) => {
      if ("superadminOnly" in item && item.superadminOnly) {
        return session.role === "SUPERADMIN";
      }
      return !("feature" in item) || !item.feature || enabledFeatures.has(item.feature);
    }),
  })).filter((group) => group.items.length > 0);

  const currentItem = portalGroups.flatMap((g) => g.items).find((item) =>
    item.href === basePath
      ? pathname === basePath
      : pathname.startsWith(item.href)
  );
  const restrictedItem =
    currentItem &&
    (("superadminOnly" in currentItem &&
      currentItem.superadminOnly &&
      session.role !== "SUPERADMIN") ||
      ("feature" in currentItem &&
        currentItem.feature !== undefined &&
        !enabledFeatures.has(currentItem.feature)));

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Berhasil keluar dari portal");
    router.push("/masuk");
    router.refresh();
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-[#E6ECE7]">
      <div className="flex h-16 shrink-0 items-center justify-between px-5 border-b border-[#E6ECE7]">
        <BrandLogo villageName={villageName} />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="xl:hidden rounded-lg p-1.5 text-[#7B887F] hover:bg-[#F8FAF7]"
          aria-label="Tutup sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {visibleGroups.map((section) => (
          <div key={section.group} className="space-y-1">
            <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-[#7B887F]">
              {section.group}
            </p>
            {section.items.map((item) => {
              const isActive =
                item.href === basePath
                  ? pathname === basePath
                  : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "relative isolate flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "text-white"
                      : "text-[#1B2921]/80 hover:bg-[#EAF5EF]/70 hover:text-[#176B45]"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="admin-active-nav"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-[#176B45] shadow-xs z-0"
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4 shrink-0" />
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-[#E6ECE7] p-4 space-y-3 bg-[#F8FAF7]/70">
        <div className="rounded-xl bg-white p-3 border border-[#E6ECE7]">
          <p className="text-xs font-semibold text-[#1B2921] truncate">
            {session.name}
          </p>
          <Badge className="mt-1 text-[10px]">{session.roleName}</Badge>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E6ECE7] bg-white px-3 py-2 text-xs font-medium text-[#1B2921] hover:bg-[#EAF5EF] hover:text-[#176B45] transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Lihat Situs
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-100 cursor-pointer transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAF7]">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 xl:block">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex xl:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 h-full w-80 max-w-[85vw]">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E6ECE7] bg-white/80 backdrop-blur-xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="xl:hidden rounded-xl border border-[#E6ECE7] p-2 text-[#1B2921] hover:bg-[#F8FAF7]"
              aria-label="Buka menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-[#7B887F] hidden sm:inline">{session.roleName} Panel</span>
              <span className="text-[#7B887F] hidden sm:inline">/</span>
              <span className="font-semibold text-[#1B2921]">
                {currentItem?.label || "Dashboard"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#7B887F]">
            <span className="hidden sm:inline">KKN 15 UNMER</span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {featuresLoading ? (
            <div className="rounded-2xl border border-[#E6ECE7] bg-white p-8 text-center text-sm text-[#7B887F]">
              Memuat hak akses fitur...
            </div>
          ) : restrictedItem ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center text-sm text-amber-900">
              Fitur ini sedang dinonaktifkan untuk role {session.roleName}.
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
