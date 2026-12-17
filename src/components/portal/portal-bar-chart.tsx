type ChartItem = {
  label: string;
  value: number;
  color: string;
};

const chartColors: Record<string, string> = {
  "bg-sky-500": "#0EA5E9",
  "bg-emerald-600": "#059669",
  "bg-amber-500": "#F59E0B",
  "bg-[#176B45]": "#176B45",
  "bg-red-500": "#EF4444",
};

const chartWidth = 760;
const chartHeight = 330;
const chartPadding = { top: 20, right: 20, bottom: 60, left: 54 };
const plotHeight = chartHeight - chartPadding.top - chartPadding.bottom;
const plotWidth = chartWidth - chartPadding.left - chartPadding.right;
const tickCount = 4;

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
  const maxValue = Math.max(0, ...items.map((item) => item.value));
  const tickStep = Math.max(1, Math.ceil(maxValue / tickCount));
  const axisMax = tickStep * tickCount;
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const slotWidth = items.length > 0 ? plotWidth / items.length : plotWidth;
  const barWidth = Math.min(68, slotWidth * 0.48);
  const baseline = chartPadding.top + plotHeight;

  return (
    <section className="h-full min-w-0 rounded-2xl border border-[#E6ECE7] bg-white p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-bold text-[#1B2921]">{title}</h2>
          <p className="mt-1 text-xs text-[#7B887F]">{description}</p>
        </div>
        {!loading && (
          <span className="rounded-full bg-[#F3F7F4] px-3 py-1 text-xs font-semibold tabular-nums text-[#58665D]">
            Total: {total}
          </span>
        )}
      </div>

      {loading ? (
        <p className="rounded-xl bg-[#F8FAF7] p-5 text-center text-sm text-[#7B887F]">
          Memuat grafik…
        </p>
      ) : items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[#D5E0D7] bg-[#F8FAF7] p-5 text-center text-sm text-[#7B887F]">
          Belum ada kategori data untuk ditampilkan.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <svg
            aria-label={`${title}. Total ${total}. Grafik batang berdasarkan jumlah pada setiap kategori.`}
            className="mx-auto h-auto min-w-[560px] max-w-[880px] w-full"
            role="img"
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          >
            <title>{title}</title>
            <desc>
              Sumbu vertikal menunjukkan jumlah, sedangkan sumbu horizontal
              menunjukkan kategori.
            </desc>

            {Array.from({ length: tickCount + 1 }, (_, index) => {
              const value = axisMax - index * tickStep;
              const y =
                chartPadding.top + (index / tickCount) * plotHeight;
              return (
                <g key={value}>
                  <line
                    x1={chartPadding.left}
                    y1={y}
                    x2={chartWidth - chartPadding.right}
                    y2={y}
                    stroke={value === 0 ? "#B9C6BD" : "#E8EEE9"}
                    strokeWidth={value === 0 ? 1.5 : 1}
                  />
                  <text
                    x={chartPadding.left - 12}
                    y={y + 4}
                    fill="#7B887F"
                    fontSize="12"
                    textAnchor="end"
                  >
                    {value}
                  </text>
                </g>
              );
            })}

            {items.map((item, index) => {
              const centerX =
                chartPadding.left + slotWidth * index + slotWidth / 2;
              const barHeight = (item.value / axisMax) * plotHeight;
              const barY = baseline - barHeight;
              const fill = chartColors[item.color] || "#176B45";

              return (
                <g key={item.label}>
                  <rect
                    x={centerX - barWidth / 2}
                    y={barY}
                    width={barWidth}
                    height={barHeight}
                    rx="8"
                    fill={fill}
                    opacity="0.9"
                  >
                    <title>
                      {item.label}: {item.value}
                    </title>
                  </rect>
                  <text
                    x={centerX}
                    y={barHeight > 0 ? Math.max(chartPadding.top + 13, barY - 8) : baseline - 10}
                    fill="#34463A"
                    fontSize="13"
                    fontWeight="700"
                    textAnchor="middle"
                  >
                    {item.value}
                  </text>
                  <text
                    x={centerX}
                    y={baseline + 24}
                    fill="#58665D"
                    fontSize="12"
                    textAnchor="middle"
                  >
                    {item.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </section>
  );
}
