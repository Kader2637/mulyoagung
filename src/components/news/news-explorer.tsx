"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Megaphone,
  Newspaper,
  Search,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SafeImage } from "@/components/ui/safe-image";
import { formatDate } from "@/lib/utils";
import { Pagination, usePagination } from "@/components/ui/pagination";

interface NewsItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  imageUrl: string | null;
  publishedAt: string;
}

interface AnnouncementItem {
  id: string;
  title: string;
  category: string;
  priority: string;
  content: string;
  publishedAt: string;
}

interface AgendaItem {
  id: string;
  title: string;
  category: string;
  location: string;
  eventDate: string;
  startTime: string;
}

export function NewsExplorer({
  news,
  announcements,
  agendas = [],
}: {
  news: NewsItem[];
  announcements: AnnouncementItem[];
  agendas?: AgendaItem[];
}) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  const categories = useMemo(() => {
    const set = new Set(news.map((n) => n.category));
    return ["ALL", ...Array.from(set)];
  }, [news]);

  const filteredNews = useMemo(() => {
    return news.filter((item) => {
      const matchCat =
        selectedCategory === "ALL" || item.category === selectedCategory;
      const q = search.toLowerCase().trim();
      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.excerpt.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [news, search, selectedCategory]);

  const pagination = usePagination(filteredNews);
  const leadNews = pagination.pageItems[0];
  const restNews = pagination.pageItems.slice(1);

  return (
    <div className="space-y-10">
      {/* Search & Animated Category Filter */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7B887F]" />
          <Input
            placeholder="Cari berita atau kegiatan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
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
                {cat === "ALL" ? "Semua Rubrik" : cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Newsroom Grid: 8-col Editorial Stream + 4-col Announcements & Agenda */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center gap-2 border-b border-[#E6ECE7] pb-3">
            <Newspaper className="h-5 w-5 text-[#176B45]" />
            <h2 className="text-lg font-bold text-[#1B2921]">Berita Utama & Terkini</h2>
          </div>

          {filteredNews.length === 0 ? (
            <div className="rounded-2xl border border-[#E6ECE7] bg-white p-10 text-center text-sm text-[#7B887F]">
              Tidak ada berita yang cocok dengan pencarian Anda.
            </div>
          ) : (
            <div className="space-y-6">
              {/* Featured Lead Story */}
              {leadNews && (
                <Link
                  href={`/berita/${leadNews.slug}`}
                  className="group grid grid-cols-1 md:grid-cols-12 overflow-hidden rounded-3xl border border-[#E6ECE7] bg-white transition-all hover:border-[#176B45]/40 hover:shadow-md"
                >
                  <div className="md:col-span-6 aspect-[16/10] md:aspect-auto overflow-hidden bg-[#EAF5EF]">
                    <SafeImage
                      src={leadNews.imageUrl}
                      alt={leadNews.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      fallbackLabel={leadNews.category}
                    />
                  </div>
                  <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-center space-y-3">
                    <div className="flex items-center gap-2">
                      <Badge>{leadNews.category}</Badge>
                      <span className="text-xs text-[#7B887F]">
                        {formatDate(leadNews.publishedAt)}
                      </span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-[#1B2921] group-hover:text-[#176B45] leading-snug">
                      {leadNews.title}
                    </h3>
                    <p className="text-sm text-[#7B887F] line-clamp-3 leading-relaxed">
                      {leadNews.excerpt}
                    </p>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#176B45] pt-1">
                      Baca Artikel Lengkap
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              )}

              {/* Varied Horizontal Editorial List */}
              {restNews.length > 0 && (
                <div className="divide-y divide-[#E6ECE7] rounded-3xl border border-[#E6ECE7] bg-white overflow-hidden">
                  {restNews.map((item) => (
                    <Link
                      key={item.id}
                      href={`/berita/${item.slug}`}
                      className="group flex flex-col sm:flex-row gap-4 p-5 transition-colors hover:bg-[#F8FAF7]"
                    >
                      <div className="sm:w-44 aspect-[16/10] shrink-0 overflow-hidden rounded-xl bg-[#EAF5EF]">
                        <SafeImage
                          src={item.imageUrl}
                          alt={item.title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          fallbackLabel={item.category}
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-center space-y-1.5">
                        <div className="flex items-center gap-2 text-xs text-[#7B887F]">
                          <Badge variant="secondary" className="text-[11px]">
                            {item.category}
                          </Badge>
                          <span>{formatDate(item.publishedAt)}</span>
                        </div>
                        <h3 className="text-base font-bold text-[#1B2921] group-hover:text-[#176B45] leading-snug">
                          {item.title}
                        </h3>
                        <p className="text-xs text-[#7B887F] line-clamp-2">
                          {item.excerpt}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
          <Pagination
            page={pagination.page}
            pageCount={pagination.pageCount}
            totalItems={filteredNews.length}
            onPageChange={pagination.setPage}
          />
        </div>

        {/* Sidebar: Pengumuman & Agenda */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="rounded-3xl border border-[#E6ECE7] bg-white p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-[#E6ECE7] pb-3">
              <Megaphone className="h-4 w-4 text-[#176B45]" />
              <h2 className="text-base font-bold text-[#1B2921]">
                Pengumuman Pemerintah Desa
              </h2>
            </div>
            {announcements.length === 0 ? (
              <p className="text-xs text-[#7B887F]">Belum ada pengumuman aktif.</p>
            ) : (
              <div className="space-y-3">
                {announcements.map((ann) => (
                  <div
                    key={ann.id}
                    className="rounded-2xl border border-[#E6ECE7] bg-[#F8FAF7] p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge
                        variant={
                          ann.priority === "MENDESAK"
                            ? "destructive"
                            : ann.priority === "PENTING"
                            ? "warning"
                            : "secondary"
                        }
                        className="text-[10px]"
                      >
                        {ann.priority}
                      </Badge>
                      <span className="text-[11px] text-[#7B887F]">
                        {formatDate(ann.publishedAt)}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#1B2921]">
                      {ann.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#7B887F]">
                      {ann.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-[#E6ECE7] bg-white p-6 space-y-4">
              <div className="flex items-center gap-2 border-b border-[#E6ECE7] pb-3">
                <CalendarDays className="h-4 w-4 text-[#176B45]" />
                <h2 className="text-base font-bold text-[#1B2921]">
                  Agenda Kegiatan Desa
                </h2>
              </div>
              {agendas.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#C9D8CE] bg-[#F8FAF7] p-4 text-xs text-[#7B887F]">
                  Belum ada agenda kegiatan yang diterbitkan.
                </p>
              ) : <div className="space-y-3">
                {agendas.map((ag) => (
                  <div
                    key={ag.id}
                    className="rounded-2xl border border-[#E6ECE7] bg-[#F8FAF7] p-4 space-y-1"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-[#176B45]">
                        {ag.category}
                      </span>
                      <span className="text-[#7B887F]">
                        {formatDate(ag.eventDate)}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#1B2921]">
                      {ag.title}
                    </h3>
                    <p className="text-xs text-[#7B887F]">
                      {ag.startTime} • {ag.location}
                    </p>
                  </div>
                ))}
              </div>}
          </div>
        </aside>
      </div>
    </div>
  );
}
