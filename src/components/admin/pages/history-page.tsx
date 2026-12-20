"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { SafeImage } from "@/components/ui/safe-image";
import { Pagination, usePagination } from "@/components/ui/pagination";

interface HistoryCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  displayOrder: number;
  isPublished: boolean;
  isDemoData: boolean;
  _count?: { entries: number };
}

interface HistoryEntry {
  id: string;
  categoryId: string;
  title: string;
  slug: string;
  year: string | null;
  description: string;
  imageUrl: string | null;
  evidenceUrl: string | null;
  evidenceDescription: string | null;
  displayOrder: number;
  isPublished: boolean;
  isDemoData: boolean;
  category: { name: string };
}

const EMPTY_CATEGORY = { name: "", slug: "", description: "", displayOrder: 0, isPublished: true, isDemoData: true };
const EMPTY_ENTRY = {
  categoryId: "",
  title: "",
  slug: "",
  year: "",
  description: "",
  imageUrl: "",
  evidenceUrl: "",
  evidenceDescription: "",
  displayOrder: 0,
  isPublished: true,
  isDemoData: true,
};

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function AdminHistoryPage() {
  const [categories, setCategories] = useState<HistoryCategory[]>([]);
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const categoriesPagination = usePagination(categories);
  const entriesPagination = usePagination(entries);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categoryFormOpen, setCategoryFormOpen] = useState(false);
  const [entryFormOpen, setEntryFormOpen] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [entryStep, setEntryStep] = useState(1);
  const [categoryForm, setCategoryForm] = useState(EMPTY_CATEGORY);
  const [entryForm, setEntryForm] = useState(EMPTY_ENTRY);

  async function loadData() {
    const [categoryResponse, entryResponse] = await Promise.all([
      fetch("/api/admin/history/categories"),
      fetch("/api/admin/history/entries"),
    ]);
    const [categoryData, entryData] = await Promise.all([
      categoryResponse.json(),
      entryResponse.json(),
    ]);
    if (!categoryResponse.ok || !entryResponse.ok) {
      throw new Error(categoryData.error || entryData.error || "Gagal memuat data sejarah");
    }
    setCategories(categoryData.categories);
    setEntries(entryData.entries);
  }

  useEffect(() => {
    Promise.resolve()
      .then(loadData)
      .catch((error: unknown) =>
        toast.error(error instanceof Error ? error.message : "Gagal memuat data sejarah")
      )
      .finally(() => setLoading(false));
  }, []);

  async function saveCategory(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch(
        editingCategoryId
          ? `/api/admin/history/categories/${editingCategoryId}`
          : "/api/admin/history/categories",
        {
          method: editingCategoryId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(categoryForm),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal menyimpan kategori");
      toast.success("Kategori sejarah tersimpan");
      setCategoryFormOpen(false);
      setEditingCategoryId(null);
      setCategoryForm(EMPTY_CATEGORY);
      await loadData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan kategori");
    } finally {
      setSaving(false);
    }
  }

  async function saveEntry(event: React.FormEvent) {
    event.preventDefault();
    if (entryStep === 1) {
      if (!entryForm.categoryId || entryForm.title.trim().length < 2 || !entryForm.slug.trim()) {
        toast.error("Lengkapi kategori, judul, dan slug cerita.");
        return;
      }
      setEntryStep(2);
      return;
    }
    setSaving(true);
    try {
      const response = await fetch(
        editingEntryId
          ? `/api/admin/history/entries/${editingEntryId}`
          : "/api/admin/history/entries",
        {
          method: editingEntryId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(entryForm),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal menyimpan cerita sejarah");
      toast.success("Cerita sejarah tersimpan");
      setEntryFormOpen(false);
      setEditingEntryId(null);
      setEntryForm(EMPTY_ENTRY);
      await loadData();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan cerita sejarah");
    } finally {
      setSaving(false);
    }
  }

  async function removeItem(url: string, label: string) {
    if (!confirm(`Hapus ${label}?`)) return;
    const response = await fetch(url, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) {
      toast.error(data.error || `Gagal menghapus ${label}`);
      return;
    }
    toast.success(`${label} dihapus`);
    await loadData();
  }

  function editCategory(category: HistoryCategory) {
    setEditingCategoryId(category.id);
    setCategoryForm({
      name: category.name,
      slug: category.slug,
      description: category.description || "",
      displayOrder: category.displayOrder,
      isPublished: category.isPublished,
      isDemoData: category.isDemoData,
    });
    setCategoryFormOpen(true);
  }

  function editEntry(entry: HistoryEntry) {
    setEditingEntryId(entry.id);
    setEntryStep(1);
    setEntryForm({
      categoryId: entry.categoryId,
      title: entry.title,
      slug: entry.slug,
      year: entry.year || "",
      description: entry.description,
      imageUrl: entry.imageUrl || "",
      evidenceUrl: entry.evidenceUrl || "",
      evidenceDescription: entry.evidenceDescription || "",
      displayOrder: entry.displayOrder,
      isPublished: entry.isPublished,
      isDemoData: entry.isDemoData,
    });
    setEntryFormOpen(true);
  }

  if (loading) {
    return <p className="text-sm text-[#7B887F]">Memuat data sejarah...</p>;
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1B2921]">Manajemen Sejarah Desa</h1>
          <p className="text-sm text-[#7B887F]">
            Buat kategori seperti sejarah desa atau penemuan, lalu isi cerita dan bukti pendukungnya.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingCategoryId(null);
            setCategoryForm(EMPTY_CATEGORY);
            setCategoryFormOpen(true);
          }}
        >
          <Plus className="h-4 w-4" /> Tambah Kategori
        </Button>
      </header>

      {categoryFormOpen && (
        <form onSubmit={saveCategory} className="space-y-4 rounded-2xl border border-[#E6ECE7] bg-white p-5">
          <div className="flex items-center justify-between border-b border-[#E6ECE7] pb-3">
            <h2 className="font-bold">{editingCategoryId ? "Edit Kategori" : "Kategori Baru"}</h2>
            <button type="button" onClick={() => setCategoryFormOpen(false)} aria-label="Tutup form">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Nama Kategori</Label>
              <Input
                required
                value={categoryForm.name}
                onChange={(event) =>
                  setCategoryForm({
                    ...categoryForm,
                    name: event.target.value,
                    slug: makeSlug(event.target.value),
                  })
                }
                placeholder="Sejarah Desa"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Slug URL</Label>
              <Input
                required
                value={categoryForm.slug}
                onChange={(event) => setCategoryForm({ ...categoryForm, slug: makeSlug(event.target.value) })}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Deskripsi</Label>
            <Textarea
              value={categoryForm.description}
              onChange={(event) => setCategoryForm({ ...categoryForm, description: event.target.value })}
              rows={2}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Label className="flex items-center gap-2">
                Urutan
                <Input
                  type="number"
                  min={0}
                  className="w-24"
                  value={categoryForm.displayOrder}
                  onChange={(event) =>
                    setCategoryForm({ ...categoryForm, displayOrder: Number(event.target.value) })
                  }
                />
              </Label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={categoryForm.isPublished}
                  onChange={(event) => setCategoryForm({ ...categoryForm, isPublished: event.target.checked })}
                />
                Tampilkan publik
              </label>
              <label className="flex items-center gap-2 text-sm text-amber-800">
                <input
                  type="checkbox"
                  checked={categoryForm.isDemoData}
                  onChange={(event) => setCategoryForm({ ...categoryForm, isDemoData: event.target.checked })}
                />
                Data demo
              </label>
            </div>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />} Simpan Kategori
            </Button>
          </div>
        </form>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#1B2921]">Kategori</h2>
        {categories.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[#C7D6CB] p-6 text-sm text-[#7B887F]">
            Belum ada kategori. Tambahkan kategori pertama untuk mulai mengisi sejarah.
          </p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {categoriesPagination.pageItems.map((category) => (
              <div key={category.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#E6ECE7] bg-white p-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{category.name}</h3>
                    <Badge variant={category.isPublished ? "default" : "secondary"}>
                      {category.isPublished ? "Publik" : "Draft"}
                    </Badge>
                    {category.isDemoData && <Badge variant="warning">Demo</Badge>}
                  </div>
                  <p className="mt-1 text-xs text-[#7B887F]">
                    /sejarah/{category.slug} · {category._count?.entries ?? 0} cerita
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="outline" onClick={() => editCategory(category)} aria-label="Edit kategori">
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => removeItem(`/api/admin/history/categories/${category.id}`, "kategori beserta ceritanya")}
                    aria-label="Hapus kategori"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
            <div className="col-span-full">
              <Pagination
                page={categoriesPagination.page}
                pageCount={categoriesPagination.pageCount}
                totalItems={categories.length}
                onPageChange={categoriesPagination.setPage}
              />
            </div>
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#1B2921]">Cerita & Bukti Sejarah</h2>
            <p className="text-sm text-[#7B887F]">Tambahkan deskripsi, foto, serta tautan dokumen/foto bukti.</p>
          </div>
          <Button
            disabled={categories.length === 0}
            onClick={() => {
              setEditingEntryId(null);
              setEntryStep(1);
              setEntryForm({ ...EMPTY_ENTRY, categoryId: categories[0]?.id || "" });
              setEntryFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" /> Tambah Cerita
          </Button>
        </div>

        {entryFormOpen && (
          <form onSubmit={saveEntry} className="space-y-4 rounded-2xl border border-[#E6ECE7] bg-white p-5">
            <div className="flex items-center justify-between border-b border-[#E6ECE7] pb-3">
              <h3 className="font-bold">{editingEntryId ? "Edit Cerita" : "Cerita Baru"} · Langkah {entryStep} dari 2</h3>
              <button type="button" onClick={() => setEntryFormOpen(false)} aria-label="Tutup form">
                <X className="h-5 w-5" />
              </button>
            </div>
            {entryStep === 1 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Kategori</Label>
                <select
                  required
                  value={entryForm.categoryId}
                  onChange={(event) => setEntryForm({ ...entryForm, categoryId: event.target.value })}
                  className="h-11 w-full rounded-xl border border-[#E6ECE7] bg-white px-3 text-sm"
                >
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Judul</Label>
                <Input
                  required
                  value={entryForm.title}
                  onChange={(event) =>
                    setEntryForm({
                      ...entryForm,
                      title: event.target.value,
                      slug: makeSlug(event.target.value),
                    })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Slug URL</Label>
                <Input
                  required
                  value={entryForm.slug}
                  onChange={(event) => setEntryForm({ ...entryForm, slug: makeSlug(event.target.value) })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Tahun / Periode</Label>
                <Input
                  value={entryForm.year}
                  onChange={(event) => setEntryForm({ ...entryForm, year: event.target.value })}
                  placeholder="1948 atau Masa Kerajaan"
                />
              </div>
            </div>
            )}
            {entryStep === 2 && (
            <>
            <div className="space-y-1.5">
              <Label>Deskripsi</Label>
              <Textarea
                required
                rows={5}
                value={entryForm.description}
                onChange={(event) => setEntryForm({ ...entryForm, description: event.target.value })}
                placeholder={"Ringkasan cerita...\n\n## Lokasi dan Waktu\nKeterangan yang sudah diverifikasi..."}
              />
              <p className="text-xs text-[#7B887F]">
                Pisahkan paragraf dengan baris kosong. Gunakan <code>## Judul Bagian</code> untuk subjudul di halaman cerita.
              </p>
            </div>
            <ImageUploadField
              label="Foto Cerita (opsional)"
              value={entryForm.imageUrl}
              onChange={(url) => setEntryForm({ ...entryForm, imageUrl: url })}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <ImageUploadField
                  label="Bukti (unggah foto atau tautkan dokumen)"
                  value={entryForm.evidenceUrl}
                  onChange={(url) => setEntryForm({ ...entryForm, evidenceUrl: url })}
                />
                <p className="text-xs text-[#7B887F]">
                  Untuk arsip PDF, tempel URL dokumen pada kolom di atas.
                </p>
              </div>
              <div className="space-y-1.5">
                <Label>Keterangan Bukti</Label>
                <Input
                  value={entryForm.evidenceDescription}
                  onChange={(event) => setEntryForm({ ...entryForm, evidenceDescription: event.target.value })}
                  placeholder="Contoh: Foto artefak yang ditemukan"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={entryForm.isPublished}
                  onChange={(event) => setEntryForm({ ...entryForm, isPublished: event.target.checked })}
                />
                Tampilkan publik
              </label>
              <label className="flex items-center gap-2 text-sm text-amber-800">
                <input
                  type="checkbox"
                  checked={entryForm.isDemoData}
                  onChange={(event) => setEntryForm({ ...entryForm, isDemoData: event.target.checked })}
                />
                Tandai sebagai data demo
              </label>
            </div>
            </>
            )}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex gap-2">
                {entryStep === 2 && (
                  <Button type="button" variant="outline" onClick={() => setEntryStep(1)}>
                    Sebelumnya
                  </Button>
                )}
                <Button type="submit" disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {entryStep === 1 ? "Berikutnya" : "Simpan Cerita"}
                </Button>
              </div>
            </div>
          </form>
        )}

        {entries.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[#C7D6CB] p-6 text-sm text-[#7B887F]">
            Belum ada cerita sejarah yang ditambahkan.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {entriesPagination.pageItems.map((entry) => (
              <article key={entry.id} className="overflow-hidden rounded-2xl border border-[#E6ECE7] bg-white">
                {entry.imageUrl && <SafeImage src={entry.imageUrl} alt={entry.title} className="h-44 w-full" />}
                <div className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap gap-1">
                        <Badge variant="secondary">{entry.category.name}</Badge>
                        {entry.isDemoData && <Badge variant="warning">Demo · belum terverifikasi</Badge>}
                      </div>
                      <h3 className="mt-2 font-bold">{entry.title}</h3>
                      <p className="text-xs text-[#7B887F]">{entry.year || "Tahun tidak dicantumkan"}</p>
                    </div>
                    <Badge variant={entry.isPublished ? "default" : "secondary"}>
                      {entry.isPublished ? "Publik" : "Draft"}
                    </Badge>
                  </div>
                  <p className="line-clamp-3 text-sm text-[#7B887F]">{entry.description}</p>
                  {(entry.evidenceUrl || entry.evidenceDescription) && (
                    entry.evidenceUrl ? (
                      <a href={entry.evidenceUrl} target="_blank" rel="noreferrer" className="text-xs font-medium text-[#176B45] underline">
                        {entry.evidenceDescription || "Lihat bukti pendukung"}
                      </a>
                    ) : (
                      <p className="text-xs text-[#7B887F]">{entry.evidenceDescription}</p>
                    )
                  )}
                  <div className="flex justify-end gap-1 border-t border-[#E6ECE7] pt-3">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={async () => {
                        const response = await fetch(`/api/admin/history/entries/${entry.id}`, {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ isPublished: !entry.isPublished }),
                        });
                        if (!response.ok) {
                          toast.error("Gagal memperbarui status publikasi");
                          return;
                        }
                        toast.success(entry.isPublished ? "Cerita dijadikan draft" : "Cerita dipublikasikan");
                        await loadData();
                      }}
                      aria-label={entry.isPublished ? "Jadikan draft" : "Publikasikan"}
                    >
                      {entry.isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => editEntry(entry)} aria-label="Edit cerita">
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => removeItem(`/api/admin/history/entries/${entry.id}`, "cerita sejarah")}
                      aria-label="Hapus cerita"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </article>
            ))}
            <div className="col-span-full">
              <Pagination
                page={entriesPagination.page}
                pageCount={entriesPagination.pageCount}
                totalItems={entries.length}
                onPageChange={entriesPagination.setPage}
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
