"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Heart, Loader2, ShoppingCart } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/ToastProvider";

interface GameActionsProps {
  gameId: number;
  userId: number | null;
  cartId: number | null;
  isOwned: boolean;
  initialInCart: boolean;
  initialInWishlist: boolean;
}

export function GameActions({
  gameId,
  userId,
  cartId,
  isOwned,
  initialInCart,
  initialInWishlist,
}: GameActionsProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [inCart, setInCart] = useState(initialInCart);
  const [inWishlist, setInWishlist] = useState(initialInWishlist);
  const [loadingCart, setLoadingCart] = useState(false);
  const [loadingWishlist, setLoadingWishlist] = useState(false);

  const handleAddToCart = async () => {
    if (!userId || !cartId) {
      router.push(`/login?next=/games/${gameId}`);
      return;
    }

    setLoadingCart(true);
    const supabase = createClient();
    const { error } = await supabase.from("cart_items").insert({
      cart_id: cartId,
      game_id: gameId,
    });
    setLoadingCart(false);

    if (error) {
      if (error.code === "23505") {
        setInCart(true);
        showToast("Game sudah ada di keranjang Anda.", "info");
      } else {
        showToast("Gagal menambahkan ke keranjang: " + error.message, "error");
      }
      return;
    }

    setInCart(true);
    showToast("Berhasil ditambahkan ke keranjang!", "success");
    router.refresh();
  };

  const handleToggleWishlist = async () => {
    if (!userId) {
      router.push(`/login?next=/games/${gameId}`);
      return;
    }

    setLoadingWishlist(true);
    const supabase = createClient();

    if (inWishlist) {
      const { error } = await supabase
        .from("wishlists")
        .delete()
        .eq("user_id", userId)
        .eq("game_id", gameId);
      setLoadingWishlist(false);

      if (error) {
        showToast("Gagal menghapus dari wishlist: " + error.message, "error");
        return;
      }
      setInWishlist(false);
      showToast("Dihapus dari wishlist.", "info");
    } else {
      const { error } = await supabase.from("wishlists").insert({
        user_id: userId,
        game_id: gameId,
      });
      setLoadingWishlist(false);

      if (error) {
        if (error.code === "23505") {
          setInWishlist(true);
        } else {
          showToast("Gagal menambahkan ke wishlist: " + error.message, "error");
          return;
        }
      }
      setInWishlist(true);
      showToast("Berhasil ditambahkan ke wishlist!", "success");
    }
    router.refresh();
  };

  if (isOwned) {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 rounded-[10px] border border-[#3DDC97]/40 bg-[#3DDC97]/15 px-4 py-3 text-sm font-semibold text-[#3DDC97]">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          Sudah dimiliki
        </div>
        <Link
          href="/library"
          className="block w-full rounded-[10px] border border-white/10 bg-[#14141B] py-2.5 text-center text-sm font-semibold text-white hover:border-[#F8B91C] transition-colors"
        >
          Buka Library
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {inCart ? (
        <Link
          href="/cart"
          className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#3DDC97] px-4 py-3 text-sm font-bold text-[#14141B] hover:opacity-90 transition-opacity"
        >
          <ShoppingCart className="h-4 w-4" />
          Lihat di Keranjang
        </Link>
      ) : (
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={loadingCart}
          className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#F8B91C] px-4 py-3 text-sm font-bold text-[#14141B] hover:bg-[#FFC93D] transition-colors disabled:opacity-60"
        >
          {loadingCart ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ShoppingCart className="h-4 w-4" />
          )}
          Tambah ke Keranjang
        </button>
      )}

      <button
        type="button"
        onClick={handleToggleWishlist}
        disabled={loadingWishlist}
        className={`flex w-full items-center justify-center gap-2 rounded-[10px] border px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-60 ${
          inWishlist
            ? "border-[#FF5C6C]/50 bg-[#FF5C6C]/15 text-[#FF5C6C] hover:bg-[#FF5C6C]/25"
            : "border-white/10 bg-[#14141B] text-white hover:border-[#F8B91C]"
        }`}
      >
        {loadingWishlist ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Heart className={`h-4 w-4 ${inWishlist ? "fill-[#FF5C6C] text-[#FF5C6C]" : ""}`} />
        )}
        {inWishlist ? "Di Wishlist" : "Tambah ke Wishlist"}
      </button>
    </div>
  );
}
