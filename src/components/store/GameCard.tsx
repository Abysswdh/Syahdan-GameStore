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
      className={`group flex flex-col overflow-hidden rounded-[14px] border border-white/[0.06] bg-[#1D1D27] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#F8B91C]/70 hover:bg-[#262633] hover:shadow-xl hover:shadow-black/40 focus:outline-none focus:ring-2 focus:ring-[#F8B91C] ${className}`}
    >
      {/* Portrait Cover (3:4) */}
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-t-[14px] bg-[#101016]">
        <GameCover
          title={game.game_name}
          coverUrl={getCoverUrl(game)}
          className="h-full w-full"
        />

        {isOwned && (
          <span className="absolute left-2.5 top-2.5 rounded-md bg-[#3DDC97] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#14141B] shadow">
            Dimiliki
          </span>
        )}

        {isWishlisted && (
          <span
            aria-label="Di Wishlist"
            className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 backdrop-blur-sm"
          >
            <Heart className="h-3.5 w-3.5 fill-[#FF5C6C] text-[#FF5C6C]" />
          </span>
        )}
      </div>

      {/* Info Strip */}
      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <h3 className="truncate text-sm font-semibold text-white group-hover:text-[#F8B91C] transition-colors">
            {game.game_name}
          </h3>
          <p className="mt-0.5 truncate text-xs text-[#A1A1B5]">{mainGenre}</p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 pt-2.5 border-t border-white/[0.06]">
          <span
            className={`inline-flex items-center gap-1 text-xs font-semibold ${
              isFree ? "text-[#3DDC97]" : "text-white"
            }`}
          >
            <Tag className="h-3 w-3 text-[#6B6B80] shrink-0" />
            <span className="truncate">{formatRupiah(game.price)}</span>
          </span>

          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#A1A1B5] shrink-0">
            <Star className="h-3.5 w-3.5 fill-[#F8B91C] text-[#F8B91C]" />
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
      className={`flex flex-col overflow-hidden rounded-[14px] border border-white/[0.06] bg-[#1D1D27] animate-pulse ${className}`}
    >
      <div className="aspect-[3/4] w-full bg-[#262633]" />
      <div className="p-3.5 space-y-2.5">
        <div className="h-4 w-3/4 rounded bg-[#262633]" />
        <div className="h-3 w-1/2 rounded bg-[#262633]" />
        <div className="pt-2 border-t border-white/[0.06] flex justify-between">
          <div className="h-3.5 w-16 rounded bg-[#262633]" />
          <div className="h-3.5 w-8 rounded bg-[#262633]" />
        </div>
      </div>
    </div>
  );
}
