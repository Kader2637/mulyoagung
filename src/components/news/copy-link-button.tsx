"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { toast } from "sonner";

export function CopyLinkButton() {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success("Tautan artikel berhasil disalin");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Gagal menyalin tautan");
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 rounded-full border border-[#E6ECE7] bg-white px-4 py-1.5 text-xs font-semibold text-[#1B2921] hover:border-[#176B45]/40 hover:bg-[#EAF5EF] hover:text-[#176B45] transition-colors cursor-pointer"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-[#176B45]" />
          Tautan Disalin
        </>
      ) : (
        <>
          <Share2 className="h-3.5 w-3.5" />
          Bagikan Artikel
        </>
      )}
    </button>
  );
}
