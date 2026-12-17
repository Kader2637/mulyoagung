"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, FileCheck2, Landmark, UsersRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SafeImage } from "@/components/ui/safe-image";

interface Official {
  id: string;
  name: string;
  position: string;
  description: string;
  imageUrl: string | null;
  evidenceUrl: string | null;
  evidenceDescription: string | null;
  isVillageHead: boolean;
}

interface OfficerTerm {
  id: string;
  periodLabel: string;
  startYear: number | null;
  endYear: number | null;
  description: string;
  isCurrent: boolean;
  isDemoData: boolean;
  officials: Official[];
}

export function LeadershipExplorer({
  terms,
  villageName = "Desa Mulyo Agung",
}: {
  terms: OfficerTerm[];
  villageName?: string;
}) {
  const defaultTerm = terms.find((term) => term.isCurrent) || terms[0];
  const [selectedId, setSelectedId] = useState(defaultTerm?.id || "");
  const selectedTerm = useMemo(
    () => terms.find((term) => term.id === selectedId) || defaultTerm,
    [defaultTerm, selectedId, terms]
  );
  const head = selectedTerm?.officials.find((official) => official.isVillageHead);
  const staff = selectedTerm?.officials.filter((official) => !official.isVillageHead) || [];

  if (!selectedTerm) {
    return (
      <div className="rounded-3xl border border-dashed border-[#C7D6CB] bg-white p-10 text-center">
        <Landmark className="mx-auto h-9 w-9 text-[#176B45]/60" />
        <h2 className="mt-3 font-bold text-[#1B2921]">Struktur perangkat belum tersedia</h2>
        <p className="mt-1 text-sm text-[#7B887F]">
          Informasi kepala desa dan perangkat akan ditampilkan setelah diverifikasi dan dipublikasikan.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {selectedTerm.isDemoData && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
          <Badge variant="warning" className="mt-0.5 shrink-0">DEMO</Badge>
          <p>
            Nama dan periode di bawah ini hanya simulasi untuk demonstrasi sistem.
            Bukan daftar pejabat {villageName} yang terverifikasi.
          </p>
        </div>
      )}

      <section className="space-y-4 rounded-3xl border border-[#E6ECE7] bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#176B45]">
              Arsip Kepemimpinan
            </p>
            <h2 className="mt-1 text-xl font-bold text-[#1B2921]">Pilih Periode</h2>
          </div>
          <p className="text-xs text-[#7B887F]">{terms.length} periode terdokumentasi</p>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {terms.map((term) => (
            <button
              key={term.id}
              type="button"
              onClick={() => setSelectedId(term.id)}
              aria-pressed={term.id === selectedTerm.id}
              className={`shrink-0 rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors ${
                term.id === selectedTerm.id
                  ? "border-[#176B45] bg-[#176B45] text-white"
                  : "border-[#E6ECE7] bg-white text-[#58665D] hover:border-[#176B45]/40 hover:text-[#176B45]"
              }`}
            >
              {term.periodLabel}
              {term.isCurrent && <span className="ml-2 text-[10px] uppercase tracking-wide">Aktif</span>}
            </button>
          ))}
        </div>
        <p className="max-w-3xl text-sm leading-relaxed text-[#7B887F]">{selectedTerm.description}</p>
      </section>

      {head && (
        <section className="overflow-hidden rounded-3xl bg-[#0B1E14] text-white shadow-sm">
          <div className="grid md:grid-cols-12">
            <div className="relative min-h-64 bg-[#176B45] md:col-span-5">
              <SafeImage
                src={head.imageUrl}
                alt={`Foto ${head.name}`}
                fallbackLabel="Foto kepala desa belum tersedia"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E14]/80 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4">
                <Badge className="border border-white/20 bg-black/35 text-white">Kepala Desa</Badge>
              </div>
            </div>
            <div className="space-y-4 p-6 sm:p-8 md:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="border border-emerald-300/30 bg-emerald-300/10 text-emerald-200">
                  {selectedTerm.isCurrent ? "Menjabat saat ini" : selectedTerm.periodLabel}
                </Badge>
                {selectedTerm.isDemoData && <Badge variant="warning">Simulasi</Badge>}
              </div>
              <div>
                <p className="text-sm text-emerald-100/70">{head.position}</p>
                <h2 className="mt-1 text-2xl font-bold sm:text-3xl">{head.name}</h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-emerald-50/80">
                  {head.description}
                </p>
              </div>
              <div className="flex flex-wrap gap-4 text-xs text-emerald-100/70">
                <span className="inline-flex items-center gap-1.5">
                  <UsersRound className="h-4 w-4" />
                  {selectedTerm.startYear || "—"} – {selectedTerm.endYear || "Berjalan"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Landmark className="h-4 w-4" />
                  {selectedTerm.officials.length} jabatan dalam periode ini
                </span>
              </div>
              {head.evidenceDescription && (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-xs leading-relaxed text-emerald-50/80">
                  <span className="font-semibold text-emerald-200">Keterangan bukti:</span>{" "}
                  {head.evidenceDescription}
                </div>
              )}
              {head.evidenceUrl && (
                <a
                  href={head.evidenceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-200 hover:text-white"
                >
                  Lihat dokumen sumber <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      <section className="space-y-4">
        <div className="flex items-center gap-2 border-b border-[#E6ECE7] pb-3">
          <UsersRound className="h-5 w-5 text-[#176B45]" />
          <h2 className="text-lg font-bold text-[#1B2921]">Perangkat Desa {selectedTerm.periodLabel}</h2>
        </div>
        {staff.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[#C7D6CB] bg-white p-6 text-sm text-[#7B887F]">
            Belum ada perangkat lain yang tercatat untuk periode ini.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {staff.map((official) => (
              <article key={official.id} className="overflow-hidden rounded-2xl border border-[#E6ECE7] bg-white transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="h-48 overflow-hidden bg-[#EAF5EF]">
                  <SafeImage
                    src={official.imageUrl}
                    alt={`Foto ${official.name}`}
                    fallbackLabel="Foto belum tersedia"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="space-y-2 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#176B45]">{official.position}</p>
                  <h3 className="text-lg font-bold text-[#1B2921]">{official.name}</h3>
                  <p className="text-sm leading-relaxed text-[#7B887F]">{official.description}</p>
                  {(official.evidenceDescription || official.evidenceUrl) && (
                    <div className="border-t border-[#E6ECE7] pt-3">
                      <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#176B45]">
                        <FileCheck2 className="h-3.5 w-3.5" /> Bukti / sumber
                      </p>
                      {official.evidenceDescription && (
                        <p className="mt-1 text-xs leading-relaxed text-[#7B887F]">{official.evidenceDescription}</p>
                      )}
                      {official.evidenceUrl && (
                        <a
                          href={official.evidenceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#176B45] hover:underline"
                        >
                          Buka dokumen <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
