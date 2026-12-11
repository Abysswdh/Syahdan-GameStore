"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CreditCard,
  Loader2,
  ShoppingBag,
  Trash2,
  Wallet,
  QrCode,
  Landmark,
} from "lucide-react";
import type { CartItem, PaymentMethod } from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import { checkoutCart, removeCartItem } from "@/lib/queries/cart";
import { formatRupiah, formatRupiahAlways, getCoverUrl } from "@/lib/utils";
import { GameCover } from "@/components/store/GameCover";
import { useToast } from "@/components/ui/ToastProvider";

interface CartClientProps {
  cartId: number | null;
  initialItems: CartItem[];
}

const PAYMENT_METHODS: {
  value: PaymentMethod;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { value: "QRIS", label: "QRIS", desc: "Scan instan via aplikasi bank/e-wallet", icon: QrCode },
  { value: "Transfer", label: "Transfer Bank", desc: "BCA, Mandiri, BNI, BRI", icon: Landmark },
  { value: "E-Wallet", label: "E-Wallet", desc: "GoPay, OVO, DANA, ShopeePay", icon: Wallet },
  { value: "Credit Card", label: "Kartu Kredit", desc: "Visa / Mastercard", icon: CreditCard },
];

export function CartClient({ cartId, initialItems }: CartClientProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const [items, setItems] = useState<CartItem[]>(initialItems);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("QRIS");
  const [removingId, setRemovingId] = useState<number | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);

  const totalAmount = items.reduce(
    (sum, item) => sum + Number(item.game?.price ?? 0),
    0
  );

  const handleRemove = async (gameId: number) => {
    if (!cartId) return;
    setRemovingId(gameId);
    const supabase = createClient();
    const { error } = await removeCartItem(supabase, cartId, gameId);
    setRemovingId(null);

    if (error) {
      showToast("Gagal menghapus item: " + error, "error");
      return;
    }

    setItems((prev) => prev.filter((item) => item.game_id !== gameId));
    showToast("Game dihapus dari keranjang.", "info");
    router.refresh();
  };

  const handleCheckout = async () => {
    setCheckingOut(true);
    const supabase = createClient();
    const { orderId, error } = await checkoutCart(supabase, paymentMethod);
    setCheckingOut(false);

    if (error || !orderId) {
      showToast(error || "Checkout gagal. Silakan coba lagi.", "error");
      return;
    }

    showToast("Checkout berhasil! Pesanan Anda telah dibuat.", "success");
    router.push(`/orders/${orderId}?success=1`);
    router.refresh();
  };

  if (items.length === 0) {
    return (
      <div className="rounded-[14px] border border-white/[0.06] bg-[#1D1D27] p-12 text-center">
        <ShoppingBag className="mx-auto h-14 w-14 text-[#6B6B80]" />
        <h2 className="mt-4 text-xl font-bold text-white">
          Keranjang Belanja Kosong
        </h2>
        <p className="mt-1 text-sm text-[#A1A1B5]">
          Jelajahi katalog toko dan tambahkan game favorit Anda ke keranjang.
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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Item List */}
      <div className="lg:col-span-8 space-y-3">
        {items.map((item) => {
          const game = item.game;
          if (!game) return null;
          return (
            <div
              key={item.game_id}
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-[14px] border border-white/[0.06] bg-[#1D1D27] p-4 hover:border-white/15 transition-colors"
            >
              <div className="flex items-center gap-4 min-w-0">
                <Link href={`/games/${game.game_id}`} className="shrink-0">
                  <GameCover
                    title={game.game_name}
                    coverUrl={getCoverUrl(game)}
                    className="h-20 w-16 rounded-[10px]"
                  />
                </Link>
                <div className="min-w-0">
                  <Link
                    href={`/games/${game.game_id}`}
                    className="block truncate text-base font-bold text-white hover:text-[#F8B91C]"
                  >
                    {game.game_name}
                  </Link>
                  <p className="text-xs text-[#A1A1B5] mt-0.5">
                    {game.developer?.developer_name ?? "Developer"}
                  </p>
                  <p className="mt-1.5 text-sm font-bold text-[#F8B91C]">
                    {formatRupiah(game.price)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleRemove(game.game_id)}
                disabled={removingId === game.game_id}
                aria-label={`Hapus ${game.game_name} dari keranjang`}
                className="flex items-center gap-1.5 rounded-[10px] border border-[#FF5C6C]/30 bg-[#FF5C6C]/10 px-3 py-1.5 text-xs font-medium text-[#FF5C6C] hover:bg-[#FF5C6C]/20 transition-colors disabled:opacity-50 self-end sm:self-center"
              >
                {removingId === game.game_id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                Hapus
              </button>
            </div>
          );
        })}
      </div>

      {/* Checkout Summary */}
      <aside className="lg:col-span-4 rounded-[14px] border border-white/[0.06] bg-[#1D1D27] p-6 space-y-6 lg:sticky lg:top-20">
        <h2 className="text-lg font-bold text-white">Ringkasan Pembayaran</h2>

        <div className="space-y-2.5">
          <p className="text-xs font-medium text-[#A1A1B5]">Metode Pembayaran</p>
          <div className="space-y-2">
            {PAYMENT_METHODS.map((method) => {
              const Icon = method.icon;
              const selected = paymentMethod === method.value;
              return (
                <button
                  key={method.value}
                  type="button"
                  onClick={() => setPaymentMethod(method.value)}
                  className={`flex w-full items-center gap-3 rounded-[10px] border p-3 text-left transition-colors ${
                    selected
                      ? "border-[#F8B91C] bg-[#262633]"
                      : "border-white/[0.06] bg-[#14141B] hover:border-white/20"
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 shrink-0 ${
                      selected ? "text-[#F8B91C]" : "text-[#A1A1B5]"
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white">
                      {method.label}
                    </p>
                    <p className="text-xs text-[#6B6B80] truncate">
                      {method.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-white/[0.06] pt-4 space-y-2 text-sm">
          <div className="flex justify-between text-[#A1A1B5]">
            <span>Jumlah Game</span>
            <span>{items.length} item</span>
          </div>
          <div className="flex justify-between text-lg font-bold text-white pt-1">
            <span>Total</span>
            <span className="text-[#F8B91C]">
              {formatRupiahAlways(totalAmount)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCheckout}
          disabled={checkingOut}
          className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#F8B91C] py-3 text-sm font-bold text-[#14141B] hover:bg-[#FFC93D] transition-colors shadow-lg shadow-[#F8B91C]/15 disabled:opacity-60"
        >
          {checkingOut && <Loader2 className="h-4 w-4 animate-spin" />}
          {checkingOut ? "Memproses Checkout..." : "Checkout"}
        </button>
      </aside>
    </div>
  );
}
