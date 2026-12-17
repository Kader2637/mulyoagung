type ChartItem = {
  label: string;
  value: number;
  color: string;
};

export function PortalBarChart({
  title,
  description,
  items,
  loading = false,
}: {
  title: string;
  description: string;
  items: ChartItem[];
  loading?: boolean;
}) {
  const maxValue = Math.max(1, ...items.map((item) => item.value));
  const hasData = items.some((item) => item.value > 0);

  return (
    <section className="rounded-2xl border border-[#E6ECE7] bg-white p-5 sm:p-6">
      <div className="mb-5">
        <h2 className="font-bold text-[#1B2921]">{title}</h2>
        <p className="mt-1 text-xs text-[#7B887F]">{description}</p>
      </div>
      {loading ? (
        <p className="rounded-xl bg-[#F8FAF7] p-5 text-center text-sm text-[#7B887F]">
          Memuat grafik…
        </p>
      ) : hasData ? (
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.label} className="space-y-1.5">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="font-medium text-[#34463A]">{item.label}</span>
                <span className="tabular-nums text-[#7B887F]">{item.value}</span>
              </div>
              <div
                className="h-2.5 overflow-hidden rounded-full bg-[#F1F4F1]"
                role="img"
                aria-label={`${item.label}: ${item.value}`}
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-500 ${item.color}`}
                  style={{ width: `${(item.value / maxValue) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-[#D5E0D7] bg-[#F8FAF7] p-5 text-center text-sm text-[#7B887F]">
          Belum ada data untuk ditampilkan.
        </p>
      )}
    </section>
  );
}
