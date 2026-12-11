import { GameCardSkeleton } from "@/components/store/GameCard";

export default function StoreLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-48 rounded bg-[#1D1D27]" />
      <div className="h-11 w-full rounded-[12px] bg-[#1D1D27] border border-white/[0.06]" />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <GameCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
