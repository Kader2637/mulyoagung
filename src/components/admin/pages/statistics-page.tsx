"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination, usePagination } from "@/components/ui/pagination";

interface StatRow {
  id: string;
  key: string;
  label: string;
  value: number;
  unit: string | null;
  isDemoData: boolean;
}

export default function AdminStatistikPage() {
  const [items, setItems] = useState<StatRow[]>([]);
  const { page, pageCount, pageItems, setPage } = usePagination(items);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/statistics")
      .then((r) => r.json())
      .then((d) => setItems(d.statistics || []))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/statistics", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      if (!res.ok) {
        toast.error("Gagal memperbarui statistik");
        return;
      }
      const data = await res.json();
      setItems(data.statistics);
      toast.success("Statistik desa berhasil diperbarui");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 w-full">
      <div>
        <h1 className="text-2xl font-bold text-[#1B2921]">
          Statistik Singkat Desa
        </h1>
        <p className="text-sm text-[#7B887F]">
          Perbarui angka resmi penduduk, UMKM, dusun, dan fasilitas umum yang
          tampil di halaman utama.
        </p>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[#E6ECE7] bg-white p-8 text-center text-sm text-[#7B887F]">
          Memuat statistik...
        </div>
      ) : items.length === 0 ? (
        <EmptyState title="Statistik belum tersedia" description="Belum ada data statistik untuk dikelola." />
      ) : (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#E6ECE7] bg-white p-6 space-y-5"
        >
          {pageItems.map((item) => {
            const idx = items.findIndex((entry) => entry.id === item.id);
            return (
            <div
              key={item.id}
              className="grid grid-cols-1 gap-3 sm:grid-cols-12 items-end rounded-xl border border-[#E6ECE7] bg-[#F8FAF7] p-4"
            >
              <div className="sm:col-span-5 space-y-1">
                <Label>Label</Label>
                <Input
                  value={item.label}
                  onChange={(e) => {
                    const copy = [...items];
                    copy[idx] = { ...item, label: e.target.value };
                    setItems(copy);
                  }}
                />
              </div>
              <div className="sm:col-span-3 space-y-1">
                <Label>Nilai</Label>
                <Input
                  type="number"
                  min={0}
                  value={item.value}
                  onChange={(e) => {
                    const copy = [...items];
                    copy[idx] = {
                      ...item,
                      value: parseInt(e.target.value || "0", 10),
                    };
                    setItems(copy);
                  }}
                />
              </div>
              <div className="sm:col-span-2 space-y-1">
                <Label>Satuan</Label>
                <Input
                  value={item.unit || ""}
                  onChange={(e) => {
                    const copy = [...items];
                    copy[idx] = { ...item, unit: e.target.value };
                    setItems(copy);
                  }}
                />
              </div>
              <div className="sm:col-span-2 pb-2">
                <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={item.isDemoData}
                    onChange={(e) => {
                      const copy = [...items];
                      copy[idx] = { ...item, isDemoData: e.target.checked };
                      setItems(copy);
                    }}
                  />
                  Label Demo
                </label>
              </div>
            </div>
            );
          })}
          <Pagination
            page={page}
            pageCount={pageCount}
            totalItems={items.length}
            onPageChange={setPage}
          />

          <Button type="submit" disabled={saving}>
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Simpan Perubahan Statistik
          </Button>
        </form>
      )}
    </div>
  );
}
