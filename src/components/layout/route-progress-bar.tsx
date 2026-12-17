"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

export function RouteProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const startTimer = setTimeout(() => {
      setVisible(true);
      setProgress(35);
    }, 0);
    const midTimer = setTimeout(() => setProgress(82), 140);
    const endTimer = setTimeout(() => setProgress(100), 320);
    const hideTimer = setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 560);

    return () => {
      clearTimeout(startTimer);
      clearTimeout(midTimer);
      clearTimeout(endTimer);
      clearTimeout(hideTimer);
    };
  }, [pathname, searchParams]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed top-0 left-0 right-0 z-[120] h-[3px] bg-transparent pointer-events-none"
          aria-hidden="true"
        >
          <div
            className="h-full bg-gradient-to-r from-[#176B45] via-[#20A36A] to-emerald-300 shadow-[0_0_10px_rgba(32,163,106,0.65)] transition-all duration-200 ease-out"
            style={{ width: `${progress}%` }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
