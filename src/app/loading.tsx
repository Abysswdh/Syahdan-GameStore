import { GameCardSkeleton } from "@/components/store/GameCard";

export default function GlobalLoading() {
  return (
    <div className="space-y-10 animate-pulse">
      <div className="h-[320px] sm:h-[360px] lg:h-[380px] w-full rounded-2xl bg-[#1D1D27] border border-white/[0.06]" />
      <div className="space-y-4">
        <div className="h-6 w-44 rounded bg-[#1D1D27]" />
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <GameCardSkeleton
              key={i}
              className="w-[160px] sm:w-[175px] shrink-0"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
