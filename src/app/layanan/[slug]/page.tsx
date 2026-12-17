import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession, requireRoleFeatureSession } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ServiceRequestForm } from "@/components/services/service-request-form";
import { InteractiveChecklist } from "@/components/services/interactive-checklist";
import { Reveal } from "@/components/motion/primitives";
import { ArrowLeft, Clock, Info, ShieldCheck, Wallet } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function LayananDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [service, session] = await Promise.all([
    prisma.publicService.findUnique({
      where: { slug },
      include: { requirements: { orderBy: { displayOrder: "asc" } } },
    }),
    getSession(),
  ]);

  if (!service) {
    notFound();
  }

  const canApply =
    session?.role === "MASYARAKAT" &&
    Boolean(
      await requireRoleFeatureSession("citizen-services", ["MASYARAKAT"])
    );
  const servicePath = `/layanan/${service.slug}`;

  const procedureSteps = service.procedure
    .split("\n")
    .map((s) => s.replace(/^\d+\.\s*/, "").trim())
    .filter(Boolean);

  return (
    <main className="flex-1">
      {/* Portal Detail Header */}
      <section className="bg-[#0B1E14] text-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5">
          <Link
            href="/layanan"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-200 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Portal Layanan
          </Link>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <Badge className="bg-white/15 text-emerald-200 border-white/20">
                {service.category}
              </Badge>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                {service.title}
              </h1>
              <p className="text-sm sm:text-base text-emerald-100/80 leading-relaxed">
                {service.description}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-xs">
                <p className="text-emerald-200 flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  Estimasi
                </p>
                <p className="font-semibold text-white mt-0.5">
                  {service.estimatedTime}
                </p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-xs">
                <p className="text-emerald-200 flex items-center gap-1">
                  <Wallet className="h-3.5 w-3.5" />
                  Biaya Resmi
                </p>
                <p className="font-semibold text-white mt-0.5">{service.fee}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left 7-Col: Interactive Checklist & Step-by-Step Procedure */}
          <div className="lg:col-span-7 space-y-6">
            <Reveal variant="fade-up">
              <div className="rounded-3xl border border-[#E6ECE7] bg-white p-6 sm:p-8 space-y-5">
                <h2 className="text-lg font-bold text-[#1B2921]">
                  Checklist Persyaratan Dokumen
                </h2>
                <InteractiveChecklist requirements={service.requirements} />
              </div>
            </Reveal>

            <Reveal variant="fade-up" delay={0.08}>
              <div className="rounded-3xl border border-[#E6ECE7] bg-white p-6 sm:p-8 space-y-5">
                <h2 className="text-lg font-bold text-[#1B2921]">
                  Alur & Prosedur Pelayanan
                </h2>
                <div className="relative border-l-2 border-[#176B45]/25 pl-6 space-y-5 ml-2">
                  {procedureSteps.map((step, i) => (
                    <div key={i} className="relative">
                      <span className="absolute -left-[33px] top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#176B45] text-[10px] font-bold text-white ring-4 ring-white">
                        {i + 1}
                      </span>
                      <p className="text-sm text-[#1B2921] leading-relaxed">
                        {step}
                      </p>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-[#7B887F] pt-3 border-t border-[#E6ECE7]">
                  Jam Pelayanan Kantor Desa: <strong>{service.officeHours}</strong>
                </p>
              </div>
            </Reveal>
          </div>

          {/* Right 5-Col: Pengajuan Awal Form */}
          <div className="lg:col-span-5">
            <Reveal variant="fade-up" delay={0.12}>
              <div className="sticky top-24 rounded-3xl border border-[#E6ECE7] bg-white p-6 sm:p-8 space-y-5 shadow-sm">
                <div>
                  <h2 className="text-xl font-bold text-[#1B2921]">
                    Formulir Pengajuan Awal
                  </h2>
                  <p className="text-xs text-[#7B887F] mt-1">
                    Dapatkan kode pengajuan awal sebelum membawa berkas fisik ke
                    Kantor Desa.
                  </p>
                </div>

                <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                  <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
                  <span>
                    Pengajuan ini adalah tahap awal. Surat resmi diterbitkan
                    setelah verifikasi dokumen oleh perangkat desa.
                  </span>
                </div>

                {canApply ? (
                  <ServiceRequestForm
                    serviceId={service.id}
                    serviceTitle={service.title}
                  />
                ) : !session ? (
                  <div className="space-y-3">
                    <p className="text-sm leading-6 text-[#68766D]">
                      Persyaratan dan prosedur dapat dilihat tanpa login. Masuk
                      dengan akun warga untuk mengirim pengajuan awal.
                    </p>
                    <Button asChild className="w-full bg-[#176B45] hover:bg-[#135838]">
                      <Link
                        href={`/masuk?next=${encodeURIComponent(servicePath)}`}
                      >
                        Masuk untuk mengajukan
                      </Link>
                    </Button>
                    <p className="text-center text-xs text-[#7B887F]">
                      Belum punya akun warga?{" "}
                      <Link
                        href={`/daftar?next=${encodeURIComponent(servicePath)}`}
                        className="font-semibold text-[#176B45] hover:underline"
                      >
                        Daftar di sini
                      </Link>
                    </p>
                  </div>
                ) : session.role !== "MASYARAKAT" ? (
                  <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
                    Pengajuan awal hanya dapat dikirim menggunakan akun
                    Masyarakat. Informasi layanan tetap dapat Anda lihat.
                  </p>
                ) : (
                  <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
                    Fitur pengajuan layanan sedang dinonaktifkan untuk akun
                    Masyarakat. Persyaratan dan prosedur tetap dapat dilihat.
                  </p>
                )}

                <p className="text-[11px] text-[#7B887F] flex items-center gap-1.5 justify-center pt-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#176B45]" />
                  NIK Anda hanya digunakan untuk verifikasi perangkat desa.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </main>
  );
}
