"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
  ExternalLink,
  FileText,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  MessageSquareWarning,
  Package,
  Store,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { SessionPayload } from "@/lib/auth";

type AccountRole = "MASYARAKAT" | "UMKM";

interface PortalLink {
  label: string;
  href: string;
  icon: LucideIcon;
  external?: boolean;
}

interface PortalGroup {
  label: string;
  links: PortalLink[];
}

const citizenGroups: PortalGroup[] = [
  {
    label: "Menu Utama",
    links: [
      { label: "Dashboard", href: "/masyarakat", icon: LayoutDashboard },
    ],
  },
  {
    label: "Pelayanan",
    links: [
      { label: "Layanan Surat", href: "/layanan", icon: FileText },
      {
        label: "Lacak Pengajuan",
        href: "/masyarakat/pengajuan",
        icon: ListChecks,
      },
    ],
  },
  {
    label: "Pengaduan",
    links: [
      {
        label: "Pengaduan Saya",
        href: "/masyarakat/pengaduan",
        icon: MessageSquareWarning,
      },
      {
        label: "Buat Pengaduan",
        href: "/pengaduan",
        icon: MessageSquareWarning,
        external: true,
      },
    ],
  },
  {
    label: "Akun",
    links: [
      { label: "Profil Saya", href: "/masyarakat/profil", icon: UserRound },
    ],
  },
];

function getPortalGroups(role: AccountRole, businessSlug?: string): PortalGroup[] {
  if (role === "MASYARAKAT") return citizenGroups;
  return [
    {
      label: "Menu Utama",
      links: [{ label: "Dashboard", href: "/umkm-panel", icon: LayoutDashboard }],
    },
    {
      label: "Kelola Usaha",
      links: [
        { label: "Profil Usaha", href: "/umkm-panel/profil", icon: Store },
        { label: "Produk", href: "/umkm-panel/produk", icon: Package },
      ],
    },
    {
      label: "Etalase Publik",
      links: [
        {
          label: businessSlug ? "Etalase Saya" : "Siapkan Profil Usaha",
          href: businessSlug ? `/umkm/${businessSlug}` : "/umkm-panel/profil",
          icon: Store,
          external: Boolean(businessSlug),
        },
      ],
    },
  ];
}

export function AccountPortalShell({
  session,
  role,
  businessSlug,
  villageName = "Desa Mulyo Agung",
  children,
}: {
  session: SessionPayload;
  role: AccountRole;
  businessSlug?: string;
  villageName?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const groups = getPortalGroups(role, businessSlug);
  const currentLink = groups
    .flatMap((group) => group.links)
    .find((link) =>
      link.href === `/${role === "MASYARAKAT" ? "masyarakat" : "umkm-panel"}`
        ? pathname === link.href
        : pathname === link.href || pathname.startsWith(`${link.href}/`)
    );
  const panelTitle = role === "MASYARAKAT" ? "Panel Masyarakat" : "Panel UMKM";
  const activeClass =
    role === "UMKM" ? "bg-[#8A5A24] text-white" : "bg-[#176B45] text-white";
  const idleClass =
    role === "UMKM"
      ? "text-[#58665D] hover:bg-[#F6EEE3] hover:text-[#8A5A24]"
      : "text-[#58665D] hover:bg-[#EAF5EF] hover:text-[#176B45]";
  const sectionClass =
    role === "UMKM" ? "text-[#987244]" : "text-[#89958D]";

  async function logout() {
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("Gagal keluar dari akun");
      router.push("/masuk");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal keluar");
    }
  }

  const sidebar = (
    <div className="flex h-full flex-col border-r border-[#E6ECE7] bg-white">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#E6ECE7] px-5">
        <BrandLogo villageName={villageName} />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-[#7B887F] hover:bg-[#F3F7F4] xl:hidden"
          aria-label="Tutup menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="border-b border-[#EDF1EE] px-5 py-4">
        <p className={cn("text-[10px] font-bold uppercase tracking-[0.16em]", sectionClass)}>
          Ruang Kerja
        </p>
        <p className="mt-1 text-sm font-bold text-[#1B2921]">{panelTitle}</p>
      </div>

      <nav aria-label="Menu panel" className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {groups.map((group) => (
          <div key={group.label} className="space-y-1">
            <p className={cn("px-3 text-[10px] font-bold uppercase tracking-wider", sectionClass)}>
              {group.label}
            </p>
            {group.links.map((link) => {
              const isActive =
                link.href === `/${role === "MASYARAKAT" ? "masyarakat" : "umkm-panel"}`
                  ? pathname === link.href
                  : pathname === link.href || pathname.startsWith(`${link.href}/`);
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? cn(activeClass, "shadow-sm")
                      : idleClass
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="min-w-0 flex-1">{link.label}</span>
                  {link.external && (
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-60" />
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="shrink-0 space-y-3 border-t border-[#E6ECE7] bg-[#F8FAF7] p-4">
        <div className="flex items-center gap-3 rounded-xl border border-[#E6ECE7] bg-white p-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EAF5EF] text-[#176B45]">
            <UsersRound className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-[#1B2921]">
              {session.name}
            </p>
            <Badge className="mt-1 text-[10px]">{session.roleName}</Badge>
          </div>
        </div>

        <Link
          href="/"
          className="flex items-center justify-center gap-2 rounded-xl border border-[#E1E9E3] bg-white px-3 py-2.5 text-xs font-semibold text-[#58665D] transition-colors hover:border-[#176B45]/30 hover:text-[#176B45]"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Lihat situs desa
        </Link>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
        >
          <LogOut className="h-3.5 w-3.5" />
          Keluar
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F8F5]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 xl:block">
        {sidebar}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex xl:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-[#0B1E14]/45 backdrop-blur-[2px]"
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup menu"
          />
          <aside className="relative z-10 h-full w-80 max-w-[85vw] shadow-2xl">
            {sidebar}
          </aside>
        </div>
      )}

      <div className="min-h-screen min-w-0 xl:pl-72">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#E4EBE5] bg-white/90 px-4 backdrop-blur-lg sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-[#E1E9E3] bg-white p-2 text-[#34463A] hover:bg-[#EAF5EF] xl:hidden"
              aria-label="Buka menu panel"
              aria-expanded={sidebarOpen}
            >
              <Menu className="h-5 w-5" />
            </button>
            <p className="truncate text-sm font-bold text-[#1B2921]">
              {currentLink?.label || panelTitle}
            </p>
          </div>
          <p className="hidden text-xs font-medium text-[#89958D] sm:block">
            {villageName}
          </p>
        </header>

        <div className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </div>
    </div>
  );
}
