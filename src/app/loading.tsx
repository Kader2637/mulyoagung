export default function Loading() {
  return (
    <div className="min-h-screen bg-[#F8FAF7] animate-pulse">
      <div className="h-16 border-b border-[#E6ECE7] bg-white" />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="h-6 w-44 rounded-full bg-[#E6ECE7]" />
            <div className="h-12 w-full rounded-2xl bg-[#E6ECE7]" />
            <div className="h-12 w-4/5 rounded-2xl bg-[#E6ECE7]" />
            <div className="h-20 w-full rounded-2xl bg-[#E6ECE7]/70" />
            <div className="flex gap-3 pt-2">
              <div className="h-12 w-36 rounded-xl bg-[#176B45]/20" />
              <div className="h-12 w-36 rounded-xl bg-[#E6ECE7]" />
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="h-[360px] w-full rounded-3xl bg-[#E6ECE7]" />
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-white border border-[#E6ECE7]" />
          ))}
        </div>
      </div>
    </div>
  );
}
