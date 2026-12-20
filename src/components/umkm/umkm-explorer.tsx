"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { MapPin, Phone, Search, Store } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SafeImage } from "@/components/ui/safe-image";
import { formatWhatsAppLink } from "@/lib/utils";
import { Pagination, usePagination } from "@/components/ui/pagination";

interface UmkmItem {
  id: string;
  name: string;
  slug: string;
  ownerName: string;
  description: string;
  priceRange: string | null;
  location: string;
  whatsapp: string;
  imageUrl: string | null;
  catalogItems: Array<{ id: string; name: string; price: number | null }>;
  category: { id: string; name: string; slug: string };
}

export function UmkmExplorer({
  umkms,
  categories,
  villageName = "Desa Mulyo Agung",
}: {
  umkms: UmkmItem[];
  categories: { id: string; name: string; slug: string }[];
  villageName?: string;
}) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  const filtered = useMemo(() => {
    return umkms.filter((u) => {
      const matchCat =
        selectedCategory === "ALL" || u.category.id === selectedCategory;
      const q = search.toLowerCase().trim();
      const matchSearch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.description.toLowerCase().includes(q) ||
        u.location.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [umkms, search, selectedCategory]);
  const pagination = usePagination(filtered);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7B887F]" />
          <Input
            placeholder="Cari produk, nama usaha, atau dusun..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("ALL")}
            style={
              selectedCategory === "ALL"
                ? {
                    backgroundColor: "#176B45",
                    color: "#FFFFFF",
                    borderColor: "#176B45",
                  }
                : undefined
            }
            className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all duration-200 cursor-pointer active:scale-95 ${
              selectedCategory === "ALL"
                ? "bg-[#176B45] text-white border-[#176B45] shadow-xs"
                : "bg-white border-[#E6ECE7] text-[#1B2921] hover:bg-[#EAF5EF] hover:text-[#176B45]"
            }`}
          >
            Semua ({umkms.length})
          </button>
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                style={
                  isActive
                    ? {
                        backgroundColor: "#176B45",
                        color: "#FFFFFF",
                        borderColor: "#176B45",
                      }
                    : undefined
                }
                className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all duration-200 cursor-pointer active:scale-95 ${
                  isActive
                    ? "bg-[#176B45] text-white border-[#176B45] shadow-xs"
                    : "bg-white border-[#E6ECE7] text-[#1B2921] hover:bg-[#EAF5EF] hover:text-[#176B45]"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E6ECE7] bg-white p-12 text-center space-y-2">
          <Store className="h-8 w-8 text-[#7B887F] mx-auto" />
          <p className="text-sm font-medium text-[#1B2921]">
            Belum ada UMKM yang cocok
          </p>
          <p className="text-xs text-[#7B887F]">
            Coba ubah kata kunci pencarian atau pilih kategori lain.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {pagination.pageItems.map((item) => (
            <div
              key={item.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#E6ECE7] bg-white transition-all hover:border-[#176B45]/40 hover:shadow-md"
            >
              <Link
                href={`/umkm/${item.slug}`}
                className="block aspect-[16/10] w-full overflow-hidden bg-[#EAF5EF]"
              >
                <SafeImage
                  src={item.imageUrl}
                  alt={item.name}
                  className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                  fallbackLabel={item.name}
                />
              </Link>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <Badge>{item.category.name}</Badge>
                  {item.priceRange && (
                    <span className="text-xs font-medium text-[#176B45]">
                      {item.priceRange}
                    </span>
                  )}
                </div>

                <Link
                  href={`/umkm/${item.slug}`}
                  className="text-lg font-bold text-[#1B2921] hover:text-[#176B45]"
                >
                  {item.name}
                </Link>
                <p className="mt-1.5 text-sm text-[#7B887F] line-clamp-2 flex-1">
                  {item.description}
                </p>
                {item.catalogItems.length > 0 && (
                  <div className="mt-3 rounded-xl bg-[#F8FAF7] p-3">
                    <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-[#176B45]">
                      Produk tersedia
                    </p>
                    <ul className="space-y-1.5">
                      {item.catalogItems.slice(0, 2).map((product) => (
                        <li
                          key={product.id}
                          className="flex items-start justify-between gap-2 text-xs"
                        >
                          <span className="line-clamp-1 text-[#58665D]">
                            {product.name}
                          </span>
                          {product.price !== null && (
                            <span className="shrink-0 font-semibold text-[#176B45]">
                              {new Intl.NumberFormat("id-ID", {
                                style: "currency",
                                currency: "IDR",
                                maximumFractionDigits: 0,
                              }).format(product.price)}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-4 pt-4 border-t border-[#E6ECE7] flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1 text-xs text-[#7B887F] truncate">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#176B45]" />
                    <span className="truncate">{item.location}</span>
                  </span>
                  <a
                    href={formatWhatsAppLink(
                      item.whatsapp,
                      `Halo ${item.name}, saya tertarik dengan produk Anda di ${villageName}.`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#176B45] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#135838] transition-colors shrink-0"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    Hubungi WA
                  </a>
                </div>
              </div>
            </div>
          ))}
          <div className="col-span-full">
            <Pagination
              page={pagination.page}
              pageCount={pagination.pageCount}
              totalItems={filtered.length}
              onPageChange={pagination.setPage}
            />
          </div>
        </div>
      )}
    </div>
  );
}
