"use client";

import { useEffect, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { SafeImage } from "@/components/ui/safe-image";

export function HamletImagePreview({
  imageUrl,
  title,
  description,
  children,
}: {
  imageUrl: string | null;
  title: string;
  description: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Lihat foto dan deskripsi ${title}`}
        aria-haspopup="dialog"
        className="group/image relative block aspect-[16/10] w-full cursor-zoom-in overflow-hidden bg-[#EAF5EF] text-left"
      >
        <SafeImage
          src={imageUrl || "/images/hero-village.jpg"}
          alt={`Foto ${title}`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover/image:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E14]/65 via-transparent to-black/10" />
        {children}
      </button>
      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="hamlet-image-title"
            className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup detail foto"
              className="absolute right-3 top-3 z-10 rounded-full bg-black/65 p-2 text-white transition-colors hover:bg-black/85"
            >
              <X className="h-5 w-5" />
            </button>
            <SafeImage
              src={imageUrl || "/images/hero-village.jpg"}
              alt={`Foto ${title}`}
              className="max-h-[70vh] w-full bg-[#101814] object-contain"
            />
            <div className="space-y-2 p-5 sm:p-6">
              <h2 id="hamlet-image-title" className="text-xl font-bold text-[#1B2921]">
                {title}
              </h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-[#58665D]">
                {description}
              </p>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
