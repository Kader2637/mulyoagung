"use client";

import { useState } from "react";
import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  alt,
  className,
  fallbackLabel,
}: SafeImageProps) {
  const [error, setError] = useState(false);

  if (!src || error) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center bg-gradient-to-br from-[#EAF5EF] via-[#F2F8F4] to-[#DCEEE3] text-[#176B45]/60 select-none",
          className
        )}
      >
        <ImageIcon className="h-8 w-8 mb-1.5 opacity-60" />
        {fallbackLabel && (
          <span className="text-xs font-medium px-3 text-center line-clamp-1">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      onError={() => setError(true)}
      className={cn("object-cover", className)}
    />
  );
}
