"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { SafeImage } from "@/components/ui/safe-image";
import { formatDate } from "@/lib/utils";
import { Pagination, usePagination } from "@/components/ui/pagination";
import { FormModal } from "@/components/admin/form-modal";

interface NewsRow {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  imageUrl: string | null;
  isPublished: boolean;
  publishedAt: string;
}

const EMPTY_FORM = {
  title: "",
  category: "Berita Desa",
  excerpt: "",
  content: "",
  imageUrl: "",
  isPublished: true,
};

export default function AdminBeritaPage() {
  const [items, setItems] = useState<NewsRow[]>([]);
  const { page, pageCount, pageItems, setPage } = usePagination(items);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formStep, setFormStep] = useState(1);
  const [form, setForm] = useState(EMPTY_FORM);

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/news");
      const data = await res.json();
      setItems(data.news || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetch("/api/admin/news")
      .then((r) => r.json())
      .then((d) => setItems(d.news || []))
      .finally(() => setLoading(false));
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormStep(1);
    setShowForm(true);
  }

  function openEdit(row: NewsRow) {
    setEditingId(row.id);
    setForm({
      title: row.title,
      category: row.category,
      excerpt: row.excerpt,
      content: row.content,
      imageUrl: row.imageUrl || "",
      isPublished: row.isPublished,
    });
    setFormStep(1);
    setShowForm(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (formStep === 1) {
      if (form.title.trim().length < 5 || form.excerpt.trim().length < 10) {
        toast.error("Judul minimal 5 karakter dan ringkasan minimal 10 karakter.");
        return;
      }
      setFormStep(2);
      return;
    }
    if (form.content.trim().length < 20) {
      toast.error("Isi berita minimal 20 karakter.");
      return;
    }
    setSaving(true);
    try {
      const url = editingId
        ? `/api/admin/news/${editingId}`
        : "/api/admin/news";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Gagal menyimpan berita");
        return;
      }
      toast.success(
        editingId ? "Berita berhasil diperbarui" : "Berita berhasil diterbitkan"
      );
      setShowForm(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus berita ini?")) return;
    const res = await fetch(`/api/admin/news/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Berita dihapus");
      await loadData();
    } else {
      toast.error("Gagal menghapus berita");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1B2921]">
            Manajemen Berita Desa
          </h1>
          <p className="text-sm text-[#7B887F]">
            Tambah, sunting, dan publikasikan kabar serta kegiatan masyarakat.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Tulis Berita Baru
        </Button>
      </div>

      {showForm && (
        <FormModal
          open={showForm}
          title={`${editingId ? "Edit Berita" : "Tambah Berita Baru"} · Langkah ${formStep} dari 2`}
          onClose={() => setShowForm(false)}
        >
        <form onSubmit={handleSave} className="space-y-4 p-5">
          {formStep === 1 ? (
          <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Judul Berita</Label>
              <Input
                required
                minLength={5}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Kategori</Label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="flex h-11 w-full rounded-xl border border-[#E6ECE7] bg-white px-3.5 text-sm"
              >
                <option value="Berita Desa">Berita Desa</option>
                <option value="Kegiatan Masyarakat">Kegiatan Masyarakat</option>
                <option value="Pembangunan">Pembangunan</option>
                <option value="Ekonomi">Ekonomi</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Ringkasan Singkat</Label>
            <Textarea
              required
              minLength={10}
              rows={2}
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
            />
          </div>
          </>
          ) : (
          <>
          <div className="space-y-1.5">
            <Label>Isi Berita Lengkap</Label>
            <Textarea
              required
              minLength={20}
              rows={5}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
            />
          </div>

          <ImageUploadField
            label="Gambar Sampul"
            value={form.imageUrl}
            onChange={(url) => setForm({ ...form, imageUrl: url })}
          />

          <label className="inline-flex items-center gap-2 text-sm text-[#1B2921] cursor-pointer">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) =>
                setForm({ ...form, isPublished: e.target.checked })
              }
              className="rounded border-[#E6ECE7]"
            />
            Publikasikan langsung ke halaman warga
          </label>
          </>
          )}

          <div className="flex justify-end gap-2 pt-2">
            {formStep === 2 && (
              <Button type="button" variant="outline" onClick={() => setFormStep(1)}>
                Sebelumnya
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowForm(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {formStep === 1 ? "Berikutnya" : "Simpan Berita"}
            </Button>
          </div>
        </form>
        </FormModal>
      )}

      {loading ? (
        <div className="rounded-2xl border border-[#E6ECE7] bg-white p-10 text-center text-sm text-[#7B887F]">
          Memuat data berita...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-[#E6ECE7] bg-white p-10 text-center text-sm text-[#7B887F]">
          Belum ada berita. Klik &ldquo;Tulis Berita Baru&rdquo; untuk memulai.
        </div>
      ) : (
        <div className="space-y-3">
          {pageItems.map((row) => (
            <div
              key={row.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#E6ECE7] bg-white p-5"
            >
              <div className="flex min-w-0 items-center gap-4">
                <SafeImage
                  src={row.imageUrl || "/images/hero-berita.jpg"}
                  alt={row.title}
                  className="h-20 w-28 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{row.category}</Badge>
                  <Badge variant={row.isPublished ? "success" : "secondary"}>
                    {row.isPublished ? "Terbit" : "Draft"}
                  </Badge>
                  <span className="text-xs text-[#7B887F]">
                    {formatDate(row.publishedAt)}
                  </span>
                </div>
                <h3 className="font-bold text-[#1B2921]">{row.title}</h3>
                <p className="text-xs text-[#7B887F] line-clamp-1">
                  {row.excerpt}
                </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openEdit(row)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleDelete(row.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
          <Pagination
            page={page}
            pageCount={pageCount}
            totalItems={items.length}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
