"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck2,
  Search,
  Sparkles,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ServiceItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  estimatedTime: string;
  fee: string;
  officeHours: string;
  requirements: { id: string; title: string }[];
}

export function ServicesPortal({ services }: { services: ServiceItem[] }) {
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState("ALL");

  const categories = useMemo(() => {
    const set = new Set(services.map((s) => s.category));
    return ["ALL", ...Array.from(set)];
  }, [services]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return services.filter((s) => {
      const matchCat = selectedCat === "ALL" || s.category === selectedCat;
      const matchSearch =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [services, search, selectedCat]);

  return (
    <div className="space-y-8">
      {/* Search & Animated Tab Indicator */}
      {services.length > 0 && (
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between rounded-2xl border border-[#E6ECE7] bg-white p-4 shadow-xs">
        <div className="relative w-full lg:max-w-md group">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7B887F] transition-colors group-focus-within:text-[#176B45]" />
          <Input
            placeholder="Cari surat pengantar, domisili, SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 transition-shadow focus:shadow-[0_0_0_4px_rgba(23,107,69,0.08)]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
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
                    : "bg-[#F8FAF7] border-[#E6ECE7] text-[#1B2921] hover:bg-[#EAF5EF] hover:text-[#176B45]"
                }`}
              >
                {cat === "ALL" ? `Semua Layanan (${services.length})` : cat}
              </button>
            );
          })}
        </div>
      </div>
      )}

      {/* Staggered Service Portal Rows */}
      {services.length === 0 ? (
        <div className="space-y-2 rounded-3xl border border-dashed border-[#D5E0D7] bg-white p-10 text-center">
          <FileCheck2 className="mx-auto h-8 w-8 text-[#176B45]/50" />
          <p className="text-sm font-semibold text-[#1B2921]">
            Belum ada layanan yang tersedia
          </p>
          <p className="text-xs text-[#7B887F]">
            Daftar layanan belum ditambahkan oleh pengelola desa.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-[#E6ECE7] bg-white p-12 text-center space-y-2">
          <Sparkles className="h-7 w-7 text-[#176B45]/50 mx-auto" />
          <p className="text-sm font-semibold text-[#1B2921]">
            Layanan tidak ditemukan
          </p>
          <p className="text-xs text-[#7B887F]">
            Tidak ada layanan yang cocok dengan kata kunci &ldquo;{search}&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5">
          {filtered.map((service, idx) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-20px" }}
              transition={{
                duration: 0.4,
                delay: idx * 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group rounded-3xl border border-[#E6ECE7] bg-white p-6 sm:p-8 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#176B45]/40 hover:shadow-[0_14px_34px_-14px_rgba(23,107,69,0.16)]"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-4 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAF5EF] text-[#176B45] transition-colors group-hover:bg-[#176B45] group-hover:text-white">
                      <FileCheck2 className="h-5 w-5" />
                    </div>
                    <Badge>{service.category}</Badge>
                    <Badge variant="success">{service.fee}</Badge>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F8FAF7] border border-[#E6ECE7] px-3 py-1 text-xs font-medium text-[#7B887F]">
                      <Clock className="h-3.5 w-3.5 text-[#176B45]" />
                      {service.estimatedTime}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold text-[#1B2921] group-hover:text-[#176B45] transition-colors">
                      {service.title}
                    </h3>
                    <p className="mt-1.5 text-sm sm:text-base text-[#7B887F] leading-relaxed">
                      {service.summary}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {service.requirements.map((req) => (
                      <span
                        key={req.id}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6ECE7] bg-[#F8FAF7] px-3 py-1.5 text-xs font-medium text-[#1B2921]/85"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#20A36A] shrink-0" />
                        {req.title}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#E6ECE7]">
                  <Button asChild size="lg" className="rounded-full group/btn">
                    <Link href={`/layanan/${service.slug}`}>
                      Detail & Ajukan Awal
                      <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                    </Link>
                  </Button>
                  <span className="text-[11px] text-[#7B887F] text-center lg:text-right">
                    {service.officeHours}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
