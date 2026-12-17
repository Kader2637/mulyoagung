"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowUpRight,
  CircleCheck,
  CircleX,
  Loader2,
  Package,
  Plus,
  Store,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SafeImage } from "@/components/ui/safe-image";

type Product = {
  id: string;
  name: string;
  description: string;
  price: number | null;
  imageUrl: string | null;
  isAvailable: boolean;
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

export function UmkmProductsEditor() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [businessMissing, setBusinessMissing] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/account/umkm/products");
      const data = await response.json();
      if (response.status === 404) {
        setBusinessMissing(true);
        return;
      }
      if (!response.ok) throw new Error(data.error || "Gagal memuat produk");
      setBusinessMissing(false);
      setProducts(data.products);
    } catch (loadError) {
      const message =
        loadError instanceof Error ? loadError.message : "Gagal memuat produk";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function loadInitialProducts() {
      try {
        const response = await fetch("/api/account/umkm/products");
        const data = await response.json();
        if (response.status === 404) {
          if (active) setBusinessMissing(true);
          return;
        }
        if (!response.ok) throw new Error(data.error || "Gagal memuat produk");
        if (active) {
          setBusinessMissing(false);
          setProducts(data.products);
        }
      } catch (loadError) {
        if (active) {
          const message =
            loadError instanceof Error ? loadError.message : "Gagal memuat produk";
          setError(message);
          toast.error(message);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadInitialProducts();
    return () => {
      active = false;
    };
  }, []);

  async function deleteProduct(product: Product) {
    if (!window.confirm(`Hapus produk "${product.name}"?`)) return;
    setDeletingId(product.id);
    try {
      const response = await fetch(`/api/account/umkm/products/${product.id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal menghapus produk");
      setProducts((current) => current.filter((item) => item.id !== product.id));
      toast.success("Produk berhasil dihapus");
    } catch (deleteError) {
      toast.error(
        deleteError instanceof Error ? deleteError.message : "Gagal menghapus produk"
      );
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-2xl border border-[#E6ECE7] bg-white p-10 text-sm text-[#7B887F]">
        <Loader2 className="h-4 w-4 animate-spin" />
        Memuat katalog produk…
      </div>
    );
  }

  if (businessMissing) {
    return (
      <div className="rounded-2xl border border-dashed border-[#D5E0D7] bg-white p-8 text-center">
        <Package className="mx-auto h-8 w-8 text-[#8A5A24]" />
        <h1 className="mt-4 font-bold text-[#1B2921]">Profil usaha belum ditautkan</h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#7B887F]">
          Minta Super Admin menautkan akun ini ke data UMKM sebelum mengelola produk.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <header className="relative isolate overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#322719] via-[#60401F] to-[#8A5A24] px-6 py-7 text-white shadow-[0_18px_45px_-30px_rgba(74,49,22,0.65)] sm:px-8 sm:py-9">
        <div className="pointer-events-none absolute -right-10 -top-20 -z-10 h-64 w-64 rounded-full border-[36px] border-white/[0.06]" />
        <div className="pointer-events-none absolute -bottom-28 right-24 -z-10 h-56 w-56 rounded-full bg-[#E4B875]/10 blur-2xl" />
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-[#F7E8D0]">
              <Store className="h-3.5 w-3.5" />
              Etalase UMKM
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Produk Saya
            </h1>
            <p className="mt-2 max-w-lg text-sm leading-6 text-white/75 sm:text-base">
              Kelola katalog produk yang tampil untuk pelanggan di etalase usaha Anda.
            </p>
          </div>
          <Button
            asChild
            className="h-11 shrink-0 rounded-xl bg-white px-5 font-semibold text-[#60401F] shadow-sm hover:bg-[#FFF8EF] hover:text-[#4B321A]"
          >
            <Link href="/umkm-panel/produk/tambah">
              <Plus className="h-4 w-4" />
              Tambah produk
            </Link>
          </Button>
        </div>
      </header>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <span>{error}</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadProducts()}
          >
            Coba lagi
          </Button>
        </div>
      )}

      <section aria-label="Ringkasan katalog" className="grid gap-3 sm:grid-cols-3">
        {[
          {
            label: "Total produk",
            value: products.length,
            tone: "text-[#1B2921]",
            icon: Package,
            iconTone: "bg-[#F6EEE3] text-[#8A5A24]",
          },
          {
            label: "Tersedia",
            value: products.filter((product) => product.isAvailable).length,
            tone: "text-emerald-700",
            icon: CircleCheck,
            iconTone: "bg-emerald-50 text-emerald-700",
          },
          {
            label: "Tidak tersedia",
            value: products.filter((product) => !product.isAvailable).length,
            tone: "text-amber-700",
            icon: CircleX,
            iconTone: "bg-amber-50 text-amber-700",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="flex items-center gap-4 rounded-2xl border border-[#E6ECE7] bg-white px-4 py-4 shadow-[0_8px_24px_-22px_rgba(27,41,33,0.4)] sm:px-5"
          >
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.iconTone}`}>
              <item.icon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-medium text-[#7B887F]">{item.label}</p>
              <p className={`mt-0.5 text-2xl font-bold leading-none ${item.tone}`}>
                {item.value}
              </p>
            </div>
          </div>
        ))}
      </section>

      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D5E0D7] bg-white px-6 py-12 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F6EEE3] text-[#8A5A24]">
            <Package className="h-6 w-6" />
          </span>
          <h2 className="mt-4 font-bold text-[#1B2921]">Belum ada produk</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#7B887F]">
            Produk yang Anda tambahkan akan ditampilkan di halaman etalase UMKM.
          </p>
          <Button
            asChild
            className="mt-5 rounded-xl bg-[#8A5A24] hover:bg-[#70471C]"
          >
            <Link href="/umkm-panel/produk/tambah">
              <Plus className="h-4 w-4" />
              Tambahkan produk pertama
            </Link>
          </Button>
        </div>
      ) : (
        <section
          aria-label="Daftar produk"
          className="grid items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
        >
          {products.map((product) => (
            <article
              key={product.id}
              className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-[#E6ECE7] bg-white shadow-[0_12px_36px_-30px_rgba(27,41,33,0.5)] transition duration-200 hover:-translate-y-1 hover:border-[#D8C6AD] hover:shadow-[0_24px_48px_-32px_rgba(74,49,22,0.4)]"
            >
              <div className="relative overflow-hidden bg-[#F5F2EC]">
                <SafeImage
                  src={product.imageUrl}
                  alt={product.name}
                  className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]"
                  fallbackLabel={product.name}
                />
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/25 to-transparent" />
                <Badge
                  variant={product.isAvailable ? "success" : "secondary"}
                  className="absolute right-4 top-4 border border-white/80 px-3 py-1 shadow-sm"
                >
                  {product.isAvailable ? "Tersedia" : "Tidak tersedia"}
                </Badge>
                <span className="absolute bottom-4 left-4 rounded-lg bg-black/45 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                  Katalog produk
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-bold tracking-tight text-[#1B2921] sm:text-xl">
                    {product.name}
                  </h2>
                  <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-[#718078]">
                    {product.description || "Belum ada deskripsi produk."}
                  </p>
                </div>
                <div className="mt-5 flex items-end justify-between gap-3 border-t border-[#EDF1EE] pt-4">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#97A19A]">
                      Harga produk
                    </p>
                    <p className="mt-1 truncate text-base font-bold text-[#80501F] sm:text-lg">
                      {product.price === null ? "Hubungi penjual" : formatPrice(product.price)}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                  <Button
                    asChild
                    variant="outline"
                    size="default"
                    className="h-10 rounded-xl px-3 text-xs sm:px-4"
                  >
                    <Link href={`/umkm-panel/produk/${product.id}/edit`}>
                      <ArrowUpRight className="h-4 w-4" />
                      Edit
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => void deleteProduct(product)}
                    disabled={deletingId === product.id}
                    className="h-10 w-10 rounded-xl border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
                    aria-label={`Hapus ${product.name}`}
                  >
                    {deletingId === product.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  </Button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
