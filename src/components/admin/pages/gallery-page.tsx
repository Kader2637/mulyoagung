"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { SafeImage } from "@/components/ui/safe-image";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination, usePagination } from "@/components/ui/pagination";
import { FormModal } from "@/components/admin/form-modal";

interface GalleryRow {
  id: string;
  title: string;
  category: string;
  caption: string | null;
  imageUrl: string;
}

export default function AdminGaleriPage() {
  const [items, setItems] = useState<GalleryRow[]>([]);
  const { page, pageCount, pageItems, setPage } = usePagination(items);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    category: "Alam",
    caption: "",
    imageUrl: "",
  });

  async function loadData() {
    const res = await fetch("/api/admin/gallery");
    const data = await res.json();
    setItems(data.items || []);
  }

  useEffect(() => {
    fetch("/api/admin/gallery")
      .then((r) => r.json())
      .then((d) => setItems(d.items || []))
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const d = await res.json();
        toast.error(d.error || "Gagal menyimpan foto galeri");
        return;
      }
      toast.success("Foto ditambahkan ke galeri desa");
      setShowForm(false);
      setForm({ title: "", category: "Alam", caption: "", imageUrl: "" });
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus foto ini dari galeri?")) return;
    const res = await fetch(`/api/admin/gallery/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Foto dihapus");
      await loadData();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1B2921]">Galeri Foto Desa</h1>
          <p className="text-sm text-[#7B887F]">
            Kelola dokumentasi visual alam, budaya, masyarakat, infrastruktur, dan UMKM.
          </p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4" />
          Tambah Foto Galeri
        </Button>
      </div>

      {showForm && (
        <FormModal open={showForm} title="Unggah Foto Galeri" onClose={() => setShowForm(false)}>
        <form onSubmit={handleCreate} className="space-y-4 p-5">

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Judul Foto</Label>
              <Input
                required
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
                <option value="Alam">Alam</option>
                <option value="Budaya">Budaya</option>
                <option value="Masyarakat">Masyarakat</option>
                <option value="Infrastruktur">Infrastruktur</option>
                <option value="UMKM">UMKM</option>
                <option value="Kegiatan">Kegiatan Desa</option>
              </select>
            </div>
          </div>

          <ImageUploadField
            label="Foto Galeri"
            value={form.imageUrl}
            onChange={(url) => setForm({ ...form, imageUrl: url })}
          />

          <div className="space-y-1.5">
            <Label>Keterangan / Caption</Label>
            <Textarea
              rows={2}
              value={form.caption}
              onChange={(e) => setForm({ ...form, caption: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Simpan Foto
            </Button>
          </div>
        </form>
        </FormModal>
      )}

      {loading ? (
        <p className="text-sm text-[#7B887F]">Memuat galeri...</p>
      ) : items.length === 0 ? (
        <EmptyState title="Galeri masih kosong" description="Foto yang ditambahkan dan diterbitkan akan tampil di sini." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pageItems.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-2xl border border-[#E6ECE7] bg-white"
            >
              <SafeImage
                src={item.imageUrl}
                alt={item.title}
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="p-4 flex items-start justify-between gap-2">
                <div>
                  <Badge className="mb-1">{item.category}</Badge>
                  <p className="font-semibold text-sm text-[#1B2921]">{item.title}</p>
                </div>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleDelete(item.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
          <div className="col-span-full">
            <Pagination
              page={page}
              pageCount={pageCount}
              totalItems={items.length}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}
    </div>
  );
}
