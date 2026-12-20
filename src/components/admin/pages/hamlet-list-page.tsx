"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  ArrowRight,
  Loader2,
  Plus,
  Search,
  Trash2,
  Users,
  UsersRound,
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
          <section className="space-y-4 rounded-2xl border border-[#E6ECE7] bg-white p-4 sm:p-5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B887F]" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari nama, slug, atau deskripsi dusun..."
                aria-label="Cari dusun"
                className="pl-9"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1.5 text-xs font-semibold text-[#58665D]">
                Status publikasi
                <select
                  value={publicationFilter}
                  onChange={(event) =>
                    setPublicationFilter(event.target.value as PublicationFilter)
                  }
                  className="flex h-10 w-full rounded-xl border border-[#E6ECE7] bg-white px-3 text-sm font-normal text-[#1B2921]"
                >
                  <option value="all">Semua status</option>
                  <option value="published">Publik</option>
                  <option value="draft">Draft</option>
                </select>
              </label>
              <label className="space-y-1.5 text-xs font-semibold text-[#58665D]">
                Jenis data
                <select
                  value={dataFilter}
                  onChange={(event) =>
                    setDataFilter(event.target.value as DataFilter)
                  }
                  className="flex h-10 w-full rounded-xl border border-[#E6ECE7] bg-white px-3 text-sm font-normal text-[#1B2921]"
                >
                  <option value="all">Semua data</option>
                  <option value="verified">Data terverifikasi</option>
                  <option value="demo">Data simulasi</option>
                </select>
              </label>
            </div>
            <p className="text-xs text-[#7B887F]" aria-live="polite">
              Menampilkan {filteredHamlets.length} dari {hamlets.length} dusun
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
            <div className="grid gap-5 md:grid-cols-2">
              {pageItems.map((hamlet) => (
                <article
                  key={hamlet.id}
                  className="group overflow-hidden rounded-2xl border border-[#E6ECE7] bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#176B45]/35 hover:shadow-md"
                >
                  <div className="relative aspect-[16/8] overflow-hidden bg-[#EAF5EF]">
                    <SafeImage
                      src={hamlet.coverImageUrl || "/images/hero-profil.jpg"}
                      alt={`Foto ${hamlet.name}`}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      fallbackLabel={hamlet.name}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E14]/60 via-transparent to-black/5" />
                    <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                      <Badge
                        className={
                          hamlet.isPublished
                            ? "border border-white/30 bg-white/95 text-[#176B45]"
                            : "border border-white/30 bg-slate-100/95 text-slate-700"
                        }
                      >
                        {hamlet.isPublished ? "Publik" : "Draft"}
                      </Badge>
                      {hamlet.isDemoData && (
                        <Badge className="border border-white/30 bg-amber-100/95 text-amber-900">
                          Data simulasi
                        </Badge>
                      )}
                    </div>
                    <h2 className="absolute inset-x-4 bottom-4 text-xl font-bold text-white drop-shadow">
                      {hamlet.name}
                    </h2>
                    <button
                      type="button"
                      onClick={() => handleDelete(hamlet)}
                      aria-label={`Hapus ${hamlet.name}`}
                      className="absolute right-3 top-3 rounded-lg bg-white/95 p-2 text-red-600 shadow-sm transition-colors hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="space-y-4 p-5">
                    <p className="line-clamp-2 min-h-10 text-sm leading-relaxed text-[#58665D]">
                      {hamlet.description}
                    </p>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      <div className="rounded-xl bg-[#F5F8F5] p-3">
                        <p className="flex items-center gap-1 text-[10px] uppercase tracking-wide text-[#7B887F]">
                          <Users className="h-3 w-3 text-[#176B45]" /> Penduduk
                        </p>
                        <p className="mt-1 text-sm font-bold text-[#1B2921]">
                          {hamlet.population.toLocaleString("id-ID")}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#F5F8F5] p-3">
                        <p className="flex items-center gap-1 text-[10px] uppercase tracking-wide text-[#7B887F]">
                          <UsersRound className="h-3 w-3 text-[#176B45]" /> KK
                        </p>
                        <p className="mt-1 text-sm font-bold text-[#1B2921]">
                          {hamlet.householdCount.toLocaleString("id-ID")}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#F5F8F5] p-3">
                        <p className="text-[10px] uppercase tracking-wide text-[#7B887F]">
                          Galeri
                        </p>
                        <p className="mt-1 text-sm font-bold text-[#1B2921]">
                          {hamlet._count.gallery}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#F5F8F5] p-3">
                        <p className="text-[10px] uppercase tracking-wide text-[#7B887F]">
                          Konten
                        </p>
                        <p className="mt-1 text-sm font-bold text-[#1B2921]">
                          {hamlet._count.news +
                            hamlet._count.potentials +
                            hamlet._count.agendas}
                        </p>
                      </div>
                    </div>
                    <Link
                      href={`${basePath}/dusun/${hamlet.id}`}
                      className="inline-flex items-center gap-2 border-t border-[#EDF1EE] pt-3 text-sm font-semibold text-[#176B45] hover:underline"
                    >
                      Detail & Kelola Dusun <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              ))}
              <div className="col-span-full">
                <Pagination
                  page={page}
                  pageCount={pageCount}
                  totalItems={filteredHamlets.length}
                  onPageChange={setPage}
                />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
