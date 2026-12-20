"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Compass, MapPin, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SafeImage } from "@/components/ui/safe-image";
import { Pagination, usePagination } from "@/components/ui/pagination";

interface PotentialItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  description: string;
  location: string | null;
  imageUrl: string | null;
}

export function PotentialsExplorer({
  potentials,
}: {
  potentials: PotentialItem[];
}) {
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState("ALL");

  const categories = useMemo(() => {
    const set = new Set(potentials.map((p) => p.category));
    return ["ALL", ...Array.from(set)];
  }, [potentials]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return potentials.filter((p) => {
      const matchCat = selectedCat === "ALL" || p.category === selectedCat;
      const matchSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        (p.location && p.location.toLowerCase().includes(q));
      return matchCat && matchSearch;
    });
  }, [potentials, search, selectedCat]);

  const pagination = usePagination(filtered);
  const lead = pagination.pageItems[0];
  const rest = pagination.pageItems.slice(1);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7B887F]" />
          <Input
            placeholder="Cari potensi pertanian, wisata, budaya..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const isActive = selectedCat === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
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
                {cat === "ALL" ? `Semua (${potentials.length})` : cat}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-[#E6ECE7] bg-white p-12 text-center text-sm text-[#7B887F]">
          Tidak ada potensi desa yang cocok dengan pencarian Anda.
        </div>
      ) : (
        <div className="space-y-8">
          {/* Featured Potential */}
          {lead && (
            <Link
              href={`/potensi/${lead.slug}`}
              className="group grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-3xl border border-[#E6ECE7] bg-white transition-all hover:border-[#176B45]/40 hover:shadow-md"
            >
              <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto overflow-hidden bg-[#EAF5EF]">
                <SafeImage
                  src={lead.imageUrl || "/images/hero-village.jpg"}
                  alt={lead.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  fallbackLabel={lead.category}
                />
              </div>
              <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-center space-y-4">
                <div className="flex items-center gap-2">
                  <Badge>{lead.category}</Badge>
                  {lead.location && (
                    <span className="inline-flex items-center gap-1 text-xs text-[#7B887F]">
                      <MapPin className="h-3.5 w-3.5 text-[#176B45]" />
                      {lead.location}
                    </span>
                  )}
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#1B2921] group-hover:text-[#176B45] transition-colors">
                  {lead.title}
                </h2>
                <p className="text-sm sm:text-base text-[#7B887F] leading-relaxed">
                  {lead.summary}
                </p>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#176B45] pt-1">
                  Lihat Detail Potensi
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          )}

          {/* Supporting Potentials Grid */}
          {rest.length > 0 && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((item) => (
                <Link
                  key={item.id}
                  href={`/potensi/${item.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#E6ECE7] bg-white transition-all hover:-translate-y-0.5 hover:border-[#176B45]/40 hover:shadow-md"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#EAF5EF]">
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      fallbackLabel={item.category}
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="secondary">{item.category}</Badge>
                      <Compass className="h-4 w-4 text-[#176B45]" />
                    </div>
                    <h3 className="text-lg font-bold text-[#1B2921] group-hover:text-[#176B45] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#7B887F] line-clamp-3 flex-1">
                      {item.summary}
                    </p>
                    <div className="pt-2 border-t border-[#E6ECE7] flex items-center justify-between text-xs">
                      <span className="text-[#7B887F] truncate">
                        {item.location || "Wilayah Desa"}
                      </span>
                      <span className="font-semibold text-[#176B45] inline-flex items-center gap-1 shrink-0">
                        Detail
                        <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
          <Pagination
            page={pagination.page}
            pageCount={pagination.pageCount}
            totalItems={filtered.length}
            onPageChange={pagination.setPage}
          />
        </div>
      )}
    </div>
  );
}
