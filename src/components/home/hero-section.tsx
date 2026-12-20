"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Pause,
  Play,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export interface HeroSlideItem {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  focalPoint: string;
}

interface HeroSectionProps {
  villageName: string;
  tagline: string;
  district: string;
  regency: string;
  slides: HeroSlideItem[];
  videoUrl: string | null;
}

const FOCAL_CLASS: Record<string, string> = {
  center: "object-center",
  top: "object-top",
  bottom: "object-bottom",
  left: "object-left",
  right: "object-right",
};

const AUTOPLAY_MS = 5500;

export function HeroSection({
  villageName,
  tagline,
  district,
  regency,
  slides,
  videoUrl,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const touchStartX = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const prefersReduced = useReducedMotion();

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);

  const safeSlides =
    slides.length > 0
      ? slides
      : [
          {
            id: "fallback",
            title: `Panorama ${villageName}`,
            subtitle: `${district}, ${regency}`,
            imageUrl: "/images/hero-village.jpg",
            focalPoint: "center",
          },
        ];

  const totalSlides = safeSlides.length;

  useEffect(() => {
    if (paused || totalSlides <= 1) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    timerRef.current = setInterval(() => {
      setIndex((prev) => (prev + 1) % totalSlides);
    }, AUTOPLAY_MS);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [paused, totalSlides, index]);

  const activeIndex = index % totalSlides;
  const current = safeSlides[activeIndex];

  function prevSlide() {
    setIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }

  function nextSlide() {
    setIndex((prev) => (prev + 1) % totalSlides);
  }

  return (
    <section
      ref={heroRef}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const diff = e.changedTouches[0].clientX - touchStartX.current;
        if (diff > 45) prevSlide();
        else if (diff < -45) nextSlide();
        touchStartX.current = null;
      }}
      className="relative h-screen min-h-[100svh] w-full flex flex-col justify-between overflow-hidden bg-[#0B1E14] text-white"
    >
      {/* Layered Full-Screen Slideshow (Zero Flash, Immediate Ken Burns on Slide 0) */}
      <motion.div
        style={prefersReduced ? undefined : { y: bgY }}
        className="absolute inset-0 -top-8 -bottom-8 pointer-events-none"
      >
        {videoUrl && !prefersReduced ? (
          <video
            autoPlay
            muted
            loop
            playsInline
            poster={current.imageUrl}
            className="absolute inset-0 h-full w-full object-cover"
            aria-label={`Video latar ${villageName}`}
          >
            <source src={videoUrl} />
          </video>
        ) : (
          safeSlides.map((slide, i) => {
            const isActive = i === activeIndex;
            const kenBurnsClass = isActive
              ? i % 2 === 0
                ? "animate-ken-burns-in"
                : "animate-ken-burns-out"
              : "";

            return (
              <div
                key={slide.id}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-opacity duration-[1500ms] ease-in-out ${
                  isActive ? "opacity-100 z-[1]" : "opacity-0 z-0"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={slide.imageUrl}
                  alt={slide.title}
                  className={`h-full w-full object-cover ${
                    FOCAL_CLASS[slide.focalPoint] || "object-center"
                  } ${kenBurnsClass}`}
                />
              </div>
            );
          })
        )}
      </motion.div>

      {/* Dark Gradient Overlays for Editorial Contrast */}
      <div className="absolute inset-0 z-[2] bg-gradient-to-r from-[#08170F]/88 via-[#0B1E14]/56 to-[#0B1E14]/28 pointer-events-none" />
      <div className="absolute inset-0 z-[2] bg-gradient-to-t from-[#08170F]/85 via-transparent to-[#08170F]/45 pointer-events-none" />

      {/* Top Spacer for Fixed Transparent Navbar */}
      <div className="h-20 relative z-10" />

      {/* Main Editorial Content (Never remounts on slide change) */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="max-w-3xl space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center gap-4 text-xs font-medium tracking-widest uppercase text-emerald-200"
          >
            <span className="font-mono">
              {String(activeIndex + 1).padStart(2, "0")} / {villageName}
            </span>
            <span className="h-px w-10 bg-emerald-300/50" />
            <span className="inline-flex items-center gap-1.5 text-white/90 normal-case tracking-normal">
              <MapPin className="h-3.5 w-3.5 text-emerald-300" />
              {district}, {regency}
            </span>
          </motion.div>

          <motion.h1
            className="text-4xl font-bold tracking-tight text-emerald-300 sm:text-6xl lg:text-7xl lg:leading-[1.06]"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          >
            {villageName}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="text-base sm:text-xl leading-relaxed text-white/85 max-w-2xl"
          >
            {tagline}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center gap-4 pt-1"
          >
            <Button
              asChild
              size="lg"
              className="bg-white text-[#176B45] hover:bg-emerald-50 font-semibold group"
            >
              <Link href="/#peta-desa">
                Jelajahi Desa
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white/35 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20 hover:border-white"
            >
              <Link href="/#potensi-desa">Kenali Potensi Kami</Link>
            </Button>
          </motion.div>
        </div>
      </div>

      {/* Bottom Slideshow Controls & Scroll Indicator */}
      <div className="relative z-10 w-full">
        <div className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex items-center gap-4 text-xs text-white/80">
            <a
              href="#profil-ringkas"
              className="inline-flex items-center gap-2 hover:text-white transition-colors"
            >
              <ChevronDown className="h-4 w-4 text-emerald-300" />
              <span>Gulir untuk menjelajah</span>
            </a>
            {(!videoUrl || prefersReduced) && (
              <>
                <span className="hidden md:inline text-white/40">|</span>
                <span className="hidden md:inline text-white/90 font-medium truncate max-w-xs">
                  {current.title}
                </span>
              </>
            )}
          </div>

          {totalSlides > 1 && (!videoUrl || prefersReduced) && (
            <div
              className="flex items-center gap-2.5"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
            >
              <div className="flex items-center gap-1.5 mr-2">
                {safeSlides.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`Pilih slide ${i + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      i === activeIndex
                        ? "w-6 bg-emerald-300"
                        : "w-2 bg-white/40 hover:bg-white/70"
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setPaused(!paused)}
                aria-label={paused ? "Putar slideshow" : "Jeda slideshow"}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/10 backdrop-blur-sm hover:bg-white/20 cursor-pointer"
              >
                {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Slide sebelumnya"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/10 backdrop-blur-sm hover:bg-white/20 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Slide berikutnya"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/10 backdrop-blur-sm hover:bg-white/20 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Bottom Progress Bar */}
        {totalSlides > 1 && (!videoUrl || prefersReduced) && (
          <div className="h-0.5 w-full bg-white/15">
            <div
              className="h-full bg-emerald-300 transition-all duration-500"
              style={{ width: `${((activeIndex + 1) / totalSlides) * 100}%` }}
            />
          </div>
        )}
      </div>
    </section>
  );
}
