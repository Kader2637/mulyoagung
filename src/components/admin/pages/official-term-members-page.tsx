"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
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
  displayOrder: number;
}

interface OfficerTerm {
  id: string;
  periodLabel: string;
  startYear: number | null;
  endYear: number | null;
  isCurrent: boolean;
  isDemoData: boolean;
  officials: Official[];
}

export function OfficialTermMembersPage({ termId }: { termId: string }) {
  const router = useRouter();
  const [term, setTerm] = useState<OfficerTerm | null>(null);
  const [loading, setLoading] = useState(true);

  const loadTerm = useCallback(async () => {
    const response = await fetch(`/api/admin/officials/terms/${termId}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Gagal memuat periode");
    setTerm(data.term);
  }, [termId]);

  useEffect(() => {
    Promise.resolve()
      .then(loadTerm)
      .catch((error: unknown) =>
        toast.error(error instanceof Error ? error.message : "Gagal memuat periode")
      )
      .finally(() => setLoading(false));
  }, [loadTerm]);

  async function deleteOfficial(official: Official) {
    if (!window.confirm(`Hapus profil ${official.name} (${official.position})?`)) return;
    const response = await fetch(
      `/api/admin/officials/terms/${termId}/officials/${official.id}`,
      { method: "DELETE" }
    );
    const data = await response.json();
    if (!response.ok) {
      toast.error(data.error || "Gagal menghapus profil perangkat");
      return;
    }
    toast.success("Profil perangkat dihapus");
    await loadTerm();
  }

  if (loading) {
    return <p className="text-sm text-[#7B887F]">Memuat profil perangkat...</p>;
  }

  if (!term) {
    return (
      <EmptyState
        title="Periode tidak ditemukan"
        description="Periode mungkin sudah dihapus atau tautannya tidak valid."
      />
    );
  }

  return (
    <div className="space-y-6">
      <Button asChild variant="outline">
        <Link href="/superadmin/perangkat">
          <ArrowLeft className="h-4 w-4" /> Kembali ke daftar periode
        </Link>
      </Button>

      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap gap-2">
            {term.isCurrent && <Badge>Saat ini</Badge>}
            {term.isDemoData && <Badge variant="warning">Demo · simulasi</Badge>}
          </div>
          <h1 className="text-2xl font-bold text-[#1B2921]">
            Perangkat {term.periodLabel}
          </h1>
          <p className="mt-1 text-sm text-[#7B887F]">
            {term.startYear || "—"} – {term.endYear || "Berjalan"} · {term.officials.length} profil
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push(`/superadmin/perangkat/${termId}/edit`)}
          >
            <Pencil className="h-4 w-4" /> Edit Periode
          </Button>
          <Button asChild>
            <Link href={`/superadmin/perangkat/${termId}/anggota/tambah`}>
              <Plus className="h-4 w-4" /> Tambah Perangkat
            </Link>
          </Button>
        </div>
      </header>

      {term.officials.length === 0 ? (
        <EmptyState
          title="Belum ada profil perangkat"
          description="Tambahkan profil perangkat pertama untuk periode ini. Profil pertama harus ditandai sebagai Kepala Desa."
        />
      ) : (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {term.officials.map((official) => (
            <article
              key={official.id}
              className="overflow-hidden rounded-2xl border border-[#E6ECE7] bg-white"
            >
              <SafeImage
                src={official.imageUrl || undefined}
                alt={official.name}
                className="h-52 w-full"
                fallbackLabel="Foto perangkat"
              />
              <div className="space-y-3 p-4">
                <div>
                  <div className="mb-2 flex flex-wrap gap-2">
                    {official.isVillageHead && <Badge>Kepala Desa</Badge>}
                  </div>
                  <h2 className="font-bold text-[#1B2921]">{official.name}</h2>
                  <p className="text-sm text-[#176B45]">{official.position}</p>
                </div>
                <p className="line-clamp-3 text-sm leading-relaxed text-[#58665D]">
                  {official.description}
                </p>
                <div className="flex justify-end gap-2 border-t border-[#E6ECE7] pt-3">
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/superadmin/perangkat/${termId}/anggota/${official.id}`}>
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => void deleteOfficial(official)}
                    aria-label={`Hapus ${official.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
