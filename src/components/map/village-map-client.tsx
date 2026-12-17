"use client";

import dynamic from "next/dynamic";
import type { VillageMapProps } from "./village-map";

const DynamicVillageMap = dynamic(
  () => import("./village-map").then((mod) => mod.VillageMap),
  {
    ssr: false,
    loading: () => (
      <div className="h-[460px] w-full rounded-2xl border border-[#E6ECE7] bg-[#F8FAF7] flex items-center justify-center text-sm text-[#7B887F]">
        Memuat peta interaktif desa...
      </div>
    ),
  }
);

export function VillageMapClient(props: VillageMapProps) {
  return <DynamicVillageMap {...props} />;
}
