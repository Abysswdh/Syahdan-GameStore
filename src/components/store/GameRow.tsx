"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { GameWithDetails } from "@/types/database";
import { GameCard } from "@/components/store/GameCard";

interface GameRowProps {
  title: string;
  viewAllHref?: string;
  games: GameWithDetails[];
  ownedIds?: Set<number>;
  wishlistedIds?: Set<number>;
}

export function GameRow({
  title,
  viewAllHref,
  games,
  ownedIds,
  wishlistedIds,
}: GameRowProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  if (games.length === 0) return null;

  const scrollByAmount = (dir: "left" | "right") => {
    if (!scrollerRef.current) return;
    const width = scrollerRef.current.clientWidth * 0.75;
    scrollerRef.current.scrollBy({
      left: dir === "left" ? -width : width,
      behavior: "smooth",
    });
  };

  return (
    <section aria-label={title} className="group/row relative space-y-3.5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
          {title}
        </h2>
        {viewAllHref && (
          <Link
            href={viewAllHref}
            className="text-xs sm:text-sm font-semibold text-[#F8B91C] hover:text-[#FFC93D] transition-colors focus:outline-none focus:ring-2 focus:ring-[#F8B91C] rounded px-1"
          >
            Lihat semua
          </Link>
        )}
      </div>

      <div className="relative">
        {/* Desktop Scroll Arrows */}
        <button
          type="button"
          onClick={() => scrollByAmount("left")}
          aria-label={`Gulir ${title} ke kiri`}
          className="hidden lg:flex absolute -left-3 top-1/2 z-10 -translate-y-1/2 h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#14141B]/90 text-white shadow-xl opacity-0 group-hover/row:opacity-100 hover:border-[#F8B91C] hover:text-[#F8B91C] transition-all"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div
          ref={scrollerRef}
          className="no-scrollbar flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-1"
        >
          {games.map((game) => (
            <div
              key={game.game_id}
              className="w-[160px] sm:w-[175px] shrink-0 snap-start"
            >
              <GameCard
                game={game}
                isOwned={ownedIds?.has(game.game_id)}
                isWishlisted={wishlistedIds?.has(game.game_id)}
              />
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => scrollByAmount("right")}
          aria-label={`Gulir ${title} ke kanan`}
          className="hidden lg:flex absolute -right-3 top-1/2 z-10 -translate-y-1/2 h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#14141B]/90 text-white shadow-xl opacity-0 group-hover/row:opacity-100 hover:border-[#F8B91C] hover:text-[#F8B91C] transition-all"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}
