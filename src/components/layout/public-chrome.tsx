"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Navbar } from "./navbar";
import { Footer } from "./footer";

interface PublicChromeProps {
  children: ReactNode;
  isStaff: boolean;
  villageName?: string;
  address?: string;
  email?: string;
  phone?: string;
}

export function PublicChrome({
  children,
  isStaff,
  villageName,
  address,
  email,
  phone,
}: PublicChromeProps) {
  const pathname = usePathname();
  const isIsolated = pathname.startsWith("/admin") || pathname === "/masuk";

  if (isIsolated) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF7]">
      <Navbar isStaff={isStaff} />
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
