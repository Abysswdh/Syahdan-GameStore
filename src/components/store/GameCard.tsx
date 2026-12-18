import Link from "next/link";
import { Heart, Star, Tag } from "lucide-react";
import type { GameWithDetails } from "@/types/database";
import { formatRupiah, getCoverUrl } from "@/lib/utils";
import { GameCover } from "@/components/store/GameCover";

interface GameCardProps {
  game: GameWithDetails;
  isOwned?: boolean;
  isWishlisted?: boolean;
  className?: string;
}

export function GameCard({
  game,
  isOwned = false,
  isWishlisted = false,
  className = "",
}: GameCardProps) {
  const isFree = game.price === 0;
  const reviewCount = game.rating?.review_count ?? 0;
  const pct = game.rating?.positive_percent;
  const ratingText =
    reviewCount > 0 && pct !== null && pct !== undefined
      ? (Math.round((pct / 20) * 10) / 10).toFixed(1)
      : "Baru";

  const mainGenre = game.genres?.[0]?.genre_name ?? "Game";

  return (
    <Link
      href={`/games/${game.game_id}`}
      className={`group flex flex-col overflow-hidden rounded-[14px] border border-[#E2E8F0] bg-white transition-all duration-150 hover:-translate-y-0.5 hover:border-[#1568B8]/50 hover:shadow-md hover:shadow-slate-900/5 focus:outline-none focus:ring-2 focus:ring-[#1568B8] ${className}`}
    >
      {/* Portrait Cover (3:4) */}
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-t-[13px] bg-[#F1F5F9]">
        <GameCover
          title={game.game_name}
          coverUrl={getCoverUrl(game)}
          className="h-full w-full"
        />

        {isOwned && (
          <span className="absolute left-2.5 top-2.5 rounded-md bg-[#059669] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow-xs">
            Dimiliki
          </span>
        )}

        {isWishlisted && (
          <span
            aria-label="Di Wishlist"
            className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 backdrop-blur-xs shadow-xs"
          >
            <Heart className="h-3.5 w-3.5 fill-[#DC2626] text-[#DC2626]" />
          </span>
        )}
      </div>

      {/* Info Strip */}
      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <h3 className="truncate text-sm font-semibold text-[#0F172A] group-hover:text-[#1568B8] transition-colors">
            {game.game_name}
          </h3>
          <p className="mt-0.5 truncate text-xs text-[#475569]">{mainGenre}</p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 pt-2.5 border-t border-[#E2E8F0]">
          <span
            className={`inline-flex items-center gap-1 text-xs font-semibold ${
              isFree ? "text-[#059669]" : "text-[#0F172A]"
            }`}
          >
            <Tag className="h-3 w-3 text-[#94A3B8] shrink-0" />
            <span className="truncate">{formatRupiah(game.price)}</span>
          </span>

          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#475569] shrink-0">
            <Star className="h-3.5 w-3.5 fill-[#F3931B] text-[#F3931B]" />
            <span>{ratingText}</span>
          </span>
        </div>
      </div>
    </Link>
  );
}

export function GameCardSkeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex flex-col overflow-hidden rounded-[14px] border border-[#E2E8F0] bg-white animate-pulse ${className}`}
    >
      <div className="aspect-[3/4] w-full bg-[#F1F5F9]" />
      <div className="p-3.5 space-y-2.5">
        <div className="h-4 w-3/4 rounded bg-[#E2E8F0]" />
        <div className="h-3 w-1/2 rounded bg-[#F1F5F9]" />
        <div className="pt-2 border-t border-[#E2E8F0] flex justify-between">
          <div className="h-3.5 w-16 rounded bg-[#E2E8F0]" />
          <div className="h-3.5 w-8 rounded bg-[#F1F5F9]" />
        </div>
      </div>
    </div>
  );
}
