"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, ShieldCheck, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { BrandLogo } from "./brand-logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Beranda", href: "/" },
  { label: "Profil Desa", href: "/profil-desa" },
  { label: "Potensi", href: "/potensi" },
  { label: "Layanan", href: "/layanan" },
  { label: "UMKM", href: "/umkm" },
  { label: "Berita", href: "/berita" },
  { label: "Galeri", href: "/galeri" },
  { label: "Pengaduan", href: "/pengaduan" },
];

interface NavbarProps {
  isStaff?: boolean;
}

export function Navbar({ isStaff = false }: NavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 40;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isHome = pathname === "/";
  const transparentMode = isHome && !scrolled;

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
        <BrandLogo variant={transparentMode ? "dark" : "light"} />

        {/* Center: Segmented Glass Pill Dock */}
        <nav
          aria-label="Navigasi Utama"
          className={cn(
            "hidden lg:flex items-center gap-0.5 rounded-full p-1 transition-all duration-300",
            transparentMode
              ? "border border-white/20 bg-white/10 backdrop-blur-md"
              : "border border-[#E6ECE7] bg-[#F3F7F4]/90 shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)]"
          )}
        >
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href ||
                  pathname.startsWith(item.href + "/");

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
                className={cn(
                  "inline-flex h-8.5 items-center justify-center rounded-full px-3 xl:px-3.5 text-[13px] transition-all duration-200 whitespace-nowrap",
                  isActive
                    ? "font-semibold shadow-sm"
                    : transparentMode
                    ? "font-medium text-white/85 hover:bg-white/15 hover:text-white"
                    : "font-medium text-[#1B2921]/75 hover:bg-white hover:text-[#176B45] hover:shadow-xs"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: CTA Button */}
        <div className="hidden lg:flex items-center">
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
            <Link href={isStaff ? "/admin" : "/masuk"}>
              <ShieldCheck className="h-4 w-4" />
              <span>Dashboard Admin</span>
              {!isStaff && (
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
            "lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors cursor-pointer",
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
            className="lg:hidden border-t border-[#E6ECE7] bg-white/95 backdrop-blur-xl text-[#1B2921] overflow-hidden shadow-lg"
          >
            <div className="px-4 py-4 space-y-1.5">
              {navItems.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href ||
                      pathname.startsWith(item.href + "/");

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
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="h-2 w-2 rounded-full bg-emerald-300" />
                    )}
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
                    href={isStaff ? "/admin" : "/masuk"}
                    onClick={() => setMobileOpen(false)}
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Dashboard Admin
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
