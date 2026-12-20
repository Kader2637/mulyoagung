"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowRight, Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination, usePagination } from "@/components/ui/pagination";

interface OfficialSummary {
  id: string;
  name: string;
  position: string;
  isVillageHead: boolean;
}

interface OfficerTerm {
  id: string;
  slug: string;
  periodLabel: string;
  startYear: number | null;
  endYear: number | null;
  description: string;
  isCurrent: boolean;
  isDemoData: boolean;
  officials: OfficialSummary[];
}

export default function AdminVillageOfficialsPage() {
  const [terms, setTerms] = useState<OfficerTerm[]>([]);
  const { page, pageCount, pageItems, setPage } = usePagination(terms);
  const [loading, setLoading] = useState(true);

  async function loadTerms() {
    const response = await fetch("/api/admin/officials/terms");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Gagal memuat struktur perangkat");
    setTerms(data.terms);
  }

  useEffect(() => {
    Promise.resolve()
      .then(loadTerms)
      .catch((error: unknown) =>
        toast.error(error instanceof Error ? error.message : "Gagal memuat struktur perangkat")
      )
      .finally(() => setLoading(false));
  }, []);

  async function deleteTerm(term: OfficerTerm) {
    if (!window.confirm(`Hapus periode ${term.periodLabel} beserta semua profil perangkatnya?`)) {
      return;
    }
    const response = await fetch(`/api/admin/officials/terms/${term.id}`, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) {
      toast.error(data.error || "Gagal menghapus periode");
      return;
    }
    toast.success("Periode dan profil perangkatnya dihapus");
    await loadTerms();
  }

  return (
    <div className="space-y-7">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1B2921]">Struktur Perangkat Desa</h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#7B887F]">
            Pilih periode untuk mengelola profil perangkat. Data periode dan profil perangkat
            diatur pada halaman terpisah.
          </p>
        </div>
        <Button asChild>
          <Link href="/superadmin/perangkat/tambah">
            <Plus className="h-4 w-4" /> Tambah Periode
          </Link>
        </Button>
      </header>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
        Data yang bertanda <strong>Demo</strong> adalah simulasi, bukan daftar pejabat
        sebenarnya. Hapus tanda demo hanya setelah nama, periode, dan bukti diverifikasi
        dari dokumen resmi.
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[#E6ECE7] bg-white p-8 text-center text-sm text-[#7B887F]">
          Memuat struktur perangkat...
        </div>
      ) : terms.length === 0 ? (
        <EmptyState
          title="Belum ada struktur periode"
          description="Tambahkan periode, lalu kelola profil perangkat pada halaman berikutnya."
        />
      ) : (
        <section className="grid gap-4 lg:grid-cols-2">
          {pageItems.map((term) => {
            const head = term.officials.find((official) => official.isVillageHead);
            return (
              <article
                key={term.id}
                className="space-y-4 rounded-3xl border border-[#E6ECE7] bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="mb-2 flex flex-wrap gap-2">
                      {term.isCurrent && <Badge>Saat ini</Badge>}
                      {term.isDemoData && <Badge variant="warning">Demo · simulasi</Badge>}
                    </div>
                    <h2 className="text-lg font-bold text-[#1B2921]">{term.periodLabel}</h2>
                    <p className="mt-1 text-xs text-[#7B887F]">
                      {term.startYear || "—"} – {term.endYear || "Berjalan"} · {term.officials.length} jabatan
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => void deleteTerm(term)}
                    aria-label={`Hapus ${term.periodLabel}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>

                <p className="line-clamp-3 text-sm leading-relaxed text-[#58665D]">
                  {term.description}
                </p>

                <div className="rounded-2xl bg-[#F8FAF7] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#176B45]">
                    Kepala Desa
                  </p>
                  <p className="mt-1 font-bold text-[#1B2921]">{head?.name || "Belum diisi"}</p>
                  <p className="text-xs text-[#7B887F]">{head?.position || "Jabatan belum ditentukan"}</p>
                </div>

                <div className="flex flex-wrap justify-end gap-2 border-t border-[#E6ECE7] pt-4">
                  <Button asChild variant="outline">
                    <Link href={`/superadmin/perangkat/${term.id}/edit`}>
                      <Pencil className="h-4 w-4" /> Edit Periode
                    </Link>
                  </Button>
                  <Button asChild>
                    <Link href={`/superadmin/perangkat/${term.id}`}>
                      Kelola Perangkat <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </article>
            );
          })}
          <div className="col-span-full">
            <Pagination
              page={page}
              pageCount={pageCount}
              totalItems={terms.length}
              onPageChange={setPage}
            />
          </div>
        </section>
      )}
    </div>
  );
}
