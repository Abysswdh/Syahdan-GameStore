"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Loader2, ShoppingCart, Trash2 } from "lucide-react";
import type { WishlistEntry } from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import {
  moveWishlistToCart,
  removeWishlistItem,
} from "@/lib/queries/wishlist";
import { formatDate, formatRupiah, getCoverUrl } from "@/lib/utils";
import { GameCover } from "@/components/store/GameCover";
import { useToast } from "@/components/ui/ToastProvider";

interface WishlistClientProps {
  userId: number;
  cartId: number | null;
  initialItems: WishlistEntry[];
}

export function WishlistClient({
  userId,
  cartId,
  initialItems,
}: WishlistClientProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [items, setItems] = useState<WishlistEntry[]>(initialItems);
  const [busyId, setBusyId] = useState<number | null>(null);

  const handleRemove = async (gameId: number) => {
    setBusyId(gameId);
    const supabase = createClient();
    const { error } = await removeWishlistItem(supabase, userId, gameId);
    setBusyId(null);

    if (error) {
      showToast("Gagal menghapus dari wishlist: " + error, "error");
      return;
    }

    setItems((prev) => prev.filter((item) => item.game_id !== gameId));
    showToast("Game dihapus dari wishlist.", "info");
    router.refresh();
  };

  const handleMoveToCart = async (gameId: number) => {
    if (!cartId) {
      showToast("Keranjang tidak ditemukan.", "error");
      return;
    }
    setBusyId(gameId);
    const supabase = createClient();
    const { error } = await moveWishlistToCart(
      supabase,
      userId,
      cartId,
      gameId
    );
    setBusyId(null);

    if (error) {
      showToast(error, "error");
      return;
    }

    setItems((prev) => prev.filter((item) => item.game_id !== gameId));
    showToast("Game dipindahkan ke keranjang!", "success");
    router.refresh();
  };

  if (items.length === 0) {
    return (
      <div className="rounded-[14px] border border-white/[0.06] bg-[#1D1D27] p-12 text-center">
        <Heart className="mx-auto h-14 w-14 text-[#6B6B80]" />
        <h2 className="mt-4 text-xl font-bold text-white">
          Wishlist Anda Kosong
        </h2>
        <p className="mt-1 text-sm text-[#A1A1B5]">
          Simpan game yang ingin Anda beli nanti di sini.
        </p>
        <Link
          href="/store"
          className="mt-6 inline-block rounded-[10px] bg-[#F8B91C] px-6 py-2.5 text-sm font-bold text-[#14141B] hover:bg-[#FFC93D] transition-colors"
        >
          Jelajahi Toko
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {items.map((entry) => {
        const game = entry.game;
        if (!game) return null;
        const isBusy = busyId === game.game_id;

        return (
          <div
            key={game.game_id}
            className="flex flex-col overflow-hidden rounded-[14px] border border-white/[0.06] bg-[#1D1D27] p-4 space-y-4"
          >
            <div className="flex items-start gap-3.5">
              <Link href={`/games/${game.game_id}`} className="shrink-0">
                <GameCover
                  title={game.game_name}
                  coverUrl={getCoverUrl(game)}
                  className="h-24 w-18 rounded-[10px]"
                />
              </Link>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/games/${game.game_id}`}
                  className="block truncate text-sm font-bold text-white hover:text-[#F8B91C]"
                >
                  {game.game_name}
                </Link>
                <p className="text-[11px] text-[#6B6B80] mt-0.5">
                  Ditambahkan {formatDate(entry.added_at)}
                </p>
                <p className="mt-2 text-sm font-bold text-[#F8B91C]">
                  {formatRupiah(game.price)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-white/[0.06] mt-auto">
              <button
                type="button"
                onClick={() => handleMoveToCart(game.game_id)}
                disabled={isBusy}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-[10px] bg-[#F8B91C] px-3 py-2 text-xs font-bold text-[#14141B] hover:bg-[#FFC93D] transition-colors disabled:opacity-50"
              >
                {isBusy ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ShoppingCart className="h-3.5 w-3.5" />
                )}
                Pindahkan ke keranjang
              </button>
              <button
                type="button"
                onClick={() => handleRemove(game.game_id)}
                disabled={isBusy}
                aria-label={`Hapus ${game.game_name} dari wishlist`}
                className="rounded-[10px] border border-[#FF5C6C]/30 bg-[#FF5C6C]/10 p-2 text-[#FF5C6C] hover:bg-[#FF5C6C]/20 transition-colors disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
