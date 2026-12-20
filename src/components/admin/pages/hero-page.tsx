"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { SafeImage } from "@/components/ui/safe-image";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination, usePagination } from "@/components/ui/pagination";
import { FormModal } from "@/components/admin/form-modal";

interface HeroSlideRow {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  focalPoint: string;
  displayOrder: number;
  isPrimary: boolean;
  isActive: boolean;
}

const EMPTY_FORM = {
  title: "",
  subtitle: "",
  imageUrl: "",
  focalPoint: "center",
  displayOrder: 0,
  isPrimary: false,
  isActive: true,
};

export default function AdminHeroPage() {
  const [slides, setSlides] = useState<HeroSlideRow[]>([]);
  const { page, pageCount, pageItems, setPage } = usePagination(slides);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  async function loadData() {
    const res = await fetch("/api/admin/hero");
    const data = await res.json();
    setSlides(data.slides || []);
  }

  useEffect(() => {
    fetch("/api/admin/hero")
      .then((r) => r.json())
      .then((d) => setSlides(d.slides || []))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/admin/hero/${editingId}` : "/api/admin/hero";
      const res = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const d = await res.json();
        toast.error(d.error || "Gagal menyimpan slide");
        return;
      }
      toast.success("Slide hero berhasil disimpan");
      setShowForm(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function quickPatch(id: string, data: Partial<HeroSlideRow>) {
    const res = await fetch(`/api/admin/hero/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      toast.success("Slide diperbarui");
      await loadData();
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus slide hero ini?")) return;
    const res = await fetch(`/api/admin/hero/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Slide dihapus");
      await loadData();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1B2921]">
            Manajemen Hero Background Slideshow
          </h1>
          <p className="text-sm text-[#7B887F]">
            Atur gambar latar full-screen hero, urutan tampil, titik fokus, dan slide utama.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingId(null);
            setForm({ ...EMPTY_FORM, displayOrder: slides.length + 1 });
            setShowForm(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Tambah Slide Hero
        </Button>
      </div>

      {showForm && (
        <FormModal
          open={showForm}
          title={editingId ? "Edit Slide Hero" : "Slide Hero Baru"}
          onClose={() => setShowForm(false)}
        >
        <form onSubmit={handleSave} className="space-y-4 p-5">

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Judul Slide</Label>
              <Input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Deskripsi Singkat</Label>
              <Input
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              />
            </div>
          </div>

          <ImageUploadField
            label="Foto Background Landscape"
            value={form.imageUrl}
            onChange={(url) => setForm({ ...form, imageUrl: url })}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label>Focal Point</Label>
              <select
                value={form.focalPoint}
                onChange={(e) => setForm({ ...form, focalPoint: e.target.value })}
                className="flex h-11 w-full rounded-xl border border-[#E6ECE7] bg-white px-3.5 text-sm"
              >
                <option value="center">Tengah (Center)</option>
                <option value="top">Atas (Top)</option>
                <option value="bottom">Bawah (Bottom)</option>
                <option value="left">Kiri (Left)</option>
                <option value="right">Kanan (Right)</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Urutan</Label>
              <Input
                type="number"
                min={0}
                value={form.displayOrder}
                onChange={(e) =>
                  setForm({ ...form, displayOrder: parseInt(e.target.value || "0", 10) })
                }
              />
            </div>
            <div className="flex flex-col justify-end gap-2 pb-1">
              <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isPrimary}
                  onChange={(e) => setForm({ ...form, isPrimary: e.target.checked })}
                />
                Jadikan Gambar Utama
              </label>
              <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                Aktif di Slideshow
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Simpan Slide
            </Button>
          </div>
        </form>
        </FormModal>
      )}

      {loading ? (
        <p className="text-sm text-[#7B887F]">Memuat slide hero...</p>
      ) : slides.length === 0 ? (
        <EmptyState title="Belum ada slide hero" description="Tambahkan gambar latar agar slideshow halaman utama mulai tampil." />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {pageItems.map((s) => (
            <div
              key={s.id}
              className="overflow-hidden rounded-2xl border border-[#E6ECE7] bg-white flex flex-col"
            >
              <SafeImage
                src={s.imageUrl}
                alt={s.title}
                className="aspect-[16/9] w-full object-cover"
              />
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    {s.isPrimary && <Badge variant="success">Utama</Badge>}
                    <Badge variant={s.isActive ? "default" : "secondary"}>
                      {s.isActive ? "Aktif" : "Nonaktif"}
                    </Badge>
                    <span className="text-[11px] text-[#7B887F] ml-auto">
                      #{s.displayOrder}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-[#1B2921]">{s.title}</h3>
                  {s.subtitle && (
                    <p className="text-xs text-[#7B887F] line-clamp-2">{s.subtitle}</p>
                  )}
                </div>

                <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-[#E6ECE7]">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => quickPatch(s.id, { isPrimary: true })}
                    title="Jadikan Utama"
                  >
                    <Star className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => quickPatch(s.id, { isActive: !s.isActive })}
                    title={s.isActive ? "Nonaktifkan" : "Aktifkan"}
                  >
                    {s.isActive ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditingId(s.id);
                      setForm({
                        title: s.title,
                        subtitle: s.subtitle || "",
                        imageUrl: s.imageUrl,
                        focalPoint: s.focalPoint,
                        displayOrder: s.displayOrder,
                        isPrimary: s.isPrimary,
                        isActive: s.isActive,
                      });
                      setShowForm(true);
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(s.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
          <div className="col-span-full">
            <Pagination
              page={page}
              pageCount={pageCount}
              totalItems={slides.length}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}
    </div>
  );
}
