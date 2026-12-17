"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { ImageUploadField } from "@/components/admin/image-upload-field";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";

export type UmkmProductFormData = {
  id: string;
  name: string;
  description: string;
  price: number | null;
  imageUrl: string | null;
  isAvailable: boolean;
};

export function UmkmProductForm({
  product,
}: {
  product: UmkmProductFormData | null;
}) {
  const router = useRouter();
  const [name, setName] = useState(product?.name || "");
  const [description, setDescription] = useState(product?.description || "");
  const [price, setPrice] = useState(
    product?.price === null || product?.price === undefined
      ? ""
      : String(product.price)
  );
  const [imageUrl, setImageUrl] = useState(product?.imageUrl || "");
  const [isAvailable, setIsAvailable] = useState(product?.isAvailable ?? true);
  const [saving, setSaving] = useState(false);

  async function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch(
        product
          ? `/api/account/umkm/products/${product.id}`
          : "/api/account/umkm/products",
        {
          method: product ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            description,
            price: price === "" ? null : Number(price),
            imageUrl: imageUrl || null,
            isAvailable,
          }),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal menyimpan produk");
      toast.success(product ? "Produk berhasil diperbarui" : "Produk berhasil ditambahkan");
      router.push("/umkm-panel/produk");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan produk");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Link
        href="/umkm-panel/produk"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#7B887F] hover:text-[#8A5A24]"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke produk
      </Link>

      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#8A5A24]">
          Etalase UMKM
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#1B2921]">
          {product ? "Edit Produk" : "Tambah Produk"}
        </h1>
        <p className="mt-2 text-sm text-[#7B887F]">
          Isi detail produk dan unggah foto dari perangkat Anda.
        </p>
      </header>

      <form
        onSubmit={saveProduct}
        className="space-y-6 rounded-3xl border border-[#E6ECE7] bg-white p-5 shadow-sm sm:p-8"
      >
        <div className="grid gap-8 xl:grid-cols-[minmax(0,1.1fr)_minmax(340px,0.9fr)]">
          <div className="order-last space-y-5 xl:order-first">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="product-name">Nama produk</Label>
                <Input
                  id="product-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  minLength={2}
                  maxLength={120}
                  placeholder="Contoh: Klepon gula aren"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="product-price">Harga (rupiah, opsional)</Label>
                <Input
                  id="product-price"
                  type="number"
                  min={0}
                  step={1}
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  placeholder="Contoh: 25000"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="product-description">Deskripsi produk</Label>
                <span className="text-xs text-[#89958D]">
                  {description.length}/2000
                </span>
              </div>
              <Textarea
                id="product-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                minLength={5}
                maxLength={2000}
                rows={8}
                placeholder="Ceritakan bahan, ukuran, rasa, atau keunggulan produk."
                required
              />
            </div>
            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-[#E6ECE7] bg-[#F8FAF7] p-4 text-sm text-[#34463A]">
              <input
                type="checkbox"
                checked={isAvailable}
                onChange={(event) => setIsAvailable(event.target.checked)}
                className="h-4 w-4 accent-[#8A5A24]"
              />
              <span>
                <span className="block font-semibold">Produk tersedia</span>
                <span className="mt-0.5 block text-xs text-[#7B887F]">
                  Tampilkan produk ini sebagai siap dipesan di etalase.
                </span>
              </span>
            </label>
          </div>

          <aside className="order-first space-y-3 rounded-2xl border border-[#EEE6DA] bg-[#FCFAF7] p-4 sm:p-5 xl:order-last">
            <div>
              <h2 className="text-sm font-bold text-[#1B2921]">Foto produk</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#7B887F]">
                Foto utama akan tampil di katalog dan halaman etalase usaha.
              </p>
            </div>
            <ImageUploadField
              label="Pilih gambar"
              value={imageUrl}
              onChange={setImageUrl}
              allowUrl={false}
            />
          </aside>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-[#EDF1EE] pt-5">
          <Button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#8A5A24] hover:bg-[#70471C]"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {product ? "Simpan perubahan" : "Simpan produk"}
          </Button>
          <Button asChild type="button" variant="outline" className="rounded-xl">
            <Link href="/umkm-panel/produk">Batal</Link>
          </Button>
        </div>
      </form>
    </div>
  );
}
