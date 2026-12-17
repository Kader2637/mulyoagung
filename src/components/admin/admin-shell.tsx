"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
  BarChart3,
  CalendarDays,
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
} from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { SessionPayload } from "@/lib/auth";

const ADMIN_GROUPS = [
  {
    group: "Utama",
    items: [{ label: "Dashboard", href: "/admin", icon: LayoutDashboard }],
  },
  {
    group: "Konten & Publikasi",
    items: [
      { label: "Hero Slideshow", href: "/admin/hero", icon: Film },
      { label: "Berita", href: "/admin/berita", icon: Newspaper },
      { label: "Pengumuman", href: "/admin/pengumuman", icon: Megaphone },
      { label: "Agenda Desa", href: "/admin/agenda", icon: CalendarDays },
      { label: "Galeri Desa", href: "/admin/galeri", icon: ImageIcon },
      { label: "Potensi Desa", href: "/admin/potensi", icon: Compass },
      { label: "Data UMKM", href: "/admin/umkm", icon: Store },
    ],
  },
  {
    group: "Layanan & Wilayah",
    items: [
      { label: "Pengaduan", href: "/admin/pengaduan", icon: MessageSquareWarning },
      { label: "Layanan Admin", href: "/admin/layanan", icon: FileText },
      { label: "Peta Lokasi", href: "/admin/peta", icon: MapPin },
    ],
  },
  {
    group: "Sistem",
    items: [
      { label: "Statistik", href: "/admin/statistik", icon: BarChart3 },
      { label: "Pengaturan", href: "/admin/pengaturan", icon: Settings },
    ],
  },
];

export function AdminShell({
  session,
  children,
}: {
  session: SessionPayload;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const currentItem = ADMIN_GROUPS.flatMap((g) => g.items).find((item) =>
    item.href === "/admin"
      ? pathname === "/admin"
      : pathname.startsWith(item.href)
  );

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Berhasil keluar dari portal");
    router.push("/masuk");
    router.refresh();
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-[#E6ECE7]">
      <div className="flex h-16 shrink-0 items-center justify-between px-5 border-b border-[#E6ECE7]">
        <BrandLogo />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-[#7B887F] hover:bg-[#F8FAF7]"
          aria-label="Tutup sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {ADMIN_GROUPS.map((section) => (
          <div key={section.group} className="space-y-1">
            <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-[#7B887F]">
              {section.group}
            </p>
            {section.items.map((item) => {
              const isActive =
                item.href === "/admin"
                  ? pathname === "/admin"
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
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full">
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
              className="lg:hidden rounded-xl border border-[#E6ECE7] p-2 text-[#1B2921] hover:bg-[#F8FAF7]"
              aria-label="Buka menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-[#7B887F] hidden sm:inline">Admin Panel</span>
              <span className="text-[#7B887F] hidden sm:inline">/</span>
              <span className="font-semibold text-[#1B2921]">
                {currentItem?.label || "Dashboard"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#7B887F]">
            <span className="hidden sm:inline">Developed by Aether Nusantara</span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
