"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ChevronRight } from "lucide-react";

interface PageHeroProps {
  badge: string;
  title: string;
  description: string;
  breadcrumbLabel: string;
  backgroundImage?: string;
  focalClass?: string;
  rightSlot?: ReactNode;
  compact?: boolean;
}

export function PageHero({
  badge,
  title,
  description,
  breadcrumbLabel,
  backgroundImage = "/images/hero-profil.jpg",
  focalClass = "object-center",
  rightSlot,
  compact = false,
}: PageHeroProps) {
  const ref = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);

  return (
    <section
      ref={ref}
      className={`relative w-full overflow-hidden bg-[#0B1E14] text-white flex items-end ${
        compact ? "min-h-[280px] sm:min-h-[320px]" : "min-h-[340px] sm:min-h-[400px]"
      }`}
    >
      {/* Single Unique Hero Image with Parallax + Subtle Ken Burns Motion */}
      <motion.div
        style={prefersReduced ? undefined : { y: bgY }}
        className="absolute inset-0 -top-6 -bottom-6 pointer-events-none"
      >
        <div className="absolute inset-0 opacity-65">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={backgroundImage}
            alt=""
            className={`h-full w-full object-cover ${focalClass} ${
              prefersReduced ? "" : "animate-ken-burns-in"
            }`}
          />
        </div>
      </motion.div>

      <div
        aria-hidden="true"
        className="absolute inset-0 z-[2] bg-gradient-to-t from-[#0B1E14] via-[#0B1E14]/55 to-[#0B1E14]/20 pointer-events-none"
      />

      <div
        className={`relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 ${
          compact ? "py-8 sm:py-10" : "py-10 sm:py-12"
        }`}
      >
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex items-center gap-1.5 text-xs text-white/75 mb-4">
            <Link href="/" className="hover:text-white transition-colors">
              Beranda
            </Link>
            <ChevronRight className="h-3.5 w-3.5 opacity-60" />
            <span className="text-white font-medium">{breadcrumbLabel}</span>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-end">
            <div className={rightSlot ? "lg:col-span-7 space-y-3" : "lg:col-span-9 space-y-3"}>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/25 backdrop-blur-sm px-3.5 py-1 text-xs font-semibold text-emerald-200">
                {badge}
              </span>
              <h1
                className={`font-bold tracking-tight leading-[1.12] ${
                  compact ? "text-3xl sm:text-4xl" : "text-3xl sm:text-5xl"
                }`}
              >
                {title}
              </h1>
              <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-2xl">
                {description}
              </p>
            </div>

            {rightSlot && <div className="lg:col-span-5">{rightSlot}</div>}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
