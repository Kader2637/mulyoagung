"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  Image,
  MapPin,
  Menu,
  Newspaper,
  ShieldCheck,
  UsersRound,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { BrandLogo } from "./brand-logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navItems: {
  label: string;
  href: string;
  isHistory?: boolean;
  isInformation?: boolean;
  isHamlets?: boolean;
}[] = [
  { label: "Profil Desa", href: "/profil-desa" },
  { label: "Sejarah", href: "/sejarah", isHistory: true },
  { label: "Dusun", href: "/dusun", isHamlets: true },
  { label: "Informasi", href: "#informasi", isInformation: true },
  { label: "Layanan", href: "/layanan" },
  { label: "UMKM", href: "/umkm" },
  { label: "Pengaduan", href: "/pengaduan" },
];

interface InformationItem {
  label: string;
  href: string;
  description: string;
  icon: LucideIcon;
}

const informationItems: InformationItem[] = [
  {
    label: "Perangkat Desa",
    href: "/perangkat-desa",
    description: "Kepala desa dan struktur perangkat",
    icon: UsersRound,
  },
  {
    label: "Potensi Desa",
    href: "/potensi",
    description: "Kenali potensi unggulan desa",
    icon: MapPin,
  },
  {
    label: "Berita",
    href: "/berita",
    description: "Kabar dan agenda terbaru",
    icon: Newspaper,
  },
  {
    label: "Galeri",
    href: "/galeri",
    description: "Dokumentasi kegiatan desa",
    icon: Image,
  },
];

function InformationMenuLink({
  item,
  active,
  onNavigate,
}: {
  item: InformationItem;
  active: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className={cn(
        "group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors",
        active ? "bg-[#EAF5EF]" : "hover:bg-[#F3F7F4]"
      )}
    >
      <span
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
          active
            ? "bg-white text-[#176B45]"
            : "bg-[#EAF5EF] text-[#176B45] group-hover:bg-white"
        )}
      >
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-[#1B2921]">
          {item.label}
        </span>
        <span className="mt-0.5 block text-xs leading-relaxed text-[#7B887F]">
          {item.description}
        </span>
      </span>
      <ArrowUpRight className="h-4 w-4 shrink-0 text-[#9AA89E] transition-colors group-hover:text-[#176B45]" />
    </Link>
  );
}

interface NavbarProps {
  portalHref: string | null;
  villageName?: string;
  historyCategories: { name: string; slug: string }[];
  hamlets: { name: string; slug: string; isDemoData: boolean }[];
}

export function Navbar({
  portalHref,
  villageName,
  historyCategories,
  hamlets,
}: NavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<
    "history" | "information" | "hamlets" | null
  >(null);
  const [hamletQuery, setHamletQuery] = useState("");
  const dropdownCloseTimer = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 40;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (dropdownCloseTimer.current !== null) {
        window.clearTimeout(dropdownCloseTimer.current);
      }
    };
  }, []);

  const showDropdown = (dropdown: "history" | "information" | "hamlets") => {
    if (dropdownCloseTimer.current !== null) {
      window.clearTimeout(dropdownCloseTimer.current);
      dropdownCloseTimer.current = null;
    }
    setOpenDropdown(dropdown);
  };
  const scheduleDropdownClose = () => {
    if (dropdownCloseTimer.current !== null) {
      window.clearTimeout(dropdownCloseTimer.current);
    }
    dropdownCloseTimer.current = window.setTimeout(() => {
      setOpenDropdown(null);
      dropdownCloseTimer.current = null;
    }, 250);
  };
  const closeDropdown = () => {
    if (dropdownCloseTimer.current !== null) {
      window.clearTimeout(dropdownCloseTimer.current);
      dropdownCloseTimer.current = null;
    }
    setOpenDropdown(null);
  };

  const isHome = pathname === "/";
  const filteredHamlets = hamlets.filter((hamlet) =>
    hamlet.name.toLocaleLowerCase("id").includes(hamletQuery.toLocaleLowerCase("id"))
  );
  const transparentMode = isHome && !scrolled;
  const isActiveHref = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);
  const dropdownSummaryClass = (isActive: boolean) =>
    cn(
      "inline-flex h-8.5 cursor-pointer list-none items-center gap-1 rounded-full px-3 xl:px-3.5 text-[13px] whitespace-nowrap transition-all [&::-webkit-details-marker]:hidden",
      isActive
        ? "bg-[#176B45] text-white font-semibold shadow-sm"
        : transparentMode
          ? "font-medium text-white/85 hover:bg-white/15 hover:text-white"
          : "font-medium text-[#1B2921]/75 hover:bg-white hover:text-[#176B45]"
    );
  const desktopLinkClass = (isActive: boolean) =>
    cn(
      "inline-flex h-8.5 items-center justify-center rounded-full px-3 xl:px-3.5 text-[13px] transition-all duration-200 whitespace-nowrap",
      isActive
        ? "font-semibold shadow-sm"
        : transparentMode
          ? "font-medium text-white/85 hover:bg-white/15 hover:text-white"
          : "font-medium text-[#1B2921]/75 hover:bg-white hover:text-[#176B45] hover:shadow-xs"
    );

  return (
    <header
      className={cn(
        "z-50 w-full transition-all duration-300",
        isHome ? "fixed top-0 left-0 right-0" : "sticky top-0",
        transparentMode
          ? "bg-transparent border-b border-transparent text-white"
          : "border-b border-[#E6ECE7]/80 bg-white/80 backdrop-blur-xl backdrop-saturate-150 text-[#1B2921] shadow-[0_8px_30px_-12px_rgba(11,30,20,0.12)]"
      )}
    >
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Logo */}
        <BrandLogo
          variant={transparentMode ? "dark" : "light"}
          villageName={villageName}
        />

        {/* Center: Segmented Glass Pill Dock */}
        <nav
          aria-label="Navigasi Utama"
          className={cn(
            "hidden xl:flex items-center gap-0.5 rounded-full p-1 transition-all duration-300",
            transparentMode
              ? "border border-white/20 bg-white/10 backdrop-blur-md"
              : "border border-[#E6ECE7] bg-[#F3F7F4]/90 shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)]"
          )}
        >
          <Link
            href="/"
            style={
              isHome
                ? transparentMode
                  ? { backgroundColor: "#FFFFFF", color: "#176B45" }
                  : { backgroundColor: "#176B45", color: "#FFFFFF" }
                : undefined
            }
            className={cn(
              "inline-flex h-8.5 items-center justify-center rounded-full px-3 xl:px-3.5 text-[13px] transition-all duration-200 whitespace-nowrap",
              isHome
                ? "font-semibold shadow-sm"
                : transparentMode
                  ? "font-medium text-white/85 hover:bg-white/15 hover:text-white"
                  : "font-medium text-[#1B2921]/75 hover:bg-white hover:text-[#176B45] hover:shadow-xs"
            )}
          >
            Beranda
          </Link>
          {navItems.map((item) => {
            const isActive = isActiveHref(item.href);
            if (item.isHistory) {
              return (
                <div
                  key={item.href}
                  className="group relative"
                  onMouseEnter={() => showDropdown("history")}
                  onMouseLeave={scheduleDropdownClose}
                  onFocusCapture={() => showDropdown("history")}
                  onBlurCapture={scheduleDropdownClose}
                >
                  <Link
                    href={item.href}
                    onClick={closeDropdown}
                    aria-haspopup="true"
                    aria-expanded={openDropdown === "history"}
                    className={dropdownSummaryClass(isActive)}
                  >
                    {item.label}
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 transition-transform",
                        openDropdown === "history" && "rotate-180"
                      )}
                    />
                  </Link>
                  <div
                    className={cn(
                      "absolute left-0 top-full z-50 w-72 rounded-2xl border border-[#E6ECE7] bg-white p-2.5 text-[#1B2921] shadow-[0_20px_50px_-12px_rgba(11,30,20,0.22)] transition-opacity duration-150",
                      openDropdown === "history"
                        ? "visible pointer-events-auto opacity-100"
                        : "invisible pointer-events-none opacity-0"
                    )}
                  >
                    <div className="border-b border-[#EDF1EE] px-3 pb-3 pt-2">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#176B45]">
                        Arsip Desa
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#7B887F]">
                        Jelajahi cerita dan catatan sejarah desa.
                      </p>
                    </div>
                    <Link
                      href="/sejarah"
                      className="group mt-2 flex items-center gap-3 rounded-xl bg-[#F3F7F4] px-3 py-3 transition-colors hover:bg-[#EAF5EF]"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#176B45]">
                        <BookOpen className="h-4 w-4" />
                      </span>
                      <span className="flex-1 text-sm font-semibold text-[#1B2921]">
                        Semua Sejarah
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-[#9AA89E] transition-colors group-hover:text-[#176B45]" />
                    </Link>
                    <div className="mt-1 space-y-0.5">
                      {historyCategories.map((category) => (
                        <Link
                          key={category.slug}
                          href={`/sejarah/${category.slug}`}
                          onClick={closeDropdown}
                          className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[#58665D] transition-colors hover:bg-[#F3F7F4] hover:text-[#176B45]"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-[#B5C4B9] group-hover:bg-[#176B45]" />
                          <span className="flex-1">{category.name}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-transparent transition-colors group-hover:text-[#176B45]" />
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              );
            }
            if (item.isHamlets) {
              return (
                <div
                  key={item.href}
                  className="group relative"
                  onMouseEnter={() => showDropdown("hamlets")}
                  onMouseLeave={scheduleDropdownClose}
                  onFocusCapture={() => showDropdown("hamlets")}
                  onBlurCapture={scheduleDropdownClose}
                >
                  <Link
                    href={item.href}
                    onClick={closeDropdown}
                    aria-haspopup="true"
                    aria-expanded={openDropdown === "hamlets"}
                    className={dropdownSummaryClass(isActive)}
                  >
                    {item.label}
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 transition-transform",
                        openDropdown === "hamlets" && "rotate-180"
                      )}
                    />
                  </Link>
                  <div
                    className={cn(
                      "absolute left-0 top-full z-50 w-72 rounded-2xl border border-[#E6ECE7] bg-white p-2.5 text-[#1B2921] shadow-[0_20px_50px_-12px_rgba(11,30,20,0.22)] transition-opacity duration-150",
                      openDropdown === "hamlets"
                        ? "visible pointer-events-auto opacity-100"
                        : "invisible pointer-events-none opacity-0"
                    )}
                  >
                    <label className="block px-2 pt-2">
                      <span className="sr-only">Cari dusun</span>
                      <input
                        type="search"
                        value={hamletQuery}
                        onChange={(event) => setHamletQuery(event.target.value)}
                        placeholder="Cari nama dusun..."
                        className="h-10 w-full rounded-lg border border-[#E6ECE7] px-3 text-sm outline-none focus:border-[#176B45]"
                      />
                    </label>
                    <div className="mt-2 max-h-64 overflow-y-auto">
                      <Link
                        href="/dusun"
                        onClick={closeDropdown}
                        className="block rounded-lg px-3 py-2 text-sm font-semibold text-[#176B45] hover:bg-[#EAF5EF]"
                      >
                        Semua Dusun
                      </Link>
                      {filteredHamlets.map((hamlet) => (
                        <Link
                          key={hamlet.slug}
                          href={`/dusun/${hamlet.slug}`}
                          onClick={closeDropdown}
                          className="block rounded-lg px-3 py-2 text-sm text-[#58665D] hover:bg-[#F3F7F4] hover:text-[#176B45]"
                        >
                          {hamlet.name}
                          {hamlet.isDemoData && (
                            <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                              Demo
                            </span>
                          )}
                        </Link>
                      ))}
                      {filteredHamlets.length === 0 && (
                        <p className="px-3 py-3 text-xs text-[#7B887F]">
                          Tidak ada dusun yang cocok.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            }
            if (item.isInformation) {
              return (
                <div
                  key={item.href}
                  className="group relative"
                  onMouseEnter={() => showDropdown("information")}
                  onMouseLeave={scheduleDropdownClose}
                  onFocusCapture={() => showDropdown("information")}
                  onBlurCapture={scheduleDropdownClose}
                >
                  <button
                    type="button"
                    aria-haspopup="true"
                    aria-expanded={openDropdown === "information"}
                    className={dropdownSummaryClass(
                      informationItems.some((link) => isActiveHref(link.href))
                    )}
                  >
                    {item.label}
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 transition-transform",
                        openDropdown === "information" && "rotate-180"
                      )}
                    />
                  </button>
                  <div
                    className={cn(
                      "absolute right-0 top-full z-50 w-80 rounded-2xl border border-[#E6ECE7] bg-white p-2.5 text-[#1B2921] shadow-[0_20px_50px_-12px_rgba(11,30,20,0.22)] transition-opacity duration-150",
                      openDropdown === "information"
                        ? "visible pointer-events-auto opacity-100"
                        : "invisible pointer-events-none opacity-0"
                    )}
                  >
                    <div className="border-b border-[#EDF1EE] px-3 pb-3 pt-2">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#176B45]">
                        Jelajahi Desa
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#7B887F]">
                        Informasi, kabar, dan dokumentasi desa.
                      </p>
                    </div>
                    <div className="mt-2 space-y-1">
                      {informationItems.map((link) => (
                        <InformationMenuLink
                          key={link.href}
                          item={link}
                          active={isActiveHref(link.href)}
                          onNavigate={closeDropdown}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                style={
                  isActive
                    ? transparentMode
                      ? { backgroundColor: "#FFFFFF", color: "#176B45" }
                      : { backgroundColor: "#176B45", color: "#FFFFFF" }
                    : undefined
                }
                className={desktopLinkClass(isActive)}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: CTA Button */}
        <div className="hidden xl:flex items-center">
          <Button
            asChild
            size="sm"
            className={cn(
              "h-9.5 rounded-full px-4.5 gap-1.5 font-semibold shadow-sm transition-all duration-200 group",
              transparentMode
                ? "bg-white text-[#176B45] hover:bg-emerald-50 hover:shadow-md"
                : "bg-[#176B45] text-white hover:bg-[#135838] ring-1 ring-[#176B45]/15 hover:shadow-md"
            )}
          >
            <Link href={portalHref || "/masuk"}>
              <ShieldCheck className="h-4 w-4" />
              <span>{portalHref ? "Buka Panel" : "Masuk"}</span>
              {!portalHref && (
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              )}
            </Link>
          </Button>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className={cn(
            "xl:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors cursor-pointer",
            transparentMode
              ? "border-white/25 bg-black/25 backdrop-blur-md text-white hover:bg-white/15"
              : "border-[#E6ECE7] bg-white/90 text-[#1B2921] hover:bg-[#EAF5EF] hover:text-[#176B45]"
          )}
          aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="xl:hidden border-t border-[#E6ECE7] bg-white/95 backdrop-blur-xl text-[#1B2921] overflow-hidden shadow-lg"
          >
            <div className="px-4 py-4 space-y-1.5">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                style={
                  isHome
                    ? { backgroundColor: "#176B45", color: "#FFFFFF" }
                    : undefined
                }
                className={cn(
                  "flex items-center justify-between rounded-full px-4 py-2.5 text-sm transition-colors",
                  isHome
                    ? "font-semibold shadow-xs"
                    : "font-medium text-[#1B2921]/80 hover:bg-[#EAF5EF]/70 hover:text-[#176B45]"
                )}
              >
                Beranda
                {isHome && <span className="h-2 w-2 rounded-full bg-emerald-300" />}
              </Link>
              {navItems.map((item) => {
                const isActive = isActiveHref(item.href);
                if (item.isHistory) {
                  return (
                    <details key={item.href} className="group rounded-xl">
                      <summary
                        className={cn(
                          "flex cursor-pointer list-none items-center justify-between rounded-full px-4 py-2.5 text-sm transition-colors [&::-webkit-details-marker]:hidden",
                          isActive
                            ? "font-semibold text-[#176B45] bg-[#EAF5EF]/70"
                            : "font-medium text-[#1B2921]/80 hover:bg-[#EAF5EF]/70 hover:text-[#176B45]"
                        )}
                      >
                        <span>{item.label}</span>
                        <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
                      </summary>
                      <div className="ml-4 mt-1 border-l border-[#E6ECE7] pl-3">
                        <Link
                          href="/sejarah"
                          onClick={() => setMobileOpen(false)}
                          className="block rounded-lg px-3 py-2 text-sm font-semibold text-[#1B2921]/75 hover:bg-[#EAF5EF] hover:text-[#176B45]"
                        >
                          Semua Sejarah
                        </Link>
                        {historyCategories.map((category) => (
                          <Link
                            key={category.slug}
                            href={`/sejarah/${category.slug}`}
                            onClick={() => setMobileOpen(false)}
                            className="block rounded-lg px-3 py-2 text-sm text-[#1B2921]/75 hover:bg-[#EAF5EF] hover:text-[#176B45]"
                          >
                            {category.name}
                          </Link>
                        ))}
                      </div>
                    </details>
                  );
                }
                if (item.isHamlets) {
                  return (
                    <details key={item.href} className="group rounded-xl">
                      <summary
                        className={cn(
                          "flex cursor-pointer list-none items-center justify-between rounded-full px-4 py-2.5 text-sm transition-colors [&::-webkit-details-marker]:hidden",
                          isActive
                            ? "font-semibold text-[#176B45] bg-[#EAF5EF]/70"
                            : "font-medium text-[#1B2921]/80 hover:bg-[#EAF5EF]/70 hover:text-[#176B45]"
                        )}
                      >
                        <span>Dusun</span>
                        <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
                      </summary>
                      <div className="ml-4 mt-1 border-l border-[#E6ECE7] pl-3">
                        <input
                          type="search"
                          value={hamletQuery}
                          onChange={(event) => setHamletQuery(event.target.value)}
                          placeholder="Cari nama dusun..."
                          aria-label="Cari nama dusun"
                          className="my-2 h-10 w-full rounded-lg border border-[#E6ECE7] px-3 text-sm outline-none focus:border-[#176B45]"
                        />
                        <Link
                          href="/dusun"
                          onClick={() => setMobileOpen(false)}
                          className="block rounded-lg px-3 py-2 text-sm font-semibold text-[#176B45] hover:bg-[#EAF5EF]"
                        >
                          Semua Dusun
                        </Link>
                        {filteredHamlets.map((hamlet) => (
                          <Link
                            key={hamlet.slug}
                            href={`/dusun/${hamlet.slug}`}
                            onClick={() => setMobileOpen(false)}
                            className="block rounded-lg px-3 py-2 text-sm text-[#1B2921]/75 hover:bg-[#EAF5EF] hover:text-[#176B45]"
                          >
                            {hamlet.name}
                            {hamlet.isDemoData && (
                              <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                                Demo
                              </span>
                            )}
                          </Link>
                        ))}
                        {filteredHamlets.length === 0 && (
                          <p className="px-3 py-2 text-xs text-[#7B887F]">
                            Tidak ada dusun yang cocok.
                          </p>
                        )}
                      </div>
                    </details>
                  );
                }
                if (item.isInformation) {
                  return (
                    <details key={item.href} className="group rounded-xl">
                      <summary
                        className={cn(
                          "flex cursor-pointer list-none items-center justify-between rounded-full px-4 py-2.5 text-sm transition-colors [&::-webkit-details-marker]:hidden",
                          informationItems.some((link) => isActiveHref(link.href))
                            ? "font-semibold text-[#176B45] bg-[#EAF5EF]/70"
                            : "font-medium text-[#1B2921]/80 hover:bg-[#EAF5EF]/70 hover:text-[#176B45]"
                        )}
                      >
                        <span>{item.label}</span>
                        <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
                      </summary>
                      <div className="ml-4 mt-1 space-y-1 border-l border-[#E6ECE7] pl-3">
                        {informationItems.map((link) => (
                          <InformationMenuLink
                            key={link.href}
                            item={link}
                            active={isActiveHref(link.href)}
                            onNavigate={() => setMobileOpen(false)}
                          />
                        ))}
                      </div>
                    </details>
                  );
                }
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    style={
                      isActive
                        ? { backgroundColor: "#176B45", color: "#FFFFFF" }
                        : undefined
                    }
                    className={cn(
                      "flex items-center justify-between rounded-full px-4 py-2.5 text-sm transition-colors",
                      isActive
                        ? "font-semibold shadow-xs"
                        : "font-medium text-[#1B2921]/80 hover:bg-[#EAF5EF]/70 hover:text-[#176B45]"
                    )}
                  >
                    {item.label}
                    {isActive && <span className="h-2 w-2 rounded-full bg-emerald-300" />}
                  </Link>
                );
              })}
              <div className="pt-3 mt-2 border-t border-[#E6ECE7]">
                <Button
                  asChild
                  className="w-full rounded-full bg-[#176B45] hover:bg-[#135838]"
                  size="default"
                >
                  <Link
                    href={portalHref || "/masuk"}
                    onClick={() => setMobileOpen(false)}
                  >
                    <ShieldCheck className="h-4 w-4" />
                    {portalHref ? "Buka Panel" : "Masuk"}
                  </Link>
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
