"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  FileCheck2,
  Landmark,
  Search,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { SafeImage } from "@/components/ui/safe-image";
import { Pagination, usePagination } from "@/components/ui/pagination";

interface HistoryEntry {
  id: string;
  title: string;
  slug: string;
  year: string | null;
  description: string;
  imageUrl: string | null;
  evidenceUrl: string | null;
  evidenceDescription: string | null;
  isDemoData: boolean;
}

interface HistoryCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  entries: HistoryEntry[];
}

interface Story extends HistoryEntry {
  category: Pick<HistoryCategory, "name" | "slug">;
}

export function HistoryExplorer({
  categories,
}: {
  categories: HistoryCategory[];
}) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  const stories = useMemo<Story[]>(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    return categories
      .filter(
        (category) =>
          selectedCategory === "ALL" || category.id === selectedCategory
      )
      .flatMap((category) =>
        category.entries
          .filter((entry) => {
            if (!query) return true;
            return [
              entry.title,
              entry.year || "",
              entry.description,
              category.name,
            ].some((value) => value.toLocaleLowerCase("id-ID").includes(query));
          })
          .map((entry) => ({
            ...entry,
            category: { name: category.name, slug: category.slug },
          }))
      );
  }, [categories, search, selectedCategory]);

  const pagination = usePagination(stories);
  const leadStory = pagination.pageItems[0];
  const remainingStories = pagination.pageItems.slice(1);

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-[#E6ECE7] bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B887F]" />
            <Input
              aria-label="Cari arsip sejarah"
              placeholder="Cari kisah, kategori, atau tahun..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-11 rounded-xl bg-[#F8FAF7] pl-10"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedCategory("ALL")}
              aria-pressed={selectedCategory === "ALL"}
              className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
                selectedCategory === "ALL"
                  ? "border-[#176B45] bg-[#176B45] text-white shadow-sm"
                  : "border-[#E6ECE7] bg-white text-[#58665D] hover:border-[#176B45]/40 hover:text-[#176B45]"
              }`}
            >
              Semua arsip
            </button>
            {categories.map((category) => {
              const isSelected = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setSelectedCategory(category.id)}
                  aria-pressed={isSelected}
                  className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
                    isSelected
                      ? "border-[#176B45] bg-[#176B45] text-white shadow-sm"
                      : "border-[#E6ECE7] bg-white text-[#58665D] hover:border-[#176B45]/40 hover:text-[#176B45]"
                  }`}
                >
                  {category.name}
                </button>
              );
            })}
          </div>
        </div>
        <p className="mt-4 text-xs text-[#7B887F]" aria-live="polite">
          Menampilkan {stories.length} {stories.length === 1 ? "cerita" : "cerita"}
          {selectedCategory !== "ALL" &&
            ` dalam ${categories.find((category) => category.id === selectedCategory)?.name}`}
        </p>
      </section>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <section className="space-y-5 lg:col-span-8">
          <div className="flex items-center gap-2 border-b border-[#E6ECE7] pb-3">
            <BookOpen className="h-5 w-5 text-[#176B45]" />
            <h2 className="text-lg font-bold text-[#1B2921]">
              Arsip Cerita Desa
            </h2>
          </div>

          {!leadStory ? (
            <div className="rounded-3xl border border-dashed border-[#C7D6CB] bg-white p-10 text-center">
              <Search className="mx-auto h-8 w-8 text-[#176B45]/60" />
              <h3 className="mt-3 font-bold text-[#1B2921]">
                Tidak ada cerita yang cocok
              </h3>
              <p className="mt-1 text-sm text-[#7B887F]">
                Coba kata kunci lain atau pilih semua arsip.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("ALL");
                }}
                className="mt-4 text-sm font-semibold text-[#176B45] hover:underline"
              >
                Hapus filter
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <StoryCard story={leadStory} featured />
              {remainingStories.length > 0 && (
                <div className="divide-y divide-[#E6ECE7] overflow-hidden rounded-3xl border border-[#E6ECE7] bg-white">
                  {remainingStories.map((story) => (
                    <StoryCard key={story.id} story={story} />
                  ))}
                </div>
              )}
            </div>
          )}
          <Pagination
            page={pagination.page}
            pageCount={pagination.pageCount}
            totalItems={stories.length}
            onPageChange={pagination.setPage}
          />
        </section>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-4">
          <div className="space-y-4 rounded-3xl border border-[#E6ECE7] bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2 border-b border-[#E6ECE7] pb-3">
              <Landmark className="h-4 w-4 text-[#176B45]" />
              <h2 className="font-bold text-[#1B2921]">Jelajahi Kategori</h2>
            </div>
            {categories.length === 0 ? (
              <p className="text-sm text-[#7B887F]">
                Kategori sejarah belum tersedia.
              </p>
            ) : (
              <div className="space-y-2">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(category.id);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="group flex w-full items-center justify-between gap-3 rounded-2xl bg-[#F8FAF7] p-3.5 text-left transition-colors hover:bg-[#EAF5EF]"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-[#1B2921] group-hover:text-[#176B45]">
                        {category.name}
                      </span>
                      <span className="mt-0.5 block text-xs text-[#7B887F]">
                        {category.entries.length} cerita
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#176B45] transition-transform group-hover:translate-x-1" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3 rounded-3xl bg-[#0B1E14] p-6 text-white">
            <FileCheck2 className="h-5 w-5 text-emerald-300" />
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Catatan Arsip
            </p>
            <h3 className="font-bold">Cerita dan bukti disajikan terpisah</h3>
            <p className="text-xs leading-relaxed text-emerald-100/80">
              Foto ilustrasi bukan bukti sejarah. Periksa keterangan sumber
              pada setiap cerita sebelum mengutipnya sebagai fakta.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function StoryCard({
  story,
  featured = false,
}: {
  story: Story;
  featured?: boolean;
}) {
  const href = `/sejarah/${story.category.slug}/${story.slug}`;
  const image = (
    <div
      className={`overflow-hidden bg-[#EAF5EF] ${
        featured
          ? "aspect-[16/10] md:col-span-6 md:aspect-auto"
          : "aspect-[16/10] shrink-0 rounded-xl sm:w-44"
      }`}
    >
      <SafeImage
        src={story.imageUrl}
        alt={story.title}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        fallbackLabel={story.category.name}
      />
    </div>
  );
  const details = (
    <div
      className={`flex min-w-0 flex-col justify-center ${
        featured ? "space-y-3 p-5 sm:p-7 md:col-span-6" : "space-y-1.5"
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={featured ? "default" : "secondary"}>
          {story.category.name}
        </Badge>
        {story.year && (
          <span className="text-xs text-[#7B887F]">{story.year}</span>
        )}
        {!story.evidenceUrl && (
          <span className="text-[10px] font-medium uppercase tracking-wide text-amber-700">
            Ilustrasi / demo
          </span>
        )}
        {story.isDemoData && (
          <span className="text-[10px] font-semibold uppercase tracking-wide text-amber-700">
            Data simulasi · bukan catatan resmi
          </span>
        )}
      </div>
      <h3
        className={`font-bold leading-snug text-[#1B2921] transition-colors group-hover:text-[#176B45] ${
          featured ? "text-xl sm:text-2xl" : "text-base"
        }`}
      >
        {story.title}
      </h3>
      <p
        className={`text-[#7B887F] ${
          featured
            ? "line-clamp-4 text-sm leading-relaxed"
            : "line-clamp-2 text-xs"
        }`}
      >
        {story.description}
      </p>
      {story.evidenceDescription && (
        <p className="line-clamp-2 text-xs text-[#58665D]">
          Bukti: {story.evidenceDescription}
        </p>
      )}
      <span className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-[#176B45]">
        Baca cerita
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
      </span>
    </div>
  );

  return (
    <Link
      href={href}
      className={`group overflow-hidden transition-all hover:border-[#176B45]/40 hover:shadow-md ${
        featured
          ? "grid grid-cols-1 rounded-3xl border border-[#E6ECE7] bg-white md:grid-cols-12"
          : "flex flex-col gap-4 p-4 hover:bg-[#F8FAF7] sm:flex-row sm:p-5"
      }`}
    >
      {image}
      {details}
    </Link>
  );
}
