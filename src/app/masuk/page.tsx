import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { BrandLogo } from "@/components/layout/brand-logo";
import { LoginForm } from "@/components/auth/login-form";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MasukPage() {
  const session = await getSession();
  if (session?.role === "ADMIN_DESA" || session?.role === "PETUGAS_DESA") {
    redirect("/admin");
  }

  return (
    <div className="min-h-screen flex flex-col justify-center bg-[#F8FAF7] px-4 py-12">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <BrandLogo />
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#7B887F] hover:text-[#176B45]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Beranda
          </Link>
        </div>

        <div className="rounded-3xl border border-[#E6ECE7] bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold text-[#1B2921]">
              Portal Perangkat Desa
            </h1>
            <p className="text-sm text-[#7B887F]">
              Masuk untuk mengelola berita, pengaduan masyarakat, UMKM, peta
              lokasi, dan layanan administrasi.
            </p>
          </div>

          <LoginForm />
        </div>

        <p className="text-center text-xs text-[#7B887F]">
          DesaConnect — Developed by{" "}
          <span className="font-semibold text-[#176B45]">Aether Nusantara</span>
        </p>
      </div>
    </div>
  );
}
