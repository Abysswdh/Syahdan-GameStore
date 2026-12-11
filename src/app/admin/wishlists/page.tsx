import { createClient } from "@/lib/supabase/server";
import {
  WishlistsAdminClient,
  type AdminWishlistRow,
} from "@/app/admin/wishlists/WishlistsAdminClient";

export const dynamic = "force-dynamic";

export default async function AdminWishlistsPage() {
  const supabase = await createClient();
  const [wishRes, profilesRes, gamesRes] = await Promise.all([
    supabase
      .from("wishlists")
      .select("*")
      .order("added_at", { ascending: false }),
    supabase.from("users").select("user_id, username"),
    supabase.from("games").select("game_id, game_name"),
  ]);

  const playerMap = new Map<number, string>();
  for (const p of profilesRes.data ?? []) {
    playerMap.set(p.user_id, p.username);
  }
  const gameMap = new Map<number, string>();
  for (const g of gamesRes.data ?? []) {
    gameMap.set(g.game_id, g.game_name);
  }

  const rows: AdminWishlistRow[] = (wishRes.data ?? []).map((w) => ({
    user_id: w.user_id,
    game_id: w.game_id,
    username: playerMap.get(w.user_id) ?? `Pemain #${w.user_id}`,
    game_name: gameMap.get(w.game_id) ?? `Game #${w.game_id}`,
    added_at: w.added_at,
  }));

  return <WishlistsAdminClient rows={rows} />;
}
