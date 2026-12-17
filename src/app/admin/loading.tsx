export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-64 rounded-xl bg-[#E6ECE7]" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-2xl bg-white border border-[#E6ECE7]" />
        ))}
      </div>
      <div className="h-72 rounded-2xl bg-white border border-[#E6ECE7]" />
    </div>
  );
}
