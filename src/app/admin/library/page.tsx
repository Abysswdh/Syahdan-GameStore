import { createClient } from "@/lib/supabase/server";
import {
  LibraryAdminClient,
  type AdminLibraryRow,
} from "@/app/admin/library/LibraryAdminClient";

export const dynamic = "force-dynamic";

export default async function AdminLibraryPage() {
  const supabase = await createClient();
  const [libRes, playersRes, gamesRes] = await Promise.all([
    supabase
      .from("library")
      .select("*")
      .order("acquired_at", { ascending: false }),
    supabase.from("users").select("user_id, username").order("username"),
    supabase.from("games").select("game_id, game_name").order("game_name"),
  ]);

  const playerMap = new Map<number, string>();
  for (const p of playersRes.data ?? []) {
    playerMap.set(p.user_id, p.username);
  }
  const gameMap = new Map<number, string>();
  for (const g of gamesRes.data ?? []) {
    gameMap.set(g.game_id, g.game_name);
  }

  const rows: AdminLibraryRow[] = (libRes.data ?? []).map((l) => ({
    user_id: l.user_id,
    game_id: l.game_id,
    order_id: l.order_id,
    acquired_at: l.acquired_at,
    username: playerMap.get(l.user_id) ?? `Pemain #${l.user_id}`,
    game_name: gameMap.get(l.game_id) ?? `Game #${l.game_id}`,
  }));

  return (
    <LibraryAdminClient
      rows={rows}
      players={playersRes.data ?? []}
      games={gamesRes.data ?? []}
    />
  );
}
