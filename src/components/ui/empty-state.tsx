import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({
  title = "Belum ada data",
  description = "Informasi akan ditampilkan di sini setelah tersedia.",
  className,
}: {
  title?: string;
  description?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-dashed border-[#C9D8CE] bg-white px-5 py-10 text-center",
        className
      )}
    >
      <Inbox className="mx-auto h-7 w-7 text-[#176B45]/50" aria-hidden="true" />
      <p className="mt-3 text-sm font-semibold text-[#34463A]">{title}</p>
      <p className="mt-1 text-sm text-[#7B887F]">{description}</p>
    </div>
  );
}
