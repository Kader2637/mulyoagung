"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import { MulyoAgungMark } from "@/components/layout/brand-logo";

export function OpeningSplash({ villageName = "Desa Mulyo Agung" }: { villageName?: string }) {
  const prefersReduced = useReducedMotion();
  const pathname = usePathname();
  if (pathname !== "/" || prefersReduced) return null;

  return <SplashVideo villageName={villageName} />;
}

function SplashVideo({ villageName }: { villageName: string }) {
  const [visible, setVisible] = useState(true);
  const [videoStarted, setVideoStarted] = useState(false);

  useEffect(() => {
    if (videoStarted) return;
    const timer = setTimeout(() => {
      setVisible(false);
    }, 4500);
    return () => clearTimeout(timer);
  }, [videoStarted]);

  useEffect(() => {
    if (!videoStarted) return;
    const timer = setTimeout(() => {
      setVisible(false);
    }, 3800);
    return () => clearTimeout(timer);
  }, [videoStarted]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="mulyoagung-splash"
          initial={false}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.32, ease: "easeInOut" }}
          className="pointer-events-none fixed inset-0 z-[100] overflow-hidden bg-[#050806] text-white select-none"
          aria-hidden="true"
        >
          <video
            autoPlay
            muted
            playsInline
            preload="auto"
            className="absolute inset-0 h-full w-full object-cover"
            onLoadedMetadata={(event) => {
              event.currentTarget.playbackRate = 0.9;
            }}
            onPlaying={() => setVideoStarted(true)}
            onEnded={() => setVisible(false)}
            onError={() => setVisible(false)}
          >
            <source src="/videos/intro-drone.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-t from-[#050806]/90 via-[#050806]/10 to-[#050806]/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#050806]/40 via-transparent to-transparent" />

          <div className="absolute inset-0 mx-auto flex w-full max-w-[1440px] items-end px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))] sm:px-8 lg:px-14">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.12, ease: "easeOut" }}
              className="w-full max-w-2xl"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 shadow-sm backdrop-blur-md">
                  <MulyoAgungMark size={32} variant="dark" />
                </span>
                <p className="text-[clamp(0.65rem,2.4vw,0.75rem)] font-semibold uppercase tracking-[0.16em] text-white/80 sm:tracking-[0.2em]">
                  Selamat datang di
                </p>
              </div>
              <h1 className="mt-4 break-words text-[clamp(1.75rem,7vw,3rem)] font-semibold leading-tight tracking-tight text-white drop-shadow-md sm:mt-5 sm:text-4xl lg:text-5xl">
                {villageName}
              </h1>
              <p className="mt-2 text-[clamp(0.875rem,2.5vw,1rem)] leading-relaxed text-white/80 drop-shadow">
                Mengenal potensi, cerita, dan kehidupan desa.
              </p>
            </motion.div>
          </div>

          <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/20">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: videoStarted ? 1 : 0 }}
              transition={{ duration: 2.7, ease: "linear" }}
              className="h-full origin-left bg-emerald-300"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
