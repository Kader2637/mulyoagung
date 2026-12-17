"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Navbar } from "./navbar";
import { Footer } from "./footer";

interface PublicChromeProps {
  children: ReactNode;
  portalHref: string | null;
  historyCategories: { name: string; slug: string }[];
  villageName?: string;
  address?: string;
  email?: string;
  phone?: string;
}

export function PublicChrome({
  children,
  portalHref,
  historyCategories,
  villageName,
  address,
  email,
  phone,
}: PublicChromeProps) {
  const pathname = usePathname();
  const isIsolated =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/superadmin") ||
    pathname.startsWith("/petugas") ||
    pathname.startsWith("/masyarakat") ||
    pathname.startsWith("/umkm-panel") ||
    pathname.startsWith("/layanan") ||
    pathname === "/masuk";

  if (isIsolated) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF7]">
      <Navbar
        portalHref={portalHref}
        villageName={villageName}
        historyCategories={historyCategories}
      />
      <div className="flex-1 flex flex-col">{children}</div>
      <Footer
        villageName={villageName}
        address={address}
        email={email}
        phone={phone}
      />
    </div>
  );
}
