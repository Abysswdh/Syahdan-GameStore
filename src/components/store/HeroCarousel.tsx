"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Loader2, ShoppingCart } from "lucide-react";
import type { GameWithDetails } from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import { formatRupiah, getBannerUrl } from "@/lib/utils";
import { GameCover } from "@/components/store/GameCover";
import { useToast } from "@/components/ui/ToastProvider";

interface HeroCarouselProps {
  games: GameWithDetails[];
  userId?: number | null;
  cartId?: number | null;
  ownedIds?: number[];
}

export function HeroCarousel({
  games,
  userId = null,
  cartId = null,
  ownedIds = [],
}: HeroCarouselProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [addingId, setAddingId] = useState<number | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  useEffect(() => {
    if (games.length <= 1 || paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % games.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [games.length, paused]);

  if (games.length === 0) {
    return (
      <div className="rounded-2xl border border-white/[0.06] bg-[#1D1D27] p-12 text-center text-[#A1A1B5]">
        Belum ada game unggulan tersedia.
      </div>
    );
  }

  const current = games[activeIndex];
  const isOwned = ownedIds.includes(current.game_id);
  const firstGenre = current.genres?.[0]?.genre_name ?? "Unggulan";

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + games.length) % games.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % games.length);
  };

  const handleQuickAdd = async () => {
    if (!userId || !cartId) {
      router.push(`/login?next=/games/${current.game_id}`);
      return;
    }
    setAddingId(current.game_id);
    const supabase = createClient();
    const { error } = await supabase.from("cart_items").insert({
      cart_id: cartId,
      game_id: current.game_id,
    });
    setAddingId(null);

    if (error) {
      if (error.code === "23505") {
        showToast("Game sudah ada di keranjang Anda.", "info");
        router.push("/cart");
      } else {
        showToast("Gagal menambahkan ke keranjang: " + error.message, "error");
      }
      return;
    }

    showToast(`${current.game_name} ditambahkan ke keranjang!`, "success");
    router.refresh();
  };

  return (
    <section
      aria-label="Game Unggulan"
      tabIndex={0}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") handlePrev();
        if (e.key === "ArrowRight") handleNext();
      }}
      onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchStartX === null) return;
        const diff = e.changedTouches[0].clientX - touchStartX;
        if (diff > 50) handlePrev();
        if (diff < -50) handleNext();
        setTouchStartX(null);
      }}
      className="relative h-[320px] sm:h-[360px] lg:h-[380px] overflow-hidden rounded-2xl border border-white/[0.06] bg-[#1D1D27] shadow-2xl focus:outline-none focus:ring-2 focus:ring-[#F8B91C]"
    >
      {/* Full-bleed Banner */}
      <GameCover
        title={current.game_name}
        coverUrl={getBannerUrl(current)}
        className="absolute inset-0 h-full w-full"
      />

      {/* Left-to-right Dark Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#101016] via-[#101016]/80 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#101016]/90 via-transparent to-transparent" />

      {/* Left Overlay Content */}
      <div className="relative z-10 flex h-full max-w-xl flex-col justify-end p-6 sm:p-8 lg:p-10">
        <span className="inline-flex w-fit items-center rounded-md bg-[#F8B91C]/20 border border-[#F8B91C]/40 px-2.5 py-0.5 text-xs font-semibold text-[#F8B91C]">
          {firstGenre}
        </span>

        <h1 className="mt-2.5 text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight line-clamp-2">
          {current.game_name}
        </h1>

        <p className="mt-2 line-clamp-3 text-xs sm:text-sm text-[#A1A1B5] leading-relaxed">
          {current.description ||
            "Temukan dan mainkan game terbaik di Syahdan Store."}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="text-lg sm:text-xl font-bold text-white mr-2">
            {formatRupiah(current.price)}
          </span>

          {isOwned ? (
            <Link
              href="/library"
              className="rounded-[10px] bg-[#3DDC97] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#14141B] hover:opacity-90 transition-opacity"
            >
              Sudah Dimiliki
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={addingId === current.game_id}
              className="inline-flex items-center gap-2 rounded-[10px] bg-[#F8B91C] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#14141B] hover:bg-[#FFC93D] transition-colors disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-[#F8B91C]"
            >
              {addingId === current.game_id ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShoppingCart className="h-4 w-4" />
              )}
              {current.price === 0 ? "Dapatkan Gratis" : "Tambah ke Keranjang"}
            </button>
          )}

          <Link
            href={`/games/${current.game_id}`}
            className="rounded-[10px] border border-white/15 bg-white/5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-[#F8B91C]"
          >
            Lihat Detail
          </Link>
        </div>
      </div>

      {/* Prev/Next Buttons */}
      {games.length > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Slide sebelumnya"
            className="hidden sm:flex absolute right-14 top-5 z-10 h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-black/50 text-white hover:border-[#F8B91C] hover:text-[#F8B91C] transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Slide berikutnya"
            className="hidden sm:flex absolute right-4 top-5 z-10 h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-black/50 text-white hover:border-[#F8B91C] hover:text-[#F8B91C] transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {/* Bottom-right Pagination Dots */}
          <div className="absolute bottom-5 right-6 z-10 flex items-center gap-2">
            {games.map((g, idx) => (
              <button
                key={g.game_id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Pilih ${g.game_name}`}
                className={`h-2 rounded-full transition-all ${
                  idx === activeIndex
                    ? "w-7 bg-[#F8B91C]"
                    : "w-2 bg-white/30 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
