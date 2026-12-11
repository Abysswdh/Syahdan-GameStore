import type { SupabaseClient } from "@supabase/supabase-js";
import type { CartItem, PaymentMethod } from "@/types/database";

export async function getCartWithItems(
  supabase: SupabaseClient,
  userId: number
): Promise<{ cartId: number | null; items: CartItem[] }> {
  const { data: cart } = await supabase
    .from("carts")
    .select("cart_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (!cart) return { cartId: null, items: [] };

  const { data: items, error } = await supabase
    .from("cart_items")
    .select(
      `
      cart_id,
      game_id,
      added_at,
      games (
        game_id,
        publisher_id,
        developer_id,
        game_name,
        description,
        release_date,
        price,
        is_active,
        developers ( developer_id, developer_name ),
        publishers ( publisher_id, publisher_name ),
        game_pictures ( picture_id, game_id, picture_url, picture_type, is_primary )
      )
    `
    )
    .eq("cart_id", cart.cart_id)
    .order("added_at", { ascending: false });

  if (error || !items) return { cartId: cart.cart_id, items: [] };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapped: CartItem[] = items.map((row: any) => ({
    cart_id: row.cart_id,
    game_id: row.game_id,
    added_at: row.added_at,
    game: row.games
      ? {
          ...row.games,
          price: Number(row.games.price ?? 0),
          developer: row.games.developers ?? null,
          publisher: row.games.publishers ?? null,
          pictures: row.games.game_pictures ?? [],
        }
      : null,
  }));

  return { cartId: cart.cart_id, items: mapped };
}

export async function removeCartItem(
  supabase: SupabaseClient,
  cartId: number,
  gameId: number
): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from("cart_items")
    .delete()
    .eq("cart_id", cartId)
    .eq("game_id", gameId);

  return { error: error ? error.message : null };
}

export async function checkoutCart(
  supabase: SupabaseClient,
  paymentMethod: PaymentMethod
): Promise<{ orderId: number | null; error: string | null }> {
  const { data, error } = await supabase.rpc("checkout_cart", {
    p_payment_method: paymentMethod,
  });

  if (error) {
    return { orderId: null, error: error.message };
  }

  return { orderId: Number(data), error: null };
}
