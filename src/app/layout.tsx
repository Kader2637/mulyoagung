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

export async function generateMetadata(): Promise<Metadata> {
  const profile = await prisma.villageProfile.findFirst({
    select: { villageName: true, description: true },
  });
  const villageName = profile?.villageName || "Desa Mulyo Agung";
  return {
    title: {
      default: `${villageName} — Website Resmi`,
      template: `%s | ${villageName}`,
    },
    description:
      profile?.description ||
      "Platform digital desa untuk informasi publik, layanan administrasi, pengaduan masyarakat, peta desa interaktif, dan direktori UMKM lokal.",
    keywords: [
      villageName,
      "Sistem Informasi Desa",
      "Pelayanan Publik Desa",
      "UMKM Desa",
      "Pengaduan Masyarakat",
      "Aether Nusantara",
    ],
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let portalHref: string | null = null;
  let profile: {
    villageName: string;
    address: string;
    email: string;
    phone: string;
  } | null = null;
  let historyCategories: { name: string; slug: string }[] = [];
  let hamlets: { name: string; slug: string; isDemoData: boolean }[] = [];

  try {
    const [session, prof, categories] = await Promise.all([
      getSession(),
      prisma.villageProfile.findFirst({
        select: { villageName: true, address: true, email: true, phone: true },
      }),
      prisma.historyCategory.findMany({
        where: { isPublished: true },
        select: { name: true, slug: true },
        orderBy: { displayOrder: "asc" },
      }),
    ]);
    if (session) {
      portalHref =
        session.role === "SUPERADMIN"
          ? "/superadmin"
          : session.role === "PETUGAS_DESA"
            ? "/petugas"
            : session.role === "UMKM"
              ? "/umkm-panel"
              : "/masyarakat";
    }
    profile = prof;
    historyCategories = categories;
    try {
      hamlets = await prisma.hamlet.findMany({
        where: { isPublished: true },
        select: { name: true, slug: true, isDemoData: true },
        orderBy: { name: "asc" },
      });
    } catch (error) {
      console.error("Gagal memuat daftar dusun untuk navigasi publik:", error);
    }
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
          <OpeningSplash villageName={profile?.villageName} />
          <PublicChrome
            portalHref={portalHref}
            historyCategories={historyCategories}
            hamlets={hamlets}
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
