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
      <div className="rounded-[14px] border border-[#E2E8F0] bg-white p-12 text-center shadow-xs">
        <Heart className="mx-auto h-14 w-14 text-[#94A3B8]" />
        <h2 className="mt-4 text-xl font-bold text-[#0F172A]">
          Wishlist Anda Kosong
        </h2>
        <p className="mt-1 text-sm text-[#475569]">
          Simpan game yang ingin Anda beli nanti di sini.
        </p>
        <Link
          href="/store"
          className="mt-6 inline-block rounded-[10px] bg-[#1568B8] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0F5298] transition-colors"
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
            className="flex flex-col overflow-hidden rounded-[14px] border border-[#E2E8F0] bg-white p-4 space-y-4 hover:border-[#CBD5E1] transition-colors"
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
                  className="block truncate text-sm font-bold text-[#0F172A] hover:text-[#1568B8] transition-colors"
                >
                  {game.game_name}
                </Link>
                <p className="text-[11px] text-[#94A3B8] mt-0.5">
                  Ditambahkan {formatDate(entry.added_at)}
                </p>
                <p className="mt-2 text-sm font-bold text-[#1568B8]">
                  {formatRupiah(game.price)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-[#E2E8F0] mt-auto">
              <button
                type="button"
                onClick={() => handleMoveToCart(game.game_id)}
                disabled={isBusy}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-[10px] bg-[#1568B8] px-3 py-2 text-xs font-semibold text-white hover:bg-[#0F5298] transition-colors disabled:opacity-50"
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
                className="rounded-[10px] border border-red-200 bg-red-50 p-2 text-[#DC2626] hover:bg-red-100 transition-colors disabled:opacity-50"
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
