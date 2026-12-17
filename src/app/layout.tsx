import { Suspense } from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import { MotionProvider } from "@/components/motion/motion-provider";
import { OpeningSplash } from "@/components/motion/opening-splash";
import { PublicChrome } from "@/components/layout/public-chrome";
import { RouteProgressBar } from "@/components/layout/route-progress-bar";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "DesaConnect — Membangun Desa, Menghubungkan Masyarakat",
    template: "%s | DesaConnect",
  },
  description:
    "Platform digital desa modern untuk informasi publik, layanan administrasi, pengaduan masyarakat, peta desa interaktif, dan direktori UMKM lokal.",
  keywords: [
    "DesaConnect",
    "Sistem Informasi Desa",
    "Pelayanan Publik Desa",
    "UMKM Desa",
    "Pengaduan Masyarakat",
    "Aether Nusantara",
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let isStaff = false;
  let profile: {
    villageName: string;
    address: string;
    email: string;
    phone: string;
  } | null = null;

  try {
    const [session, prof] = await Promise.all([
      getSession(),
      prisma.villageProfile.findFirst({
        select: { villageName: true, address: true, email: true, phone: true },
      }),
    ]);
    isStaff =
      session?.role === "ADMIN_DESA" || session?.role === "PETUGAS_DESA";
    profile = prof;
  } catch {
    // Fallback if DB is unavailable during static build
  }

  return (
    <html lang="id" className={`${inter.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-[#F8FAF7] text-[#1B2921] antialiased">
        <MotionProvider>
          <Suspense fallback={null}>
            <RouteProgressBar />
          </Suspense>
          <OpeningSplash />
          <PublicChrome
            isStaff={isStaff}
            villageName={profile?.villageName}
            address={profile?.address}
            email={profile?.email}
            phone={profile?.phone}
          >
            {children}
          </PublicChrome>
          <Toaster
            position="top-right"
            richColors
            toastOptions={{
              style: {
                borderRadius: "12px",
                border: "1px solid #E6ECE7",
              },
            }}
          />
        </MotionProvider>
      </body>
    </html>
  );
}
