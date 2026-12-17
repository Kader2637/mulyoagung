"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { SafeImage } from "@/components/ui/safe-image";

export interface CarouselSlide {
  id: string;
  tag: string;
  title: string;
  description: string;
  imageUrl: string;
}

export function VillageCarousel({ slides }: { slides: CarouselSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [paused, slides.length]);

  if (slides.length === 0) return null;
  const current = slides[index];

  function prevSlide() {
    setPaused(true);
    setIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }

  function nextSlide() {
    setPaused(true);
    setIndex((prev) => (prev + 1) % slides.length);
  }

  return (
    <div
      className="relative overflow-hidden rounded-3xl border border-[#E6ECE7] bg-[#0B1E14] text-white shadow-sm group"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
        setPaused(true);
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const diff = e.changedTouches[0].clientX - touchStartX.current;
        if (diff > 45) prevSlide();
        else if (diff < -45) nextSlide();
        touchStartX.current = null;
      }}
    >
      <div className="relative h-[380px] sm:h-[480px] w-full overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <SafeImage
              src={current.imageUrl}
              alt={current.title}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              fallbackLabel={current.title}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#08170F]/90 via-[#08170F]/35 to-transparent" />
          </motion.div>
        </AnimatePresence>

        {/* Slide Content */}
        <div className="absolute inset-x-0 bottom-0 z-10 p-6 sm:p-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <span className="inline-block rounded-full bg-white/15 backdrop-blur-sm px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-200">
              {current.tag}
            </span>
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {current.title}
            </h3>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed line-clamp-2">
              {current.description}
            </p>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3 shrink-0">
            <span className="font-mono text-xs text-white/80 mr-1">
              {String(index + 1).padStart(2, "0")} /{" "}
              {String(slides.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => setPaused(!paused)}
              aria-label={paused ? "Putar otomatis" : "Jeda putar otomatis"}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-colors cursor-pointer"
            >
              {paused ? (
                <Play className="h-4 w-4" />
              ) : (
                <Pause className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Slide sebelumnya"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 backdrop-blur-sm hover:bg-white/25 transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Slide berikutnya"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 backdrop-blur-sm hover:bg-white/25 transition-colors cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Progress Indicators */}
      <div className="flex h-1 w-full bg-white/10">
        {slides.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              setPaused(true);
              setIndex(i);
            }}
            aria-label={`Ke slide ${i + 1}`}
            className={`flex-1 transition-colors cursor-pointer ${
              i === index ? "bg-emerald-400" : "bg-transparent hover:bg-white/20"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
