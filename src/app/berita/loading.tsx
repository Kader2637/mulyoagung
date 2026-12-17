export default function BeritaLoading() {
  return (
    <div className="min-h-screen bg-[#F8FAF7] animate-pulse">
      <div className="h-16 border-b border-[#E6ECE7] bg-white" />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
        <div className="h-10 w-72 rounded-xl bg-[#E6ECE7]" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-80 rounded-2xl bg-white border border-[#E6ECE7]" />
          ))}
        </div>
      </div>
    </div>
  );
}
