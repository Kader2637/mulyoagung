"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ImagePlus, Loader2, Upload, X } from "lucide-react";
import { Input, Label } from "@/components/ui/input";
import { SafeImage } from "@/components/ui/safe-image";

const MAX_FILE_SIZE = 25 * 1024 * 1024;

export function ImageUploadField({
  label = "Foto / Gambar",
  value,
  onChange,
  allowUrl = true,
}: {
  label?: string;
  value: string;
  onChange: (url: string) => void;
  allowUrl?: boolean;
}) {
  const [uploading, setUploading] = useState(false);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.currentTarget.value = "";
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) {
      toast.error("Ukuran gambar sebelum kompresi maksimal 25 MB");
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Gagal mengunggah gambar");
        return;
      }
      onChange(data.url);
      toast.success("Gambar berhasil diunggah");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal mengunggah gambar");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {allowUrl ? (
        <div className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              placeholder="/images/... atau unggah file"
              value={value}
              onChange={(e) => onChange(e.target.value)}
            />
            <label className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E6ECE7] bg-[#F8FAF7] px-4 text-xs font-semibold text-[#176B45] hover:bg-[#EAF5EF]">
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              Unggah
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleFile}
                disabled={uploading}
              />
            </label>
            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-red-200 bg-red-50 px-3 text-red-600 hover:bg-red-100"
                aria-label="Hapus gambar"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="overflow-hidden rounded-xl border border-[#E6ECE7] bg-[#F8FAF7]">
            <SafeImage
              key={value}
              src={value || undefined}
              alt={`Pratinjau ${label}`}
              className="aspect-[16/9] w-full object-cover"
              fallbackLabel={value ? undefined : "Pratinjau gambar"}
            />
          </div>
          <p className="text-xs text-[#7B887F]">
            Gambar dikompres dan dikonversi ke WebP di server (maks. 1920 px, 4 MB hasil).
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#E6ECE7] bg-[#F8FAF7]">
            {value ? (
              <>
                <SafeImage
                  key={value}
                  src={value}
                  alt="Pratinjau gambar"
                  className="h-full w-full object-cover"
                  fallbackLabel="Gambar produk"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-gradient-to-t from-black/70 to-transparent p-4 pt-12">
                  <span className="truncate text-sm font-medium text-white">
                    Foto produk
                  </span>
                  <div className="flex shrink-0 gap-2">
                    <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg bg-white px-3 text-xs font-semibold text-[#34463A] shadow-sm hover:bg-[#F3F7F4]">
                      {uploading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                      Ganti foto
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={handleFile}
                        disabled={uploading}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => onChange("")}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white text-red-600 shadow-sm hover:bg-red-50"
                      aria-label="Hapus gambar"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F2E9DC] text-[#8A5A24]">
                  <ImagePlus className="h-7 w-7" />
                </span>
                <p className="mt-4 text-sm font-semibold text-[#34463A]">
                  Tambahkan foto produk
                </p>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#7B887F]">
                  Gunakan foto yang jelas agar produk tampil menarik di etalase.
                </p>
                <label className="mt-4 inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-[#8A5A24] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#70471C]">
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  {uploading ? "Mengunggah…" : "Pilih foto"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleFile}
                    disabled={uploading}
                  />
                </label>
              </div>
            )}
          </div>
          <p className="text-xs text-[#7B887F]">
            JPG, PNG, atau WEBP · Maksimal 25 MB sebelum kompresi
          </p>
        </div>
      )}
    </div>
  );
}
