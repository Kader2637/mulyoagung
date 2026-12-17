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
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`dc-bg-${variant}`} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          {isDarkBg ? (
            <>
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#ECFDF5" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#1E8254" />
              <stop offset="55%" stopColor="#176B45" />
              <stop offset="100%" stopColor="#0B3D26" />
            </>
          )}
        </linearGradient>
      </defs>

      <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#dc-bg-${variant})`} />
      <rect
        x="2.75"
        y="2.75"
        width="58.5"
        height="58.5"
        rx="15.25"
        stroke={isDarkBg ? "#176B45" : "#FFFFFF"}
        strokeOpacity={isDarkBg ? "0.14" : "0.18"}
        strokeWidth="1.5"
      />

      {/* Digital Connection Arc & Nodes */}
      <path
        d="M17 22C21.2 15.8 26.3 13 32 13C37.7 13 42.8 15.8 47 22"
        stroke={isDarkBg ? "#10B981" : "#6EE7B7"}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="17" cy="22" r="2.8" fill={isDarkBg ? "#10B981" : "#6EE7B7"} />
      <circle cx="32" cy="13" r="3.4" fill={isDarkBg ? "#059669" : "#A7F3D0"} />
      <circle cx="47" cy="22" r="2.8" fill={isDarkBg ? "#10B981" : "#6EE7B7"} />

      {/* Modern Village Roof (Pendopo) */}
      <path
        d="M14 35L32 21L50 35"
        stroke={isDarkBg ? "#176B45" : "#FFFFFF"}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Village Pillars & Base */}
      <path
        d="M21 34.5V46.5H43V34.5"
        stroke={isDarkBg ? "#176B45" : "#FFFFFF"}
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Center Gate / Sprout */}
      <path
        d="M32 46.5V35.5"
        stroke={isDarkBg ? "#10B981" : "#6EE7B7"}
        strokeWidth="3.4"
        strokeLinecap="round"
      />

      {/* Rolling Hill / Foundation */}
      <path
        d="M15 49.5C21 46.8 26.5 46 32 46C37.5 46 43 46.8 49 49.5"
        stroke={isDarkBg ? "#10B981" : "#6EE7B7"}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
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
