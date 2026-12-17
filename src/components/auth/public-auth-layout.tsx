import type { ReactNode } from "react";
import { Check, ShieldCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface PublicAuthLayoutProps {
  variant?: "login" | "register";
  villageName?: string;
  panelTitle: string;
  panelDescription: string;
  eyebrow: string;
  title: string;
  description: string;
  icon: LucideIcon;
  children: ReactNode;
}

export function PublicAuthLayout({
  variant = "login",
  villageName,
  panelTitle,
  panelDescription,
  eyebrow,
  title,
  description,
  icon: Icon,
  children,
}: PublicAuthLayoutProps) {
  const isRegister = variant === "register";

  return (
    <div className="relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_top_left,_#e8f1e9_0%,_#f7f9f6_48%,_#edf2ed_100%)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-[#176B45]/[0.06] blur-3xl" />
        <div className="absolute -right-36 bottom-0 h-96 w-96 rounded-full bg-[#B78C4B]/[0.07] blur-3xl" />
      </div>
      <main
        className={`relative mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-7 px-4 py-7 sm:px-6 sm:py-9 lg:gap-14 lg:px-12 lg:py-12 ${
          isRegister
            ? "lg:grid-cols-[minmax(17rem,0.72fr)_minmax(0,1.28fr)]"
            : "lg:grid-cols-[minmax(0,0.9fr)_minmax(25rem,1.1fr)] lg:items-center"
        }`}
      >
          <section
            className={`relative isolate flex min-h-[250px] flex-col justify-between overflow-hidden bg-[#0B1E14] px-6 py-7 text-white sm:min-h-[280px] sm:px-9 sm:py-9 lg:px-10 lg:py-11 ${
              isRegister
                ? "lg:sticky lg:top-8 lg:min-h-[600px]"
                : "lg:min-h-[520px]"
            }`}
          >
            <div aria-hidden="true" className="absolute inset-0">
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: "url('/images/hero-profil.jpg')" }}
              />
              <div className="absolute inset-0 bg-gradient-to-br from-[#071A11]/90 via-[#0B1E14]/75 to-[#176B45]/60" />
              <div className="absolute -right-28 top-1/4 h-80 w-80 rounded-full border border-white/10" />
              <div className="absolute -right-16 top-[30%] h-56 w-56 rounded-full border border-white/10" />
            </div>

            <div className="relative z-10 flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-[10px] font-bold tracking-[0.16em] text-emerald-100 backdrop-blur-sm sm:text-xs">
              <ShieldCheck className="h-4 w-4" />
              LAYANAN DIGITAL DESA
            </div>

            <div className="relative z-10 max-w-xl py-7 lg:py-0">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-200 sm:text-sm">
                {villageName || "Desa Mulyo Agung"}{" "}
                <span className="text-white/45">/</span> Ruang Warga
              </p>
              <h1 className="mt-4 max-w-lg text-3xl font-semibold leading-[1.08] tracking-tight sm:text-4xl lg:text-[3.25rem]">
                {panelTitle}
              </h1>
              <p className="mt-4 max-w-md text-sm leading-7 text-white/75 sm:text-base">
                {panelDescription}
              </p>
            </div>

            <div className="relative z-10 flex flex-wrap gap-2">
              {["Informasi resmi", "Layanan warga", "Etalase UMKM"].map(
                (feature) => (
                  <div
                    key={feature}
                    className="flex items-center gap-2 rounded-full border border-white/15 bg-black/15 px-3 py-2 text-[11px] font-medium text-white/85 backdrop-blur-sm sm:text-xs"
                  >
                    <Check className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                    {feature}
                  </div>
                )
              )}
            </div>
          </section>

          <section
            className={`flex min-w-0 items-start ${
              isRegister ? "pt-1 lg:pt-3" : "lg:py-4"
            }`}
          >
            <div
              className={`mx-auto w-full ${isRegister ? "max-w-3xl" : "max-w-xl"}`}
            >
              <div className="mb-6 border-b border-[#DCE7DE] pb-5 sm:mb-7 sm:pb-6">
                <span className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#DCE7DE] bg-[#F3F8F4] text-[#176B45]">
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
    </div>
  );
}
