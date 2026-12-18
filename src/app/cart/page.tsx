import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/queries/auth";
import { getCartWithItems } from "@/lib/queries/cart";
import { CartClient } from "@/components/cart/CartClient";

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const supabase = await createClient();
  const { user } = await getCurrentUser(supabase);
  if (!user) {
    redirect("/login?next=/cart");
  }

  const { cartId, items } = await getCartWithItems(supabase, user.user_id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
          Keranjang Belanja
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Periksa game pilihan Anda sebelum melanjutkan pembayaran
        </p>
      </div>

      <CartClient cartId={cartId} initialItems={items} />
    </div>
  );
}
