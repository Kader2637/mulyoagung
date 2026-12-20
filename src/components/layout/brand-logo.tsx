import Link from "next/link";

export function MulyoAgungMark({
  size = 36,
  variant = "light",
  className = "",
}: {
  size?: number;
  variant?: "light" | "dark";
  className?: string;
}) {
  const isDarkBg = variant === "dark";

  return (
    <div
      style={{ width: size, height: size }}
      className={`flex shrink-0 items-center justify-center rounded-xl ${
        isDarkBg ? "bg-white text-[#176B45]" : "bg-[#176B45] text-white"
      } ${className}`}
      aria-hidden="true"
    >
      <span className="text-[13px] font-black tracking-[-0.06em]">MA</span>
    </div>
  );
}

export function BrandLogo({
  className = "",
  variant = "light",
  villageName,
}: {
  className?: string;
  variant?: "light" | "dark";
  villageName?: string;
}) {
  const isDarkBg = variant === "dark";
  const displayName = (villageName || "Desa Mulyo Agung").replace(/^Desa\s+/i, "");
  return (
    <Link href="/" className={`inline-flex items-center gap-2.5 group ${className}`}>
      <div className="shrink-0 transition-transform duration-200 group-hover:scale-105 drop-shadow-sm">
        <MulyoAgungMark size={38} variant={variant} />
      </div>
      <div className="flex flex-col leading-none">
        <span
          title={displayName}
          className={`text-base font-bold tracking-tight ${
            isDarkBg ? "text-white" : "text-[#1B2921]"
          } max-w-[150px] truncate sm:max-w-[220px]`}
        >
          {displayName}
        </span>
        <span
          className={`text-[10px] font-medium tracking-wide ${
            isDarkBg ? "text-emerald-100/80" : "text-[#7B887F]"
          }`}
        >
          Portal Resmi Desa
        </span>
      </div>
    </Link>
  );
}
