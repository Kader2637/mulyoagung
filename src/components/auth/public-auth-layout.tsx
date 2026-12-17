import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, Check, ShieldCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";

interface PublicAuthLayoutProps {
  villageName?: string;
  eyebrow: string;
  title: string;
  description: string;
  icon: LucideIcon;
  children: ReactNode;
}

export function PublicAuthLayout({
  villageName,
  eyebrow,
  title,
  description,
  icon: Icon,
  children,
}: PublicAuthLayoutProps) {
  return (
    <div className="min-h-screen bg-[#F3F7F4] px-4 py-5 sm:px-6 sm:py-7">
      <div className="mx-auto w-full max-w-6xl">
        <header className="mb-5 flex items-center justify-between gap-4">
          <BrandLogo villageName={villageName} />
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#DCE7DE] bg-white/80 px-4 py-2.5 text-sm font-medium text-[#58665D] transition-colors hover:border-[#176B45]/30 hover:text-[#176B45]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke beranda
          </Link>
        </header>

        <main className="grid overflow-hidden rounded-[2rem] border border-[#E1E9E3] bg-white shadow-[0_28px_80px_-32px_rgba(11,30,20,0.28)] lg:min-h-[640px] lg:grid-cols-[1.02fr_0.98fr]">
          <section className="relative isolate flex min-h-[300px] flex-col justify-between overflow-hidden bg-[#0B1E14] p-7 text-white sm:min-h-[340px] sm:p-10 lg:min-h-[640px] lg:p-12">
            <div aria-hidden="true" className="absolute inset-0">
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: "url('/images/hero-profil.jpg')" }}
              />
              <div className="absolute inset-0 bg-gradient-to-br from-[#071A11]/95 via-[#0B1E14]/85 to-[#176B45]/70" />
            </div>

            <div className="relative z-10 inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold tracking-wide text-emerald-100 backdrop-blur-sm">
              <ShieldCheck className="h-4 w-4" />
              PORTAL RESMI DESA
            </div>

            <div className="relative z-10 max-w-xl py-8 lg:py-0">
              <p className="text-sm font-medium text-emerald-200">
                {villageName || "Desa Mulyo Agung"}
              </p>
              <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-[2.75rem]">
                Semua layanan desa, dalam satu portal.
              </h1>
              <p className="mt-4 max-w-md text-sm leading-7 text-white/75 sm:text-base">
                Masuk ke ruang kerja sesuai peran untuk mengelola informasi,
                layanan warga, dan kegiatan desa.
              </p>
            </div>

            <div className="relative z-10 grid gap-2.5 sm:grid-cols-3">
              {[
                "Informasi desa",
                "Layanan masyarakat",
                "Ruang UMKM",
              ].map((feature) => (
                <div
                  key={feature}
                  className="flex items-center gap-2 rounded-xl border border-white/15 bg-black/15 px-3 py-2.5 text-xs font-medium text-white/85 backdrop-blur-sm"
                >
                  <Check className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                  {feature}
                </div>
              ))}
            </div>
          </section>

          <section className="flex items-center px-6 py-9 sm:px-10 sm:py-12 lg:px-12 xl:px-14">
            <div className="mx-auto w-full max-w-md">
              <div className="mb-7">
                <span className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAF5EF] text-[#176B45]">
                  <Icon className="h-5 w-5" />
                </span>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#176B45]">
                  {eyebrow}
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#1B2921] sm:text-3xl">
                  {title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#7B887F]">
                  {description}
                </p>
              </div>

              {children}
            </div>
          </section>
        </main>

        <footer className="mt-5 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#7B887F]">
          <span>
            © 2026 {villageName || "Desa Mulyo Agung"}
            <span className="mx-1.5 text-[#B6C0B9]">·</span>
            Dikembangkan oleh{" "}
            <span className="font-semibold text-[#176B45]">
              Aether Nusantara
            </span>
          </span>
          <span>Portal layanan warga</span>
        </footer>
      </div>
    </div>
  );
}
