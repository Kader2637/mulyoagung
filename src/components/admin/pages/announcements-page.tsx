"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/utils";
import { Pagination, usePagination } from "@/components/ui/pagination";
import { FormModal } from "@/components/admin/form-modal";

interface AnnouncementRow {
  id: string;
  title: string;
  category: string;
  priority: "NORMAL" | "PENTING" | "MENDESAK";
  content: string;
  isPublished: boolean;
  publishedAt: string;
}

const EMPTY_FORM = {
  title: "",
  category: "Pemerintahan",
  priority: "NORMAL" as "NORMAL" | "PENTING" | "MENDESAK",
  content: "",
  isPublished: true,
};

export default function AdminPengumumanPage() {
  const [items, setItems] = useState<AnnouncementRow[]>([]);
  const { page, pageCount, pageItems, setPage } = usePagination(items);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/announcements");
      const data = await res.json();
      setItems(data.announcements || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetch("/api/admin/announcements")
      .then((r) => r.json())
      .then((d) => setItems(d.announcements || []))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId
        ? `/api/admin/announcements/${editingId}`
        : "/api/admin/announcements";
      const res = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Gagal menyimpan pengumuman");
        return;
      }
      toast.success("Pengumuman berhasil disimpan");
      setShowForm(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus pengumuman ini?")) return;
    const res = await fetch(`/api/admin/announcements/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("Pengumuman dihapus");
      await loadData();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1B2921]">
            Pengumuman Pemerintah Desa
          </h1>
          <p className="text-sm text-[#7B887F]">
            Kelola pengumuman resmi dan pemberitahuan penting bagi masyarakat.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingId(null);
            setForm(EMPTY_FORM);
            setShowForm(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Buat Pengumuman
        </Button>
      </div>

      {showForm && (
        <FormModal
          open={showForm}
          title={editingId ? "Edit Pengumuman" : "Pengumuman Baru"}
          onClose={() => setShowForm(false)}
        >
        <form onSubmit={handleSave} className="space-y-4 p-5">

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-1 space-y-1.5">
              <Label>Kategori</Label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="flex h-11 w-full rounded-xl border border-[#E6ECE7] bg-white px-3.5 text-sm"
              >
                <option value="Pemerintahan">Pemerintahan</option>
                <option value="Layanan">Layanan</option>
                <option value="Kegiatan">Kegiatan</option>
                <option value="Darurat">Darurat</option>
              </select>
            </div>
            <div className="sm:col-span-1 space-y-1.5">
              <Label>Prioritas</Label>
              <select
                value={form.priority}
                onChange={(e) =>
                  setForm({
                    ...form,
                    priority: e.target.value as "NORMAL" | "PENTING" | "MENDESAK",
                  })
                }
                className="flex h-11 w-full rounded-xl border border-[#E6ECE7] bg-white px-3.5 text-sm"
              >
                <option value="NORMAL">Normal</option>
                <option value="PENTING">Penting</option>
                <option value="MENDESAK">Mendesak</option>
              </select>
            </div>
            <div className="sm:col-span-1 flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-sm text-[#1B2921] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) =>
                    setForm({ ...form, isPublished: e.target.checked })
                  }
                />
                Terbitkan
              </label>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Judul Pengumuman</Label>
            <Input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Isi Pengumuman</Label>
            <Textarea
              required
              rows={4}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowForm(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Simpan
            </Button>
          </div>
        </form>
        </FormModal>
      )}

      {loading ? (
        <div className="rounded-2xl border border-[#E6ECE7] bg-white p-10 text-center text-sm text-[#7B887F]">
          Memuat pengumuman...
        </div>
      ) : items.length === 0 ? (
        <EmptyState title="Belum ada pengumuman" description="Pengumuman yang dibuat akan muncul di menu ini." />
      ) : (
        <div className="space-y-3">
          {pageItems.map((row) => (
            <div
              key={row.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#E6ECE7] bg-white p-5"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge
                    variant={
                      row.priority === "MENDESAK"
                        ? "destructive"
                        : row.priority === "PENTING"
                        ? "warning"
                        : "secondary"
                    }
                  >
                    {row.priority}
                  </Badge>
                  <span className="text-xs text-[#7B887F]">{row.category}</span>
                  <span className="text-xs text-[#7B887F]">
                    • {formatDate(row.publishedAt)}
                  </span>
                </div>
                <h3 className="font-bold text-[#1B2921]">{row.title}</h3>
                <p className="text-xs text-[#7B887F] line-clamp-2">
                  {row.content}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditingId(row.id);
                    setForm({
                      title: row.title,
                      category: row.category,
                      priority: row.priority,
                      content: row.content,
                      isPublished: row.isPublished,
                    });
                    setShowForm(true);
                  }}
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
