"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Eye,
  Loader2,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { FormModal } from "@/components/admin/form-modal";
import { SafeImage } from "@/components/ui/safe-image";
import { Pagination, usePagination } from "@/components/ui/pagination";

interface HamletRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  coverImageUrl: string | null;
  isPublished: boolean;
  isDemoData: boolean;
  population: number;
  householdCount: number;
  _count: { statistics: number; gallery: number; news: number; potentials: number; agendas: number };
}

const EMPTY_FORM = { name: "", description: "", isPublished: false };
type PublicationFilter = "all" | "published" | "draft";
type DataFilter = "all" | "verified" | "demo";

export default function AdminHamletsPage({
  basePath,
}: {
  basePath: "/superadmin";
}) {
  const [hamlets, setHamlets] = useState<HamletRow[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [publicationFilter, setPublicationFilter] =
    useState<PublicationFilter>("all");
  const [dataFilter, setDataFilter] = useState<DataFilter>("all");

  async function loadHamlets() {
    const response = await fetch("/api/admin/dusun");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Gagal memuat data dusun");
    setHamlets(data.hamlets);
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/dusun")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Gagal memuat data dusun");
        if (!cancelled) setHamlets(data.hamlets);
      })
      .catch((error: unknown) => {
        if (!cancelled) toast.error(error instanceof Error ? error.message : "Gagal memuat data dusun");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const filteredHamlets = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    return hamlets.filter((hamlet) => {
      const matchesSearch =
        !query ||
        [hamlet.name, hamlet.slug, hamlet.description]
          .join(" ")
          .toLocaleLowerCase("id-ID")
          .includes(query);
      const matchesPublication =
        publicationFilter === "all" ||
        (publicationFilter === "published" && hamlet.isPublished) ||
        (publicationFilter === "draft" && !hamlet.isPublished);
      const matchesData =
        dataFilter === "all" ||
        (dataFilter === "demo" && hamlet.isDemoData) ||
        (dataFilter === "verified" && !hamlet.isDemoData);
      return matchesSearch && matchesPublication && matchesData;
    });
  }, [hamlets, search, publicationFilter, dataFilter]);
  const { page, pageCount, pageItems, setPage } = usePagination(filteredHamlets);

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch("/api/admin/dusun", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) {
        toast.error(data.error || "Gagal menyimpan dusun");
        return;
      }
      toast.success("Dusun berhasil ditambahkan");
      setForm(EMPTY_FORM);
      setShowForm(false);
      await loadHamlets();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan dusun");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(hamlet: HamletRow) {
    if (!confirm(`Hapus ${hamlet.name}? Konten terkait akan tetap disimpan tanpa relasi dusun.`)) return;
    try {
      const response = await fetch(`/api/admin/dusun/${hamlet.id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal menghapus dusun");
      toast.success("Dusun berhasil dihapus");
      await loadHamlets();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menghapus dusun");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#1B2921]">Manajemen Dusun</h1>
          <p className="text-sm text-[#7B887F]">Kelola profil, publikasi, dan konten setiap dusun.</p>
        </div>
        <Button onClick={() => setShowForm((open) => !open)}>
          <Plus className="h-4 w-4" />
          Tambah Dusun
        </Button>
      </div>

      <FormModal open={showForm} title="Tambah Dusun" onClose={() => setShowForm(false)}>
        <form onSubmit={handleCreate} className="space-y-4 p-5">
          <div className="space-y-1.5">
            <Label htmlFor="hamlet-name">Nama dusun</Label>
            <Input id="hamlet-name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="hamlet-description">Deskripsi</Label>
            <Textarea id="hamlet-description" required minLength={10} rows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
          </div>
          <label className="flex items-center gap-2 text-sm text-[#58665D]">
            <input type="checkbox" checked={form.isPublished} onChange={(event) => setForm({ ...form, isPublished: event.target.checked })} />
            Tampilkan pada website publik
          </label>
          <div className="flex gap-2">
            <Button type="submit" disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Simpan Dusun"}</Button>
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Batal</Button>
          </div>
        </form>
      </FormModal>

      {loading ? (
        <div className="flex justify-center rounded-2xl border border-[#E6ECE7] bg-white p-10"><Loader2 className="h-5 w-5 animate-spin text-[#176B45]" /></div>
      ) : hamlets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#C9D8CE] bg-white p-10 text-center text-sm text-[#7B887F]">Belum ada data dusun.</div>
      ) : (
        <>
          <section className="flex flex-col gap-3 rounded-2xl border border-[#E6ECE7] bg-white p-4 lg:flex-row lg:items-center">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B887F]" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari nama, slug, atau deskripsi dusun..."
                aria-label="Cari dusun"
                className="pl-9"
              />
            </div>
            <select
              aria-label="Filter status publikasi"
              value={publicationFilter}
              onChange={(event) =>
                setPublicationFilter(event.target.value as PublicationFilter)
              }
              className="h-11 w-full rounded-xl border border-[#E6ECE7] bg-white px-3 text-sm text-[#1B2921] lg:w-44"
            >
              <option value="all">Semua status</option>
              <option value="published">Publik</option>
              <option value="draft">Draft</option>
            </select>
            <select
              aria-label="Filter jenis data"
              value={dataFilter}
              onChange={(event) =>
                setDataFilter(event.target.value as DataFilter)
              }
              className="h-11 w-full rounded-xl border border-[#E6ECE7] bg-white px-3 text-sm text-[#1B2921] lg:w-48"
            >
              <option value="all">Semua data</option>
              <option value="verified">Terverifikasi</option>
              <option value="demo">Simulasi</option>
            </select>
            <p className="shrink-0 text-xs text-[#7B887F]" aria-live="polite">
              {filteredHamlets.length} dari {hamlets.length} dusun
            </p>
          </section>

          {filteredHamlets.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#C9D8CE] bg-white p-10 text-center">
              <Search className="mx-auto h-6 w-6 text-[#7B887F]" />
              <p className="mt-2 text-sm font-semibold text-[#34463A]">
                Tidak ada dusun yang cocok
              </p>
              <p className="mt-1 text-xs text-[#7B887F]">
                Ubah kata pencarian atau filter yang dipilih.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-[#E6ECE7] bg-white">
              <table className="w-full min-w-[980px] border-collapse text-sm">
                <thead className="bg-[#F8FAF7] text-left text-xs uppercase tracking-wide text-[#68766D]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Dusun</th>
                    <th className="px-4 py-3 font-semibold">Penduduk / KK</th>
                    <th className="px-4 py-3 font-semibold">Konten</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6ECE7]">
                  {pageItems.map((hamlet) => (
                    <tr key={hamlet.id} className="hover:bg-[#FCFDFC]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <SafeImage
                            src={hamlet.coverImageUrl || "/images/hero-profil.jpg"}
                            alt={hamlet.name}
                            className="h-14 w-20 shrink-0 rounded-lg object-cover"
                            fallbackLabel={hamlet.name}
                          />
                          <div className="min-w-0 max-w-md">
                            <p className="font-semibold text-[#1B2921]">{hamlet.name}</p>
                            <p className="line-clamp-2 text-xs leading-5 text-[#7B887F]">
                              {hamlet.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-[#46564C]">
                        <p>{hamlet.population.toLocaleString("id-ID")} penduduk</p>
                        <p className="mt-1 text-xs text-[#7B887F]">
                          {hamlet.householdCount.toLocaleString("id-ID")} KK
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs leading-5 text-[#68766D]">
                        <p>Galeri {hamlet._count.gallery} · Berita {hamlet._count.news}</p>
                        <p>
                          Potensi {hamlet._count.potentials} · Kegiatan {hamlet._count.agendas}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <Badge variant={hamlet.isPublished ? "success" : "secondary"}>
                            {hamlet.isPublished ? "Publik" : "Draft"}
                          </Badge>
                          {hamlet.isDemoData && <Badge variant="warning">Simulasi</Badge>}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <Button asChild size="sm">
                            <Link href={`${basePath}/dusun/${hamlet.id}`}>
                              <Eye className="h-3.5 w-3.5" /> Detail & Kelola
                            </Link>
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            onClick={() => void handleDelete(hamlet)}
                            aria-label={`Hapus ${hamlet.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pagination
                page={page}
                pageCount={pageCount}
                totalItems={filteredHamlets.length}
                onPageChange={setPage}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
