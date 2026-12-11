export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-56 rounded bg-[#1D1D27]" />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-24 rounded-[14px] bg-[#1D1D27] border border-white/[0.06]"
          />
        ))}
      </div>
      <div className="h-80 rounded-[14px] bg-[#1D1D27] border border-white/[0.06]" />
    </div>
  );
}
