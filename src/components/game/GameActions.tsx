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
        <div className="flex items-center gap-2 rounded-[10px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-[#059669]">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          Sudah dimiliki
        </div>
        <Link
          href="/library"
          className="block w-full rounded-[10px] border border-[#CBD5E1] bg-white py-2.5 text-center text-sm font-semibold text-[#0F172A] hover:border-[#1568B8] hover:text-[#1568B8] hover:bg-[#EFF6FF]/40 transition-colors"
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
          className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#059669] px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
        >
          <ShoppingCart className="h-4 w-4" />
          Lihat di Keranjang
        </Link>
      ) : (
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={loadingCart}
          className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#1568B8] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0F5298] transition-colors disabled:opacity-60 shadow-xs"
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
            ? "border-red-200 bg-red-50 text-[#DC2626] hover:bg-red-100"
            : "border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#1568B8] hover:text-[#1568B8] hover:bg-[#EFF6FF]/40"
        }`}
      >
        {loadingWishlist ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Heart className={`h-4 w-4 ${inWishlist ? "fill-[#DC2626] text-[#DC2626]" : ""}`} />
        )}
        {inWishlist ? "Di Wishlist" : "Tambah ke Wishlist"}
      </button>
    </div>
  );
}
