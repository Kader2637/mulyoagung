"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MulyoAgungMark } from "@/components/layout/brand-logo";

export function OpeningSplash({ villageName = "Desa Mulyo Agung" }: { villageName?: string }) {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(!prefersReduced);
  const displayName = villageName.replace(/^Desa\s+/i, "").toUpperCase();

  useEffect(() => {
    if (prefersReduced) return;
    const timer = setTimeout(() => {
      setVisible(false);
    }, 1150);
    return () => clearTimeout(timer);
  }, [prefersReduced]);

  return (
    <AnimatePresence>
      {visible && !prefersReduced && (
        <motion.div
          key="mulyoagung-cinematic-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-between overflow-hidden bg-[#0B1E14] text-white px-6 py-10 select-none pointer-events-none"
          aria-hidden="true"
        >
          {/* Cinematic Village Background */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero-village.jpg"
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-45 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B1E14]/85 via-[#176B45]/65 to-[#0B1E14]/95" />

          <div className="relative z-10" />

          <div className="relative z-10 flex flex-col items-center text-center space-y-4 max-w-lg">
            {/* Logo Scale & Fade */}
            <motion.div
              initial={{ scale: 0.78, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center justify-center rounded-2xl shadow-2xl"
            >
              <MulyoAgungMark size={68} variant="dark" />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 0.85, y: 0 }}
              transition={{ duration: 0.35, delay: 0.1 }}
              className="text-xs font-semibold uppercase tracking-[0.28em] text-emerald-200"
            >
              SELAMAT DATANG DI
            </motion.p>

            {/* Name Text Reveal */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="text-3xl sm:text-5xl font-bold tracking-tight"
            >
              DESA <span className="text-emerald-300">{displayName}</span>
            </motion.div>

            {/* Tagline */}
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 0.92, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="text-sm sm:text-base font-medium text-emerald-100/90"
            >
              Mengenal Potensi, Sejarah, dan Layanan Desa.
            </motion.p>

            {/* Minimalist Progress Bar */}
            <div className="w-44 h-1 rounded-full bg-white/20 overflow-hidden mt-2">
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: "0%" }}
                transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full bg-emerald-300 rounded-full"
              />
            </div>
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.75 }}
            transition={{ duration: 0.4, delay: 0.25 }}
            className="relative z-10 text-xs font-medium tracking-wide text-emerald-100/80"
          >
            Developed by Aether Nusantara
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
