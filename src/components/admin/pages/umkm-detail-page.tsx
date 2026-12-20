"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, MapPin, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SafeImage } from "@/components/ui/safe-image";
import { formatDate } from "@/lib/utils";

interface UmkmProduct {
  id: string;
  name: string;
  description: string;
  price: number | null;
  imageUrl: string | null;
  isAvailable: boolean;
  createdAt: string;
}

interface UmkmDetail {
  id: string;
  name: string;
  ownerName: string;
  description: string;
  products: string | null;
  priceRange: string | null;
  location: string;
  whatsapp: string;
  imageUrl: string | null;
  isFeatured: boolean;
  isActive: boolean;
  category: { name: string };
  catalogItems: UmkmProduct[];
}

export function UmkmDetailPage({ umkmId }: { umkmId: string }) {
  const [umkm, setUmkm] = useState<UmkmDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/admin/umkm/${umkmId}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Gagal memuat detail UMKM");
        setUmkm(data.umkm);
      })
      .catch((error: unknown) =>
        toast.error(error instanceof Error ? error.message : "Gagal memuat detail UMKM")
      )
      .finally(() => setLoading(false));
  }, [umkmId]);

  if (loading) {
    return <p className="text-sm text-[#7B887F]">Memuat detail UMKM...</p>;
  }

  if (!umkm) {
    return (
      <EmptyState
        title="UMKM tidak ditemukan"
        description="Data usaha mungkin sudah dihapus atau tautannya tidak valid."
      />
    );
  }

  return (
    <div className="space-y-6">
      <Button asChild variant="outline">
        <Link href="/superadmin/umkm">
          <ArrowLeft className="h-4 w-4" /> Kembali ke Manajemen UMKM
        </Link>
      </Button>

      <header className="border-b border-[#E6ECE7] pb-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{umkm.category.name}</Badge>
          {umkm.isFeatured && <Badge variant="success">Unggulan</Badge>}
          <Badge variant={umkm.isActive ? "success" : "destructive"}>
            {umkm.isActive ? "Aktif" : "Nonaktif"}
          </Badge>
        </div>
        <h1 className="mt-2 text-2xl font-bold text-[#1B2921]">{umkm.name}</h1>
        <p className="mt-1 text-sm text-[#7B887F]">Pemilik: {umkm.ownerName}</p>
      </header>

      <section className="grid gap-6 rounded-2xl border border-[#E6ECE7] bg-white p-5 lg:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.2fr)]">
        <SafeImage
          src={umkm.imageUrl || "/images/umkm-kopi.jpg"}
          alt={umkm.name}
          className="aspect-[4/3] w-full rounded-xl object-cover"
        />
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#7B887F]">Lokasi</p>
              <p className="mt-1 flex items-start gap-2 text-sm text-[#263B2E]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#176B45]" />
                {umkm.location}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#7B887F]">WhatsApp</p>
              <a
                href={`https://wa.me/${umkm.whatsapp.replace(/\D/g, "")}`}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-flex items-center gap-2 text-sm font-medium text-[#176B45] hover:underline"
              >
                <Phone className="h-4 w-4" />
                {umkm.whatsapp}
              </a>
            </div>
            {umkm.priceRange && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#7B887F]">Kisaran Harga</p>
                <p className="mt-1 text-sm text-[#263B2E]">{umkm.priceRange}</p>
              </div>
            )}
            {umkm.products && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#7B887F]">Produk Unggulan</p>
                <p className="mt-1 text-sm text-[#263B2E]">{umkm.products}</p>
              </div>
            )}
          </div>
          <div className="border-t border-[#E6ECE7] pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#7B887F]">Tentang Usaha</p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#46564C]">
              {umkm.description}
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-bold text-[#1B2921]">Katalog Produk</h2>
          <p className="text-sm text-[#7B887F]">
            Produk yang dikelola oleh pemilik akun UMKM. {umkm.catalogItems.length} produk terdaftar.
          </p>
        </div>
        {umkm.catalogItems.length === 0 ? (
          <EmptyState
            title="Belum ada produk"
            description="Produk akan muncul di sini setelah pemilik UMKM menambahkannya."
          />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#E6ECE7] bg-white">
            <table className="w-full min-w-[720px] border-collapse text-sm">
              <thead className="bg-[#F8FAF7] text-left text-xs uppercase tracking-wide text-[#68766D]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Produk</th>
                  <th className="px-4 py-3 font-semibold">Deskripsi</th>
                  <th className="px-4 py-3 font-semibold">Harga</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Dibuat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6ECE7]">
                {umkm.catalogItems.map((product) => (
                  <tr key={product.id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <SafeImage
                          src={product.imageUrl || undefined}
                          alt={product.name}
                          className="h-12 w-12 shrink-0 rounded-lg object-cover"
                          fallbackLabel="Produk"
                        />
                        <span className="font-semibold text-[#1B2921]">{product.name}</span>
                      </div>
                    </td>
                    <td className="max-w-sm px-4 py-3 text-[#68766D]">
                      <p className="line-clamp-2">{product.description}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-[#263B2E]">
                      {product.price === null
                        ? "Belum ditentukan"
                        : `Rp${product.price.toLocaleString("id-ID")}`}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={product.isAvailable ? "success" : "secondary"}>
                        {product.isAvailable ? "Tersedia" : "Tidak tersedia"}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-[#68766D]">
                      {formatDate(product.createdAt, true)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
