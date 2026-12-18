import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/queries/auth";
import { getWishlistItems } from "@/lib/queries/wishlist";
import { WishlistClient } from "@/components/wishlist/WishlistClient";

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const supabase = await createClient();
  const { user } = await getCurrentUser(supabase);
  if (!user) {
    redirect("/login?next=/wishlist");
  }

  const [items, cartRes] = await Promise.all([
    getWishlistItems(supabase, user.user_id),
    supabase
      .from("carts")
      .select("cart_id")
      .eq("user_id", user.user_id)
      .maybeSingle(),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
          Wishlist Saya
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Daftar {items.length} game yang Anda simpan
        </p>
      </div>

      <WishlistClient
        userId={user.user_id}
        cartId={cartRes.data?.cart_id ?? null}
        initialItems={items}
      />
    </div>
  );
}
