import { createClient } from "@/lib/supabase/server";
import {
  CartsAdminClient,
  type AdminCartItemRow,
} from "@/app/admin/carts/CartsAdminClient";

export const dynamic = "force-dynamic";

export default async function AdminCartsPage() {
  const supabase = await createClient();
  const [itemsRes, cartsRes, profilesRes, gamesRes] = await Promise.all([
    supabase
      .from("cart_items")
      .select("*")
      .order("added_at", { ascending: false }),
    supabase.from("carts").select("cart_id, user_id"),
    supabase.from("users").select("user_id, username"),
    supabase.from("games").select("game_id, game_name"),
  ]);

  const cartOwnerMap = new Map<number, number>();
  for (const c of cartsRes.data ?? []) {
    cartOwnerMap.set(c.cart_id, c.user_id);
  }
  const playerMap = new Map<number, string>();
  for (const p of profilesRes.data ?? []) {
    playerMap.set(p.user_id, p.username);
  }
  const gameMap = new Map<number, string>();
  for (const g of gamesRes.data ?? []) {
    gameMap.set(g.game_id, g.game_name);
  }

  const rows: AdminCartItemRow[] = (itemsRes.data ?? []).map((item) => {
    const userId = cartOwnerMap.get(item.cart_id);
    return {
      cart_id: item.cart_id,
      game_id: item.game_id,
      username: userId
        ? playerMap.get(userId) ?? `Pemain #${userId}`
        : "-",
      game_name: gameMap.get(item.game_id) ?? `Game #${item.game_id}`,
      added_at: item.added_at,
    };
  });

  return <CartsAdminClient rows={rows} />;
}
